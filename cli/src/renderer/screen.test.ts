import { describe, expect, it } from 'vitest';
import { fragment, h } from '../testing/tree.js';
import { VT } from '../testing/vt.js';
import type { ColorDepth } from './color.js';
import { Screen } from './screen.js';

function setup(columns: number, rows: number, tree = fragment(), depth: ColorDepth = 24) {
	const vt = new VT(columns, rows);
	const writes: string[] = [];
	const size = { columns, rows };
	const screen = new Screen({
		root: tree,
		depth,
		size: () => size,
		write: (data) => {
			writes.push(data);
			vt.feed(data);
		}
	});
	return {
		vt,
		screen,
		writes,
		resize(next: { columns: number; rows: number }) {
			size.columns = next.columns;
			size.rows = next.rows;
			vt.resize(next.columns, next.rows);
		}
	};
}

const txt = (text: string, attributes: Record<string, unknown> = {}) => h('txt', attributes, text);

describe('Screen: live frame on the alternate screen', () => {
	it('enters the alternate screen, hides the cursor, turns on bracketed paste, and draws from the top', () => {
		const tree = fragment(h('box', {}, txt('หนึ่ง'), txt('two')));
		const { vt, screen } = setup(20, 5, tree);
		vt.feed('prompt$ ');
		screen.enter();
		screen.draw();
		expect(vt.alternate).toBe(true);
		expect(vt.cursorVisible).toBe(false);
		expect(vt.bracketedPaste).toBe(true);
		expect(vt.lines()).toEqual(['หนึ่ง', 'two', '', '', '']);
	});

	it('clears rows left over from a taller previous frame', () => {
		const tree = fragment(h('box', {}, txt('a'), txt('b'), txt('c')));
		const { vt, screen } = setup(20, 5, tree);
		screen.enter();
		screen.draw();
		tree.children.length = 0;
		tree.children.push(h('box', {}, txt('only')));
		tree.children[0]!.parent = tree;
		screen.draw();
		expect(vt.lines()).toEqual(['only', '', '', '', '']);
	});

	it('never writes a row wider than the terminal, even for wide and combining text', () => {
		const tree = fragment(
			h('box', { border: 'round', padding: 1 }, txt('สวัสดีครับ ยินดีต้อนรับสู่ระบบ 日本語 😀 hello world'))
		);
		for (const columns of [10, 17, 40]) {
			const { vt, screen } = setup(columns, 40, tree);
			screen.enter();
			screen.draw();
			// no row wrapped, so no row spilled over its width
			expect(vt.historyWrapped().some(Boolean)).toBe(false);
			expect(vt.lines()[0]?.startsWith('╭')).toBe(true);
			expect(
				vt.lines().filter((line) => line.startsWith('╭') || line.startsWith('╰'))
			).toHaveLength(2);
		}
	});

	it('shows the bottom of a frame taller than the terminal, without scrolling', () => {
		const rows = Array.from({ length: 12 }, (_, index) => txt(`row ${index + 1}`));
		const { vt, screen } = setup(20, 5, fragment(h('box', {}, ...rows)));
		screen.enter();
		screen.draw();
		expect(vt.lines()).toEqual(['row 8', 'row 9', 'row 10', 'row 11', 'row 12']);
		expect(vt.cursor().y).toBeLessThan(5);
		screen.leave();
		expect(vt.history()).toEqual([]);
	});

	it('redraws at the new size after a resize, leaving nothing of the old layout', () => {
		const tree = fragment(h('box', { border: 'round' }, txt('hello world, this is long')));
		const { vt, screen, resize } = setup(40, 8, tree);
		screen.enter();
		screen.draw();
		expect(vt.lines()[0]).toBe(`╭${'─'.repeat(38)}╮`);
		resize({ columns: 16, rows: 6 });
		screen.resize();
		expect(vt.lines()).toEqual([
			`╭${'─'.repeat(14)}╮`,
			'│hello world,  │',
			'│this is long  │',
			`╰${'─'.repeat(14)}╯`,
			'',
			''
		]);
	});

	it('does not write again when nothing changed', () => {
		const { screen, writes } = setup(20, 5, fragment(txt('x')));
		screen.enter();
		screen.draw();
		const count = writes.length;
		screen.draw();
		expect(writes.length).toBe(count);
	});

	it('caps the width so a wide terminal does not stretch the frame', () => {
		const { vt, screen } = setup(200, 4, fragment(h('box', { border: 'round' }, txt('x'))));
		screen.enter();
		screen.draw();
		expect(vt.lines()[0]).toBe(`╭${'─'.repeat(78)}╮`);
	});
});

