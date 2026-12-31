# Live transcription

Connect to `/v1/stream` with an admin or user token in the HTTP upgrade header
`Authorization: Bearer <token>`. Use `wss://` outside trusted loopback.
Each connection handles one recording. HTTP batch transcription and WebSocket
protocols 1–3 remain available. Opt in to v4 to receive revisions during speech.

From the repository root, set `SHADOWORD_CLIENT_TOKEN` in the client environment
and run the standalone Bun example against your daemon. Adjust the URL as needed.

```sh
ffmpeg -i bench_corpus/clip_30s.wav -ac 1 -ar 16000 -f s16le speech.pcm
bun crates/shadoword-api/examples/live.ts ws://127.0.0.1:47813/v1/stream speech.pcm
```

The client paces the file in real time, logs revisions to stderr and writes the
complete transcript once to stdout. For live capture, send frames as they arrive.

1. Send a text frame such as
   `{"type":"Start","protocol_version":4,"audio_format":"pcm_s16le","sample_rate":16000,"channels":1}`.
   Wait for `Started` with version 4, a flow ID and the server's segment credit.
2. Send binary mono PCM at 8,000–384,000 Hz, little-endian signed 16-bit or
   normalized `pcm_f32le`, with complete samples and no container header.
   Each message must fit both 250 ms and 65,536 bytes. Read events concurrently.
   The server detects pauses and manages credit. Do not send `CommitSegment`.
3. Send `{"type":"Finish"}` once after the last frame. Keep reading until
   `Done` or `Error`. Closing early cancels outstanding jobs. Reconnecting
   starts a new recording with no retained transcript.

## Receiving events

- `Partial` replaces the tentative text for a zero-based `segment_index`.
  The server decodes the active speech prefix after about a second of audio,
  spacing revisions farther apart for long utterances. Only one preview runs
  at a time. Short speech, fast uploads or a busy worker can skip previews.
- `Accepted` reports a committed audio segment entering inference, including
  its index, duration, sample rate, outstanding count and remaining credit.
- `Final` replaces the preview and commits text in index order, even when
  the text is empty. Both transcript events carry `text`, `engine` and
  `elapsed_ms`. In v3, `Partial` itself commits text and there is no `Final`.
- `Done` contains the authoritative `segments` array and `text` joined with
  newlines between nonempty segments. Do not append it to earlier events.
- `Error` carries a terminal `code` and `message`. A disconnect without
  `Done` also means the recording did not complete.

The existing limits apply, including 256 segments, 4 MiB of committed transcript,
the configured audio and queue limits, and a 30-second idle timeout when no
inference is pending. Speculative decodes do not create request recordings.
