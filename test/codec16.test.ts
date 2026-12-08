// Tests for Codec 16 parsing (2-byte IO ids, 1-byte counts, generation type).
import { describe, it, expect } from "vitest";
import { Codec16 } from "../src/codec/codec16.js";
import { CodecId } from "../src/codec/codec.js";
import { Priority } from "../src/model/priority.js";

// Deterministic Codec 16 data field: 1 record, GPS fix, generation type 5 (On Change),
// and 4 IO elements including id 272 (> 255, only expressible with a 2-byte IO id).
const CODEC16 = Buffer.from(
  "10010000016BDBC78330010EE6B280202FBF000064005A0C003C000B050402000100000300010042563A0101100000FFFF0001",
  "hex",
);

describe("Codec16.decode", () => {
  const packet = new Codec16().decode(CODEC16);

  it("reads the packet header", () => {
    expect(packet.codecId).toBe(CodecId.CODEC_16);
    expect(packet.recordCount).toBe(1);
    expect(packet.records).toHaveLength(1);
  });

  it("decodes record metadata, GPS and the generation type", () => {
    const rec = packet.records[0]!;
    expect(rec.timestamp.getTime()).toBe(1562760414000); // 2019-07-10T12:06:54.000Z
    expect(rec.priority).toBe(Priority.HIGH);
    expect(rec.eventId).toBe(11);
    expect(rec.generationType).toBe(5); // On Change — specific to Codec 16
    expect(rec.totalIoCount).toBe(4);
    expect(rec.gps).toMatchObject({
      longitude: 25,
      latitude: 54,
      altitude: 100,
      angle: 90,
      satellites: 12,
      speed: 60,
    });
  });

  it("decodes IO elements with 2-byte ids (incl. an id above 255)", () => {
    const { io } = packet.records[0]!;
    expect(io).toHaveLength(4);
    expect(io).toContainEqual({ id: 1, value: 0, byteLength: 1 });
    expect(io).toContainEqual({ id: 3, value: 0, byteLength: 1 });
    expect(io).toContainEqual({ id: 66, value: 22074, byteLength: 2 }); // 0x563A
    expect(io).toContainEqual({ id: 272, value: 65535, byteLength: 4 }); // id > 255
  });
});
