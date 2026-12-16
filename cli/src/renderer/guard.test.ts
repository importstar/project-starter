import { EventEmitter } from 'node:events';
import { describe, expect, it, vi } from 'vitest';
import { guardExit } from './terminal.js';

function setup() {
	const proc = new EventEmitter();
	const terminal = { invalidate: vi.fn(), finish: vi.fn(), restore: vi.fn() };
	const exit = vi.fn<(code: number) => never>();
	const report = vi.fn();
	const dispose = guardExit({ terminal, exit, report, processLike: proc });
	return { proc, terminal, exit, report, dispose };
}

describe('guardExit', () => {
	it.each([
		['SIGINT', 130],
		['SIGTERM', 143],
		['SIGHUP', 129]
	])('restores and exits with %s -> %i', (signal, code) => {
		const { proc, terminal, exit } = setup();
		proc.emit(signal);
		expect(terminal.restore).toHaveBeenCalledTimes(1);
		expect(exit).toHaveBeenCalledWith(code);
	});

	it('restores, reports and exits 1 on an uncaught exception', () => {
		const { proc, terminal, exit, report } = setup();
		proc.emit('uncaughtException', new Error('boom'));
		expect(terminal.restore).toHaveBeenCalled();
		expect(report.mock.calls[0]?.[0]).toContain('boom');
		expect(exit).toHaveBeenCalledWith(1);
	});

	it('does the same for an unhandled rejection, even with a non-Error value', () => {
		const { proc, terminal, exit, report } = setup();
		proc.emit('unhandledRejection', 'plain string');
		expect(terminal.restore).toHaveBeenCalled();
		expect(report).toHaveBeenCalledWith('plain string');
		expect(exit).toHaveBeenCalledWith(1);
	});

	it('restores on a normal exit too', () => {
		const { proc, terminal } = setup();
		proc.emit('exit', 0);
		expect(terminal.restore).toHaveBeenCalledTimes(1);
	});

	it('removes its handlers when disposed', () => {
		const { proc, terminal, dispose } = setup();
		dispose();
		proc.emit('SIGINT');
		proc.emit('exit', 0);
		expect(terminal.restore).not.toHaveBeenCalled();
	});
});
