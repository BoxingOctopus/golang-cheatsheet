<script>
	// A reference table. The first column is code and copies on click.
	import { Table, TableHead, TableHeadCell, TableBody, TableBodyRow, TableBodyCell } from 'flowbite-svelte';
	import { copyText } from '#lib/copy.js';

	/** @type {{ heads: string[], rows: string[][] }} */
	let { heads, rows } = $props();
	let copied = $state('');

	/** @param {string} text */
	async function copy(text) {
		// The clicked cell is a focused <button> with the code inside.
		const el = document.activeElement?.querySelector('code') ?? undefined;
		if (await copyText(text, el)) {
			copied = text;
			setTimeout(() => copied === text && (copied = ''), 1200);
		}
	}
</script>

<div class="cmd-table">
	<Table hoverable>
		<TableHead>{#each heads as h (h)}<TableHeadCell>{h}</TableHeadCell>{/each}</TableHead>
		<TableBody>
			{#each rows as [cmd, ...rest] (cmd)}
				<TableBodyRow>
					<TableBodyCell class="cmd {heads.length > 2 ? 'min-[561px]:w-[30%]' : 'min-[561px]:w-[42%]'} {copied === cmd ? 'copied' : ''}" title="Copy" onclick={() => copy(cmd)}><code>{cmd}</code></TableBodyCell>
					{#each rest as cell, i (i)}<TableBodyCell data-label={rest.length > 1 ? heads[i + 1] : undefined}>{@html cell}</TableBodyCell>{/each}
				</TableBodyRow>
			{/each}
		</TableBody>
	</Table>
</div>
