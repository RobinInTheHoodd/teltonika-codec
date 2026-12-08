// Roundtrip tests: known-vector byte equality and property-based decode(encode(pkt)) === pkt.
import { describe, it, expect } from "vitest";
import * as fc from "fast-check";
import { CodecRegistry } from "../src/codec/codec-registry.js";
import { Codec8 } from "../src/codec/codec8.js";
import { Codec8E } from "../src/codec/codec8e.js";
import { Codec16 } from "../src/codec/codec16.js";
import { CodecId } from "../src/codec/codec.js";
import { AvlPacket } from "../src/model/avl-packet.js";
import { AvlRecord } from "../src/model/avl-record.js";
import { GpsElement } from "../src/model/gps-element.js";
import { IoElement } from "../src/model/io-element.js";
import { Priority } from "../src/model/priority.js";

// --- Known vectors: decode then re-encode must reproduce the exact data field ---

const VECTORS: Record<string, string> = {
  "Codec 8":
    "08010000016B40D8EA30010000000000000000000000000000000105021503010101425E0F01F10000601A014E000000000000000001",
  "Codec 8E (wiki)":
    "8E010000016B412CEE000100000000000000000000000000000000010005000100010100010011001D00010010015E2C880002000B000000003544C87A000E000000001DD7E06A000001",
  "Codec 8E (variable IO)":
    "8E010000016B40D8EA30010EE6B280202FBF000064005A0C003C000100030001001503000100425E0F00000000000100F10003ABCDEF01",
  "Codec 16":
    "10010000016BDBC78330010EE6B280202FBF000064005A0C003C000B050402000100000300010042563A0101100000FFFF0001",
};

describe("roundtrip — known vectors", () => {
  const registry = CodecRegistry.withDefaults();
  for (const [name, hex] of Object.entries(VECTORS)) {
    it(`re-encodes ${name} byte-for-byte`, () => {
      const data = Buffer.from(hex, "hex");
      const codec = registry.get(data.readUInt8(0));
      expect(codec.encode(codec.decode(data))).toEqual(data);
    });
  }
});

// --- Property-based: encode an arbitrary packet, decode it, expect the same model ---

const gpsArb = fc
  .record({
    // Store integer-scaled coordinates so Math.round(deg * 1e7) recovers them exactly.
    lon: fc.integer({ min: -1_800_000_000, max: 1_800_000_000 }),
    lat: fc.integer({ min: -900_000_000, max: 900_000_000 }),
    altitude: fc.integer({ min: -32_768, max: 32_767 }),
    angle: fc.integer({ min: 0, max: 65_535 }),
    satellites: fc.integer({ min: 0, max: 255 }),
    speed: fc.integer({ min: 0, max: 65_535 }),
  })
  .map(
    (g) =>
      new GpsElement(g.lon / 1e7, g.lat / 1e7, g.altitude, g.angle, g.satellites, g.speed),
  );

// Fixed-size IO, generated already grouped by size (1, 2, 4, 8) to match decode order.
function fixedIoArb(idMax: number) {
  const id = fc.integer({ min: 0, max: idMax });
  const g1 = fc.array(
    fc.record({ id, v: fc.integer({ min: 0, max: 255 }) }).map((e) => new IoElement(e.id, e.v, 1)),
    { maxLength: 4 },
  );
  const g2 = fc.array(
    fc.record({ id, v: fc.integer({ min: 0, max: 65_535 }) }).map((e) => new IoElement(e.id, e.v, 2)),
    { maxLength: 4 },
  );
  const g4 = fc.array(
    fc
      .record({ id, v: fc.integer({ min: 0, max: 0xffff_ffff }) })
      .map((e) => new IoElement(e.id, e.v, 4)),
    { maxLength: 4 },
  );
  const g8 = fc.array(
    fc
      .record({ id, v: fc.bigInt({ min: 0n, max: (1n << 64n) - 1n }) })
      .map((e) => new IoElement(e.id, e.v, 8)),
    { maxLength: 4 },
  );
  return fc.tuple(g1, g2, g4, g8).map(([a, b, c, d]) => [...a, ...b, ...c, ...d]);
}

// Variable-length IO (Codec 8E NX group): value is a raw Buffer.
function variableIoArb(idMax: number) {
  return fc.array(
    fc
      .record({ id: fc.integer({ min: 0, max: idMax }), bytes: fc.uint8Array({ maxLength: 8 }) })
      .map((e) => {
        const buf = Buffer.from(e.bytes);
        return new IoElement(e.id, buf, buf.length);
      }),
    { maxLength: 3 },
  );
}

interface RecordOpts {
  idMax: number;
  withVariable: boolean;
  withGenType: boolean;
}

function packetArb(codecId: CodecId, opts: RecordOpts) {
  const ioArb = opts.withVariable
    ? fc.tuple(fixedIoArb(opts.idMax), variableIoArb(opts.idMax)).map(([f, v]) => [...f, ...v])
    : fixedIoArb(opts.idMax);

  const recordArb = fc
    .record({
      ms: fc.integer({ min: 0, max: 2_000_000_000_000 }),
      priority: fc.constantFrom(Priority.LOW, Priority.HIGH, Priority.PANIC),
      gps: gpsArb,
      eventId: fc.integer({ min: 0, max: opts.idMax }),
      io: ioArb,
      gen: fc.integer({ min: 0, max: 255 }),
    })
    .map(
      (r) =>
        new AvlRecord(
          new Date(r.ms),
          r.priority,
          r.gps,
          r.eventId,
          r.io.length,
          r.io,
          opts.withGenType ? r.gen : undefined,
        ),
    );

  return fc
    .array(recordArb, { minLength: 1, maxLength: 4 })
    .map((records) => new AvlPacket(codecId, records, records.length));
}

describe("roundtrip — property based", () => {
  it("Codec 8", () => {
    const codec = new Codec8();
    fc.assert(
      fc.property(
        packetArb(CodecId.CODEC_8, { idMax: 255, withVariable: false, withGenType: false }),
        (pkt) => {
          expect(codec.decode(codec.encode(pkt))).toEqual(pkt);
        },
      ),
    );
  });

  it("Codec 8E", () => {
    const codec = new Codec8E();
    fc.assert(
      fc.property(
        packetArb(CodecId.CODEC_8E, { idMax: 65_535, withVariable: true, withGenType: false }),
        (pkt) => {
          expect(codec.decode(codec.encode(pkt))).toEqual(pkt);
        },
      ),
    );
  });

  it("Codec 16", () => {
    const codec = new Codec16();
    fc.assert(
      fc.property(
        packetArb(CodecId.CODEC_16, { idMax: 65_535, withVariable: false, withGenType: true }),
        (pkt) => {
          expect(codec.decode(codec.encode(pkt))).toEqual(pkt);
        },
      ),
    );
  });
});
