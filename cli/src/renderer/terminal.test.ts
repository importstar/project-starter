import { EventEmitter } from 'node:events';
import { describe, expect, it, vi } from 'vitest';
import { fragment, h } from '../testing/tree.js';
import { VT } from '../testing/vt.js';
import { startTerminal } from './terminal.js';

class FakeStdin extends EventEmitter {
	isTTY = true;
	raw: boolean[] = [];
	paused = true;
	setRawMode(mode: boolean): this {
		this.raw.push(mode);
		return this;
	}
	resume(): this {
		this.paused = false;
		return this;
	}
	pause(): this {
		this.paused = true;
		return this;
	}
}

class FakeStdout extends EventEmitter {
	columns = 30;
	rows = 8;
	fd = 1;
	getColorDepth(): number {
		return 24;
	}
}

function setup(env: NodeJS.ProcessEnv = {}) {
	const stdin = new FakeStdin();
	const stdout = new FakeStdout();
	const vt = new VT(30, 8);
	const root = fragment(h('box', {}, h('txt', { bold: '' }, 'hello')));
	const onKey = vi.fn();
	const onInterrupt = vi.fn();
	const writes: string[] = [];
	const terminal = startTerminal({
		root,
		onKey,
		onInterrupt,
		stdin,
		stdout,
		env,
		write: (data) => {
			writes.push(data);
			vt.feed(data);
		}
	});
	return { stdin, stdout, vt, root, onKey, onInterrupt, terminal, writes };
}

describe('startTerminal', () => {
	it('goes raw, takes the alternate screen and draws the first frame', async () => {
		const { stdin, vt, terminal } = setup();
		terminal.invalidate();
		await Promise.resolve();
		expect(stdin.raw).toEqual([true]);
		expect(stdin.paused).toBe(false);
		expect(vt.alternate).toBe(true);
		expect(vt.lines()[0]).toBe('hello');
	});

	it('decodes keys, and a Ctrl+C anywhere in a chunk interrupts instead of being delivered', () => {
		const { stdin, onKey, onInterrupt } = setup();
		stdin.emit('data', Buffer.from('ab\u0003cd'));
		expect(onKey.mock.calls.map(([event]) => event.name)).toEqual(['a', 'b']);
		expect(onInterrupt).toHaveBeenCalledTimes(1);
	});

	it('handles UTF-8 split between data events', () => {
		const { stdin, onKey } = setup();
		const bytes = Buffer.from('ก');
		stdin.emit('data', bytes.subarray(0, 1));
		stdin.emit('data', bytes.subarray(1));
		expect(onKey.mock.calls.map(([event]) => event.text)).toEqual(['ก']);
	});

	it('treats the end of input as an interrupt', () => {
		const { stdin, onInterrupt } = setup();
		stdin.emit('end');
		expect(onInterrupt).toHaveBeenCalledTimes(1);
	});

	it('redraws when the window is resized', () => {
		const { stdout, vt, terminal } = setup();
		terminal.invalidate();
		stdout.columns = 12;
		stdout.rows = 4;
		vt.resize(12, 4);
		stdout.emit('resize');
		expect(vt.lines()[0]).toBe('hello');
	});

	it('restores everything, once, and then ignores input and redraws', async () => {
		const { stdin, vt, terminal, onKey, writes } = setup();
		terminal.restore();
		expect(stdin.raw).toEqual([true, false]);
		expect(stdin.paused).toBe(true);
		expect(vt.alternate).toBe(false);
		expect(vt.cursorVisible).toBe(true);
		expect(vt.bracketedPaste).toBe(false);
		const count = writes.length;
		terminal.restore();
		terminal.invalidate();
		await Promise.resolve();
		stdin.emit('data', Buffer.from('x'));
		expect(writes.length).toBe(count);
		expect(onKey).not.toHaveBeenCalled();
		expect(stdin.listenerCount('data')).toBe(0);
	});

	it('finish prints the final frame and restores', () => {
		const { vt, terminal, stdin } = setup();
		terminal.finish();
		expect(vt.history()).toEqual(['hello']);
		expect(vt.alternate).toBe(false);
		expect(stdin.raw).toEqual([true, false]);
	});

	it('never throws from restore even when writing fails', () => {
		const stdin = new FakeStdin();
		const terminal = startTerminal({
			root: fragment(),
			onKey: () => {},
			onInterrupt: () => {},
			stdin,
			stdout: new FakeStdout(),
			env: {},
			write: () => {
				throw new Error('EPIPE');
			}
		});
		expect(() => terminal.restore()).not.toThrow();
		expect(stdin.raw).toEqual([true, false]);
	});

	it('draws without colour under NO_COLOR', async () => {
		const { terminal, writes } = setup({ NO_COLOR: '1' });
		terminal.invalidate();
		await Promise.resolve();
		const out = writes.join('');
		expect(out).toContain('\u001b[1mhello\u001b[0m');
		expect(out).not.toContain('38;');
	});
});
