// Run with bun fixtures/capture-session.ts. No microphone or native host required.
import assert from 'node:assert/strict';
import { commands, events, type DesktopEvent } from '../src/lib/bindings';
import { CaptureOperations } from '../src/lib/state/capture-operations';
import type { DesktopStateContext } from '../src/lib/state/contracts';
import { demoTranscription } from '../src/lib/state/demo-operations';
import { demoSettings } from '../src/lib/state/demo-fixtures';
import type { DownloadOperations } from '../src/lib/state/download-operations';
import { LifecycleOperations } from '../src/lib/state/lifecycle-operations';

const app = {
	settings: { mode: 'open_router', transcription_mode: 'streaming' },
	history: [],
	clearError: () => undefined,
	refreshOverview: async () => undefined,
	setHistory(history: DesktopStateContext['history']) {
		Object.assign(this, { history });
	}
} as unknown as DesktopStateContext;
const capture = new CaptureOperations(app);
const result = demoTranscription('streaming');
const stop = Promise.withResolvers<typeof result>();
commands.stopAndTranscribe = () => stop.promise;
capture.beginRecording(48000);
const initialMode = app.recordingTranscriptionMode;
capture.acceptTranscriptSegment(0, result);
const pending = capture.stop();
capture.completeTranscription(result, 1);
capture.beginRecording(48000);
capture.acceptPreview('New speech');
stop.resolve(result);
await pending;
assert.deepEqual(
	[initialMode, app.captureState, app.transcript, app.history.length],
	['streaming', 'recording', 'New speech', 1]
);
const cancel = Promise.withResolvers<null>();
commands.cancelRecording = () => cancel.promise;
const cancelling = capture.cancel();
capture.cancelActiveSession();
assert.equal(app.transcript, '');
capture.beginRecording(48000);
capture.acceptPreview('Still recording');
cancel.resolve(null);
await cancelling;
assert.equal(app.transcript, 'Still recording');
assert.equal(app.captureState, 'recording');
capture.cancelActiveSession();
const start = Promise.withResolvers<{ recording: boolean; sample_rate: number }>();
commands.startRecording = () => start.promise;
const starting = capture.start();
capture.beginRecording(48000);
capture.cancelActiveSession();
start.resolve({ recording: true, sample_rate: 48000 });
await starting;
assert.equal(app.captureState, 'idle');

let emit: (payload: DesktopEvent) => void;
events.shadowordDesktopEvent.listen = async (listener) => {
	emit = (payload) => listener({ event: 'shadoword://desktop-event', id: 1, payload });
	return () => undefined;
};
commands.loadDesktopState = async () => {
	emit({ type: 'transcript_preview', text: 'Before bootstrap' });
	return {
		settings: demoSettings,
		input_devices: [],
		input_devices_error: null,
		hotkey_error: null,
		local_overview: null,
		local_startup_error: null,
		recording: {
			phase: 'recording',
			transcription_mode: 'streaming',
			service_mode: 'remote',
			sample_rate: 16000,
			segment_count: 0
		}
	};
};
commands.loadHistory = async () => {
	emit({ type: 'transcript_preview', text: 'During history load' });
	return [];
};
await new LifecycleOperations(app, capture, {} as DownloadOperations).initialize();
assert.equal(app.captureState, 'recording');
assert.equal(app.transcript, 'During history load');
