---
title: checkers/ntp
kind: module
longname: module:checkers/ntp
description: "NTP (SNTP) checker, built on the core dgram module. Clock offset and round-trip delay are computed per RFC 4330: offset = ((T2 - T1) + (T3 - T4)) / 2 delay = (T4 - T1) - (T3 - T2)"
---

# checkers/ntp

<SourceLink href="/health/doc/jsdoc/source/checkers/ntp-js/#L12" label="ntp.js:12" />

NTP (SNTP) checker, built on the core dgram module.

Clock offset and round-trip delay are computed per RFC 4330:

- offset = ((T2 - T1) + (T3 - T4)) / 2
- delay = (T4 - T1) - (T3 - T2)

---

## Instance Methods

<MemberHeading id="check" depth="3" name="check" sig="check(req: Object, cb: function)" />

<MemberMeta sourceHref="/health/doc/jsdoc/source/checkers/ntp-js/#L95" sourceLabel="ntp.js:95" />

Query an NTP server.

**Parameters**

- `req` (Object) — request definition
  - `req.host` (String) — NTP server, e.g. pool.ntp.org
  - `req.port` (Number, optional, default: `123`) — NTP port
  - `req.timeout` (Number, optional, default: `3000`) — time to wait for a response
- `cb` (function) — standard cb(err, result) callback
