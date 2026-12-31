<!--
The window is a dictation book on a desk: the sidebar is the desk, every page a sheet on it.
Scarlet belongs to the microphone (the record key, the live plate, the input meter); ink marks
selection and every other primary action. The system is in design.md at the package root.
-->
<script lang="ts">
	import { afterNavigate, beforeNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { DesktopAppState } from '$lib/app-state.svelte';
	import favicon from '$lib/assets/favicon.svg';
	import { BrandMark } from '$lib/components/ui/brand-mark';
	import { Button } from '$lib/components/ui/button';
	import { Toaster } from '$lib/components/ui/sonner';
	import EnvironmentSelector from './_shell/EnvironmentSelector.svelte';
	import PrimaryNavigation from './_shell/PrimaryNavigation.svelte';
	import RuntimeStation from './_shell/RuntimeStation.svelte';
	import WindowTitleBar from './_shell/WindowTitleBar.svelte';
	import { inferencePoolSummary } from '$lib/inference-pool';
	import { DesktopShellState } from '$lib/shell/desktop-shell.svelte';
	import { provideDesktopShell } from '$lib/shell/desktop-shell-context';
	import { isSettingsPage, pageIdFromPathname } from '$lib/shell/routes';
	import { onMount } from 'svelte';
	import './layout.css';

	let { children } = $props();
	const app = new DesktopAppState(page.url.searchParams.get('demo') === '1');
	const shell = new DesktopShellState(app);
	provideDesktopShell(shell);

	let mode = $derived(shell.mode);
	let poolSummary = $derived(inferencePoolSummary(app.overview?.status.inference_pool));

	beforeNavigate((navigation) => {
		const target = navigation.to?.url;
		const staysWithinSettings =
			target &&
			isSettingsPage(pageIdFromPathname(page.url.pathname)) &&
			isSettingsPage(pageIdFromPathname(target.pathname));
		if (
			!target ||
			navigation.willUnload ||
			staysWithinSettings ||
			!shell.shouldGuardNavigation(target)
		)
			return;
		navigation.cancel();
		void shell.continueGuardedNavigation(
			target,
			navigation.type === 'popstate' ? navigation.delta : null
		);
	});

	afterNavigate((navigation) => {
		void shell.canonicalizeLegacyRoute();
		if (!navigation.from) return;
		void shell.focusWorkSurface();
		void shell.reconcilePage();
	});

	onMount(() => {
		const uninstallWindowCloseHandler = shell.installWindowCloseHandler();
		void app.initialize().then(() => shell.reconcilePage());
		return () => {
			uninstallWindowCloseHandler();
			app.dispose();
		};
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<meta
		name="description"
		content="Shadoword speech to text with local, self-hosted, and OpenRouter execution."
	/>
</svelte:head>

<div class="flex h-svh w-full min-w-0 flex-col overflow-hidden bg-desk">
	{#if app.settings?.show_window_title_bar !== false}
		<WindowTitleBar />
	{/if}
	<div
		class="relative isolate grid min-h-0 flex-1 grid-cols-[15rem_minmax(0,1fr)] overflow-hidden max-[999px]:grid-cols-[6rem_minmax(0,1fr)]"
	>
		<aside
			class="col-start-1 flex min-h-0 min-w-0 flex-col gap-4 overflow-y-auto overscroll-contain p-3 max-[999px]:p-2 [@media(max-height:720px)]:gap-2"
			aria-label="Shadoword controls"
		>
			<div
				class="flex h-10 shrink-0 items-center px-2 max-[999px]:justify-center max-[999px]:px-0 max-[999px]:[&_[data-brand-wordmark]]:hidden"
			>
				<BrandMark />
			</div>
			<EnvironmentSelector />
			<PrimaryNavigation />
			<RuntimeStation />
		</aside>
		<main
			{@attach shell.workSurfaceAttachment}
			tabindex="-1"
			class="col-start-2 min-w-0 overflow-auto rounded-tl-[var(--radius-entry)] border-t border-l border-rule bg-paper outline-none"
		>
			<div
				class="mx-auto flex h-full min-h-0 w-[min(100%,76rem)] flex-col p-8 max-[1199px]:p-6 [@media(max-height:720px)]:py-5"
			>
				{#if app.demo}
					<div class="mb-4 shrink-0 rounded-md bg-paper-3 px-4 py-2 text-sm text-ink" role="status">
						Development demo with fixture data and simulated actions
					</div>
				{/if}
				{#if app.error}
					<div
						class="mb-4 flex shrink-0 items-center justify-between gap-4 rounded-md bg-error-soft px-4 py-2.5 text-sm text-ink"
						role="alert"
					>
						<span class="min-w-0 break-words">{app.error}</span>
						<Button variant="outline" size="sm" onclick={() => void app.retryError()}>
							{app.errorRetry ? 'Retry' : 'Dismiss'}
						</Button>
					</div>
				{/if}
				<div class="sr-only" aria-live="polite">
					Execution target: {mode == null
						? 'Loading'
						: mode === 'remote'
							? 'Shadoword API'
							: mode === 'open_router'
								? 'OpenRouter'
								: 'Local machine'}, {poolSummary}
				</div>
				{@render children()}
			</div>
		</main>
	</div>
	<Toaster />
</div>
