function buildRuleBasedResultAnalysis(result) {
  const category = result.category || "";
  const reason = (result.failureReason || "").toLowerCase();
  const url = result.targetUrl || "";
  const evidence = result.evidence || {};

  if (category === "network_error") {
    const firstReq = Array.isArray(evidence.failedRequests)
      ? evidence.failedRequests[0]
      : null;
    const is404 = reason.includes("404") || firstReq?.status === 404;
    const is5xx =
      /50\d/.test(reason) ||
      (firstReq?.status >= 500 && firstReq?.status < 600);

    if (is404) {
      return {
        severity: "high",
        rootCause: `Missing static asset or broken API endpoint (HTTP 404) requested from ${firstReq?.url || url}. On platforms like Netlify/Vercel, this commonly happens when assets are outside public/, renamed, or have mismatched letter casing.`,
        suggestedFix:
          "Verify the exact file path and filename casing in your repository public/ folder, or confirm the API route URL is deployed and reachable.",
        fixSteps: [
          "Open Chrome DevTools → Network tab, filter by Status 404, and reload the page to list every missing resource.",
          "Check that every referenced image/SVG/script exists inside public/ with exact matching uppercase/lowercase spelling.",
          "Redeploy the site and re-run TestPilot AI to confirm 0 failed requests.",
        ],
        source: "rule-engine",
      };
    }

    if (is5xx) {
      return {
        severity: "critical",
        rootCause: `Server-side failure (HTTP 5xx) returned for ${firstReq?.url || url}.`,
        suggestedFix:
          "Inspect your backend server logs around the request timestamp to identify the unhandled exception, database error, or misconfigured environment variable.",
        fixSteps: [
          "Check server/serverless logs for stack traces matching this endpoint.",
          "Verify all required environment variables and database connections are active.",
          "Add proper error handling and re-test the endpoint.",
        ],
        source: "rule-engine",
      };
    }

    return {
      severity: "high",
      rootCause: `One or more network requests failed or were aborted on ${url}.`,
      suggestedFix:
        "Inspect blocked CORS headers, mixed-content HTTP requests on an HTTPS page, or unreachable third-party domains.",
      fixSteps: [
        "Inspect the failing request URL and status in browser DevTools → Network.",
        "Confirm external APIs allow your site origin via CORS headers.",
      ],
      source: "rule-engine",
    };
  }

  if (category === "console_error") {
    const isResource404 = reason.includes("404");
    return {
      severity: isResource404 ? "high" : "critical",
      rootCause: isResource404
        ? `Browser console logged missing resource errors (404) while rendering ${url}.`
        : `Uncaught JavaScript runtime error or console.error occurred on ${url}: ${result.failureReason || "Unknown error"}.`,
      suggestedFix: isResource404
        ? "Fix the underlying 404 network requests—once those assets or routes resolve with HTTP 200, these console errors will disappear automatically."
        : "Wrap fragile async/DOM code in defensive checks, inspect the stack trace in DevTools Console, and handle rejected promises.",
      fixSteps: [
        "Open the page in Chrome DevTools → Console tab to inspect the full stack trace.",
        "Fix the root file/line or missing resource reference.",
        "Re-run the scan to confirm 0 console errors.",
      ],
      source: "rule-engine",
    };
  }

  if (category === "broken_link") {
    return {
      severity: "high",
      rootCause: `Internal navigation link "${result.name}" returned an invalid HTTP status or could not be reached (${result.failureReason || "failed"}).`,
      suggestedFix:
        "Update the href attribute to an active route, add a redirect rule, or remove the stale link.",
      fixSteps: [
        `Locate the link pointing to ${url} in your source code.`,
        "Verify the target route or file (for example, a PDF or nested page) is deployed.",
      ],
      source: "rule-engine",
    };
  }

  if (category === "page_load") {
    return {
      severity: "critical",
      rootCause: `The page ${url} failed to load cleanly within the timeout or returned an HTTP error status (${result.failureReason || "unknown"}).`,
      suggestedFix:
        "Ensure the page responds with HTTP 200 quickly, does not hang on external scripts/networkidle requests, and has no fatal startup crash.",
      fixSteps: [
        "Test opening the URL directly in an incognito browser window.",
        "Check server response time and blocking third-party scripts.",
      ],
      source: "rule-engine",
    };
  }

  if (category === "responsive") {
    return {
      severity: "medium",
      rootCause: `Horizontal overflow detected at mobile width (390px) on ${url}. One or more elements likely have a fixed width wider than 390px.`,
      suggestedFix:
        "Replace fixed pixel widths with responsive Tailwind classes (w-full, max-w-full, overflow-x-auto on tables/code blocks).",
      fixSteps: [
        "Inspect the page in Chrome DevTools Device Toolbar at 390×844.",
        "Find elements extending past the viewport and apply max-w-full or overflow-x-auto.",
      ],
      source: "rule-engine",
    };
  }

  if (category === "form_check") {
    return {
      severity: "medium",
      rootCause: `Accessibility or usability issue detected in form structure on ${url}: ${result.failureReason || "missing label or submit button"}.`,
      suggestedFix:
        'Associate every input with a <label htmlFor="..."> or aria-label, and ensure an explicit <button type="submit"> is present.',
      fixSteps: [
        "Add matching id and htmlFor attributes for every visible input.",
        "Ensure keyboard users can submit the form using Enter or a visible submit button.",
      ],
      source: "rule-engine",
    };
  }

  if (category === "button_check") {
    if (reason.includes("hidden") || reason.includes("0x0")) {
      return {
        severity: "low",
        rootCause: `Button "${result.name}" is hidden on desktop (1280×800), which is expected if it is a mobile-only hamburger menu button (e.g., md:hidden).`,
        suggestedFix:
          "If this is a mobile-only control, no change is needed—just verify it opens cleanly at 390px width. If it should be visible on desktop, remove hidden/zero-size CSS classes.",
        fixSteps: [
          "Confirm whether this button uses responsive hide classes such as md:hidden or lg:hidden.",
          "Manually verify it is reachable and clickable at mobile width (390px).",
        ],
        source: "rule-engine",
      };
    }
    return {
      severity: "low",
      rootCause:
        result.failureReason || `Button check produced a warning on ${url}.`,
      suggestedFix:
        "Confirm whether this button is intentionally disabled or protected on initial load.",
      fixSteps: [
        "Review the button initial state and aria-disabled attribute.",
      ],
      source: "rule-engine",
    };
  }

  return {
    severity: result.status === "failed" ? "high" : "low",
    rootCause: result.failureReason || "Automated check flagged an issue.",
    suggestedFix:
      "Inspect the check evidence and screenshot to verify expected behaviour.",
    fixSteps: [
      "Reproduce the check manually in a browser and inspect DevTools.",
    ],
    source: "rule-engine",
  };
}

