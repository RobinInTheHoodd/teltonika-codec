# Architecture

## Goal

`teltonika-codec` converts the binary stream of a Teltonika tracker into usable
TypeScript objects (and back), while remaining **zero-dependency** and usable
both as a low-level library and as a Node `Transform`.

## Principles

1. **Layered architecture, dependencies pointing downward.** A layer only knows
   the layers below it. The domain model depends on nothing.
2. **Binary reading separated from protocol logic.** `BinaryReader` /
   `BinaryWriter` know nothing about Teltonika; codecs never manipulate raw
   offsets directly.
3. **Open/Closed via a registry.** New codecs are added by registering them in
   `CodecRegistry`, without modifying the decoder.
4. **Template Method for codecs.** `AbstractAvlCodec` owns the shared algorithm
   (header, record loop, consistency check); subclasses only override the
   variations (`readRecord`, `readIoBlock`, `writeRecord`).
5. **Typed errors, never a crash.** Any malformed input yields a subclass of
   `TeltonikaError` (see [class-diagrams.md](./class-diagrams.md)).

## Layers

```mermaid
flowchart TB
    subgraph L3["Transport / Framing"]
        Transform[TeltonikaTransform]
        Decoder[TeltonikaStreamDecoder]
        Frames[Frame / ImeiFrame / AvlFrame]
        Udp[UdpPacketParser / UdpPacket]
        Encoder[Encoder]
    end
    subgraph L2["Codecs"]
        Registry[CodecRegistry]
        Codec[Codec / AbstractAvlCodec]
        Impls[Codec8 / Codec8E / Codec16]
    end
    subgraph L1["Domain model"]
        Model[AvlPacket / AvlRecord / GpsElement / IoElement / Priority]
    end
    subgraph L0["Binary primitives"]
        IO[BinaryReader / BinaryWriter]
        Crc[Crc16]
    end
    subgraph X["Cross-cutting"]
        Errors[errors]
        Dict[IoDictionary]
    end

    L3 --> L2
    L3 --> L0
    L2 --> L1
    L2 --> L0
    Dict --> L1
    L3 -. throws .-> Errors
    L2 -. throws .-> Errors
```

### Layer ⇄ files mapping

| Layer | Files |
| --- | --- |
| L0 — Binary primitives | `src/io/binary-reader.ts`, `src/io/binary-writer.ts`, `src/crc16.ts` |
| L1 — Domain model | `src/model/*.ts` |
| L2 — Codecs | `src/codec/*.ts` |
| L3 — Transport / framing | `src/decoder/*.ts`, `src/udp/*.ts`, `src/encoder.ts`, `src/frame/frame.ts` |
| Cross-cutting | `src/errors.ts`, `src/io-dictionary/io-dictionary.ts` |

## Data flow

### TCP decoding (incremental stream)

The server first receives an IMEI handshake, then AVL data packets. The decoder
buffers the bytes and only emits a `Frame` once a complete frame is available —
so it handles fragmented TCP chunks.

```mermaid
sequenceDiagram
    participant Net as TCP socket
    participant T as TeltonikaTransform
    participant D as TeltonikaStreamDecoder
    participant R as CodecRegistry
    participant C as Codec (8/8E/16)
    participant E as Encoder

    Net->>T: chunk: Buffer
    T->>D: push(chunk)
    alt state AWAITING_IMEI
        D->>D: tryReadImei()
        D-->>T: ImeiFrame
        T->>E: buildImeiAck(ok)
        E-->>Net: 0x01 / 0x00
    else state AWAITING_DATA
        D->>D: tryReadAvl()
        D->>R: get(codecId)
        R-->>D: Codec
        D->>C: decode(data)
        C-->>D: AvlPacket
        D-->>T: AvlFrame(packet, ackCount)
        T->>E: buildAvlAck(ackCount)
        E-->>Net: UInt32 BE
    end
```

### UDP decoding (stateless)

> **Not yet implemented.** `UdpPacketParser.parse` and `Encoder.buildUdpAck` are
> still stubs that throw `Error("Not implemented")`. The design below is the
> intended shape; see [Status](./README.md#status). The TCP path is complete.

A UDP datagram is self-contained (header + IMEI + AVL data): no state machine,
`UdpPacketParser.parse` returns a `UdpPacket` directly.

```mermaid
flowchart LR
    DG[datagram: Buffer] --> P[UdpPacketParser.parse]
    P --> RG[CodecRegistry.get]
    RG --> CD[Codec.decode]
    CD --> UP[UdpPacket + AvlPacket]
    P -. produces .-> ACK[Encoder.buildUdpAck]
```

### Encoding

```mermaid
flowchart LR
    AP[AvlPacket] --> C[Codec.encode]
    C --> W[BinaryWriter]
    W --> B[Buffer]
```

## Integrity checks

- **CRC-16/IBM** (`Crc16.ibm`) validates every TCP AVL frame → `CrcMismatchError`.
- **Record count**: the head byte and the tail byte must match
  (`checkRecordCount`) → `RecordCountMismatchError`.
- **Unknown codec** → `UnsupportedCodecError`.
- **Inconsistent length / offset** → `MalformedPacketError`.

## Extensibility

Adding a new codec:

1. Create `src/codec/codecXX.ts` extending `AbstractAvlCodec`.
2. Add its value to the `CodecId` enum.
3. Register it in `CodecRegistry.withDefaults()`.

No other file (decoder, transform, UDP) needs to change.
