"use strict";
import referee from "@sinonjs/referee";
import sinon from "sinon";

import junit from "../../lib/formatters/junit.js";
import fixtures from "../fixtures/reports.js";
const assert = referee.assert;

const TIMESTAMP = "2026-01-01T00:00:00.000Z";

describe("junit - format", function () {
  beforeEach(function () {
    this.xml = junit.format(fixtures.reports(), {
      generatedAt: new Date(TIMESTAMP),
    });
  });

  afterEach(function () {
    sinon.restore();
  });

  it("should declare XML and total counts on testsuites", function () {
    assert.isTrue(
      this.xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n'),
    );
    assert.isTrue(
      this.xml.includes(
        `<testsuites name="health" tests="5" failures="1" errors="2" skipped="1" time="0.025" timestamp="${TIMESTAMP}">`,
      ),
    );
    assert.isTrue(this.xml.endsWith("</testsuites>"));
  });

  it("should map each file to a testsuite with its own counts", function () {
    assert.isTrue(
      this.xml.includes(
        `<testsuite name="web.yaml" tests="3" failures="1" errors="0" skipped="1" time="0.025" timestamp="${TIMESTAMP}">`,
      ),
    );
    assert.isTrue(
      this.xml.includes(
        `<testsuite name="empty.yaml" tests="0" failures="0" errors="0" skipped="0" time="0.000" timestamp="${TIMESTAMP}"/>`,
      ),
    );
  });

  it("should map pass to a plain testcase with protocol as classname", function () {
    assert.isTrue(
      this.xml.includes(
        '<testcase name="api up" classname="http" time="0.012"/>',
      ),
    );
  });

  it("should map warning to skipped", function () {
    assert.isTrue(
      this.xml.includes(
        '<skipped message="no expectations, only verifies that the request succeeds"/>',
      ),
    );
  });

  it("should map fail to failure with every failure message escaped", function () {
    assert.isTrue(
      this.xml.includes(
        '<testcase name="maintenance &lt;up&gt;" classname="http" time="0.005">',
      ),
    );
    assert.isTrue(
      this.xml.includes(
        '<failure type="expectation" message="status: expected 200, got 503">status: expected 200, got 503\nbody: expected string to contain &quot;ok&quot;</failure>',
      ),
    );
  });

  it("should map error to error with zero time when there is no result", function () {
    assert.isTrue(
      this.xml.includes(
        '<testcase name="db port" classname="tcp" time="0.000">\n      <error type="check" message="connect ECONNREFUSED">check failed: connect ECONNREFUSED</error>',
      ),
    );
  });

  it("should map unreadable file to an error testcase", function () {
    assert.isTrue(
      this.xml.includes(
        '<testcase name="missing.yaml" classname="file" time="0.000">\n      <error type="file" message="ENOENT &amp; &lt;gone&gt;">could not run file: ENOENT &amp; &lt;gone&gt;</error>',
      ),
    );
  });

  it("should strip characters that are invalid in XML", function () {
    const xml = junit.format(
      [
        {
          file: "a.yaml",
          error: null,
          results: [fixtures.result("pass", { name: "bell\u0007 'x'" })],
        },
      ],
      { generatedAt: new Date(TIMESTAMP) },
    );
    assert.isTrue(xml.includes('name="bell &apos;x&apos;"'));
  });

  it("should default timestamp to now and omit path prefix when failure has no path", function () {
    const clock = sinon.useFakeTimers(new Date("2026-02-02T00:00:00Z"));
    const xml = junit.format([
      {
        file: "a.yaml",
        error: null,
        results: [
          fixtures.result("fail", {
            failures: [{ path: "", message: "expected object, got null" }],
          }),
        ],
      },
    ]);
    clock.restore();
    assert.isTrue(xml.includes('timestamp="2026-02-02T00:00:00.000Z"'));
    assert.isTrue(xml.includes('message="expected object, got null"'));
  });
});
