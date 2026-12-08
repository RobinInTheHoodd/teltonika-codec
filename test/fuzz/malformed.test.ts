// Robustness: malformed input must only ever fail with a TeltonikaError, never an
// unexpected crash (RangeError, TypeError, ...). Both the codecs and the stream decoder.
import { describe, it, expect } from "vitest";
import * as fc from "fast-check";
import { CodecRegistry } from "../../src/codec/codec-registry.js";
import { Codec8 } from "../../src/codec/codec8.js";
import { Codec8E } from "../../src/codec/codec8e.js";
import { Codec16 } from "../../src/codec/codec16.js";
import { TeltonikaStreamDecoder } from "../../src/decoder/stream-decoder.js";
import {
  TeltonikaError,
  MalformedPacketError,
  UnsupportedCodecError,
  RecordCountMismatchError,
} from "../../src/errors.js";

// A valid Codec 8 data field (used to derive targeted malformed variants).
const CODEC8 = Buffer.from(
  "08010000016B40D8EA30010000000000000000000000000000000105021503010101425E0F01F10000601A014E000000000000000001",
  "hex",
);

describe("fuzz — decoders never throw a non-TeltonikaError", () => {
  it("codec.decode on arbitrary bytes", () => {
    const codecs = [new Codec8(), new Codec8E(), new Codec16()];
    fc.assert(
      fc.property(fc.uint8Array({ maxLength: 300 }), (bytes) => {
        const buf = Buffer.from(bytes);
        for (const codec of codecs) {
          try {
            codec.decode(buf);
          } catch (err) {
            if (!(err instanceof TeltonikaError)) {
              throw new Error(`decode leaked ${String(err)}`, { cause: err });
            }
          }
        }
      }),
      { numRuns: 2000 },
    );
  });

  it("stream.push on arbitrary chunk sequences", () => {
    fc.assert(
      fc.property(fc.array(fc.uint8Array({ maxLength: 80 }), { maxLength: 6 }), (chunks) => {
        const decoder = new TeltonikaStreamDecoder();
        for (const chunk of chunks) {
          try {
            decoder.push(Buffer.from(chunk));
          } catch (err) {
            if (!(err instanceof TeltonikaError)) {
              throw new Error(`push leaked ${String(err)}`, { cause: err });
            }
          }
        }
      }),
      { numRuns: 2000 },
    );
  });

  it("every truncation of a valid frame stays a TeltonikaError", () => {
    const codec = new Codec8();
    for (let len = 0; len < CODEC8.length; len++) {
      try {
        codec.decode(CODEC8.subarray(0, len));
      } catch (err) {
        expect(err).toBeInstanceOf(TeltonikaError);
      }
    }
  });
});

describe("malformed — targeted error types", () => {
  it("rejects an unknown codec id", () => {
    const wrong = Buffer.from(CODEC8);
    wrong[0] = 0x99;
    expect(() => new Codec8().decode(wrong)).toThrow(UnsupportedCodecError);
  });

  it("rejects an out-of-range priority", () => {
    const bad = Buffer.from(CODEC8);
    bad[10] = 0x05; // priority byte (0-2 valid)
    expect(() => new Codec8().decode(bad)).toThrow(MalformedPacketError);
  });

  it("rejects a record-count mismatch (tail != head)", () => {
    const bad = Buffer.from(CODEC8);
    bad[bad.length - 1] = 0x02; // Number of Data 2
    expect(() => new Codec8().decode(bad)).toThrow(RecordCountMismatchError);
  });

  it("rejects a truncated buffer with MalformedPacketError", () => {
    expect(() => new Codec8().decode(CODEC8.subarray(0, 12))).toThrow(MalformedPacketError);
  });

  it("the registry rejects an unknown codec id", () => {
    expect(() => CodecRegistry.withDefaults().get(0x42)).toThrow(UnsupportedCodecError);
  });
});
