import { createServer } from "node:net";
import {
  TeltonikaTransform,
  Encoder,
  FrameType,
  type Frame,
  type ImeiFrame,
  type AvlFrame,
} from "../src/index.js";

const encoder = new Encoder();

createServer((socket) => {
  // One decoder per connection — each tracker has its own socket and state.
  const decoder = new TeltonikaTransform();
  socket.pipe(decoder);

  decoder.on("data", (frame: Frame) => {
    if (frame.type === FrameType.IMEI) {
      console.log("device connected:", (frame as ImeiFrame).imei);
      socket.write(encoder.buildImeiAck(true)); // accept the device
      return;
    }

    const { packet, ackCount } = frame as AvlFrame;
    for (const record of packet.records) {
      console.log(`${record.timestamp.toISOString()} — ${record.io.length} IO`);
    }
    socket.write(encoder.buildAvlAck(ackCount)); // acknowledge received records
  });

  decoder.on("error", () => socket.destroy());
}).listen(5027, () => console.log("listening on :5027"));
