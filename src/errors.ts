// Typed error hierarchy for the Teltonika codec (diagram 3).

export class TeltonikaError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = new.target.name;
    this.code = code;
  }
}

export class CrcMismatchError extends TeltonikaError {
  readonly expected: number;
  readonly actual: number;

  constructor(expected: number, actual: number) {
    super(
      "CRC_MISMATCH",
      `CRC mismatch: expected 0x${expected.toString(16)}, got 0x${actual.toString(16)}`,
    );
    this.expected = expected;
    this.actual = actual;
  }
}

export class UnsupportedCodecError extends TeltonikaError {
  readonly codecId: number;

  constructor(codecId: number) {
    super("UNSUPPORTED_CODEC", `Unsupported codec id: 0x${codecId.toString(16)}`);
    this.codecId = codecId;
  }
}

export class MalformedPacketError extends TeltonikaError {
  readonly offset: number;

  constructor(offset: number) {
    super("MALFORMED_PACKET", `Malformed packet at offset ${offset}`);
    this.offset = offset;
  }
}

export class RecordCountMismatchError extends TeltonikaError {
  readonly head: number;
  readonly tail: number;

  constructor(head: number, tail: number) {
    super(
      "RECORD_COUNT_MISMATCH",
      `Record count mismatch: header ${head}, trailer ${tail}`,
    );
    this.head = head;
    this.tail = tail;
  }
}
