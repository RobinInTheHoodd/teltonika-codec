// Shared AVL codec skeleton: header, record and IO parsing hooks (diagram 2).
import type { Codec, CodecId } from "./codec.js";
import type { AvlPacket } from "../model/avl-packet.js";
import type { AvlRecord } from "../model/avl-record.js";
import type { IoElement } from "../model/io-element.js";
import type { BinaryReader } from "../io/binary-reader.js";
import type { BinaryWriter } from "../io/binary-writer.js";

export abstract class AbstractAvlCodec implements Codec {
  abstract id: CodecId;
  protected abstract ioIdSize: number;
  protected abstract ioCountSize: number;

  decode(data: Buffer): AvlPacket {
    throw new Error("Not implemented");
  }

  encode(packet: AvlPacket): Buffer {
    throw new Error("Not implemented");
  }

  protected readHeader(r: BinaryReader): number {
    throw new Error("Not implemented");
  }

  protected checkRecordCount(head: number, tail: number): void {
    throw new Error("Not implemented");
  }

  protected abstract readRecord(r: BinaryReader): AvlRecord;

  protected abstract readIoBlock(r: BinaryReader): IoElement[];

  protected abstract writeRecord(w: BinaryWriter, rec: AvlRecord): void;
}
