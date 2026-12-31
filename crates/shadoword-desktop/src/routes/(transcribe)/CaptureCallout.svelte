<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import { getTranscribeContext, modeLabel } from './state.svelte';

	const context = getTranscribeContext();

	function handleAction() {
		if (context.mode === 'open_router' && !context.app.openRouterReady) {
			context.onOpenSettings();
		} else if (context.app.captureState === 'error') {
			context.app.clearError();
		} else {
			void context.app.refreshOverview();
		}
	}
</script>

<div
	class="mx-4 mb-4 grid justify-items-start gap-1 rounded-md bg-error-soft px-4 py-3.5"
	role="alert"
>
	<strong class="row-title">
		{context.app.captureState === 'error'
			? 'The last capture failed'
			: `${modeLabel(context.mode)} transcription unavailable`}
	</strong>
	<span class="max-w-full text-sm leading-normal break-words text-ink-2">
		{context.app.error ??
			(context.mode === 'remote'
				? 'Check the endpoint and bearer token in Settings, then retry.'
				: context.mode === 'open_router'
					? context.app.openRouterCredentialState === 'invalid'
						? 'OpenRouter rejected the saved key. Replace it in Execution settings.'
						: context.app.openRouterCredentialState === 'checking'
							? 'Shadoword is checking the saved key with OpenRouter.'
							: 'Enter and verify an OpenRouter API key in Execution settings.'
					: 'Select or download a local model, then refresh the runtime.')}
	</span>
	<Button class="mt-2" variant="outline" size="sm" onclick={handleAction}>
		{context.mode === 'open_router' && !context.app.openRouterReady
			? context.app.settings?.openrouter_key_configured
				? 'Review key'
				: 'Configure key'
			: context.app.captureState === 'error'
				? 'Dismiss error'
				: 'Try again'}
	</Button>
</div>
