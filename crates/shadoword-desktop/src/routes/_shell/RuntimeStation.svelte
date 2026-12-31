<script lang="ts">
	import { RivetedPlate } from '$lib/components/ui/riveted-plate';
	import { StatusIndicator } from '$lib/components/ui/status-indicator';
	import { useDesktopShell } from '$lib/shell/desktop-shell-context';
	import { formatDuration } from '$lib/display';
	import type { RuntimeState } from '$lib/types';
	import { cn } from '$lib/utils';

	const shell = useDesktopShell();
	const app = shell.app;
	let mode = $derived(shell.mode);
	let poolStatus = $derived(app.overview?.status.inference_pool ?? null);
	let modelName = $derived.by(() => {
		if (mode === 'open_router') return app.settings?.openrouter_model ?? 'No model';
		const path = app.overview?.runtime.model_path;
		return app.overview?.models.find((model) => path?.endsWith(model.filename))?.name ?? 'No model';
	});
	let providerLabel = $derived(
		mode === 'local' ? 'Local' : mode === 'open_router' ? 'OpenRouter' : 'Shadoword API'
	);
	let lastResult = $derived(app.lastResult);
	let runtimeState = $derived<RuntimeState>(
		app.activity === 'busy'
			? 'loading'
			: mode === 'open_router'
				? app.openRouterReady
					? 'ready'
					: 'offline'
				: (poolStatus?.unhealthy_units ?? 0) > 0
					? 'warning'
					: app.overview
						? 'ready'
						: 'offline'
	);
	let runtimeLabel = $derived(
		app.recording
			? app.recordingTranscriptionMode === 'streaming'
				? 'Streaming'
				: 'Recording'
			: app.processing
				? 'Finalizing'
				: app.activity === 'busy'
					? 'Updating'
					: runtimeState === 'ready'
						? 'Ready'
						: runtimeState === 'warning'
							? 'Degraded'
							: 'Offline'
	);
</script>

<RivetedPlate
	class={cn(
		'mt-auto shrink-0 p-3 max-[999px]:px-0 max-[999px]:py-2',
		app.recording && 'border-accent'
	)}
>
	<div
		class="flex items-baseline justify-between gap-2 max-[999px]:justify-center [&_.status]:max-[999px]:gap-1.5"
	>
		<StatusIndicator state={runtimeState} label={runtimeLabel} compact active={app.recording} />
		<span class="truncate text-xs text-muted max-[999px]:hidden">{providerLabel}</span>
	</div>
	<div class="max-[999px]:hidden">
		<strong
			class="mt-1.5 block max-w-full font-display text-base leading-tight font-semibold [overflow-wrap:anywhere] text-ink"
		>
			{modelName}
		</strong>
		<dl class="mt-2.5 grid grid-cols-2 border-t border-rule pt-2 text-xs" aria-live="polite">
			<div class="grid min-w-0 pr-2">
				<dt class="text-muted">Inference</dt>
				<dd class="m-0 truncate text-ink tabular-nums">
					{lastResult ? `${lastResult.elapsed_ms} ms` : '—'}
				</dd>
			</div>
			<div class="grid min-w-0 border-l border-rule pl-3">
				<dt class="text-muted">Clip</dt>
				<dd class="m-0 truncate text-ink tabular-nums">
					{lastResult ? formatDuration(lastResult.audio_duration_ms) : '—'}
				</dd>
			</div>
		</dl>
	</div>
</RivetedPlate>
