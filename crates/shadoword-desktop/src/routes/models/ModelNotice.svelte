<script lang="ts">
	import { AlertTriangle, RefreshCw } from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button';
	import { cn } from '$lib/utils';
	import { getModelsContext } from './state.svelte';

	const context = getModelsContext();

	function retryDownload() {
		const failedDownload = context.failedDownload;
		if (failedDownload) void context.app.startDownload(failedDownload.model_id);
	}
</script>

{#if context.failedDownload || context.app.captureLocked}
	<div
		class={cn(
			'grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-card border border-rule bg-paper-3 px-4 py-3 text-ink',
			context.failedDownload && 'border-error bg-error-soft text-error'
		)}
		role={context.failedDownload ? 'alert' : 'status'}
	>
		{#if context.failedDownload}<AlertTriangle size={17} />{:else}<RefreshCw size={17} />{/if}
		<div class="grid min-w-0">
			<strong class="row-title"
				>{context.failedDownload
					? 'Model download failed'
					: context.app.processing
						? 'Controls locked during finalization'
						: 'Controls locked during capture'}</strong
			>
			<span class="text-sm break-words text-ink"
				>{context.failedDownload?.error ??
					'Finish the current recording before changing the active runtime.'}</span
			>
		</div>
		{#if context.failedDownload}
			<Button variant="outline" size="sm" onclick={retryDownload}>Retry</Button>
		{/if}
	</div>
{/if}
