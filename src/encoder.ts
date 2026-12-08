// Server-side acknowledgement builders (diagram 1).

export class Encoder {
  buildImeiAck(ok: boolean): Buffer {
    throw new Error("Not implemented");
  }

  buildAvlAck(count: number): Buffer {
    throw new Error("Not implemented");
  }

  buildUdpAck(packetId: number, avlPacketId: number, count: number): Buffer {
    throw new Error("Not implemented");
  }
}
