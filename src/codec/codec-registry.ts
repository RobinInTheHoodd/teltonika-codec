// Registry mapping codec ids to Codec implementations (diagrams 1/2).
import type { Codec, CodecId } from "./codec.js";

export class CodecRegistry {
  private codecs!: Map<CodecId, Codec>;

  constructor() {
    throw new Error("Not implemented");
  }

  register(codec: Codec): void {
    throw new Error("Not implemented");
  }

  get(id: CodecId): Codec {
    throw new Error("Not implemented");
  }

  has(id: number): boolean {
    throw new Error("Not implemented");
  }

  static withDefaults(): CodecRegistry {
    throw new Error("Not implemented");
  }
}
