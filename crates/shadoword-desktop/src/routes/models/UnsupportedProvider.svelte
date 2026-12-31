<script lang="ts">
	import { Cloud } from '@lucide/svelte';
	import { Badge } from '$lib/components/ui/badge';
	import { getModelsContext } from './state.svelte';

	const context = getModelsContext();
</script>

<section
	class="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-4 rounded-card border border-rule px-6 py-8 notebook-grid max-[820px]:grid-cols-[auto_minmax(0,1fr)]"
	aria-labelledby="unsupported-models-title"
>
	<Cloud class="mt-1 text-muted" size={22} strokeWidth={1.6} aria-hidden="true" />
	<div>
		<h2 id="unsupported-models-title" class="text-xl">OpenRouter model management</h2>
		<p class="mt-2 max-w-[64ch] text-base text-ink-2">
			OpenRouter does not expose a Shadoword Whisper runtime, verified model downloads, custom GGML
			paths, or accelerator controls. Choose the hosted transcription model in Execution settings
			instead.
		</p>
		{#if context.app.settings?.openrouter_model}
			<dl class="mt-5 text-sm">
				<dt class="text-muted">Current model</dt>
				<dd class="mt-0.5 font-mono wrap-anywhere text-ink">
					{context.app.settings.openrouter_model}
				</dd>
			</dl>
		{/if}
	</div>
	<Badge class="max-[820px]:col-start-2 max-[820px]:justify-self-start" variant="outline">
		Unsupported here
	</Badge>
</section>
