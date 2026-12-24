import HttpFlow from '#lib/diagrams/HttpFlow.svelte';
import Readers from '#lib/diagrams/Readers.svelte';
import TimeLayout from '#lib/diagrams/TimeLayout.svelte';

/** @type {import('#lib/types.js').Guide} */
export const guide = {
	title: 'Standard Library',
	eyebrow: 'Batteries included',
	lede: 'A web server, a JSON codec, structured logs and a test framework, all without a single dependency.',
	description: 'The Go standard library by example: fmt verbs, strings, time, JSON, files, net/http, database/sql, slog and testing.',
	gopher: 'headlamp-colorized',
	sections: [
		{
			id: 'fmt', nav: 'fmt', title: 'fmt Verbs',
			blocks: [
				{ table: { heads: ['Verb', 'Prints', 'Example'], rows: [
					['%v', 'Default format', '<code>{1 2}</code>'],
					['%+v', 'Structs with field names', '<code>{X:1 Y:2}</code>'],
					['%#v', 'Go syntax', '<code>std.P{X:1, Y:2}</code>'],
					['%T', 'The type', '<code>std.P</code>'],
					['%d', 'Integer. <code>%05d</code> pads with zeros', '<code>42</code>, <code>00042</code>'],
					['%x', 'Hex. <code>%#x</code> adds 0x', '<code>ff</code>, <code>0xff</code>'],
					['%b', 'Binary', '<code>101</code>'],
					['%c', 'The character. <code>%U</code> gives its code point', '<code>世</code>, <code>U+4E16</code>'],
					['%.2f', 'Two decimals. <code>%8.2f</code> is 8 wide', '<code>3.14</code>'],
					['%s', 'String. <code>%-6s</code> pads on the right', '<code>go</code>'],
					['%q', 'Quoted and escaped, good for error messages', '<code>"go"</code>'],
					['%t', 'Boolean', '<code>true</code>'],
					['%p', 'Pointer address', '<code>0xc000012028</code>'],
					['%w', 'Wraps an error, in <code>fmt.Errorf</code> only', ''],
					['%%', 'A percent sign', '<code>%</code>']
				] } },
				{ callout: { kind: 'info', html: '<code>Print</code> goes to standard output, <code>Sprint</code> returns a string, <code>Fprint</code> writes to an <code>io.Writer</code>. Each one has <code>-f</code> and <code>-ln</code> versions.' } }
			]
		},
		{
			id: 'text', nav: 'Text', title: 'Text & Sorting',
			blocks: [{ cards: [
				{ title: 'strings', sample: 'std/strings' },
				{ title: 'Sort by several fields', note: '<code>cmp.Or</code> returns its first non-zero argument.', sample: 'std/sortby' },
				{ title: 'Regular expressions', note: 'RE2 syntax: always linear time, so no backreferences or lookaheads.', sample: 'std/regexp' },
				{ title: 'Templates', sample: 'std/template' }
			] }]
		},
		{
			id: 'time', nav: 'Time', title: 'Time',
			blocks: [
				{ diagrams: [TimeLayout], text: 'time layout reference format 2006 01 02 15:04:05' },
				{ cards: [{ title: 'Parse, format, add', sample: 'std/time', wide: true }] }
			]
		},
		{
			id: 'json', nav: 'JSON', title: 'JSON & IDs',
			blocks: [{ cards: [
				{ title: 'Encode and decode', sample: 'std/json', wide: true },
				{ title: 'encoding/json/v2', note: 'New in Go 1.27, with stricter defaults. Version 1 stays supported.', sample: 'std/jsonv2' },
				{ title: 'UUIDs', note: 'In the standard library since Go 1.27.', sample: 'std/uuid' }
			] }]
		},
		{
			id: 'io', nav: 'Files & I/O', title: 'Files, Readers & Writers',
			blocks: [
				{ diagrams: [Readers], text: 'readers stack pipes gzip bufio scanner file stream io' },
				{ cards: [
					{ title: 'Read and write files', sample: 'std/files' },
					{ title: 'Take an io.Reader', note: 'Then files, sockets, archives and test strings all fit.', sample: 'std/readers' },
					{ title: 'Command-line flags', sample: 'std/flag' },
					{ title: 'Run a command', sample: 'std/exec' }
				] },
				{ table: { heads: ['Call', 'Does'], rows: [
					['io.Copy(dst, src)', 'Streams everything across in small chunks'],
					['io.ReadAll(r)', 'Reads it all into memory. Cap untrusted input with <code>io.LimitReader</code>'],
					['io.TeeReader(r, w)', 'Copies what’s read from r to w as it goes by'],
					['filepath.WalkDir(root, fn)', 'Visits every file below root'],
					['os.OpenRoot(dir)', 'File access that can’t escape dir, even through <code>..</code> or symlinks'],
					['//go:embed templates/*', 'Bakes files into the binary, as a <code>string</code>, <code>[]byte</code> or <code>embed.FS</code>'],
					['os.Getenv("PORT")', 'Environment variable, or <code>""</code>. <code>os.LookupEnv</code> tells unset from empty']
				] } }
			]
		},
		{
			id: 'http', nav: 'HTTP', title: 'HTTP',
			blocks: [
				{ diagrams: [HttpFlow], text: 'http request middleware mux handler server' },
				{ cards: [
					{ title: 'Routes and handlers', note: 'Methods and wildcards in patterns need Go 1.22 or later.', sample: 'std/server' },
					{ title: 'Middleware', sample: 'std/middleware' },
					{ title: 'A server that shuts down cleanly', sample: 'std/shutdown' },
					{ title: 'A client that doesn’t hang', sample: 'std/client' }
				] }
			]
		},
		{
			id: 'data', nav: 'SQL & Logs', title: 'SQL & Logging',
			blocks: [{ cards: [
				{ title: 'Query rows', note: 'Placeholders depend on the driver: <code>$1</code> for PostgreSQL, <code>?</code> for MySQL and SQLite.', sample: 'std/sql' },
				{ title: 'Transactions', sample: 'std/tx' },
				{ title: 'Structured logs', note: 'Each line also has a <code>time</code> field. Use <code>slog.NewTextHandler</code> for something easier on the eyes.', sample: 'std/slog' }
			] }]
		},
		{
			id: 'testing', nav: 'Testing', title: 'Testing',
			intro: 'Put tests in <code>_test.go</code> files next to the code and run <code>go test ./...</code>.',
			blocks: [{ cards: [
				{ title: 'Table-driven tests', sample: 'std/tabletest' },
				{ title: 'Testing a handler', sample: 'std/httptest' },
				{ title: 'Benchmarks', note: 'Run with <code>go test -bench=.</code>', sample: 'std/benchmark' },
				{ title: 'Fuzzing', note: 'Run with <code>go test -fuzz=FuzzSlugify</code>. Inputs that fail are saved in <code>testdata</code>.', sample: 'std/fuzz' }
			] }]
		}
	]
};
