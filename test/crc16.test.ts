import { describe, it, expect } from "vitest";
import { Crc16 } from "../src/crc16.js";

describe("Crc16.ibm", () => {
  it("matches the standard check value for \"123456789\"", () => {
    expect(Crc16.ibm(Buffer.from("123456789", "ascii"))).toBe(0xbb3d);
  });

  it("returns 0x0000 for empty input", () => {
    expect(Crc16.ibm(Buffer.alloc(0))).toBe(0x0000);
  });

  it("computes the CRC of the Teltonika Codec 8 wiki data field", () => {
    const dataField = Buffer.from(
      "08010000016B40D8EA30010000000000000000000000000000000105021503010101425E0F01F10000601A014E000000000000000001",
      "hex",
    );
    expect(Crc16.ibm(dataField)).toBe(0xc7cf);
  });
});