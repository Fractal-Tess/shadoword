<script lang="ts">
	import type { DesktopAppState } from '$lib/app-state.svelte';
	import type { RuntimeConfigDto, WhisperGpuDeviceInfo } from '$lib/bindings';
	import PoolActiveUnits from './PoolActiveUnits.svelte';
	import PoolDrainingNotice from './PoolDrainingNotice.svelte';
	import PoolEditor from './PoolEditor.svelte';
	import PoolTelemetry from './PoolTelemetry.svelte';
	import { PoolDraftState, setPoolDraftContext } from './context.svelte';
	import { untrack } from 'svelte';

	let {
		app,
		runtime,
		gpuDevices
	}: {
		app: DesktopAppState;
		runtime: RuntimeConfigDto;
		gpuDevices: WhisperGpuDeviceInfo[];
	} = $props();

	const state = untrack(
		() =>
			new PoolDraftState({
				get app() {
					return app;
				},
				get runtime() {
					return runtime;
				},
				get gpuDevices() {
					return gpuDevices;
				}
			})
	);
	setPoolDraftContext(state);
</script>

<section class="grid gap-4" aria-labelledby="pool-title">
	<header class="flex items-end justify-between gap-4">
		<div>
			<h2 id="pool-title" class="text-xl">Execution pool</h2>
			<p class="mt-1 text-sm text-muted">
				Configure bounded workers without interrupting active transcription.
			</p>
		</div>
		<div class="flex items-baseline gap-2 text-sm text-muted">
			<span>Generation</span>
			<strong class="text-base text-ink tabular-nums">
				{state.poolStatus?.generation ?? runtime.generation ?? '—'}
			</strong>
		</div>
	</header>

	<div class="rounded-card border border-rule bg-paper-2 shadow-card">
		<PoolTelemetry />
		<PoolActiveUnits />
		<PoolDrainingNotice />
	</div>
	<PoolEditor />
</section>
