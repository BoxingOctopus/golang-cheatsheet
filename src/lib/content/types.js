import InterfaceValue from '#lib/diagrams/InterfaceValue.svelte';
import ErrorChain from '#lib/diagrams/ErrorChain.svelte';
import Embedding from '#lib/diagrams/Embedding.svelte';

/** @type {import('#lib/types.js').Guide} */
export const guide = {
	title: 'Types & Errors',
	eyebrow: 'Structs, methods, interfaces, generics',
	lede: 'Go has no classes, no inheritance and no exceptions. Here’s what you use instead.',
	description: 'Go structs, methods, embedding, interfaces, type switches, generics, error wrapping, panics and functional options, with tested samples.',
	gopher: 'graduate-colorized',
	sections: [
		{
			id: 'structs', nav: 'Structs', title: 'Structs & Methods',
			blocks: [
				{ cards: [
					{ title: 'Structs', sample: 'types/structs' },
					{ title: 'Methods', note: 'Any type you define can have them, not only structs.', sample: 'types/methods' }
				] },
				{ table: { heads: ['Receiver', 'Choose it when'], rows: [
					['func (c *Counter) Inc()', 'The method changes the value, the struct is large, or it holds a mutex. If one method needs a pointer, give them all one'],
					['func (p Point) Dist()', 'Small, immutable values, such as coordinates or <code>time.Time</code>']
				] } },
				{ cards: [{ title: 'Embedding', sample: 'types/embedding' }] },
				{ diagrams: [Embedding], text: 'embedding promotes server logger forwarded inherit' }
			]
		},
		{
			id: 'interfaces', nav: 'Interfaces', title: 'Interfaces',
			intro: 'Satisfied implicitly. Keep them small, and define them where they’re used, not next to the type that implements them.',
			blocks: [
				{ cards: [
					{ title: 'Implementing an interface', sample: 'types/interfaces' },
					{ title: 'Type switches and assertions', sample: 'types/typeswitch' },
					{ title: 'Enums that print their name', sample: 'types/enum' }
				] },
				{ diagrams: [InterfaceValue], text: 'interface value type nil pointer err' },
				{ table: { heads: ['Interface', 'Methods', 'What you get'], rows: [
					['error', '<code>Error() string</code>', 'It can be returned as an error'],
					['fmt.Stringer', '<code>String() string</code>', '<code>fmt</code> prints it your way'],
					['io.Reader', '<code>Read([]byte) (int, error)</code>', 'Works with everything that consumes bytes'],
					['io.Writer', '<code>Write([]byte) (int, error)</code>', '<code>fmt.Fprintf</code>, encoders and loggers can write to it'],
					['io.Closer', '<code>Close() error</code>', 'Callers know to <code>defer x.Close()</code>'],
					['http.Handler', '<code>ServeHTTP(w, r)</code>', 'It can answer web requests'],
					['json.Marshaler', '<code>MarshalJSON() ([]byte, error)</code>', 'Custom JSON'],
					['sort.Interface', '<code>Len, Less, Swap</code>', 'Older code. Prefer <code>slices.SortFunc</code>']
				] } }
			]
		},
		{
			id: 'generics', nav: 'Generics', title: 'Generics',
			blocks: [
				{ cards: [
					{ title: 'Generic functions', note: 'Type arguments are usually inferred from the call.', sample: 'types/genericfunc' },
					{ title: 'Generic types', sample: 'types/generictype' },
					{ title: 'Generic methods', note: 'New in Go 1.27. Interface methods still can’t have type parameters.', sample: 'types/genericmethod' },
					{ title: 'Constraints from the library', sample: 'types/constraint' }
				] },
				{ table: { heads: ['Constraint', 'Allows'], rows: [
					['any', 'Every type. You can store and pass values, not compare or add them'],
					['comparable', 'Types that support <code>==</code>, so also map keys'],
					['cmp.Ordered', 'Integers, floats and strings: anything with <code>&lt;</code>'],
					['interface{ ~int | ~string }', 'Those types and any type defined from them'],
					['interface{ String() string }', 'Any type with that method']
				] } },
				{ callout: { kind: 'tip', html: 'If the function only calls methods, take an interface. Reach for generics when the same code should work on many element types, as in containers and slice helpers.' } }
			]
		},
		{
			id: 'errors', nav: 'Errors', title: 'Errors',
			intro: 'Errors are values. Handle one or return it with context, but not both, or you’ll log the same failure five times.',
			blocks: [
				{ cards: [
					{ title: 'Sentinels and wrapping', sample: 'types/wrap' },
					{ title: 'Errors with data', sample: 'types/customerror' },
					{ title: 'Checking library errors', sample: 'types/fserror' },
					{ title: 'Several errors at once', sample: 'types/join' }
				] },
				{ diagrams: [ErrorChain], text: 'error chain wrap unwrap is as astype' }
			]
		},
		{
			id: 'panics', nav: 'Panics', title: 'Panic & Recover',
			intro: 'For bugs, not for expected failures. Libraries shouldn’t let a panic escape to the caller.',
			blocks: [
				{ cards: [{ title: 'Turning a panic into an error', sample: 'types/recover', wide: true }] },
				{ callout: { kind: 'warn', html: '<code>recover</code> only catches panics in its own goroutine. A panic in a goroutine you started, with no recover there, ends the whole program.' } }
			]
		},
		{
			id: 'patterns', nav: 'Patterns', title: 'Functional Options',
			blocks: [{ cards: [{ title: 'Optional settings with good defaults', note: 'For a handful of options, a plain <code>Config</code> struct is often simpler.', sample: 'types/options', wide: true }] }]
		}
	]
};
