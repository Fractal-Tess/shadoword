<script lang="ts">
	import { AlertTriangle, Plus } from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button';
	import PoolUnitRow from './PoolUnitRow.svelte';
	import { getPoolDraftContext } from './context.svelte';

	const state = getPoolDraftContext();
</script>

<div
	class="flex items-start gap-3 border-b border-rule bg-paper-3 px-6 py-4 text-warning max-[800px]:px-4"
>
	<AlertTriangle class="mt-0.5 shrink-0" size={18} aria-hidden="true" />
	<p class="text-sm text-ink-2">
		<strong class="block row-title">
			Every enabled unit loads an independent copy of the selected model.
		</strong>
		Plan RAM or VRAM for each worker; sharing a model file does not share its loaded memory.
	</p>
</div>

<div class="border-b border-rule">
	{#each state.units as unit, index (state.rowKeys[index])}
		<PoolUnitRow {unit} {index} />
	{/each}
</div>

<div class="flex flex-wrap items-center gap-2 border-b border-rule px-6 py-4 max-[800px]:px-4">
	<Button variant="outline" size="sm" disabled={state.locked} onclick={() => state.addCpu()}
		><Plus />Add CPU unit</Button
	>
	<Button
		variant="outline"
		size="sm"
		disabled={state.locked || !state.availableGpu}
		onclick={() => state.addGpu()}
		><Plus />{state.availableGpu ? `Add GPU ${state.availableGpu.id}` : 'All GPUs assigned'}</Button
	>
	<span class="ml-auto text-sm text-muted tabular-nums">
		{state.gpuDevices.length} detected GPU{state.gpuDevices.length === 1 ? '' : 's'}
	</span>
</div>
