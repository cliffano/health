"use strict";
/**
 * Human readable text report, the default CLI format.
 *
 * @module formatters/text
 */
import nodeUtil from "util";

import summary from "../summary.js";

const SYMBOLS = { pass: "✓", warning: "!", fail: "✗", error: "✗" };
const COLOURS = { pass: "green", warning: "yellow", fail: "red", error: "red" };
const INDENT = "      ";

/**
 * Build a styling function. Styles are only applied when colour is enabled,
 * and util.styleText still drops them when stdout is not a TTY or NO_COLOR
 * is set.
 *
 * @param {Boolean} colour - whether to apply styles
 * @return {Function} style(format, text) function
 * @private
 */
function _styler(colour) {
  return function (format, text) {
    return colour ? nodeUtil.styleText(format, text) : text;
  };
}

/**
 * Build the output lines for a single check result.
 *
 * @param {Object} result - check result from Health#check
 * @param {Object} opts - verbose and style settings
 * @return {Array} output lines
 * @private
 */
function _resultLines(result, opts) {
  const style = opts.style;
  const colour = COLOURS[result.status];
  const time =
    result.result?.responseTime !== undefined
      ? ` ${style("dim", `(${result.result.responseTime}ms)`)}`
      : "";
  const name =
    result.status === "pass" ? result.name : style(colour, result.name);
  const lines = [`  ${style(colour, SYMBOLS[result.status])} ${name}${time}`];
  result.failures.forEach(function (failure) {
    const path = failure.path ? `${failure.path}: ` : "";
    lines.push(`${INDENT}${style(colour, `${path}${failure.message}`)}`);
  });
  result.warnings.forEach(function (warning) {
    lines.push(`${INDENT}${style(colour, `warning: ${warning}`)}`);
  });
  if (opts.verbose && result.result) {
    const json = JSON.stringify(result.result, null, 2);
    lines.push(style("dim", json.replace(/^/gm, INDENT)));
  }
  return lines;
}

/**
 * Format check reports as human readable text.
 *
 * @param {Array} reports - list of { file, error, results } from Health#checkFiles
 * @param {Object} [opts] - optional settings
 * @param {Boolean} [opts.verbose=false] - include each check's full captured result
 * @param {Boolean} [opts.colour=true] - apply terminal colours
 * @return {String} report text
 */
function format(reports, opts) {
  opts = opts || {};
  const style = _styler(opts.colour !== false);
  const settings = { verbose: opts.verbose === true, style };
  const lines = [];
  reports.forEach(function (report) {
    lines.push(style("dim", report.file));
    if (report.error) {
      lines.push(
        `  ${style("red", `✗ could not run file: ${report.error.message}`)}`,
      );
    }
    report.results.forEach(function (result) {
      lines.push(..._resultLines(result, settings));
    });
  });
  const counts = summary.summarise(reports);
  lines.push("", style(COLOURS[counts.status], summary.describe(counts)));
  return lines.join("\n");
}

export default { format };
