import type {
	KeyHandler,
	TermChild,
	TermElement,
	TermFragment,
	TermText
} from '../renderer/nodes.js';

type Child = TermChild | string;

export function text(data: string): TermText {
	return { kind: 'text', data, parent: null };
}

/** Builds an element tree without Svelte, for layout tests. */
export function h(
	name: string,
	attributes: Record<string, unknown> = {},
	...children: Child[]
): TermElement {
	const element: TermElement = {
		kind: 'element',
		name,
		attributes: new Map(Object.entries(attributes)),
		listeners: new Map(),
		children: [],
		parent: null
	};
	for (const child of children) {
		const node = typeof child === 'string' ? text(child) : child;
		node.parent = element;
		element.children.push(node);
	}
	return element;
}

export function fragment(...children: Child[]): TermFragment {
	const root: TermFragment = { kind: 'fragment', children: [] };
	for (const child of children) {
		const node = typeof child === 'string' ? text(child) : child;
		node.parent = root;
		root.children.push(node);
	}
	return root;
}

export function listen(element: TermElement, type: string, handler: KeyHandler): void {
	let handlers = element.listeners.get(type);
	if (handlers === undefined) {
		handlers = new Set();
		element.listeners.set(type, handlers);
	}
	handlers.add(handler);
}
