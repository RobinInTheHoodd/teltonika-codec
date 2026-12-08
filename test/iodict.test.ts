// Tests for the IoDictionary convenience layer: sign, scale, unit and error paths.
import { describe, it, expect } from "vitest";
import { IoDictionary } from "../src/io-dictionary/io-dictionary.js";
import { IoElement } from "../src/model/io-element.js";

function dict(): IoDictionary {
  const d = new IoDictionary();
  d.register({ id: 66, name: "External Voltage", unit: "V", scale: 0.001, signed: false });
  d.register({ id: 72, name: "Dallas Temperature", unit: "C", scale: 0.1, signed: true });
  d.register({ id: 11, name: "ICCID", unit: "", scale: 1, signed: false });
  return d;
}

describe("IoDictionary", () => {
  it("registers and reports known ids", () => {
    const d = dict();
    expect(d.has(66)).toBe(true);
    expect(d.has(999)).toBe(false);
  });

  it("scales an unsigned value and attaches name/unit", () => {
    const resolved = dict().resolve(new IoElement(66, 24079, 2)); // 0x5E0F mV
    expect(resolved.name).toBe("External Voltage");
    expect(resolved.unit).toBe("V");
    expect(resolved.value).toBeCloseTo(24.079, 5);
  });

  it("reinterprets a signed value as two's complement", () => {
    const resolved = dict().resolve(new IoElement(72, 0xffff, 2)); // -1 raw
    expect(resolved.value).toBeCloseTo(-0.1, 5);
  });

  it("leaves a positive signed value positive", () => {
    const resolved = dict().resolve(new IoElement(72, 250, 2)); // 25.0 C
    expect(resolved.value).toBeCloseTo(25, 5);
  });

  it("resolves a bigint value", () => {
    const resolved = dict().resolve(new IoElement(11, 8961234567890n, 8));
    expect(resolved.value).toBe(8961234567890);
  });

  it("throws on an unknown id", () => {
    expect(() => dict().lookup(404)).toThrow(/unknown io id/i);
    expect(() => dict().resolve(new IoElement(404, 1, 1))).toThrow(/unknown io id/i);
  });

  it("throws on a variable-length (Buffer) value", () => {
    const d = dict();
    d.register({ id: 241, name: "Raw", unit: "", scale: 1, signed: false });
    expect(() => d.resolve(new IoElement(241, Buffer.from([1, 2, 3]), 3))).toThrow(
      /variable-length/i,
    );
  });
});
