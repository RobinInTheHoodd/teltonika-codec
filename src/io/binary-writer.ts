// Big-endian sequential writer accumulating Buffer chunks (diagram 2).

export class BinaryWriter {
  private chunks!: Buffer[];

  constructor() {
    throw new Error("Not implemented");
  }

  writeUInt8(v: number): void {
    throw new Error("Not implemented");
  }

  writeUInt16(v: number): void {
    throw new Error("Not implemented");
  }

  writeUInt32(v: number): void {
    throw new Error("Not implemented");
  }

  writeUInt64(v: bigint): void {
    throw new Error("Not implemented");
  }

  writeBytes(b: Buffer): void {
    throw new Error("Not implemented");
  }

  toBuffer(): Buffer {
    throw new Error("Not implemented");
  }
}
