<script lang="ts">
	import { AlertTriangle, X } from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button';
	import { getSettingsContext } from './_state/context.svelte';

	const settings = getSettingsContext();
	const alertClass =
		'grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-card border border-error bg-error-soft px-4 py-3 text-error';
</script>

{#if settings.persistence.saveState === 'failed'}
	<div class={alertClass} role="alert">
		<AlertTriangle size={18} aria-hidden="true" />
		<div class="grid min-w-0">
			<strong class="row-title">Shadoword could not save desktop.json</strong>
			<span class="text-sm break-words text-ink">
				{settings.persistence.error}
			</span>
		</div>
		<Button
			variant="outline"
			size="sm"
			onclick={() => void settings.persistence.save()}
			disabled={settings.locked}>Retry save</Button
		>
	</div>
{/if}

{#if settings.persistence.actionError}
	<div class={alertClass} role="alert">
		<AlertTriangle size={18} aria-hidden="true" />
		<div class="grid min-w-0">
			<strong class="row-title">Credential action failed</strong>
			<span class="text-sm break-words text-ink">
				{settings.persistence.actionError}
			</span>
		</div>
		<Button
			variant="ghost"
			size="icon-sm"
			onclick={() => settings.persistence.setActionError('')}
			aria-label="Dismiss credential error"
		>
			<X />
		</Button>
	</div>
{/if}
