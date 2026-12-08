// Codec contract and supported codec identifiers (diagram 2).
import type { AvlPacket } from "../model/avl-packet.js";

export enum CodecId {
  CODEC_8 = 0x08,
  CODEC_8E = 0x8e,
  CODEC_16 = 0x10,
}

export interface Codec {
  id: CodecId;
  decode(data: Buffer): AvlPacket;
  encode(packet: AvlPacket): Buffer;
}
