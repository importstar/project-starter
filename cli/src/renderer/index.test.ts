import { beforeEach, describe, expect, it, vi } from 'vitest';
import renderer, { dispatchKey, resetRenderer, setChangeListener } from './index.js';
import type { KeyEvent, TermElement, TermFragment } from './nodes.js';

const key = (name: string, text: string | null = name): KeyEvent => ({
	name,
	sequence: name,
	ctrl: false,
	text
});

beforeEach(() => resetRenderer());

function tree() {
	const root = renderer.createFragment();
	const a = renderer.createElement('box');
	const b = renderer.createElement('box');
	renderer.insert(root, a, null);
	renderer.insert(root, b, null);
	return { root, a, b };
}

describe('renderer: tree operations', () => {
	it('inserts at the end, before an anchor, and moves an existing node', () => {
		const root = renderer.createFragment();
		const [x, y, z] = ['x', 'y', 'z'].map((name) => renderer.createElement(name));
		if (!x || !y || !z) throw new Error('unreachable');
		renderer.insert(root, x, null);
		renderer.insert(root, z, null);
		renderer.insert(root, y, z);
		expect(root.children.map((c) => (c.kind === 'element' ? c.name : '?'))).toEqual([
			'x',
			'y',
			'z'
		]);
		renderer.insert(root, x, null);
		expect(root.children.map((c) => (c.kind === 'element' ? c.name : '?'))).toEqual([
			'y',
			'z',
			'x'
		]);
		expect(renderer.getParent(x)).toBe(root);
	});

	it('moves the children of an inserted fragment and leaves it empty', () => {
		const target = renderer.createElement('box');
		const piece = renderer.createFragment();
		const one = renderer.createText('1');
		const two = renderer.createComment('2');
		renderer.insert(piece, one, null);
		renderer.insert(piece, two, null);
		renderer.insert(target, piece, null);
		expect(piece.children).toEqual([]);
		expect(target.children).toEqual([one, two]);
		expect(one.parent).toBe(target);
	});

	it('removes a node and clears its parent', () => {
		const { root, a, b } = tree();
		renderer.remove(a);
		expect(root.children).toEqual([b]);
		expect(renderer.getParent(a)).toBeNull();
		renderer.remove(a);
		expect(root.children).toEqual([b]);
	});

	it('walks the tree', () => {
		const { root, a, b } = tree();
		expect(renderer.getFirstChild(root)).toBe(a);
		expect(renderer.getLastChild(root)).toBe(b);
		expect(renderer.getNextSibling(a)).toBe(b);
		expect(renderer.getNextSibling(b)).toBeNull();
		expect(renderer.getFirstChild(a)).toBeNull();
		expect(renderer.getNodeType(root)).toBe('fragment');
		expect(renderer.getNodeType(a)).toBe('element');
	});

	it('reads and writes text and comment data', () => {
		const text = renderer.createText('before');
		renderer.setText(text, 'after');
		expect(renderer.getText(text)).toBe('after');
		expect(renderer.getText(renderer.createComment('marker'))).toBe('marker');
	});
});

describe('renderer: attributes', () => {
	it('returns the value as far as the type allows', () => {
		const el = renderer.createElement('txt');
		renderer.setAttribute(el, 'color', '#fff');
		renderer.setAttribute(el, 'padding', 2);
		renderer.setAttribute(el, 'bold', true);
		renderer.setAttribute(el, 'obj', { a: 1 });
		renderer.setAttribute(el, 'fn', () => 1);
		expect(renderer.getAttribute(el, 'color')).toBe('#fff');
		expect(renderer.getAttribute(el, 'padding')).toBe('2');
		expect(renderer.getAttribute(el, 'bold')).toBe('true');
		expect(renderer.getAttribute(el, 'obj')).toBeNull();
		expect(renderer.getAttribute(el, 'fn')).toBeNull();
		expect(renderer.getAttribute(el, 'missing')).toBeNull();
	});

	it('reports an attribute as set even when its value is null', () => {
		const el = renderer.createElement('txt');
		renderer.setAttribute(el, 'x', null);
		expect(renderer.hasAttribute(el, 'x')).toBe(true);
		expect(renderer.getAttribute(el, 'x')).toBeNull();
		renderer.removeAttribute(el, 'x');
		expect(renderer.hasAttribute(el, 'x')).toBe(false);
	});
});

