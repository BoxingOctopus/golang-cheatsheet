<script module>
	import { getSample } from '#lib/samples.js';

	/** @typedef {import('#lib/types.js').CardData} CardData */

	/** The code and output a card shows. @param {CardData} card */
	export const cardSource = (card) => (card.sample ? getSample(card.sample) : { code: card.code ?? '', output: '' });

	/** Cards with long lines take the full width. @param {CardData} card */
	export const isWide = (card) => card.wide ?? cardSource(card).code.split('\n').some((l) => l.replace(/\t/g, '    ').length > 72);
</script>

<script>
	import { Copy, Check } from '@lucide/svelte';
	import { copyText } from '#lib/copy.js';
	import { highlight } from '#lib/highlight.js';

	/** @type {{ card: CardData, wide?: boolean, tone?: 'bad' | 'good' }} */
	let { card, wide = false, tone } = $props();
	let source = $derived(cardSource(card));
	/** @type {HTMLElement | undefined} */
	let el = $state();
	let copied = $state(false);

	async function copy() {
		if (await copyText(source.code, el)) {
			copied = true;
			setTimeout(() => (copied = false), 1200);
		}
	}
</script>

<article class={['card', { wide }]}>
	<div class="card-head">
		<div class="mr-auto grid min-w-0 pb-1">
			<h3 class={tone === 'bad' ? 'text-warn' : tone === 'good' ? 'good' : 'text-fg'}>{card.title}</h3>
			{#if card.note}<p class="text-sm text-muted">{@html card.note}</p>{/if}
		</div>
		<button type="button" class="copy" onclick={copy} aria-label={copied ? 'Copied' : `Copy code: ${card.title}`}>
			{#if copied}<Check size={15} aria-hidden="true" /> Copied{:else}<Copy size={15} aria-hidden="true" /> Copy{/if}
		</button>
	</div>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex (scrolls sideways, so the keyboard needs to reach it) -->
	<pre class="code" tabindex="0"><code bind:this={el}>{@html highlight(source.code, card.lang)}</code></pre>
	{#if source.output}
		<div class="output"><span>Output</span><pre>{source.output}</pre></div>
	{/if}
</article>

<style>
	.output pre { min-width: 0; margin: 0; overflow-x: auto; font-family: var(--font-mono); font-size: 13.5px; line-height: 1.6; tab-size: 4; }
	.code:focus-visible { outline-offset: -3px; }
	.good { color: var(--good); }
	.output { display: flex; gap: 14px; align-items: baseline; padding: 9px 16px; background: #07191f; color: #d8edf3; }
	.output span { flex: none; font-size: 12px; font-weight: 600; color: #5dc9e2; }
</style>
