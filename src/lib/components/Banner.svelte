<script>
	// Page title on a Gopher Blue slab with a gopher on the right, sitting in its burrow rings.
	/** @type {{ eyebrow: string, title: string, gopher: string, tall?: boolean, children: import('svelte').Snippet, actions?: import('svelte').Snippet }} */
	let { eyebrow, title, gopher, tall = false, children, actions } = $props();
</script>

<header class={['banner', { tall }]}>
	<div class="wrap inner">
		<div class="text">
			<div class="eyebrow">{eyebrow}</div>
			<h1>{title}</h1>
			<p class="lede">{@render children()}</p>
			{#if actions}<div class="mt-3 flex flex-wrap gap-2">{@render actions()}</div>{/if}
		</div>
		<div class="rings" aria-hidden="true"></div>
		<img class="gopher" src="/gophers/{gopher}.svg" alt="" />
	</div>
</header>

<style>
	.banner { position: relative; overflow: hidden; background: var(--gopher); color: var(--ink); }
	.inner { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: end; gap: 32px; }
	.text { position: relative; z-index: 1; display: grid; gap: 12px; padding-block: 44px; min-width: 0; }
	.tall .text { padding-block: 48px 52px; }
	.eyebrow { font-family: var(--font-mono); font-size: 13px; font-weight: 700; }
	.lede { font-size: 17px; line-height: 1.5; max-width: 58ch; }
	.lede :global(code) { background: rgb(255 255 255 / 0.35); }
	.lede :global(a) { color: inherit; }
	.gopher { position: relative; align-self: end; height: 210px; width: auto; max-width: 340px; margin-bottom: 14px; }
	.tall .gopher { height: 300px; }

	/* Zero-sized and centred on the gopher, so the rings never add to the layout. */
	.rings { position: absolute; right: 120px; bottom: 110px; }
	.tall .rings { bottom: 160px; }
	.rings::before { content: ''; position: absolute; width: 900px; height: 900px; translate: -50% -50%; border-radius: 50%; background: repeating-radial-gradient(circle, transparent 0 62px, #5dc9e2 62px 74px); opacity: 0.45; mask: radial-gradient(circle, #000 35%, transparent 70%); }

	@media (max-width: 720px) {
		.inner { grid-template-columns: minmax(0, 1fr); gap: 0; }
		.text, .tall .text { padding-block: 28px; }
		.gopher, .tall .gopher { position: absolute; right: 16px; top: 16px; height: 76px; max-width: 130px; margin: 0; }
		.rings, .tall .rings { right: 60px; top: 58px; bottom: auto; }
		.rings::before { width: 480px; height: 480px; }
		.text, .tall .text { padding-top: 16px; }
		/* The eyebrow shares its row with the gopher; the title starts below both. */
		.eyebrow { display: flex; align-items: center; min-height: 76px; max-width: calc(100% - 140px); }
	}
</style>
