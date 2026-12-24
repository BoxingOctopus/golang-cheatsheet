<script>
	import Diagram from '#lib/components/Diagram.svelte';
	const parts = [['01', 'month', 1], ['/02', 'day', 2], ['03', 'hour', 3], [':04', 'minute', 4], [':05', 'second', 5], ['PM', 'am/pm', ''], ["'06", 'year', 6], ['-0700', 'zone', 7]];
	const xs = [14, 118, 252, 356, 460, 564, 698, 832];
</script>

<Diagram title="The reference time counts to seven" caption="Layouts aren’t <code>YYYY-MM-DD</code> codes. You write how <em>this</em> moment would look: 1, 2, 3, 4, 5, 6, 7." w={960} h={120}>
	{#snippet children()}
		{#each parts as [t, name, n], i}
			<rect x={xs[i]} y="14" width={i === 7 ? 114 : 96} height="48" rx="5" class={n ? 'box' : 'plain'} />
			<text x={xs[i] + (i === 7 ? 57 : 48)} y="46" class="c m b" font-size="21">{t}</text>
			<text x={xs[i] + (i === 7 ? 57 : 48)} y="82" class="c s">{name}</text>
			<text x={xs[i] + (i === 7 ? 57 : 48)} y="106" class="c h b" font-size="16">{n}</text>
		{/each}
	{/snippet}
</Diagram>
