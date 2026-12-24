<script>
	import Diagram from '#lib/components/Diagram.svelte';
	const boxes = [['os.File', 'compressed bytes'], ['gzip.Reader', 'plain bytes'], ['bufio.Scanner', 'lines'], ['your loop', 'sc.Text()']];
</script>

<Diagram title="Readers stack like pipes" caption="Each one wraps the last and reads on demand, so a 10 GB file streams through a small buffer." w={1060} h={120}>
	{#snippet children({ arrow })}
		{#each boxes as [t, s], i}
			{@const x = 8 + i * 272}
			<rect {x} y="16" width="224" height="62" rx="6" class={i === 3 ? 'good' : 'box'} />
			<text x={x + 112} y="42" class="c m b">{t}</text>
			<text x={x + 112} y="63" class="c s">{s}</text>
			{#if i < 3}<path d="M{x + 228} 47H{x + 266}" class="line flow" marker-end={arrow} />{/if}
		{/each}
		<text x="256" y="106" class="c m s">gzip.NewReader(f)</text>
		<text x="528" y="106" class="c m s">bufio.NewScanner(zr)</text>
		<text x="800" y="106" class="c m s">sc.Scan()</text>
	{/snippet}
</Diagram>
