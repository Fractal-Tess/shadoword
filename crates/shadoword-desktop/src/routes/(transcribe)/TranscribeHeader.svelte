<script lang="ts">
	import { StatusIndicator } from '$lib/components/ui/status-indicator';
	import { cn } from '$lib/utils';
	import BlinkingSquares from '../_shell/BlinkingSquares.svelte';
	import { getTranscribeContext } from './state.svelte';
	import { MediaQuery } from 'svelte/reactivity';

	const context = getTranscribeContext();
	const narrow = new MediaQuery('max-width: 1199px');
	let title = $derived(context.surfaceTitle);
</script>

<header
	class={cn(
		'relative col-span-full flex items-center justify-between gap-8 overflow-hidden px-6 py-5 transition-colors duration-(--dur-short) ease-out max-[820px]:flex-col max-[820px]:items-start max-[820px]:gap-3 [@media(max-height:720px)]:py-3.5',
		context.app.recording ? 'bg-live' : 'bg-plate'
	)}
>
	<div class="relative z-(--z-raised) min-w-0">
		<h1 class="min-w-0 text-2xl text-plate-ink">{title}</h1>
		<p class={cn('mt-1 text-sm', context.app.recording ? 'text-plate-ink' : 'text-plate-muted')}>
			Private local speech to text, your self-hosted API, or direct OpenRouter transcription.
		</p>
	</div>
	<!-- The plate's own grid, lit cell by cell while the microphone is open. On a narrow window there
	     is no room beside the words, so it runs as a single row along the plate's foot. -->
	<div
		class="pointer-events-none absolute inset-y-0 right-40 left-[38rem] max-[1199px]:inset-x-0 max-[1199px]:top-auto max-[1199px]:h-[11px]"
		aria-hidden="true"
	>
		<BlinkingSquares
			fill
			active={context.app.recording}
			direction="right"
			gridSize={narrow.current ? 1 : 11}
			falloff={1.6}
			fadeStart={0.02}
			squareSize={0.62}
			minBrightness={0.35}
			twinkleSpeed={2}
			twinkleStrength={0.65}
			intensity={0.9}
			opacity={1}
		/>
	</div>
	<div class="relative z-(--z-raised) shrink-0">
		<StatusIndicator
			onPlate
			state={context.app.recording
				? 'ready'
				: context.app.processing
					? 'loading'
					: context.captureBlocked
						? 'offline'
						: context.mode === 'open_router' || context.app.overview?.status.model_loaded
							? 'ready'
							: 'warning'}
			label={context.app.recording
				? 'Recording'
				: context.app.processing
					? 'Finalizing'
					: context.captureBlocked
						? 'Action required'
						: context.mode === 'open_router'
							? 'Provider ready'
							: context.app.overview?.status.model_loaded
								? 'Model ready'
								: 'Loads on demand'}
		/>
	</div>
</header>
