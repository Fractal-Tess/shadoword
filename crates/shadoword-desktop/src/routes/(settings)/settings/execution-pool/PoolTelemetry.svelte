<script lang="ts">
	import { formatBytes } from '$lib/display';
	import { getPoolDraftContext } from './context.svelte';

	const state = getPoolDraftContext();

	let groups = $derived([
		{
			title: 'Capacity',
			figures: [
				[state.poolStatus?.ready_units ?? 0, 'ready'],
				[state.poolStatus?.busy_units ?? 0, 'busy'],
				[state.poolStatus?.unhealthy_units ?? 0, 'unhealthy']
			],
			note: state.poolStatus?.accepting ? 'accepting' : 'paused'
		},
		{
			title: 'Work',
			figures: [
				[state.poolStatus?.queued_jobs ?? 0, 'queued'],
				[state.poolStatus?.running_jobs ?? 0, 'running']
			]
		},
		{
			title: 'Audio memory',
			figures: [
				[formatBytes(state.poolStatus?.queued_audio_bytes ?? 0), 'queued'],
				[formatBytes(state.poolStatus?.running_audio_bytes ?? 0), 'running']
			]
		},
		{
			title: 'Lifetime',
			figures: [
				[state.poolStatus?.completed ?? 0, 'complete'],
				[state.poolStatus?.failed ?? 0, 'failed']
			]
		}
	]);
</script>

<dl
	class="grid grid-cols-4 gap-x-8 gap-y-5 px-6 py-5 max-[1050px]:grid-cols-2 max-[800px]:px-4"
	aria-live="polite"
>
	{#each groups as group (group.title)}
		<div class="min-w-0">
			<dt class="row-title">{group.title}</dt>
			<dd class="mt-1 grid gap-0.5 text-sm text-muted">
				{#each group.figures as [value, unit] (unit)}
					<span class="flex items-baseline justify-between gap-3">
						{unit}
						<span class="text-ink tabular-nums">{value}</span>
					</span>
				{/each}
				{#if group.note}<span class="text-ink">{group.note}</span>{/if}
			</dd>
		</div>
	{/each}
</dl>
