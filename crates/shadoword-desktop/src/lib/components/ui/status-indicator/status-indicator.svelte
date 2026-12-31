<script lang="ts">
	import type { RuntimeState } from '$lib/types';
	import { cn } from '$lib/utils';

	/**
	 * Four runtime states, told apart by shape first and colour second: a disc is ready, a diamond
	 * needs a look, a triangle is down, and a hollow turning disc is working. The word beside it is
	 * required, so the glyph is never the only carrier.
	 *
	 * `onPlate` is for the ink or scarlet plate that heads the dictation page, where the state
	 * colours would not hold their contrast and the shape alone takes the plate's ink.
	 */
	let {
		state = 'ready',
		label,
		compact = false,
		active = false,
		onPlate = false
	}: {
		state?: RuntimeState;
		label: string;
		compact?: boolean;
		active?: boolean;
		onPlate?: boolean;
	} = $props();

	let glyph = $derived(
		active
			? 'rounded-full bg-accent'
			: state === 'offline'
				? 'bg-error [clip-path:polygon(50%_4%,100%_96%,0_96%)]'
				: state === 'warning'
					? 'scale-90 rotate-45 bg-warning'
					: state === 'loading'
						? 'animate-spin rounded-full border-2 border-muted border-t-transparent motion-reduce:animate-none motion-reduce:border-t-muted'
						: 'rounded-full bg-success'
	);
	let plateGlyph = $derived(
		state === 'loading' ? 'border-plate-ink border-t-transparent' : 'bg-plate-ink'
	);
</script>

<span
	class={cn(
		'status inline-flex max-w-full min-w-0 items-center gap-2 text-sm font-medium',
		onPlate ? 'text-plate-ink' : 'text-ink',
		compact && 'text-xs'
	)}
	data-state={state}
>
	<span class={cn('size-2.5 shrink-0', glyph, onPlate && plateGlyph)} aria-hidden="true"></span>
	<span class="truncate">{label}</span>
</span>
