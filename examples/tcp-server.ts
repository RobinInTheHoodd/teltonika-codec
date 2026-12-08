// Minimal Teltonika TCP server: accepts a device, acknowledges the IMEI, then
// decodes AVL packets and replies with the record count. Run with a TS runner
// (e.g. `npx tsx examples/tcp-server.ts`) or after building the library.
import { createServer, type Socket } from "node:net";
import {
  TeltonikaTransform,
  Encoder,
  FrameType,
  IoDictionary,
  type ImeiFrame,
  type AvlFrame,
  type Frame,
} from "../src/index.js";

const PORT = 5027;
const encoder = new Encoder();

// Optional: resolve a few IO ids to human-readable values (name, scale, unit).
const io = new IoDictionary();
io.register({ id: 66, name: "External Voltage", unit: "V", scale: 0.001, signed: false });
io.register({ id: 21, name: "GSM Signal", unit: "", scale: 1, signed: false });
io.register({ id: 240, name: "Movement", unit: "", scale: 1, signed: false });

function handleFrame(socket: Socket, frame: Frame): void {
  if (frame.type === FrameType.IMEI) {
    const { imei } = frame as ImeiFrame;
    console.log(`[+] IMEI connected: ${imei}`);
    // Accept every device in this demo; return false to reply 0x00 and reject.
    socket.write(encoder.buildImeiAck(true));
    return;
  }

  const { packet, ackCount } = frame as AvlFrame;
  console.log(`[+] AVL packet: codec=0x${packet.codecId.toString(16)}, ${ackCount} record(s)`);

  for (const record of packet.records) {
    console.log(`    @ ${record.timestamp.toISOString()}  priority=${record.priority}`);
    console.log(
      `      gps: lat=${record.gps.latitude} lon=${record.gps.longitude} speed=${record.gps.speed}km/h`,
    );
    for (const el of record.io) {
      if (io.has(el.id) && !Buffer.isBuffer(el.value)) {
        const resolved = io.resolve(el);
        console.log(`      io ${el.id}: ${resolved.value} ${resolved.unit} (${resolved.name})`);
      } else {
        const raw = Buffer.isBuffer(el.value) ? el.value.toString("hex") : String(el.value);
        console.log(`      io ${el.id}: ${raw}`);
      }
    }
  }

  // Acknowledge with the number of records received (4-byte big-endian).
  socket.write(encoder.buildAvlAck(ackCount));
}

const server = createServer((socket) => {
  const decoder = new TeltonikaTransform();
  socket.pipe(decoder);

  decoder.on("data", (frame: Frame) => {
    handleFrame(socket, frame);
  });
  decoder.on("error", (err: Error) => {
    console.error(`[!] decode error: ${err.message}`);
    socket.destroy();
  });
  socket.on("error", (err) => {
    console.error(`[!] socket error: ${err.message}`);
  });
  socket.on("close", () => {
    console.log("[-] connection closed");
  });
});

server.listen(PORT, () => {
  console.log(`Teltonika TCP server listening on :${PORT}`);
});
