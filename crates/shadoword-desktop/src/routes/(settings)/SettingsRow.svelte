<script lang="ts">
	import { cn } from '$lib/utils';
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	let {
		children,
		class: className,
		...restProps
	}: HTMLAttributes<HTMLDivElement> & { children: Snippet } = $props();
</script>

<div
	class={cn(
		'grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-8 gap-y-3 px-6 py-4',
		'max-[800px]:grid-cols-1 max-[800px]:px-4',
		className
	)}
	{...restProps}
>
	{@render children()}
</div>
