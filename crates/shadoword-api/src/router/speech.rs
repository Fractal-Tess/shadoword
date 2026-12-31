use super::*;
use axum::extract::rejection::JsonRejection;
use axum::response::IntoResponse;
use serde::Deserialize;
use tokio::sync::Semaphore;

const MAX_AUDIO: usize = 32 * 1024 * 1024;
static CAPACITY: Semaphore = Semaphore::const_new(2);

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct Speech {
    input: String,
    model: Option<String>,
    voice: Option<String>,
    speed: Option<f32>,
    response_format: Option<String>,
}

impl Speech {
    fn validate(&self) -> ApiResult<()> {
        if self.input.trim().is_empty() || self.input.chars().count() > 2000 {
            return Err(ApiError::bad_request(
                "input must contain 1–2000 characters of speech",
            ));
        }
        if self.model.as_deref().is_some_and(|m| m != "kokoro")
            || self.response_format.as_deref().is_some_and(|f| f != "wav")
        {
            return Err(ApiError::bad_request(
                "expected model kokoro and response_format wav",
            ));
        }
        if !matches!(
            self.voice.as_deref(),
            None | Some("af_heart" | "af_bella" | "am_michael" | "bf_emma")
        ) {
            return Err(ApiError::bad_request("unsupported Kokoro voice"));
        }
        if !(0.5..=2.0).contains(&self.speed.unwrap_or(1.0)) {
            return Err(ApiError::bad_request("speed must be between 0.5 and 2"));
        }
        Ok(())
    }
}

pub(super) fn routes() -> Router<AppState> {
    Router::new()
        .route("/v1/audio/speech", post(synthesize))
        .layer(DefaultBodyLimit::max(16 * 1024))
}

async fn synthesize(body: Result<Json<Speech>, JsonRejection>) -> ApiResult<Response> {
    let Json(request) = body.map_err(|error| {
        if error.status() == StatusCode::PAYLOAD_TOO_LARGE {
            ApiError::payload_too_large("speech JSON exceeds 16 KiB")
        } else {
            ApiError::bad_request("expected application/json with input and optional model, voice, speed and response_format")
        }
    })?;
    request.validate()?;
    let channel = std::env::var("SHADOWORD_KOKORO_CHANNEL").unwrap_or_default();
    if !matches!(channel.as_str(), "cpu" | "gpu") {
        return Err(ApiError::unavailable("Kokoro is not configured"));
    }
    let _permit = CAPACITY.try_acquire().map_err(|_| ApiError::busy())?;
    let voice = request.voice.as_deref().unwrap_or("af_heart");
    // Keep speech local even on hosts with a proxy configured. Never forward client headers.
    let client = reqwest::Client::builder()
        .no_proxy()
        .redirect(reqwest::redirect::Policy::none())
        .connect_timeout(Duration::from_secs(3))
        .timeout(Duration::from_secs(120))
        .build()
        .map_err(|_| ApiError::unavailable("cannot initialize Kokoro client"))?;
    let mut response = client
        .post("http://127.0.0.1:8749/v1/audio/speech")
        .json(&serde_json::json!({
            "engine": "kokoro", "model": "82m-v1.0", "channel": channel,
            "voice": voice, "language": &voice[..1], "speed": request.speed.unwrap_or(1.0),
            "input": request.input, "response_format": "wav"
        }))
        .send()
        .await
        .map_err(backend_error)?;
    if !response.status().is_success() {
        return Err(ApiError::unavailable("Kokoro synthesis failed"));
    }
    let mut audio = Vec::new();
    while let Some(chunk) = response.chunk().await.map_err(backend_error)? {
        if chunk.len() > MAX_AUDIO - audio.len() {
            return Err(ApiError::unavailable("Kokoro audio exceeds 32 MiB"));
        }
        audio.extend_from_slice(&chunk);
    }
    let mut cursor = std::io::Cursor::new(audio.as_slice());
    let wav = hound::WavReader::new(&mut cursor)
        .map_err(|_| ApiError::unavailable("invalid Kokoro WAV"))?;
    let bytes = u64::from(wav.len()) * u64::from(wav.spec().bits_per_sample.div_ceil(8));
    if bytes == 0 || cursor.position() + bytes > audio.len() as u64 {
        return Err(ApiError::unavailable("empty or incomplete Kokoro WAV"));
    }
    Ok((
        [("content-type", "audio/wav"), ("cache-control", "no-store")],
        audio,
    )
        .into_response())
}

fn backend_error(error: reqwest::Error) -> ApiError {
    if error.is_timeout() {
        ApiError::speech_timeout()
    } else {
        ApiError::unavailable("local Kokoro engine unavailable")
    }
}
