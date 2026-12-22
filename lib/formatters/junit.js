"use strict";
/**
 * JUnit XML report, readable by most CI systems.
 *
 * Mapping: each expectation file is a testsuite and each check a testcase.
 * A fail status becomes a failure, an error status or an unreadable file
 * becomes an error, and a warning status becomes skipped, since JUnit has no
 * warning outcome and CI tools render skipped as neither passed nor failed.
 *
 * @module formatters/junit
 */
import summary from "../summary.js";

// characters that are not allowed in XML 1.0 documents
const INVALID_XML_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g;
const ENTITIES = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
};

/**
 * Escape text for use in XML content and attribute values.
 *
 * @param {*} value - value to escape
 * @return {String} escaped text
 * @private
 */
function _escape(value) {
  return String(value)
    .replace(INVALID_XML_CHARS, "")
    .replace(/[&<>"']/g, (c) => ENTITIES[c]);
}

/**
 * Format a millisecond duration as JUnit seconds.
 *
 * @param {Number} ms - duration in milliseconds
 * @return {String} seconds with millisecond precision
 * @private
 */
function _seconds(ms) {
  return ((ms || 0) / 1000).toFixed(3);
}

/**
 * Build a testcase element for a check result.
 *
 * @param {Object} result - check result from Health#check
 * @return {String} testcase XML
 * @private
 */
function _testcase(result) {
  const attrs = `name="${_escape(result.name)}" classname="${_escape(result.protocol)}" time="${_seconds(result.result?.responseTime)}"`;
  const messages = result.failures.map(
    (f) => (f.path ? `${f.path}: ` : "") + f.message,
  );
  if (result.status === "fail") {
    return `    <testcase ${attrs}>\n      <failure type="expectation" message="${_escape(messages[0])}">${_escape(messages.join("\n"))}</failure>\n    </testcase>`;
  }
  if (result.status === "error") {
    return `    <testcase ${attrs}>\n      <error type="check" message="${_escape(result.error)}">${_escape(messages.join("\n"))}</error>\n    </testcase>`;
  }
  if (result.status === "warning") {
    return `    <testcase ${attrs}>\n      <skipped message="${_escape(result.warnings.join("; "))}"/>\n    </testcase>`;
  }
  return `    <testcase ${attrs}/>`;
}

/**
 * Build a testsuite element for an expectation file report.
 *
 * @param {Object} report - { file, error, results } report
 * @param {String} timestamp - ISO timestamp
 * @return {String} testsuite XML
 * @private
 */
function _testsuite(report, timestamp) {
  const counts = summary.summarise([report]);
  const cases = report.results.map(_testcase);
  let tests = counts.checks;
  if (report.error) {
    tests += 1;
    cases.unshift(
      `    <testcase name="${_escape(report.file)}" classname="file" time="0.000">\n      <error type="file" message="${_escape(report.error.message)}">${_escape(`could not run file: ${report.error.message}`)}</error>\n    </testcase>`,
    );
  }
  const attrs = `name="${_escape(report.file)}" tests="${tests}" failures="${counts.failed}" errors="${counts.errors}" skipped="${counts.warnings}" time="${_seconds(counts.duration)}" timestamp="${timestamp}"`;
  return cases.length > 0
    ? `  <testsuite ${attrs}>\n${cases.join("\n")}\n  </testsuite>`
    : `  <testsuite ${attrs}/>`;
}

/**
 * Format check reports as JUnit XML.
 *
 * @param {Array} reports - list of { file, error, results } from Health#checkFiles
 * @param {Object} [opts] - optional settings
 * @param {Date} [opts.generatedAt=now] - report generation time
 * @return {String} JUnit XML document
 */
function format(reports, opts) {
  opts = opts || {};
  const timestamp = (opts.generatedAt || new Date()).toISOString();
  const counts = summary.summarise(reports);
  const tests = counts.checks + reports.filter((r) => r.error).length;
  const suites = reports.map((report) => _testsuite(report, timestamp));
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<testsuites name="health" tests="${tests}" failures="${counts.failed}" errors="${counts.errors}" skipped="${counts.warnings}" time="${_seconds(counts.duration)}" timestamp="${timestamp}">`,
    ...suites,
    "</testsuites>",
  ].join("\n");
}

export default { format };
