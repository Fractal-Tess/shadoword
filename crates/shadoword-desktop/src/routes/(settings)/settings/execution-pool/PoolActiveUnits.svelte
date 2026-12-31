<script lang="ts">
	import { StatusIndicator } from '$lib/components/ui/status-indicator';
	import { getPoolDraftContext } from './context.svelte';

	const state = getPoolDraftContext();
</script>

{#if state.poolStatus?.units.length}
	<div class="border-t border-rule" aria-label="Active execution units">
		{#each state.poolStatus.units as unit (unit.id)}
			<div
				class="grid grid-cols-[minmax(0,1fr)_7rem_15rem] items-center gap-x-6 gap-y-1 border-t border-rule px-6 py-3 first:border-t-0 max-[800px]:grid-cols-[minmax(0,1fr)_auto] max-[800px]:px-4"
			>
				<div class="grid min-w-0">
					<strong class="font-mono text-sm text-ink">{unit.id}</strong>
					<span class="truncate text-xs text-muted">
						{state.targetLabel(unit.target)}
					</span>
				</div>
				<StatusIndicator state={state.statusState(unit.state)} label={unit.state} />
				<div
					class="grid grid-cols-[4rem_1fr_3.5rem] gap-3 text-right text-xs text-muted max-[800px]:col-span-full max-[800px]:text-left"
				>
					<span>{unit.required ? 'Required' : 'Optional'}</span>
					<span class="tabular-nums">{unit.completed ?? 0} complete</span>
					<span class="tabular-nums">{unit.failed ?? 0} failed</span>
				</div>
				{#if unit.last_error}
					<p class="col-span-full text-sm text-error" role="status">
						{unit.last_error}
					</p>
				{/if}
			</div>
		{/each}
	</div>
{:else}
	<p class="max-w-none border-t border-rule px-6 py-4 text-sm text-muted">
		No execution-unit telemetry is available from this runtime.
	</p>
{/if}
