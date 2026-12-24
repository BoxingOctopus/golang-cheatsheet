<script>
	import Diagram from '#lib/components/Diagram.svelte';
	const rows = [
		['Handing data or work to another goroutine?', 'channel'],
		['Guarding fields of a shared struct?', 'sync.Mutex'],
		['One counter or flag?', 'sync/atomic'],
		['Waiting for a group to finish?', 'WaitGroup / errgroup'],
		['Telling goroutines to stop?', 'context']
	];
</script>

<Diagram title="Which tool?" caption="Pass ownership through channels. Protect shared state with a mutex. Both are good Go." w={540} h={256}>
	{#snippet children({ arrow })}
		{#each rows as [q, a], i}
			<text x="8" y={33 + i * 50} >{q}</text>
			<path d="M300 {28 + i * 50}H350" class="line" marker-end={arrow} />
			<rect x="358" y={10 + i * 50} width="174" height="36" rx="6" class={i === 0 ? 'good' : 'box'} />
			<text x="445" y={33 + i * 50} class="c m">{a}</text>
		{/each}
	{/snippet}
</Diagram>
