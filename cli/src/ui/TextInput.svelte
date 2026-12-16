<svelte:options customRenderer="../renderer/index.ts" />

<script lang="ts">
	import type { KeyEvent } from '../renderer/nodes.js';
	import { theme } from './theme.js';

	interface Props {
		label: string;
		hint?: string;
		value: string;
		/** Shown in red under the input; empty for none */
		error?: string;
		onsubmit: () => void;
		onback?: () => void;
	}

	let { label, hint = '', value = $bindable(), error = '', onsubmit, onback }: Props = $props();

	function onkeydown(event: KeyEvent): void {
		if (event.ctrl) {
			if (event.name === 'u') value = '';
			return;
		}
		switch (event.name) {
			case 'enter':
				onsubmit();
				return;
			case 'escape':
				onback?.();
				return;
			case 'backspace':
				// one code point, so a Thai tone mark goes before its consonant
				value = [...value].slice(0, -1).join('');
				return;
		}
		if (event.text !== null) value += event.text;
	}
</script>

<box focus {onkeydown}>
	<txt bold>{label}</txt>
	{#if hint !== ''}
		<txt dim>{hint}</txt>
	{/if}
	<txt color={theme.accent}>{'› '}{value}█</txt>
	{#if error !== ''}
		<txt color={theme.error}>{error}</txt>
	{/if}
</box>
