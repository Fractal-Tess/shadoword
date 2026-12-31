<script lang="ts">
	import { RefreshCw } from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button';
	import { Select } from '$lib/components/ui/select';
	import SettingsRow from '../SettingsRow.svelte';
	import { getSettingsContext } from '../_state/context.svelte';
	import { onMount } from 'svelte';
	import { MicrophoneMonitorState } from './microphone-monitor.svelte';

	const settings = getSettingsContext();
	const form = settings.form;
	const monitor = new MicrophoneMonitorState(settings.app);

	onMount(() => monitor.start());
</script>

<SettingsRow class="items-start">
	<div>
		<label for="microphone" class="row-title">Microphone</label>
		<p class="row-note">Used for local, self-hosted, and OpenRouter transcription.</p>
		<Button
			variant="outline"
			size="sm"
			class="mt-3"
			aria-label="Refresh microphone list"
			disabled={settings.locked}
			onclick={() => void settings.app.refreshInputDevices()}
		>
			<RefreshCw data-icon="inline-start" aria-hidden="true" />Refresh
		</Button>
	</div>
	<div class="grid w-[var(--control-width)] max-w-full gap-4">
		<Select
			id="microphone"
			value={form.microphone}
			onValueChange={(value) => form.setMicrophone(value)}
			options={settings.microphoneOptions}
			disabled={settings.locked}
			ariaLabel="Microphone"
			menuLabel="Available inputs"
		/>
		<div class="grid gap-2">
			<div class="flex items-center justify-between gap-3 text-xs">
				<span class="text-muted">Selected microphone level</span>
				<span class="text-ink tabular-nums"
					>{monitor.monitoring ? `${monitor.percent}%` : 'Waiting'}</span
				>
			</div>
			<div
				class="h-2.5 overflow-hidden rounded-sm border border-muted bg-paper"
				role="meter"
				aria-label="Selected microphone input level"
				aria-valuemin={0}
				aria-valuemax={100}
				aria-valuenow={monitor.percent}
				aria-valuetext={monitor.monitoring
					? `${monitor.percent}% input level`
					: 'Microphone level unavailable'}
			>
				<div
					class="size-full origin-left bg-accent transition-transform duration-100 ease-out motion-reduce:transition-none"
					style:transform={`scaleX(${monitor.percent / 100})`}
				></div>
			</div>
			<p class="hint">
				{monitor.error ||
					(monitor.monitoring
						? 'Speak near the selected microphone to confirm its signal.'
						: 'Monitoring pauses while recording or processing.')}
			</p>
		</div>
	</div>
	{#if settings.app.inputDevicesError}
		<p class="col-span-full text-sm text-error" role="alert">
			{settings.app.inputDevicesError}
		</p>
	{/if}
</SettingsRow>
