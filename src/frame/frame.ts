// Frames produced by the stream decoder (diagram 1).
import type { AvlPacket } from "../model/avl-packet.js";

export enum FrameType {
  IMEI,
  AVL,
}

export interface Frame {
  type: FrameType;
}

export class ImeiFrame implements Frame {
  type!: FrameType;
  imei!: string;
}

export class AvlFrame implements Frame {
  type!: FrameType;
  packet!: AvlPacket;
  ackCount!: number;
  raw!: Buffer;
}
