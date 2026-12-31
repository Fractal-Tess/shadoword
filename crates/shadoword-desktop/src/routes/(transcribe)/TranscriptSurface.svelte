<script lang="ts">
	import { Check, Copy, Trash2 } from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button';
	import { Textarea } from '$lib/components/ui/textarea';
	import { getTranscribeContext, modeLabel } from './state.svelte';

	const context = getTranscribeContext();

	const copyTranscript = async () => {
		if (!context.app.transcript) return;
		await navigator.clipboard?.writeText(context.app.transcript);
		context.setCopied(true);
	};
</script>

<section
	class="grid min-h-0 min-w-0 grid-rows-[auto_minmax(0,1fr)_auto]"
	aria-labelledby="transcript-title"
>
	<header class="flex items-center justify-between gap-4 px-6 pt-5 pb-3">
		<h2 id="transcript-title" class="text-lg">Working text</h2>
		<div class="flex gap-2">
			<Button
				variant="ghost"
				size="sm"
				onclick={() => (context.app.transcript = '')}
				disabled={!context.app.transcript}
			>
				<Trash2 size={14} />
				Clear
			</Button>
			<Button
				variant="outline"
				size="sm"
				onclick={copyTranscript}
				disabled={!context.app.transcript}
			>
				{#if context.copied}<Check size={14} />{:else}<Copy size={14} />{/if}
				{context.copied ? 'Copied' : 'Copy'}
			</Button>
		</div>
	</header>
	<div class="min-h-0 px-3">
		<Textarea
			bind:value={context.app.transcript}
			aria-label="Transcript text"
			placeholder="Your transcript will appear here…"
			class="field-sizing-fixed h-full min-h-0 resize-none rounded-none border-0 border-t border-muted px-3 writing-lines text-lg focus-visible:-outline-offset-2"
		/>
	</div>
	<footer class="flex flex-wrap items-center gap-x-6 gap-y-1 px-6 py-3 text-xs text-muted">
		<span>{modeLabel(context.mode)}, {context.modelName}</span>
		<span>{context.app.history.length} session results</span>
		<span class="ml-auto">
			{#if context.app.lastResult}
				<span class="tabular-nums">{context.app.lastResult.elapsed_ms} ms</span> inference
			{:else}
				No inference yet
			{/if}
		</span>
	</footer>
</section>
