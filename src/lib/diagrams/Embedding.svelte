<script>
	import Diagram from '#lib/components/Diagram.svelte';
</script>

<Diagram title="Embedding promotes, it doesn’t inherit" caption="<code>Server</code> has a <code>Logger</code> inside it. Calls are forwarded to that inner value, which knows nothing about the server." w={540} h={226}>
	{#snippet children({ arrow })}
		<rect x="230" y="14" width="296" height="196" rx="7" class="box" />
		<text x="246" y="38" class="b">Server</text>
		<text x="246" y="62" class="m">Addr string</text>
		<rect x="250" y="82" width="256" height="112" rx="6" class="noted" />
		<text x="266" y="106" class="b">Logger</text>
		<text x="266" y="130" class="m">prefix string</text>
		<text x="266" y="166" class="m">Log(msg)</text>
		<text x="10" y="90" class="m">s.Log("hi")</text>
		<text x="10" y="166" class="m">s.Logger.Log("hi")</text>
		<path d="M100 86H180V152L258 160" class="line flow" marker-end={arrow} />
		<path d="M156 162H258" class="line" marker-end={arrow} />
		<text x="108" y="78" class="s">promoted</text>
	{/snippet}
</Diagram>
