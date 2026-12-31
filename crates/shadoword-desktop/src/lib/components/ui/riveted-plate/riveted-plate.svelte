<script lang="ts">
	import { cn } from '$lib/utils';
	import type { Snippet } from 'svelte';
	import type { ClassValue } from 'svelte/elements';

	/** The runtime's identity plate: one small sheet fixed to the desk. In the collapsed rail it
	 *  gives up its frame, because there is only room for the state glyph. */
	let { children, class: className }: { children: Snippet; class?: ClassValue } = $props();
</script>

<div
	class={cn(
		'rounded-card border border-rule bg-paper-2 shadow-card max-[999px]:border-0 max-[999px]:bg-transparent max-[999px]:shadow-none',
		className
	)}
>
	{@render children()}
</div>
