import { describe, it, expect } from "vitest";
import { TeltonikaStreamDecoder } from "../src/decoder/stream-decoder.js";
import { TeltonikaTransform } from "../src/decoder/transform.js";
import { Encoder } from "../src/encoder.js";
import { FrameType, type Frame, type ImeiFrame } from "../src/frame/frame.js";
import { MalformedPacketError } from "../src/errors.js";

const VALID_IMEI = "356307042441013"; // 15 digits, from the Teltonika wiki example

function imeiFrame(imei: string): Buffer {
  const body = Buffer.from(imei, "ascii");
  const header = Buffer.alloc(2);
  header.writeUInt16BE(body.length, 0);
  return Buffer.concat([header, body]);
}

describe("TeltonikaStreamDecoder — IMEI handshake", () => {
  it("decodes a complete IMEI frame", () => {
    const decoder = new TeltonikaStreamDecoder();
    const [frame, ...rest] = decoder.push(imeiFrame(VALID_IMEI));

    expect(rest).toHaveLength(0);
    expect(frame?.type).toBe(FrameType.IMEI);
    expect((frame as ImeiFrame).imei).toBe(VALID_IMEI);
  });

  it("matches the wiki example bytes (000F...)", () => {
    const decoder = new TeltonikaStreamDecoder();
    const raw = Buffer.from("000F333536333037303432343431303133", "hex");
    const [frame] = decoder.push(raw);
    expect((frame as ImeiFrame).imei).toBe(VALID_IMEI);
  });

  it("waits for more data when the length field is incomplete", () => {
    const decoder = new TeltonikaStreamDecoder();
    expect(decoder.push(Buffer.from([0x00]))).toEqual([]);
  });

  it("reassembles a frame split across chunks", () => {
    const decoder = new TeltonikaStreamDecoder();
    const raw = imeiFrame(VALID_IMEI);

    expect(decoder.push(raw.subarray(0, 5))).toEqual([]);
    const frames = decoder.push(raw.subarray(5));
    expect(frames).toHaveLength(1);
    expect((frames[0] as ImeiFrame).imei).toBe(VALID_IMEI);
  });

  it("emits only the IMEI frame when AVL bytes trail in the same chunk", () => {
    const decoder = new TeltonikaStreamDecoder();
    const chunk = Buffer.concat([imeiFrame(VALID_IMEI), Buffer.from([0x00, 0x00, 0x00, 0x00])]);

    const frames = decoder.push(chunk);
    expect(frames).toHaveLength(1);
    expect((frames[0] as ImeiFrame).imei).toBe(VALID_IMEI);
  });

  it("switches to data mode after the IMEI (no second IMEI)", () => {
    const decoder = new TeltonikaStreamDecoder();
    decoder.push(imeiFrame(VALID_IMEI)); // -> AWAITING_DATA
    expect(decoder.push(Buffer.from([0x01, 0x02]))).toEqual([]); // tryReadAvl stub -> []
  });

  it("rejects a declared length above the datasheet maximum", () => {
    const decoder = new TeltonikaStreamDecoder();
    expect(() => decoder.push(Buffer.from([0x00, 0xff]))).toThrow(MalformedPacketError);
  });

  it("rejects a zero-length IMEI field", () => {
    const decoder = new TeltonikaStreamDecoder();
    expect(() => decoder.push(Buffer.from([0x00, 0x00]))).toThrow(MalformedPacketError);
  });

  it("rejects a non-numeric IMEI", () => {
    const decoder = new TeltonikaStreamDecoder();
    expect(() => decoder.push(imeiFrame("ABCDEFGHIJKLMNO"))).toThrow(MalformedPacketError);
  });

  it("can be reset to accept a new IMEI", () => {
    const decoder = new TeltonikaStreamDecoder();
    decoder.push(imeiFrame(VALID_IMEI)); // -> AWAITING_DATA
    decoder.reset();
    expect(decoder.push(imeiFrame(VALID_IMEI))).toHaveLength(1);
  });
});

describe("Encoder — IMEI acknowledgement", () => {
  const encoder = new Encoder();

  it("accepts with a single 0x01 byte", () => {
    expect(encoder.buildImeiAck(true)).toEqual(Buffer.from([0x01]));
  });

  it("rejects with a single 0x00 byte", () => {
    expect(encoder.buildImeiAck(false)).toEqual(Buffer.from([0x00]));
  });
});

describe("TeltonikaTransform — IMEI stream", () => {
  it("emits an ImeiFrame object downstream", async () => {
    const transform = new TeltonikaTransform();
    transform.end(imeiFrame(VALID_IMEI));

    const frames: Frame[] = [];
    for await (const frame of transform) frames.push(frame as Frame);

    expect(frames).toHaveLength(1);
    expect((frames[0] as ImeiFrame).imei).toBe(VALID_IMEI);
  });

  it("errors the stream on a malformed IMEI", async () => {
    const transform = new TeltonikaTransform();
    transform.end(Buffer.from([0x00, 0xff]));

    const drain = async () => {
      for await (const _frame of transform) {
        /* consume until the stream errors */
      }
    };
    await expect(drain()).rejects.toThrow(MalformedPacketError);
  });
});
