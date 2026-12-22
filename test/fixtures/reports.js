"use strict";
/**
 * Shared check reports covering every status, used by formatter tests.
 */

function result(status, overrides) {
  return Object.assign(
    {
      name: `${status} check`,
      protocol: "http",
      status,
      ok: status === "pass" || status === "warning",
      failures: [],
      warnings: [],
      result: { responseTime: 12 },
    },
    overrides,
  );
}

function reports() {
  return [
    {
      file: "web.yaml",
      error: null,
      results: [
        result("pass", { name: "api up" }),
        result("warning", {
          name: "status page",
          warnings: [
            "no expectations, only verifies that the request succeeds",
          ],
          result: { responseTime: 8 },
        }),
        result("fail", {
          name: "maintenance <up>",
          failures: [
            { path: "status", message: "expected 200, got 503" },
            { path: "body", message: 'expected string to contain "ok"' },
          ],
          result: { responseTime: 5, body: "x".repeat(2005) },
        }),
      ],
    },
    {
      file: "infra.yaml",
      error: null,
      results: [
        result("error", {
          name: "db port",
          protocol: "tcp",
          error: "connect ECONNREFUSED",
          failures: [
            { path: "", message: "check failed: connect ECONNREFUSED" },
          ],
          result: null,
        }),
      ],
    },
    { file: "missing.yaml", error: new Error("ENOENT & <gone>"), results: [] },
    { file: "empty.yaml", error: null, results: [] },
  ];
}

export default { result, reports };
