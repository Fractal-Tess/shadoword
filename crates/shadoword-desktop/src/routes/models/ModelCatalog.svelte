<script lang="ts">
	import { AlertTriangle } from '@lucide/svelte';
	import ModelRow from './ModelRow.svelte';
	import { getModelsContext } from './state.svelte';

	const context = getModelsContext();
</script>

<section class="grid gap-3" aria-labelledby="catalog-title">
	<header>
		<h2 id="catalog-title" class="text-xl">Whisper models</h2>
		<p class="mt-1 text-sm text-muted">Downloads are checksum-verified before use.</p>
	</header>

	{#if context.models.length > 0}
		<div class="rounded-card border border-rule bg-paper-2 shadow-card">
			{#each context.models as model (model.id)}
				<ModelRow {model} />
			{/each}
		</div>
	{:else}
		<div
			class="flex items-start gap-3 rounded-card border border-rule px-6 py-8 notebook-grid max-[820px]:px-4"
		>
			<AlertTriangle class="mt-0.5 shrink-0 text-warning" size={18} aria-hidden="true" />
			<div>
				<strong class="block row-title">No model catalog available</strong>
				<span class="row-note">
					Refresh the {context.mode === 'remote' ? 'Shadoword API' : 'local runtime'}.
				</span>
			</div>
		</div>
	{/if}
</section>
