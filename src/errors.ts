// Typed error hierarchy for the Teltonika codec (diagram 3).

export class TeltonikaError extends Error {
  code!: string;

  constructor(code: string, message: string) {
    super(message);
    throw new Error("Not implemented");
  }
}

export class CrcMismatchError extends TeltonikaError {
  expected!: number;
  actual!: number;

  constructor(expected: number, actual: number) {
    super("CRC_MISMATCH", "Not implemented");
    throw new Error("Not implemented");
  }
}

export class UnsupportedCodecError extends TeltonikaError {
  codecId!: number;

  constructor(codecId: number) {
    super("UNSUPPORTED_CODEC", "Not implemented");
    throw new Error("Not implemented");
  }
}

export class MalformedPacketError extends TeltonikaError {
  offset!: number;

  constructor(offset: number) {
    super("MALFORMED_PACKET", "Not implemented");
    throw new Error("Not implemented");
  }
}

export class RecordCountMismatchError extends TeltonikaError {
  head!: number;
  tail!: number;

  constructor(head: number, tail: number) {
    super("RECORD_COUNT_MISMATCH", "Not implemented");
    throw new Error("Not implemented");
  }
}
