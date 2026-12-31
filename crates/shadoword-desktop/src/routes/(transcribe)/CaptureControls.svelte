<script lang="ts">
	import { LockKeyhole, Mic2, Square } from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button';
	import { getTranscribeContext, modeLabel } from './state.svelte';

	const context = getTranscribeContext();
	let title = $derived(
		context.app.recording ? `${modeLabel(context.mode)} ${context.transcriptionMode}` : 'Capture'
	);

	const setRecording = async () => {
		context.setCopied(false);
		if (context.app.recording) await context.app.stopRecording();
		else await context.app.startRecording();
	};
</script>

<div class="grid content-start gap-3 px-6 pt-5 pb-6 [@media(max-height:720px)]:pb-4">
	<h2 id="capture-title" class="flex min-h-8 min-w-0 items-center text-lg">{title}</h2>
	<Button
		variant="record"
		size="capture"
		onclick={setRecording}
		aria-label={context.app.recording ? 'Stop recording' : 'Start recording'}
		aria-pressed={context.app.recording}
		disabled={!context.app.recording && (context.captureBlocked || context.app.processing)}
	>
		{#if context.app.recording}
			<Square fill="currentColor" strokeWidth={0} aria-hidden="true" />
		{:else}
			<Mic2 strokeWidth={1.5} aria-hidden="true" />
		{/if}
	</Button>
	<div class="mt-1 flex items-start justify-between gap-3">
		<div class="grid min-w-0 gap-0.5">
			<strong class="font-display text-lg leading-tight font-semibold text-ink">
				{context.app.recording
					? 'Stop to finish'
					: context.app.processing
						? 'Transcribing'
						: context.captureBlocked
							? 'Unavailable'
							: 'Start recording'}
			</strong>
			{#if context.app.recording}
				<span class="text-sm text-muted">
					<span class="whitespace-nowrap tabular-nums"
						>{context.app.recordingSampleRate} Hz mono,</span
					>
					<span class="whitespace-nowrap tabular-nums">{context.app.segmentCount} segments</span>
				</span>
			{:else}
				<span class="text-sm text-muted">
					{context.transcriptionMode === 'streaming'
						? 'Pause-separated streaming'
						: 'Batch capture'}, native microphone
				</span>
			{/if}
		</div>
		{#if context.app.recording}
			<Button variant="outline" size="sm" onclick={() => context.app.cancelRecording()}
				>Cancel</Button
			>
		{/if}
		<span class="sr-only" aria-live="polite">{context.surfaceTitle}</span>
	</div>

	{#if context.mode === 'local'}
		<p class="flex items-center gap-2 text-sm text-ink">
			<LockKeyhole class="shrink-0 text-muted" size={16} strokeWidth={1.75} aria-hidden="true" />
			Audio stays on this machine.
		</p>
	{/if}
</div>
