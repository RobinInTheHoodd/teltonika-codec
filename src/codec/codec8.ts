// Codec 8 implementation (diagram 2).
import { AbstractAvlCodec } from "./abstract-avl-codec.js";
import { CodecId } from "./codec.js";
import type { AvlRecord } from "../model/avl-record.js";
import type { IoElement } from "../model/io-element.js";
import type { BinaryReader } from "../io/binary-reader.js";
import type { BinaryWriter } from "../io/binary-writer.js";

export class Codec8 extends AbstractAvlCodec {
  override id = CodecId.CODEC_8;
  protected override ioIdSize = 1;
  protected override ioCountSize = 1;

  protected override readRecord(r: BinaryReader): AvlRecord {
    throw new Error("Not implemented");
  }

  protected override readIoBlock(r: BinaryReader): IoElement[] {
    throw new Error("Not implemented");
  }

  protected override writeRecord(w: BinaryWriter, rec: AvlRecord): void {
    throw new Error("Not implemented");
  }
}
