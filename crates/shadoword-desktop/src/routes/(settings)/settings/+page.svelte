<script lang="ts">
	import { SlidersHorizontal } from '@lucide/svelte';
	import SettingsPanel from '../SettingsPanel.svelte';
	import SettingsRow from '../SettingsRow.svelte';
	import SettingsSection from '../SettingsSection.svelte';
	import { getSettingsContext } from '../_state/context.svelte';
	import OpenRouterExecutionSettings from './OpenRouterExecutionSettings.svelte';
	import RemoteExecutionSettings from './RemoteExecutionSettings.svelte';
	import RemoteTokenSettings from './RemoteTokenSettings.svelte';
	import ExecutionRuntimeSettings from './ExecutionRuntimeSettings.svelte';

	const settings = getSettingsContext();
</script>

<SettingsSection
	id="runtime"
	title="Runtime"
	description="Configure connectivity, hardware, and worker behavior for the selected target."
>
	{#snippet icon()}<SlidersHorizontal size={18} aria-hidden="true" />{/snippet}
	{#if settings.mode === 'local'}
		<SettingsPanel class="mb-4">
			<SettingsRow>
				<div>
					<span class="row-title">Active model</span>
					<p class="row-note">Model weights and transcription stay on this machine.</p>
				</div>
				<div
					class="grid justify-items-end text-right max-[800px]:justify-items-start max-[800px]:text-left"
				>
					<strong class="row-title">{settings.localModelName}</strong>
					<span class="flex gap-4 text-sm text-muted">
						<span>{settings.activeRuntime?.whisper_accelerator ?? 'CPU'}</span>
						<span>{settings.poolSummary}</span>
					</span>
				</div>
			</SettingsRow>
		</SettingsPanel>
		<ExecutionRuntimeSettings />
	{:else if settings.mode === 'remote'}
		<SettingsPanel class="mb-4">
			<RemoteExecutionSettings />
		</SettingsPanel>
		<SettingsPanel class="mb-4">
			<RemoteTokenSettings />
		</SettingsPanel>
		<ExecutionRuntimeSettings />
	{:else}
		<SettingsPanel>
			<OpenRouterExecutionSettings />
		</SettingsPanel>
	{/if}
</SettingsSection>
