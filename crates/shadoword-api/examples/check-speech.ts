// Manual endpoint checks. Use an isolated daemon with Kokoro enabled.
const [base] = Bun.argv.slice(2);
const token = Bun.env.SHADOWORD_CLIENT_TOKEN;
if (!base || !token) throw new Error("Pass the daemon URL and set SHADOWORD_CLIENT_TOKEN");

async function request(body: object, status: number, authenticated = true) {
  const headers = new Headers({ "content-type": "application/json" });
  if (authenticated) headers.set("authorization", `Bearer ${token}`);
  const response = await fetch(new URL("/v1/audio/speech", base), {
    method: "POST", headers, body: JSON.stringify(body), redirect: "error",
  });
  if (response.status !== status) {
    throw new Error(`Expected ${status}, received ${response.status}`);
  }
  return response;
}

const input = "Your recording is ready.";
await request({ input }, 401, false);
for (const body of [
  {}, { input: " " }, { input: "x".repeat(2001) }, { input, speed: 0.4 },
  { input, speed: 2.1 }, { input, voice: "../file" }, { input, model: "other" },
  { input, response_format: "mp3" }, { input, engine: "other" },
]) await request(body, 400);
await request({ input: "x".repeat(16384) }, 413);
const audio = await request({ input }, 200);
const bytes = Buffer.from(await audio.arrayBuffer());
if (audio.headers.get("content-type") !== "audio/wav" || bytes.length <= 44 ||
    bytes.toString("ascii", 0, 4) !== "RIFF" || bytes.toString("ascii", 8, 12) !== "WAVE") {
  throw new Error("Expected playable WAV data");
}
console.log("Authentication, validation, size limit and WAV response passed");
