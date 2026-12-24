<script>
	import Diagram from '#lib/components/Diagram.svelte';
	const boxes = [
		{ t: 'Client', s: 'GET /users/42', c: 'noted' },
		{ t: 'http.Server', s: 'a goroutine per connection', c: 'box' },
		{ t: 'Middleware', s: 'logging, auth, recovery', c: 'box' },
		{ t: 'ServeMux', s: 'matches GET /users/{id}', c: 'box' },
		{ t: 'Handler', s: 'r.PathValue("id") → 42', c: 'good' }
	];
</script>

<Diagram title="A request’s way through net/http" caption="Everything past the server is an <code>http.Handler</code>, so the pieces nest in any order." w={1060} h={140}>
	{#snippet children({ arrow })}
		{#each boxes as b, i}
			{@const x = 6 + i * 214}
			<rect {x} y="20" width="188" height="70" rx="6" class={b.c} />
			<text x={x + 94} y="50" class="c b">{b.t}</text>
			<text x={x + 94} y="72" class="c s">{b.s}</text>
			{#if i < 4}<path d="M{x + 190} 45H{x + 211}" class="line" marker-end={arrow} /><path d="M{x + 213} 68H{x + 192}" class="line" marker-end={arrow} />{/if}
		{/each}
		<text x="530" y="122" class="c s">Requests go right, responses come back left. Code before next.ServeHTTP runs on the way in, code after it on the way out.</text>
	{/snippet}
</Diagram>
