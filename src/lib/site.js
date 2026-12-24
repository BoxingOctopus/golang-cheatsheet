/* global __SITE_URL__ */
// Site-wide metadata used by the navigation, <Seo>, the sitemap and robots.txt.

export const siteName = 'The Go Cheat Sheet';

/** The Go release the samples are tested with. Keep in step with samples/go.mod. */
export const goVersion = '1.27';

/** Absolute origin, e.g. "https://example.vercel.app", or '' when unknown (local dev). */
export const siteUrl = __SITE_URL__;

/** Social share image, served from /static. */
export const shareImage = {
	path: '/og-image.png',
	width: 1200,
	height: 630,
	alt: 'The Go Cheat Sheet: syntax, types, concurrency, standard library and tooling'
};

/** Every page, in reading order. */
export const nav = /** @type {const} */ ([
	{ path: '/', label: 'Cheat Sheet', blurb: 'Syntax, slices, maps, strings' },
	{ path: '/types', label: 'Types & Errors', blurb: 'Interfaces, generics, wrapping' },
	{ path: '/concurrency', label: 'Concurrency', blurb: 'Goroutines, channels, context' },
	{ path: '/stdlib', label: 'Standard Library', blurb: 'HTTP, JSON, files, testing' },
	{ path: '/tooling', label: 'Tooling & Modules', blurb: 'go commands, modules, builds' },
	{ path: '/gotchas', label: 'Gotchas & Versions', blurb: 'Classic traps, what’s new' }
]);

/** @param {string} path */
export const absolute = (path) => (siteUrl ? siteUrl + path : path);
