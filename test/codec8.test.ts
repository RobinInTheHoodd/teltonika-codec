import { describe, it, expect } from "vitest";
import { Codec8 } from "../src/codec/codec8.js";
import { CodecId } from "../src/codec/codec.js";
import { Priority } from "../src/model/priority.js";

// Data field (Codec ID .. Number of Data 2) from the Teltonika Codec 8 wiki example.
const WIKI_CODEC8 = Buffer.from(
  "08010000016B40D8EA30010000000000000000000000000000000105021503010101425E0F01F10000601A014E000000000000000001",
  "hex",
);

describe("Codec8.decode — wiki example", () => {
  const packet = new Codec8().decode(WIKI_CODEC8);

  it("reads the packet header", () => {
    expect(packet.codecId).toBe(CodecId.CODEC_8);
    expect(packet.recordCount).toBe(1);
    expect(packet.records).toHaveLength(1);
  });

  it("decodes the record metadata", () => {
    const rec = packet.records[0]!;
    expect(rec.timestamp.getTime()).toBe(1560161086000); // 2019-06-10T10:04:46.000Z
    expect(rec.priority).toBe(Priority.HIGH);
    expect(rec.eventId).toBe(1);
    expect(rec.totalIoCount).toBe(5);
  });

  it("decodes the (empty) GPS fix", () => {
    const { gps } = packet.records[0]!;
    expect(gps).toMatchObject({
      longitude: 0,
      latitude: 0,
      altitude: 0,
      angle: 0,
      satellites: 0,
      speed: 0,
    });
  });

  it("decodes all IO elements grouped by value size", () => {
    const { io } = packet.records[0]!;
    expect(io).toHaveLength(5);

    expect(io).toContainEqual({ id: 0x15, value: 3, byteLength: 1 });
    expect(io).toContainEqual({ id: 0x01, value: 1, byteLength: 1 });
    expect(io).toContainEqual({ id: 0x42, value: 24079, byteLength: 2 }); // 0x5E0F
    expect(io).toContainEqual({ id: 0xf1, value: 24602, byteLength: 4 }); // 0x0000601A
    expect(io).toContainEqual({ id: 0x4e, value: 0n, byteLength: 8 });    // bigint
  });

  it("rejects a record-count mismatch", () => {
    // Flip the trailing "Number of Data 2" from 0x01 to 0x02.
    const corrupted = Buffer.from(WIKI_CODEC8);
    corrupted[corrupted.length - 1] = 0x02;
    expect(() => new Codec8().decode(corrupted)).toThrow(/record count/i);
  });

  it("rejects a wrong codec id", () => {
    const wrong = Buffer.from(WIKI_CODEC8);
    wrong[0] = 0x10; // pretend it's Codec 16
    expect(() => new Codec8().decode(wrong)).toThrow(/codec/i);
  });

  it("rejects a truncated buffer", () => {
    expect(() => new Codec8().decode(WIKI_CODEC8.subarray(0, 20))).toThrow(/offset/i);
  });
});