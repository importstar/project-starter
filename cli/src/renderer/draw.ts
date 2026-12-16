import type { TermChild, TermFragment, TermNode } from './nodes.js';

function hexToSgr(hex: string): string | null {
	const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
	if (match === null) return null;
	const [, r, g, b] = match;
	return `38;2;${parseInt(r ?? '0', 16)};${parseInt(g ?? '0', 16)};${parseInt(b ?? '0', 16)}`;
}

function textOf(node: TermNode): string {
	if (node.kind === 'text') return node.data;
	if (node.kind === 'comment') return '';
	return node.children.map(textOf).join('');
}

function lineOf(node: TermChild): string[] {
	if (node.kind === 'comment') return [];
	if (node.kind === 'text') return [node.data];
	if (node.name === 'txt') {
		const codes: string[] = [];
		// `<txt bold>` reaches the renderer as setAttribute('bold', ''), not true
		const bold = node.attributes.get('bold');
		if (bold === '' || bold === true) codes.push('1');
		const color = node.attributes.get('color');
		const sgr = typeof color === 'string' ? hexToSgr(color) : null;
		if (sgr !== null) codes.push(sgr);
		const text = textOf(node);
		return [codes.length === 0 ? text : `\x1b[${codes.join(';')}m${text}\x1b[0m`];
	}
	// box: children stacked vertically; whitespace between elements is not content
	return node.children.flatMap((child) =>
		child.kind === 'text' && child.data.trim() === '' ? [] : lineOf(child)
	);
}

/** Spike layout: `<box>` stacks its children, `<txt>` is one line. */
export function renderLines(root: TermFragment): string[] {
	return root.children.flatMap(lineOf);
}
