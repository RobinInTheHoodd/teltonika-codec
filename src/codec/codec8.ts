import { AbstractAvlCodec } from "./abstract-avl-codec.js";
import { CodecId } from "./codec.js";
import type { BinaryWriter } from "../io/binary-writer.js";
import type { AvlRecord } from "../model/avl-record.js";

export class Codec8 extends AbstractAvlCodec {
  override id = CodecId.CODEC_8;
  protected override ioIdSize = 1;
  protected override ioCountSize = 1;

  protected override writeRecord(_w: BinaryWriter, _rec: AvlRecord): void {
    //TODO
    throw new Error("Not implemented");
  }
}
