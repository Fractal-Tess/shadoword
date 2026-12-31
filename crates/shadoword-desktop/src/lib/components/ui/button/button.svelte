<script lang="ts" module>
	import { type VariantProps, tv } from 'tailwind-variants';
	import { cn, type WithElementRef } from '$lib/utils.js';
	import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';

	export const buttonVariants = tv({
		base: "group/button inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md border border-transparent text-sm font-medium whitespace-nowrap no-underline transition-[background-color,border-color,color,transform] duration-(--dur-micro) ease-out select-none active:not-disabled:not-aria-[haspopup]:translate-y-px disabled:cursor-not-allowed disabled:opacity-55 aria-disabled:cursor-not-allowed aria-disabled:opacity-55 aria-invalid:border-error motion-reduce:transition-colors motion-reduce:active:not-aria-[haspopup]:translate-y-0 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
		variants: {
			variant: {
				default: 'bg-ink text-paper-2 shadow-key-solid hover:not-disabled:bg-ink-2',
				outline:
					'border-rule bg-paper-2 text-ink shadow-key hover:not-disabled:border-muted aria-expanded:border-muted',
				secondary:
					'bg-paper-3 text-ink hover:not-disabled:bg-rule aria-expanded:bg-paper-3 aria-expanded:text-ink',
				ghost:
					'text-muted hover:not-disabled:bg-paper-3 hover:not-disabled:text-ink aria-expanded:bg-paper-3 aria-expanded:text-ink',
				destructive:
					'border-rule bg-paper-2 text-error shadow-key hover:not-disabled:border-error hover:not-disabled:bg-error-soft',
				record:
					'bg-accent text-accent-ink shadow-key-solid hover:not-disabled:bg-live aria-pressed:bg-ink aria-pressed:text-paper-2 aria-pressed:hover:not-disabled:bg-ink-2',
				link: 'text-ink underline-offset-4 hover:underline'
			},
			size: {
				default: 'h-9 gap-2 px-3.5',
				xs: "h-7 gap-1 px-2 text-xs [&_svg:not([class*='size-'])]:size-3.5",
				sm: "h-8 gap-1.5 px-3 [&_svg:not([class*='size-'])]:size-3.5",
				lg: 'h-10 gap-2 px-3.5',
				icon: 'size-9',
				'icon-xs': "size-7 [&_svg:not([class*='size-'])]:size-3.5",
				'icon-sm': 'size-8',
				'icon-lg': 'size-10',
				capture:
					"h-40 w-full rounded-card [@media(max-height:720px)]:h-24 [&_svg:not([class*='size-'])]:size-12 [@media(max-height:720px)]:[&_svg:not([class*='size-'])]:size-9"
			}
		},
		defaultVariants: {
			variant: 'default',
			size: 'default'
		}
	});

	export type ButtonVariant = VariantProps<typeof buttonVariants>['variant'];
	export type ButtonSize = VariantProps<typeof buttonVariants>['size'];

	export type ButtonProps = WithElementRef<HTMLButtonAttributes> &
		WithElementRef<HTMLAnchorAttributes> & {
			variant?: ButtonVariant;
			size?: ButtonSize;
		};
</script>

<script lang="ts">
	let {
		class: className,
		variant = 'default',
		size = 'default',
		ref = $bindable(null),
		href = undefined,
		type = 'button',
		disabled,
		children,
		...restProps
	}: ButtonProps = $props();
</script>

{#if href}
	<a
		bind:this={ref}
		data-slot="button"
		class={cn(buttonVariants({ variant, size }), className)}
		href={disabled ? undefined : href}
		aria-disabled={disabled}
		role={disabled ? 'link' : undefined}
		tabindex={disabled ? -1 : undefined}
		{...restProps}
	>
		{@render children?.()}
	</a>
{:else}
	<button
		bind:this={ref}
		data-slot="button"
		class={cn(buttonVariants({ variant, size }), className)}
		{type}
		{disabled}
		{...restProps}
	>
		{@render children?.()}
	</button>
{/if}
