---
title: util
kind: module
longname: module:util
description: Small helpers shared by the protocol checkers.
---

# util

<SourceLink href="/health/doc/jsdoc/source/util-js/#L8" label="util.js:8" />

Small helpers shared by the protocol checkers.

---

## Instance Methods

<MemberHeading id="once" depth="3" name="once" sig="once(cb: function): function" />

<MemberMeta sourceHref="/health/doc/jsdoc/source/util-js/#L18" sourceLabel="util.js:18" />

Wrap a callback so that only its first invocation takes effect. Network events can race (e.g. timeout vs. error vs. data), this guarantees that a checker reports exactly one outcome.

**Parameters**

- `cb` (function) — standard cb(err, result) callback

**Returns**

- `function` — callback that ignores every call after the first

<MemberHeading id="elapsed" depth="3" name="elapsed" sig="elapsed(start: Number): Number" />

<MemberMeta sourceHref="/health/doc/jsdoc/source/util-js/#L34" sourceLabel="util.js:34" />

Milliseconds elapsed since a performance.now() start mark, rounded.

**Parameters**

- `start` (Number) — performance.now() value captured at the start

**Returns**

- `Number` — elapsed time in milliseconds

<MemberHeading id="parsejson" depth="3" name="parseJson" sig="parseJson(text: String): *" />

<MemberMeta sourceHref="/health/doc/jsdoc/source/util-js/#L44" sourceLabel="util.js:44" />

Parse text as JSON, returning undefined instead of throwing.

**Parameters**

- `text` (String) — text to parse

**Returns**

- `*` — parsed value, or undefined when text is not valid JSON

<MemberHeading id="daysremaining" depth="3" name="daysRemaining" sig="daysRemaining(validTo: String): Number" />

<MemberMeta sourceHref="/health/doc/jsdoc/source/util-js/#L58" sourceLabel="util.js:58" />

Number of whole days between now and a certificate expiry date.

**Parameters**

- `validTo` (String) — certificate valid_to date string

**Returns**

- `Number` — days remaining (negative when expired), undefined when unknown

<MemberHeading id="payload" depth="3" name="payload" sig="payload(sendHex?: String, send?: String): Buffer" />

<MemberMeta sourceHref="/health/doc/jsdoc/source/util-js/#L71" sourceLabel="util.js:71" />

Build the bytes to send from either a hex string or a text payload.

**Parameters**

- `sendHex` (String, optional) — payload as hex string, takes precedence
- `send` (String, optional) — payload as text

**Returns**

- `Buffer` — payload, undefined when neither is specified
