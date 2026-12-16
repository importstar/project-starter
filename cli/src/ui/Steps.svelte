<svelte:options customRenderer="../renderer/index.ts" />

<script lang="ts">
	import { theme } from './theme.js';

	let { current }: { current: 1 | 2 | 3 } = $props();
	const labels = ['ชื่อ', 'โฟลเดอร์', 'ยืนยัน'];
</script>

<txt>
	{#each labels as label, index}
		{#if index > 0}<txt dim>{' › '}</txt>{/if}<txt
			bold={index + 1 === current}
			dim={index + 1 !== current}
			color={index + 1 === current ? theme.accent : undefined}
		>
			{`${index + 1} ${label}`}
		</txt>
	{/each}
</txt>
