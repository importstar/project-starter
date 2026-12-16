// Types for the elements the terminal renderer understands. Svelte passes any element name
// through to the renderer, so without this svelte-check accepts every tag and attribute.
declare namespace svelteHTML {
	interface IntrinsicElements {
		box: {
			border?: 'round' | null | undefined;
			/** Columns left and right, and rows above and below */
			padding?: number | null | undefined;
			/** Border colour, `#rrggbb` */
			color?: string | null | undefined;
			/** Receive key presses. The last element to set it wins. */
			focus?: boolean | null | undefined;
			onkeydown?: import('./renderer/nodes.js').KeyHandler | null | undefined;
		};
		txt: {
			bold?: boolean | null | undefined;
			dim?: boolean | null | undefined;
			inverse?: boolean | null | undefined;
			color?: string | null | undefined;
			/** `wrap` (default), `truncate`, or `none`: one line, clipped while live and whole in the final frame */
			wrap?: 'wrap' | 'truncate' | 'none' | null | undefined;
		};
	}
}
