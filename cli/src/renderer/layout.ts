import stringWidth from 'string-width';
import type { Style } from './color.js';
import type { TermChild, TermElement, TermFragment } from './nodes.js';
import { sanitizeText } from './sanitize.js';

export interface Span {
	text: string;
	style: Style;
}

/** One screen row: styled text, no escape codes yet. */
export interface Row {
	spans: Span[];
	/** Display columns */
	width: number;
}

export interface LayoutOptions {
	/** Columns available */
	width: number;
	/**
	 * `clip`: no row is wider than `width` (live frames).
	 * `allow`: a `wrap="none"` line is kept whole, so a command can be copied from the final frame.
	 */
	overflow: 'clip' | 'allow';
}

export function rowText(row: Row): string {
	return row.spans.map((span) => span.text).join('');
}

interface Cell {
	text: string;
	width: number;
	style: Style;
}

type Wrap = 'wrap' | 'truncate' | 'none';

const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
const BASE_STYLE: Style = { bold: false, dim: false, inverse: false };
const ELLIPSIS = '…';

// ---- attributes ------------------------------------------------------------------------

/** `<txt bold>` reaches the renderer as '' (not true); `bold={false}` as false. */
function flag(value: unknown, fallback: boolean): boolean {
	if (value === undefined) return fallback;
	return value === '' || value === true || value === 'true';
}

function count(value: unknown): number {
	const number =
		typeof value === 'number' ? value : typeof value === 'string' ? parseInt(value, 10) : 0;
	return Number.isFinite(number) && number > 0 ? Math.floor(number) : 0;
}

function styleOf(element: TermElement, inherited: Style): Style {
	const color = element.attributes.get('color');
	const resolved = typeof color === 'string' ? color : inherited.color;
	return {
		bold: flag(element.attributes.get('bold'), inherited.bold === true),
		dim: flag(element.attributes.get('dim'), inherited.dim === true),
		inverse: flag(element.attributes.get('inverse'), inherited.inverse === true),
		...(resolved === undefined ? {} : { color: resolved })
	};
}

// ---- text ------------------------------------------------------------------------------

function pushText(lines: Cell[][], data: string, style: Style): void {
	const parts = sanitizeText(data).split('\n');
	parts.forEach((part, index) => {
		if (index > 0) lines.push([]);
		const line = lines[lines.length - 1];
		if (line === undefined) return;
		for (const { segment } of segmenter.segment(part)) {
			line.push({ text: segment, width: stringWidth(segment), style });
		}
	});
}

function collect(node: TermChild, style: Style, lines: Cell[][]): void {
	if (node.kind === 'comment') return;
	if (node.kind === 'text') return pushText(lines, node.data, style);
	const own = styleOf(node, style);
	for (const child of node.children) collect(child, own, lines);
}

const sameStyle = (a: Style, b: Style): boolean =>
	a.bold === b.bold && a.dim === b.dim && a.inverse === b.inverse && a.color === b.color;

function toRow(cells: readonly Cell[]): Row {
	const spans: Span[] = [];
	let width = 0;
	for (const cell of cells) {
		width += cell.width;
		const last = spans[spans.length - 1];
		if (last !== undefined && sameStyle(last.style, cell.style)) last.text += cell.text;
		else spans.push({ text: cell.text, style: cell.style });
	}
	return { spans, width };
}

const widthOf = (cells: readonly Cell[]): number =>
	cells.reduce((sum, cell) => sum + cell.width, 0);
const isSpace = (cell: Cell): boolean => cell.text === ' ';

function truncate(cells: Cell[], width: number): Cell[] {
	if (widthOf(cells) <= width) return cells;
	const kept: Cell[] = [];
	let used = 0;
	for (const cell of cells) {
		if (used + cell.width > width - 1) break;
		kept.push(cell);
		used += cell.width;
	}
	const style = kept[kept.length - 1]?.style ?? cells[0]?.style ?? BASE_STYLE;
	kept.push({ text: ELLIPSIS, width: 1, style });
	return kept;
}

