// Incremental TCP stream decoder: buffers chunks and emits frames (diagram 1).
import { DecoderState } from "./decoder-state.js";
import type { Frame, ImeiFrame, AvlFrame } from "../frame/frame.js";
import type { CodecRegistry } from "../codec/codec-registry.js";

export class TeltonikaStreamDecoder {
  private buffer!: Buffer;
  private state!: DecoderState;
  private imei!: string;
  private registry!: CodecRegistry;

  constructor(registry?: CodecRegistry) {
    throw new Error("Not implemented");
  }

  push(chunk: Buffer): Frame[] {
    throw new Error("Not implemented");
  }

  reset(): void {
    throw new Error("Not implemented");
  }

  private tryReadImei(): ImeiFrame {
    throw new Error("Not implemented");
  }

  private tryReadAvl(): AvlFrame {
    throw new Error("Not implemented");
  }
}
