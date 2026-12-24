// Small syntax highlighter for the languages on this site: Go, go.mod and shell commands.
// Returns HTML: the input is escaped, then wrapped in <span class="hl-…"> tokens.

/** @param {string} s */
export const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const KEYWORDS = new Set(
	'break case chan const continue default defer else fallthrough for func go goto if import interface map package range return select struct switch type var'.split(' ')
);
const TYPES = new Set(
	'any bool byte comparable complex64 complex128 error float32 float64 int int8 int16 int32 int64 rune string uint uint8 uint16 uint32 uint64 uintptr'.split(' ')
);
const LITERALS = new Set(['true', 'false', 'nil', 'iota']);

const GO = /(?<com>\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(?<str>"(?:\\.|[^"\\\n])*"|`[^`]*`|'(?:\\.|[^'\\\n])+')|(?<num>\b\d[\w.]*)|(?<word>[\p{L}_][\p{L}\p{N}_]*)/gu;

/** @param {string} code */
export function highlightGo(code) {
	let out = '';
	let at = 0;
	for (const m of code.matchAll(GO)) {
		const { com, str, num, word } = /** @type {Record<string, string>} */ (m.groups);
		const end = m.index + m[0].length;
		let cls = com ? 'com' : str ? 'str' : num ? 'num' : '';
		if (word) {
			if (KEYWORDS.has(word)) cls = 'kw';
			else if (LITERALS.has(word)) cls = 'num';
			else if (code[end] === '(' && !TYPES.has(word)) cls = 'fn';
			else if (TYPES.has(word)) cls = 'type';
		}
		out += esc(code.slice(at, m.index)) + (cls ? `<span class="hl-${cls}">${esc(m[0])}</span>` : esc(m[0]));
		at = end;
	}
	return out + esc(code.slice(at));
}

const SHELL = /(?<com>(?<=^|\s)#[^\n]*)|(?<str>"[^"\n]*"|'[^'\n]*')|(?<flag>(?<=\s)--?[a-zA-Z][\w-]*)|(?<env>\b[A-Z][A-Z0-9_]+(?==))|(?<cmd>(?<=^|\n|&& |\| |^(?:\w+=\S+ )+)[a-z][\w-]*)/gm;

/** @param {string} code */
export function highlightShell(code) {
	let out = '';
	let at = 0;
	for (const m of code.matchAll(SHELL)) {
		const g = /** @type {Record<string, string>} */ (m.groups);
		const cls = g.com ? 'com' : g.str ? 'str' : g.flag ? 'flag' : g.env ? 'fn' : 'kw';
		out += esc(code.slice(at, m.index)) + `<span class="hl-${cls}">${esc(m[0])}</span>`;
		at = m.index + m[0].length;
	}
	return out + esc(code.slice(at));
}

const MOD = /(?<com>\/\/[^\n]*)|(?<kw>(?<=^|\n)(?:module|go|toolchain|require|replace|exclude|retract|tool|ignore)\b)|(?<num>\bv?\d+\.\d+[\w.+-]*)/g;

/** @param {string} code */
export function highlightMod(code) {
	return esc(code).replace(MOD, (all, com, kw) => `<span class="hl-${com ? 'com' : kw ? 'kw' : 'num'}">${all}</span>`);
}

/** @param {string} code @param {'go' | 'shell' | 'mod' | 'text'} [lang] */
export function highlight(code, lang = 'go') {
	return lang === 'go' ? highlightGo(code) : lang === 'shell' ? highlightShell(code) : lang === 'mod' ? highlightMod(code) : esc(code);
}
