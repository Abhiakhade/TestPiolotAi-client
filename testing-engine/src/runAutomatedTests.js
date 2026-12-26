import { chromium } from "playwright";
import net from "node:net";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

const DESTRUCTIVE_KEYWORDS = [
  "delete",
  "remove",
  "destroy",
  "pay",
  "payment",
  "checkout",
  "purchase",
  "buy now",
  "order",
  "logout",
  "log out",
  "sign out",
  "unsubscribe",
  "cancel subscription",
  "reset",
  "deactivate",
];

function isBlockedHost(hostname) {
  const h = (hostname || "").toLowerCase();
  if (
    !h ||
    h === "localhost" ||
    h.endsWith(".localhost") ||
    h.endsWith(".local") ||
    h === "169.254.169.254"
  ) {
    return true;
  }
  if (net.isIP(h)) {
    const parts = h.split(".").map(Number);
    if (parts.length === 4) {
      const [a, b] = parts;
      if (
        a === 10 ||
        a === 127 ||
        a === 0 ||
        (a === 172 && b >= 16 && b <= 31) ||
        (a === 192 && b === 168) ||
        (a === 169 && b === 254)
      ) {
        return true;
      }
    }
    if (h === "::1") return true;
  }
  return false;
}

function isDestructiveLabel(label) {
  const lower = (label || "").toLowerCase().trim();
  return DESTRUCTIVE_KEYWORDS.some((kw) => lower.includes(kw));
}

async function captureEvidenceScreenshot(page, screenshotDir, scanId, tag) {
  if (!screenshotDir || !scanId) return "";
  try {
    const scanFolder = path.join(screenshotDir, String(scanId));
    await fs.mkdir(scanFolder, { recursive: true });
    const filename = `${tag}-${crypto.randomBytes(4).toString("hex")}.png`;
    const fullPath = path.join(scanFolder, filename);
    await page.screenshot({ path: fullPath, fullPage: false, timeout: 6000 });
    return `/uploads/screenshots/${scanId}/${filename}`;
  } catch {
    return "";
  }
}

