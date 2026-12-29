---
title: matcher
kind: module
longname: module:matcher
description: "Expectation matcher. An expected value can be: a scalar: strict equality an array: deep equality a plain object: partial deep match, only the listed keys are checked an operator object: every key starts with $ Supported operators: $eq, $ne, $gt, $gte, $lt, $lte, $contains, $matches, $exists, $in, $length, $not, $type."
---

# matcher

<SourceLink href="/health/doc/jsdoc/source/matcher-js/#L18" label="matcher.js:18" />

Expectation matcher.

An expected value can be:

- a scalar: strict equality
- an array: deep equality
- a plain object: partial deep match, only the listed keys are checked
- an operator object: every key starts with `$`

Supported operators: `$eq`, `$ne`, `$gt`, `$gte`, `$lt`, `$lte`, `$contains`, `$matches`, `$exists`, `$in`, `$length`, `$not`, `$type`.

---

## Instance Methods

<MemberHeading
  id="match"
  depth="3"
  name="match"
  sig="match(
	actual: *,
	expected: *,
	path?: String,
	failures?: Array,
): Array"
/>

<MemberMeta sourceHref="/health/doc/jsdoc/source/matcher-js/#L176" sourceLabel="matcher.js:176" />

Match an actual value against an expected value.

**Parameters**

- `actual` (\*) — actual value captured from the protocol response
- `expected` (\*) — expected value, see module description
- `path` (String, optional, default: `""`) — dotted path of the value, used in failures
- `failures` (Array, optional, default: `[]`) — list that failures are appended to

**Returns**

- `Array` — failures, each with path and message properties
