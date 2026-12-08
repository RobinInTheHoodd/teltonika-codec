import { AbstractAvlCodec } from "./abstract-avl-codec.js";
import { CodecId } from "./codec.js";
import type { AvlRecord } from "../model/avl-record.js";
import { IoElement } from "../model/io-element.js";
import type { BinaryReader } from "../io/binary-reader.js";
import type { BinaryWriter } from "../io/binary-writer.js";

export class Codec8E extends AbstractAvlCodec {
  override id = CodecId.CODEC_8E;
  protected override ioIdSize = 2;
  protected override ioCountSize = 2;

  protected override readIoBlock(r: BinaryReader): IoElement[] {
    const fixed = super.readIoBlock(r);
    const variables = this.readVariableIo(r);
    return [...fixed, ...variables];
  }

  protected readVariableIo(r: BinaryReader): IoElement[] {
    const elements: IoElement[] = [];

    const nx = this.readCount(r);
    for (let i = 0; i < nx; i++) {
      const id = this.readId(r);
      const length = r.readUInt16();
      const value = r.readBytes(length);
      elements.push(new IoElement(id, value, length));
    }
    return elements;
  }

  protected override readRecordExtensions(_r: BinaryReader): number | undefined {
    return undefined; // Codec 8E has no per-record extension
  }

  protected override writeIoBlock(w: BinaryWriter, io: IoElement[]): void {
    super.writeIoBlock(w, io); // fixed groups (Buffer values filtered out)
    const variables = io.filter(
      (el): el is IoElement & { value: Buffer } => Buffer.isBuffer(el.value),
    );
    this.writeCount(w, variables.length); // NX group
    for (const el of variables) {
      this.writeId(w, el.id);
      w.writeUInt16(el.byteLength);
      w.writeBytes(el.value);
    }
  }

  protected override writeRecordExtensions(_w: BinaryWriter, _rec: AvlRecord): void {
    // Codec 8E has no per-record extension
  }
}
