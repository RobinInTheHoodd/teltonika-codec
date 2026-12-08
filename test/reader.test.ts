import { describe, it, expect } from "vitest";
import { BinaryReader } from "../src/io/binary-reader.js";
import { MalformedPacketError } from "../src/errors.js";

describe("BinaryReader — unsigned big-endian reads", () => {
  it("reads an 8-bit unsigned integer", () => {
    const r = new BinaryReader(Buffer.from([0x7f]));
    expect(r.readUInt8()).toBe(0x7f);
  });

  it("reads a 16-bit unsigned integer", () => {
    const r = new BinaryReader(Buffer.from([0x40, 0xd8]));
    expect(r.readUInt16()).toBe(0x40d8);
  });

  it("reads a 32-bit unsigned integer", () => {
    const r = new BinaryReader(Buffer.from([0x00, 0x00, 0x01, 0x6b]));
    expect(r.readUInt32()).toBe(0x0000016b);
  });

  it("reads a 64-bit unsigned integer as a bigint", () => {
    // Teltonika timestamp from the Codec 8 wiki example.
    const r = new BinaryReader(Buffer.from([0x00, 0x00, 0x01, 0x6b, 0x40, 0xd8, 0xea, 0x30]));
    expect(r.readUInt64()).toBe(0x0000016b40d8ea30n);
  });
});

describe("BinaryReader — signed (two's complement) reads", () => {
  it("reads positive and negative 16-bit integers", () => {
    expect(new BinaryReader(Buffer.from([0x7f, 0xff])).readInt16()).toBe(32767);
    expect(new BinaryReader(Buffer.from([0xff, 0xff])).readInt16()).toBe(-1);
    expect(new BinaryReader(Buffer.from([0x80, 0x00])).readInt16()).toBe(-32768);
  });

  it("reads positive and negative 32-bit integers", () => {
    expect(new BinaryReader(Buffer.from([0x00, 0x00, 0x00, 0x01])).readInt32()).toBe(1);
    expect(new BinaryReader(Buffer.from([0xff, 0xff, 0xff, 0xff])).readInt32()).toBe(-1);
    expect(new BinaryReader(Buffer.from([0x80, 0x00, 0x00, 0x00])).readInt32()).toBe(-2147483648);
  });
});

describe("BinaryReader — bytes, skip and cursor", () => {
  it("reads raw bytes and returns an independent copy", () => {
    const src = Buffer.from([0x01, 0x02, 0x03, 0x04]);
    const r = new BinaryReader(src);

    const out = r.readBytes(2);
    expect(out).toEqual(Buffer.from([0x01, 0x02]));

    src[0] = 0xff; // mutate the source after reading
    expect(out[0]).toBe(0x01); // copy is unaffected
  });

  it("advances the cursor as it reads", () => {
    const r = new BinaryReader(Buffer.from([0x00, 0x00, 0x00, 0x00]));
    expect(r.position).toBe(0);
    expect(r.remaining).toBe(4);

    r.readUInt16();
    expect(r.position).toBe(2);
    expect(r.remaining).toBe(2);
  });

  it("skips bytes without reading them", () => {
    const r = new BinaryReader(Buffer.from([0x01, 0x02, 0x03]));
    r.skip(2);
    expect(r.position).toBe(2);
    expect(r.readUInt8()).toBe(0x03);
  });

  it("reads mixed types sequentially", () => {
    const r = new BinaryReader(Buffer.from([0x08, 0x40, 0xd8, 0x00, 0x00, 0x01, 0x6b]));
    expect(r.readUInt8()).toBe(0x08);
    expect(r.readUInt16()).toBe(0x40d8);
    expect(r.readUInt32()).toBe(0x0000016b);
    expect(r.remaining).toBe(0);
  });
});

describe("BinaryReader — bounds guarding", () => {
  it("throws MalformedPacketError when reading past the end", () => {
    const r = new BinaryReader(Buffer.from([0x01]));
    expect(() => r.readUInt16()).toThrow(MalformedPacketError);
  });

  it("reports the offset where the read failed", () => {
    const r = new BinaryReader(Buffer.from([0x01, 0x02, 0x03]));
    r.readUInt16(); // consumes 2 bytes -> offset = 2, 1 byte left

    try {
      r.readUInt32(); // needs 4 bytes
      expect.unreachable("should have thrown");
    } catch (err) {
      expect(err).toBeInstanceOf(MalformedPacketError);
      expect((err as MalformedPacketError).offset).toBe(2);
    }
  });

  it("does not advance the cursor on a failed read", () => {
    const r = new BinaryReader(Buffer.from([0x01]));
    expect(() => r.readUInt16()).toThrow(MalformedPacketError);
    expect(r.position).toBe(0); // guard runs before the cursor moves
  });
});
