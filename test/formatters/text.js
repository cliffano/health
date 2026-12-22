"use strict";
import nodeUtil from "util";

import referee from "@sinonjs/referee";
import sinon from "sinon";

import text from "../../lib/formatters/text.js";
import fixtures from "../fixtures/reports.js";
const assert = referee.assert;

describe("text - format", function () {
  afterEach(function () {
    sinon.restore();
  });

  it("should list every status, failure, warning and summary when reports are mixed", function () {
    const output = text.format(fixtures.reports(), { colour: false });
    assert.equals(
      output,
      [
        "web.yaml",
        "  ✓ api up (12ms)",
        "  ! status page (8ms)",
        "      warning: no expectations, only verifies that the request succeeds",
        "  ✗ maintenance <up> (5ms)",
        "      status: expected 200, got 503",
        '      body: expected string to contain "ok"',
        "infra.yaml",
        "  ✗ db port",
        "      check failed: connect ECONNREFUSED",
        "missing.yaml",
        "  ✗ could not run file: ENOENT & <gone>",
        "empty.yaml",
        "",
        "1 passed, 1 warning, 1 failed, 2 errors",
      ].join("\n"),
    );
  });

  it("should include full captured result when verbose is true", function () {
    const output = text.format(
      [
        {
          file: "a.yaml",
          error: null,
          results: [fixtures.result("pass", { result: { status: 200 } })],
        },
      ],
      { verbose: true, colour: false },
    );
    assert.equals(
      output,
      [
        "a.yaml",
        "  ✓ pass check",
        "      {",
        '        "status": 200',
        "      }",
        "",
        "1 passed, 0 warnings, 0 failed, 0 errors",
      ].join("\n"),
    );
  });

  it("should apply status colours when colour is enabled by default", function () {
    const styleText = sinon
      .stub(nodeUtil, "styleText")
      .callsFake((format, value) => `<${format}>${value}`);
    const output = text.format([
      {
        file: "a.yaml",
        error: null,
        results: [fixtures.result("pass"), fixtures.result("warning")],
      },
    ]);
    assert.isTrue(output.includes("<green>✓ pass check"));
    assert.isTrue(output.includes("<yellow>! <yellow>warning check"));
    assert.isTrue(output.includes("<dim>(12ms)"));
    assert.isTrue(output.includes("<yellow>1 passed, 1 warning"));
    assert.isTrue(styleText.called);
  });
});
