<svelte:options customRenderer="../renderer/index.ts" />

<script lang="ts">
	import tokens from '../../../tokens.json';
	import type { KeyEvent } from '../renderer/nodes.js';

	let { onquit }: { onquit: () => void } = $props();

	let ticks = $state(0);
	let lastKey = $state('none');

	$effect(() => {
		const id = setInterval(() => (ticks += 1), 200);
		return () => clearInterval(id);
	});

	function onkey(event: KeyEvent): void {
		lastKey = event.name;
		if (event.name === 'q') onquit();
	}
</script>

<box onkeydown={onkey}>
	<txt bold color={tokens.colors.status.info}>spike: ticks {ticks}</txt>
	<txt>last key: {lastKey}</txt>
</box>
