<script>
	import Diagram from '#lib/components/Diagram.svelte';
</script>

<Diagram title="What go get does" caption="Downloads come through a mirror and are checked against a public log, then against your own <code>go.sum</code> on every later build." w={1060} h={230}>
	{#snippet children({ arrow })}
		<rect x="10" y="30" width="210" height="56" rx="6" class="noted" /><text x="115" y="54" class="c m b">go get</text><text x="115" y="73" class="c m s">example.com/pkg@v1.4.0</text>
		<path d="M222 58H296" class="line flow" marker-end={arrow} />
		<rect x="304" y="30" width="210" height="56" rx="6" class="box" /><text x="409" y="54" class="c b">module proxy</text><text x="409" y="73" class="c m s">proxy.golang.org</text>
		<path d="M516 58H590" class="line flow" marker-end={arrow} />
		<rect x="598" y="30" width="210" height="56" rx="6" class="box" /><text x="703" y="54" class="c b">checksum database</text><text x="703" y="73" class="c m s">sum.golang.org</text>
		<path d="M703 88V142" class="line" marker-end={arrow} /><text x="715" y="118" class="s">hash matches</text>
		<rect x="598" y="150" width="210" height="60" rx="6" class="good" /><text x="703" y="176" class="c b">module cache</text><text x="703" y="195" class="c m s">$GOPATH/pkg/mod</text>
		<path d="M596 180H522" class="line" marker-end={arrow} />
		<rect x="304" y="150" width="210" height="60" rx="6" class="good" /><text x="409" y="176" class="c m b">go.mod + go.sum</text><text x="409" y="195" class="c s">commit both</text>
		<text x="830" y="54" class="b">Private code?</text>
		<text x="830" y="75" class="s">Set GOPRIVATE to skip</text>
		<text x="830" y="91" class="s">both for matching paths.</text>
	{/snippet}
</Diagram>
