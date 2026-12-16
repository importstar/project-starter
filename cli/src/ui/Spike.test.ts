import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import renderer, { dispatch, listenerTypesSeen, setChangeListener } from '../renderer/index.js';
import { renderLines } from '../renderer/draw.js';
import Spike from './Spike.svelte';

const stripAnsi = (line: string): string => line.replaceAll(/\x1b\[[0-9;]*m/g, '');

describe('Spike component on the custom renderer', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});
	afterEach(() => {
		vi.useRealTimers();
	});

	it('renders, then updates on a timer and on a key press', () => {
		const root = renderer.createFragment();
		const changes = vi.fn();
		setChangeListener(changes);
		const onquit = vi.fn();

		const app = mount(Spike, { target: root, renderer, props: { onquit } });
		flushSync();
		expect(renderLines(root).map(stripAnsi)).toEqual(['spike: ticks 0', 'last key: none']);
		// bold + token colour (status.info #3b82f6) on the first line only
		expect(renderLines(root)[0]).toBe('\x1b[1;38;2;59;130;246mspike: ticks 0\x1b[0m');

		changes.mockClear();
		vi.advanceTimersByTime(400);
		flushSync();
		expect(renderLines(root).map(stripAnsi)).toEqual(['spike: ticks 2', 'last key: none']);
		expect(changes).toHaveBeenCalled();

		expect(listenerTypesSeen.has('keydown')).toBe(true);
		dispatch(root, 'keydown', { name: 'x', sequence: 'x', ctrl: false });
		flushSync();
		expect(renderLines(root).map(stripAnsi)).toEqual(['spike: ticks 2', 'last key: x']);

		dispatch(root, 'keydown', { name: 'q', sequence: 'q', ctrl: false });
		expect(onquit).toHaveBeenCalledOnce();

		void unmount(app);
	});
});
