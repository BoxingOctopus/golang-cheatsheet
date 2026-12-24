<script>
	import Diagram from '#lib/components/Diagram.svelte';
</script>

<Diagram title="Unbuffered: a handshake" caption="<code>make(chan T)</code>. Sender and receiver both wait until the other arrives, so a send also synchronizes them." w={540} h={150}>
	{#snippet children({ arrow })}
		<circle cx="70" cy="70" r="42" class="noted" /><text x="70" y="67" class="c b">sender</text><text x="70" y="85" class="c m s">ch &lt;- v</text>
		<circle cx="470" cy="70" r="42" class="good" /><text x="470" y="67" class="c b">receiver</text><text x="470" y="85" class="c m s">&lt;-ch</text>
		<path d="M114 70H420" class="line flow" marker-end={arrow} />
		<rect x="262" y="42" width="8" height="56" class="box" />
		<text x="266" y="126" class="c s">nothing is stored: the value goes straight across</text>
	{/snippet}
</Diagram>