export async function runAutomatedWebsiteTests({
  scanId,
  pagesToTest,
  allowedOrigin,
  screenshotDir,
  timeoutMs = 15000,
  maxButtonsPerPage = 6,
  maxLinksPerPage = 10,
  onProgress,
  signal,
}) {
  const results = [];
  const checkedLinkStatuses = new Map();
  let browser;

  const checkCancelled = () => {
    if (signal?.aborted) {
      const err = new Error("Scan cancelled by user");
      err.code = "SCAN_CANCELLED";
      throw err;
    }
  };

  try {
    checkCancelled();
    onProgress?.({
      percent: 15,
      stage: "Launching Chromium browser",
      currentPage: "",
    });

    browser = await chromium.launch({ headless: true });

    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      ignoreHTTPSErrors: false,
    });

    await context.route("**/*", (route) => {
      const reqUrl = route.request().url();
      try {
        const parsed = new URL(reqUrl);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          return route.abort();
        }
        if (isBlockedHost(parsed.hostname)) {
          return route.abort();
        }
        return route.continue();
      } catch {
        return route.abort();
      }
    });

    const page = await context.newPage();
    page.setDefaultTimeout(timeoutMs);

    const totalPages = Math.max(pagesToTest.length, 1);

    for (let pIndex = 0; pIndex < pagesToTest.length; pIndex++) {
      checkCancelled();
      const pageEntry = pagesToTest[pIndex];
      const targetUrl = pageEntry.url;
      const basePercent = 20 + Math.round((pIndex / totalPages) * 70);

      onProgress?.({
        percent: basePercent,
        stage: `Testing page ${pIndex + 1} of ${totalPages}`,
        currentPage: targetUrl,
      });

      const consoleErrors = [];
      const failedRequests = [];

      const onConsole = (msg) => {
        if (msg.type() === "error") {
          consoleErrors.push(msg.text());
        }
      };
      const onPageError = (err) => {
        consoleErrors.push(err.message);
      };
      const onResponse = (response) => {
        const status = response.status();
        if (status >= 400) {
          failedRequests.push({
            url: response.url(),
            status,
            method: response.request().method(),
          });
        }
      };
      const onRequestFailed = (request) => {
        failedRequests.push({
          url: request.url(),
          status: 0,
          method: request.method(),
          reason: request.failure()?.errorText || "Request failed",
        });
      };

      page.on("console", onConsole);
      page.on("pageerror", onPageError);
      page.on("response", onResponse);
      page.on("requestfailed", onRequestFailed);

      // 1. Page Load Check + Desktop Screenshot
      const loadStart = Date.now();
      let mainStatus = null;
      let pageLoaded = false;
      let pageScreenshot = "";

      try {
        const resp = await page.goto(targetUrl, {
          waitUntil: "networkidle",
          timeout: timeoutMs,
        });
        mainStatus = resp ? resp.status() : 200;
        pageLoaded = mainStatus < 400;
        pageScreenshot = await captureEvidenceScreenshot(
          page,
          screenshotDir,
          scanId,
          `page-${pIndex + 1}`,
        );

        results.push({
          category: "page_load",
          name: `Page load: ${new URL(targetUrl).pathname || "/"}`,
          description:
            "Verify page responds with HTTP < 400 and renders DOM cleanly",
          targetUrl,
          viewport: "desktop",
          status: pageLoaded ? "passed" : "failed",
          durationMs: Date.now() - loadStart,
          failureReason: pageLoaded ? "" : `HTTP status ${mainStatus}`,
          screenshotUrl: pageScreenshot,
          evidence: { statusCode: mainStatus },
        });
      } catch (err) {
        pageScreenshot = await captureEvidenceScreenshot(
          page,
          screenshotDir,
          scanId,
          `page-err-${pIndex + 1}`,
        );
        results.push({
          category: "page_load",
          name: `Page load: ${new URL(targetUrl).pathname || "/"}`,
          description:
            "Verify page responds with HTTP < 400 and renders DOM cleanly",
          targetUrl,
          viewport: "desktop",
          status: "failed",
          durationMs: Date.now() - loadStart,
          failureReason: err.message,
          screenshotUrl: pageScreenshot,
          evidence: {},
        });
      }

      if (pageLoaded) {
        checkCancelled();

        // 2. Internal Link Checks
        const links = await page.evaluate((origin) => {
          const out = [];
          const seen = new Set();
          for (const a of document.querySelectorAll("a[href]")) {
            const raw = a.getAttribute("href") || "";
            try {
              const u = new URL(raw, window.location.href);
              u.hash = "";
              if (
                u.origin === origin &&
                (u.protocol === "http:" || u.protocol === "https:") &&
                !seen.has(u.toString())
              ) {
                seen.add(u.toString());
                out.push({
                  href: u.toString(),
                  text: (
                    a.innerText ||
                    a.getAttribute("aria-label") ||
                    u.pathname
                  )
                    .trim()
                    .slice(0, 60),
                });
              }
            } catch {
              // ignore invalid hrefs
            }
          }
          return out;
        }, allowedOrigin);

        for (const link of links.slice(0, maxLinksPerPage)) {
          checkCancelled();
          const linkStart = Date.now();
          let status = checkedLinkStatuses.get(link.href);
          let fetchErr = "";

          if (status === undefined) {
            try {
              const apiResp = await context.request.get(link.href, {
                timeout: 8000,
              });
              status = apiResp.status();
              checkedLinkStatuses.set(link.href, status);
            } catch (e) {
              status = 0;
              fetchErr = e.message;
              checkedLinkStatuses.set(link.href, 0);
            }
          }

          const ok = status >= 200 && status < 400;
          results.push({
            category: "broken_link",
            name: `Internal link: ${link.text || link.href}`,
            description: `Check internal link target ${link.href} returns valid HTTP status`,
            targetUrl: link.href,
            viewport: "desktop",
            status: ok ? "passed" : "failed",
            durationMs: Date.now() - linkStart,
            failureReason: ok
              ? ""
              : fetchErr || `Broken link returned HTTP ${status}`,
            screenshotUrl: ok ? "" : pageScreenshot,
            evidence: {
              sourcePage: targetUrl,
              linkHref: link.href,
              statusCode: status,
            },
          });
        }

        // 3. Safe Button Checks
        const buttonsInfo = await page.evaluate(() => {
          const els = Array.from(
            document.querySelectorAll(
              'button, [role="button"], input[type="button"], input[type="submit"]',
            ),
          );
          return els.map((el, index) => {
            const rect = el.getBoundingClientRect();
            const label = (
              el.innerText ||
              el.value ||
              el.getAttribute("aria-label") ||
              el.getAttribute("title") ||
              `Button #${index + 1}`
            )
              .trim()
              .slice(0, 60);
            const type = (el.getAttribute("type") || "").toLowerCase();
            const disabled = Boolean(
              el.disabled || el.getAttribute("aria-disabled") === "true",
            );
            const visible = rect.width > 0 && rect.height > 0;
            return { index, label, type, disabled, visible };
          });
        });

        for (const btn of buttonsInfo.slice(0, maxButtonsPerPage)) {
          const btnStart = Date.now();
          if (isDestructiveLabel(btn.label)) {
            results.push({
              category: "button_check",
              name: `Button safety skip: "${btn.label}"`,
              description:
                "Destructive or payment action skipped automatically by safety policy",
              targetUrl,
              viewport: "desktop",
              status: "warning",
              durationMs: Date.now() - btnStart,
              failureReason:
                "Skipped potentially destructive/payment button click",
              screenshotUrl: "",
              evidence: { label: btn.label, skippedBySafetyRule: true },
            });
            continue;
          }

          if (!btn.visible) {
            results.push({
              category: "button_check",
              name: `Button visibility: "${btn.label}"`,
              description: "Verify button has non-zero layout dimensions",
              targetUrl,
              viewport: "desktop",
              status: "warning",
              durationMs: Date.now() - btnStart,
              failureReason: "Button is hidden or has 0x0 bounding box",
              screenshotUrl: "",
              evidence: { label: btn.label },
            });
            continue;
          }

          if (btn.disabled) {
            results.push({
              category: "button_check",
              name: `Button state: "${btn.label}"`,
              description: "Button is rendered in disabled state",
              targetUrl,
              viewport: "desktop",
              status: "warning",
              durationMs: Date.now() - btnStart,
              failureReason: "Button is disabled on initial load",
              screenshotUrl: "",
              evidence: { label: btn.label },
            });
            continue;
          }

          results.push({
            category: "button_check",
            name: `Button interactive check: "${btn.label}"`,
            description:
              "Verify button is visible, enabled, and safe for user interaction",
            targetUrl,
            viewport: "desktop",
            status: "passed",
            durationMs: Date.now() - btnStart,
            failureReason: "",
            screenshotUrl: "",
            evidence: { label: btn.label, type: btn.type || "button" },
          });
        }

        // 4. Form Structure & Label Check
        const forms = await page.evaluate(() => {
          return Array.from(document.querySelectorAll("form")).map(
            (form, idx) => {
              const inputs = Array.from(
                form.querySelectorAll("input, textarea, select"),
              ).filter((i) => i.type !== "hidden");
              const unlabeledCount = inputs.filter((inp) => {
                const hasAria = Boolean(
                  inp.getAttribute("aria-label") ||
                  inp.getAttribute("placeholder"),
                );
                const hasIdLabel = inp.id
                  ? Boolean(
                      document.querySelector(
                        `label[for="${CSS.escape(inp.id)}"]`,
                      ),
                    )
                  : false;
                const wrappedLabel = Boolean(inp.closest("label"));
                return !hasAria && !hasIdLabel && !wrappedLabel;
              }).length;

              return {
                index: idx + 1,
                action: form.getAttribute("action") || "(same page)",
                method: (form.getAttribute("method") || "GET").toUpperCase(),
                inputCount: inputs.length,
                unlabeledCount,
                hasSubmitButton: Boolean(
                  form.querySelector(
                    'button[type="submit"], button:not([type]), input[type="submit"]',
                  ),
                ),
              };
            },
          );
        });

        for (const form of forms) {
          const formStart = Date.now();
          if (
            form.inputCount === 0 ||
            !form.hasSubmitButton ||
            form.unlabeledCount > 0
          ) {
            results.push({
              category: "form_check",
              name: `Form #${form.index} structure & labels`,
              description:
                "Check form inputs have accessible labels/placeholders and a submit control",
              targetUrl,
              viewport: "desktop",
              status: "warning",
              durationMs: Date.now() - formStart,
              failureReason:
                form.inputCount === 0
                  ? "Form element contains zero visible input fields"
                  : !form.hasSubmitButton
                    ? "Form has no explicit submit button"
                    : `${form.unlabeledCount} input(s) missing accessible label or placeholder`,
              screenshotUrl: "",
              evidence: form,
            });
          } else {
            results.push({
              category: "form_check",
              name: `Form #${form.index} structure & labels`,
              description:
                "Verify form inputs have accessible labels and a submit control",
              targetUrl,
              viewport: "desktop",
              status: "passed",
              durationMs: Date.now() - formStart,
              failureReason: "",
              screenshotUrl: "",
              evidence: form,
            });
          }
        }

        // 5. Mobile Viewport Check (390x844) + Mobile Screenshot on overflow
        checkCancelled();
        const mobileStart = Date.now();
        await page.setViewportSize({ width: 390, height: 844 });
        const overflowData = await page.evaluate(() => {
          const docWidth = document.documentElement.scrollWidth;
          const winWidth = window.innerWidth;
          return {
            docWidth,
            winWidth,
            hasHorizontalOverflow: docWidth > winWidth + 4,
          };
        });
        const mobileScreenshot = overflowData.hasHorizontalOverflow
          ? await captureEvidenceScreenshot(
              page,
              screenshotDir,
              scanId,
              `mobile-overflow-${pIndex + 1}`,
            )
          : "";
        await page.setViewportSize({ width: 1280, height: 800 });

        results.push({
          category: "responsive",
          name: `Mobile layout check (390px): ${new URL(targetUrl).pathname || "/"}`,
          description:
            "Verify page does not cause horizontal overflow on mobile viewport",
          targetUrl,
          viewport: "mobile",
          status: overflowData.hasHorizontalOverflow ? "warning" : "passed",
          durationMs: Date.now() - mobileStart,
          failureReason: overflowData.hasHorizontalOverflow
            ? `Horizontal overflow detected (${overflowData.docWidth}px content in ${overflowData.winWidth}px viewport)`
            : "",
          screenshotUrl: mobileScreenshot,
          evidence: overflowData,
        });
      }

      // 6. Browser Console Error Summary
      results.push({
        category: "console_error",
        name: `Console errors check: ${new URL(targetUrl).pathname || "/"}`,
        description:
          "Detect uncaught runtime exceptions and console.error messages",
        targetUrl,
        viewport: "desktop",
        status: consoleErrors.length === 0 ? "passed" : "failed",
        durationMs: 0,
        failureReason:
          consoleErrors.length === 0
            ? ""
            : `${consoleErrors.length} console/runtime error(s): ${consoleErrors[0].slice(0, 140)}`,
        screenshotUrl: consoleErrors.length === 0 ? "" : pageScreenshot,
        evidence: { errors: consoleErrors.slice(0, 10) },
      });

      // 7. Network Request Failure Summary
      results.push({
        category: "network_error",
        name: `Network requests check: ${new URL(targetUrl).pathname || "/"}`,
        description:
          "Detect HTTP 4xx/5xx responses and aborted/failed network requests",
        targetUrl,
        viewport: "desktop",
        status: failedRequests.length === 0 ? "passed" : "failed",
        durationMs: 0,
        failureReason:
          failedRequests.length === 0
            ? ""
            : `${failedRequests.length} failed request(s), e.g. ${failedRequests[0].method} ${failedRequests[0].url} (${failedRequests[0].status || failedRequests[0].reason})`,
        screenshotUrl: failedRequests.length === 0 ? "" : pageScreenshot,
        evidence: { failedRequests: failedRequests.slice(0, 10) },
      });

      page.off("console", onConsole);
      page.off("pageerror", onPageError);
      page.off("response", onResponse);
      page.off("requestfailed", onRequestFailed);
    }

    onProgress?.({
      percent: 95,
      stage: "Saving test results",
      currentPage: "",
    });
    await context.close();
    return results;
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}
