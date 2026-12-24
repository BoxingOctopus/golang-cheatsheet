<script>
	import Diagram from '#lib/components/Diagram.svelte';
	const layers = [
		['start server: …', 'fmt.Errorf("start server: %w", err)'],
		['load config: …', 'fmt.Errorf("load config: %w", err)'],
		['line 12: unexpected }', '&ParseError{Line: 12, …}']
	];
</script>

<Diagram title="Wrapping builds a chain" caption="<code>%w</code> links each error to its cause. <code>errors.Is</code> and <code>errors.AsType</code> walk the links until something matches." w={540} h={226}>
	{#snippet children({ arrow })}
		{#each layers as [msg, how], i}
			<rect x="10" y={10 + i * 74} width="330" height="50" rx="5" class={i === 2 ? 'hot' : 'box'} />
			<text x="24" y={31 + i * 74} class="b">{msg}</text>
			<text x="24" y={49 + i * 74} class="m s">{how}</text>
			{#if i < 2}
				<path d="M170 {62 + i * 74}V{80 + i * 74}" class="line" marker-end={arrow} />
				<text x="182" y={75 + i * 74} class="s">Unwrap()</text>
			{/if}
		{/each}
		<path d="M440 40V176H348" class="line flow" marker-end={arrow} />
		<text x="440" y="18" class="c b">AsType</text>
		<text x="440" y="33" class="c m s">[*ParseError]</text>
		<text x="452" y="112" class="s">no, no…</text>
		<text x="452" y="180" class="g b">found it</text>
	{/snippet}
</Diagram>
