// Server-side acknowledgement builders (diagram 1).

export class Encoder {
  buildImeiAck(ok: boolean): Buffer {
    return Buffer.from([ok ? 0x01 : 0x00]);
  }

  buildAvlAck(count: number): Buffer {
    const buf = Buffer.alloc(4);
    buf.writeUInt32BE(count, 0);
    return buf;
  }

  buildUdpAck(_packetId: number, _avlPacketId: number, _count: number): Buffer {
    throw new Error("Not implemented"); // Milestone 5 (UDP)
  }
}
