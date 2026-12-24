// Cuts the snippets shown on the site out of the Go files in /samples.
//
// Everything between "//show:NAME" and "//show:end" belongs to the snippet NAME. A name can
// appear several times in a file: the pieces are joined with a blank line, or directly when
// a piece carries on inside the same function. An "// Output:" comment, which `go test`
// checks, becomes the snippet's output panel.

/** @param {string[]} lines */
function dedent(lines) {
	const depth = Math.min(...lines.filter((l) => l.trim()).map((l) => /^\t*/.exec(l)?.[0].length ?? 0));
	return lines.map((l) => l.slice(depth));
}

/** @param {string[]} lines */
function trimBlank(lines) {
	let from = 0;
	let to = lines.length;
	while (from < to && !lines[from].trim()) from++;
	while (to > from && !lines[to - 1].trim()) to--;
	return lines.slice(from, to);
}

/**
 * @param {string} source
 * @returns {Record<string, { code: string, output: string }>}
 */
export function parseSamples(source) {
	/** @type {Map<string, string[][]>} */
	const pieces = new Map();
	/** @type {string[] | null} */
	let current = null;
	for (const line of source.split('\n')) {
		const mark = /^\s*\/\/show:(\w+)\s*$/.exec(line)?.[1];
		if (mark === 'end') current = null;
		else if (mark) {
			current = [];
			pieces.set(mark, [...(pieces.get(mark) ?? []), current]);
		} else current?.push(line);
	}

	/** @type {Record<string, { code: string, output: string }>} */
	const out = {};
	for (const [name, parts] of pieces) {
		let output = '';
		let code = '';
		let depth = 0;
		for (const part of parts) {
			let lines = trimBlank(part);
			const at = lines.findIndex((l) => /^\s*\/\/ (Unordered output|Output):/.test(l));
			if (at >= 0) {
				output = lines
					.slice(at)
					.map((l) => l.replace(/^\s*\/\/ ?/, ''))
					.join('\n')
					.replace(/^(Unordered output|Output):\s*/, '')
					.trimEnd();
				lines = trimBlank(lines.slice(0, at));
			}
			// A piece that opens by closing a bracket continues the one before it.
			const joins = code !== '' && /^\s*[)}]/.test(lines[0] ?? '');
			const text = (joins ? lines.map((l) => l.slice(depth)) : dedent(lines)).join('\n');
			if (!joins) depth = Math.min(...lines.filter((l) => l.trim()).map((l) => /^\t*/.exec(l)?.[0].length ?? 0));
			code += (code ? (joins ? '\n' : '\n\n') : '') + text;
		}
		out[name] = { code, output };
	}
	return out;
}
