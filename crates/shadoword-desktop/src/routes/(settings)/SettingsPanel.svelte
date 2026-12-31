<script lang="ts">
	import { cn } from '$lib/utils';
	import type { Snippet } from 'svelte';
	import type { ClassValue } from 'svelte/elements';

	let { children, class: className }: { children: Snippet; class?: ClassValue } = $props();
</script>

<div
	class={cn(
		'rounded-card border border-rule bg-paper-2 shadow-card [&>*+*]:border-t [&>*+*]:border-rule',
		className
	)}
>
	{@render children()}
</div>
