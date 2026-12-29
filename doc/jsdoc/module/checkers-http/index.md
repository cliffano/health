---
title: checkers/http
kind: module
longname: module:checkers/http
description: HTTP/HTTPS checker, built on the core http and https modules.
---

# checkers/http

<SourceLink href="/health/doc/jsdoc/source/checkers/http-js/#L7" label="http.js:7" />

HTTP/HTTPS checker, built on the core http and https modules.

---

## Instance Methods

<MemberHeading id="check" depth="3" name="check" sig="check(req: Object, cb: function)" />

<MemberMeta sourceHref="/health/doc/jsdoc/source/checkers/http-js/#L115" sourceLabel="http.js:115" />

Perform an HTTP/HTTPS request, following redirects, and capture everything verifiable about the final response.

**Parameters**

- `req` (Object) — request definition
  - `req.url` (String) — request URL, http\:// or https\://
  - `req.method` (String, optional, default: `GET`) — request method
  - `req.headers` (Object, optional) — request headers
  - `req.body` (String, optional) — request body
  - `req.timeout` (Number, optional, default: `10000`) — timeout in milliseconds
  - `req.followRedirects` (Boolean, optional, default: `true`) — follow 3xx redirects
  - `req.maxRedirects` (Number, optional, default: `5`) — maximum redirects to follow
  - `req.rejectUnauthorized` (Boolean, optional, default: `true`) — verify TLS certificates
- `cb` (function) — standard cb(err, result) callback
