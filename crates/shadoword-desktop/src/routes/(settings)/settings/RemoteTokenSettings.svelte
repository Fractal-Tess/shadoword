<script lang="ts">
	import { Check, Copy, RefreshCw, Trash2 } from '@lucide/svelte';
	import { Badge } from '$lib/components/ui/badge';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Select } from '$lib/components/ui/select';
	import SettingsRow from '../SettingsRow.svelte';
	import { getSettingsContext } from '../_state/context.svelte';
	import { cn } from '$lib/utils';

	const settings = getSettingsContext();
	const tokens = settings.remoteTokens;
	const rowClass = 'grid-cols-[minmax(0,1fr)_var(--control-width)] max-[800px]:grid-cols-1';
	const roleOptions = [
		{ value: 'user', label: 'User', detail: 'Transcribe audio only' },
		{ value: 'admin', label: 'Admin', detail: 'Transcribe and manage the daemon' }
	] as const;

	// The daemon refuses to revoke its last admin token, so the button is disabled
	// rather than left to fail: the rule is easier to read as a greyed control than
	// as an error that only appears after the operator has committed to the action.
	let adminCount = $derived(tokens.tokens.filter((token) => token.role === 'admin').length);
</script>

<SettingsRow class="grid-cols-1">
	<div class="flex flex-wrap items-center justify-between gap-3">
		<div>
			<span class="row-title">Daemon tokens</span>
			<p class="row-note">
				Issued and revoked on the connected daemon. Changes apply without a restart.
			</p>
		</div>
		<Button
			variant="outline"
			size="sm"
			onclick={() => void tokens.load()}
			disabled={settings.locked || tokens.busy}
			aria-busy={tokens.busy}
		>
			<span class={cn('inline-flex', tokens.busy && 'animate-spin motion-reduce:animate-none')}>
				<RefreshCw />
			</span>
			{tokens.loaded ? 'Refresh' : 'Load tokens'}
		</Button>
	</div>
</SettingsRow>

{#if tokens.loaded}
	<SettingsRow class="grid-cols-1 py-1">
		{#if tokens.tokens.length > 0}
			<ul class="divide-y divide-rule">
				{#each tokens.tokens as token (token.name)}
					<li class="flex items-center gap-3 py-2">
						<span class="min-w-0 truncate font-mono text-sm text-ink">{token.name}</span>
						<Badge variant="outline">{token.role === 'admin' ? 'Admin' : 'User'}</Badge>
						<Button
							variant="ghost"
							size="icon-sm"
							class="ml-auto"
							onclick={() => void tokens.revoke(token.name)}
							disabled={settings.locked ||
								tokens.busy ||
								(token.role === 'admin' && adminCount === 1)}
							aria-label={token.role === 'admin' && adminCount === 1
								? `Cannot revoke ${token.name}: it is the last admin token`
								: `Revoke ${token.name}`}
						>
							<Trash2 />
						</Button>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="py-3 text-sm text-ink">
				This daemon has no tokens. It accepts every caller that can reach it.
			</p>
		{/if}
	</SettingsRow>

	<SettingsRow class={cn(rowClass, 'items-start')}>
		<div>
			<label for="token-name" class="row-title">Issue a token</label>
			<p class="row-note">The secret is shown once. The daemon keeps only a hash of it.</p>
		</div>
		<div class="grid w-[var(--control-width)] max-w-full min-w-0 gap-2">
			<Input
				id="token-name"
				value={tokens.name}
				placeholder="Token name"
				disabled={settings.locked || tokens.busy}
				oninput={(event) => (tokens.name = event.currentTarget.value)}
			/>
			<Select
				value={tokens.role}
				options={roleOptions}
				disabled={settings.locked || tokens.busy}
				ariaLabel="Token role"
				onValueChange={(value) => (tokens.role = value === 'admin' ? 'admin' : 'user')}
			/>
			<Button
				variant="outline"
				onclick={() => void tokens.create()}
				disabled={settings.locked || !tokens.canCreate}
			>
				Issue token
			</Button>
		</div>
	</SettingsRow>
{/if}

{#if tokens.issued}
	<SettingsRow class="grid-cols-1 bg-paper-3 last:rounded-b-card">
		<div class="flex flex-wrap items-center justify-between gap-3">
			<strong class="row-title">
				Copy {tokens.issued.name} now. It is not shown again.
			</strong>
			<div class="flex gap-2">
				<Button size="sm" onclick={() => void tokens.copyIssued()}>
					{#if tokens.copied}<Check />Copied{:else}<Copy />Copy{/if}
				</Button>
				<Button variant="ghost" size="sm" onclick={() => tokens.dismissIssued()}>Dismiss</Button>
			</div>
		</div>
		<code class="text-sm wrap-anywhere text-ink">
			{tokens.issued.token}
		</code>
	</SettingsRow>
{/if}

{#if tokens.error}
	<SettingsRow class="grid-cols-1">
		<span class="text-sm text-error" role="alert">{tokens.error}</span>
	</SettingsRow>
{/if}
