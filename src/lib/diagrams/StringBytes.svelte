<script>
	import Diagram from '#lib/components/Diagram.svelte';
	const bytes = ['47', '6f', '20', 'e4', 'b8', '96'];
	const runes = [['G', 0, 1], ['o', 1, 1], ['␣', 2, 1], ['世', 3, 3]];
</script>

<Diagram title="A string is bytes, a character may be several" caption={'<code>len("Go 世")</code> is 6. Ranging over it gives 4 runes, at byte indexes 0, 1, 2 and 3.'} w={540} h={170}>
	{#snippet children()}
		<text x="8" y="44" class="b">runes</text>
		<text x="8" y="104" class="b">bytes</text>
		<text x="8" y="146" class="s">index</text>
		{#each runes as [r, at, n]}
			{@const x = 70 + Number(at) * 76}
			{@const w = Number(n) * 76 - 8}
			<rect {x} y="20" width={w} height="38" rx="5" class={n === 3 ? 'hot' : 'box'} />
			<text x={x + w / 2} y="45" class="c b" font-size="18">{r}</text>
		{/each}
		{#each bytes as b, i}
			<rect x={70 + i * 76} y="80" width="68" height="38" rx="5" class={i > 2 ? 'hot' : 'box'} />
			<text x={104 + i * 76} y="104" class="c m">0x{b}</text>
			<text x={104 + i * 76} y="146" class="c m s">{i}</text>
		{/each}
	{/snippet}
</Diagram>
