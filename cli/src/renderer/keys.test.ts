import { describe, expect, it } from 'vitest';
import { KeyDecoder } from './keys.js';

const decode = (...chunks: (string | Buffer)[]) => {
	const decoder = new KeyDecoder();
	return chunks.flatMap((chunk) =>
		decoder.feed(typeof chunk === 'string' ? Buffer.from(chunk) : chunk)
	);
};
const names = (...chunks: (string | Buffer)[]) => decode(...chunks).map((key) => key.name);
const typed = (...chunks: (string | Buffer)[]) =>
	decode(...chunks)
		.map((key) => key.text ?? '')
		.join('');

describe('KeyDecoder: text', () => {
	it('splits fast typing and a paste into separate keys', () => {
		expect(names('abc\r')).toEqual(['a', 'b', 'c', 'enter']);
		expect(decode('abc').every((key) => key.text !== null && !key.ctrl)).toBe(true);
	});

	it('keeps a Thai consonant with its vowel and tone mark when they arrive together', () => {
		expect(names('ก่')).toEqual(['ก่']);
		expect(names('ก', '่')).toEqual(['ก', '่']);
		expect(typed('ระบบจอง')).toBe('ระบบจอง');
	});

	it('decodes UTF-8 split across chunks', () => {
		const bytes = Buffer.from('กา😀');
		for (let cut = 1; cut < bytes.length; cut++) {
			expect(typed(bytes.subarray(0, cut), bytes.subarray(cut))).toBe('กา😀');
		}
	});

	it('drops C0 and C1 control characters inside text', () => {
		expect(typed('a\u0000b\u0002c\u009bd')).toBe('abcd');
	});
});

describe('KeyDecoder: editing keys', () => {
	it('recognises Enter in its three spellings, with CRLF as one key', () => {
		expect(names('\r')).toEqual(['enter']);
		expect(names('\n')).toEqual(['enter']);
		expect(names('\r\n')).toEqual(['enter']);
		expect(names('\r', '\n')).toEqual(['enter', 'enter']);
	});

	it('recognises backspace, tab and escape', () => {
		expect(names('\u007f', '\b', '\t')).toEqual(['backspace', 'backspace', 'tab']);
		expect(names('\u001b')).toEqual(['escape']);
		expect(names('\u001b', 'a')).toEqual(['escape', 'a']);
	});

	it('reports control combinations with ctrl set and no text', () => {
		const [ctrlC, ctrlU] = decode('\u0003\u0015');
		expect(ctrlC).toMatchObject({ name: 'c', ctrl: true, text: null, sequence: '\u0003' });
		expect(ctrlU).toMatchObject({ name: 'u', ctrl: true, text: null });
	});
});

describe('KeyDecoder: escape sequences are single keys', () => {
	it('decodes arrows and friends without inserting their characters', () => {
		expect(names('\u001b[A\u001b[B\u001b[C\u001b[D')).toEqual(['up', 'down', 'right', 'left']);
		expect(names('\u001b[H\u001b[F\u001b[3~\u001b[2~\u001b[5~\u001b[6~')).toEqual([
			'home',
			'end',
			'delete',
			'insert',
			'pageup',
			'pagedown'
		]);
		expect(typed('\u001b[A\u001b[3~')).toBe('');
	});

	it('decodes application-mode arrows (SS3) and modified arrows', () => {
		expect(names('\u001bOA\u001bOD')).toEqual(['up', 'left']);
		expect(names('\u001b[1;5C')).toEqual(['right']);
	});

	it('turns unknown sequences into one ignored key', () => {
		const keys = decode('a\u001b[38;2;1;2;3mb\u001b[?25hc\u001bOZd');
		expect(keys.map((k) => k.name)).toEqual(['a', 'unknown', 'b', 'unknown', 'c', 'unknown', 'd']);
		expect(typed('a\u001b[38;2;1;2;3mb')).toBe('ab');
	});

	it('treats Alt+key as one ignored key', () => {
		expect(decode('\u001bx').map((k) => [k.name, k.text])).toEqual([['unknown', null]]);
	});

	it('handles a sequence split across chunks', () => {
		expect(names('\u001b[', 'A')).toEqual(['up']);
		expect(names('\u001b[1;', '5C')).toEqual(['right']);
		expect(names('\u001bO', 'A')).toEqual(['up']);
	});
});

describe('KeyDecoder: bracketed paste', () => {
	const START = '\u001b[200~';
	const END = '\u001b[201~';

	it('does not treat newlines inside a paste as Enter', () => {
		expect(names(`${START}my-app\r\n${END}`)).not.toContain('enter');
		expect(typed(`${START}my-app\r\n${END}`)).toBe('my-app ');
	});

	it('turns a run of line breaks into one space and drops other controls', () => {
		expect(typed(`${START}a\n\n\r\nb\u0000c\td${END}`)).toBe('a bc d');
	});

	it('goes back to normal keys after the paste', () => {
		expect(names(`${START}x${END}\r`)).toEqual(['x', 'enter']);
	});

	it('survives markers and content split across chunks', () => {
		expect(names('\u001b[20', '0~ab', 'c\u001b[2', '01~', '\r')).toEqual(['a', 'b', 'c', 'enter']);
	});

	it('keeps pasted Thai in one piece', () => {
		expect(typed(`${START}ระบบจองห้อง${END}`)).toBe('ระบบจองห้อง');
	});

	it('does not let an escape sequence inside a paste act as a key', () => {
		expect(typed(`${START}a\u001b[31mb${END}`)).toBe('ab');
	});
});
