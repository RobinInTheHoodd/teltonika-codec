import { MalformedPacketError } from "../errors.js";

export class BinaryReader {
  private buf: Buffer;
  private offset: number;

  constructor(buf: Buffer) {
    this.buf = buf;
    this.offset = 0;
  }

  get position(): number {
    return this.offset;
  }

  get remaining(): number {
    return this.buf.length - this.offset;
  }

  private take(n: number): number {
    if (this.offset + n > this.buf.length) throw new MalformedPacketError(this.offset);

    const start = this.offset;
    this.offset = start + n;
    return start;
  }

  readUInt8(): number {
    const byte = this.take(1);
    return this.buf.readUInt8(byte);
  }

  readUInt16(): number {
    const bytes = this.take(2);
    return this.buf.readUInt16BE(bytes);
  }

  readUInt32(): number {
    const bytes = this.take(4);
    return this.buf.readUInt32BE(bytes);
  }

  readUInt64(): bigint {
    const hi = BigInt(this.readUInt32());
    const lo = BigInt(this.readUInt32());
    return (hi << 32n) | lo;
  }

  readInt16(): number {
    let v = this.readUInt16();
    if (v >= 2 ** 15) v = v - 2 ** 16;
    return v;
  }

  readInt32(): number {
    let v = this.readUInt32();
    if (v >= 2 ** 31) v = v - 2 ** 32;
    return v;
  }

  readBytes(n: number): Buffer {
    const i = this.take(n);
    return Buffer.from(this.buf.subarray(i, i + n));
  }

  skip(n: number): void {
    this.take(n);
  }
}
