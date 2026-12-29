---
title: checkers/websocket
kind: module
longname: module:checkers/websocket
description: WebSocket checker, built on the global WebSocket client (Node.js >= 22). Opens a connection, optionally sends a payload, and captures the first message received.
---

# checkers/websocket

<SourceLink href="/health/doc/jsdoc/source/checkers/websocket-js/#L9" label="websocket.js:9" />

WebSocket checker, built on the global WebSocket client (Node.js >= 22). Opens a connection, optionally sends a payload, and captures the first message received.

---

## Instance Methods

<MemberHeading id="check" depth="3" name="check" sig="check(req: Object, cb: function)" />

<MemberMeta sourceHref="/health/doc/jsdoc/source/checkers/websocket-js/#L25" sourceLabel="websocket.js:25" />

Open a WebSocket connection and capture the first message.

**Parameters**

- `req` (Object) — request definition
  - `req.url` (String) — ws\:// or wss\:// URL
  - `req.subprotocols` (String | Array, optional) — subprotocols to offer
  - `req.send` (String, optional) — payload to send once the connection is open
  - `req.timeout` (Number, optional, default: `5000`) — connect timeout in milliseconds
  - `req.messageTimeout` (Number, optional, default: `2000`) — time to wait for the first message
- `cb` (function) — standard cb(err, result) callback
