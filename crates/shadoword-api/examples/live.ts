// Run with Bun. Input is raw 16 kHz mono signed little-endian PCM.
const [url, path] = Bun.argv.slice(2);
const token = Bun.env.SHADOWORD_CLIENT_TOKEN;
if (!url || !path || !token) {
  throw new Error("Set SHADOWORD_CLIENT_TOKEN and pass a WebSocket URL and PCM file");
}
const pcm = new Uint8Array(await Bun.file(path).arrayBuffer());
if (!pcm.length || pcm.length % 2) throw new Error("Expected complete 16-bit samples");

const socket = new WebSocket(url, { headers: { Authorization: `Bearer ${token}` } });
let done = false;
socket.onopen = () => {
  socket.send(JSON.stringify({
    type: "Start", protocol_version: 4, audio_format: "pcm_s16le",
    sample_rate: 16000, channels: 1,
  }));
};
socket.onmessage = async ({ data }) => {
  const event = JSON.parse(data);
  if (event.type === "Started") {
    if (event.protocol_version !== 4) throw new Error("Expected protocol v4");
    // Send 100 ms at a time while the message handler keeps receiving updates.
    for (let offset = 0; offset < pcm.length; offset += 3200) {
      if (socket.readyState !== WebSocket.OPEN) return;
      const frame = pcm.subarray(offset, offset + 3200);
      socket.send(frame);
      await Bun.sleep(frame.length / 32);
    }
    if (socket.readyState === WebSocket.OPEN) socket.send("Finish");
  } else if (event.type === "Partial" || event.type === "Final") {
    console.error(event.type, event.segment_index, event.text);
  } else if (event.type === "Done") {
    done = true;
    console.log(event.text);
    socket.close();
  } else if (event.type === "Error") {
    console.error(event.code, event.message);
    socket.close();
  }
};
socket.onerror = () => console.error("WebSocket connection failed");
socket.onclose = () => {
  if (!done) {
    console.error("Stream closed before Done");
    process.exitCode = 1;
  }
};
