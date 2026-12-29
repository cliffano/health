---
title: checkers/tls
kind: module
longname: module:checkers/tls
description: "TLS checker, built on the core tls module. Works against any TLS port (HTTPS, SMTPS, IMAPS, LDAPS, databases, ...). rejectUnauthorized defaults to false so that invalid certificates can be inspected and asserted on (authorized: false) instead of erroring out."
---

# checkers/tls

<SourceLink href="/health/doc/jsdoc/source/checkers/tls-js/#L11" label="tls.js:11" />

TLS checker, built on the core tls module. Works against any TLS port (HTTPS, SMTPS, IMAPS, LDAPS, databases, ...).

`rejectUnauthorized` defaults to false so that invalid certificates can be inspected and asserted on (`authorized: false`) instead of erroring out.

---

## Instance Methods

<MemberHeading id="check" depth="3" name="check" sig="check(req: Object, cb: function)" />

<MemberMeta sourceHref="/health/doc/jsdoc/source/checkers/tls-js/#L53" sourceLabel="tls.js:53" />

Open a TLS connection and capture handshake and certificate details.

**Parameters**

- `req` (Object) — request definition
  - `req.host` (String) — host to connect to
  - `req.port` (Number, optional, default: `443`) — port to connect to
  - `req.servername` (String, optional) — SNI name, defaults to host
  - `req.alpnProtocols` (Array, optional) — ALPN protocols to offer, e.g. h2
  - `req.timeout` (Number, optional, default: `5000`) — timeout in milliseconds
  - `req.rejectUnauthorized` (Boolean, optional, default: `false`) — fail on invalid certificates
- `cb` (function) — standard cb(err, result) callback
