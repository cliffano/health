"use strict";
/**
 * Self-contained HTML report: inline styles, no scripts or external assets,
 * so it can be opened offline, attached to CI runs, and printed.
 *
 * Green means pass, yellow means warning (neither passed nor failed), and
 * red means fail or error. Every status also has an icon and a label, so the
 * report does not rely on colour alone.
 *
 * @module formatters/html
 */
import summary from "../summary.js";

const MAX_STRING = 2000;
const LABELS = {
  pass: "Passed",
  warning: "Warning",
  fail: "Failed",
  error: "Error",
};
const ICONS = { pass: "✓", warning: "!", fail: "✗", error: "✗" };
const HEADLINES = {
  pass: "All checks passed",
  warning: "Passed with warnings",
  fail: "Some checks did not pass",
};
const ENTITIES = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

const STYLE = `
:root {
  --bg: #f6f8fa; --card: #ffffff; --text: #1f2328; --muted: #656d76;
  --border: #d0d7de; --code: #f6f8fa;
  --pass: #1a7f37; --pass-bg: #dafbe1;
  --warning: #9a6700; --warning-bg: #fff8c5;
  --fail: #cf222e; --fail-bg: #ffebe9;
}
@media (prefers-color-scheme: dark) {
  :root {
    --bg: #0d1117; --card: #161b22; --text: #e6edf3; --muted: #8d96a0;
    --border: #30363d; --code: #0d1117;
    --pass: #3fb950; --pass-bg: rgba(46, 160, 67, 0.15);
    --warning: #d29922; --warning-bg: rgba(187, 128, 9, 0.15);
    --fail: #f85149; --fail-bg: rgba(248, 81, 73, 0.15);
  }
}
* { box-sizing: border-box; }
body {
  margin: 0; background: var(--bg); color: var(--text);
  font: 15px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
    Helvetica, Arial, sans-serif;
}
main { max-width: 1080px; margin: 0 auto; padding: 32px 20px 48px; }
code, pre, .mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 13px;
}
header h1 { margin: 0; font-size: 26px; }
header p { margin: 4px 0 0; color: var(--muted); }
.pass { --tone: var(--pass); --tone-bg: var(--pass-bg); }
.warning { --tone: var(--warning); --tone-bg: var(--warning-bg); }
.fail, .error { --tone: var(--fail); --tone-bg: var(--fail-bg); }
.banner {
  display: flex; align-items: center; gap: 16px; margin: 24px 0;
  padding: 18px 20px; border-radius: 10px; background: var(--tone-bg);
  border: 1px solid var(--tone);
}
.banner .icon {
  flex: none; width: 44px; height: 44px; border-radius: 50%;
  display: grid; place-items: center; background: var(--tone);
  color: #fff; font-size: 22px; font-weight: 700;
}
.banner h2 { margin: 0; font-size: 20px; color: var(--tone); }
.banner p { margin: 2px 0 0; }
.tiles {
  display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px;
  margin-bottom: 28px;
}
.tile {
  background: var(--card); border: 1px solid var(--border);
  border-top: 4px solid var(--tone); border-radius: 8px; padding: 12px 16px;
}
.tile .count { font-size: 30px; font-weight: 700; color: var(--tone); }
.tile .label { color: var(--muted); }
.tile.zero .count { color: var(--muted); }
section.file {
  background: var(--card); border: 1px solid var(--border);
  border-radius: 10px; margin-bottom: 20px; overflow: hidden;
}
section.file > h3 {
  display: flex; flex-wrap: wrap; align-items: center; gap: 8px;
  margin: 0; padding: 12px 16px; font-size: 15px;
  border-bottom: 1px solid var(--border);
}
section.file > h3 .mono { font-size: 14px; margin-right: auto; }
.pill {
  display: inline-flex; align-items: center; gap: 4px; padding: 1px 9px;
  border-radius: 999px; font-size: 12px; font-weight: 600;
  color: var(--tone); background: var(--tone-bg); white-space: nowrap;
}
.check { border-left: 4px solid var(--tone); padding: 12px 16px; }
.check + .check { border-top: 1px solid var(--border); }
.check .head { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
.check .name { font-weight: 600; }
.check .protocol {
  color: var(--muted); border: 1px solid var(--border); border-radius: 4px;
  padding: 0 6px; font-size: 12px;
}
.check .time { margin-left: auto; color: var(--muted); }
.check ul { margin: 8px 0 0; padding-left: 20px; color: var(--tone); }
.check li code { color: var(--text); }
details { margin-top: 8px; }
summary { cursor: pointer; color: var(--muted); font-size: 13px; }
pre {
  margin: 8px 0 0; padding: 12px; max-height: 420px; overflow: auto;
  background: var(--code); border: 1px solid var(--border); border-radius: 6px;
}
.note { padding: 12px 16px; color: var(--tone); background: var(--tone-bg); }
footer { margin-top: 32px; color: var(--muted); font-size: 13px; }
@media (max-width: 640px) {
  .tiles { grid-template-columns: repeat(2, 1fr); }
  .check .time { margin-left: 0; }
}
@media print {
  body { background: #fff; }
  details { display: none; }
  section.file, .check { break-inside: avoid; }
}
`;

/**
 * Escape text for use in HTML content and attribute values.
 *
 * @param {*} value - value to escape
 * @return {String} escaped text
 * @private
 */
