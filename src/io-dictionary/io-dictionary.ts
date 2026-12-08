// IO id dictionary: definitions and resolution to human-readable values (diagram 3).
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
  private entries!: Map<number, IoDefinition>;

  constructor() {
    throw new Error("Not implemented");
  }

  register(def: IoDefinition): void {
    throw new Error("Not implemented");
  }

  lookup(id: number): IoDefinition {
    throw new Error("Not implemented");
  }

  resolve(el: IoElement): ResolvedIo {
    throw new Error("Not implemented");
  }
}
