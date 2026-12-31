<script lang="ts">
	import CircleCheckIcon from '@lucide/svelte/icons/circle-check';
	import Loader2Icon from '@lucide/svelte/icons/loader-2';
	import OctagonXIcon from '@lucide/svelte/icons/octagon-x';
	import XIcon from '@lucide/svelte/icons/x';
	import { Toaster as Sonner, type ToasterProps as SonnerProps } from 'svelte-sonner';

	let { ...restProps }: SonnerProps = $props();
</script>

<Sonner
	theme="system"
	position="top-right"
	duration={4200}
	visibleToasts={4}
	gap={8}
	closeButton
	offset={{ top: '2.5rem', right: '1rem' }}
	mobileOffset={{ top: '2.5rem', right: '1rem', left: '1rem' }}
	toastOptions={{
		unstyled: true,
		classes: {
			toast:
				'grid w-[min(24rem,calc(100%-2rem))] grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3 rounded-card border border-muted bg-paper-2 p-3 shadow-lift data-[type=error]:border-error data-[type=error]:[&_[data-icon]]:text-error',
			icon: 'col-start-1 row-start-1 grid h-5 place-items-center text-success [&_svg]:size-4',
			content: 'col-start-2 row-start-1 grid min-w-0 gap-0.5',
			title: 'text-sm font-medium text-ink',
			description: 'text-sm leading-normal break-words text-muted',
			closeButton:
				'col-start-3 row-start-1 grid size-7 -mt-1 cursor-pointer place-items-center rounded-md border-0 bg-transparent text-muted hover:bg-paper-3 hover:text-ink [&_svg]:size-3.5'
		}
	}}
	{...restProps}
>
	{#snippet loadingIcon()}
		<Loader2Icon class="animate-spin motion-reduce:animate-none" />
	{/snippet}
	{#snippet successIcon()}
		<CircleCheckIcon />
	{/snippet}
	{#snippet errorIcon()}
		<OctagonXIcon />
	{/snippet}
	{#snippet closeIcon()}
		<XIcon />
	{/snippet}
</Sonner>
