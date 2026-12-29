---
title: formatters/html
kind: module
longname: module:formatters/html
description: "Self-contained HTML report: inline styles, no scripts or external assets, so it can be opened offline, attached to CI runs, and printed. Green means pass, yellow means warning (neither passed nor failed), and red means fail or error. Every status also has an icon and a label, so the report does not rely on colour alone."
---

# formatters/html

<SourceLink href="/health/doc/jsdoc/source/formatters/html-js/#L12" label="html.js:12" />

Self-contained HTML report: inline styles, no scripts or external assets, so it can be opened offline, attached to CI runs, and printed.

Green means pass, yellow means warning (neither passed nor failed), and red means fail or error. Every status also has an icon and a label, so the report does not rely on colour alone.

---

## Instance Methods

<MemberHeading id="format" depth="3" name="format" sig="format(reports: Array, opts?: Object): String" />

<MemberMeta sourceHref="/health/doc/jsdoc/source/formatters/html-js/#L256" sourceLabel="html.js:256" />

Format check reports as a self-contained HTML page.

**Parameters**

- `reports` (Array) — list of { file, error, results } from Health#checkFiles
- `opts` (Object, optional) — optional settings
  - `opts.generatedAt` (Date, optional, default: `now`) — report generation time

**Returns**

- `String` — HTML document
