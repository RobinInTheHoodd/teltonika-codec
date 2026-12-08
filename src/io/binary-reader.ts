// Big-endian sequential reader over a Buffer (diagram 2).

export class BinaryReader {
  private buf!: Buffer;
  private offset!: number;

  constructor(buf: Buffer) {
    throw new Error("Not implemented");
  }

  get position(): number {
    throw new Error("Not implemented");
  }

  get remaining(): number {
    throw new Error("Not implemented");
  }

  readUInt8(): number {
    throw new Error("Not implemented");
  }

  readUInt16(): number {
    throw new Error("Not implemented");
  }

  readUInt32(): number {
    throw new Error("Not implemented");
  }

  readUInt64(): bigint {
    throw new Error("Not implemented");
  }

  readInt16(): number {
    throw new Error("Not implemented");
  }

  readInt32(): number {
    throw new Error("Not implemented");
  }

  readBytes(n: number): Buffer {
    throw new Error("Not implemented");
  }

  skip(n: number): void {
    throw new Error("Not implemented");
  }
}
