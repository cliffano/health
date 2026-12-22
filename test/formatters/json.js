"use strict";
import referee from "@sinonjs/referee";
import sinon from "sinon";

import json from "../../lib/formatters/json.js";
import fixtures from "../fixtures/reports.js";
const assert = referee.assert;

describe("json - format", function () {
  afterEach(function () {
    sinon.restore();
  });

  it("should include generation time, summary, and every file when reports are mixed", function () {
    const reports = fixtures.reports();
    const doc = JSON.parse(
      json.format(reports, {
        generatedAt: new Date("2026-01-01T00:00:00Z"),
      }),
    );
    assert.equals(doc.generatedAt, "2026-01-01T00:00:00.000Z");
    assert.equals(doc.summary.status, "fail");
    assert.equals(doc.summary.errors, 2);
    assert.equals(
      doc.files.map((f) => [f.file, f.error, f.results.length]),
      [
        ["web.yaml", null, 3],
        ["infra.yaml", null, 1],
        ["missing.yaml", "ENOENT & <gone>", 0],
        ["empty.yaml", null, 0],
      ],
    );
    assert.equals(doc.files[0].results[1].status, "warning");
  });

  it("should default generation time to now when unspecified", function () {
    const clock = sinon.useFakeTimers(new Date("2026-02-02T00:00:00Z"));
    const doc = JSON.parse(json.format([]));
    clock.restore();
    assert.equals(doc.generatedAt, "2026-02-02T00:00:00.000Z");
    assert.equals(doc.files, []);
  });
});
