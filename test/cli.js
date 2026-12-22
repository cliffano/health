"use strict";
import fs from "fs";

import bag from "bagofcli";
import referee from "@sinonjs/referee";
import sinon from "sinon";

import cli from "../lib/cli.js";
import htmlFormatter from "../lib/formatters/html.js";
import jsonFormatter from "../lib/formatters/json.js";
import textFormatter from "../lib/formatters/text.js";
import Health from "../lib/health.js";
import fixtures from "./fixtures/reports.js";
const assert = referee.assert;

const PASSING = [
  { file: "health.yaml", error: null, results: [fixtures.result("pass")] },
];
const FAILING = [
  { file: "a.yaml", error: null, results: [fixtures.result("fail")] },
];

describe("cli - exec", function () {
  afterEach(function () {
    sinon.restore();
  });

  it("should contain commands with actions when executed", function (done) {
    sinon.stub(bag, "command").value(function (base, actions) {
      assert.isString(base);
      assert.isFunction(actions.commands.init.action);
      assert.isFunction(actions.commands.check.action);
      done();
    });
    cli.exec();
  });
});

describe("cli - init", function () {
  afterEach(function () {
    sinon.restore();
  });

  it("should log created file and exit 0 when health init succeeds", function () {
    sinon.stub(bag, "command").value(function (base, actions) {
      actions.commands.init.action();
    });
    sinon.stub(Health.prototype, "init").callsArgWith(0, null, "health.yaml");
    const log = sinon.stub(console, "log");
    const exit = sinon.stub(process, "exit");
    cli.exec();
    log.restore();
    assert.isTrue(
      log.calledWithExactly("Creating sample expectation file: health.yaml"),
    );
    assert.isTrue(exit.calledWithExactly(0));
  });
});

function restoreProperty(object, key, value) {
  if (value === undefined) {
    delete object[key];
  } else {
    object[key] = value;
  }
}

describe("cli - check", function () {
  beforeEach(function () {
    this.isTTY = process.stdout.isTTY;
    this.noColor = process.env.NO_COLOR;
    this.exit = sinon.stub(process, "exit");
    this.written = [];
  });

  afterEach(function () {
    sinon.restore();
    restoreProperty(process.stdout, "isTTY", this.isTTY);
    restoreProperty(process.env, "NO_COLOR", this.noColor);
  });

  // stdout is only stubbed while the CLI runs, so mocha's own output is kept
  function runCheck(args, written) {
    sinon.stub(bag, "command").value(function (base, actions) {
      actions.commands.check.action(args);
    });
    const write = sinon
      .stub(process.stdout, "write")
      .callsFake(function (text, cb) {
        written.push(text);
        cb();
      });
    try {
      cli.exec();
    } finally {
      write.restore();
    }
  }

  it("should check health.yaml in text format and exit 0 when no option is specified and checks pass", function () {
    process.stdout.isTTY = true;
    delete process.env.NO_COLOR;
    sinon.stub(Health.prototype, "checkFiles").callsFake(function (files, cb) {
      assert.equals(files, ["health.yaml"]);
      cb(null, PASSING);
    });
    const format = sinon.stub(textFormatter, "format").returns("the report");
    runCheck({ args: [] }, this.written);
    assert.equals(format.firstCall.args[0], PASSING);
    assert.equals(format.firstCall.args[1].verbose, false);
    assert.isTrue(format.firstCall.args[1].colour);
    assert.isTrue(format.firstCall.args[1].generatedAt instanceof Date);
    assert.equals(this.written, ["the report\n"]);
    assert.isTrue(this.exit.calledWithExactly(0));
  });

  it("should not use colour when stdout is not a terminal", function () {
    process.stdout.isTTY = false;
    sinon.stub(Health.prototype, "checkFiles").callsArgWith(1, null, PASSING);
    const format = sinon.stub(textFormatter, "format").returns("report");
    runCheck({ args: [] }, this.written);
    assert.isFalse(format.firstCall.args[1].colour);
  });

  it("should not use colour when NO_COLOR is set", function () {
    process.stdout.isTTY = true;
    process.env.NO_COLOR = "1";
    sinon.stub(Health.prototype, "checkFiles").callsArgWith(1, null, PASSING);
    const format = sinon.stub(textFormatter, "format").returns("report");
    runCheck({ args: [] }, this.written);
    assert.isFalse(format.firstCall.args[1].colour);
  });

  it("should default to health.yaml when args are absent", function () {
    sinon.stub(Health.prototype, "checkFiles").callsFake(function (files, cb) {
      assert.equals(files, ["health.yaml"]);
      cb(null, PASSING);
    });
    runCheck({}, this.written);
    assert.isTrue(this.exit.calledWithExactly(0));
  });

  it("should check specified files verbosely in specified format and exit 1 when a check fails", function () {
    sinon.stub(Health.prototype, "checkFiles").callsFake(function (files, cb) {
      assert.equals(files, ["a.yaml", "b.yaml"]);
      cb(null, FAILING);
    });
    const format = sinon.stub(jsonFormatter, "format").returns("{}");
    runCheck(
      { args: ["a.yaml", "b.yaml"], verbose: true, format: "json" },
      this.written,
    );
    assert.isTrue(format.firstCall.args[1].verbose);
    assert.equals(this.written, ["{}\n"]);
    assert.isTrue(this.exit.calledWithExactly(1));
  });

  it("should write report without colour to output file and print summary when output is specified", function () {
    sinon.stub(Health.prototype, "checkFiles").callsArgWith(1, null, FAILING);
    const format = sinon.stub(htmlFormatter, "format").returns("<html>");
    sinon.stub(fs, "writeFile").callsFake(function (file, data, cb) {
      assert.equals(file, "report.html");
      assert.equals(data, "<html>\n");
      cb(null);
    });
    runCheck(
      { args: ["a.yaml"], format: "html", output: "report.html" },
      this.written,
    );
    assert.isFalse(format.firstCall.args[1].colour);
    assert.equals(this.written, [
      "Wrote html report to report.html: 0 passed, 0 warnings, 1 failed, 0 errors\n",
    ]);
    assert.isTrue(this.exit.calledWithExactly(1));
  });

  it("should exit with error when output file cannot be written", function () {
    sinon.stub(Health.prototype, "checkFiles").callsArgWith(1, null, PASSING);
    sinon.stub(fs, "writeFile").callsArgWith(2, new Error("EACCES"));
    const exitErr = sinon.stub(bag, "exit");
    runCheck({ args: [], output: "/root/report.txt" }, this.written);
    assert.equals(exitErr.firstCall.args[0].message, "EACCES");
    assert.equals(this.written, []);
  });

  it("should exit with error without running checks when format is unknown", function () {
    const checkFiles = sinon.stub(Health.prototype, "checkFiles");
    const exitErr = sinon.stub(bag, "exit");
    runCheck({ args: [], format: "xml" }, this.written);
    assert.equals(
      exitErr.firstCall.args[0].message,
      'Unknown format "xml" (supported: text, json, junit, html)',
    );
    assert.isFalse(checkFiles.called);
  });

  it("should exit with error when checks cannot be run", function () {
    sinon
      .stub(Health.prototype, "checkFiles")
      .callsArgWith(1, new Error("someerror"));
    const exitErr = sinon.stub(bag, "exit");
    runCheck({ args: ["a.yaml"] }, this.written);
    assert.equals(exitErr.firstCall.args[0].message, "someerror");
  });
});
