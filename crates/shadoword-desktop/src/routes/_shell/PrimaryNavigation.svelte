<script lang="ts">
	import {
		AppWindow,
		AudioLines,
		Box,
		Captions,
		Clock3,
		Info,
		Mic2,
		Send,
		Settings2
	} from '@lucide/svelte';
	import { resolve } from '$app/paths';
	import { useDesktopShell } from '$lib/shell/desktop-shell-context';
	import { PAGE_ROUTES } from '$lib/shell/routes';
	import type { PageId } from '$lib/types';
	import { cn } from '$lib/utils';

	const shell = useDesktopShell();
	const destinationIcons = {
		transcribe: Mic2,
		models: Box,
		history: Clock3,
		settings: Settings2,
		capture: AudioLines,
		transcription: Captions,
		output: Send,
		application: AppWindow,
		about: Info
	} satisfies Record<PageId, typeof Mic2>;
	const destinations = PAGE_ROUTES.map((route) => ({
		...route,
		icon: destinationIcons[route.id]
	}));
	/** The work, then the settings, then the colophon: three groups parted by space alone. */
	const groupStarts: ReadonlySet<PageId> = new Set<PageId>(['settings', 'about']);
	const navigationItemClass = cn(
		'grid h-9 w-full grid-cols-[1.125rem_1fr] items-center gap-3 rounded-md border border-transparent px-3 text-left text-sm font-medium text-muted no-underline [@media(max-height:720px)]:h-8',
		'transition-colors duration-(--dur-micro) ease-out hover:bg-paper-3 hover:text-ink focus-visible:-outline-offset-2 active:bg-rule',
		'aria-[current=page]:border-rule aria-[current=page]:bg-paper-2 aria-[current=page]:text-ink aria-[current=page]:shadow-key',
		'max-[999px]:grid-cols-[1.125rem] max-[999px]:justify-center max-[999px]:px-0'
	);

	function handleKeydown(event: KeyboardEvent, page: PageId) {
		if (event.key !== ' ') return;
		event.preventDefault();
		void shell.navigate(page);
	}
</script>

<nav class="grid shrink-0 gap-0.5" aria-label="Primary navigation">
	{#each destinations.filter( (destination) => shell.isPageAvailable(destination.id) ) as destination (destination.id)}
		{@const Icon = destination.icon}
		<a
			href={resolve(shell.hrefFor(destination.id))}
			class={cn(
				navigationItemClass,
				groupStarts.has(destination.id) && 'mt-3 [@media(max-height:720px)]:mt-1.5'
			)}
			onkeydown={(event) => handleKeydown(event, destination.id)}
			aria-current={shell.activePage === destination.id ? 'page' : undefined}
			aria-label={destination.label}
			title={destination.label}
		>
			<Icon size={18} strokeWidth={1.75} aria-hidden="true" />
			<span class="truncate max-[999px]:hidden">{destination.label}</span>
		</a>
	{/each}
</nav>
