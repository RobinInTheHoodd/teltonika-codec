// Single IO element and its value type (diagram 3).

export type IoValue = number | bigint | Buffer;

export class IoElement {
  id!: number;
  value!: IoValue;
  byteLength!: number;
}
