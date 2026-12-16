import { describe, expect, it } from 'vitest';
import { fillReadme, findMissingPlaceholders, formatLocalDate } from './readme.js';

const README = [
	'# 🚀 [Project Name] (Client Project Delivery)',
	'',
	'> intro mentions [Project Name] again in prose',
	'',
	'| Field | Value |',
	'| :--- | :--- |',
	'| **Template** | project-starter `v[X.Y.Z]` · สร้างเมื่อ [YYYY-MM-DD] |',
	'| **Other** | v[X.Y.Z] and [YYYY-MM-DD] elsewhere |',
	'',
	'## [Project Name] second heading'
].join('\n');

const VALUES = { name: 'ระบบจอง', version: '2.1.0', date: '2026-12-16' };

describe('fillReadme', () => {
	it('changes only the first heading and the Template row', () => {
		const result = fillReadme(README, VALUES).split('\n');
		const before = README.split('\n');
		const changed = result.flatMap((line, index) => (line === before[index] ? [] : [index]));
		expect(changed).toEqual([0, 6]);
		expect(result[0]).toBe('# 🚀 ระบบจอง (Client Project Delivery)');
		expect(result[6]).toBe('| **Template** | project-starter `v2.1.0` · สร้างเมื่อ 2026-12-16 |');
		expect(result).toHaveLength(before.length);
	});

	it('keeps replacement patterns in the name literal', () => {
		const name = "$& $1 $$ $` $' $<x>";
		const result = fillReadme(README, { ...VALUES, name });
		expect(result.split('\n')[0]).toBe(`# 🚀 ${name} (Client Project Delivery)`);
	});

	it('keeps replacement patterns in the version and date literal', () => {
		const result = fillReadme(README, { name: 'x', version: '$&', date: '$`' });
		expect(result.split('\n')[6]).toBe('| **Template** | project-starter `v$&` · สร้างเมื่อ $` |');
	});

	it('throws a clear error when the heading placeholder is missing', () => {
		expect(() => fillReadme('# Already named\n', VALUES)).toThrow(/\[Project Name\]/);
	});

	it('throws a clear error when the Template row is missing', () => {
		expect(() => fillReadme('# [Project Name]\n\nno table\n', VALUES)).toThrow(/Template/);
	});

	it('preserves CRLF line endings', () => {
		const crlf = README.replaceAll('\n', '\r\n');
		const result = fillReadme(crlf, VALUES);
		expect(result.split('\r\n')[0]).toBe('# 🚀 ระบบจอง (Client Project Delivery)');
		expect(result.split('\r\n')[6]).toContain('`v2.1.0`');
	});
});

describe('findMissingPlaceholders', () => {
	it('is empty for a good README', () => {
		expect(findMissingPlaceholders(README)).toEqual([]);
	});

	it('names each missing placeholder', () => {
		expect(findMissingPlaceholders('# Named\n')).toHaveLength(2);
		expect(findMissingPlaceholders('# [Project Name]\n')).toEqual([
			expect.stringContaining('Template')
		]);
	});

	it('does not accept a placeholder only in a later heading', () => {
		const readme = README.replace('# 🚀 [Project Name]', '# 🚀 Named');
		expect(findMissingPlaceholders(readme)).toEqual([expect.stringContaining('heading')]);
	});
});

describe('formatLocalDate', () => {
	it('uses local calendar fields, zero padded', () => {
		expect(formatLocalDate(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
		expect(formatLocalDate(new Date(2026, 11, 16, 0, 0))).toBe('2026-12-16');
	});
});
