export type ColorDepth = 1 | 4 | 8 | 24;

export interface Style {
	/** `#rrggbb`, taken from tokens.json */
	color?: string | undefined;
	bold?: boolean | undefined;
	dim?: boolean | undefined;
	inverse?: boolean | undefined;
}

/** What `getColorDepth()` reported, adjusted for NO_COLOR (any non-empty value) and TERM=dumb. */
export function resolveColorDepth(detected: number, env: NodeJS.ProcessEnv): ColorDepth {
	if (env.NO_COLOR !== undefined && env.NO_COLOR !== '') return 1;
	if (env.TERM === 'dumb') return 1;
	if (detected >= 24) return 24;
	if (detected >= 8) return 8;
	if (detected >= 4) return 4;
	return 1;
}

type Rgb = readonly [number, number, number];

function parseHex(hex: string): Rgb | null {
	const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
	if (match === null) return null;
	return [
		parseInt(match[1] ?? '0', 16),
		parseInt(match[2] ?? '0', 16),
		parseInt(match[3] ?? '0', 16)
	];
}

/** xterm's default values for the 16 ANSI colours */
const ANSI16: readonly Rgb[] = [
	[0, 0, 0],
	[205, 0, 0],
	[0, 205, 0],
	[205, 205, 0],
	[0, 0, 238],
	[205, 0, 205],
	[0, 205, 205],
	[229, 229, 229],
	[127, 127, 127],
	[255, 0, 0],
	[0, 255, 0],
	[255, 255, 0],
	[92, 92, 255],
	[255, 0, 255],
	[0, 255, 255],
	[255, 255, 255]
];

function to256([r, g, b]: Rgb): number {
	if (r === g && g === b) {
		if (r < 8) return 16;
		if (r > 248) return 231;
		return Math.round(((r - 8) / 247) * 24) + 232;
	}
	const level = (value: number): number => Math.round((value / 255) * 5);
	return 16 + 36 * level(r) + 6 * level(g) + level(b);
}

function to16([r, g, b]: Rgb): number {
	let best = 0;
	let bestDistance = Infinity;
	ANSI16.forEach(([cr, cg, cb], index) => {
		const distance = (r - cr) ** 2 + (g - cg) ** 2 + (b - cb) ** 2;
		if (distance < bestDistance) {
			bestDistance = distance;
			best = index;
		}
	});
	return best < 8 ? 30 + best : 90 + (best - 8);
}

/** The SGR parameters for a style, e.g. `1;38;2;59;130;246`, or an empty string for none. */
export function sgrCodes(style: Style, depth: ColorDepth): string {
	const codes: string[] = [];
	if (style.bold === true) codes.push('1');
	if (style.dim === true) codes.push('2');
	if (style.inverse === true) codes.push('7');
	const rgb = style.color === undefined ? null : parseHex(style.color);
	if (rgb !== null && depth !== 1) {
		if (depth === 24) codes.push(`38;2;${rgb[0]};${rgb[1]};${rgb[2]}`);
		else if (depth === 8) codes.push(`38;5;${to256(rgb)}`);
		else codes.push(String(to16(rgb)));
	}
	return codes.join(';');
}
