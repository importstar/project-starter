// Types for the elements the terminal renderer understands. Svelte passes any element name
// through to the renderer, so without this svelte-check accepts every tag and attribute.
declare namespace svelteHTML {
	interface IntrinsicElements {
		box: {
			border?: 'round' | 'single' | null;
			padding?: number | null;
			color?: string | null;
			onkeydown?: import('./renderer/nodes.js').KeyHandler | null;
		};
		txt: {
			bold?: boolean | null;
			color?: string | null;
		};
	}
}
