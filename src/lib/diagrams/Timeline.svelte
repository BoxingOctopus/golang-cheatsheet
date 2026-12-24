<script>
	import Diagram from '#lib/components/Diagram.svelte';
	const rel = [
		['1.18', 'Mar 2022', ['generics', 'fuzzing', 'workspaces']],
		['1.21', 'Aug 2023', ['slices, maps', 'log/slog', 'min, max, clear']],
		['1.22', 'Feb 2024', ['per-loop vars', 'range over int', 'mux patterns']],
		['1.23', 'Aug 2024', ['range over func', 'iter, unique']],
		['1.24', 'Feb 2025', ['tool directive', 'b.Loop, os.Root', 'omitzero']],
		['1.25', 'Aug 2025', ['wg.Go', 'testing/synctest', 'cgroup CPU limits']],
		['1.26', 'Feb 2026', ['new(expr)', 'Green Tea GC', 'errors.AsType']],
		['1.27', 'Aug 2026', ['generic methods', 'encoding/json/v2', 'uuid']]
	];
</script>

<Diagram title="Go since generics" caption="A release about every six months. Each is supported until two newer ones are out, so right now that’s 1.26 and 1.27." w={1060} h={170}>
	{#snippet children({ arrow })}
		<path d="M10 62H1048" class="line" marker-end={arrow} />
		{#each rel as [v, date, items], i}
			{@const x = 66 + i * 128}
			<circle cx={x} cy="62" r="9" class={i > 5 ? 'hot' : 'box'} />
			<text {x} y="24" class="c b" font-size="17">{v}</text>
			<text {x} y="42" class="c s">{date}</text>
			{#each items as t, j}<text {x} y={94 + j * 20} class="c" font-size="12.5">{t}</text>{/each}
		{/each}
	{/snippet}
</Diagram>
