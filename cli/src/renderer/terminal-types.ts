import type { KeyEvent, TermFragment } from './nodes.js';

export interface InputStream {
	isTTY?: boolean;
	setRawMode?(mode: boolean): unknown;
	resume(): unknown;
	pause(): unknown;
	on(event: 'data', listener: (chunk: Buffer) => void): unknown;
	on(event: 'end', listener: () => void): unknown;
	off(event: 'data', listener: (chunk: Buffer) => void): unknown;
	off(event: 'end', listener: () => void): unknown;
}

export interface OutputStream {
	fd: number;
	columns?: number;
	rows?: number;
	getColorDepth?(): number;
	on(event: 'resize', listener: () => void): unknown;
	off(event: 'resize', listener: () => void): unknown;
}

export interface TerminalOptions {
	root: TermFragment;
	onKey(event: KeyEvent): void;
	/** Ctrl+C, or the input ending. The caller decides what to do; the terminal is still raw. */
	onInterrupt(): void;
	stdin?: InputStream;
	stdout?: OutputStream;
	env?: NodeJS.ProcessEnv;
	/** Replaces the synchronous write to stdout (tests) */
	write?: (data: string) => void;
}

export interface Terminal {
	/** Schedule a redraw (coalesced with queueMicrotask) */
	invalidate(): void;
	/** Leave the alternate screen, print the final frame into the scrollback and restore the terminal */
	finish(): void;
	/** Put the terminal back the way it was. Idempotent, never throws. */
	restore(): void;
}
