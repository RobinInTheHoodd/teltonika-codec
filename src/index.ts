// Public API barrel for teltonika-codec.

// Errors
export * from "./errors.js";

// Utilities
export { Crc16 } from "./crc16.js";
export { BinaryReader } from "./io/binary-reader.js";
export { BinaryWriter } from "./io/binary-writer.js";

// Domain model
export { Priority } from "./model/priority.js";
export { GpsElement } from "./model/gps-element.js";
export { IoElement } from "./model/io-element.js";
export type { IoValue } from "./model/io-element.js";
export { AvlRecord } from "./model/avl-record.js";
export { AvlPacket } from "./model/avl-packet.js";

// IO dictionary
export { IoDictionary } from "./io-dictionary/io-dictionary.js";
export type { IoDefinition, ResolvedIo } from "./io-dictionary/io-dictionary.js";

// Codecs
export { CodecId } from "./codec/codec.js";
export type { Codec } from "./codec/codec.js";
export { CodecRegistry } from "./codec/codec-registry.js";
export { AbstractAvlCodec } from "./codec/abstract-avl-codec.js";
export { Codec8 } from "./codec/codec8.js";
export { Codec8E } from "./codec/codec8e.js";
export { Codec16 } from "./codec/codec16.js";

// Frames
export { FrameType, ImeiFrame, AvlFrame } from "./frame/frame.js";
export type { Frame } from "./frame/frame.js";

// Decoder
export { DecoderState } from "./decoder/decoder-state.js";
export { TeltonikaStreamDecoder } from "./decoder/stream-decoder.js";
export { TeltonikaTransform } from "./decoder/transform.js";

// UDP
export { UdpPacket, UdpPacketParser } from "./udp/udp-packet.js";

// Encoder
export { Encoder } from "./encoder.js";
