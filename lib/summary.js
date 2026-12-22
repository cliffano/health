"use strict";
/**
 * Summary counts and overall status of check reports, shared by every
 * report format.
 *
 * @module summary
 */

const COUNTERS = {
  pass: "passed",
  warning: "warnings",
  fail: "failed",
  error: "errors",
};

/**
 * Pluralise a count with a noun.
 *
 * @param {Number} count - count
 * @param {String} noun - singular noun
 * @return {String} e.g. 1 error, 2 errors
 * @private
 */
function _plural(count, noun) {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

/**
 * Summarise check reports. A file that could not be run counts as an error.
 * Overall status is fail when anything failed or errored, warning when
 * there is a warning or no check was run at all, pass otherwise.
 *
 * @param {Array} reports - list of { file, error, results } from Health#checkFiles
 * @return {Object} { status, files, checks, passed, warnings, failed, errors, duration }
 */
function summarise(reports) {
  const summary = {
    files: reports.length,
    checks: 0,
    passed: 0,
    warnings: 0,
    failed: 0,
    errors: 0,
    duration: 0,
  };
  reports.forEach(function (report) {
    if (report.error) {
      summary.errors += 1;
    }
    report.results.forEach(function (result) {
      summary.checks += 1;
      summary[COUNTERS[result.status]] += 1;
      summary.duration += result.result?.responseTime ?? 0;
    });
  });
  if (summary.failed + summary.errors > 0) {
    summary.status = "fail";
  } else if (summary.warnings > 0 || summary.checks === 0) {
    summary.status = "warning";
  } else {
    summary.status = "pass";
  }
  return summary;
}

/**
 * One-line description of a summary.
 *
 * @param {Object} summary - summary from summarise
 * @return {String} e.g. 3 passed, 1 warning, 0 failed, 0 errors
 */
function describe(summary) {
  return [
    `${summary.passed} passed`,
    _plural(summary.warnings, "warning"),
    `${summary.failed} failed`,
    _plural(summary.errors, "error"),
  ].join(", ");
}

/**
 * Process exit code for a summary, 1 when anything failed or errored.
 *
 * @param {Object} summary - summary from summarise
 * @return {Number} exit code
 */
function exitCode(summary) {
  return summary.status === "fail" ? 1 : 0;
}

export default { summarise, describe, exitCode };
