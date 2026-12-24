# The Go Cheat Sheet

A static reference site for Go 1.27, in six pages:

- **Cheat Sheet** (`/`): syntax, slices, maps, strings, functions and iterators, with an interactive slice lab.
- **Types & Errors** (`/types`): structs, interfaces, generics, error wrapping, panics.
- **Concurrency** (`/concurrency`): goroutines, channels, pools, context, mutexes.
- **Standard Library** (`/stdlib`): fmt, time, JSON, files, HTTP, SQL, logging, testing.
- **Tooling & Modules** (`/tooling`): go commands, modules, cross-compiling, project layout.
- **Gotchas & Versions** (`/gotchas`): common traps next to their fixes, and what recent releases added.

Every page has a live filter, and every sample and command copies with a click.

## Development

Built with SvelteKit, Tailwind CSS 4, [flowbite-svelte](https://flowbite-svelte.com/) and `@sveltejs/adapter-static`; every page is prerendered.

```bash
npm install
npm run dev      # local dev server
npm run check    # type-check
npm test         # snippet parser and highlighter, then go vet and go test on the samples
npm run build    # static output in ./build (or .vercel/output on Vercel)
```

`npm test` needs Go 1.27 or later. Building the site doesn't need Go.

## Layout

- `samples/`: the Go code shown on the site, as a normal Go module
- `src/lib/content/`: one file per page, with its text, tables and the samples it shows
- `src/lib/diagrams/`: one SVG component per diagram, plus the slice lab
- `src/lib/components/`: Flowbite-based page pieces
- `src/app.css`: the Go palette mapped onto Tailwind and Flowbite

### Adding a sample

Mark the part to show in a file under `samples/`, then use it on a page as `sample: 'basics/clear'` (folder, then name):

```go
func Example_clear() {
	//show:clear
	s := []int{1, 2}
	clear(s)
	fmt.Println(s)
	// Output: [0 0]
	//show:end
}
```

`go test` checks the `// Output:` comment, and the site shows it as the output panel. A name can be used more than once in a file, so a type and the code that uses it can form one sample.

## Deploying

Import the repo into Vercel. It detects SvelteKit and needs no settings. Canonical URLs, Open Graph tags, `robots.txt` and the sitemap use the production domain; set `SITE_URL` to override it.

## License

[![CC BY-NC-SA 4.0](static/cc-by-nc-sa.svg)](https://creativecommons.org/licenses/by-nc-sa/4.0/)

| What | License |
| --- | --- |
| Code samples: everything in `samples/`, plus the snippets shown on the site | [MIT](LICENSE-MIT) |
| Everything else: text, diagrams, design and site code | [CC BY-NC-SA 4.0](LICENSE) |
| Third-party artwork and fonts | Their own terms, listed under Credits |

## Credits

This is an unofficial reference, not affiliated with or endorsed by Google or the Go project.

- Go is a trademark of Google LLC. The site names it in plain text and doesn't use the Go logo; see the [brand guidelines](https://go.dev/brand).
- The Go gopher was designed by [Renee French](https://reneefrench.blogspot.com/) and is licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The drawings in `static/gophers` come from go.dev.
- Go Mono is by Bigelow & Holmes. Its license is in `static/fonts/LICENSE.txt`.

---

[A Boxing Octopus Creative Project](https://boxingoctop.us).
