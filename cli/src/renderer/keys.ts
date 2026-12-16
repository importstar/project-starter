import { StringDecoder } from 'node:string_decoder';
import type { KeyEvent } from './nodes.js';

const PASTE_START = '\u001b[200~';
const PASTE_END = '\u001b[201~';

const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

const CSI_FINAL_KEYS: Record<string, string> = {
	A: 'up',
	B: 'down',
	C: 'right',
	D: 'left',
	H: 'home',
	F: 'end'
};
const CSI_TILDE_KEYS: Record<string, string> = {
	'1': 'home',
	'2': 'insert',
	'3': 'delete',
	'4': 'end',
	'5': 'pageup',
	'6': 'pagedown',
	'7': 'home',
	'8': 'end'
};

const key = (
	name: string,
	sequence: string,
	ctrl = false,
	text: string | null = null
): KeyEvent => ({
	name,
	sequence,
	ctrl,
	text
});

/** C0 and C1 controls and DEL: never text */
const isControl = (char: string): boolean => /\p{Cc}/u.test(char);

/**
 * Turns bytes from a raw-mode terminal into keys: UTF-8 is decoded across chunks, text is split
 * into graphemes, and every escape sequence becomes one key (so it is never typed into a field).
 * Bracketed paste (`ESC[?2004h`) is understood, so a newline inside a paste is not Enter.
 */
export class KeyDecoder {
	readonly #decoder = new StringDecoder('utf8');
	#pending = '';
	#pasting = false;

	feed(chunk: Buffer | string): KeyEvent[] {
		const input = this.#pending + (typeof chunk === 'string' ? chunk : this.#decoder.write(chunk));
		this.#pending = '';
		const keys: KeyEvent[] = [];
		let i = 0;
		while (i < input.length) {
			const char = input[i] ?? '';
			if (char === '\u001b') {
				const consumed = this.#escape(input, i, keys);
				if (consumed === 0) {
					this.#pending = input.slice(i);
					break;
				}
				i += consumed;
			} else if (isControl(char)) {
				i += this.#control(input, i, keys);
			} else {
				let end = i;
				while (end < input.length && input[end] !== '\u001b' && !isControl(input[end] ?? '')) end++;
				for (const { segment } of segmenter.segment(input.slice(i, end))) {
					keys.push(key(segment, segment, false, segment));
				}
				i = end;
			}
		}
		return keys;
	}

	/** Handles a character that is a control character; returns how many characters it used. */
	#control(input: string, i: number, keys: KeyEvent[]): number {
		const char = input[i] ?? '';
		if (this.#pasting) {
			if (char === '\r' || char === '\n') {
				let end = i;
				while (input[end] === '\r' || input[end] === '\n') end++;
				// a run of line breaks is one space; never an Enter
				keys.push(key(' ', input.slice(i, end), false, ' '));
				return end - i;
			}
			if (char === '\t') keys.push(key(' ', char, false, ' '));
			return 1;
		}
		if (char === '\r') {
			const crlf = input[i + 1] === '\n';
			keys.push(key('enter', crlf ? '\r\n' : '\r'));
			return crlf ? 2 : 1;
		}
		if (char === '\n') keys.push(key('enter', char));
		else if (char === '\u007f' || char === '\b') keys.push(key('backspace', char));
		else if (char === '\t') keys.push(key('tab', char));
		else if (char.charCodeAt(0) < 0x20) {
			keys.push(key(String.fromCharCode(char.charCodeAt(0) + 96), char, true));
		}
		// C1 controls and DEL variants: dropped
		return 1;
	}

	/** Returns the characters used, or 0 when the sequence is not complete yet. */
	#escape(input: string, i: number, keys: KeyEvent[]): number {
		const next = input[i + 1];
		if (next === undefined) {
			if (!this.#pasting) keys.push(key('escape', '\u001b'));
			return 1;
		}
		if (next === '[') {
			let j = i + 2;
			while (j < input.length && input.charCodeAt(j) >= 0x30 && input.charCodeAt(j) <= 0x3f) j++;
			while (j < input.length && input.charCodeAt(j) >= 0x20 && input.charCodeAt(j) <= 0x2f) j++;
			if (j >= input.length) return 0;
			const sequence = input.slice(i, j + 1);
			if (sequence === PASTE_START) this.#pasting = true;
			else if (sequence === PASTE_END) this.#pasting = false;
			else if (!this.#pasting) keys.push(this.#csi(sequence));
			return sequence.length;
		}
		if (next === 'O') {
			if (i + 2 >= input.length) return 0;
			const sequence = input.slice(i, i + 3);
			if (!this.#pasting) {
				const name = CSI_FINAL_KEYS[sequence[2] ?? ''];
				keys.push(key(name ?? 'unknown', sequence));
			}
			return 3;
		}
		// Alt+key: ESC and the one character after it
		const second = String.fromCodePoint(input.codePointAt(i + 1) ?? 0);
		if (!this.#pasting) keys.push(key('unknown', `\u001b${second}`));
		return 1 + second.length;
	}

	#csi(sequence: string): KeyEvent {
		const final = sequence[sequence.length - 1] ?? '';
		const params = sequence.slice(2, -1);
		if (final === '~')
			return key(CSI_TILDE_KEYS[params.split(';')[0] ?? ''] ?? 'unknown', sequence);
		const name = params === '' || /^[\d;]*$/.test(params) ? CSI_FINAL_KEYS[final] : undefined;
		return key(name ?? 'unknown', sequence);
	}
}
