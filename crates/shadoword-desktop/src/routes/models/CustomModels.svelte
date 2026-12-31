<script lang="ts">
	import { Badge } from '$lib/components/ui/badge';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { getModelsContext } from './state.svelte';

	const context = getModelsContext();
</script>

<section class="grid gap-3" aria-labelledby="custom-title">
	<header>
		<h2 id="custom-title" class="text-xl">Unverified files</h2>
		<p class="mt-1 text-sm text-muted">Files outside the checksum-verified catalog.</p>
	</header>
	{#if context.mode === 'local'}
		<div class="grid gap-3 rounded-card border border-rule bg-paper-2 px-6 py-5 max-[820px]:px-4">
			<div>
				<strong class="block row-title">Local model path</strong>
				<span class="row-note">Use an existing Whisper GGML file outside the verified catalog.</span
				>
			</div>
			<div class="flex flex-wrap items-center gap-2">
				<Input
					class="min-w-60 flex-1 font-mono text-sm"
					value={context.customPath}
					oninput={(event) => context.setCustomPath(event.currentTarget.value)}
					aria-label="Custom local model path"
				/>
				<Button
					variant="outline"
					disabled={context.controlsLocked ||
						!context.customPath.trim() ||
						context.customPath === context.runtime?.model_path}
					onclick={context.useCustomPath}
				>
					Use path
				</Button>
				<Button
					variant="outline"
					disabled={context.controlsLocked}
					onclick={() => context.app.preloadLocalModel()}
				>
					Load / reload
				</Button>
			</div>
		</div>
	{:else}
		<div
			class="flex items-center justify-between gap-6 rounded-card border border-rule bg-paper-2 px-6 py-5 max-[820px]:px-4"
		>
			<div>
				<strong class="block row-title">Managed by the remote host</strong>
				<span class="row-note">
					The current API exposes catalog selection and verified downloads, not arbitrary paths.
				</span>
			</div>
			<Badge variant="outline">API-managed</Badge>
		</div>
	{/if}
</section>
