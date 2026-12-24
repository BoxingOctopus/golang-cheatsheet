<script>
	import '../app.css';
	import { resolve } from '$app/paths';
	import { ThemeProvider } from 'flowbite-svelte';
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	import { theme } from '#lib/flowbite-theme.js';
	import { nav, siteName } from '#lib/site.js';

	let { children } = $props();

	const links = nav.slice(1).map((n) => ({ href: resolve(n.path), label: n.label }));
</script>

<ThemeProvider {theme}>
	<div class="site">
		<a class="skip-link" href="#main">Skip to content</a>

		<SiteHeader name={siteName} {links}>
			{#snippet mark()}<img src="/favicon.svg" alt="" width="26" height="26" />{/snippet}
		</SiteHeader>

		{@render children()}

		<footer class="site-footer">
			<div class="wrap">
				<div>
					<a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="license noopener">
						<img src="/cc-by-nc-sa.svg" alt="CC BY-NC-SA 4.0" width="100" height="35" />
					</a>
					<p>
						<a href="https://boxingoctop.us" target="_blank" rel="noopener">A Boxing Octopus Creative Project</a>.
						Licensed under <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="license noopener">CC BY-NC-SA 4.0</a>, except for third-party artwork and fonts.
						Code samples: <a href="/LICENSE-MIT.txt" target="_blank" rel="noopener">MIT</a>.
					</p>
				</div>
				<p class="trademark">
					Unofficial, and not affiliated with or endorsed by Google or the Go project. Go is a trademark of Google LLC.
					The Go gopher was designed by <a href="https://reneefrench.blogspot.com/" target="_blank" rel="noopener">Renee French</a>
					and is licensed under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>.
				</p>
			</div>
		</footer>
	</div>
</ThemeProvider>
