---
title: formatters/json
kind: module
longname: module:formatters/json
description: Machine readable JSON report.
---

# formatters/json

<SourceLink href="/health/doc/jsdoc/source/formatters/json-js/#L7" label="json.js:7" />

Machine readable JSON report.

---

## Instance Methods

<MemberHeading id="format" depth="3" name="format" sig="format(reports: Array, opts?: Object): String" />

<MemberMeta sourceHref="/health/doc/jsdoc/source/formatters/json-js/#L17" sourceLabel="json.js:17" />

Format check reports as JSON.

**Parameters**

- `reports` (Array) — list of { file, error, results } from Health#checkFiles
- `opts` (Object, optional) — optional settings
  - `opts.generatedAt` (Date, optional, default: `now`) — report generation time

**Returns**

- `String` — JSON document with generatedAt, summary, and files
