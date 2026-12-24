import { parseSamples } from './parse-samples.js';

// Every snippet, keyed "folder/name", e.g. "basics/maps". The Go files are compiled and
// tested in CI, so what the site shows is code that runs.
const files = /** @type {Record<string, string>} */ (
	import.meta.glob('../../samples/**/*.go', { query: '?raw', import: 'default', eager: true })
);

/** @type {Record<string, { code: string, output: string }>} */
const samples = {};
for (const [path, source] of Object.entries(files)) {
	const folder = path.split('/').at(-2);
	for (const [name, sample] of Object.entries(parseSamples(source))) samples[`${folder}/${name}`] = sample;
}

/** @param {string} key */
export function getSample(key) {
	const s = samples[key];
	if (!s) throw new Error(`No sample "${key}" in /samples`);
	return s;
}
