import type { Codec, CodecId } from "./codec.js";
import { AvlPacket } from "../model/avl-packet.js";
import { AvlRecord } from "../model/avl-record.js";
import { GpsElement } from "../model/gps-element.js";
import { IoElement, type IoValue } from "../model/io-element.js";
import { Priority } from "../model/priority.js";
import { BinaryReader } from "../io/binary-reader.js";
import { BinaryWriter } from "../io/binary-writer.js";
import {
  MalformedPacketError,
  RecordCountMismatchError,
  UnsupportedCodecError,
} from "../errors.js";

// Maps a raw priority byte to its Priority member (undefined if out of range).
const PRIORITY_BY_VALUE = new Map<number, Priority>([
  [Priority.LOW, Priority.LOW],
  [Priority.HIGH, Priority.HIGH],
  [Priority.PANIC, Priority.PANIC],
]);

export abstract class AbstractAvlCodec implements Codec {
  abstract readonly id: CodecId;
  protected abstract readonly ioIdSize: number;
  protected abstract readonly ioCountSize: number;

  decode(data: Buffer): AvlPacket {
    const r = new BinaryReader(data);
    const codecId = this.readHeader(r);
    const recordCount = r.readUInt8();

    const records: AvlRecord[] = [];
    for (let i = 0; i < recordCount; i++) {
      records.push(this.readRecord(r));
    }

    const tail = r.readUInt8();
    this.checkRecordCount(recordCount, tail);
    return new AvlPacket(codecId, records, recordCount);
  }

  encode(packet: AvlPacket): Buffer {
    const w = new BinaryWriter();
    w.writeUInt8(this.id);
    w.writeUInt8(packet.recordCount);
    for (const record of packet.records) this.writeRecord(w, record);
    w.writeUInt8(packet.recordCount);
    return w.toBuffer();
  }

  protected readHeader(r: BinaryReader): CodecId {
    const id = r.readUInt8();
    if (id !== (this.id as number)) throw new UnsupportedCodecError(id);
    return this.id;
  }

  protected checkRecordCount(head: number, tail: number): void {
    if (head !== tail) throw new RecordCountMismatchError(head, tail);
  }

  protected readRecord(r: BinaryReader): AvlRecord {
    const timestamp = new Date(Number(r.readUInt64()));
    const priority = this.readPriority(r);
    const gps = this.readGpsElement(r);
    const eventId = this.readId(r);
    const generationType = this.readRecordExtensions(r);
    const totalIoCount = this.readCount(r);
    const io = this.readIoBlock(r);
    return new AvlRecord(timestamp, priority, gps, eventId, totalIoCount, io, generationType);
  }

  protected readPriority(r: BinaryReader): Priority {
    const priority = PRIORITY_BY_VALUE.get(r.readUInt8());
    if (priority === undefined) throw new MalformedPacketError(r.position);
    return priority;
  }

  protected readGpsElement(r: BinaryReader): GpsElement {
    const longitude = r.readInt32() / 1e7;
    const latitude = r.readInt32() / 1e7;
    const altitude = r.readInt16();
    const angle = r.readUInt16();
    const satellites = r.readUInt8();
    const speed = r.readUInt16();
    return new GpsElement(longitude, latitude, altitude, angle, satellites, speed);
  }

  protected readIoBlock(r: BinaryReader): IoElement[] {
    const elements: IoElement[] = [];
    for (const valueSize of [1, 2, 4, 8]) {
      const count = this.readCount(r);
      for (let i = 0; i < count; i++) {
        const id = this.readId(r);
        const value = this.readValue(r, valueSize);
        elements.push(new IoElement(id, value, valueSize));
      }
    }
    return elements;
  }

  protected readId(r: BinaryReader): number {
    return this.ioIdSize === 1 ? r.readUInt8() : r.readUInt16();
  }

  protected readCount(r: BinaryReader): number {
    return this.ioCountSize === 1 ? r.readUInt8() : r.readUInt16();
  }

  protected readValue(r: BinaryReader, size: number): IoValue {
    switch (size) {
      case 1:
        return r.readUInt8();
      case 2:
        return r.readUInt16();
      case 4:
        return r.readUInt32();
      case 8:
        return r.readUInt64();
      default:
        throw new MalformedPacketError(r.position);
    }
  }

  protected abstract readRecordExtensions(r: BinaryReader): number | undefined;

  protected writeRecord(w: BinaryWriter, rec: AvlRecord): void {
    w.writeUInt64(BigInt(rec.timestamp.getTime()));
    w.writeUInt8(rec.priority);
    this.writeGpsElement(w, rec.gps);
    this.writeId(w, rec.eventId);
    this.writeRecordExtensions(w, rec);
    this.writeCount(w, rec.io.length);
    this.writeIoBlock(w, rec.io);
  }

  protected writeGpsElement(w: BinaryWriter, gps: GpsElement): void {
    w.writeInt32(Math.round(gps.longitude * 1e7));
    w.writeInt32(Math.round(gps.latitude * 1e7));
    w.writeInt16(gps.altitude);
    w.writeUInt16(gps.angle);
    w.writeUInt8(gps.satellites);
    w.writeUInt16(gps.speed);
  }

  protected writeIoBlock(w: BinaryWriter, io: IoElement[]): void {
    // Only fixed-size IO here; variable-length (Buffer) values belong to the
    // Codec 8E NX group, written by its writeIoBlock override.
    const fixed = io.filter((el) => !Buffer.isBuffer(el.value));
    for (const valueSize of [1, 2, 4, 8]) {
      const group = fixed.filter((el) => el.byteLength === valueSize);
      this.writeCount(w, group.length);
      for (const el of group) {
        this.writeId(w, el.id);
        this.writeValue(w, el.value, valueSize);
      }
    }
  }

  protected writeId(w: BinaryWriter, id: number): void {
    if (this.ioIdSize === 1) w.writeUInt8(id);
    else w.writeUInt16(id);
  }

  protected writeCount(w: BinaryWriter, count: number): void {
    if (this.ioCountSize === 1) w.writeUInt8(count);
    else w.writeUInt16(count);
  }

  protected writeValue(w: BinaryWriter, value: IoValue, size: number): void {
    if (typeof value === "bigint") {
      w.writeUInt64(value);
      return;
    }
    if (Buffer.isBuffer(value)) {
      w.writeBytes(value);
      return;
    }
    switch (size) {
      case 1:
        w.writeUInt8(value);
        break;
      case 2:
        w.writeUInt16(value);
        break;
      case 4:
        w.writeUInt32(value);
        break;
      default:
        throw new Error(`Unsupported IO value size: ${size}`);
    }
  }

  protected abstract writeRecordExtensions(w: BinaryWriter, rec: AvlRecord): void;
}
