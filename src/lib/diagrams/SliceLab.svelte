<script>
	// Interactive: two slices, s and t, over the same or different backing arrays.
	import { Button } from 'flowbite-svelte';

	/** @typedef {{ arr: number, off: number, len: number, cap: number }} Slice */
	const MAX = 8;
	const start = () => ({ arrays: [[1, 2, 3, 0]], s: { arr: 0, off: 0, len: 3, cap: 4 }, t: /** @type {Slice | null} */ (null), next: 4, log: 's := append(make([]int, 0, 4), 1, 2, 3)' });
	let st = $state(start());

	/** What append does: write in place if there's room, otherwise move to a bigger array. @param {'s' | 't'} name */
	function append(name) {
		const sl = st[name];
		if (!sl) return;
		const v = st.next++;
		if (sl.len < sl.cap) {
			const at = sl.off + sl.len;
			const other = name === 's' ? st.t : st.s;
			const hit = other && other.arr === sl.arr && at >= other.off && at < other.off + other.len;
			st.arrays[sl.arr][at] = v;
			sl.len++;
			st.log = `${name} = append(${name}, ${v}): room to spare, written in place.` + (hit ? ` ${name === 's' ? 't' : 's'} shares that array, so its value changed too!` : '');
		} else {
			const old = st.arrays[sl.arr].slice(sl.off, sl.off + sl.len);
			const cap = sl.cap * 2;
			st.arrays.push([...old, v, ...Array(cap - sl.len - 1).fill(0)]);
			st[name] = { arr: st.arrays.length - 1, off: 0, len: sl.len + 1, cap };
			st.log = `${name} = append(${name}, ${v}): full, so everything is copied to a new array of ${cap}.`;
		}
	}

	function reslice() {
		st.t = { arr: st.s.arr, off: st.s.off + 1, len: 1, cap: st.s.cap - 1 };
		st.log = 't := s[1:2]: a new header over the same array. No copying.';
	}

	const inside = (/** @type {Slice | null} */ sl, /** @type {number} */ a, /** @type {number} */ i) => !!sl && sl.arr === a && i >= sl.off && i < sl.off + sl.len;
	let headers = $derived([{ name: 's', sl: st.s }, { name: 't', sl: st.t }]);
	let live = $derived(st.arrays.map((cells, a) => ({ cells, a })).filter(({ a }) => a === st.s.arr || a === st.t?.arr));
</script>

<figure class="grid gap-4 rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
	<figcaption class="grid gap-1">
		<h3>Slice lab: watch append share, then copy</h3>
		<p class="text-sm text-muted">A slice is a small header (pointer, length, capacity) over a backing array. Take <code>t</code> from <code>s</code>, append to <code>t</code>, and see what happens to <code>s</code>.</p>
	</figcaption>

	<div class="flex flex-wrap gap-2">
		<Button size="xs" color="alternative" class="font-mono" disabled={st.s.len >= MAX} onclick={() => append('s')}>s = append(s, {st.next})</Button>
		<Button size="xs" color="alternative" class="font-mono" onclick={reslice}>t := s[1:2]</Button>
		<Button size="xs" color="alternative" class="font-mono" disabled={!st.t || st.t.len >= MAX} onclick={() => append('t')}>t = append(t, {st.next})</Button>
		<Button size="xs" color="alternative" onclick={() => (st = start())}>Reset</Button>
	</div>

	<div class="lab">
		<div class="grid content-start gap-2">
			{#each headers as { name, sl } (name)}
				{#if sl}
					<div class="header {name}"><b>{name}</b><span>ptr {live.length > 1 ? `array ${live.findIndex((l) => l.a === sl.arr) + 1}` : 'array'}[{sl.off}]</span><span>len {sl.len}</span><span>cap {sl.cap}</span></div>
				{/if}
			{/each}
		</div>
		<div class="grid min-w-0 content-start gap-3">
			{#each live as { cells, a }, n (a)}
				<div class="min-w-0">
					<div class="mb-1 text-xs text-muted">backing array{live.length > 1 ? ` ${n + 1}` : ''}</div>
					<div class="cells">
						{#each cells as v, i (i)}
							<div class={['cell', { used: inside(st.s, a, i) || inside(st.t, a, i) }]}>
								{v}<i class={{ s: inside(st.s, a, i) }}></i><i class={{ t: inside(st.t, a, i) }}></i>
							</div>
						{/each}
					</div>
				</div>
			{/each}
		</div>
	</div>
	<p class="slab max-w-none rounded px-3 py-2 font-mono text-[13px]" aria-live="polite">{st.log}</p>
</figure>

<style>
	.lab { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 16px 32px; min-height: 128px; }
	.header { display: flex; font-family: var(--font-mono); font-size: 13px; border: 1.5px solid; border-radius: 5px; overflow: hidden; width: max-content; }
	.header > * { padding: 7px 11px; border-left: 1px solid var(--rule); }
	.header > b { border: 0; min-width: 34px; text-align: center; }
	.header.s { border-color: var(--gopher); }
	.header.s b { background: var(--d-fill); }
	.header.t { border-color: var(--hot); }
	.header.t b { background: var(--d-hot); }
	.cells { display: flex; flex-wrap: wrap; gap: 4px; }
	.cell { display: grid; width: 46px; padding-top: 9px; border: 1.5px dashed var(--rule); border-radius: 5px; overflow: hidden; text-align: center; font-family: var(--font-mono); color: var(--muted); }
	.cell.used { border-style: solid; border-color: var(--muted); color: var(--fg); font-weight: 700; }
	.cell i { height: 5px; }
	.cell i:first-of-type { margin-top: 7px; }
	.cell i.s { background: var(--gopher); }
	.cell i.t { background: var(--hot); }
	@media (max-width: 720px) { .lab { grid-template-columns: minmax(0, 1fr); } }
</style>
