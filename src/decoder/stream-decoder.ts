// Incremental TCP stream decoder: buffers chunks and emits frames (diagram 1).
import { DecoderState } from "./decoder-state.js";
import { type Frame, ImeiFrame, type AvlFrame, FrameType } from "../frame/frame.js";
import type { CodecRegistry } from "../codec/codec-registry.js";
import { MalformedPacketError } from "../errors.js";

const IMEI_MAX_LENGTH = 0xf;
const IMEI_LENGTH_FIELD = 0x2;

export class TeltonikaStreamDecoder {
  private buffer: Buffer;
  private state: DecoderState;
  private imei: string;
  private registry: CodecRegistry | undefined;

  constructor(registry?: CodecRegistry) {
    this.buffer = Buffer.alloc(0);
    this.state = DecoderState.AWAITING_IMEI;
    this.imei = "";
    this.registry = registry;
  }

  push(chunk: Buffer): Frame[] {
    this.buffer = Buffer.concat([this.buffer, chunk]);
    const frames: Frame[] = [];
    while (this.buffer.length > 0) {
      const frame =
        this.state === DecoderState.AWAITING_IMEI ? this.tryReadImei() : this.tryReadAvl();
      if (!frame) break;
      frames.push(frame);
    }
    return frames;
  }

  reset(): void {
    this.buffer = Buffer.alloc(0);
    this.state = DecoderState.AWAITING_IMEI;
    this.imei = "";
  }

  private tryReadImei(): ImeiFrame | null {
    if (this.buffer.length < IMEI_LENGTH_FIELD) return null;

    const declaredLength = this.buffer.readUInt16BE(0);

    if (declaredLength === 0 || declaredLength > IMEI_MAX_LENGTH) throw new MalformedPacketError(0);

    const frameLength = IMEI_LENGTH_FIELD + declaredLength;
    if (this.buffer.length < frameLength) return null;

    const imei = this.buffer.toString("ascii", IMEI_LENGTH_FIELD, frameLength);
    if (!/^\d+$/.test(imei)) {
      throw new MalformedPacketError(IMEI_LENGTH_FIELD);
    }

    this.buffer = this.buffer.subarray(frameLength);
    this.imei = imei;
    this.state = DecoderState.AWAITING_DATA;

    const frame = new ImeiFrame();
    frame.type = FrameType.IMEI;
    frame.imei = imei;
    return frame;
  }

  private tryReadAvl(): AvlFrame | null {
    return null;
  }
}
