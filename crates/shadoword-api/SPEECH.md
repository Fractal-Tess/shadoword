# Shadoword speech API

Run the examples from the repository root. Start a configured daemon with a
Whisper model, for example `shadoword-api --model /path/to/ggml-tiny.en.bin`.
See [installation and named tokens](../../INSTALL.md) for first startup and
model downloads. Use a user token for normal requests. Admin tokens also work.
Keep the token in a secret manager and export it as `SHADOWORD_CLIENT_TOKEN`
in the client shell only. Use TLS outside a trusted local connection.

```bash
base=http://127.0.0.1:47813
speech_request() {
  printf 'Authorization: Bearer %s\n' "${SHADOWORD_CLIENT_TOKEN:?missing token}" |
    curl --fail-with-body --silent --show-error -H @- "$@"
}
speech_request -H 'Content-Type: audio/wav' --data-binary @bench_corpus/clip_10s.wav \
  "$base/v1/transcribe-wav"
```

Batch requests accept raw WAV up to 64 MiB and return JSON with `text`,
`elapsed_ms` and `engine`. For [live transcription](STREAMING.md), send
mono PCM over an authenticated WebSocket. The example uses a temporary file.

```bash
pcm=$(mktemp)
ffmpeg -loglevel error -y -i bench_corpus/clip_30s.wav -ac 1 -ar 16000 -f s16le "$pcm"
bun crates/shadoword-api/examples/live.ts "${base/#http/ws}/v1/stream" "$pcm"
rm -- "$pcm"
```

Replace the current preview on each v4 `Partial`. Commit a segment once on
`Final`. Use `Done.text` as the complete transcript. A busy engine or short
utterance may yield only finals. Reconnect after a disconnect and start a
fresh recording. Versions 1–3 remain available.

## Enable Kokoro

Shadoword uses [Chorus](https://github.com/Fractal-Tess/chorus) on the same
host. Install its Python and audio prerequisites, then run in its checkout:

```bash
uv sync --locked --python 3.12
uv run serve-api --engines kokoro --download-missing --devices cpu --host 127.0.0.1 --port 8749
```

Check `curl -fsS http://127.0.0.1:8749/v1/models` for `kokoro`, model
`82m-v1.0` and an available CPU channel. Start Shadoword with
`SHADOWORD_KOKORO_CHANNEL=cpu shadoword-api` or set
`services.shadoword-api.environment.SHADOWORD_KOKORO_CHANNEL = "cpu";`
on NixOS. Use `gpu` only with a configured Chorus GPU channel. Unset means
disabled. Shadoword sends text directly to loopback without forwarding
authorization headers. Restrict Chorus to local access.

```bash
speech_request -H 'Content-Type: application/json' \
  -d '{"model":"kokoro","input":"Your recording is ready.","voice":"af_heart","speed":1,"response_format":"wav"}' \
  "$base/v1/audio/speech" --output speech.wav &&
  ffplay -nodisp -autoexit speech.wav
```

Only `input` is required. Supply 1–2000 characters with some non-whitespace,
within 16 KiB of JSON. The example shows the defaults. Other voices are
`af_bella`, `am_michael` and `bf_emma`. Speed ranges from 0.5 to 2.
Success returns playable `audio/wav` up to 32 MiB. Speech synthesis does
not use the Whisper queue or its request recorder.

Check JSON on 400 and body size on 413. A 401 means the bearer token is
missing or invalid. On 429, retry after the indicated delay (two concurrent
syntheses per daemon). On 503, check the channel, model and Chorus service.
On 504, shorten the input or check engine load (120-second timeout).