function buildRuleBasedScanInsights(scan, results) {
  const total = Math.max(results.length, 1);
  const passed = results.filter((r) => r.status === "passed").length;
  const failed = results.filter((r) => r.status === "failed");
  const warnings = results.filter((r) => r.status === "warning");

  const rawScore = Math.round(((passed + warnings.length * 0.6) / total) * 100);
  const healthScore = Math.max(0, Math.min(100, rawScore));

  const topPriorities = [];
  if (failed.some((r) => r.category === "page_load")) {
    topPriorities.push(
      "Fix failing page loads first so users can access core routes.",
    );
  }
  if (failed.some((r) => r.category === "network_error")) {
    topPriorities.push(
      "Resolve HTTP 404/5xx failed network requests (missing assets or broken API calls).",
    );
  }
  if (failed.some((r) => r.category === "console_error")) {
    topPriorities.push(
      "Clear browser console/runtime errors to prevent broken client-side interactivity.",
    );
  }
  if (failed.some((r) => r.category === "broken_link")) {
    topPriorities.push("Repair broken internal navigation links.");
  }
  if (warnings.some((r) => r.category === "responsive")) {
    topPriorities.push("Fix mobile horizontal overflow on 390px viewports.");
  }
  if (topPriorities.length === 0) {
    topPriorities.push(
      "No critical failures found. Review minor warnings to keep accessibility and UX sharp.",
    );
  }

  const recommendedTests = [
    "Add interactive form submission validation tests on non-production staging URLs.",
    "Test mobile navigation menu open/close behaviour at 390×844 viewport.",
    "Add Open Graph / meta description SEO verification across discovered pages.",
    "Schedule periodic regression scans after each deployment.",
  ];

  const summary =
    failed.length === 0
      ? `Overall health looks strong (${healthScore}/100) with ${passed} passing checks and ${warnings.length} minor warning(s) across ${scan.summary?.pagesTested || 1} page(s).`
      : `Scan scored ${healthScore}/100: ${failed.length} critical/high failure(s) and ${warnings.length} warning(s) were detected across ${scan.summary?.pagesTested || 1} page(s). Fixing the network and console issues below will have the highest immediate impact.`;

  return {
    summary,
    healthScore,
    topPriorities,
    recommendedTests,
    source: "rule-engine",
  };
}

