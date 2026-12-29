---
title: Health
kind: class
longname: module:health~Health
description: Constructor for initialising Health.
---

# Health

<SourceLink href="/health/doc/jsdoc/source/health-js/#L127" label="health.js:127" />

Constructor for initialising Health.

---

## Constructor

<Signature code="new Health(opts?: Object): Health" />

**Parameters**

- `opts` (Object, optional) — optional settings, reserved for future use

---

## Instance Methods

<MemberHeading id="init" depth="3" name="init" sig="init(cb: function)" />

<MemberMeta sourceHref="/health/doc/jsdoc/source/health-js/#L138" sourceLabel="health.js:138" />

Create a sample health.yaml expectation file in the current working directory. An existing health.yaml is never overwritten.

**Parameters**

- `cb` (function) — standard cb(err, result) callback, result is the created file name

<MemberHeading id="check" depth="3" name="check" sig="check(check: Object, cb: function)" />

<MemberMeta sourceHref="/health/doc/jsdoc/source/health-js/#L174" sourceLabel="health.js:174" />

Run a single check definition. A protocol failure (connection refused, timeout, ...) is reported as a result with error status, not as an error.

Result status is one of:

- pass: every expectation matched
- warning: nothing failed but something is inconclusive, e.g. the check has no expectations, details are in warnings
- fail: at least one expectation did not match, details are in failures
- error: the check could not be run, details are in error

**Parameters**

- `check` (Object) — check definition
  - `check.protocol` (String) — one of Health.PROTOCOLS
  - `check.name` (String, optional) — check name, derived from request if omitted
  - `check.request` (Object, optional) — protocol-specific request definition
  - `check.expect` (Object, optional) — expectation to match the result against
- `cb` (function) — standard cb(err, result) callback, result has name, protocol, status, ok, failures, warnings, result, and error properties, ok is true for pass and warning status

<MemberHeading id="checkfile" depth="3" name="checkFile" sig="checkFile(file: String, cb: function)" />

<MemberMeta sourceHref="/health/doc/jsdoc/source/health-js/#L233" sourceLabel="health.js:233" />

Run every check in the `checks` array of a YAML expectation file, in parallel.

**Parameters**

- `file` (String) — path to the YAML expectation file
- `cb` (function) — standard cb(err, result) callback, result is the list of check results in file order

<MemberHeading id="checkfiles" depth="3" name="checkFiles" sig="checkFiles(files: Array, cb: function)" />

<MemberMeta sourceHref="/health/doc/jsdoc/source/health-js/#L260" sourceLabel="health.js:260" />

Run multiple YAML expectation files, one after another. An error in one file (unreadable, invalid YAML, unknown protocol) is recorded against that file and does not stop the remaining files.

**Parameters**

- `files` (Array) — paths to YAML expectation files
- `cb` (function) — standard cb(err, result) callback, result is a list of { file, error, results } reports
