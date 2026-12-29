---
title: checkers/http2
kind: module
longname: module:checkers/http2
description: HTTP/2 checker, built on the core http2 module. Supports https:// (h2 over TLS, negotiated via ALPN) and http:// (plaintext h2c).
---

# checkers/http2

<SourceLink href="/health/doc/jsdoc/source/checkers/http2-js/#L8" label="http2.js:8" />

HTTP/2 checker, built on the core http2 module. Supports https\:// (h2 over TLS, negotiated via ALPN) and http\:// (plaintext h2c).

---

## Instance Methods

<MemberHeading id="check" depth="3" name="check" sig="check(req: Object, cb: function)" />

<MemberMeta sourceHref="/health/doc/jsdoc/source/checkers/http2-js/#L27" sourceLabel="http2.js:27" />

Perform an HTTP/2 request and capture the response.

**Parameters**

- `req` (Object) — request definition
  - `req.url` (String) — request URL, http\:// or https\://
  - `req.method` (String, optional, default: `GET`) — request method
  - `req.headers` (Object, optional) — request headers
  - `req.body` (String, optional) — request body
  - `req.timeout` (Number, optional, default: `10000`) — timeout in milliseconds
  - `req.rejectUnauthorized` (Boolean, optional, default: `true`) — verify TLS certificates
- `cb` (function) — standard cb(err, result) callback
