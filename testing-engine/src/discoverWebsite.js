// testing-engine/src/discoverWebsite.js
import { chromium } from "playwright";
import net from "node:net";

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

function normalizeInternalUrl(candidateHref, baseUrl, allowedOrigin) {
  try {
    const resolved = new URL(candidateHref, baseUrl);
    if (resolved.protocol !== "http:" && resolved.protocol !== "https:") {
      return null;
    }
    if (resolved.origin !== allowedOrigin) {
      return null;
    }
    if (isBlockedHost(resolved.hostname)) {
      return null;
    }
    resolved.hash = "";
    return resolved.toString();
  } catch {
    return null;
  }
}

export async function discoverWebsitePages({
  startUrl,
  maxDepth = 2,
  maxPages = 15,
  timeoutMs = 15000,
}) {
  const startParsed = new URL(startUrl);
  const allowedOrigin = startParsed.origin;

  const queue = [{ url: startParsed.toString(), depth: 0 }];
  const visited = new Set();
  const pages = [];

  let browser;
  try {
    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      ignoreHTTPSErrors: false,
    });

    // Block non-HTTP(S) schemes and obvious local/metadata requests inside browser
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

    while (queue.length > 0 && pages.length < maxPages) {
      const current = queue.shift();
      if (!current || visited.has(current.url) || current.depth > maxDepth) {
        continue;
      }
      visited.add(current.url);

      let statusCode = null;
      let title = "";
      let pageSnapshot = {
        hrefs: [],
        buttonsCount: 0,
        formsCount: 0,
      };

      try {
        const response = await page.goto(current.url, {
          waitUntil: "domcontentloaded",
          timeout: timeoutMs,
        });
        statusCode = response ? response.status() : null;
        title = await page.title();

        pageSnapshot = await page.evaluate(() => {
          const anchors = Array.from(document.querySelectorAll("a[href]"));
          const hrefs = anchors.map((a) => a.getAttribute("href") || "");
          const buttonsCount = document.querySelectorAll(
            'button, [role="button"], input[type="submit"], input[type="button"]',
          ).length;
          const formsCount = document.querySelectorAll("form").length;
          return { hrefs, buttonsCount, formsCount };
        });
      } catch (err) {
        pages.push({
          url: current.url,
          title: `Error: ${err.message}`,
          statusCode,
          depth: current.depth,
          linksCount: 0,
          buttonsCount: 0,
          formsCount: 0,
          discoveredAt: new Date(),
        });
        continue;
      }

      const internalLinks = new Set();
      for (const rawHref of pageSnapshot.hrefs) {
        const normalized = normalizeInternalUrl(
          rawHref,
          current.url,
          allowedOrigin,
        );
        if (normalized) {
          internalLinks.add(normalized);
          if (!visited.has(normalized) && current.depth + 1 <= maxDepth) {
            queue.push({ url: normalized, depth: current.depth + 1 });
          }
        }
      }

      pages.push({
        url: current.url,
        title: title || "(Untitled page)",
        statusCode,
        depth: current.depth,
        linksCount: internalLinks.size,
        buttonsCount: pageSnapshot.buttonsCount,
        formsCount: pageSnapshot.formsCount,
        discoveredAt: new Date(),
      });
    }

    await context.close();
    return pages;
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}
