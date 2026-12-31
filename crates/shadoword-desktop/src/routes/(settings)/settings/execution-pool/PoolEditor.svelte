<script lang="ts">
	import PoolActions from './PoolActions.svelte';
	import PoolLimits from './PoolLimits.svelte';
	import PoolUnitList from './PoolUnitList.svelte';
</script>

<div class="rounded-card border border-rule bg-paper-2 shadow-card">
	<div class="border-b border-rule px-6 py-4 max-[800px]:px-4">
		<h3 class="text-lg">Worker topology</h3>
		<p class="mt-1 text-sm text-muted">
			Assign CPU and GPU workers, queue capacity, and concurrency for this runtime.
		</p>
	</div>

	<PoolUnitList />
	<PoolLimits />
	<PoolActions />
</div>
