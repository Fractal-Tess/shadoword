<script lang="ts">
	import { getTranscribeContext } from './state.svelte';

	const context = getTranscribeContext();
	/** Label over value; on a short window they share a line so all three stay in view. */
	const cellClass =
		'grid min-w-0 gap-0.5 border-t border-edge px-6 py-3 [@media(max-height:720px)]:grid-cols-[4rem_minmax(0,1fr)] [@media(max-height:720px)]:items-baseline [@media(max-height:720px)]:py-2';
</script>

<dl class="m-0 mt-auto shrink-0 notebook-grid" aria-live="polite">
	<div class={cellClass}>
		<dt class="text-xs text-muted">Target</dt>
		<dd class="m-0 truncate text-sm font-medium text-ink">
			{context.mode === 'local' ? 'This machine' : context.endpointHost}
		</dd>
	</div>
	<div class={cellClass}>
		<dt class="text-xs text-muted">Model</dt>
		<dd class="m-0 truncate text-sm font-medium text-ink">{context.modelName}</dd>
	</div>
	<div class={cellClass}>
		<dt class="text-xs text-muted">Delivery</dt>
		<dd class="m-0 truncate text-sm font-medium text-ink">
			{context.app.settings?.paste_method === 'direct'
				? 'Type directly'
				: context.app.settings?.copy_to_clipboard
					? 'Clipboard + surface'
					: 'Transcript surface'}
		</dd>
	</div>
</dl>
