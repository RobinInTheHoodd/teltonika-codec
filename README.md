# teltonika-codec

[![npm version](https://img.shields.io/npm/v/teltonika-codec.svg)](https://www.npmjs.com/package/teltonika-codec)
[![CI](https://github.com/RobinInTheHoodd/teltonika-codec/actions/workflows/ci.yml/badge.svg)](https://github.com/RobinInTheHoodd/teltonika-codec/actions/workflows/ci.yml)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

Zero-dependency TypeScript codec for the **Teltonika FMM00A** (Teltonika Data Protocol).

> **Status: work in progress.** The scaffolding and toolchain are in place; the codec
> implementation is being built incrementally. The API below is the target shape and is
> not yet available.

## Features

- Codec **8** (`0x08`), **8 Extended** (`0x8E`) and **16** (`0x10`)
- Incremental **TCP stream decoder** (`push(chunk)`), not a one-shot buffer parser
- **AVL encoding** with byte-for-byte roundtrip
- **IMEI handshake** and **server ACK** helpers (`buildImeiAck`, `buildAvlAck`)
- **Zero runtime dependencies** (only Node built-ins: `Buffer`, `node:stream`)
- Defensive parsing: bounds checking, CRC-16/IBM, record-count check, typed errors
- 8-byte IO values as `bigint`; longitude/latitude as signed `int32 x 10^7`
- Optional `IoDictionary` to resolve raw IO ids to human-readable values

## Not implemented

- **UDP communication** — `UdpPacketParser.parse` and `Encoder.buildUdpAck` are
  stubs that throw `Error("Not implemented")`. Only the TCP path is supported.
- **GPRS commands (Codec 12, `0x0C`)** — out of scope; not decoded or encoded.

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

See [`examples/tcp-server.ts`](./examples/tcp-server.ts) for a runnable TCP server.

## Development

```sh
npm install
npm run typecheck
npm test
npm run build
```

## License

[MIT](./LICENSE)
