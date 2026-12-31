<script lang="ts">
	import { AlertTriangle } from '@lucide/svelte';
	import { formatBytes } from '$lib/display';
	import { getPoolDraftContext } from './context.svelte';

	const state = getPoolDraftContext();
</script>

{#if state.draining.length > 0}
	<div
		class="flex items-start gap-3 rounded-b-card border-t border-rule bg-paper-3 px-6 py-4 max-[800px]:px-4"
		role="status"
	>
		<AlertTriangle class="mt-0.5 shrink-0 text-warning" size={18} aria-hidden="true" />
		<div class="grid gap-1">
			<strong class="row-title"
				>{state.draining.length} prior generation{state.draining.length === 1 ? '' : 's'} draining</strong
			>
			<span class="text-sm text-ink-2"
				>Pool mutation remains locked while queued work finishes and retired workers release their
				model copies.</span
			>
			{#each state.draining as generation (generation.generation)}
				<span class="flex flex-wrap gap-x-5 text-xs text-ink tabular-nums">
					<span>Generation {generation.generation ?? '—'}</span>
					<span>{generation.running_jobs} running</span>
					<span>{formatBytes(generation.running_audio_bytes)}</span>
					<span>{generation.workers_remaining} workers remaining</span>
				</span>
			{/each}
		</div>
	</div>
{/if}
