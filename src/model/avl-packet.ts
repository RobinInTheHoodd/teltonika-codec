// A decoded AVL data packet (diagrams 1/2/3).
import type { CodecId } from "../codec/codec.js";
import type { AvlRecord } from "./avl-record.js";

export class AvlPacket {
  constructor(
    readonly codecId: CodecId,
    readonly records: AvlRecord[],
    readonly recordCount: number,
  ) {}
}
