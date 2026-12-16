import { describe, expect, it } from 'vitest';
import { quoteArg } from './shell.js';

describe('quoteArg (posix)', () => {
	it('leaves safe words alone', () => {
		expect(quoteArg('my-app', 'linux')).toBe('my-app');
		expect(quoteArg('/tmp/a_b/c.d', 'darwin')).toBe('/tmp/a_b/c.d');
	});

	it('single-quotes anything else', () => {
		expect(quoteArg('my app', 'linux')).toBe("'my app'");
		expect(quoteArg('', 'linux')).toBe("''");
		expect(quoteArg('$HOME `id` $(id) ; & |', 'linux')).toBe("'$HOME `id` $(id) ; & |'");
		expect(quoteArg('~root', 'linux')).toBe("'~root'");
		expect(quoteArg('ชื่อ', 'linux')).toBe("'ชื่อ'");
	});

	it('escapes single quotes', () => {
		expect(quoteArg("it's", 'linux')).toBe(`'it'\\''s'`);
	});
});

describe('quoteArg (win32)', () => {
	it('double-quotes arguments that need it', () => {
		expect(quoteArg('my-app', 'win32')).toBe('my-app');
		expect(quoteArg('C:\\Users\\a b', 'win32')).toBe('"C:\\Users\\a b"');
		expect(quoteArg('say "hi"', 'win32')).toBe('"say \\"hi\\""');
	});
});
