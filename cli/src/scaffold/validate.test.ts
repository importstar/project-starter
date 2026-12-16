import { describe, expect, it } from 'vitest';
import { suggestSlug, validateProjectName, validateTargetPath } from './validate.js';

const THAI = /[\u0e00-\u0e7f]/;
const TARGET_BASENAME = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

describe('validateProjectName', () => {
	it('trims and accepts Thai and Latin names', () => {
		expect(validateProjectName('  ระบบจองห้องประชุม  ')).toEqual({
			ok: true,
			value: 'ระบบจองห้องประชุม'
		});
		expect(validateProjectName('Booking [v2] $& "quoted"')).toEqual({
			ok: true,
			value: 'Booking [v2] $& "quoted"'
		});
	});

	it('accepts exactly 100 characters and rejects 101', () => {
		expect(validateProjectName('ก'.repeat(100)).ok).toBe(true);
		const tooLong = validateProjectName('ก'.repeat(101));
		expect(tooLong.ok).toBe(false);
	});

	it('counts characters, not UTF-16 units', () => {
		expect(validateProjectName('😀'.repeat(100)).ok).toBe(true);
		expect(validateProjectName('😀'.repeat(101)).ok).toBe(false);
	});

	it.each([
		['empty', ''],
		['only spaces', '   \t '],
		['newline inside', 'line one\nline two'],
		['carriage return inside', 'a\rb'],
		['line separator', 'a\u2028b'],
		['paragraph separator', 'a\u2029b'],
		['NUL', 'a\u0000b'],
		['escape', 'a\u001b[31mb'],
		['tab inside', 'a\tb'],
		['DEL', 'a\u007fb']
	])('rejects %s with a Thai message', (_label, input) => {
		const result = validateProjectName(input);
		expect(result.ok).toBe(false);
		if (!result.ok) expect(result.message).toMatch(THAI);
	});
});

describe('validateTargetPath', () => {
	it.each([
		'my-app',
		'./my-app',
		'/tmp/work/my-app',
		'a/b/my_app.v2',
		'my-app/',
		'ชื่อ/my-app',
		'A1'
	])('accepts %s', (input) => {
		const result = validateTargetPath(input);
		expect(result.ok).toBe(true);
	});

	it.each([
		'',
		'   ',
		'-app',
		'.hidden',
		'_app',
		'my app',
		'แอป',
		'.',
		'..',
		'a/..',
		'a/b/.',
		'my\napp',
		'my\u0000app',
		'a/แอป'
	])('rejects %j with a Thai message', (input) => {
		const result = validateTargetPath(input);
		expect(result.ok).toBe(false);
		if (!result.ok) expect(result.message).toMatch(THAI);
	});
});

describe('suggestSlug', () => {
	it.each([
		['My App', 'my-app'],
		['ระบบจองห้อง Booking 2.0', 'booking-2-0'],
		['Café Münster', 'cafe-munster'],
		['  --Hello__World--  ', 'hello-world'],
		['ABC', 'abc']
	])('%j -> %j', (name, slug) => {
		expect(suggestSlug(name)).toBe(slug);
	});

	it.each(['ระบบจองห้อง', '!!!', '', '   ', '😀'])('returns an empty string for %j', (name) => {
		expect(suggestSlug(name)).toBe('');
	});

	it('limits the length without leaving a trailing hyphen', () => {
		const slug = suggestSlug(`${'word '.repeat(40)}end`);
		expect(slug.length).toBeLessThanOrEqual(50);
		expect(slug.endsWith('-')).toBe(false);
		expect(slug).toMatch(TARGET_BASENAME);
	});

	it('always produces something validateTargetPath accepts when not empty', () => {
		for (const name of ['x', '9 lives', 'A.B.C', 'ทดสอบ test-1']) {
			const slug = suggestSlug(name);
			expect(slug).not.toBe('');
			expect(validateTargetPath(slug).ok).toBe(true);
		}
	});
});