describe('renderer: change notifications', () => {
	it('tells the screen about every mutation', () => {
		const listener = vi.fn();
		setChangeListener(listener);
		const el = renderer.createElement('txt');
		const text = renderer.createText('a');
		renderer.insert(el, text, null);
		renderer.setText(text, 'b');
		renderer.setAttribute(el, 'bold', '');
		renderer.removeAttribute(el, 'bold');
		renderer.remove(text);
		expect(listener).toHaveBeenCalledTimes(5);
	});
});

describe('renderer: focus and key delivery', () => {
	const listenerOn = (el: TermElement, handler: (e: KeyEvent) => void): void =>
		renderer.addEventListener(el, 'keydown', handler);

	it('delivers a key only to the focused element', () => {
		const { root, a, b } = tree();
		const toA = vi.fn();
		const toB = vi.fn();
		listenerOn(a, toA);
		listenerOn(b, toB);
		renderer.setAttribute(b, 'focus', '');
		expect(dispatchKey(root, key('x'))).toBe(true);
		expect(toB).toHaveBeenCalledWith(key('x'));
		expect(toA).not.toHaveBeenCalled();
	});

	it('moves focus when another element takes it, and drops it on focus={false}', () => {
		const { root, a, b } = tree();
		const toA = vi.fn();
		const toB = vi.fn();
		listenerOn(a, toA);
		listenerOn(b, toB);
		renderer.setAttribute(a, 'focus', true);
		renderer.setAttribute(b, 'focus', true);
		dispatchKey(root, key('1'));
		expect([toA.mock.calls.length, toB.mock.calls.length]).toEqual([0, 1]);
		renderer.setAttribute(b, 'focus', false);
		expect(dispatchKey(root, key('2'))).toBe(false);
		renderer.setAttribute(a, 'focus', '');
		renderer.removeAttribute(a, 'focus');
		expect(dispatchKey(root, key('3'))).toBe(false);
	});

	it('does not deliver to an element that has left the tree', () => {
		const { root, a } = tree();
		const toA = vi.fn();
		listenerOn(a, toA);
		renderer.setAttribute(a, 'focus', '');
		renderer.remove(a);
		expect(dispatchKey(root, key('x'))).toBe(false);
		expect(toA).not.toHaveBeenCalled();
	});

	it('does not deliver to an element inside a removed subtree', () => {
		const { root, a } = tree();
		const inner = renderer.createElement('box');
		renderer.insert(a, inner, null);
		const toInner = vi.fn();
		listenerOn(inner, toInner);
		renderer.setAttribute(inner, 'focus', '');
		expect(dispatchKey(root, key('x'))).toBe(true);
		renderer.remove(a);
		expect(dispatchKey(root, key('y'))).toBe(false);
		expect(toInner).toHaveBeenCalledTimes(1);
	});

	it('ignores a root that is not the one the focused element lives in', () => {
		const { a } = tree();
		listenerOn(a, vi.fn());
		renderer.setAttribute(a, 'focus', '');
		const other: TermFragment = renderer.createFragment();
		expect(dispatchKey(other, key('x'))).toBe(false);
	});

	it('stops delivering after removeEventListener', () => {
		const { root, a } = tree();
		const handler = vi.fn();
		renderer.addEventListener(a, 'keydown', handler);
		renderer.setAttribute(a, 'focus', '');
		renderer.removeEventListener(a, 'keydown', handler);
		expect(dispatchKey(root, key('x'))).toBe(false);
	});
});