async function tryGeminiAnalysis(prompt) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  try {
    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.2,
          },
        }),
        signal: AbortSignal.timeout(12000),
      },
    );
    if (!resp.ok) return null;
    const data = await resp.json();
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function analyzeTestResult(result) {
  const fallback = buildRuleBasedResultAnalysis(result);
  if (!process.env.GEMINI_API_KEY) {
    return { ...fallback, analyzedAt: new Date() };
  }

  const prompt = `You are a senior QA engineer. Analyze this automated Playwright test result and respond ONLY with valid JSON containing keys: severity ("critical"|"high"|"medium"|"low"), rootCause (string, concise), suggestedFix (string, concise), fixSteps (array of 2-3 short strings).

Test category: ${result.category}
Status: ${result.status}
Check name: ${result.name}
Target URL: ${result.targetUrl}
Viewport: ${result.viewport}
Failure reason: ${result.failureReason}
Evidence JSON: ${JSON.stringify(result.evidence || {}).slice(0, 800)}`;

  const aiJson = await tryGeminiAnalysis(prompt);
  if (!aiJson?.rootCause || !aiJson?.suggestedFix) {
    return { ...fallback, analyzedAt: new Date() };
  }

  return {
    severity: ["critical", "high", "medium", "low"].includes(aiJson.severity)
      ? aiJson.severity
      : fallback.severity,
    rootCause: String(aiJson.rootCause),
    suggestedFix: String(aiJson.suggestedFix),
    fixSteps: Array.isArray(aiJson.fixSteps)
      ? aiJson.fixSteps.slice(0, 4).map(String)
      : fallback.fixSteps,
    source: "gemini",
    analyzedAt: new Date(),
  };
}

export async function analyzeScanSummary(scan, results) {
  const fallback = buildRuleBasedScanInsights(scan, results);
  if (!process.env.GEMINI_API_KEY) {
    return { ...fallback, analyzedAt: new Date() };
  }

  const compactIssues = results
    .filter((r) => r.status !== "passed")
    .slice(0, 15)
    .map((r) => ({
      category: r.category,
      status: r.status,
      name: r.name,
      failureReason: r.failureReason,
    }));

  const prompt = `You are a senior QA architect. Summarize this website scan and respond ONLY with valid JSON containing keys: summary (string, 2 sentences max), healthScore (integer 0-100), topPriorities (array of 2-4 concise strings), recommendedTests (array of 3-4 concise strings).

Target URL: ${scan.targetUrl}
Summary counts: ${JSON.stringify(scan.summary)}
Issues sample: ${JSON.stringify(compactIssues)}`;

  const aiJson = await tryGeminiAnalysis(prompt);
  if (!aiJson?.summary || !Array.isArray(aiJson?.topPriorities)) {
    return { ...fallback, analyzedAt: new Date() };
  }

  return {
    summary: String(aiJson.summary),
    healthScore:
      typeof aiJson.healthScore === "number"
        ? Math.max(0, Math.min(100, Math.round(aiJson.healthScore)))
        : fallback.healthScore,
    topPriorities: aiJson.topPriorities.slice(0, 4).map(String),
    recommendedTests: Array.isArray(aiJson.recommendedTests)
      ? aiJson.recommendedTests.slice(0, 4).map(String)
      : fallback.recommendedTests,
    source: "gemini",
    analyzedAt: new Date(),
  };
}
