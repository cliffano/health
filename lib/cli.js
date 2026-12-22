"use strict";
/**
 * Health command line interface.
 *
 * @module cli
 */
import fs from "fs";
import p from "path";
import { fileURLToPath } from "url";

import bag from "bagofcli";

import htmlFormatter from "./formatters/html.js";
import jsonFormatter from "./formatters/json.js";
import junitFormatter from "./formatters/junit.js";
import textFormatter from "./formatters/text.js";
import Health from "./health.js";
import summary from "./summary.js";

const DIRNAME = p.dirname(fileURLToPath(import.meta.url));
const DEFAULT_FILE = "health.yaml";
const DEFAULT_FORMAT = "text";

const FORMATTERS = {
  text: textFormatter,
  json: jsonFormatter,
  junit: junitFormatter,
  html: htmlFormatter,
};

/**
 * Whether the text report should use terminal colours: only when writing
 * to a terminal, and NO_COLOR (https://no-color.org) is not set.
 *
 * @param {Object} args - parsed command options
 * @return {Boolean} true when colours should be used
 * @private
 */
function _useColour(args) {
  return !args.output && process.stdout.isTTY === true && !process.env.NO_COLOR;
}

/**
 * Write text to stdout, then exit once it has been flushed, so that large
 * reports piped to another process are not truncated.
 *
 * @param {String} text - text to write
 * @param {Number} code - process exit code
 * @private
 */
function _writeAndExit(text, code) {
  process.stdout.write(`${text}\n`, function () {
    process.exit(code);
  });
}

/**
 * Create a sample health.yaml expectation file.
 *
 * @private
 */
function _init() {
  new Health().init(
    bag.exitCb(null, function (file) {
      console.log(`Creating sample expectation file: ${file}`);
    }),
  );
}

/**
 * Run the checks in the specified YAML files, default health.yaml, and
 * report them in the specified format, to stdout or to a file. Exit with
 * code 0 when nothing failed or errored, 1 otherwise.
 *
 * @param {Object} args - parsed command options and positional args
 * @private
 */
function _check(args) {
  const format = args.format || DEFAULT_FORMAT;
  const formatter = FORMATTERS[format];
  if (!formatter) {
    bag.exit(
      new Error(
        `Unknown format "${format}" (supported: ${Object.keys(FORMATTERS).join(", ")})`,
      ),
    );
    return;
  }
  const files = args.args && args.args.length > 0 ? args.args : [DEFAULT_FILE];
  new Health().checkFiles(files, function (err, reports) {
    if (err) {
      bag.exit(err);
      return;
    }
    const counts = summary.summarise(reports);
    const code = summary.exitCode(counts);
    const report = formatter.format(reports, {
      verbose: args.verbose === true,
      colour: _useColour(args),
      generatedAt: new Date(),
    });
    if (!args.output) {
      _writeAndExit(report, code);
      return;
    }
    fs.writeFile(args.output, `${report}\n`, function (writeErr) {
      if (writeErr) {
        bag.exit(writeErr);
        return;
      }
      _writeAndExit(
        `Wrote ${format} report to ${args.output}: ${summary.describe(counts)}`,
        code,
      );
    });
  });
}

/**
 * Execute Health CLI.
 */
function exec() {
  const actions = {
    commands: {
      init: { action: _init },
      check: { action: _check },
    },
  };

  bag.command(DIRNAME, actions);
}

export default { exec };
