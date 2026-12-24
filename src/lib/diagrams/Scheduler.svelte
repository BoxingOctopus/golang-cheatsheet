<script>
	import Diagram from '#lib/components/Diagram.svelte';
	const ps = [
		{ run: 'G1', queue: ['G4', 'G5', 'G6'] },
		{ run: 'G2', queue: ['G7'] },
		{ run: '', queue: [] }
	];
</script>

<Diagram title="How goroutines reach a CPU" caption="The scheduler puts many goroutines (G) onto a few OS threads (M). Each running thread holds a P, and there are <code>GOMAXPROCS</code> of those. A P with nothing left to run steals work from another." w={1060} h={300}>
	{#snippet children({ arrow, hot })}
		<text x="10" y="50" class="b">Run queues</text><text x="10" y="67" class="s">goroutines, waiting</text>
		<text x="10" y="142" class="b">P</text><text x="10" y="159" class="s">right to run Go code</text>
		<text x="10" y="210" class="b">M</text><text x="10" y="227" class="s">OS thread</text>
		<text x="10" y="274" class="b">CPU core</text>
		{#each ps as p, i}
			{@const x = 180 + i * 230}
			{#each p.queue as g, j}
				<circle cx={x + 26 + j * 52} cy="54" r="21" class="noted" />
				<text x={x + 26 + j * 52} y="59" class="c b">{g}</text>
			{/each}
			{#if p.queue.length}<path d="M{x + 80} 80V112" class="line" marker-end={arrow} />{:else}<text x={x + 80} y="58" class="c s">empty</text>{/if}
			<rect {x} y="118" width="160" height="52" rx="6" class="box" />
			<text x={x + 16} y="149" class="b">P{i}</text>
			<circle cx={x + 128} cy="144" r="19" class={p.run ? 'good' : 'plain dash'} />
			<text x={x + 128} y="149" class="c b">{p.run || '?'}</text>
			<path d="M{x + 80} 172V190" class="line" />
			<rect {x} y="192" width="160" height="38" rx="6" class="plain" />
			<text x={x + 80} y="216" class="c">M{i}</text>
			<path d="M{x + 80} 232V248" class="line" />
			<rect {x} y="250" width="160" height="38" rx="0" class="plain" />
			<text x={x + 80} y="274" class="c">core {i}</text>
		{/each}
		<path d="M330 28C420 2 700 2 708 112" class="line-hot flow" marker-end={hot} />
		<text x="560" y="14" class="h b">steals work</text>
		<rect x="880" y="28" width="170" height="142" rx="6" class="plain dash" />
		<text x="965" y="52" class="c b">Parked</text>
		<text x="965" y="70" class="c s">use no thread</text>
		<text x="965" y="98" class="c">channel, mutex</text>
		<text x="965" y="118" class="c">time.Sleep</text>
		<text x="965" y="138" class="c">network I/O</text>
		<text x="965" y="210" class="c s">A blocking syscall keeps its M;</text>
		<text x="965" y="226" class="c s">the P moves to another thread.</text>
	{/snippet}
</Diagram>
