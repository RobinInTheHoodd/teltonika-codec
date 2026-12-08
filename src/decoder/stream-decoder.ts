import { DecoderState } from "./decoder-state.js";
import { AvlFrame, type Frame, ImeiFrame, FrameType } from "../frame/frame.js";
import { CodecRegistry } from "../codec/codec-registry.js";
import { CrcMismatchError, MalformedPacketError } from "../errors.js";
import { Crc16 } from "../crc16.js";

const IMEI_MAX_LENGTH = 0xf;
const IMEI_LENGTH_FIELD = 0x2;

export class TeltonikaStreamDecoder {
  private buffer: Buffer;
  private state: DecoderState;
  private imei: string;
  private readonly registry: CodecRegistry;

  constructor(registry?: CodecRegistry) {
    this.buffer = Buffer.alloc(0);
    this.state = DecoderState.AWAITING_IMEI;
    this.imei = "";
    this.registry = registry ?? CodecRegistry.withDefaults();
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
    const PREAMBLE = 4;
    const LENGTH = 4;
    const CRC = 4;
    const HEADER = PREAMBLE + LENGTH;

    if (this.buffer.length < HEADER) return null;

    const preamble = this.buffer.readUInt32BE(0);
    if (preamble !== 0) throw new MalformedPacketError(0);

    const dataLength = this.buffer.readUInt32BE(PREAMBLE);
    const frameSize = HEADER + dataLength + CRC;

    if (this.buffer.length < frameSize) return null;

    const dataStart = HEADER;
    const dataEnd = dataStart + dataLength;
    const dataField = this.buffer.subarray(dataStart, dataEnd);

    const expectedCRC = this.buffer.readUInt32BE(dataEnd) & 0xffff;
    const actualCRC = Crc16.ibm(dataField);
    if (expectedCRC !== actualCRC) throw new CrcMismatchError(expectedCRC, actualCRC);

    const codecId = this.buffer.readUInt8(dataStart);
    const codec = this.registry.get(codecId);
    const packet = codec.decode(dataField);

    const raw = Buffer.from(this.buffer.subarray(0, frameSize));
    this.buffer = this.buffer.subarray(frameSize);

    const frame = new AvlFrame();
    frame.type = FrameType.AVL;
    frame.packet = packet;
    frame.ackCount = packet.recordCount;
    frame.raw = raw;
    return frame;
  }
}
