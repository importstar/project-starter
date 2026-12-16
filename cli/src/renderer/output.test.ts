import { describe, expect, it } from 'vitest';
import { writeAllSync, type WriteFn } from './output.js';

const errno = (code: string): NodeJS.ErrnoException => Object.assign(new Error(code), { code });

function fakeWriter(script: (call: number, remaining: number) => number | NodeJS.ErrnoException) {
	const written: number[] = [];
	let calls = 0;
	const write: WriteFn = (_fd, buffer, offset, length) => {
		const outcome = script(calls++, length);
		if (typeof outcome !== 'number') throw outcome;
		written.push(...buffer.subarray(offset, offset + outcome));
		return outcome;
	};
	return { write, written, calls: () => calls };
}

describe('writeAllSync', () => {
	it('writes everything in one go', () => {
		const writer = fakeWriter((_call, remaining) => remaining);
		writeAllSync(1, 'ระบบ', writer.write, () => {});
		expect(Buffer.from(writer.written).toString()).toBe('ระบบ');
	});

	it('keeps going after partial writes', () => {
		const writer = fakeWriter((_call, remaining) => Math.min(remaining, 4));
		writeAllSync(1, 'abcdefghijklmnop', writer.write, () => {});
		expect(Buffer.from(writer.written).toString()).toBe('abcdefghijklmnop');
		expect(writer.calls()).toBe(4);
	});

	it('waits and retries on EAGAIN without losing or repeating bytes', () => {
		const sleeps: number[] = [];
		const writer = fakeWriter((call, remaining) =>
			call < 3 ? errno('EAGAIN') : call === 3 ? Math.min(remaining, 5) : remaining
		);
		writeAllSync(1, 'hello world, slow tty', writer.write, (ms) => sleeps.push(ms));
		expect(Buffer.from(writer.written).toString()).toBe('hello world, slow tty');
		expect(sleeps.length).toBe(3);
	});

	it('gives up with a clear error when the terminal never accepts output', () => {
		const writer = fakeWriter(() => errno('EAGAIN'));
		expect(() => writeAllSync(1, 'x', writer.write, () => {}, 50)).toThrow(/ไม่รับ|not accept/i);
	});

	it('does not hide other errors', () => {
		const writer = fakeWriter(() => errno('EPIPE'));
		expect(() => writeAllSync(1, 'x', writer.write, () => {})).toThrow('EPIPE');
	});

	it('does nothing for an empty string', () => {
		const writer = fakeWriter(() => 0);
		writeAllSync(1, '', writer.write, () => {});
		expect(writer.calls()).toBe(0);
	});
});
