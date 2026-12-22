"use strict";
import referee from "@sinonjs/referee";

import summary from "../lib/summary.js";
import fixtures from "./fixtures/reports.js";
const assert = referee.assert;

describe("summary - summarise", function () {
  it("should count every status and file errors when reports are mixed", function () {
    assert.equals(summary.summarise(fixtures.reports()), {
      status: "fail",
      files: 4,
      checks: 4,
      passed: 1,
      warnings: 1,
      failed: 1,
      errors: 2,
      duration: 25,
    });
  });

  it("should report pass status when every check passed", function () {
    const counts = summary.summarise([
      { file: "a.yaml", error: null, results: [fixtures.result("pass")] },
    ]);
    assert.equals(counts.status, "pass");
  });

  it("should report warning status when there are warnings but no failures", function () {
    const counts = summary.summarise([
      {
        file: "a.yaml",
        error: null,
        results: [fixtures.result("pass"), fixtures.result("warning")],
      },
    ]);
    assert.equals(counts.status, "warning");
  });

  it("should report warning status when no check was run", function () {
    const counts = summary.summarise([
      { file: "a.yaml", error: null, results: [] },
    ]);
    assert.equals(counts.status, "warning");
    assert.equals(counts.checks, 0);
  });

  it("should report fail status when only a file error happened", function () {
    const counts = summary.summarise([
      { file: "a.yaml", error: new Error("ENOENT"), results: [] },
    ]);
    assert.equals(counts.status, "fail");
    assert.equals(counts.errors, 1);
  });
});

describe("summary - describe", function () {
  it("should pluralise warnings and errors when counts are not one", function () {
    assert.equals(
      summary.describe({ passed: 2, warnings: 0, failed: 3, errors: 2 }),
      "2 passed, 0 warnings, 3 failed, 2 errors",
    );
  });

  it("should use singular warning and error when counts are one", function () {
    assert.equals(
      summary.describe({ passed: 1, warnings: 1, failed: 1, errors: 1 }),
      "1 passed, 1 warning, 1 failed, 1 error",
    );
  });
});

describe("summary - exitCode", function () {
  it("should return 1 when status is fail", function () {
    assert.equals(summary.exitCode({ status: "fail" }), 1);
  });

  it("should return 0 when status is pass or warning", function () {
    assert.equals(summary.exitCode({ status: "pass" }), 0);
    assert.equals(summary.exitCode({ status: "warning" }), 0);
  });
});
