"use strict";
import referee from "@sinonjs/referee";
import sinon from "sinon";

import html from "../../lib/formatters/html.js";
import fixtures from "../fixtures/reports.js";
const assert = referee.assert;

function render(reports) {
  return html.format(reports, {
    generatedAt: new Date("2026-01-01T09:30:15.123Z"),
  });
}

describe("html - format", function () {
  afterEach(function () {
    sinon.restore();
  });

  it("should render a self-contained document without scripts or external assets", function () {
    const page = render(fixtures.reports());
    assert.isTrue(page.startsWith("<!DOCTYPE html>"));
    assert.isTrue(page.includes("<style>"));
    assert.isFalse(/<script|<link|src=|https?:\/\//.test(page));
  });

  it("should show red banner, readable time and counts when something failed", function () {
    const page = render(fixtures.reports());
    assert.isTrue(
      page.includes("<title>Health report: Some checks did not pass</title>"),
    );
    assert.isTrue(page.includes('<div class="banner fail" role="status">'));
    assert.isTrue(
      page.includes(
        '<time datetime="2026-01-01T09:30:15.123Z">2026-01-01 09:30:15 UTC</time> · 4 files · 4 checks',
      ),
    );
    assert.isTrue(
      page.includes("<p>1 passed, 1 warning, 1 failed, 2 errors</p>"),
    );
    assert.isTrue(
      page.includes(
        '<div class="tile error"><div class="count">2</div><div class="label">Errors</div></div>',
      ),
    );
  });

  it("should show green banner and muted zero tiles when every check passed", function () {
    const page = render([
      { file: "a.yaml", error: null, results: [fixtures.result("pass")] },
    ]);
    assert.isTrue(page.includes('<div class="banner pass" role="status">'));
    assert.isTrue(page.includes("All checks passed"));
    assert.isTrue(page.includes("1 file · 1 check"));
    assert.isTrue(page.includes('<div class="tile fail zero">'));
  });

  it("should show yellow banner when there are only warnings", function () {
    const page = render([
      { file: "a.yaml", error: null, results: [fixtures.result("warning")] },
    ]);
    assert.isTrue(page.includes('<div class="banner warning" role="status">'));
    assert.isTrue(page.includes("Passed with warnings"));
  });

  it("should render each check with status class, pill, protocol and time", function () {
    const page = render(fixtures.reports());
    assert.isTrue(
      page.includes(
        '<div class="check pass"><div class="head"><span class="pill pass"><span aria-hidden="true">✓</span> Passed</span><span class="name">api up</span><span class="protocol mono">http</span><span class="time mono">12 ms</span></div>',
      ),
    );
    assert.isTrue(page.includes('<div class="check warning">'));
    assert.isTrue(page.includes('<div class="check error">'));
    assert.isTrue(
      page.includes(
        "<li>no expectations, only verifies that the request succeeds</li>",
      ),
    );
  });

  it("should escape names, messages and captured results", function () {
    const page = render(fixtures.reports());
    assert.isTrue(
      page.includes('<span class="name">maintenance &lt;up&gt;</span>'),
    );
    assert.isTrue(
      page.includes(
        "<li><code>body</code>: expected string to contain &quot;ok&quot;</li>",
      ),
    );
    assert.isTrue(page.includes("<li>check failed: connect ECONNREFUSED</li>"));
    assert.isFalse(page.includes("maintenance <up>"));
  });

  it("should truncate long captured strings", function () {
    const page = render(fixtures.reports());
    assert.isTrue(page.includes(`${"x".repeat(2000)}… (5 more characters)`));
    assert.isFalse(page.includes("x".repeat(2001)));
  });

  it("should omit captured result when check errored", function () {
    const page = render([
      {
        file: "a.yaml",
        error: null,
        results: [fixtures.reports()[1].results[0]],
      },
    ]);
    assert.isFalse(page.includes("Captured result"));
  });

  it("should show file pills with singular and plural labels", function () {
    const page = render(fixtures.reports());
    assert.isTrue(page.includes("✓</span> 1 passed</span>"));
    assert.isTrue(page.includes("!</span> 1 warning</span>"));
    const many = render([
      {
        file: "a.yaml",
        error: null,
        results: [fixtures.result("error"), fixtures.result("error")],
      },
    ]);
    assert.isTrue(many.includes("✗</span> 2 errors</span>"));
  });

  it("should show notes for unreadable and empty files", function () {
    const page = render(fixtures.reports());
    assert.isTrue(
      page.includes(
        '<div class="note error">✗ Could not run file: ENOENT &amp; &lt;gone&gt;</div>',
      ),
    );
    assert.isTrue(
      page.includes('<div class="note warning">! No checks in this file</div>'),
    );
  });

  it("should default generation time to now when unspecified", function () {
    const clock = sinon.useFakeTimers(new Date("2026-02-02T00:00:00Z"));
    const page = html.format([]);
    clock.restore();
    assert.isTrue(page.includes("2026-02-02 00:00:00 UTC"));
    assert.isTrue(page.includes("0 files · 0 checks"));
  });
});
