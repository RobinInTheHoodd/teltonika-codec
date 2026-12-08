import { AbstractAvlCodec } from "./abstract-avl-codec.js";
import { CodecId } from "./codec.js";
import type { BinaryWriter } from "../io/binary-writer.js";
import type { AvlRecord } from "../model/avl-record.js";
import type { BinaryReader } from "../io/binary-reader.js";

export class Codec8 extends AbstractAvlCodec {
  override id = CodecId.CODEC_8;
  protected override ioIdSize = 1;
  protected override ioCountSize = 1;

  protected override readRecordExtensions(_r: BinaryReader): number | undefined {
    return undefined; // Codec 8 has no per-record extension
  }

  protected override writeRecordExtensions(_w: BinaryWriter, _rec: AvlRecord): void {
    // Codec 8 has no per-record extension
  }
}
