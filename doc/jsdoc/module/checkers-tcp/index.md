---
title: checkers/tcp
kind: module
longname: module:checkers/tcp
description: TCP checker, built on the core net module. Opens a connection, optionally sends a payload, and captures whatever the server sends back.
---

# checkers/tcp

<SourceLink href="/health/doc/jsdoc/source/checkers/tcp-js/#L8" label="tcp.js:8" />

TCP checker, built on the core net module. Opens a connection, optionally sends a payload, and captures whatever the server sends back.

---

## Instance Methods

<MemberHeading id="check" depth="3" name="check" sig="check(req: Object, cb: function)" />

<MemberMeta sourceHref="/health/doc/jsdoc/source/checkers/tcp-js/#L28" sourceLabel="tcp.js:28" />

Connect to a TCP port and capture the response.

**Parameters**

- `req` (Object) — request definition
  - `req.host` (String) — host to connect to
  - `req.port` (Number) — port to connect to
  - `req.send` (String, optional) — text payload to send after connecting
  - `req.sendHex` (String, optional) — payload as hex string, takes precedence
  - `req.timeout` (Number, optional, default: `5000`) — connect timeout in milliseconds
  - `req.readTimeout` (Number, optional, default: `2000`) — time to collect data after connecting
  - `req.encoding` (String, optional, default: `utf8`) — encoding of the returned data string
- `cb` (function) — standard cb(err, result) callback
