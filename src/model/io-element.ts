// Single IO element and its value type (diagram 3).

export type IoValue = number | bigint | Buffer;

export class IoElement {
  constructor(
    readonly id: number,
    readonly value: IoValue,
    readonly byteLength: number,
  ) {}
}
