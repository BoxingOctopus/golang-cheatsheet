import Timeline from '#lib/diagrams/Timeline.svelte';
import InterfaceValue from '#lib/diagrams/InterfaceValue.svelte';

/** @type {import('#lib/types.js').Guide} */
export const guide = {
	title: 'Gotchas & Versions',
	eyebrow: 'It compiled. It’s still wrong.',
	lede: 'The traps nearly everyone hits once, each next to its fix. Then what changed in recent releases.',
	description: 'Common Go mistakes with fixes: nil interfaces, slice aliasing, shadowed errors, nil maps and more, plus what is new in recent Go versions.',
	gopher: 'pink',
	sections: [
		{
			id: 'nil', nav: 'nil', title: 'nil That Isn’t',
			blocks: [
				{ pairs: [{ title: 'A nil pointer in an interface isn’t nil', why: 'The interface remembers the type, so it no longer equals <code>nil</code>. Return <code>error</code>, not a concrete error type, and return a literal <code>nil</code>.', bad: 'gotchas/nilbad', good: 'gotchas/nilgood' }] },
				{ diagrams: [InterfaceValue], text: 'interface value type nil pointer err' },
				{ pairs: [{ title: 'Writing to a nil map panics', why: 'Unlike slices, where <code>append</code> to nil is fine, a map has to be made first. Watch for map fields in structs.', bad: 'gotchas/nilmapbad', good: 'gotchas/nilmapgood' }] }
			]
		},
		{
			id: 'sharing', nav: 'Copies & Sharing', title: 'Copies & Sharing',
			blocks: [{ pairs: [
				{ title: 'append can overwrite another slice', why: 'A sub-slice keeps the original’s spare capacity. Try it in the <a href="/#slices">slice lab</a>.', bad: 'gotchas/aliasbad', good: 'gotchas/aliasgood' },
				{ title: 'range gives you copies', why: 'Change elements through the index.', bad: 'gotchas/rangebad', good: 'gotchas/rangegood' }
			] }]
		},
		{
			id: 'scope', nav: 'Scope & defer', title: 'Scope & defer',
			blocks: [{ pairs: [
				{ title: ':= makes a new variable in an inner block', why: 'The usual victim is <code>err</code>, or a result you meant to keep.', bad: 'gotchas/shadowbad', good: 'gotchas/shadowgood' },
				{ title: 'Deferred arguments are evaluated right away', why: 'Only the call waits. Wrap it in a function to read values at the end. The same goes for <code>defer log(time.Since(start))</code>.', bad: 'gotchas/deferbad', good: 'gotchas/defergood' }
			] }]
		},
		{
			id: 'values', nav: 'Values', title: 'Numbers, Time & JSON',
			blocks: [{ pairs: [
				{ title: 'Integer division truncates', why: 'Convert before dividing, not after.', bad: 'gotchas/divbad', good: 'gotchas/divgood' },
				{ title: 'Compare times with Equal', why: '<code>==</code> also compares the location and the monotonic clock reading.', bad: 'gotchas/timebad', good: 'gotchas/timegood' },
				{ title: 'JSON ignores lowercase fields', why: 'No error, just missing data. Export the field and name it with a tag.', bad: 'gotchas/jsonbad', good: 'gotchas/jsongood' }
			] }]
		},
		{
			id: 'quick', nav: 'Quick List', title: 'A Few More',
			blocks: [{ table: { heads: ['Trap', 'What to know'], rows: [
				['for _, v := range items { go func() { use(v) }() }', 'Fixed in Go 1.22: each pass gets its own <code>v</code>. Modules whose <code>go.mod</code> says 1.21 or older still share one'],
				['for { f, _ := os.Open(p); defer f.Close() }', 'Defers run when the <em>function</em> ends, so files pile up. Move the body into a function'],
				['s[0] on a string', 'A byte, not a character'],
				['var mu sync.Mutex; mu2 := mu', 'Copying a used lock breaks it. <code>go vet</code> catches this'],
				['http.Get(url)', 'The default client has no timeout. Set one'],
				['if x := f(); x == 0.3', 'Floats are rarely exact. Compare with a tolerance'],
				['for k := range m', 'A different order every run, on purpose'],
				['switch { case a: ... break }', '<code>break</code> leaves the switch, not the loop around it. Use a label']
			] } }]
		},
		{
			id: 'versions', nav: 'Versions', title: 'What’s New, Version by Version',
			blocks: [
				{ diagrams: [Timeline], text: 'timeline release version 1.18 1.21 1.22 1.23 1.24 1.25 1.26 1.27 history supported' },
				{ table: { heads: ['Now you can write', 'Instead of', 'Since'], rows: [
					['list.Map(f)', '<code>MapList(list, f)</code>: methods couldn’t have type parameters', '1.27'],
					['uuid.New()', 'A third-party UUID package', '1.27'],
					['p := new(30)', '<code>v := 30; p := &amp;v</code>', '1.26'],
					['e, ok := errors.AsType[*E](err)', '<code>var e *E; ok := errors.As(err, &amp;e)</code>', '1.26'],
					['wg.Go(func() { … })', '<code>wg.Add(1); go func() { defer wg.Done(); … }()</code>', '1.25'],
					['synctest.Test(t, func(t *testing.T) { … })', '<code>time.Sleep</code> in tests, and hoping', '1.25'],
					['for b.Loop() { … }', '<code>for i := 0; i &lt; b.N; i++ { … }</code>', '1.24'],
					['for p := range strings.SplitSeq(s, ",")', '<code>for _, p := range strings.Split(s, ",")</code>', '1.24'],
					['slices.Sorted(maps.Keys(m))', 'Collecting the keys in a loop, then sorting', '1.23'],
					['for i := range 10', '<code>for i := 0; i &lt; 10; i++</code>', '1.22'],
					['mux.HandleFunc("GET /users/{id}", h)', 'A router package', '1.22'],
					['min(a, b)', '<code>if a &lt; b { return a }; return b</code>', '1.21'],
					['slices.SortFunc(s, compare)', '<code>sort.Slice(s, func(i, j int) bool { … })</code>', '1.21']
				] } },
				{ callout: { kind: 'tip', html: 'You don’t have to hunt for these by hand. <code>go fix ./...</code> modernizes a lot of them for you, as far as your <code>go.mod</code> version allows. Full details are in the <a href="https://go.dev/doc/devel/release" target="_blank" rel="noopener">release notes</a>.' } }
			]
		}
	]
};
