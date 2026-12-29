---
title: checkers/dns
kind: module
longname: module:checkers/dns
description: DNS checker, built on the core dns module.
---

# checkers/dns

<SourceLink href="/health/doc/jsdoc/source/checkers/dns-js/#L7" label="dns.js:7" />

DNS checker, built on the core dns module.

---

## Instance Methods

<MemberHeading id="check" depth="3" name="check" sig="check(req: Object, cb: function)" />

<MemberMeta sourceHref="/health/doc/jsdoc/source/checkers/dns-js/#L23" sourceLabel="dns.js:23" />

Resolve DNS records for a name.

**Parameters**

- `req` (Object) — request definition
  - `req.name` (String) — name to resolve
  - `req.rrtype` (String, optional, default: `A`) — A, AAAA, CNAME, MX, NS, TXT, SOA, SRV, PTR, CAA
  - `req.server` (String | Array, optional) — custom DNS server(s), e.g. 8.8.8.8
  - `req.timeout` (Number, optional, default: `5000`) — timeout in milliseconds
- `cb` (function) — standard cb(err, result) callback
