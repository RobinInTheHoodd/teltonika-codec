# Diagrammes de classes

Trois vues complémentaires, fidèles au code de `src/`. Légende : `<|--` héritage,
`<|..` réalisation (implements), `*--` composition, `o--` agrégation, `..>`
dépendance.

## 1. Transport, framing, UDP et encodeur

```mermaid
classDiagram
    class TeltonikaTransform {
        -decoder: TeltonikaStreamDecoder
        +_transform(chunk: Buffer, enc: string, cb: Function) void
    }

    class TeltonikaStreamDecoder {
        -buffer: Buffer
        -state: DecoderState
        -imei: string
        -registry: CodecRegistry
        +push(chunk: Buffer) Frame[]
        +reset() void
        -tryReadImei() ImeiFrame
        -tryReadAvl() AvlFrame
    }

    class DecoderState {
        <<enumeration>>
        AWAITING_IMEI
        AWAITING_DATA
    }

    class Crc16 {
        <<utility>>
        +ibm(data: Buffer) number$
    }

    class Frame {
        <<interface>>
        +type: FrameType
    }

    class FrameType {
        <<enumeration>>
        IMEI
        AVL
    }

    class ImeiFrame {
        +imei: string
    }

    class AvlFrame {
        +packet: AvlPacket
        +ackCount: number
        +raw: Buffer
    }

    class UdpPacketParser {
        -registry: CodecRegistry
        +parse(datagram: Buffer) UdpPacket
    }

    class UdpPacket {
        +length: number
        +packetId: number
        +avlPacketId: number
        +imei: string
        +packet: AvlPacket
    }

    class Encoder {
        +buildImeiAck(ok: boolean) Buffer
        +buildAvlAck(count: number) Buffer
        +buildUdpAck(packetId: number, avlPacketId: number, count: number) Buffer
    }

    TeltonikaTransform *--> TeltonikaStreamDecoder
    TeltonikaStreamDecoder ..> DecoderState
    TeltonikaStreamDecoder ..> Crc16 : valide CRC
    TeltonikaStreamDecoder ..> CodecRegistry : dispatch
    TeltonikaStreamDecoder ..> Frame : retourne
    Frame <|.. ImeiFrame
    Frame <|.. AvlFrame
    Frame ..> FrameType
    AvlFrame o--> AvlPacket
    UdpPacketParser ..> CodecRegistry
    UdpPacketParser ..> UdpPacket : produit
    UdpPacket o--> AvlPacket
    Encoder ..> AvlFrame : lit ackCount
    Encoder ..> UdpPacket : ids
```

## 2. Codecs et primitives binaires

```mermaid
classDiagram
    class CodecRegistry {
        -codecs: Map
        +register(codec: Codec) void
        +get(id: CodecId) Codec
        +has(id: number) boolean
        +withDefaults() CodecRegistry$
    }

    class Codec {
        <<interface>>
        +id: CodecId
        +decode(data: Buffer) AvlPacket
        +encode(packet: AvlPacket) Buffer
    }

    class CodecId {
        <<enumeration>>
        CODEC_8 = 0x08
        CODEC_8E = 0x8E
        CODEC_16 = 0x10
    }

    class AbstractAvlCodec {
        <<abstract>>
        +id: CodecId
        #ioIdSize: number
        #ioCountSize: number
        +decode(data: Buffer) AvlPacket
        +encode(packet: AvlPacket) Buffer
        #readHeader(r: BinaryReader) number
        #checkRecordCount(head: number, tail: number) void
        #readRecord(r: BinaryReader) AvlRecord*
        #readIoBlock(r: BinaryReader) IoElement[]*
        #writeRecord(w: BinaryWriter, rec: AvlRecord) void*
    }

    class Codec8 {
        +id = CODEC_8
        #ioIdSize = 1
        #ioCountSize = 1
    }

    class Codec8E {
        +id = CODEC_8E
        #ioIdSize = 2
        #ioCountSize = 2
        #readVariableIo(r: BinaryReader) IoElement[]
    }

    class Codec16 {
        +id = CODEC_16
        #ioIdSize = 2
        #ioCountSize = 1
        #readGenerationType(r: BinaryReader) number
    }

    class BinaryReader {
        -buf: Buffer
        -offset: number
        +position: number
        +remaining: number
        +readUInt8() number
        +readUInt16() number
        +readUInt32() number
        +readUInt64() bigint
        +readInt16() number
        +readInt32() number
        +readBytes(n: number) Buffer
        +skip(n: number) void
    }

    class BinaryWriter {
        -chunks: Buffer[]
        +writeUInt8(v: number) void
        +writeUInt16(v: number) void
        +writeUInt32(v: number) void
        +writeUInt64(v: bigint) void
        +writeBytes(b: Buffer) void
        +toBuffer() Buffer
    }

    CodecRegistry o--> Codec
    CodecRegistry ..> CodecId
    Codec <|.. AbstractAvlCodec
    Codec ..> AvlPacket : produit
    AbstractAvlCodec <|-- Codec8
    AbstractAvlCodec <|-- Codec8E
    AbstractAvlCodec <|-- Codec16
    AbstractAvlCodec ..> CodecId
    AbstractAvlCodec ..> BinaryReader
    AbstractAvlCodec ..> BinaryWriter
```

## 3. Modèle de domaine, dictionnaire IO et erreurs

```mermaid
classDiagram
    class AvlPacket {
        +codecId: CodecId
        +records: AvlRecord[]
        +recordCount: number
    }

    class AvlRecord {
        +timestamp: Date
        +priority: Priority
        +gps: GpsElement
        +eventId: number
        +totalIoCount: number
        +io: IoElement[]
        +getIo(id: number) IoElement
    }

    class Priority {
        <<enumeration>>
        LOW = 0
        HIGH = 1
        PANIC = 2
    }

    class GpsElement {
        +longitude: number
        +latitude: number
        +altitude: number
        +angle: number
        +satellites: number
        +speed: number
        +isValid() boolean
    }

    class IoElement {
        +id: number
        +value: IoValue
        +byteLength: number
    }

    class IoValue {
        <<type alias>>
        number
        bigint
        Buffer
    }

    class IoDictionary {
        -entries: Map
        +register(def: IoDefinition) void
        +lookup(id: number) IoDefinition
        +resolve(el: IoElement) ResolvedIo
    }

    class IoDefinition {
        +id: number
        +name: string
        +unit: string
        +scale: number
        +signed: boolean
    }

    class ResolvedIo {
        +name: string
        +value: number
        +unit: string
    }

    class TeltonikaError {
        +code: string
        +message: string
    }
    class CrcMismatchError {
        +expected: number
        +actual: number
    }
    class UnsupportedCodecError {
        +codecId: number
    }
    class MalformedPacketError {
        +offset: number
    }
    class RecordCountMismatchError {
        +head: number
        +tail: number
    }

    AvlPacket *--> AvlRecord
    AvlRecord ..> Priority
    AvlRecord *--> GpsElement
    AvlRecord *--> IoElement
    IoElement ..> IoValue
    IoDictionary o--> IoDefinition
    IoDictionary ..> IoElement : résout
    IoDictionary ..> ResolvedIo : produit
    TeltonikaError <|-- CrcMismatchError
    TeltonikaError <|-- UnsupportedCodecError
    TeltonikaError <|-- MalformedPacketError
    TeltonikaError <|-- RecordCountMismatchError
```
