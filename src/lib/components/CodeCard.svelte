<script module>
	import { getSample } from '#lib/samples.js';

	/** @typedef {import('#lib/types.js').CardData} CardData */

	/** The code and output a card shows. @param {CardData} card */
	export const cardSource = (card) => (card.sample ? getSample(card.sample) : { code: card.code ?? '', output: '' });

	/** Cards with long lines take the full width. @param {CardData} card */
	export const isWide = (card) => card.wide ?? cardSource(card).code.split('\n').some((l) => l.replace(/\t/g, '    ').length > 72);
</script>

<script>
	import { Card, Button } from 'flowbite-svelte';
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

<Card class="h-full gap-0 overflow-hidden p-0 {wide ? 'wide' : ''}">
	<div class="flex items-start justify-between gap-3 px-4 pt-3 pb-3">
		<div class="grid min-w-0 gap-1">
			<h3 class={tone === 'bad' ? 'text-warn' : tone === 'good' ? 'good' : 'text-fg'}>{card.title}</h3>
			{#if card.note}<p class="text-sm text-muted">{@html card.note}</p>{/if}
		</div>
		<Button color="alternative" size="xs" class="shrink-0 p-1.5" onclick={copy} aria-label={copied ? 'Copied' : `Copy code: ${card.title}`} title="Copy">
			{#if copied}<Check size={14} aria-hidden="true" />{:else}<Copy size={14} aria-hidden="true" />{/if}
		</Button>
	</div>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex (scrolls sideways, so the keyboard needs to reach it) -->
	<pre class="slab" tabindex="0"><code bind:this={el}>{@html highlight(source.code, card.lang)}</code></pre>
	{#if source.output}
		<div class="output"><span>Output</span><pre>{source.output}</pre></div>
	{/if}
</Card>

<style>
	pre { margin: 0; overflow-x: auto; font-family: var(--font-mono); font-size: 13px; line-height: 1.6; tab-size: 4; }
	.slab { flex: 1; padding: 14px 16px; }
	.slab:focus-visible { outline: 2px solid var(--gopher); outline-offset: -2px; }
	.slab code { font-size: inherit; }
	.good { color: var(--good); }
	.output { display: flex; gap: 14px; align-items: baseline; padding: 9px 16px; background: #07191f; color: #d8edf3; }
	.output span { flex: none; font-size: 12px; font-weight: 600; color: #5dc9e2; }
	.output pre { min-width: 0; }
</style>
