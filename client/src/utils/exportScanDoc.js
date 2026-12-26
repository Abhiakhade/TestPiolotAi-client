// client/src/utils/exportScanDoc.js

function sanitizeFileName(name) {
  return (
    String(name || "TestPilot_Scan_Report")
      .trim()
      .replace(/[<>:"/\\|?*\x00-\x1F]+/g, "_")
      .replace(/\s+/g, "_")
      .replace(/_+/g, "_")
      .replace(/^_|_$/g, "") || "TestPilot_Scan_Report"
  );
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getStatusBadgeStyle(status) {
  if (status === "passed") {
    return "background:#dcfce7;color:#166534;border:1px solid #86efac;";
  }
  if (status === "failed") {
    return "background:#fee2e2;color:#991b1b;border:1px solid #fca5a5;";
  }
  return "background:#fef9c3;color:#854d0e;border:1px solid #fde047;";
}

export function exportScanToDoc({ scan, results = [], projectName }) {
  if (!scan) return;

  const rawTitle =
    projectName || scan.project?.name || scan.targetUrl || "TestPilot_Report";
  const safeFileName = `${sanitizeFileName(rawTitle)}.doc`;

  const passed = scan.summary?.passed ?? 0;
  const failed = scan.summary?.failed ?? 0;
  const warnings = scan.summary?.warnings ?? 0;
  const totalTests = scan.summary?.totalTests ?? results.length;
  const pagesTested = scan.summary?.pagesTested ?? "—";
  const durationSec = scan.durationMs
    ? `${(scan.durationMs / 1000).toFixed(1)}s`
    : "—";
  const scanDate = scan.createdAt
    ? new Date(scan.createdAt).toLocaleString()
    : new Date().toLocaleString();

  const rowsHtml = results
    .map(
      (item, idx) => `
      <tr>
        <td style="padding:8px;border:1px solid #e2e8f0;font-size:11px;vertical-align:top;">${idx + 1}</td>
        <td style="padding:8px;border:1px solid #e2e8f0;font-size:11px;vertical-align:top;">
          <div style="font-weight:bold;color:#1e1b4b;">${escapeHtml(item.name)}</div>
          <div style="color:#64748b;font-size:10px;margin-top:2px;">${escapeHtml(item.targetUrl)}</div>
          ${
            item.failureReason
              ? `<div style="color:#b91c1c;font-size:10px;margin-top:4px;"><strong>Issue:</strong> ${escapeHtml(item.failureReason)}</div>`
              : ""
          }
        </td>
        <td style="padding:8px;border:1px solid #e2e8f0;font-size:11px;vertical-align:top;">${escapeHtml(item.category || "general")}</td>
        <td style="padding:8px;border:1px solid #e2e8f0;font-size:11px;vertical-align:top;">${escapeHtml(item.viewport || "desktop")}</td>
        <td style="padding:8px;border:1px solid #e2e8f0;font-size:11px;vertical-align:top;">
          <span style="display:inline-block;padding:2px 8px;border-radius:6px;font-size:10px;font-weight:bold;text-transform:uppercase;${getStatusBadgeStyle(item.status)}">
            ${escapeHtml(item.status)}
          </span>
        </td>
        <td style="padding:8px;border:1px solid #e2e8f0;font-size:11px;vertical-align:top;text-align:right;">${escapeHtml(item.durationMs ?? 0)}ms</td>
      </tr>`,
    )
    .join("");

  const html = `
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(rawTitle)} - QA Scan Report</title>
  <style>
    body { font-family: Arial, Helvetica, sans-serif; color: #1e1b4b; line-height: 1.45; }
    h1 { color: #312e81; font-size: 20px; margin-bottom: 4px; }
    .meta { color: #475569; font-size: 12px; margin-bottom: 18px; }
    .summary-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
    .summary-cell { border: 1px solid #cbd5e1; padding: 10px; text-align: center; background: #f8fafc; }
    .summary-num { font-size: 18px; font-weight: bold; margin-top: 2px; }
    .results-table { width: 100%; border-collapse: collapse; margin-top: 10px; }
    .results-table th { background: #312e81; color: #ffffff; font-size: 11px; padding: 8px; border: 1px solid #312e81; text-align: left; }
  </style>
</head>
<body>
  <h1>TestPilot AI — QA Scan Report</h1>
  <div class="meta">
    <strong>Project:</strong> ${escapeHtml(rawTitle)}<br />
    <strong>Target URL:</strong> ${escapeHtml(scan.targetUrl)}<br />
    <strong>Scanned On:</strong> ${escapeHtml(scanDate)} &nbsp;|&nbsp; <strong>Duration:</strong> ${escapeHtml(durationSec)}
  </div>

  <table class="summary-table">
    <tr>
      <td class="summary-cell"><div style="font-size:11px;color:#64748b;">Pages Tested</div><div class="summary-num">${escapeHtml(pagesTested)}</div></td>
      <td class="summary-cell"><div style="font-size:11px;color:#64748b;">Total Checks</div><div class="summary-num">${escapeHtml(totalTests)}</div></td>
      <td class="summary-cell" style="background:#f0fdf4;"><div style="font-size:11px;color:#166534;">Passed</div><div class="summary-num" style="color:#166534;">${escapeHtml(passed)}</div></td>
      <td class="summary-cell" style="background:#fef2f2;"><div style="font-size:11px;color:#991b1b;">Failed</div><div class="summary-num" style="color:#991b1b;">${escapeHtml(failed)}</div></td>
      <td class="summary-cell" style="background:#fefce8;"><div style="font-size:11px;color:#854d0e;">Warnings</div><div class="summary-num" style="color:#854d0e;">${escapeHtml(warnings)}</div></td>
    </tr>
  </table>

  <h2 style="font-size:14px;color:#312e81;margin-bottom:6px;">Detailed Test Execution Results</h2>
  <table class="results-table">
    <thead>
      <tr>
        <th style="width:32px;">#</th>
        <th>Check & Target</th>
        <th style="width:90px;">Category</th>
        <th style="width:70px;">Viewport</th>
        <th style="width:75px;">Status</th>
        <th style="width:65px;text-align:right;">Time</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml || `<tr><td colspan="6" style="padding:12px;text-align:center;border:1px solid #e2e8f0;font-size:11px;">No checks recorded for this scan.</td></tr>`}
    </tbody>
  </table>
</body>
</html>`;

  const blob = new Blob(["\ufeff", html], {
    type: "application/msword;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = safeFileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