function _escape(value) {
  return String(value).replace(/[&<>"']/g, (c) => ENTITIES[c]);
}

/**
 * Pretty-print a captured result, truncating long strings such as bodies.
 *
 * @param {Object} result - captured protocol result
 * @return {String} JSON text
 * @private
 */
function _resultJson(result) {
  return JSON.stringify(
    result,
    function (key, value) {
      if (typeof value === "string" && value.length > MAX_STRING) {
        const more = value.length - MAX_STRING;
        return `${value.slice(0, MAX_STRING)}… (${more} more characters)`;
      }
      return value;
    },
    2,
  );
}

/**
 * Build a status pill.
 *
 * @param {String} status - pass, warning, fail, or error
 * @param {String} [text] - pill text, defaults to the status label
 * @return {String} pill HTML
 * @private
 */
function _pill(status, text) {
  return `<span class="pill ${status}"><span aria-hidden="true">${ICONS[status]}</span> ${_escape(text || LABELS[status])}</span>`;
}

/**
 * Build the HTML for a single check result.
 *
 * @param {Object} result - check result from Health#check
 * @return {String} check HTML
 * @private
 */
function _check(result) {
  const time =
    result.result?.responseTime !== undefined
      ? `<span class="time mono">${_escape(result.result.responseTime)} ms</span>`
      : "";
  const items = result.failures
    .map(function (f) {
      const path = f.path ? `<code>${_escape(f.path)}</code>: ` : "";
      return `<li>${path}${_escape(f.message)}</li>`;
    })
    .concat(result.warnings.map((w) => `<li>${_escape(w)}</li>`));
  const list = items.length > 0 ? `<ul>${items.join("")}</ul>` : "";
  const captured = result.result
    ? `<details><summary>Captured result</summary><pre>${_escape(_resultJson(result.result))}</pre></details>`
    : "";
  return `<div class="check ${result.status}"><div class="head">${_pill(result.status)}<span class="name">${_escape(result.name)}</span><span class="protocol mono">${_escape(result.protocol)}</span>${time}</div>${list}${captured}</div>`;
}

/**
 * Build the HTML section of an expectation file report.
 *
 * @param {Object} report - { file, error, results } report
 * @return {String} section HTML
 * @private
 */
function _file(report) {
  const counts = summary.summarise([report]);
  const pills = [
    ["pass", counts.passed, "passed", "passed"],
    ["warning", counts.warnings, "warning", "warnings"],
    ["fail", counts.failed, "failed", "failed"],
    ["error", counts.errors, "error", "errors"],
  ]
    .filter(([, count]) => count > 0)
    .map(([status, count, one, many]) =>
      _pill(status, `${count} ${count === 1 ? one : many}`),
    )
    .join("");
  let body = report.results.map(_check).join("");
  if (report.error) {
    body = `<div class="note error">✗ Could not run file: ${_escape(report.error.message)}</div>${body}`;
  } else if (report.results.length === 0) {
    body = `<div class="note warning">! No checks in this file</div>`;
  }
  return `<section class="file"><h3><span class="mono">${_escape(report.file)}</span>${pills}</h3>${body}</section>`;
}

/**
 * Build a summary tile.
 *
 * @param {String} status - tile tone
 * @param {Number} count - count to display
 * @param {String} label - tile label
 * @return {String} tile HTML
 * @private
 */
function _tile(status, count, label) {
  const zero = count === 0 ? " zero" : "";
  return `<div class="tile ${status}${zero}"><div class="count">${count}</div><div class="label">${label}</div></div>`;
}

/**
 * Format check reports as a self-contained HTML page.
 *
 * @param {Array} reports - list of { file, error, results } from Health#checkFiles
 * @param {Object} [opts] - optional settings
 * @param {Date} [opts.generatedAt=now] - report generation time
 * @return {String} HTML document
 */
function format(reports, opts) {
  opts = opts || {};
  const generatedAt = (opts.generatedAt || new Date()).toISOString();
  const readableTime = generatedAt.replace("T", " ").replace(/\.\d+Z$/, " UTC");
  const counts = summary.summarise(reports);
  const files = `${counts.files} file${counts.files === 1 ? "" : "s"}`;
  const checks = `${counts.checks} check${counts.checks === 1 ? "" : "s"}`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Health report: ${_escape(HEADLINES[counts.status])}</title>
<style>${STYLE}</style>
</head>
<body>
<main>
<header>
<h1>Health report</h1>
<p>Generated <time datetime="${generatedAt}">${readableTime}</time> · ${files} · ${checks}</p>
</header>
<div class="banner ${counts.status}" role="status">
<div class="icon" aria-hidden="true">${ICONS[counts.status]}</div>
<div><h2>${HEADLINES[counts.status]}</h2><p>${_escape(summary.describe(counts))}</p></div>
</div>
<div class="tiles">
${_tile("pass", counts.passed, "Passed")}
${_tile("warning", counts.warnings, "Warnings")}
${_tile("fail", counts.failed, "Failed")}
${_tile("error", counts.errors, "Errors")}
</div>
${reports.map(_file).join("\n")}
<footer>Generated by Health. Green is passed, yellow is a warning that neither passed nor failed, red is failed or error.</footer>
</main>
</body>
</html>`;
}

export default { format };