function wrapCells(cells: Cell[], width: number): Cell[][] {
	// a glyph wider than the whole row cannot be shown; keep the row within the width
	const fitted = cells.map((cell) =>
		cell.width > width ? { text: '?', width: 1, style: cell.style } : cell
	);
	const rows: Cell[][] = [];
	let row: Cell[] = [];
	let rowWidth = 0;
	const flush = (): void => {
		rows.push(row);
		row = [];
		rowWidth = 0;
	};
	for (const cell of fitted) {
		// a space that starts a continuation row is the one the wrap replaced
		if (rows.length > 0 && row.length === 0 && isSpace(cell)) continue;
		if (isSpace(cell) && rowWidth + cell.width > width) {
			flush();
			continue;
		}
		while (cell.width > 0 && rowWidth + cell.width > width && row.length > 0) {
			const lastSpace = row.findLastIndex(isSpace);
			if (lastSpace === -1) {
				flush();
			} else {
				const tail = row.slice(lastSpace + 1);
				rows.push(row.slice(0, lastSpace));
				row = tail;
				rowWidth = widthOf(tail);
			}
		}
		row.push(cell);
		rowWidth += cell.width;
	}
	rows.push(row);
	return rows;
}

function layoutTxt(
	element: TermElement,
	width: number,
	overflow: LayoutOptions['overflow']
): Row[] {
	const lines: Cell[][] = [[]];
	collect(element, BASE_STYLE, lines);
	const wrapValue = element.attributes.get('wrap');
	const wrap: Wrap = wrapValue === 'truncate' || wrapValue === 'none' ? wrapValue : 'wrap';
	return lines.flatMap((cells) => {
		if (wrap === 'wrap') return wrapCells(cells, width).map(toRow);
		if (wrap === 'none' && overflow === 'allow') return [toRow(cells)];
		return [toRow(truncate(cells, width))];
	});
}

// ---- boxes -----------------------------------------------------------------------------

function layoutChildren(
	children: readonly TermChild[],
	width: number,
	overflow: LayoutOptions['overflow']
): Row[] {
	return children.flatMap((child): Row[] => {
		if (child.kind === 'comment') return [];
		if (child.kind === 'text') {
			if (child.data.trim() === '') return [];
			const lines: Cell[][] = [[]];
			pushText(lines, child.data, BASE_STYLE);
			return lines.flatMap((cells) => wrapCells(cells, width).map(toRow));
		}
		return child.name === 'txt'
			? layoutTxt(child, width, overflow)
			: layoutBox(child, width, overflow);
	});
}

const spaces = (columns: number): Span => ({ text: ' '.repeat(columns), style: BASE_STYLE });
const BLANK: Row = { spans: [], width: 0 };

function layoutBox(
	element: TermElement,
	width: number,
	overflow: LayoutOptions['overflow']
): Row[] {
	let border = element.attributes.has('border') && element.attributes.get('border') !== 'none';
	let padding = count(element.attributes.get('padding'));
	if (width - (border ? 2 : 0) - 2 * padding < 1) {
		border = false;
		padding = 0;
	}
	const inner = width - (border ? 2 : 0) - 2 * padding;
	const rows = [
		...Array<Row>(padding).fill(BLANK),
		...layoutChildren(element.children, inner, overflow),
		...Array<Row>(padding).fill(BLANK)
	];

	if (!border) {
		return rows.map((row) =>
			padding === 0 || row.width === 0
				? row
				: { spans: [spaces(padding), ...row.spans], width: row.width + padding }
		);
	}

	const color = element.attributes.get('color');
	const edgeStyle: Style = { ...BASE_STYLE, ...(typeof color === 'string' ? { color } : {}) };
	const edge = (text: string): Span => ({ text, style: edgeStyle });
	const bar = '─'.repeat(width - 2);
	const sides = rows.map((row): Row => {
		const right = inner - row.width + padding;
		const spans = [edge('│'), spaces(padding), ...row.spans, spaces(right), edge('│')];
		return { spans: spans.filter((span) => span.text !== ''), width };
	});
	return [{ spans: [edge(`╭${bar}╮`)], width }, ...sides, { spans: [edge(`╰${bar}╯`)], width }];
}

export function layoutTree(root: TermFragment, options: LayoutOptions): Row[] {
	return layoutChildren(root.children, Math.max(1, options.width), options.overflow);
}
