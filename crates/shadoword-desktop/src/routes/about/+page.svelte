<script lang="ts">
	import { version } from '../../../package.json';
	import { CodeXml, ExternalLink } from '@lucide/svelte';
	import { Badge } from '$lib/components/ui/badge';
	import { Button } from '$lib/components/ui/button';
	import { BrandMark } from '$lib/components/ui/brand-mark';
	import { SurfaceHeader } from '$lib/components/ui/surface-header';

	const principles = [
		{
			title: 'User-controlled inference',
			body: 'Run locally, on infrastructure you operate, or through OpenRouter when chosen.'
		},
		{
			title: 'Desktop-native flow',
			body: 'Capture with a global shortcut and deliver text to the active application.'
		},
		{
			title: 'Visible system state',
			body: 'Know which microphone, model, backend, and output path are active.'
		}
	];

	const parts = [
		{ part: 'Desktop', name: 'Tauri 2', body: 'Small native shell and Linux integration.' },
		{ part: 'Interface', name: 'SvelteKit', body: 'Reactive UI compiled into static assets.' },
		{ part: 'System', name: 'Rust', body: 'Audio, VAD, inference, API, and delivery.' },
		{
			part: 'Components',
			name: 'shadcn-svelte',
			body: 'Accessible primitives under Shadoword styling.'
		}
	];
</script>

<svelte:head>
	<title>About · Shadoword</title>
</svelte:head>

<div class="grid gap-8">
	<SurfaceHeader
		title="Local by default, connected by choice."
		description="Shadoword is a Linux-first speech-to-text workspace for local, self-hosted, or direct provider transcription."
	/>

	<div
		class="grid grid-cols-[minmax(0,1fr)_24rem] items-start gap-x-10 gap-y-8 max-[1199px]:grid-cols-1"
	>
		<section aria-labelledby="principles-title">
			<h2 id="principles-title" class="text-xl">Product principles</h2>
			<ul class="mt-3">
				{#each principles as principle (principle.title)}
					<li class="border-t border-rule py-5 first:border-t-0 first:pt-1">
						<h3 class="text-lg">{principle.title}</h3>
						<p class="mt-1 text-base text-ink-2">{principle.body}</p>
					</li>
				{/each}
			</ul>
		</section>

		<section
			class="rounded-card border border-rule notebook-grid max-[1199px]:order-first"
			aria-label="This build"
		>
			<div class="px-6 pt-6 pb-5">
				<BrandMark />
				<p class="mt-3 text-sm text-ink-2">
					Run locally, connect to your own API, or opt into OpenRouter per recording.
				</p>
			</div>
			<div class="flex items-center gap-3 border-t border-rule px-6 py-4">
				<span class="text-sm text-muted">Linux desktop</span>
				<strong class="ml-auto font-display text-lg font-semibold text-ink tabular-nums"
					>{version}</strong
				>
				<Badge variant="outline">Production</Badge>
			</div>
			<h2 id="storage-title" class="border-t border-rule px-6 pt-5 text-lg">Storage</h2>
			<dl class="grid gap-3 px-6 pt-2 pb-5" aria-labelledby="storage-title">
				<div class="min-w-0">
					<dt class="text-sm text-muted">Desktop configuration</dt>
					<dd class="mt-0.5 text-sm wrap-anywhere text-ink">
						<code>~/.config/shadoword/desktop.json</code>
					</dd>
				</div>
				<div class="min-w-0">
					<dt class="text-sm text-muted">Local models</dt>
					<dd class="mt-0.5 text-sm wrap-anywhere text-ink">
						<code>~/.local/share/shadoword/models</code>
					</dd>
				</div>
			</dl>
		</section>
	</div>

	<section aria-labelledby="parts-title">
		<h2 id="parts-title" class="text-xl">Built with</h2>
		<dl class="mt-3 rounded-card border border-rule bg-paper-2">
			{#each parts as item (item.part)}
				<div
					class="grid grid-cols-[8rem_10rem_minmax(0,1fr)] items-baseline gap-x-6 border-t border-rule px-6 py-3.5 first:border-t-0"
				>
					<dt class="text-sm text-muted">{item.part}</dt>
					<dd class="row-title">{item.name}</dd>
					<dd class="text-sm text-ink-2">{item.body}</dd>
				</div>
			{/each}
		</dl>
	</section>

	<footer class="flex items-center justify-between gap-4 border-t border-rule pt-5">
		<span class="text-sm text-muted">MIT licensed, built in the open</span>
		<div class="flex gap-2">
			<Button
				variant="outline"
				size="sm"
				href="https://github.com/Fractal-Tess/shadoword"
				target="_blank"
				rel="noreferrer"
			>
				<CodeXml />Source<ExternalLink />
			</Button>
			<Button
				variant="ghost"
				size="sm"
				href="https://github.com/Fractal-Tess/shadoword/blob/main/LICENSE"
				target="_blank"
				rel="noreferrer"
			>
				License<ExternalLink />
			</Button>
		</div>
	</footer>
</div>
