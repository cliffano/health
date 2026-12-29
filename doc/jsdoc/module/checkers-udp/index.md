---
title: checkers/udp
kind: module
longname: module:checkers/udp
description: "UDP checker, built on the core dgram module. UDP is connectionless: no response may mean the service is down, the packet was dropped, or the service never replies to that payload. The result exposes responded so expectations can assert either way."
---

# checkers/udp

<SourceLink href="/health/doc/jsdoc/source/checkers/udp-js/#L11" label="udp.js:11" />

UDP checker, built on the core dgram module.

UDP is connectionless: no response may mean the service is down, the packet was dropped, or the service never replies to that payload. The result exposes `responded` so expectations can assert either way.

---

## Instance Methods

<MemberHeading id="check" depth="3" name="check" sig="check(req: Object, cb: function)" />

<MemberMeta sourceHref="/health/doc/jsdoc/source/checkers/udp-js/#L30" sourceLabel="udp.js:30" />

Send a datagram and wait for a response.

**Parameters**

- `req` (Object) — request definition
  - `req.host` (String) — host to send to
  - `req.port` (Number) — port to send to
  - `req.send` (String, optional, default: `""`) — text payload
  - `req.sendHex` (String, optional) — payload as hex string, takes precedence
  - `req.timeout` (Number, optional, default: `3000`) — time to wait for a response
  - `req.type` (String, optional, default: `udp4`) — socket type, udp4 or udp6
  - `req.encoding` (String, optional, default: `utf8`) — encoding of the returned data string
- `cb` (function) — standard cb(err, result) callback
