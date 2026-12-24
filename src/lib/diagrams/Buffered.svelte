<script>
	import Diagram from '#lib/components/Diagram.svelte';
</script>

<Diagram title="Buffered: a queue" caption="<code>make(chan T, 4)</code>. Sends wait only when it’s full, receives only when it’s empty." w={540} h={150}>
	{#snippet children({ arrow })}
		<circle cx="60" cy="70" r="42" class="noted" /><text x="60" y="75" class="c b">sender</text>
		<circle cx="480" cy="70" r="42" class="good" /><text x="480" y="75" class="c b">receiver</text>
		<path d="M104 70H150" class="line flow" marker-end={arrow} />
		{#each ['', 'v3', 'v2', 'v1'] as v, i}
			<rect x={158 + i * 56} y="46" width="52" height="48" rx="4" class={v ? 'box' : 'plain dash'} />
			<text x={184 + i * 56} y="75" class="c m">{v}</text>
		{/each}
		<path d="M384 70H430" class="line flow" marker-end={arrow} />
		<text x="268" y="126" class="c s">len 3, cap 4: one more send fits</text>
	{/snippet}
</Diagram>
