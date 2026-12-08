// Node stream Transform wrapping the incremental decoder (diagram 1).
import { Transform } from "node:stream";
import type { TeltonikaStreamDecoder } from "./stream-decoder.js";

export class TeltonikaTransform extends Transform {
  private decoder!: TeltonikaStreamDecoder;

  override _transform(chunk: Buffer, enc: string, cb: Function): void {
    throw new Error("Not implemented");
  }
}
