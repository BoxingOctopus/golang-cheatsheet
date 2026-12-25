<script>
	// Renders a guide from its content file (src/lib/content): banner, filter, sections.
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { Button } from 'flowbite-svelte';
	import { ArrowRight } from '@lucide/svelte';
	import Banner from './Banner.svelte';
	import Seo from './Seo.svelte';
	import StickyBar from './StickyBar.svelte';
	import FilterInput from './FilterInput.svelte';
	import SectionLinks from './SectionLinks.svelte';
	import Callout from './Callout.svelte';
	import CodeCard, { cardSource, isWide } from './CodeCard.svelte';
	import CmdTable from './CmdTable.svelte';
	import { nav } from '#lib/site.js';

	/** @typedef {import('#lib/types.js').CardData} CardData */
	/** @typedef {import('#lib/types.js').Block} Block */
	/** @typedef {import('#lib/types.js').Section} Section */

	/** @type {{ guide: import('#lib/types.js').Guide, home?: boolean }} */
	let { guide, home = false } = $props();

	let query = $state('');
	let term = $derived(query.trim().toLowerCase());

	const strip = (/** @type {string} */ s) => s.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').toLowerCase();
	const has = (/** @type {string[]} */ ...parts) => !term || strip(parts.join(' ')).includes(term);
	// Code isn't HTML, so it's matched as it stands.
	const cardHas = (/** @type {CardData} */ c) => has(c.title, c.note ?? '') || cardSource(c).code.toLowerCase().includes(term);

	/** The part of a block that matches the filter, or null. @param {Block} b @returns {Block | null} */
	function match(b) {
		if ('cards' in b) {
			const cards = b.cards.filter(cardHas);
			return cards.length ? { cards } : null;
		}
		if ('table' in b) {
			const rows = b.table.rows.filter(([cmd, ...rest]) => cmd.toLowerCase().includes(term) || has(...rest));
			return rows.length ? { table: { heads: b.table.heads, rows } } : null;
		}
		if ('pairs' in b) {
			const pairs = b.pairs.filter((p) => has(p.title, p.why) || [p.bad, p.good].some((s) => cardHas({ title: '', sample: s })));
			return pairs.length ? { pairs } : null;
		}
		if ('diagrams' in b) return has(b.text) ? b : null;
		if ('about' in b) return has(b.about.what, ...b.about.why, ...b.about.not) ? b : null;
		return has(b.callout.title ?? '', b.callout.html) ? b : null;
	}

	/** Half-width cards pair up; an odd one out takes the full row. @param {CardData[]} cards */
	function layout(cards) {
		const halves = cards.filter((c) => !isWide(c));
		const odd = halves.length % 2 ? halves.at(-1) : undefined;
		return cards.map((card) => ({ card, wide: card === odd || isWide(card) }));
	}

	const count = (/** @type {Section[]} */ list) =>
		list.flatMap((s) => s.blocks).reduce((n, b) => n + ('cards' in b ? b.cards.length : 'table' in b ? b.table.rows.length : 'pairs' in b ? b.pairs.length : 'diagrams' in b ? b.diagrams.length : 0), 0);

	let shown = $derived(
		guide.sections
			.map((s) => ({ ...s, blocks: /** @type {Block[]} */ (s.blocks.map(match).filter(Boolean)) }))
			.filter((s) => s.blocks.length)
	);
	let total = $derived(count(guide.sections));
	let next = $derived(nav[(nav.findIndex((n) => n.path === page.url.pathname.replace(/(.)\/$/, '$1')) + 1) % nav.length]);
</script>

<Seo title={guide.title} description={guide.description} />

<Banner eyebrow={guide.eyebrow} title={guide.title} gopher={guide.gopher} tall={home}>
	{@html guide.lede}
	{#snippet actions()}
		{#if home}
			{#each nav.slice(1) as n (n.path)}
				<Button href={resolve(n.path)} size="sm" class="bg-[#052029] text-white hover:bg-[#0b3a49] focus-within:ring-white dark:bg-[#052029] dark:text-gray-50 dark:hover:bg-[#0b3a49]">{n.label}</Button>
			{/each}
		{/if}
	{/snippet}
</Banner>

<StickyBar>
	<FilterInput bind:value={query} placeholder="Filter this page, e.g. slice, append, map…" label="Filter this page" count={term ? `${count(shown)} of ${total}` : `${total} entries`} />
	<SectionLinks links={guide.sections.map((s) => [s.id, s.nav])} />
</StickyBar>

<div class="wrap">
	<main id="main">
		{#each shown as s (s.id)}
			<section class="section" id={s.id}>
				<h2 class="marked">{s.title}</h2>
				{#if s.intro && !term}<p class="intro">{@html s.intro}</p>{/if}
				{#each s.blocks as b, i (i)}
					{#if 'cards' in b}
						<div class="cards">{#each layout(b.cards) as { card, wide } (card.title)}<CodeCard {card} {wide} />{/each}</div>
					{:else if 'table' in b}
						<CmdTable {...b.table} />
					{:else if 'diagrams' in b}
						<div class={b.diagrams.length > 1 ? 'cards' : ''}>{#each b.diagrams as D, j (j)}<D />{/each}</div>
					{:else if 'pairs' in b}
						{#each b.pairs as p (p.title)}
							<div class="mt-3 grid gap-3">
								<div class="grid gap-1">
									<h3>{p.title}</h3>
									<p class="text-muted">{@html p.why}</p>
								</div>
								<div class="cards">
									<CodeCard card={{ title: 'Trap', sample: p.bad }} tone="bad" />
									<CodeCard card={{ title: 'Fix', sample: p.good }} tone="good" />
								</div>
							</div>
						{/each}
					{:else if 'about' in b}
						<div class="about">
							<p class="what">{@html b.about.what}</p>
							<div>
								<h3>Why you’d use it</h3>
								<ul>{#each b.about.why as item (item)}<li>{@html item}</li>{/each}</ul>
							</div>
							<div>
								<h3>When to pick something else</h3>
								<ul>{#each b.about.not as item (item)}<li>{@html item}</li>{/each}</ul>
							</div>
						</div>
					{:else}
						<Callout kind={b.callout.kind} title={b.callout.title}><p>{@html b.callout.html}</p></Callout>
					{/if}
				{/each}
			</section>
		{:else}
			<p class="empty">Nothing on this page matches “{query}”. Try another page from the menu.</p>
		{/each}
	</main>

	<a href={resolve(next.path)} class="next mt-14 flex items-center justify-between gap-4 rounded-(--radius) bg-primary-500 px-5 py-4 text-[#052029] no-underline hover:bg-primary-300">
		<span class="grid"><span class="text-sm">Next page</span><strong class="text-xl">{next.label}</strong><span class="text-sm">{next.blurb}</span></span>
		<ArrowRight size={28} aria-hidden="true" />
	</a>
</div>
