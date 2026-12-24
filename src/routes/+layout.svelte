<script>
	import '../app.css';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { ThemeProvider, Navbar, NavBrand, Button, Dropdown, DropdownItem, Footer } from 'flowbite-svelte';
	import { Menu, X, BookOpen, Shapes, Waypoints, Library, Wrench, TriangleAlert } from '@lucide/svelte';
	import ThemeToggle from '#lib/components/ThemeToggle.svelte';
	import { theme } from '#lib/flowbite-theme.js';
	import { nav, siteName } from '#lib/site.js';

	let { children } = $props();
	let menuOpen = $state(false);

	const icons = [BookOpen, Shapes, Waypoints, Library, Wrench, TriangleAlert];
	const links = nav.map((n, i) => ({ ...n, icon: icons[i] }));
	const link = 'text-accent underline underline-offset-2';
</script>

<ThemeProvider {theme}>
	<div class="wrap">
		<Navbar fluid class="bg-transparent px-0 py-3 sm:px-0 dark:bg-transparent" aria-label="Site">
			<NavBrand href={resolve('/')} class="gap-2.5 text-fg no-underline">
				<img src="/favicon.svg" alt="" width="26" height="26" />
				<span class="text-[15px] font-bold">{siteName}</span>
			</NavBrand>
			<div class="flex items-center gap-2">
				<ThemeToggle />
				<!-- Every page link lives in this menu, at all screen sizes. -->
				<Button color="alternative" size="xs" class="p-2" aria-label="Menu" title="Menu" aria-haspopup="menu" aria-expanded={menuOpen}>
					{#if menuOpen}<X size={18} aria-hidden="true" />{:else}<Menu size={18} aria-hidden="true" />{/if}
				</Button>
				<Dropdown bind:isOpen={menuOpen} simple placement="bottom-end" activeUrl={page.url.pathname} class="z-50 w-60">
					{#each links as n (n.path)}
						<DropdownItem href={resolve(n.path)} class="flex items-center gap-2" classes={{ active: 'flex items-center gap-2 font-semibold' }} onclick={() => (menuOpen = false)}>
							<n.icon size={15} aria-hidden="true" />
							{n.label}
						</DropdownItem>
					{/each}
				</Dropdown>
			</div>
		</Navbar>
	</div>

	{@render children()}

	<div class="wrap">
		<Footer class="mt-10 rounded-none border-t border-gray-200 bg-transparent px-0 py-4 text-xs text-muted shadow-none md:block md:px-0 md:py-4 dark:border-gray-700 dark:bg-transparent">
			<div class="mb-2 flex flex-wrap items-center gap-x-4 gap-y-2">
				<a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="license noopener" class="shrink-0">
					<img src="/cc-by-nc-sa.svg" alt="CC BY-NC-SA 4.0" width="100" height="35" />
				</a>
				<p class="max-w-none">
					<a href="https://boxingoctop.us" target="_blank" rel="noopener" class={link}>A Boxing Octopus Creative Project</a>.
					Licensed under <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="license noopener" class={link}>CC BY-NC-SA 4.0</a>, except for third-party artwork and fonts.
					Code samples: <a href="https://github.com/BoxingOctopus/golang-cheatsheet/blob/main/LICENSE-MIT" target="_blank" rel="noopener" class={link}>MIT</a>.
				</p>
			</div>
			<p class="max-w-none">
				Unofficial, and not affiliated with or endorsed by Google or the Go project. Go is a trademark of Google LLC.
				The Go gopher was designed by <a href="https://reneefrench.blogspot.com/" target="_blank" rel="noopener" class={link}>Renee French</a>
				and is licensed under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener" class={link}>CC BY 4.0</a>.
			</p>
		</Footer>
	</div>
</ThemeProvider>
