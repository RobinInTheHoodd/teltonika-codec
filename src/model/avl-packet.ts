// A decoded AVL data packet (diagrams 1/2/3).
import type { CodecId } from "../codec/codec.js";
import type { AvlRecord } from "./avl-record.js";

export class AvlPacket {
  codecId!: CodecId;
  records!: AvlRecord[];
  recordCount!: number;
}
