import BuildFlow from '#lib/diagrams/BuildFlow.svelte';
import ModuleFlow from '#lib/diagrams/ModuleFlow.svelte';

/** @type {import('#lib/types.js').Guide} */
export const guide = {
	title: 'Tooling & Modules',
	eyebrow: 'One command to build, test, format and fetch',
	lede: 'Nearly everything lives under <code>go</code>. Click any command to copy it.',
	description: 'The go command, modules, cross-compiling, project layout, profiling, linting and Docker builds, with diagrams.',
	gopher: 'machine-colorized',
	sections: [
		{
			id: 'daily', nav: 'Every Day', title: 'Every Day',
			intro: '<code>./...</code> means this directory and everything below it.',
			blocks: [{ table: { heads: ['Command', 'What it does'], rows: [
				['go run .', 'Compile and run the package here'],
				['go build ./...', 'Compile everything. With one main package it also leaves a binary'],
				['go test ./...', 'Run all tests. Unchanged packages come from the cache'],
				['go vet ./...', 'Find likely bugs, such as wrong Printf arguments and copied locks'],
				['gofmt -l -w .', 'Format in place and list what changed'],
				['go fix ./...', 'Rewrite code to newer idioms. Rebuilt in Go 1.26, so worth another look'],
				['go doc net/http.Server', 'Documentation in the terminal'],
				['go doc -http', 'The same, in your browser'],
				['go install golang.org/x/tools/gopls@latest', 'Install a program into <code>$GOBIN</code>, or <code>$GOPATH/bin</code>'],
				['go env -w GOPRIVATE=github.com/acme/*', 'Change a setting for good. <code>go env</code> lists them']
			] } }]
		},
		{
			id: 'testing', nav: 'Test & Profile', title: 'Test, Cover & Profile',
			blocks: [{ table: { heads: ['Command', 'What it does'], rows: [
				['go test -run TestUser/empty ./user', 'Only matching tests and subtests. The pattern is a regular expression'],
				['go test -v -count=1 ./...', 'Show every test and skip the cache'],
				['go test -race ./...', 'Detect data races. Slower, so good for CI'],
				['go test -coverprofile=c.out ./...', 'Record coverage'],
				['go tool cover -html=c.out', 'See which lines were covered'],
				['go test -bench=. -benchmem', 'Run benchmarks, with allocations'],
				['go test -bench=. -cpuprofile=cpu.out', 'Profile a benchmark'],
				['go tool pprof -http=:8080 cpu.out', 'Explore a profile as a flame graph'],
				['go build -gcflags=-m ./...', 'Show what escapes to the heap and what gets inlined']
			] } }]
		},
		{
			id: 'modules', nav: 'Modules', title: 'Modules',
			intro: 'A module is a tree of packages versioned together, with a <code>go.mod</code> at the top.',
			blocks: [
				{ diagrams: [ModuleFlow], text: 'go get module proxy checksum database cache go.mod go.sum goprivate' },
				{ table: { heads: ['Command', 'What it does'], rows: [
					['go mod init example.com/app', 'Start a module'],
					['go get example.com/pkg@latest', 'Add or upgrade a dependency. Also takes <code>@v1.4.0</code>, a branch or a commit'],
					['go get example.com/pkg@none', 'Remove one'],
					['go get -u ./...', 'Upgrade everything this module uses'],
					['go list -m -u all', 'List dependencies that have updates'],
					['go mod tidy', 'Match <code>go.mod</code> to the imports. Run it before committing'],
					['go mod why -m example.com/pkg', 'Explain why it’s there'],
					['go get -tool golang.org/x/tools/cmd/stringer', 'Track a developer tool in <code>go.mod</code>, then run it with <code>go tool stringer</code>'],
					['go work init ./app ./lib', 'Work on several modules at once, without <code>replace</code>'],
					['go clean -modcache', 'Delete every downloaded module']
				] } },
				{ cards: [
					{ title: 'go.mod', note: 'Commit it together with <code>go.sum</code>.', lang: 'mod', code: 'module example.com/app\n\ngo 1.27.0 // minimum Go version, and the language version\n\nrequire (\n\texample.com/router v1.4.0\n\texample.com/legacy/v2 v2.1.0 // v2+ puts the major version in the path\n)\n\ntool golang.org/x/tools/cmd/stringer\n\nreplace example.com/router => ../router // local copy' },
					{ title: 'Releasing a version', note: 'A tag is the release. Never move one: the public mirror has already kept it.', lang: 'shell', code: 'go test ./...\ngit tag v1.2.0\ngit push origin v1.2.0\n\n# breaking change? new major version, new path:\n#   module example.com/lib/v2\ngit tag v2.0.0' }
				] },
				{ callout: { kind: 'warn', title: 'New modules start one version back', html: '<code>go mod init</code> on Go 1.27 writes <code>go 1.26.0</code>, so 1.27 language features such as generic methods won’t compile. Run <code>go get go@1.27.0</code> to raise it.' } }
			]
		},
		{
			id: 'build', nav: 'Building', title: 'Building & Shipping',
			blocks: [
				{ diagrams: [BuildFlow], text: 'go build cross compile goos goarch linux darwin windows wasm binary' },
				{ cards: [
					{ title: 'Cross-compile', lang: 'shell', code: 'GOOS=linux GOARCH=arm64 go build -o app .\nGOOS=windows GOARCH=amd64 go build -o app.exe .\n\n# no C libraries needed: a fully static binary\nCGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o app .' },
					{ title: 'Stamp a version', note: 'Go records the module version and Git commit by itself: <code>go version -m app</code> shows them.', lang: 'shell', code: '# main.go has: var version = "dev"\ngo build -ldflags="-X main.version=1.2.0" -o app .' },
					{ title: 'A small container image', lang: 'text', wide: true, code: 'FROM golang:1.27 AS build\nWORKDIR /src\nCOPY go.mod go.sum ./\nRUN go mod download\nCOPY . .\nRUN CGO_ENABLED=0 go build -trimpath -o /app ./cmd/app\n\nFROM gcr.io/distroless/static:nonroot\nCOPY --from=build /app /app\nENTRYPOINT ["/app"]' }
				] },
				{ table: { heads: ['Build constraint', 'When the file is compiled'], rows: [
					['//go:build linux && amd64', 'First lines of the file, before <code>package</code>'],
					['//go:build !windows', 'Everywhere but Windows'],
					['//go:build integration', 'Only with <code>-tags=integration</code>'],
					['server_linux.go', 'The file name alone limits it to Linux'],
					['server_test.go', 'Only during <code>go test</code>']
				] } }
			]
		},
		{
			id: 'layout', nav: 'Project Layout', title: 'Project Layout',
			intro: 'Start with a few files in one directory. Split when it hurts. The toolchain only cares about two of these names: <code>internal</code> and <code>testdata</code>.',
			blocks: [{ cards: [
				{ title: 'When it grows', lang: 'text', wide: true, code: 'app/\n├── go.mod\n├── go.sum\n├── cmd/\n│   ├── app/main.go        each directory here is a program\n│   └── migrate/main.go\n├── internal/              can’t be imported from other modules\n│   ├── user/\n│   │   ├── user.go        package user: name it after what it provides\n│   │   └── user_test.go\n│   └── store/postgres.go\n└── testdata/              ignored by the go command' }
			] }, { callout: { kind: 'tip', html: 'Name packages for what they do, not what they hold. <code>user.New</code> reads better than <code>models.NewUser</code>, and <code>utils</code> tells nobody anything. Import cycles are compile errors, so shared types usually move down a level.' } }]
		},
		{
			id: 'extras', nav: 'Extra Tools', title: 'Worth Installing',
			blocks: [{ table: { heads: ['Install', 'What it’s for'], rows: [
				['go install golang.org/x/tools/gopls@latest', 'The language server behind editor support. VS Code’s Go extension sets it up for you'],
				['go install golang.org/x/vuln/cmd/govulncheck@latest', 'Known vulnerabilities, limited to code you actually call'],
				['go install honnef.co/go/tools/cmd/staticcheck@latest', 'Many more checks than <code>go vet</code>'],
				['go install github.com/go-delve/delve/cmd/dlv@latest', 'The debugger: <code>dlv debug</code>, <code>dlv test</code>'],
				['go install golang.org/x/perf/cmd/benchstat@latest', 'Tells a real speedup from noise between two benchmark runs']
			] } }]
		}
	]
};
