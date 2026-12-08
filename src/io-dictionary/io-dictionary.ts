import type { IoElement } from "../model/io-element.js";

export interface IoDefinition {
  id: number;
  name: string;
  unit: string;
  scale: number;
  signed: boolean;
}

export interface ResolvedIo {
  name: string;
  value: number;
  unit: string;
}

export class IoDictionary {
  private readonly entries = new Map<number, IoDefinition>();

  register(def: IoDefinition): void {
    this.entries.set(def.id, def);
  }

  has(id: number): boolean {
    return this.entries.has(id);
  }

  lookup(id: number): IoDefinition {
    const def = this.entries.get(id);
    if (def === undefined) throw new Error(`Unknown IO id: ${id}`);
    return def;
  }

  resolve(el: IoElement): ResolvedIo {
    const def = this.lookup(el.id);

    if (Buffer.isBuffer(el.value)) {
      throw new Error(`Cannot resolve a variable-length IO value (id ${el.id})`);
    }

    let raw = Number(el.value);
    if (def.signed) {
      const range = 2 ** (el.byteLength * 8);
      if (raw >= range / 2) raw -= range;
    }

    return { name: def.name, value: raw * def.scale, unit: def.unit };
  }
}
