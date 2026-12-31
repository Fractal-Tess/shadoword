<script lang="ts">
	import CaptureStage from './CaptureStage.svelte';
	import TranscriptSurface from './TranscriptSurface.svelte';
	import TranscribeHeader from './TranscribeHeader.svelte';
	import { TranscribeState, setTranscribeContext } from './state.svelte';
	import { useDesktopShell } from '$lib/shell/desktop-shell-context';

	setTranscribeContext(new TranscribeState(useDesktopShell()));
</script>

<svelte:head>
	<title>Transcribe · Shadoword</title>
</svelte:head>

<!-- One open page: the plate says what the microphone is doing, the left leaf holds the key and the
     facts of this capture, the right leaf is where the words land. -->
<div
	class="grid min-h-[28rem] flex-1 grid-cols-[19rem_minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)] overflow-hidden rounded-[var(--radius-entry)] bg-paper-2 shadow-lift outline outline-edge max-[820px]:grid-cols-1 max-[820px]:grid-rows-[auto_auto_minmax(20rem,1fr)] max-[820px]:overflow-visible"
>
	<TranscribeHeader />
	<CaptureStage />
	<TranscriptSurface />
</div>
