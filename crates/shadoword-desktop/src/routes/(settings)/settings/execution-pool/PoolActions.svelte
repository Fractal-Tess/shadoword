<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import { getPoolDraftContext } from './context.svelte';

	const state = getPoolDraftContext();
</script>

<div class="flex items-center justify-end gap-4 px-6 py-4 max-[800px]:px-4">
	<div class="mr-auto grid text-sm text-ink" aria-live="polite">
		{#if state.app.poolFeedback}<span>{state.app.poolFeedback}</span>{/if}
		{#if state.localActionError && state.localActionError !== state.app.poolFeedback}<span
				class="text-error">{state.localActionError}</span
			>{/if}
	</div>
	<Button disabled={state.locked} onclick={() => state.applyPool()}
		>{state.app.poolApplyState === 'applying' ? 'Applying…' : 'Apply & reload'}</Button
	>
</div>
