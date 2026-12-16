import { writeSync } from 'node:fs';
import { renderLines } from './draw.js';
import type { KeyEvent, TermFragment } from './nodes.js';

const HIDE_CURSOR = '\x1b[?25l';
const SHOW_CURSOR = '\x1b[?25h';

export function parseKey(chunk: string): KeyEvent {
	if (chunk === '\x03') return { name: 'c', sequence: chunk, ctrl: true };
	if (chunk === '\r' || chunk === '\n') return { name: 'enter', sequence: chunk, ctrl: false };
	if (chunk === '\x7f' || chunk === '\b')
		return { name: 'backspace', sequence: chunk, ctrl: false };
	if (chunk === '\x1b') return { name: 'escape', sequence: chunk, ctrl: false };
	if ([...chunk].length === 1 && chunk >= ' ') return { name: chunk, sequence: chunk, ctrl: false };
	return { name: 'unknown', sequence: chunk, ctrl: false };
}

export interface Terminal {
	/** Schedule a redraw (coalesced with queueMicrotask) */
	invalidate(): void;
	/** Put the terminal back the way it was. Safe to call more than once. */
	restore(): void;
}

export interface TerminalOptions {
	root: TermFragment;
	onKey(event: KeyEvent): void;
	/** Called after the terminal is restored when the user presses Ctrl+C */
	onInterrupt(): void;
}

export function startTerminal(options: TerminalOptions): Terminal {
	const { stdin, stdout } = process;
	let restored = false;
	let scheduled = false;
	let previousLines = 0;

	const write = (text: string): void => {
		writeSync(stdout.fd, text);
	};

	const draw = (): void => {
		scheduled = false;
		if (restored) return;
		const lines = renderLines(options.root);
		const up = previousLines > 0 ? `\x1b[${previousLines}A` : '';
		write(`${up}\r\x1b[J${lines.map((line) => `${line}\n`).join('')}`);
		previousLines = lines.length;
	};

	const onData = (data: Buffer): void => {
		const event = parseKey(data.toString('utf8'));
		if (event.ctrl && event.name === 'c') {
			terminal.restore();
			options.onInterrupt();
			return;
		}
		options.onKey(event);
	};

	const terminal: Terminal = {
		invalidate() {
			if (scheduled || restored) return;
			scheduled = true;
			queueMicrotask(draw);
		},
		restore() {
			if (restored) return;
			restored = true;
			stdin.off('data', onData);
			if (stdin.isTTY) stdin.setRawMode(false);
			stdin.pause();
			write(SHOW_CURSOR);
		}
	};

	if (stdin.isTTY) stdin.setRawMode(true);
	stdin.resume();
	stdin.on('data', onData);
	write(HIDE_CURSOR);
	process.once('exit', () => terminal.restore());
	terminal.invalidate();
	return terminal;
}
