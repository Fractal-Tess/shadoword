<script lang="ts">
	import { cn } from '$lib/utils';
	import type { Snippet } from 'svelte';
	import type { ClassValue } from 'svelte/elements';

	let {
		id,
		title,
		description,
		icon,
		children,
		class: className
	}: {
		id: string;
		title: string;
		description: string;
		icon: Snippet;
		children: Snippet;
		class?: ClassValue;
	} = $props();
</script>

<section
	{id}
	class={cn(
		'grid scroll-mt-4 grid-cols-[13rem_minmax(0,1fr)] items-start gap-x-8 gap-y-3 max-[1199px]:grid-cols-1',
		className
	)}
>
	<header class="min-w-0 pt-1 min-[1200px]:sticky min-[1200px]:top-6">
		<h2 class="flex items-center gap-2 text-xl">
			<span class="text-muted">{@render icon()}</span>
			{title}
		</h2>
		<p class="mt-1 text-sm text-muted">{description}</p>
	</header>
	<div class="min-w-0">
		{@render children()}
	</div>
</section>
