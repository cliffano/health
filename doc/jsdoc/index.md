---
title: Home
kind: index
description: Health verifies networking protocol responses against YAML expectation files.
---

![Avatar](/health/doc/jsdoc/_assets/avatar.3ffc8b55.jpg)

[![Build Status](https://github.com/cliffano/health/workflows/CI/badge.svg)](https://github.com/cliffano/health/actions?query=workflow%3ACI) [![Code Scanning Status](https://github.com/cliffano/health/workflows/CodeQL/badge.svg)](https://github.com/cliffano/health/actions?query=workflow%3ACodeQL) [![Coverage Status](https://coveralls.io/repos/github/cliffano/health/badge.svg?branch=main)](https://coveralls.io/r/cliffano/health?branch=main) [![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/cliffano/health/badge)](https://scorecard.dev/viewer/?uri=github.com/cliffano/health) [![Published Version](https://img.shields.io/npm/v/health.svg)](https://www.npmjs.com/package/health) [![Dependencies Status](https://img.shields.io/badge/dependencies-npmgraph-blue)](https://npmgraph.js.org/?q=health#color=outdated) [![Security Status](https://snyk.io/test/github/cliffano/health/badge.svg)](https://snyk.io/test/github/cliffano/health)

# Health

Health verifies networking protocol responses against YAML expectation files.

Describe what a healthy endpoint looks like (an HTTP status, a header, a JSON field, a DNS record, a TLS certificate expiry, an NTP clock offset) and Health checks the live response against it. Every protocol is built on Node.js core modules (`http`, `https`, `http2`, `net`, `tls`, `dgram`, `dns`, and the global `WebSocket`), so there are no protocol client dependencies.

## Installation

```bash
npm install -g health
```

Requires Node.js 22 or newer.

## Usage

The simplest expectation file, `google.yaml`:

```yaml
checks:
  - protocol: http
    request:
      url: https://google.com
    expect:
      status: 200
```

Check it from command-line:

```bash
health check google.yaml
```

Check multiple files, and display the full captured result of each check:

```bash
health check --verbose http.yaml dns.yaml tls.yaml
```

Without any file argument, `health check` uses `health.yaml` in the current directory. Create a sample one using:

```bash
health init
```

Generate a report in another format, to stdout or to a file, see [Reports](#reports) for every format:

```bash
health check --format json health.yaml | jq .summary
health check --format junit --output junit.xml health.yaml
health check --format html --output report.html health.yaml
```

The exit code is `1` when any check failed or errored and `0` otherwise, warnings included, so it can be used directly as a CI step or a cron job. Show help guide:

```bash
health --help
```

From JavaScript:

```javascript
import Health from "health";

const health = new Health();

// check a single expectation
health.check(
  {
    name: "google",
    protocol: "http",
    request: { url: "https://google.com" },
    expect: { status: 200 },
  },
  function (err, result) {
    // result: { name, protocol, status, ok, failures, warnings, result }
  },
);

// check every expectation in a YAML file
health.checkFile("google.yaml", function (err, results) {});

// check multiple YAML files, an unreadable file is reported, not thrown
health.checkFiles(["http.yaml", "dns.yaml"], function (err, reports) {
  // reports: [{ file, error, results }]
});
```

A protocol failure such as a refused connection or a timeout is reported as a result with `error` status and message, not as a callback error. The callback error is only used when a check can't be run at all, e.g. unknown protocol, invalid YAML, or a file without a `checks` array.

## Reports

Every check gets one of four statuses:

| Status    | Colour | Meaning                                                                                                                   | Exit code |
| --------- | ------ | ------------------------------------------------------------------------------------------------------------------------- | --------- |
| `pass`    | green  | Every expectation matched                                                                                                 | `0`       |
| `warning` | yellow | Nothing failed, but nothing conclusive was verified either, e.g. a check without expectations, or a run without any check | `0`       |
| `fail`    | red    | At least one expectation did not match                                                                                    | `1`       |
| `error`   | red    | The check could not run, e.g. connection refused, timeout, or an unreadable expectation file                              | `1`       |

The exit code is `1` when any check failed or errored, and `0` otherwise, warnings included.

`health check` report options:

| Option                  | Description                                                                                 | Default |
| ----------------------- | ------------------------------------------------------------------------------------------- | ------- |
| `-f, --format <format>` | Report format: `text`, `json`, `junit`, or `html`                                           | `text`  |
| `-o, --output <file>`   | Write the report to a file instead of stdout, a one-line summary is still printed to stdout | stdout  |
| `-v, --verbose`         | Include each check's full captured result, `text` format only                               | off     |

### Text

The default format, meant to be read in a terminal. Passed checks are green, warnings yellow, failures and errors red. Colours are only used when writing to a terminal, they are left out when the output is piped, written with `--output`, or when the `NO_COLOR` environment variable is set.

```text
pass.yaml
  ✓ udp discard port stays silent (304ms)
warning.yaml
  ! udp discard port without expectations (304ms)
      warning: no expectations, only verifies that the request succeeds
fail.yaml
  ✗ udp discard port replies (306ms)
      responded: expected true, got false
error.yaml
  ✗ tcp port 1 refuses connection
      check failed: connect ECONNREFUSED 127.0.0.1:1

1 passed, 1 warning, 1 failed, 1 error
```

### JSON

Machine readable, for scripts and dashboards. It includes the full captured result of every check, the same fields as listed in the [configuration reference](#configuration-reference).

```bash
health check --format json health.yaml | jq '.summary'
health check --format json health.yaml | jq '.files[].results[] | select(.status != "pass") | .name'
```

```json
{
  "generatedAt": "2026-11-23T23:51:21.943Z",
  "summary": {
    "files": 1,
    "checks": 1,
    "passed": 0,
    "warnings": 0,
    "failed": 0,
    "errors": 1,
    "duration": 0,
    "status": "fail"
  },
  "files": [
    {
      "file": "error.yaml",
      "error": null,
      "results": [
        {
          "name": "tcp port 1 refuses connection",
          "protocol": "tcp",
          "status": "error",
          "ok": false,
          "error": "connect ECONNREFUSED 127.0.0.1:1",
          "failures": [
            {
              "path": "",
              "message": "check failed: connect ECONNREFUSED 127.0.0.1:1"
            }
          ],
          "warnings": [],
          "result": null
        }
      ]
    }
  ]
}
```

| Field                                                                    | Description                                                                                                                     |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| `generatedAt`                                                            | Report generation time, ISO 8601                                                                                                |
| `summary.status`                                                         | Overall status: `fail` when anything failed or errored, `warning` when there is a warning or no check was run, `pass` otherwise |
| `summary.files`, `summary.checks`                                        | Number of expectation files and checks                                                                                          |
| `summary.passed`, `summary.warnings`, `summary.failed`, `summary.errors` | Number of checks per status, an unreadable file counts as an error                                                              |
| `summary.duration`                                                       | Sum of the checks' response times in milliseconds, checks within a file run in parallel so wall-clock time is usually shorter   |
| `files[].file`                                                           | Expectation file path                                                                                                           |
| `files[].error`                                                          | Error message when the file could not be run, `null` otherwise                                                                  |
| `files[].results[].name`, `.protocol`                                    | Check name and protocol                                                                                                         |
| `files[].results[].status`                                               | `pass`, `warning`, `fail`, or `error`                                                                                           |
| `files[].results[].ok`                                                   | `true` for `pass` and `warning`, `false` otherwise                                                                              |
| `files[].results[].failures`                                             | Mismatches, each with the dotted `path` of the field and a `message`                                                            |
| `files[].results[].warnings`                                             | Warning messages                                                                                                                |
| `files[].results[].error`                                                | Error message, only for `error` status                                                                                          |
| `files[].results[].result`                                               | Full captured result, `null` for `error` status                                                                                 |

### JUnit

JUnit XML, which most CI tools can display as test results. Each expectation file is a testsuite and each check a testcase, with the protocol as classname and the response time as time:

| Health          | JUnit                                                                                                                         |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `pass`          | Testcase without child element                                                                                                |
| `warning`       | `<skipped>` with the warnings as message, JUnit has no warning outcome and CI tools show skipped as neither passed nor failed |
| `fail`          | `<failure type="expectation">` with the first mismatch as message and every mismatch as content                               |
| `error`         | `<error type="check">` with the error message                                                                                 |
| Unreadable file | A testcase named after the file, with `<error type="file">`                                                                   |

```xml
<?xml version="1.0" encoding="UTF-8"?>
<testsuites name="health" tests="4" failures="1" errors="1" skipped="1" time="0.912" timestamp="2026-11-23T23:51:23.164Z">
  <testsuite name="pass.yaml" tests="1" failures="0" errors="0" skipped="0" time="0.306" timestamp="2026-11-23T23:51:23.164Z">
    <testcase name="udp discard port stays silent" classname="udp" time="0.306"/>
  </testsuite>
  <testsuite name="warning.yaml" tests="1" failures="0" errors="0" skipped="1" time="0.304" timestamp="2026-11-23T23:51:23.164Z">
    <testcase name="udp discard port without expectations" classname="udp" time="0.304">
      <skipped message="no expectations, only verifies that the request succeeds"/>
    </testcase>
  </testsuite>
  <testsuite name="fail.yaml" tests="1" failures="1" errors="0" skipped="0" time="0.302" timestamp="2026-11-23T23:51:23.164Z">
    <testcase name="udp discard port replies" classname="udp" time="0.302">
      <failure type="expectation" message="responded: expected true, got false">responded: expected true, got false</failure>
    </testcase>
  </testsuite>
  <testsuite name="error.yaml" tests="1" failures="0" errors="1" skipped="0" time="0.000" timestamp="2026-11-23T23:51:23.164Z">
    <testcase name="tcp port 1 refuses connection" classname="tcp" time="0.000">
      <error type="check" message="connect ECONNREFUSED 127.0.0.1:1">check failed: connect ECONNREFUSED 127.0.0.1:1</error>
    </testcase>
  </testsuite>
</testsuites>
```

For example, in a GitLab CI job:

```yaml
health:
  script:
    - health check --format junit --output junit.xml health.yaml
  artifacts:
    when: always
    reports:
      junit: junit.xml
```

### HTML

A single self-contained page, meant to be shared with people or attached to CI runs:

```bash
health check --format html --output report.html health.yaml
```

![HTML report](/health/doc/jsdoc/_assets/report-html.db901a54.png)

- An overall banner and per-status counts at the top, then every expectation file with each check's status, protocol, response time, failures, and warnings.
- Each status has an icon and a label as well as a colour, so the report doesn't rely on colour alone.
- The full captured result of each check is collapsed under "Captured result", strings longer than 2000 characters such as large response bodies are truncated.
- No scripts or external assets, so it can be opened offline and is safe to publish, all captured values are escaped.
- Follows the browser's light or dark mode, and prints without the collapsed captured results.

## Expectation files

An expectation file always has a single top-level `checks` array. Each check has a `protocol`, a protocol-specific `request`, an `expect` block, and an optional `name`, and checks of different protocols can be combined in the same file:

```yaml
checks:
  - name: web up
    protocol: http
    request: { url: https://example.com }
    expect: { status: 200 }
  - name: dns ok
    protocol: dns
    request: { name: example.com }
    expect: { count: { $gte: 1 } }
  - name: certificate not expiring
    protocol: tls
    request: { host: example.com }
    expect: { cert: { daysRemaining: { $gt: 14 } } }
```

A file without a top-level `checks` array is reported as `could not run file: Expectation file must have a top-level "checks" array`.

See [examples](examples/) for a complete YAML file per protocol.

## Configuration reference

Every check, request, and expect property of each protocol, with its type, default, and an example:

- [HTTP and HTTPS](docs/conf-http.md)
- [HTTP/2](docs/conf-http2.md)
- [TCP](docs/conf-tcp.md)
- [UDP](docs/conf-udp.md)
- [DNS](docs/conf-dns.md)
- [TLS](docs/conf-tls.md)
- [WebSocket](docs/conf-websocket.md)
- [NTP](docs/conf-ntp.md)

## Protocols

| Protocol                                    | Core module        | Verifiable fields                                                                                                                                                                                                                                                       |
| ------------------------------------------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`http`, `https`](docs/conf-http.md)        | `http`, `https`    | `url`, `status`, `statusText`, `httpVersion`, `headers.*`, `body`, `bodyLength`, `json.*`, `redirects`, `responseTime`, `remoteAddress`, `tls.*` (`protocol`, `cipher`, `authorized`, `certSubject`, `certIssuer`, `certValidFrom`, `certValidTo`, `certDaysRemaining`) |
| [`http2`](docs/conf-http2.md)               | `http2`            | `url`, `status`, `httpVersion`, `alpnProtocol`, `headers.*`, `body`, `bodyLength`, `json.*`, `responseTime`                                                                                                                                                             |
| [`tcp`](docs/conf-tcp.md)                   | `net`              | `connected`, `connectTime`, `responseTime`, `remoteAddress`, `remoteFamily`, `data`, `dataHex`, `bytesReceived`                                                                                                                                                         |
| [`udp`](docs/conf-udp.md)                   | `dgram`            | `responded`, `responseTime`, `data`, `dataHex`, `bytesReceived`, `remoteAddress`, `remotePort`                                                                                                                                                                          |
| [`dns`](docs/conf-dns.md)                   | `dns`              | `name`, `rrtype`, `records`, `count`, `responseTime`                                                                                                                                                                                                                    |
| [`tls`](docs/conf-tls.md)                   | `tls`              | `connected`, `authorized`, `authorizationError`, `protocol`, `cipher`, `cipherVersion`, `alpnProtocol`, `servername`, `responseTime`, `cert.*` (`subject`, `issuer`, `subjectAltName`, `validFrom`, `validTo`, `daysRemaining`, `serialNumber`, `fingerprint256`)       |
| [`websocket`, `ws`](docs/conf-websocket.md) | global `WebSocket` | `connected`, `connectTime`, `protocol`, `extensions`, `messageReceived`, `message`, `responseTime`                                                                                                                                                                      |
| [`ntp`](docs/conf-ntp.md)                   | `dgram`            | `responded`, `valid`, `leapIndicator`, `version`, `mode`, `stratum`, `offset`, `offsetAbs`, `delay`, `serverTime`, `bytesReceived`, `responseTime`                                                                                                                      |

All time values are in milliseconds. `json` is the parsed response body when it is valid JSON. Expected header names are case-insensitive.

See the [configuration reference](#configuration-reference) for every request property and its default.

## Matchers

A scalar expectation means strict equality, an array means deep equality, and a plain object is a partial deep match where only the listed keys are checked:

```yaml
expect:
  headers:
    content-type: { $matches: "text/html" }
  json:
    data:
      user: { name: alice }
```

An object whose keys all start with `$` applies operators:

| Operator                     | Description                                                 | Example                         |
| ---------------------------- | ----------------------------------------------------------- | ------------------------------- |
| `$eq`, `$ne`                 | Deep equality, inequality                                   | `{ $ne: 500 }`                  |
| `$gt`, `$gte`, `$lt`, `$lte` | Numeric comparison                                          | `{ $lt: 1000 }`                 |
| `$contains`                  | Substring, or array membership                              | `{ $contains: "<title>" }`      |
| `$matches`                   | Regular expression                                          | `{ $matches: "^SSH-2\\.0" }`    |
| `$exists`                    | `true` must be present, `false` must be absent              | `{ $exists: false }`            |
| `$in`                        | Value is one of the listed options                          | `{ $in: [TLSv1.2, TLSv1.3] }`   |
| `$length`                    | Length of string or array, accepts nested matchers          | `{ $length: { $gte: 1 } }`      |
| `$type`                      | `string`, `number`, `boolean`, `array`, `object`, or `null` | `{ $type: array }`              |
| `$not`                       | Negate a nested matcher                                     | `{ $not: { $in: [500, 503] } }` |

Each failure is reported with the dotted path of the mismatching field, e.g. `headers.content-type: expected match for /json/, got "text/html"`.

## Colophon

[Developer's Guide](https://cliffano.github.io/developers-guide-nodejs.html)

Build reports:

- [Code complexity report](https://cliffano.github.io/health/complexity/eslint.txt)
- [Unit tests report](https://cliffano.github.io/health/test/mocha.txt)
- [Test coverage report](https://cliffano.github.io/health/coverage/c8/index.html)
- [Integration tests report](https://cliffano.github.io/health/test-integration/cmdt.txt)
- [API Documentation](https://cliffano.github.io/health/doc/jsdoc/index.html)
