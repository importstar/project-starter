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

/** Called after every mutation Svelte makes, so the screen can schedule a redraw. */
let onChange: () => void = () => {};
export function setChangeListener(listener: () => void): void {
	onChange = listener;
}

/** The element that receives keys: the last one given `focus`. */
let focused: TermElement | null = null;

/** For tests: forget focus and the change listener. */
export function resetRenderer(): void {
	focused = null;
	onChange = () => {};
}

function detach(node: TermChild): void {
	const parent = node.parent;
	if (parent === null) return;
	parent.children.splice(parent.children.indexOf(node), 1);
	node.parent = null;
}

/** `<box focus>` arrives as '', `focus={true}` as true, `focus={false}` as false. */
function isOn(value: unknown): boolean {
	return value === '' || value === true || value === 'true';
}

function updateFocus(element: TermElement, name: string, value: unknown): void {
	if (name !== 'focus') return;
	if (isOn(value)) focused = element;
	else if (focused === element) focused = null;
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

	/** The type says string | null, so numbers and booleans come back as their string form. */
	getAttribute(element: TermElement, name: string) {
		const value = element.attributes.get(name);
		if (typeof value === 'string') return value;
		if (typeof value === 'number' || typeof value === 'boolean') return String(value);
		return null;
	},
	setAttribute(element: TermElement, name: string, value: unknown) {
		element.attributes.set(name, value);
		updateFocus(element, name, value);
		onChange();
	},
	removeAttribute(element: TermElement, name: string) {
		element.attributes.delete(name);
		updateFocus(element, name, false);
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
		const siblings = node.parent?.children ?? [];
		return siblings[siblings.indexOf(node) + 1] ?? null;
	},
	getParent(node: TermChild) {
		return node.parent;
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

function isInside(node: TermNode, root: TermFragment): boolean {
	let current: TermNode | null = node;
	while (current !== null) {
		if (current === root) return true;
		current = current.kind === 'fragment' ? null : current.parent;
	}
	return false;
}

/**
 * Delivers a key to the focused element's `keydown` listeners. Returns false when nothing
 * received it: no focus, the focused element left the tree, or it has no listener.
 */
export function dispatchKey(root: TermFragment, event: KeyEvent): boolean {
	if (focused === null || !isInside(focused, root)) return false;
	const handlers = focused.listeners.get('keydown');
	if (handlers === undefined || handlers.size === 0) return false;
	for (const handler of [...handlers]) handler(event);
	return true;
}
