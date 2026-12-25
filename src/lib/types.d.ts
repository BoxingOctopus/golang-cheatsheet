import type { Component } from 'svelte';

declare global {
	/** Absolute site origin, set in vite.config.js. */
	const __SITE_URL__: string;
}

/** A code sample. `sample` names a snippet in /samples, e.g. "basics/maps"; otherwise `code` holds the text. */
export interface CardData {
	title: string;
	note?: string;
	sample?: string;
	code?: string;
	lang?: 'go' | 'shell' | 'mod' | 'text';
	/** Full width. Left out, cards with long lines get it. */
	wide?: boolean;
}

export type Block =
	| { cards: CardData[] }
	/** The first cell of each row is plain code that copies on click; the rest are HTML. */
	| { table: { heads: string[]; rows: string[][] } }
	/** `text` is what the page filter matches against. */
	| { diagrams: Component[]; text: string }
	| { pairs: { title: string; why: string; bad: string; good: string }[] }
	/** What the thing is, why you'd use it, and when you wouldn't. HTML. */
	| { about: { what: string; why: string[]; not: string[] } }
	| { callout: { kind?: 'tip' | 'warn' | 'info'; title?: string; html: string } };

export interface Section {
	id: string;
	nav: string;
	title: string;
	intro?: string;
	blocks: Block[];
}

/** One page of the site. Text fields are trusted, hand-written HTML. */
export interface Guide {
	title: string;
	eyebrow: string;
	lede: string;
	description: string;
	gopher: string;
	sections: Section[];
}
