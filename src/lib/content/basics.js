import StringBytes from '#lib/diagrams/StringBytes.svelte';
import DeferStack from '#lib/diagrams/DeferStack.svelte';
import SliceLab from '#lib/diagrams/SliceLab.svelte';
import { goVersion } from '#lib/site.js';

/** @type {import('#lib/types.js').Guide} */
export const guide = {
	title: 'The Go Cheat Sheet',
	eyebrow: `Go ${goVersion} quick reference`,
	lede: 'The syntax you look up most, with code you can copy. Every sample is compiled, and every output panel is checked by <code>go test</code>.',
	description: 'A quick reference for Go: syntax, slices, maps, strings, functions and iterators, with tested code samples and diagrams.',
	gopher: 'happy',
	sections: [
		{
			id: 'what-and-why', nav: 'What & why', title: 'What Is Go, and Why Use It?',
			blocks: [
				{ about: {
					what: 'Go is a small, compiled language that came out of Google, made for servers and command-line tools that a whole team works on. It builds in seconds to a single file you can copy to a machine and run, and doing many things at once is part of the language.',
					why: [
						'<strong>It’s small.</strong> You can learn the syntax in a weekend. Other people’s Go looks like yours, because <code>gofmt</code> settles the arguments.',
						'<strong>Concurrency is built in.</strong> Put <code>go</code> in front of a call and it runs alongside. Goroutines are cheap enough to have thousands.',
						'<strong>Shipping is copying a file.</strong> One binary, nothing to install next to it, and you can build it for another system from your own.',
						'<strong>The standard library goes far.</strong> A web server, JSON, tests and profiling, before you add a dependency. Docker, Kubernetes and Terraform are all written in Go.'
					],
					not: [
						'<strong>You need every last drop of speed.</strong> Go has a garbage collector. <a href="https://rust.cheatsheets.boxingoctopus.io">Rust</a> doesn’t, and makes you work for it.',
						'<strong>You’re exploring data or training models.</strong> The libraries for that are in <a href="https://python.cheatsheets.boxingoctopus.io">Python</a>.',
						'<strong>It runs in the browser.</strong> Go can compile to WebAssembly, but the downloads are big. Use <a href="https://typescript.cheatsheets.boxingoctopus.io">TypeScript</a>.',
						'<strong>You want a clever type system.</strong> Go keeps its types plain on purpose. <a href="https://rust.cheatsheets.boxingoctopus.io">Rust</a> and <a href="https://typescript.cheatsheets.boxingoctopus.io">TypeScript</a> can say much more.'
					]
				} }
			]
		},
		{
			id: 'start', nav: 'Start', title: 'Start Here',
			blocks: [
				{ cards: [
					{ title: 'Hello, world', note: 'Execution starts at <code>main</code> in package <code>main</code>. Source files are UTF-8.', sample: 'hello/hello' },
					{ title: 'From nothing to running', note: '<code>go run</code> compiles to a temporary place and runs it. <code>go build</code> leaves you a binary.', lang: 'shell', code: 'mkdir hello && cd hello\ngo mod init example.com/hello\n# write main.go, then:\ngo run .\ngo build -o hello .\n./hello' }
				] },
				{ callout: { kind: 'tip', title: 'Capital letters are the access modifier', html: 'A name that starts with an uppercase letter is exported from its package: <code>fmt.Println</code>. Lowercase names stay private to the package. That goes for functions, types, struct fields, methods and constants.' } }
			]
		},
		{
			id: 'vars', nav: 'Variables', title: 'Variables, Constants & Types',
			blocks: [
				{ cards: [
					{ title: 'Declaring variables', note: 'Unused local variables and unused imports are compile errors.', sample: 'basics/variables' },
					{ title: 'Constants and iota', note: '<code>iota</code> counts up from 0 inside a <code>const</code> block, and the expression repeats.', sample: 'basics/constants' },
					{ title: 'Conversions', note: 'Numeric types never mix on their own, not even <code>int</code> and <code>int64</code>.', sample: 'basics/conversions' },
					{ title: 'Pointers', note: 'No pointer arithmetic, and returning a pointer to a local variable is safe.', sample: 'basics/newexpr' }
				] },
				{ table: { heads: ['Type', 'What it is', 'Zero value'], rows: [
					['bool', 'true or false', '<code>false</code>'],
					['int, uint', '64 bits wide on 64-bit systems. Use <code>int</code> unless you have a reason not to', '<code>0</code>'],
					['int8 … int64, uint8 … uint64', 'Fixed sizes, for file formats, protocols and packing', '<code>0</code>'],
					['float64, float32', 'IEEE 754. Not for money', '<code>0</code>'],
					['byte', 'Another name for <code>uint8</code>', '<code>0</code>'],
					['rune', 'Another name for <code>int32</code>: one Unicode code point', '<code>0</code>'],
					['string', 'Read-only bytes, usually UTF-8', '<code>""</code>'],
					['[3]int', 'Array: the length is part of the type, and assignment copies it', '<code>[0 0 0]</code>'],
					['[]int', 'Slice: a view of an array', '<code>nil</code>, fine to append to'],
					['map[string]int', 'Hash map', '<code>nil</code>, fine to read, panics on write'],
					['*T, func(), chan T, any', 'Pointers, functions, channels and interfaces', '<code>nil</code>']
				] } }
			]
		},
		{
			id: 'flow', nav: 'Control Flow', title: 'Control Flow',
			blocks: [{ cards: [
				{ title: 'if, with a setup statement', sample: 'basics/if' },
				{ title: 'switch', note: 'Cases don’t fall through, and one case can list several values.', sample: 'basics/switch' },
				{ title: 'for is the only loop', sample: 'basics/for' },
				{ title: 'Labels', note: 'For leaving nested loops, or a loop from inside <code>select</code> or <code>switch</code>.', sample: 'basics/labels' }
			] }]
		},
		{
			id: 'funcs', nav: 'Functions', title: 'Functions & defer',
			blocks: [
				{ cards: [
					{ title: 'Results, errors and variadics', sample: 'basics/functions' },
					{ title: 'Closures', sample: 'basics/closures' },
					{ title: 'defer: clean up next to the open', note: 'Check the error first, then defer.', sample: 'basics/deferfile' },
					{ title: 'defer order', sample: 'basics/defer' }
				] },
				{ diagrams: [DeferStack], text: 'deferred calls run last in, first out stack' }
			]
		},
		{
			id: 'slices', nav: 'Slices', title: 'Slices',
			intro: 'The workhorse collection. Most surprises come from two slices sharing one array.',
			blocks: [
				{ diagrams: [SliceLab], text: 'slice lab append backing array len cap header share copy' },
				{ cards: [
					{ title: 'Slice basics', sample: 'basics/slices' },
					{ title: 'The slices package', sample: 'basics/slicespkg' }
				] },
				{ table: { heads: ['Expression', 'Result'], rows: [
					['s[i:j]', 'Elements i up to, not including, j. Shares the array'],
					['s[i:j:k]', 'Same, with capacity limited to k − i, so the next append past it copies'],
					['s = append(s, x)', 'Add to the end. Keep the result: the array may have moved'],
					['n := copy(dst, src)', 'Copies the shorter of the two lengths'],
					['clear(s)', 'Sets every element to its zero value. The length stays'],
					['s = s[:0]', 'Empty it but keep the memory for reuse'],
					['s = slices.Grow(s, n)', 'Make room for n more up front'],
					['for c := range slices.Chunk(s, 100)', 'Walk it in batches of 100']
				] } }
			]
		},
		{
			id: 'maps', nav: 'Maps', title: 'Maps',
			blocks: [{ cards: [
				{ title: 'Map basics', note: 'Iteration order is random on purpose. Sort the keys if it matters.', sample: 'basics/maps' },
				{ title: 'Counting', sample: 'basics/wordcount' },
				{ title: 'Sets', note: '<code>map[string]bool</code> also works and reads better: <code>if seen[w]</code>.', sample: 'basics/sets' }
			] }, { callout: { kind: 'warn', title: 'Maps aren’t safe for concurrent writes', html: 'One goroutine writing while another reads or writes can crash the whole program. Guard the map with a <a href="/concurrency#shared">mutex</a>.' } }]
		},
		{
			id: 'strings', nav: 'Strings', title: 'Strings, Bytes & Runes',
			blocks: [
				{ diagrams: [StringBytes], text: 'string bytes runes utf-8 character len' },
				{ cards: [
					{ title: 'Length and indexing', sample: 'basics/strings' },
					{ title: 'Building strings', sample: 'basics/builder' }
				] }
			]
		},
		{
			id: 'iterators', nav: 'Iterators', title: 'Iterators',
			intro: 'Since Go 1.23, <code>for range</code> works on functions. <code>slices</code>, <code>maps</code> and <code>strings</code> all speak <code>iter.Seq</code>.',
			blocks: [{ cards: [{ title: 'Write one, range over it', sample: 'basics/iterators', wide: true }] }]
		}
	]
};
