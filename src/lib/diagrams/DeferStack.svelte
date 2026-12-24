<script>
	import Diagram from '#lib/components/Diagram.svelte';
	const calls = ['defer 0', 'defer 1', 'defer 2'];
</script>

<Diagram title="Deferred calls run last in, first out" caption="Each <code>defer</code> pushes a call. They pop when the function returns or panics." w={540} h={170}>
	{#snippet children({ arrow, hot })}
		<text x="70" y="22" class="c s">function runs</text>
		<path d="M70 32V150" class="line" marker-end={arrow} />
		{#each calls as c, i}
			<rect x="180" y={112 - i * 42} width="150" height="34" rx="5" class="box" />
			<text x="255" y={134 - i * 42} class="c m">{c}</text>
			<path d="M76 {48 + i * 36}H120L172 {129 - i * 42}" class="line dash" marker-end={arrow} />
		{/each}
		{#each calls as _, i}
			<path d="M334 {45 + i * 42}H400" class="line-hot" marker-end={hot} />
			<text x="410" y={49 + i * 42} class="h b">runs {['first', 'second', 'third'][i]}</text>
		{/each}
	{/snippet}
</Diagram>
