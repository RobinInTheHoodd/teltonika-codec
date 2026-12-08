# Documentation — teltonika-codec

**Zero-dependency** TypeScript codec for the Teltonika protocol (Teltonika Data
Protocol / FMM00A): Codec 8 / 8E / 16, incremental TCP decoder,
acknowledgement encoder, IMEI handshake and IO dictionary.

> Zero runtime dependency: the package only uses Node built-in globals/modules
> (`Buffer`, `node:stream`). `dependencies` and `peerDependencies` are empty.

## Contents

| Document | Description |
| --- | --- |
| [architecture.md](./architecture.md) | Layered architecture, design principles, data flow (encode/decode, TCP, UDP) |
| [class-diagrams.md](./class-diagrams.md) | Mermaid class diagrams (3 views: transport, codecs, domain) |

## Concepts at a glance

- **Binary layer** (`BinaryReader`, `BinaryWriter`, `Crc16`): big-endian
  read/write with no domain knowledge.
- **Domain model** (`AvlPacket`, `AvlRecord`, `GpsElement`, `IoElement`): pure
  structures, no transport logic.
- **Codecs** (`Codec`, `AbstractAvlCodec`, `Codec8/8E/16`, `CodecRegistry`):
  translate bytes ⇄ domain model.
- **Transport / framing** (`TeltonikaStreamDecoder`, `TeltonikaTransform`,
  `UdpPacketParser`, `Encoder`, `Frame`): handle the TCP/UDP flow and ACKs.
- **Cross-cutting**: `errors` (typed hierarchy) and `IoDictionary` (IO id
  resolution).

## Status

| Area | State |
| --- | --- |
| Codec 8 / 8E / 16 decoding | ✅ implemented and tested |
| AVL encoding (roundtrip) | ✅ implemented and tested |
| TCP stream decoder + IMEI handshake | ✅ implemented and tested |
| Acknowledgements (`buildImeiAck`, `buildAvlAck`) | ✅ implemented |
| `IoDictionary` (sign / scale / unit resolution) | ✅ implemented and tested |
| **UDP** (`UdpPacketParser.parse`, `Encoder.buildUdpAck`) | ❌ **not implemented** — stubs that throw |
| Codec 12 (GPRS commands) | ❌ out of scope |

**UDP is the main known gap.** `UdpPacketParser.parse` and
`Encoder.buildUdpAck` currently throw `Error("Not implemented")`. The intended
design is documented in [architecture.md](./architecture.md#udp-decoding-stateless);
contributions welcome. The TCP path (IMEI → AVL → ACK) is complete.
