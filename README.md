# teltonika-codec

[![CI](https://github.com/RobinInTheHoodd/teltonika-codec/actions/workflows/ci.yml/badge.svg)](https://github.com/RobinInTheHoodd/teltonika-codec/actions/workflows/ci.yml)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

Zero-dependency TypeScript codec for the **Teltonika FMM00A** (Teltonika Data Protocol).

Teltonika trackers talk over raw TCP, which is a byte stream — a single AVL packet
(especially a large Codec 8E one) can be split across several socket reads. This library
buffers those chunks and only emits a frame once it is complete, so you never have to
reassemble packets by hand. It also encodes
AVL data back to bytes (verified byte-for-byte) and parses defensively: bounds checks,
CRC-16, typed errors, and fuzz tests over malformed input.

Use **one decoder instance per TCP connection** — each tracker gets its own connection,
and the decoder keeps per-connection state (buffer, parser state, IMEI).

## Features

- Codec **8** (`0x08`), **8 Extended** (`0x8E`) and **16** (`0x10`)
- Incremental TCP stream decoder — `push(chunk)`, or a `node:stream` `Transform`
- AVL encoding with byte-for-byte roundtrip
- IMEI handshake and server ACK helpers (`buildImeiAck`, `buildAvlAck`)
- Defensive parsing: bounds checking, CRC-16/IBM, record-count check, typed errors
- 8-byte IO values as `bigint`; longitude/latitude as signed `int32 × 10^7`
- Optional `IoDictionary` to resolve raw IO ids to human-readable values

Not implemented: UDP communication and GPRS commands (Codec 12) — TCP AVL data only.

## Getting started

```sh
git clone https://github.com/RobinInTheHoodd/teltonika-codec.git
cd teltonika-codec
npm install
npm test
```

Requires Node.js >= 20.

## Usage

Feed raw TCP chunks to the decoder; it returns the frames that are now complete. The
first frame is the IMEI handshake, then AVL data frames follow.

```ts
import {
  TeltonikaStreamDecoder,
  FrameType,
  type ImeiFrame,
  type AvlFrame,
} from "./src/index.js";

const decoder = new TeltonikaStreamDecoder();

// `chunk` is a Buffer from a TCP socket ('data' event)
for (const frame of decoder.push(chunk)) {
  if (frame.type === FrameType.IMEI) {
    console.log("device:", (frame as ImeiFrame).imei);
  } else {
    const { packet } = frame as AvlFrame;
    console.log(packet.codecId, packet.records.length);
  }
}
```

Or pipe a socket straight into the `Transform`:

```ts
import { TeltonikaTransform } from "./src/index.js";

socket.pipe(new TeltonikaTransform()).on("data", (frame) => {
  /* ... */
});
```

See [`examples/tcp-server.ts`](./examples/tcp-server.ts) for a runnable TCP server that
accepts a device, logs its records and replies with ACKs.

## License

[MIT](./LICENSE)
