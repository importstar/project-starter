import { describe, expect, it } from 'vitest';
import { VT } from './vt.js';

describe('VT (the test emulator)', () => {
	it('prints, moves and erases', () => {
		const vt = new VT(10, 4);
		vt.feed('hello\r\nworld');
		expect(vt.lines()).toEqual(['hello', 'world', '', '']);
		vt.feed('\u001b[1;1H\u001b[2K\u001b[Jx');
		expect(vt.lines()).toEqual(['x', '', '', '']);
	});

	it('counts Thai combining marks as zero width and wide characters as two', () => {
		const vt = new VT(10, 2);
		vt.feed('ก่า日');
		expect(vt.cursor().x).toBe(4);
		expect(vt.lines()[0]).toBe('ก่า日');
	});

	it('wraps late: a full row does not wrap until the next character', () => {
		const vt = new VT(5, 3);
		vt.feed('abcde');
		expect(vt.cursor()).toEqual({ x: 4, y: 0 });
		vt.feed('f');
		expect(vt.lines()).toEqual(['abcde', 'f', '']);
		expect(vt.historyWrapped()[0]).toBe(true);
	});

	it('erase-to-end-of-line in the deferred-wrap state erases the last character', () => {
		const vt = new VT(5, 2);
		vt.feed('abcde\u001b[K');
		expect(vt.lines()[0]).toBe('abcd');
	});

	it('scrolls into history and keeps the alternate screen separate', () => {
		const vt = new VT(6, 2);
		vt.feed('1\n2\n3');
		expect(vt.lines()).toEqual(['2', '3']);
		expect(vt.history()).toEqual(['1', '2', '3']);
		vt.feed('\u001b[?1049h\u001b[HALT');
		expect(vt.lines()).toEqual(['ALT', '']);
		vt.feed('\u001b[?1049l');
		expect(vt.lines()).toEqual(['2', '3']);
		expect(vt.alternate).toBe(false);
	});

	it('tracks the cursor and bracketed paste modes', () => {
		const vt = new VT(5, 2);
		vt.feed('\u001b[?25l\u001b[?2004h');
		expect(vt.cursorVisible).toBe(false);
		expect(vt.bracketedPaste).toBe(true);
		vt.feed('\u001b[?25h\u001b[?2004l');
		expect(vt.cursorVisible).toBe(true);
		expect(vt.bracketedPaste).toBe(false);
	});
});
