<script>
	import Diagram from '#lib/components/Diagram.svelte';
	const targets = [['linux/arm64', 'app'], ['darwin/arm64', 'app'], ['windows/amd64', 'app.exe'], ['js/wasm', 'app.wasm']];
</script>

<Diagram title="One codebase, a binary per platform" caption="Set <code>GOOS</code> and <code>GOARCH</code> and build from any machine. <code>go tool dist list</code> prints every pair." w={1060} h={230}>
	{#snippet children({ arrow })}
		<rect x="10" y="50" width="200" height="54" rx="6" class="noted" /><text x="110" y="73" class="c b">your packages</text><text x="110" y="92" class="c m s">*.go, go.mod</text>
		<rect x="10" y="124" width="200" height="54" rx="6" class="noted" /><text x="110" y="147" class="c b">dependencies</text><text x="110" y="166" class="c s">from the module cache</text>
		<path d="M212 77C260 77 260 105 296 108" class="line" marker-end={arrow} />
		<path d="M212 151C260 151 260 125 296 121" class="line" marker-end={arrow} />
		<rect x="304" y="78" width="200" height="72" rx="6" class="box" /><text x="404" y="109" class="c m b">go build</text><text x="404" y="130" class="c s">compile, cache, link</text>
		{#each targets as [t, f], i}
			{@const y = 34 + i * 54}
			<path d="M506 114C580 114 580 {y} 634 {y}" class="line flow" marker-end={arrow} />
			<rect x="642" y={y - 21} width="230" height="42" rx="6" class="good" />
			<text x="658" y={y + 5} class="m">{t}</text>
			<text x="858" y={y + 5} class="e m s">{f}</text>
		{/each}
		<text x="892" y="100" class="b">No runtime to install</text>
		<text x="892" y="120" class="s">Copy the file and run it.</text>
	{/snippet}
</Diagram>
