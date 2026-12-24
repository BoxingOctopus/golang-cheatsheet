<script>
	import Diagram from '#lib/components/Diagram.svelte';
	const ys = [40, 115, 190];
</script>

<Diagram title="Fan out, fan in" caption="Workers all receive from one channel, so whoever is free takes the next job. They share an output channel, which is closed once every worker has finished." w={1060} h={250}>
	{#snippet children({ arrow })}
		<rect x="10" y="90" width="130" height="50" rx="6" class="noted" /><text x="75" y="120" class="c b">jobs</text>
		<path d="M142 115H198" class="line flow" marker-end={arrow} />
		<rect x="206" y="90" width="150" height="50" rx="25" class="box" /><text x="281" y="120" class="c m">in chan int</text>
		{#each ys as y, i}
			<path d="M358 115C400 115 400 {y} 436 {y}" class="line flow" marker-end={arrow} />
			<rect x="444" y={y - 24} width="150" height="48" rx="6" class="good" />
			<text x="519" y={y + 5} class="c b">worker {i + 1}</text>
			<path d="M596 {y}C640 {y} 640 115 676 115" class="line flow" marker-end={arrow} />
		{/each}
		<rect x="684" y="90" width="150" height="50" rx="25" class="box" /><text x="759" y="120" class="c m">out chan int</text>
		<path d="M836 115H892" class="line flow" marker-end={arrow} />
		<rect x="900" y="90" width="150" height="50" rx="6" class="noted" /><text x="975" y="120" class="c b">collect</text>
		<text x="281" y="166" class="c s">1. close(in) after the last job</text>
		<text x="519" y="240" class="c s">2. each worker’s range loop ends</text>
		<text x="759" y="166" class="c s">3. wg.Wait(), then close(out)</text>
	{/snippet}
</Diagram>
