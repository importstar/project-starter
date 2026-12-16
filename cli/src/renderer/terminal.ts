import { resolveColorDepth } from './color.js';
import { KeyDecoder } from './keys.js';
import { writeAllSync } from './output.js';
import { Screen } from './screen.js';
import type { InputStream, OutputStream, Terminal, TerminalOptions } from './terminal-types.js';

export type { Terminal, TerminalOptions } from './terminal-types.js';

const DEFAULT_COLUMNS = 80;
const DEFAULT_ROWS = 24;

/**
 * Puts the terminal in raw mode, draws the tree with a Screen, and turns input into keys.
 * Every exit path must end in `restore()` or `finish()`; both are idempotent.
 */
export function startTerminal(options: TerminalOptions): Terminal {
	const stdin: InputStream = options.stdin ?? process.stdin;
	const stdout: OutputStream = options.stdout ?? process.stdout;
	const env = options.env ?? process.env;

	let done = false;
	let broken = false;
	let scheduled = false;

	const write =
		options.write ??
		((data: string): void => {
			writeAllSync(stdout.fd, data);
		});
	const safeWrite = (data: string): void => {
		if (broken) return;
		try {
			write(data);
		} catch {
			// the terminal went away or stopped reading: stop drawing, keep the process alive to exit
			broken = true;
		}
	};

	const screen = new Screen({
		root: options.root,
		write: safeWrite,
		size: () => ({
			columns: stdout.columns ?? DEFAULT_COLUMNS,
			rows: stdout.rows ?? DEFAULT_ROWS
		}),
		depth: resolveColorDepth(stdout.getColorDepth?.() ?? 1, env)
	});

	const decoder = new KeyDecoder();
	const onData = (chunk: Buffer): void => {
		if (done) return;
		for (const key of decoder.feed(chunk)) {
			if (key.ctrl && key.name === 'c') {
				options.onInterrupt();
				return;
			}
			options.onKey(key);
		}
	};
	const onEnd = (): void => {
		if (!done) options.onInterrupt();
	};
	const onResize = (): void => {
		if (!done) screen.resize();
	};

	const release = (): void => {
		done = true;
		stdin.off('data', onData);
		stdin.off('end', onEnd);
		stdout.off('resize', onResize);
		try {
			if (stdin.isTTY === true) stdin.setRawMode?.(false);
			stdin.pause();
		} catch {
			// nothing more can be done
		}
	};

	const terminal: Terminal = {
		invalidate() {
			if (scheduled || done) return;
			scheduled = true;
			queueMicrotask(() => {
				scheduled = false;
				if (!done) screen.draw();
			});
		},
		finish() {
			if (done) return;
			release();
			screen.finish();
		},
		restore() {
			if (done) return;
			release();
			screen.leave();
		}
	};

	if (stdin.isTTY === true) stdin.setRawMode?.(true);
	stdin.resume();
	stdin.on('data', onData);
	stdin.on('end', onEnd);
	stdout.on('resize', onResize);
	screen.enter();
	terminal.invalidate();
	return terminal;
}

export type ProcessLike = Pick<NodeJS.EventEmitter, 'on' | 'off'>;

export interface ExitGuardOptions {
	terminal: Terminal;
	/** Where to print an error. Default: console.error */
	report?: (message: string) => void;
	exit?: (code: number) => never;
	processLike?: ProcessLike;
}

/**
 * Makes sure the terminal is restored however the process ends: signals, an uncaught exception,
 * an unhandled rejection, or a plain exit. Returns a function that removes the handlers.
 */
export function guardExit(options: ExitGuardOptions): () => void {
	const proc = options.processLike ?? process;
	const exit = options.exit ?? ((code: number): never => process.exit(code));
	const report = options.report ?? ((message: string): void => console.error(message));

	const bySignal = (code: number) => () => {
		options.terminal.restore();
		exit(code);
	};
	const fatal = (error: unknown): void => {
		options.terminal.restore();
		report(error instanceof Error ? (error.stack ?? error.message) : String(error));
		exit(1);
	};
	const onExit = (): void => options.terminal.restore();

	const handlers: [string, (error: unknown) => void][] = [
		['SIGINT', bySignal(130)],
		['SIGTERM', bySignal(143)],
		['SIGHUP', bySignal(129)],
		['uncaughtException', fatal],
		['unhandledRejection', fatal],
		['exit', onExit]
	];
	for (const [event, handler] of handlers) proc.on(event, handler);
	return () => {
		for (const [event, handler] of handlers) proc.off(event, handler);
	};
}
