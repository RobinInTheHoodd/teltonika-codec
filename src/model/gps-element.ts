export class GpsElement {
  constructor(
    readonly longitude: number,
    readonly latitude: number,
    readonly altitude: number,
    readonly angle: number,
    readonly satellites: number,
    readonly speed: number,
  ) {}

  isValid(): boolean {
    throw new Error("Not implemented");
  }
}
