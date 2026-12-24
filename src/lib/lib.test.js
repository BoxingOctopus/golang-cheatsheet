import test from 'node:test';
import assert from 'node:assert/strict';
import { parseSamples } from './parse-samples.js';
import { highlight } from './highlight.js';

test('joins pieces, dedents and splits off the output', () => {
	const src = `package x

//show:a

type T int

//show:end

func Example_a() {
	hidden()
	//show:a
	if true {
		run()
	}
	// Output:
	// one
	//   two
	//show:end
}`;
	assert.deepEqual(parseSamples(src), {
		a: { code: 'type T int\n\nif true {\n\trun()\n}', output: 'one\n  two' }
	});
});

test('a piece that closes a bracket continues the previous one', () => {
	const src = '\t//show:a\n\tf(T{\n\t\tA: 1,\n\t\t//show:end\n\t\tB: 2,\n\t\t//show:a\n\t})\n\t//show:end';
	assert.equal(parseSamples(src).a.code, 'f(T{\n\tA: 1,\n})');
});

test('highlighting escapes HTML and keeps the text intact', () => {
	const code = 'ch <- "a&b" // <x>\nfor i := range 3 {}';
	const html = highlight(code);
	assert.ok(!/<(?!\/?span)/.test(html));
	const text = html.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
	assert.equal(text, code);
});

test('shell highlighting marks commands, flags and variables', () => {
	const html = highlight('GOOS=linux go build -o app # note', 'shell');
	assert.match(html, /hl-fn">GOOS/);
	assert.match(html, /hl-flag">-o/);
	assert.match(html, /hl-com"># note/);
});
