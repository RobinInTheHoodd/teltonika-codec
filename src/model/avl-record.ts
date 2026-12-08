import type { Priority } from "./priority.js";
import type { GpsElement } from "./gps-element.js";
import type { IoElement } from "./io-element.js";

export class AvlRecord {
  constructor(
    readonly timestamp: Date,
    readonly priority: Priority,
    readonly gps: GpsElement,
    readonly eventId: number,
    readonly totalIoCount: number,
    readonly io: IoElement[],
    readonly generationType?: number | undefined,
  ) {}

  getIo(_id: number): IoElement {
    throw new Error("Not implemented"); // convenience lookup, implemented later
  }
}
