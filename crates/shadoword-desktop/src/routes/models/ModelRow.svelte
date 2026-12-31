<script lang="ts">
	import { Check, CloudDownload, Trash2, X } from '@lucide/svelte';
	import { Dialog } from 'bits-ui';
	import type { ModelInfoDto } from '$lib/bindings';
	import { Badge } from '$lib/components/ui/badge';
	import { Button, buttonVariants } from '$lib/components/ui/button';
	import { Progress } from '$lib/components/ui/progress';
	import { downloadPercent, formatBytes } from '$lib/display';
	import { cn } from '$lib/utils';
	import { getModelsContext } from './state.svelte';

	let { model }: { model: ModelInfoDto } = $props();
	const context = getModelsContext();
	let download = $derived(context.app.downloads[model.id]);
	let deleteDialogOpen = $state(false);
	let selected = $derived(context.selectedId === model.id);

	function deleteModel() {
		deleteDialogOpen = false;
		void context.app.deleteModel(model.id);
	}
</script>

<article
	class={cn(
		'grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-6 gap-y-3 border-t border-rule px-6 py-5 first:rounded-t-card first:border-t-0 last:rounded-b-card max-[820px]:px-4',
		selected && 'bg-paper-3'
	)}
>
	<div class="min-w-0">
		<div class="flex flex-wrap items-center gap-2">
			<h3 class="text-lg">{model.name}</h3>
			{#if model.recommended}<Badge variant="outline">Recommended</Badge>{/if}
			{#if selected}
				<Badge><Check aria-hidden="true" />Selected</Badge>
			{/if}
		</div>
		<p class="mt-1 text-sm text-ink-2">{model.description}</p>
		<div class="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted">
			<span class="tabular-nums">{formatBytes(model.size_bytes)}</span>
			<span>
				{model.installed
					? 'Installed'
					: context.mode === 'remote'
						? 'Not on API'
						: 'Not on this machine'}
			</span>
		</div>
		{#if download && (download.state === 'queued' || download.state === 'running')}
			<div class="mt-3 flex max-w-80 items-center gap-3 text-xs text-ink">
				<Progress value={downloadPercent(download)} aria-label={`Downloading ${model.name}`} />
				<span class="tabular-nums">{downloadPercent(download)}%</span>
				<span>{download.state}</span>
			</div>
		{/if}
	</div>
	<div class="flex w-40 flex-col items-stretch gap-2">
		{#if context.app.downloadWatching[model.id]}
			<Button
				variant="outline"
				size="sm"
				onclick={() => context.app.stopWatchingDownload(model.id)}
			>
				<X />Stop watching
			</Button>
		{:else if model.installed}
			<Button
				variant={selected ? 'ghost' : 'outline'}
				size="sm"
				disabled={selected || context.controlsLocked}
				onclick={() => context.app.selectModel(model.id)}
			>
				{selected ? 'In use' : context.mode === 'remote' ? 'Select on API' : 'Select locally'}
			</Button>
			{#if !selected}
				<Dialog.Root bind:open={deleteDialogOpen}>
					<Dialog.Trigger
						class={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'hover:text-error')}
						disabled={context.controlsLocked}
						aria-label={`Delete ${model.name}`}
					>
						<Trash2 />Delete
					</Dialog.Trigger>
					<Dialog.Portal>
						<Dialog.Overlay
							class="fixed inset-0 isolate z-(--z-modal) bg-scrim duration-100 motion-reduce:animate-none data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0"
						/>
						<Dialog.Content
							class="fixed top-1/2 left-1/2 z-(--z-modal) grid w-full max-w-[min(26rem,calc(100%-2rem))] -translate-x-1/2 -translate-y-1/2 gap-6 rounded-card border border-rule bg-paper-2 p-6 text-ink shadow-lift duration-100 outline-none motion-reduce:animate-none data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0"
						>
							<div>
								<Dialog.Title class="font-display text-xl font-semibold">
									Delete {model.name}?
								</Dialog.Title>
								<Dialog.Description class="mt-2 text-sm leading-relaxed text-ink-2">
									This removes the model weights from {context.mode === 'remote'
										? 'the Shadoword API host'
										: 'this machine'}. Download them again to restore the model.
								</Dialog.Description>
							</div>
							<div class="flex justify-end gap-2">
								<Dialog.Close class={buttonVariants({ variant: 'outline' })}>
									Keep model
								</Dialog.Close>
								<Button
									variant="destructive"
									class="border-error bg-error text-paper-2 hover:not-disabled:bg-ink"
									onclick={deleteModel}
								>
									<Trash2 />Delete model
								</Button>
							</div>
						</Dialog.Content>
					</Dialog.Portal>
				</Dialog.Root>
			{/if}
		{:else}
			<Button
				variant="outline"
				size="sm"
				disabled={context.controlsLocked}
				onclick={() => context.app.startDownload(model.id)}
			>
				<CloudDownload />
				{context.mode === 'remote' ? 'Download to API' : 'Download'}
			</Button>
		{/if}
	</div>
</article>
