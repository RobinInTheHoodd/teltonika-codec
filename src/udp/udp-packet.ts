import type { AvlPacket } from "../model/avl-packet.js";
import type { CodecRegistry } from "../codec/codec-registry.js";

export class UdpPacket {
  length!: number;
  packetId!: number;
  avlPacketId!: number;
  imei!: string;
  packet!: AvlPacket;
}

export class UdpPacketParser {
  private registry!: CodecRegistry;

  constructor(_registry?: CodecRegistry) {
    throw new Error("Not implemented");
  }

  parse(_datagram: Buffer): UdpPacket {
    throw new Error("Not implemented");
  }
}
