"use strict";
/**
 * Machine readable JSON report.
 *
 * @module formatters/json
 */
import summary from "../summary.js";

/**
 * Format check reports as JSON.
 *
 * @param {Array} reports - list of { file, error, results } from Health#checkFiles
 * @param {Object} [opts] - optional settings
 * @param {Date} [opts.generatedAt=now] - report generation time
 * @return {String} JSON document with generatedAt, summary, and files
 */
function format(reports, opts) {
  opts = opts || {};
  const generatedAt = opts.generatedAt || new Date();
  return JSON.stringify(
    {
      generatedAt: generatedAt.toISOString(),
      summary: summary.summarise(reports),
      files: reports.map(function (report) {
        return {
          file: report.file,
          error: report.error ? report.error.message : null,
          results: report.results,
        };
      }),
    },
    null,
    2,
  );
}

export default { format };
