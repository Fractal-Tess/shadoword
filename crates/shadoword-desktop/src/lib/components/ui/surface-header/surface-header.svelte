<script lang="ts">
	import type { Snippet } from 'svelte';

	let { title, description, actions }: { title: string; description: string; actions?: Snippet } =
		$props();
</script>

<header
	class="flex items-end justify-between gap-8 border-b border-ink pb-5 max-[820px]:flex-col max-[820px]:items-stretch max-[820px]:gap-4"
>
	<div class="min-w-0">
		<h1 class="text-3xl">{title}</h1>
		<p class="mt-2 max-w-[60ch] text-base text-muted">{description}</p>
	</div>
	{#if actions}
		<div class="flex shrink-0 items-center gap-3">{@render actions()}</div>
	{/if}
</header>
