// Codec 8 Extended implementation: 2-byte IO ids and variable-length IO (diagram 2).
import { AbstractAvlCodec } from "./abstract-avl-codec.js";
import { CodecId } from "./codec.js";
import type { AvlRecord } from "../model/avl-record.js";
import type { IoElement } from "../model/io-element.js";
import type { BinaryReader } from "../io/binary-reader.js";
import type { BinaryWriter } from "../io/binary-writer.js";

export class Codec8E extends AbstractAvlCodec {
  override id = CodecId.CODEC_8E;
  protected override ioIdSize = 2;
  protected override ioCountSize = 2;

  protected override readRecord(r: BinaryReader): AvlRecord {
    throw new Error("Not implemented");
  }

  protected override readIoBlock(r: BinaryReader): IoElement[] {
    throw new Error("Not implemented");
  }

  protected override writeRecord(w: BinaryWriter, rec: AvlRecord): void {
    throw new Error("Not implemented");
  }

  protected readVariableIo(r: BinaryReader): IoElement[] {
    throw new Error("Not implemented");
  }
}
