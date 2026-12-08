import { UnsupportedCodecError } from "../errors.js";
import type { Codec } from "./codec.js";
import { Codec8 } from "./codec8.js";
import { Codec8E } from "./codec8e.js";
import { Codec16 } from "./codec16.js";

export class CodecRegistry {
  private codecs: Map<number, Codec>;

  constructor() {
    this.codecs = new Map();
  }

  register(codec: Codec): void {
    this.codecs.set(codec.id, codec);
  }

  get(id: number): Codec {
    const codec = this.codecs.get(id);
    if (codec === undefined) throw new UnsupportedCodecError(id);
    return codec;
  }

  has(id: number): boolean {
    return this.codecs.has(id);
  }

  static withDefaults(): CodecRegistry {
    const reg = new CodecRegistry();
    reg.register(new Codec8());
    reg.register(new Codec8E());
    reg.register(new Codec16());
    return reg;
  }
}
