<script lang="ts">
	import { Send } from '@lucide/svelte';
	import { Select } from '$lib/components/ui/select';
	import { Input } from '$lib/components/ui/input';
	import { Switch } from '$lib/components/ui/switch';
	import SettingsPanel from '../SettingsPanel.svelte';
	import SettingsRow from '../SettingsRow.svelte';
	import SettingsSection from '../SettingsSection.svelte';
	import { getSettingsContext } from '../_state/context.svelte';
	import { PASTE_METHOD_OPTIONS, TRANSCRIPT_BOUNDARY_OPTIONS } from '../_state/options';

	const settings = getSettingsContext();
	const form = settings.form;
</script>

<SettingsSection
	id="output"
	title="Output"
	description="Control where completed transcript text is delivered."
>
	{#snippet icon()}<Send size={18} aria-hidden="true" />{/snippet}
	<SettingsPanel>
		<SettingsRow>
			<div>
				<label for="copy-final" class="row-title">Copy final transcript</label>
				<p class="row-note">Write the completed transcript to the system clipboard.</p>
			</div>
			<Switch
				id="copy-final"
				checked={form.copyFinal}
				onCheckedChange={(checked) => form.setCopyFinal(checked)}
				disabled={settings.locked}
				aria-label="Copy final transcript"
			/>
		</SettingsRow>
		<SettingsRow>
			<div>
				<label for="paste-method" class="row-title">Active-window delivery</label>
				<p class="row-note">
					Type directly or paste into the active window through the native host.
				</p>
			</div>
			<Select
				id="paste-method"
				class="w-[var(--control-width)] max-w-full"
				value={form.pasteMethod}
				onValueChange={(value) => form.setPasteMethod(value)}
				options={PASTE_METHOD_OPTIONS}
				disabled={settings.locked}
				ariaLabel="Active-window delivery"
			/>
		</SettingsRow>
		<SettingsRow>
			<div>
				<span class="row-title">Transcript spacing</span>
				<p class="row-note">
					Add whitespace around each delivered transcript so consecutive recordings stay separate.
				</p>
			</div>
			<div class="grid w-[var(--control-width)] max-w-full grid-cols-2 gap-2">
				<label class="grid gap-1 text-xs text-muted" for="output-prefix">
					Before transcript
					<Select
						id="output-prefix"
						value={form.outputPrefix}
						onValueChange={(value) => form.setOutputPrefix(value)}
						options={TRANSCRIPT_BOUNDARY_OPTIONS}
						disabled={settings.locked}
						ariaLabel="Spacing before transcript"
					/>
				</label>
				<label class="grid gap-1 text-xs text-muted" for="output-suffix">
					After transcript
					<Select
						id="output-suffix"
						value={form.outputSuffix}
						onValueChange={(value) => form.setOutputSuffix(value)}
						options={TRANSCRIPT_BOUNDARY_OPTIONS}
						disabled={settings.locked}
						ariaLabel="Spacing after transcript"
					/>
				</label>
			</div>
		</SettingsRow>
		{#if form.pasteMethod !== 'none' && form.pasteMethod !== 'direct'}
			<SettingsRow>
				<div>
					<label for="paste-delay" class="row-title">Clipboard paste delay</label>
					<p class="row-note">Wait for the clipboard owner before sending the shortcut.</p>
				</div>
				<div class="flex w-[var(--control-width)] max-w-full items-center gap-2">
					<Input
						class="min-w-0 flex-1 font-mono tabular-nums"
						id="paste-delay"
						type="number"
						min="0"
						max="1000"
						disabled={settings.locked}
						value={form.pasteDelay}
						oninput={(event) => form.setPasteDelay(event.currentTarget.value)}
					/>
					<span class="text-sm text-muted">ms</span>
				</div>
			</SettingsRow>
		{/if}
	</SettingsPanel>
</SettingsSection>
