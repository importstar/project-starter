import { createRenderer } from 'svelte/renderer';
import type {
	KeyEvent,
	KeyHandler,
	TermChild,
	TermComment,
	TermElement,
	TermFragment,
	TermNode,
	TermNodes,
	TermParent,
	TermText
} from './nodes.js';

export type { KeyEvent, KeyHandler, TermFragment } from './nodes.js';

/** Every `type` string Svelte has passed to `addEventListener`, for the spike report. */
export const listenerTypesSeen = new Set<string>();

/** Called after every mutation Svelte makes, so the terminal can schedule a redraw. */
let onChange: () => void = () => {};
export function setChangeListener(listener: () => void): void {
	onChange = listener;
}

function detach(node: TermChild): void {
	const parent = node.parent;
	if (parent === null) return;
	parent.children.splice(parent.children.indexOf(node), 1);
	node.parent = null;
}

function parentOf(node: TermChild): TermParent | null {
	return node.parent;
}

function siblingsOf(node: TermChild): TermChild[] {
	return node.parent?.children ?? [];
}

export default createRenderer<TermNodes>({
	createFragment(): TermFragment {
		return { kind: 'fragment', children: [] };
	},
	createElement(name: string): TermElement {
		return {
			kind: 'element',
			name,
			attributes: new Map(),
			listeners: new Map(),
			children: [],
			parent: null
		};
	},
	createText(data: string): TermText {
		return { kind: 'text', data, parent: null };
	},
	createComment(data: string): TermComment {
		return { kind: 'comment', data, parent: null };
	},

	getNodeType(node: TermNode) {
		return node.kind;
	},
	getText(node: TermText | TermComment) {
		return node.data;
	},
	setText(node: TermText, text: string) {
		node.data = text;
		onChange();
	},

	getAttribute(element: TermElement, name: string) {
		const value = element.attributes.get(name);
		return typeof value === 'string' ? value : null;
	},
	setAttribute(element: TermElement, name: string, value: unknown) {
		element.attributes.set(name, value);
		onChange();
	},
	removeAttribute(element: TermElement, name: string) {
		element.attributes.delete(name);
		onChange();
	},
	hasAttribute(element: TermElement, name: string) {
		return element.attributes.has(name);
	},

	getFirstChild(node: TermParent) {
		return node.children[0] ?? null;
	},
	getLastChild(node: TermParent) {
		return node.children.at(-1) ?? null;
	},
	getNextSibling(node: TermChild) {
		const siblings = siblingsOf(node);
		return siblings[siblings.indexOf(node) + 1] ?? null;
	},
	getParent(node: TermChild) {
		return parentOf(node);
	},

	insert(parent: TermParent, node: TermNode, anchor: TermChild | null) {
		// a fragment hands over its children and is left empty
		const nodes: TermChild[] = node.kind === 'fragment' ? node.children.splice(0) : [node];
		for (const child of nodes) detach(child);
		const index = anchor === null ? parent.children.length : parent.children.indexOf(anchor);
		parent.children.splice(index, 0, ...nodes);
		for (const child of nodes) child.parent = parent;
		onChange();
	},
	remove(node: TermChild) {
		detach(node);
		onChange();
	},

	addEventListener(element: TermElement, type: string, handler: KeyHandler) {
		listenerTypesSeen.add(type);
		let handlers = element.listeners.get(type);
		if (handlers === undefined) {
			handlers = new Set();
			element.listeners.set(type, handlers);
		}
		handlers.add(handler);
	},
	removeEventListener(element: TermElement, type: string, handler: KeyHandler) {
		element.listeners.get(type)?.delete(handler);
	}
});

function findListeners(node: TermNode, type: string): Set<KeyHandler> | null {
	if (node.kind === 'element') {
		const own = node.listeners.get(type);
		if (own !== undefined && own.size > 0) return own;
	}
	if (node.kind === 'text' || node.kind === 'comment') return null;
	for (const child of node.children) {
		const found = findListeners(child, type);
		if (found !== null) return found;
	}
	return null;
}

/** Spike: deliver the event to the first element (depth first) that listens for `type`. */
export function dispatch(root: TermFragment, type: string, event: KeyEvent): boolean {
	const handlers = findListeners(root, type);
	if (handlers === null) return false;
	for (const handler of [...handlers]) handler(event);
	return true;
}
