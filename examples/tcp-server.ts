import { createServer } from "node:net";
import {
  TeltonikaTransform,
  Encoder,
  FrameType,
  IoDictionary,
  type Frame,
  type ImeiFrame,
  type AvlFrame,
} from "../src/index.js";

const encoder = new Encoder();

const io = new IoDictionary();
io.register({ id: 66, name: "External Voltage", unit: "V", scale: 0.001, signed: false });

createServer((socket) => {
  const decoder = new TeltonikaTransform();
  socket.pipe(decoder);

  decoder.on("data", (frame: Frame) => {
    if (frame.type === FrameType.IMEI) {
      console.log(`IMEI ${(frame as ImeiFrame).imei}`);
      socket.write(encoder.buildImeiAck(true)); // accept the device
      return;
    }

    const { packet, ackCount } = frame as AvlFrame;
    for (const record of packet.records) {
      console.log(`${record.timestamp.toISOString()} — ${record.io.length} IO`);
      for (const el of record.io) {
        if (io.has(el.id) && !Buffer.isBuffer(el.value)) {
          const resolved = io.resolve(el);
          console.log(`  ${resolved.name}: ${resolved.value} ${resolved.unit}`);
        }
      }
    }
    socket.write(encoder.buildAvlAck(ackCount)); // ack record count
  });

  decoder.on("error", () => socket.destroy());
}).listen(5027, () => console.log("listening on :5027"));
