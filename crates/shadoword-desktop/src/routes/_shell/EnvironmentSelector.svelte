<script lang="ts">
	import { Cpu, RadioTower } from '@lucide/svelte';
	import type { ServiceMode } from '$lib/bindings';
	import OpenRouterIcon from '$lib/components/icons/OpenRouterIcon.svelte';
	import { Button } from '$lib/components/ui/button';
	import { useDesktopShell } from '$lib/shell/desktop-shell-context';
	import { cn } from '$lib/utils';
	import { tick } from 'svelte';

	const shell = useDesktopShell();
	const environments = [
		{ mode: 'local', label: 'Local', lines: ['Local'] },
		{ mode: 'remote', label: 'Shadoword API', lines: ['Shadoword', 'API'] },
		{ mode: 'open_router', label: 'OpenRouter', lines: ['Open', 'Router'] }
	] satisfies Array<{
		mode: ServiceMode;
		label: string;
		lines: string[];
	}>;
	const environmentButtonClass = cn(
		'group/target h-9 w-full min-w-0 justify-start gap-3 px-2.5 text-ink focus-visible:relative focus-visible:z-(--z-raised)',
		'aria-checked:bg-ink aria-checked:disabled:opacity-100 aria-checked:text-paper-2 aria-checked:hover:not-disabled:bg-ink aria-checked:hover:not-disabled:text-paper-2',
		'max-[999px]:h-auto max-[999px]:min-h-14 max-[999px]:flex-col max-[999px]:justify-center max-[999px]:gap-1 max-[999px]:px-1 max-[999px]:py-1.5 [@media(max-height:720px)]:max-[999px]:min-h-12 [@media(max-height:720px)]:max-[999px]:gap-0.5 [@media(max-height:720px)]:max-[999px]:py-1'
	);

	const handleKeydown = async (event: KeyboardEvent, current: number) => {
		let next: number;
		if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
			next = (current + 1) % environments.length;
		} else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
			next = (current + environments.length - 1) % environments.length;
		} else if (event.key === 'Home') next = 0;
		else if (event.key === 'End') next = environments.length - 1;
		else return;
		event.preventDefault();
		await shell.selectEnvironment(environments[next].mode);
		await tick();
		document.querySelector<HTMLButtonElement>(`[data-environment="${shell.mode}"]`)?.focus();
	};
</script>

<div class="shrink-0">
	<div
		class="grid w-full gap-0.5 rounded-card border border-rule bg-paper-2 p-1 shadow-card"
		role="radiogroup"
		aria-label="Execution target"
	>
		{#each environments as environment, index (environment.mode)}
			<Button
				variant="ghost"
				role="radio"
				class={environmentButtonClass}
				aria-checked={shell.mode === environment.mode}
				tabindex={shell.mode === environment.mode || (shell.mode == null && index === 0) ? 0 : -1}
				data-environment={environment.mode}
				aria-label={environment.label}
				title={environment.label}
				disabled={shell.environmentLocked}
				onclick={() => shell.selectEnvironment(environment.mode)}
				onkeydown={(event) => void handleKeydown(event, index)}
			>
				{#if environment.mode === 'local'}
					<Cpu size={18} strokeWidth={1.9} aria-hidden="true" />
				{:else if environment.mode === 'remote'}
					<RadioTower size={18} strokeWidth={1.9} aria-hidden="true" />
				{:else}
					<OpenRouterIcon size={19} title="" />
				{/if}
				<span class="truncate max-[999px]:hidden">{environment.label}</span>
				<span class="hidden text-center text-xs leading-tight max-[999px]:grid">
					{#each environment.lines as line (line)}<span>{line}</span>{/each}
				</span>
			</Button>
		{/each}
	</div>
	<span class="sr-only" aria-live="polite">
		{shell.environmentMessage}
	</span>
</div>
