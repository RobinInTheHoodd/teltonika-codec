// A single AVL record (diagram 3).
import type { Priority } from "./priority.js";
import type { GpsElement } from "./gps-element.js";
import type { IoElement } from "./io-element.js";

export class AvlRecord {
  timestamp!: Date;
  priority!: Priority;
  gps!: GpsElement;
  eventId!: number;
  totalIoCount!: number;
  io!: IoElement[];

  getIo(id: number): IoElement {
    throw new Error("Not implemented");
  }
}
