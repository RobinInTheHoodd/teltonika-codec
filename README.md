# teltonika-codec

[![npm version](https://img.shields.io/npm/v/teltonika-codec.svg)](https://www.npmjs.com/package/teltonika-codec)
[![CI](https://github.com/OWNER/teltonika-codec/actions/workflows/ci.yml/badge.svg)](https://github.com/OWNER/teltonika-codec/actions/workflows/ci.yml)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

Zero-dependency TypeScript codec for the **Teltonika FMM00A** (Teltonika Data Protocol).

> **Status: work in progress.** The scaffolding and toolchain are in place; the codec
> implementation is being built incrementally. The API below is the target shape and is
> not yet available.

## Features

- Codec **8** (`0x08`), **8 Extended** (`0x8E`), **16** (`0x10`) and **12** (`0x0C`)
- Incremental **TCP stream decoder** (`push(chunk)`), not a one-shot buffer parser
- **Encoder** for AVL data and Codec 12 GPRS commands
- **IMEI handshake** and **server ACK** helpers
- **Zero runtime dependencies**, `Uint8Array`/`DataView` based (no Node `Buffer` in the public API)
- Defensive parsing: bounds checking, max-length limits, CRC-16/IBM, `N1 == N2`, typed errors
- 8-byte IO values as `bigint`; longitude/latitude as signed `int32 x 10^7`

## Install

```sh
npm install teltonika-codec
```

Requires Node.js >= 20.

## Usage

```ts
// Target API (not yet implemented):
import { TeltonikaDecoder } from "teltonika-codec";

const decoder = new TeltonikaDecoder();
for (const packet of decoder.push(chunk)) {
  console.log(packet.codecId, packet.records.length);
}
```

See [`docs/protocol.md`](./docs/protocol.md) for the wire format and
[`docs/io-ids.md`](./docs/io-ids.md) for the FMM00A IO ID catalogue.

## Development

```sh
npm install
npm run typecheck
npm test
npm run build
```

## License

[MIT](./LICENSE)
