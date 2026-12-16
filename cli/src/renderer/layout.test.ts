import stringWidth from 'string-width';
import { describe, expect, it } from 'vitest';
import { fragment, h } from '../testing/tree.js';
import { layoutTree, rowText, type Row } from './layout.js';

const lay = (
	root: ReturnType<typeof fragment>,
	width: number,
	overflow: 'clip' | 'allow' = 'clip'
): Row[] => layoutTree(root, { width, overflow });
const texts = (rows: Row[]): string[] => rows.map(rowText);

describe('layoutTree: text', () => {
	it('stacks txt elements, one row each, and ignores whitespace between elements', () => {
		const rows = lay(
			fragment(h('box', {}, ' ', h('txt', {}, 'one'), '\n  ', h('txt', {}, 'two'), ' ')),
			20
		);
		expect(texts(rows)).toEqual(['one', 'two']);
	});

	it('keeps the style of nested txt and inherits it', () => {
		const rows = lay(
			fragment(h('txt', { bold: '', color: '#ef4444' }, 'a ', h('txt', { dim: true }, 'b'), ' c')),
			20
		);
		expect(rows).toHaveLength(1);
		expect(rows[0]?.spans.map((s) => [s.text, s.style])).toEqual([
			['a ', { bold: true, dim: false, inverse: false, color: '#ef4444' }],
			['b', { bold: true, dim: true, inverse: false, color: '#ef4444' }],
			[' c', { bold: true, dim: false, inverse: false, color: '#ef4444' }]
		]);
	});

	it('reads boolean attributes the way Svelte passes them', () => {
		const rows = lay(
			fragment(
				h('txt', { bold: '' }, 'a'),
				h('txt', { bold: true }, 'b'),
				h('txt', { bold: false }, 'c'),
				h('txt', {}, 'd')
			),
			20
		);
		expect(rows.map((row) => row.spans[0]?.style.bold)).toEqual([true, true, false, false]);
	});

	it('draws an empty txt as a blank row', () => {
		expect(texts(lay(fragment(h('txt', {}), h('txt', {}, 'x')), 10))).toEqual(['', 'x']);
	});

	it('splits on newlines', () => {
		expect(texts(lay(fragment(h('txt', {}, 'a\nb\n\nc')), 10))).toEqual(['a', 'b', '', 'c']);
	});

	it('strips control characters so text cannot inject escapes', () => {
		const rows = lay(fragment(h('txt', {}, 'x\u001b[2Jy\u009b31mz\u0007')), 40);
		expect(texts(rows)).toEqual(['x[2Jy31mz']);
		expect(JSON.stringify(rows)).not.toContain('\\u001b');
	});
});

describe('layoutTree: wrapping', () => {
	it('wraps Latin text at spaces', () => {
		expect(texts(lay(fragment(h('txt', {}, 'hello brave new world')), 11))).toEqual([
			'hello brave',
			'new world'
		]);
	});

	it('breaks a word longer than the width', () => {
		expect(texts(lay(fragment(h('txt', {}, 'abcdefghij')), 4))).toEqual(['abcd', 'efgh', 'ij']);
	});

	it('wraps Thai on grapheme boundaries, never separating a vowel or tone mark from its consonant', () => {
		const thai = 'ระบบจองห้องประชุมที่พักผ่อนสวยงามมาก';
		for (const width of [5, 7, 10, 13]) {
			const rows = lay(fragment(h('txt', {}, thai)), width);
			expect(texts(rows).join('')).toBe(thai);
			for (const row of rows) {
				expect(stringWidth(rowText(row))).toBeLessThanOrEqual(width);
				// a row never starts with a combining mark
				expect(rowText(row)).not.toMatch(/^[ัิ-ฺ็-๎]/);
			}
		}
	});

	it('counts wide characters as two columns', () => {
		const rows = lay(fragment(h('txt', {}, '日本語テキスト')), 6);
		expect(texts(rows)).toEqual(['日本語', 'テキス', 'ト']);
		for (const row of rows) expect(row.width).toBeLessThanOrEqual(6);
	});

	it('keeps an emoji sequence in one piece', () => {
		const rows = lay(fragment(h('txt', {}, 'ab👨‍👩‍👧cd')), 3);
		expect(texts(rows).join('')).toBe('ab👨‍👩‍👧cd');
		expect(texts(rows).some((row) => row.includes('👨‍👩‍👧'))).toBe(true);
	});

	it('keeps the style on every row of a wrapped span', () => {
		const rows = lay(fragment(h('txt', { color: '#10b981' }, 'abcdef')), 3);
		expect(rows).toHaveLength(2);
		for (const row of rows) expect(row.spans.every((s) => s.style.color === '#10b981')).toBe(true);
	});

	it('truncates with an ellipsis when asked', () => {
		const rows = lay(fragment(h('txt', { wrap: 'truncate' }, 'abcdefghij')), 6);
		expect(texts(rows)).toEqual(['abcde…']);
	});

	it('clips a no-wrap line to the width while live, and leaves it whole in the final frame', () => {
		const command = 'gh repo create my-app --private --source . --push';
		const node = fragment(h('txt', { wrap: 'none' }, command));
		const live = lay(node, 20, 'clip');
		expect(live).toHaveLength(1);
		expect(live[0]?.width).toBeLessThanOrEqual(20);
		expect(rowText(live[0] as Row).endsWith('…')).toBe(true);
		expect(texts(lay(node, 20, 'allow'))).toEqual([command]);
	});

	it('never produces a row wider than the width in clip mode', () => {
		const mixed = 'สวัสดี hello 日本語 world 😀😀😀 ระบบจองห้องประชุม';
		for (const width of [1, 2, 3, 8, 21, 40]) {
			for (const row of lay(
				fragment(h('box', { border: 'round', padding: 1 }, h('txt', {}, mixed))),
				width
			)) {
				expect(stringWidth(rowText(row))).toBeLessThanOrEqual(width);
				expect(row.width).toBe(stringWidth(rowText(row)));
			}
		}
	});
});

