<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import { Select } from '$lib/components/ui/select';
	import SettingsRow from '../SettingsRow.svelte';
	import { getSettingsContext } from '../_state/context.svelte';
	import { SHORTCUT_MODE_OPTIONS } from '../_state/options';

	const settings = getSettingsContext();
	const form = settings.form;
</script>

<SettingsRow>
	<div>
		<label for="shortcut-key" class="row-title">Global shortcut</label>
		<p class="row-note">
			Registered globally by the native desktop host when this shortcut changes.
		</p>
	</div>
	<Button
		id="shortcut-key"
		variant={form.shortcutCapturing ? 'default' : 'outline'}
		class="w-[var(--control-width)] max-w-full justify-start border-muted px-3 font-mono shadow-none"
		disabled={settings.locked}
		onclick={() => form.toggleShortcutCapture()}
		aria-pressed={form.shortcutCapturing}
	>
		{form.shortcutCapturing ? 'Press shortcut…' : form.shortcut}
	</Button>
</SettingsRow>
{#if form.shortcutError || settings.app.hotkeyError}
	<SettingsRow class="grid-cols-1 text-sm text-error" role="alert">
		<span>{form.shortcutError || settings.app.hotkeyError}</span>
	</SettingsRow>
{/if}
<SettingsRow>
	<div>
		<label for="shortcut-mode" class="row-title">Shortcut behavior</label>
		<p class="row-note">Hold to speak or press once to toggle capture.</p>
	</div>
	<Select
		id="shortcut-mode"
		class="w-[var(--control-width)] max-w-full"
		value={form.shortcutMode}
		onValueChange={(value) => form.setShortcutMode(value)}
		options={SHORTCUT_MODE_OPTIONS}
		disabled={settings.locked}
		ariaLabel="Shortcut behavior"
	/>
</SettingsRow>
