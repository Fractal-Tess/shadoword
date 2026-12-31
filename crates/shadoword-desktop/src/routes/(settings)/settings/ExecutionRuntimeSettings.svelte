<script lang="ts">
	import { Check, Minus } from '@lucide/svelte';
	import ExecutionPool from './execution-pool/ExecutionPool.svelte';
	import SettingsPanel from '../SettingsPanel.svelte';
	import SettingsRow from '../SettingsRow.svelte';
	import { formatBytes } from '$lib/display';
	import { getSettingsContext } from '../_state/context.svelte';

	const settings = getSettingsContext();
	let runtime = $derived(settings.activeRuntime);
	let status = $derived(settings.app.overview?.status ?? null);
	let devices = $derived(status?.available_gpu_devices ?? []);
	let compiledBackends = $derived(status?.compiled_whisper_backends ?? ['cpu']);
	const allBackends = ['cpu', 'cuda', 'vulkan'] as const;
	const support = $derived(
		allBackends.map((backend) => ({ backend, built: compiledBackends.includes(backend) }))
	);
</script>

<SettingsPanel class="mb-8">
	<SettingsRow>
		<div>
			<span class="row-title">Build support</span>
			<p class="row-note">Backends compiled into this Shadoword runtime.</p>
		</div>
		<ul
			class="flex flex-wrap justify-end gap-x-6 gap-y-1 text-sm max-[800px]:justify-start"
			aria-label="Compiled Whisper backends"
		>
			{#each support as { backend, built } (backend)}
				<li class={['inline-flex items-center gap-1.5', built ? 'text-ink' : 'text-muted']}>
					{#if built}<Check size={14} aria-hidden="true" />{:else}<Minus
							size={14}
							aria-hidden="true"
						/>{/if}
					{backend.toUpperCase()}
					{built ? 'built' : 'not built'}
				</li>
			{/each}
		</ul>
	</SettingsRow>
	<SettingsRow>
		<div>
			<span class="row-title">Detected hardware</span>
			<p class="row-note">Devices currently available to the selected runtime.</p>
		</div>
		<div
			class="grid justify-items-end gap-1 text-right text-sm text-ink max-[800px]:justify-items-start max-[800px]:text-left"
		>
			{#if devices.length > 0}
				{#each devices as device (device.id)}
					<span class="flex flex-wrap justify-end gap-x-4 max-[800px]:justify-start">
						<span class="text-muted">GPU {device.id}</span>
						<span>{device.name}</span>
						<span class="tabular-nums">{formatBytes(device.free_vram)} free</span>
					</span>
				{/each}
			{:else}
				<span>CPU execution available</span>
				<span class="text-muted">No compatible GPU detected</span>
			{/if}
		</div>
	</SettingsRow>
	<SettingsRow class="grid-cols-1">
		<div>
			<span class="row-title">Active model path</span>
			<p class="row-note">The model file used by this execution target.</p>
		</div>
		<code
			class="block min-w-0 rounded-md bg-paper-3 px-3 py-2 text-sm leading-relaxed wrap-anywhere text-ink"
		>
			{runtime?.model_path || 'No model selected'}
		</code>
	</SettingsRow>
</SettingsPanel>

{#if runtime}
	{#key `${settings.mode}-${runtime.generation ?? runtime.model_path}`}
		<ExecutionPool app={settings.app} {runtime} gpuDevices={devices} />
	{/key}
{/if}
