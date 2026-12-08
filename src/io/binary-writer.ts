export class BinaryWriter {
  private readonly chunks: Buffer[] = [];

  writeUInt8(v: number): void {
    const b = Buffer.alloc(1);
    b.writeUInt8(v);
    this.chunks.push(b);
  }

  writeUInt16(v: number): void {
    const b = Buffer.alloc(2);
    b.writeUInt16BE(v);
    this.chunks.push(b);
  }

  writeUInt32(v: number): void {
    const b = Buffer.alloc(4);
    b.writeUInt32BE(v);
    this.chunks.push(b);
  }

  writeUInt64(v: bigint): void {
    const b = Buffer.alloc(8);
    b.writeBigUInt64BE(v);
    this.chunks.push(b);
  }

  writeInt16(v: number): void {
    const b = Buffer.alloc(2);
    b.writeInt16BE(v);
    this.chunks.push(b);
  }

  writeInt32(v: number): void {
    const b = Buffer.alloc(4);
    b.writeInt32BE(v);
    this.chunks.push(b);
  }

  writeBytes(v: Buffer): void {
    this.chunks.push(Buffer.from(v));
  }

  toBuffer(): Buffer {
    return Buffer.concat(this.chunks);
  }
}
