import { Transform, type TransformCallback } from "node:stream";
import { TeltonikaStreamDecoder } from "./stream-decoder.js";
import type { CodecRegistry } from "../codec/codec-registry.js";
import type { Frame } from "../frame/frame.js";

export class TeltonikaTransform extends Transform {
  private readonly decoder!: TeltonikaStreamDecoder;

  constructor(registry?: CodecRegistry) {
    super({ readableObjectMode: true });
    this.decoder = new TeltonikaStreamDecoder(registry);
  }

  override _transform(chunk: Buffer, _encoding: BufferEncoding, callback: TransformCallback): void {
    try {
      const frames: Frame[] = this.decoder.push(chunk);
      for (const f of frames) {
        this.push(f);
      }
      callback();
    } catch (err) {
      callback(err as Error);
    }
  }
}
