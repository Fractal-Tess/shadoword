<script lang="ts">
	import CustomModels from './CustomModels.svelte';
	import ModelCatalog from './ModelCatalog.svelte';
	import ModelNotice from './ModelNotice.svelte';
	import ModelsHeader from './ModelsHeader.svelte';
	import RuntimeBand from './RuntimeBand.svelte';
	import UnsupportedProvider from './UnsupportedProvider.svelte';
	import { ModelsState, setModelsContext } from './state.svelte';
	import { useDesktopShell } from '$lib/shell/desktop-shell-context';

	const state = new ModelsState(useDesktopShell().app);
	setModelsContext(state);
</script>

<svelte:head>
	<title>Models · Shadoword</title>
</svelte:head>

<div class="grid gap-6">
	<ModelsHeader />
	{#if state.mode === 'open_router'}
		<UnsupportedProvider />
	{:else}
		<ModelNotice />
		<div
			class="grid grid-cols-[minmax(0,1fr)_20rem] items-start gap-x-8 gap-y-8 max-[1199px]:grid-cols-1"
		>
			<div class="grid gap-8">
				<ModelCatalog />
				<CustomModels />
			</div>
			<RuntimeBand />
		</div>
	{/if}
</div>
