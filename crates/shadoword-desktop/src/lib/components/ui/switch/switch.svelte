<script lang="ts">
	import { Switch as SwitchPrimitive } from 'bits-ui';
	import { cn, type WithoutChildrenOrChild } from '$lib/utils.js';

	let {
		ref = $bindable(null),
		class: className,
		checked = $bindable(false),
		size = 'default',
		...restProps
	}: WithoutChildrenOrChild<SwitchPrimitive.RootProps> & {
		size?: 'sm' | 'default';
	} = $props();
</script>

<SwitchPrimitive.Root
	bind:ref
	bind:checked
	data-slot="switch"
	data-size={size}
	class={cn(
		'peer group/switch relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-md border border-muted bg-paper-3 p-0.5 transition-colors duration-(--dur-micro) after:absolute after:-inset-x-2 after:-inset-y-2.5 hover:not-disabled:border-ink disabled:cursor-not-allowed disabled:opacity-55 aria-invalid:border-error data-checked:border-ink data-checked:bg-ink data-disabled:cursor-not-allowed data-disabled:opacity-55',
		className
	)}
	{...restProps}
>
	<SwitchPrimitive.Thumb
		data-slot="switch-thumb"
		class="pointer-events-none relative z-10 block size-[18px] rounded-sm transition-transform duration-(--dur-micro) ease-out motion-reduce:transition-none data-checked:translate-x-5 data-checked:bg-paper-2 data-unchecked:translate-x-0 data-unchecked:bg-muted"
	/>
</SwitchPrimitive.Root>
