import { AbstractAvlCodec } from "./abstract-avl-codec.js";
import { CodecId } from "./codec.js";
import type { BinaryReader } from "../io/binary-reader.js";
import type { BinaryWriter } from "../io/binary-writer.js";
import type { AvlRecord } from "../model/avl-record.js";

export class Codec16 extends AbstractAvlCodec {
  override id = CodecId.CODEC_16;
  protected override ioIdSize = 2;
  protected override ioCountSize = 1;

  protected override readRecordExtensions(r: BinaryReader): number | undefined {
    return this.readGenerationType(r);
  }

  readGenerationType(r: BinaryReader): number {
    return r.readUInt8();
  }

  protected override writeRecord(_w: BinaryWriter, _rec: AvlRecord): void {
    throw new Error("Method not implemented.");
  }
}