describe('layoutTree: box', () => {
	it('draws a round border with exact corners and padding', () => {
		const rows = lay(fragment(h('box', { border: 'round', padding: 1 }, h('txt', {}, 'hi'))), 10);
		expect(texts(rows)).toEqual([
			'╭────────╮',
			'│        │',
			'│ hi     │',
			'│        │',
			'╰────────╯'
		]);
	});

	it('pads rows with Thai text so the right border lines up', () => {
		const rows = lay(
			fragment(h('box', { border: 'round' }, h('txt', {}, 'ติดตั้ง'), h('txt', {}, 'ok'))),
			12
		);
		expect(texts(rows)).toEqual(['╭──────────╮', '│ติดตั้ง      │', '│ok        │', '╰──────────╯']);
		for (const row of rows) expect(stringWidth(rowText(row))).toBe(12);
	});

	it('wraps text inside the border width', () => {
		const rows = lay(fragment(h('box', { border: 'round' }, h('txt', {}, 'aaaa bbbb cccc'))), 10);
		expect(texts(rows)).toEqual([
			'╭────────╮',
			'│aaaa    │',
			'│bbbb    │',
			'│cccc    │',
			'╰────────╯'
		]);
	});

	it('draws padding without a border', () => {
		expect(texts(lay(fragment(h('box', { padding: 1 }, h('txt', {}, 'x'))), 5))).toEqual([
			'',
			' x',
			''
		]);
	});

	it('nests boxes', () => {
		const rows = lay(
			fragment(h('box', { border: 'round' }, h('box', { border: 'round' }, h('txt', {}, 'x')))),
			9
		);
		expect(texts(rows)).toEqual(['╭───────╮', '│╭─────╮│', '││x    ││', '│╰─────╯│', '╰───────╯']);
	});

	it('gives the border the box colour', () => {
		const rows = lay(
			fragment(h('box', { border: 'round', color: '#3b82f6' }, h('txt', {}, 'x'))),
			6
		);
		expect(rows[0]?.spans[0]?.style.color).toBe('#3b82f6');
		expect(rows[1]?.spans.find((s) => s.text === 'x')?.style.color).toBeUndefined();
	});

	it('drops the decoration instead of producing a negative width', () => {
		const rows = lay(fragment(h('box', { border: 'round', padding: 3 }, h('txt', {}, 'abc'))), 4);
		expect(rows.length).toBeGreaterThan(0);
		for (const row of rows) expect(row.width).toBeLessThanOrEqual(4);
	});

	it('treats an unknown element like a box', () => {
		expect(texts(lay(fragment(h('whatever', {}, h('txt', {}, 'a'))), 5))).toEqual(['a']);
	});

	it('accepts numbers as strings, as in padding="1"', () => {
		expect(texts(lay(fragment(h('box', { padding: '1' }, h('txt', {}, 'x'))), 5))).toEqual([
			'',
			' x',
			''
		]);
	});
});
