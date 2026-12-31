<script lang="ts">
	import { Check, Copy, Trash2 } from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button';
	import { formatDuration, formatRecordedAt, serviceModeLabel } from '$lib/display';
	import type { HistoryRecord } from '$lib/types';

	let {
		item,
		copied = false,
		onCopy,
		onDelete
	}: {
		item: HistoryRecord;
		copied?: boolean;
		onCopy: () => void;
		onDelete: () => void;
	} = $props();

	const formatCost = (cost: number) => {
		if (cost === 0) return '$0.00';
		if (cost < 0.000001) return '<$0.000001';
		if (cost < 0.0001) return `$${cost.toFixed(6)}`;
		if (cost < 0.01) return `$${cost.toFixed(5)}`;
		return `$${cost.toFixed(4)}`;
	};
</script>

<article
	class="grid grid-cols-[10rem_minmax(0,1fr)_auto] gap-x-6 border-t border-rule px-6 py-5 first:border-t-0 max-[820px]:grid-cols-[minmax(0,1fr)_auto] max-[820px]:gap-y-3 max-[820px]:px-4"
>
	<div class="grid content-start gap-0.5">
		<time class="text-sm font-medium text-ink tabular-nums" datetime={item.recorded_at}
			>{formatRecordedAt(item.recorded_at)}</time
		>
		<span class="mt-1 text-xs text-muted">{serviceModeLabel(item.mode)}</span>
		<span class="text-xs break-words text-muted">{item.engine}</span>
	</div>
	<div class="min-w-0 max-[820px]:col-span-full max-[820px]:row-start-2">
		<p class="max-w-[66ch] text-base leading-relaxed text-ink">{item.text}</p>
		<div class="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted">
			<span
				><span class="tabular-nums">{formatDuration(item.audio_duration_ms)}</span>
				audio</span
			>
			<span>
				<span class="tabular-nums">{item.segments}</span>
				{item.segments === 1 ? 'segment' : 'segments'}
			</span>
			<span><span class="tabular-nums">{item.elapsed_ms} ms</span> inference</span>
			{#if item.cost_usd != null}
				<span class="text-ink"
					><span class="tabular-nums">{formatCost(item.cost_usd)}</span> request cost</span
				>
			{/if}
		</div>
	</div>
	<div class="-mt-1 flex items-start gap-1">
		<Button variant="ghost" size="icon-sm" onclick={onCopy} aria-label="Copy transcript">
			{#if copied}<Check />{:else}<Copy />{/if}
		</Button>
		<Button
			variant="ghost"
			size="icon-sm"
			onclick={onDelete}
			aria-label="Delete transcript"
			data-history-delete={item.id}
		>
			<Trash2 />
		</Button>
	</div>
</article>
