import { describe, it, expect } from "vitest";
import { TeltonikaStreamDecoder } from "../src/decoder/stream-decoder.js";
import { FrameType, type AvlFrame, type ImeiFrame } from "../src/frame/frame.js";
import { CodecId } from "../src/codec/codec.js";
import { CrcMismatchError, MalformedPacketError } from "../src/errors.js";

const IMEI = "356307042441013";
// IMEI handshake: 2-byte length (0x000F) + ASCII IMEI.
const IMEI_FRAME = Buffer.from("000F333536333037303432343431303133", "hex");

// Full TCP AVL frame: preamble + data length (0x36) + Codec 8 data field + CRC (0xC7CF).
const DATA_FIELD =
  "08010000016B40D8EA30010000000000000000000000000000000105021503010101425E0F01F10000601A014E000000000000000001";
const AVL_FRAME = Buffer.from("00000000" + "00000036" + DATA_FIELD + "0000C7CF", "hex");

describe("TeltonikaStreamDecoder — full TCP flow", () => {
  it("decodes IMEI then AVL from a single chunk", () => {
    const d = new TeltonikaStreamDecoder();
    const frames = d.push(Buffer.concat([IMEI_FRAME, AVL_FRAME]));
    expect(frames).toHaveLength(2);

    const [imei, avl] = frames;
    expect(imei?.type).toBe(FrameType.IMEI);
    expect((imei as ImeiFrame).imei).toBe(IMEI);

    expect(avl?.type).toBe(FrameType.AVL);
    const a = avl as AvlFrame;
    expect(a.packet.codecId).toBe(CodecId.CODEC_8);
    expect(a.packet.recordCount).toBe(1);
    expect(a.ackCount).toBe(1);
  });

  it("decodes IMEI and AVL across separate pushes", () => {
    const d = new TeltonikaStreamDecoder();
    expect(d.push(IMEI_FRAME)).toHaveLength(1); // ImeiFrame
    const frames = d.push(AVL_FRAME);
    expect(frames).toHaveLength(1);
    expect(frames[0]?.type).toBe(FrameType.AVL);
  });

  it("reassembles an AVL frame fragmented across chunks", () => {
    const d = new TeltonikaStreamDecoder();
    d.push(IMEI_FRAME); // -> AWAITING_DATA
    expect(d.push(AVL_FRAME.subarray(0, 10))).toEqual([]); // partial
    const frames = d.push(AVL_FRAME.subarray(10)); // remaining
    expect(frames).toHaveLength(1);
    expect(frames[0]?.type).toBe(FrameType.AVL);
  });

  it("decodes several AVL packets from one chunk", () => {
    const d = new TeltonikaStreamDecoder();
    d.push(IMEI_FRAME);
    const frames = d.push(Buffer.concat([AVL_FRAME, AVL_FRAME]));
    expect(frames).toHaveLength(2);
    expect(frames.every((f) => f.type === FrameType.AVL)).toBe(true);
  });

  it("waits for more data when the AVL header is incomplete", () => {
    const d = new TeltonikaStreamDecoder();
    d.push(IMEI_FRAME);
    expect(d.push(AVL_FRAME.subarray(0, 6))).toEqual([]); // fewer than 8 header bytes
  });

  it("throws on a CRC mismatch", () => {
    const d = new TeltonikaStreamDecoder();
    d.push(IMEI_FRAME);
    const bad = Buffer.from(AVL_FRAME);
    bad[10] = 0xff; // corrupt a data byte (CRC no longer matches)
    expect(() => d.push(bad)).toThrow(CrcMismatchError);
  });

  it("throws on a non-zero preamble", () => {
    const d = new TeltonikaStreamDecoder();
    d.push(IMEI_FRAME);
    const bad = Buffer.from(AVL_FRAME);
    bad[0] = 0x01; // preamble must be four zero bytes
    expect(() => d.push(bad)).toThrow(MalformedPacketError);
  });
});
