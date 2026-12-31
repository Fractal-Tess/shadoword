<script lang="ts">
	import { ArrowDown, ArrowUp, Trash2 } from '@lucide/svelte';
	import type { ExecutionUnitConfig } from '$lib/bindings';
	import { Select } from '$lib/components/ui/select';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Switch } from '$lib/components/ui/switch';
	import { formatBytes } from '$lib/display';
	import { DEFAULT_GPU_HOST_THREADS } from '$lib/inference-pool';
	import { cn } from '$lib/utils';
	import { getPoolDraftContext } from './context.svelte';

	let { unit, index }: { unit: ExecutionUnitConfig; index: number } = $props();
	const state = getPoolDraftContext();
	const controlClass = 'grid min-w-0 content-start gap-1.5';
	const labelClass = 'text-sm font-medium text-ink';
</script>

<fieldset
	class={cn('min-w-0 px-6 py-5 max-[800px]:px-4', index > 0 && 'border-t border-rule')}
	disabled={state.locked}
>
	<legend class="float-left mb-4 w-full font-display text-base font-semibold text-ink">
		Unit {index + 1}
	</legend>
	<div
		class="clear-both grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.3fr)_minmax(0,1fr)] gap-x-5 gap-y-4 max-[1050px]:grid-cols-2 max-[760px]:grid-cols-1"
	>
		<div class={controlClass}>
			<span class={labelClass}>Stable ID</span>
			<div
				class="flex h-9 items-center truncate rounded-md bg-paper-3 px-3 font-mono text-sm text-ink"
				aria-label={`Execution unit ${index + 1} stable ID`}
			>
				{unit.id}
			</div>
			{#if state.fieldError(index, 'id')}
				<small class="hint text-error">{state.fieldError(index, 'id')}</small>
			{:else}
				<small class="hint">Fixed for this worker and kept across reloads.</small>
			{/if}
		</div>
		<label class={controlClass}>
			<span class={labelClass}>Execution device</span>
			<Select
				value={state.executionDeviceValue(unit)}
				options={state.executionDeviceOptions(unit)}
				ariaLabel={`Execution device for ${unit.id || `unit ${index + 1}`}`}
				ariaInvalid={Boolean(state.fieldError(index, 'device'))}
				ariaDescribedBy={state.fieldError(index, 'device')
					? `execution-unit-${index}-device-error`
					: undefined}
				onValueChange={(value) => state.setExecutionDevice(index, value)}
			/>
			{#if state.fieldError(index, 'device')}
				<small id={`execution-unit-${index}-device-error`} class="hint text-error"
					>{state.fieldError(index, 'device')}</small
				>
			{:else if unit.target.kind === 'gpu' && state.gpuName(unit.target.device)}
				<small class="hint tabular-nums">
					{formatBytes(state.gpuName(unit.target.device)?.free_vram ?? 0)} free VRAM
				</small>
			{:else}
				<small class="hint">Choose the processor that owns this worker.</small>
			{/if}
		</label>
		{#if unit.target.kind === 'cpu'}
			<label class={controlClass}>
				<span class={labelClass}>Worker threads</span>
				<Input
					type="number"
					min="1"
					max="256"
					class="font-mono"
					value={unit.target.threads ?? 4}
					aria-label={`CPU threads for ${unit.id || `unit ${index + 1}`}`}
					oninput={(event) =>
						state.replaceUnit(index, {
							...unit,
							target: { kind: 'cpu', threads: Number(event.currentTarget.value) }
						})}
				/>
				<small class="hint">CPU threads used by this worker for inference.</small>
			</label>
		{:else}
			<label class={controlClass}>
				<span class={labelClass}>CPU helper threads</span>
				<Input
					type="number"
					min="1"
					max="256"
					class="font-mono"
					value={unit.target.host_threads ?? DEFAULT_GPU_HOST_THREADS}
					aria-label={`CPU helper threads for ${unit.id || `unit ${index + 1}`}`}
					oninput={(event) => state.setGpuHostThreads(index, Number(event.currentTarget.value))}
				/>
				<small class="hint">
					CPU threads used for audio preprocessing and operations not handled by the GPU. Four is
					the upstream default; additional threads may not improve performance.
				</small>
			</label>
		{/if}
	</div>
	<div class="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink">
		<label class="inline-flex items-center gap-2">
			<Switch
				checked={unit.enabled ?? true}
				onclick={() => state.replaceUnit(index, { ...unit, enabled: !(unit.enabled ?? true) })}
				aria-label={`Enable ${unit.id || `unit ${index + 1}`}`}
			/>
			<span>Enabled</span>
		</label>
		<label class="inline-flex items-center gap-2">
			<Switch
				checked={unit.required ?? true}
				onclick={() => state.replaceUnit(index, { ...unit, required: !(unit.required ?? true) })}
				aria-label={`Require ${unit.id || `unit ${index + 1}`} during reload`}
			/>
			<span>Required to reload</span>
		</label>
		<div class="ml-auto flex gap-1">
			<Button
				variant="ghost"
				size="icon-sm"
				disabled={index === 0}
				aria-label={`Move ${unit.id || `unit ${index + 1}`} up`}
				onclick={() => state.moveUnit(index, -1)}><ArrowUp data-icon="inline-start" /></Button
			>
			<Button
				variant="ghost"
				size="icon-sm"
				disabled={index === state.units.length - 1}
				aria-label={`Move ${unit.id || `unit ${index + 1}`} down`}
				onclick={() => state.moveUnit(index, 1)}><ArrowDown data-icon="inline-start" /></Button
			>
			<Button
				variant="ghost"
				size="icon-sm"
				aria-label={`Delete ${unit.id || `unit ${index + 1}`}`}
				onclick={() => state.removeUnit(index)}><Trash2 data-icon="inline-start" /></Button
			>
		</div>
	</div>
</fieldset>
