<script lang="ts">
	import { StatusIndicator } from '$lib/components/ui/status-indicator';
	import { Switch } from '$lib/components/ui/switch';
	import { formatBytes } from '$lib/display';
	import { getModelsContext } from './state.svelte';

	const context = getModelsContext();
	let selectedModel = $derived(
		context.models.find((model) => model.id === context.selectedId) ?? null
	);
	let installedBytes = $derived(
		context.app.overview?.model_storage?.total_bytes ??
			context.models
				.filter((model) => model.installed)
				.reduce((total, model) => total + model.size_bytes, 0)
	);
	let installedCount = $derived(
		context.app.overview?.model_storage?.installed_model_count ??
			context.models.filter((model) => model.installed).length
	);
	let usedDeviceMemory = $derived(
		context.gpuDevices.reduce(
			(total, device) => total + Math.max(0, device.total_vram - device.free_vram),
			0
		)
	);
	let modelPath = $derived(context.runtime?.model_path || 'No model selected');
	let storagePath = $derived.by(() => {
		if (context.app.overview?.model_storage?.directory) {
			return context.app.overview.model_storage.directory;
		}
		if (!context.runtime?.model_path) return 'No model directory available';
		const pieces = context.runtime.model_path.split('/');
		pieces.pop();
		return pieces.join('/') || '/';
	});
</script>

<section class="rounded-card border border-rule notebook-grid" aria-labelledby="runtime-title">
	<div class="grid gap-3 px-5 pt-5 pb-4">
		<div>
			<h2 id="runtime-title" class="text-lg">
				{context.mode === 'remote' ? 'Shadoword API model library' : 'Local model library'}
			</h2>
			<p class="mt-1 text-sm text-muted">
				Verified Whisper files available to this execution target.
			</p>
		</div>
		<StatusIndicator
			state={context.app.activity === 'busy'
				? 'loading'
				: context.app.overview?.status.model_loaded
					? 'ready'
					: 'warning'}
			label={context.app.activity === 'busy'
				? 'Updating'
				: context.app.overview?.status.model_loaded
					? 'Model ready'
					: 'Model unloaded'}
		/>
	</div>

	<dl
		class="border-t border-rule px-5 py-1 min-[700px]:max-[1199px]:grid min-[700px]:max-[1199px]:grid-cols-3 min-[700px]:max-[1199px]:gap-x-6 min-[1200px]:divide-y min-[1200px]:divide-rule"
	>
		<div class="py-3">
			<dt class="text-xs text-muted">Selected model</dt>
			<dd class="mt-0.5 row-title">{selectedModel?.name ?? 'Custom model'}</dd>
		</div>
		<div class="py-3">
			<dt class="text-xs text-muted">Catalog footprint</dt>
			<dd
				class="mt-0.5 flex flex-wrap justify-between gap-x-4 row-title max-[1199px]:justify-start"
			>
				<span class="tabular-nums">{formatBytes(installedBytes)}</span>
				<span class="font-normal">{installedCount} installed</span>
			</dd>
		</div>
		<div class="py-3">
			<dt class="text-xs text-muted">Device memory in use</dt>
			<dd class="mt-0.5 row-title">
				{#if context.gpuDevices.length > 0}
					<span class="tabular-nums">{formatBytes(usedDeviceMemory)}</span>
				{:else}
					CPU runtime
				{/if}
			</dd>
		</div>
	</dl>

	<dl
		class="grid gap-3 border-t border-rule px-5 py-4 min-[700px]:max-[1199px]:grid-cols-2 min-[700px]:max-[1199px]:gap-x-6"
	>
		<div class="min-w-0">
			<dt class="text-xs text-muted">Model storage</dt>
			<dd class="mt-0.5 font-mono text-xs leading-relaxed wrap-anywhere text-ink">{storagePath}</dd>
		</div>
		<div class="min-w-0">
			<dt class="text-xs text-muted">Active model file</dt>
			<dd class="mt-0.5 font-mono text-xs leading-relaxed wrap-anywhere text-ink">{modelPath}</dd>
		</div>
	</dl>

	<div class="flex items-start justify-between gap-4 border-t border-rule px-5 py-4">
		<div>
			<strong class="block row-title">Preload selected model</strong>
			<span class="mt-1 block hint">
				Keep weights ready after startup instead of loading on first capture.
			</span>
		</div>
		<Switch
			checked={context.preload}
			disabled={context.controlsLocked}
			onclick={() => context.updateRuntime({ preload_on_startup: !context.preload })}
			aria-label="Preload selected model"
		/>
	</div>
</section>
