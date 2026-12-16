import { describe, expect, it } from 'vitest';
import { sanitizeText } from './sanitize.js';

describe('sanitizeText', () => {
	it('keeps ordinary text, Thai and emoji untouched', () => {
		expect(sanitizeText('ระบบจอง Booking 😀 ✓')).toBe('ระบบจอง Booking 😀 ✓');
	});

	it('removes escape characters so no sequence can be formed', () => {
		const result = sanitizeText('a\u001b[31mred\u001b]0;title\u0007b');
		expect(result).not.toContain('\u001b');
		expect(result).not.toContain('\u0007');
		expect(result).toBe('a[31mred]0;titleb');
	});

	it('removes the 8-bit CSI and the rest of C1', () => {
		expect(sanitizeText('a\u009b31mb\u0090x\u009dy')).toBe('a31mbxy');
	});

	it('removes NUL, backspace, bell, DEL and other C0', () => {
		expect(sanitizeText('a\u0000b\u0008c\u0007d\u007fe\u000bf\u000cg')).toBe('abcdefg');
	});

	it('keeps newlines as the only line break and normalises the others', () => {
		expect(sanitizeText('a\nb')).toBe('a\nb');
		expect(sanitizeText('a\r\nb')).toBe('a\nb');
		expect(sanitizeText('a\rb')).toBe('ab');
		expect(sanitizeText('a b c')).toBe('a\nb\nc');
		expect(sanitizeText('a\u0085b')).toBe('a\nb');
	});

	it('turns tabs into a space', () => {
		expect(sanitizeText('a\tb')).toBe('a b');
	});

	it('removes bidirectional overrides that can reorder what the user reads', () => {
		expect(sanitizeText('a‮b⁦c⁩d')).toBe('abcd');
	});
});
