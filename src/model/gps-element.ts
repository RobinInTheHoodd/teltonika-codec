// GPS fix carried by an AVL record (diagram 3).

export class GpsElement {
  longitude!: number;
  latitude!: number;
  altitude!: number;
  angle!: number;
  satellites!: number;
  speed!: number;

  isValid(): boolean {
    throw new Error("Not implemented");
  }
}
