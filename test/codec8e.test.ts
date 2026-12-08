import { describe, it, expect } from "vitest";
import { Codec8E } from "../src/codec/codec8e.js";
import { CodecId } from "../src/codec/codec.js";
import { Priority } from "../src/model/priority.js";

// Teltonika Codec 8E wiki example (data field only; CRC 0x2994). NX group is empty here.
const WIKI_CODEC8E = Buffer.from(
  "8E010000016B412CEE000100000000000000000000000000000000010005000100010100010011001D00010010015E2C880002000B000000003544C87A000E000000001DD7E06A000001",
  "hex",
);

// Synthetic frame to exercise the variable-length (NX) IO group: id 241 -> AB CD EF.
const VARIABLE_CODEC8E = Buffer.from(
  "8E010000016B40D8EA30010EE6B280202FBF000064005A0C003C000100030001001503000100425E0F00000000000100F10003ABCDEF01",
  "hex",
);

describe("Codec8E.decode — wiki example", () => {
  const packet = new Codec8E().decode(WIKI_CODEC8E);

  it("reads the packet header", () => {
    expect(packet.codecId).toBe(CodecId.CODEC_8E);
    expect(packet.recordCount).toBe(1);
    expect(packet.records).toHaveLength(1);
  });

  it("decodes record metadata (2-byte event id & counts)", () => {
    const rec = packet.records[0]!;
    expect(rec.timestamp.getTime()).toBe(1560166592000); // 2019-06-10T11:36:32.000Z
    expect(rec.priority).toBe(Priority.HIGH);
    expect(rec.eventId).toBe(1);
    expect(rec.totalIoCount).toBe(5);
    expect(rec.gps.satellites).toBe(0); // no fix in this example
  });

  it("decodes IO elements of every fixed size (incl. 8-byte bigints)", () => {
    const { io } = packet.records[0]!;
    expect(io).toHaveLength(5);
    expect(io).toContainEqual({ id: 1, value: 1, byteLength: 1 });
    expect(io).toContainEqual({ id: 17, value: 29, byteLength: 2 });
    expect(io).toContainEqual({ id: 16, value: 22949000, byteLength: 4 });
    expect(io).toContainEqual({ id: 11, value: 893700218n, byteLength: 8 });
    expect(io).toContainEqual({ id: 14, value: 500686954n, byteLength: 8 });
  });
});

describe("Codec8E.decode — variable-length IO (NX group)", () => {
  it("decodes a variable IO value as a Buffer", () => {
    const { io } = new Codec8E().decode(VARIABLE_CODEC8E).records[0]!;
    expect(io).toHaveLength(3);
    const variable = io.find((e) => e.id === 241)!;
    expect(variable.byteLength).toBe(3);
    expect(variable.value).toEqual(Buffer.from([0xab, 0xcd, 0xef]));
  });
});