describe('Screen: colour', () => {
	it('uses truecolor, 256 colours, 16 colours or none, and keeps bold without colour', () => {
		const tree = fragment(txt('hi', { bold: '', color: '#3b82f6' }));
		const run = (depth: ColorDepth) => {
			const { screen, writes } = setup(20, 3, tree, depth);
			screen.enter();
			screen.draw();
			return writes.join('');
		};
		expect(run(24)).toContain('\u001b[1;38;2;59;130;246mhi\u001b[0m');
		expect(run(8)).toContain('\u001b[1;38;5;75mhi\u001b[0m');
		expect(run(4)).toContain('\u001b[1;94mhi\u001b[0m');
		const plain = run(1);
		expect(plain).toContain('\u001b[1mhi\u001b[0m');
		expect(plain).not.toMatch(/\u001b\[[0-9;]*3[0-9]/);
	});

	it('emits nothing for unstyled text', () => {
		const { screen, writes } = setup(20, 3, fragment(txt('plain')));
		screen.enter();
		screen.draw();
		expect(writes.join('')).toContain('plain');
		expect(writes.join('')).not.toContain('plain\u001b[0m');
	});
});

describe('Screen: leaving', () => {
	it('restores the terminal modes and is safe to call twice', () => {
		const { vt, screen, writes } = setup(20, 5, fragment(txt('x')));
		screen.enter();
		screen.draw();
		screen.leave();
		expect(vt.alternate).toBe(false);
		expect(vt.cursorVisible).toBe(true);
		expect(vt.bracketedPaste).toBe(false);
		const count = writes.length;
		screen.leave();
		expect(writes.length).toBe(count);
	});

	it('does not touch the terminal if it never entered', () => {
		const { screen, writes } = setup(20, 5, fragment(txt('x')));
		screen.leave();
		expect(writes).toEqual([]);
	});

	it('prints the final frame into the normal screen, below what was there before', () => {
		const tree = fragment(h('box', {}, txt('เสร็จแล้ว'), txt('next steps')));
		const { vt, screen } = setup(30, 6, tree);
		vt.feed('prompt$ run\n');
		screen.enter();
		screen.draw();
		screen.finish();
		expect(vt.alternate).toBe(false);
		expect(vt.history()).toEqual(['prompt$ run', 'เสร็จแล้ว', 'next steps']);
		expect(vt.cursorVisible).toBe(true);
	});

	it('keeps a long command in one logical line so it can be copied', () => {
		const command = 'gh repo create my-app --private --source . --push';
		const tree = fragment(h('box', {}, txt('ขั้นต่อไป'), txt(command, { wrap: 'none' })));
		const { vt, screen } = setup(24, 6, tree);
		screen.enter();
		screen.draw();
		// live: clipped to the width
		expect(vt.lines()[1]?.endsWith('…')).toBe(true);
		screen.finish();
		const history = vt.history();
		const wrapped = vt.historyWrapped();
		const start = history.findIndex((line) => line.startsWith('gh repo create'));
		expect(start).toBeGreaterThan(-1);
		let joined = '';
		for (let i = start; i < history.length; i++) {
			joined += history[i];
			if (!wrapped[i]) break;
		}
		expect(joined).toBe(command);
	});

	it('prints a final frame taller than the terminal in full', () => {
		const rows = Array.from({ length: 12 }, (_, index) => txt(`row ${index + 1}`));
		const { vt, screen } = setup(20, 5, fragment(h('box', {}, ...rows)));
		screen.enter();
		screen.draw();
		screen.finish();
		expect(vt.history()).toEqual(rows.map((_, index) => `row ${index + 1}`));
	});
});
