---
title: formatters/junit
kind: module
longname: module:formatters/junit
description: "JUnit XML report, readable by most CI systems. Mapping: each expectation file is a testsuite and each check a testcase. A fail status becomes a failure, an error status or an unreadable file becomes an error, and a warning status becomes skipped, since JUnit has no warning outcome and CI tools render skipped as neither passed nor failed."
---

# formatters/junit

<SourceLink href="/health/doc/jsdoc/source/formatters/junit-js/#L12" label="junit.js:12" />

JUnit XML report, readable by most CI systems.

Mapping: each expectation file is a testsuite and each check a testcase. A fail status becomes a failure, an error status or an unreadable file becomes an error, and a warning status becomes skipped, since JUnit has no warning outcome and CI tools render skipped as neither passed nor failed.

---

## Instance Methods

<MemberHeading id="format" depth="3" name="format" sig="format(reports: Array, opts?: Object): String" />

<MemberMeta sourceHref="/health/doc/jsdoc/source/formatters/junit-js/#L104" sourceLabel="junit.js:104" />

Format check reports as JUnit XML.

**Parameters**

- `reports` (Array) — list of { file, error, results } from Health#checkFiles
- `opts` (Object, optional) — optional settings
  - `opts.generatedAt` (Date, optional, default: `now`) — report generation time

**Returns**

- `String` — JUnit XML document
