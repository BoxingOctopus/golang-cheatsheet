<script>
	import Diagram from '#lib/components/Diagram.svelte';
	const cases = [
		{ code: 'var err error', type: 'nil', data: 'nil', is: 'err == nil', ok: true },
		{ code: 'err = (*MyErr)(nil)', type: '*MyErr', data: 'nil', is: 'err != nil (!)', ok: false },
		{ code: 'err = &MyErr{}', type: '*MyErr', data: '0xc0000…', is: 'err != nil', ok: true }
	];
</script>

<Diagram title="An interface value is a type and a value" caption="It equals <code>nil</code> only when both halves are nil. That’s the reason a nil pointer returned as an <code>error</code> isn’t a nil error." w={1060} h={176}>
	{#snippet children()}
		{#each cases as c, i}
			{@const x = 10 + i * 356}
			<text x={x + 160} y="22" class="c m">{c.code}</text>
			<rect {x} y="38" width="160" height="62" rx="5" class={c.type === 'nil' ? 'plain' : 'box'} />
			<rect x={x + 160} y="38" width="160" height="62" rx="5" class={c.data === 'nil' ? 'plain' : 'box'} />
			<text x={x + 80} y="60" class="c s">type</text>
			<text x={x + 240} y="60" class="c s">value</text>
			<text x={x + 80} y="84" class="c m b">{c.type}</text>
			<text x={x + 240} y="84" class="c m b">{c.data}</text>
			<rect x={x + 70} y="122" width="180" height="34" rx="17" class={c.ok ? 'good' : 'hot'} />
			<text x={x + 160} y="144" class="c m">{c.is}</text>
		{/each}
	{/snippet}
</Diagram>
