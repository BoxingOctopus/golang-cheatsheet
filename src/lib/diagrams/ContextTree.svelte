<script>
	import Diagram from '#lib/components/Diagram.svelte';
</script>

<Diagram title="Cancellation flows down" caption="Canceling a context cancels everything derived from it. Parents and siblings carry on." w={540} h={256}>
	{#snippet children({ arrow, hot })}
		<rect x="170" y="8" width="200" height="38" rx="6" class="box" /><text x="270" y="32" class="c m">Background()</text>
		<path d="M230 48L140 84" class="line" marker-end={arrow} />
		<path d="M310 48L400 84" class="line" marker-end={arrow} />
		<rect x="30" y="90" width="200" height="46" rx="6" class="hot" /><text x="130" y="110" class="c m">WithTimeout(2s)</text><text x="130" y="127" class="c h b">time’s up</text>
		<rect x="310" y="90" width="200" height="46" rx="6" class="good" /><text x="410" y="110" class="c m">WithCancel</text><text x="410" y="127" class="c g b">still running</text>
		<path d="M95 138L75 182" class="line-hot flow" marker-end={hot} />
		<path d="M165 138L190 182" class="line-hot flow" marker-end={hot} />
		<rect x="10" y="188" width="120" height="44" rx="6" class="hot" /><text x="70" y="207" class="c">DB query</text><text x="70" y="224" class="c h b">canceled</text>
		<rect x="142" y="188" width="120" height="44" rx="6" class="hot" /><text x="202" y="207" class="c">HTTP call</text><text x="202" y="224" class="c h b">canceled</text>
		<path d="M410 138V182" class="line" marker-end={arrow} />
		<rect x="350" y="188" width="120" height="44" rx="6" class="good" /><text x="410" y="207" class="c">cache fill</text><text x="410" y="224" class="c g b">still running</text>
	{/snippet}
</Diagram>
