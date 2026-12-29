---
title: summary
kind: module
longname: module:summary
description: Summary counts and overall status of check reports, shared by every report format.
---

# summary

<SourceLink href="/health/doc/jsdoc/source/summary-js/#L9" label="summary.js:9" />

Summary counts and overall status of check reports, shared by every report format.

---

## Instance Methods

<MemberHeading id="summarise" depth="3" name="summarise" sig="summarise(reports: Array): Object" />

<MemberMeta sourceHref="/health/doc/jsdoc/source/summary-js/#L36" sourceLabel="summary.js:36" />

Summarise check reports. A file that could not be run counts as an error. Overall status is fail when anything failed or errored, warning when there is a warning or no check was run at all, pass otherwise.

**Parameters**

- `reports` (Array) — list of { file, error, results } from Health#checkFiles

**Returns**

- `Object` — { status, files, checks, passed, warnings, failed, errors, duration }

<MemberHeading id="describe" depth="3" name="describe" sig="describe(summary: Object): String" />

<MemberMeta sourceHref="/health/doc/jsdoc/source/summary-js/#L72" sourceLabel="summary.js:72" />

One-line description of a summary.

**Parameters**

- `summary` (Object) — summary from summarise

**Returns**

- `String` — e.g. 3 passed, 1 warning, 0 failed, 0 errors

<MemberHeading id="exitcode" depth="3" name="exitCode" sig="exitCode(summary: Object): Number" />

<MemberMeta sourceHref="/health/doc/jsdoc/source/summary-js/#L87" sourceLabel="summary.js:87" />

Process exit code for a summary, 1 when anything failed or errored.

**Parameters**

- `summary` (Object) — summary from summarise

**Returns**

- `Number` — exit code
