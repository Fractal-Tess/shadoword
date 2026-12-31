<script lang="ts">
	import { AlertTriangle, Check, LockKeyhole, RefreshCw } from '@lucide/svelte';
	import { getSettingsContext } from './_state/context.svelte';
	import { cn } from '$lib/utils';

	const settings = getSettingsContext();
	let saveState = $derived(settings.persistence.saveState);
	let label = $derived(
		saveState === 'failed'
			? 'Changes not saved'
			: saveState === 'pending' && settings.persistence.blockedReason
				? 'Verification required before save'
				: saveState === 'pending'
					? 'Waiting to save…'
					: saveState === 'saving'
						? 'Saving changes…'
						: 'All changes saved'
	);
</script>

<div class="grid justify-items-end gap-1 max-[820px]:justify-items-start">
	<span
		class={cn(
			'inline-flex items-center gap-2 text-sm text-muted',
			saveState === 'failed' && 'text-error'
		)}
		aria-live="polite"
	>
		{#if saveState === 'failed'}
			<AlertTriangle size={14} />
		{:else if saveState === 'saved'}
			<Check size={14} />
		{:else}
			<span
				class={cn(
					'inline-flex',
					saveState === 'saving' && 'animate-spin motion-reduce:animate-none'
				)}><RefreshCw size={14} /></span
			>
		{/if}
		{label}
	</span>
	{#if settings.app.captureLocked}
		<span class="inline-flex items-center gap-2 text-sm text-ink" role="status">
			<LockKeyhole size={14} aria-hidden="true" />
			Settings locked during {settings.app.processing ? 'finalization' : 'recording'}
		</span>
	{/if}
</div>
