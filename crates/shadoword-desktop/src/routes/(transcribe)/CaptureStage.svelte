<script lang="ts">
	import CaptureCallout from './CaptureCallout.svelte';
	import CaptureControls from './CaptureControls.svelte';
	import StageReadout from './StageReadout.svelte';
	import { getTranscribeContext } from './state.svelte';

	const context = getTranscribeContext();
</script>

<section
	class="flex min-h-0 flex-col overflow-y-auto border-r border-edge max-[820px]:border-r-0 max-[820px]:border-b"
	aria-labelledby="capture-title"
>
	<CaptureControls />

	{#if context.captureBlocked}
		<CaptureCallout />
	{/if}

	<StageReadout />
</section>
