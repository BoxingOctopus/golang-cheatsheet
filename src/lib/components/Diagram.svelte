<script>
	// Frame for an SVG diagram: caption, sizing and the arrowheads.
	// On narrow screens the drawing scrolls sideways instead of shrinking until it's unreadable.
	/** @type {{ title: string, caption: string, w: number, h: number, children: import('svelte').Snippet<[{ arrow: string, hot: string }]> }} */
	let { title, caption, w, h, children } = $props();
	const id = $props.id();
</script>

<figure class="grid h-full content-start gap-3 rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
	<figcaption class="grid gap-1">
		<h3>{title}</h3>
		<p class="text-sm text-muted">{@html caption}</p>
	</figcaption>
	<div class="overflow-x-auto">
		<svg class="d" viewBox="0 0 {w} {h}" role="img" aria-label={title} style="width:100%;min-width:{Math.round(w * 0.82)}px;max-width:{Math.round(w * 1.12)}px;margin-inline:auto;display:block">
			<defs>
				<marker id="{id}-a" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--accent)" /></marker>
				<marker id="{id}-h" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--hot)" /></marker>
			</defs>
			{@render children({ arrow: `url(#${id}-a)`, hot: `url(#${id}-h)` })}
		</svg>
	</div>
</figure>
