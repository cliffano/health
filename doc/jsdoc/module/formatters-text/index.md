---
title: formatters/text
kind: module
longname: module:formatters/text
description: Human readable text report, the default CLI format.
---

# formatters/text

<SourceLink href="/health/doc/jsdoc/source/formatters/text-js/#L7" label="text.js:7" />

Human readable text report, the default CLI format.

---

## Instance Methods

<MemberHeading id="format" depth="3" name="format" sig="format(reports: Array, opts?: Object): String" />

<MemberMeta sourceHref="/health/doc/jsdoc/source/formatters/text-js/#L71" sourceLabel="text.js:71" />

Format check reports as human readable text.

**Parameters**

- `reports` (Array) — list of { file, error, results } from Health#checkFiles
- `opts` (Object, optional) — optional settings
  - `opts.verbose` (Boolean, optional, default: `false`) — include each check's full captured result
  - `opts.colour` (Boolean, optional, default: `true`) — apply terminal colours

**Returns**

- `String` — report text
