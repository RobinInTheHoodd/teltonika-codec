# Security Policy

## Supported versions

While the project is pre-1.0, only the latest published `0.x` release receives
security fixes.

| Version | Supported |
| ------- | --------- |
| 0.x     | ✅        |

## Reporting a vulnerability

This library parses untrusted bytes from the network, so parsing and memory-safety
issues are in scope (e.g. unbounded allocation, out-of-bounds reads, crashes on
malformed input).

Please report vulnerabilities privately using GitHub's
[security advisories](https://github.com/OWNER/teltonika-codec/security/advisories/new)
rather than opening a public issue. Include a minimal reproduction (ideally a hex
byte sequence) and the affected version.

You can expect an acknowledgement within a few days. Once a fix is available, a
patched release will be published and the advisory disclosed.
