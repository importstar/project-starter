import { describe, expect, it } from 'vitest';
import { resolveColorDepth, sgrCodes } from './color.js';

describe('resolveColorDepth', () => {
	it('passes the detected depth through', () => {
		expect(resolveColorDepth(24, {})).toBe(24);
		expect(resolveColorDepth(8, {})).toBe(8);
		expect(resolveColorDepth(4, {})).toBe(4);
		expect(resolveColorDepth(1, {})).toBe(1);
	});

	it('treats any non-empty NO_COLOR as no colour, and an empty one as unset', () => {
		expect(resolveColorDepth(24, { NO_COLOR: '1' })).toBe(1);
		expect(resolveColorDepth(24, { NO_COLOR: 'anything' })).toBe(1);
		expect(resolveColorDepth(24, { NO_COLOR: '' })).toBe(24);
	});

	it('treats TERM=dumb as no colour', () => {
		expect(resolveColorDepth(24, { TERM: 'dumb' })).toBe(1);
	});
});

describe('sgrCodes', () => {
	const blue = '#3b82f6';

	it('emits truecolor, 256-colour and 16-colour codes for the same token', () => {
		expect(sgrCodes({ color: blue }, 24)).toBe('38;2;59;130;246');
		expect(sgrCodes({ color: blue }, 8)).toBe('38;5;75');
		expect(sgrCodes({ color: blue }, 4)).toBe('94');
	});

	it('maps greys onto the grey ramp in 256 colours', () => {
		expect(sgrCodes({ color: '#808080' }, 8)).toBe('38;5;244');
		expect(sgrCodes({ color: '#000000' }, 8)).toBe('38;5;16');
		expect(sgrCodes({ color: '#ffffff' }, 8)).toBe('38;5;231');
	});

	it('emits no colour at depth 1 but keeps bold and dim', () => {
		expect(sgrCodes({ color: blue }, 1)).toBe('');
		expect(sgrCodes({ color: blue, bold: true, dim: true }, 1)).toBe('1;2');
	});

	it('puts attributes before the colour', () => {
		expect(sgrCodes({ bold: true, dim: true, inverse: true, color: '#ef4444' }, 24)).toBe(
			'1;2;7;38;2;239;68;68'
		);
	});

	it('ignores colours that are not #rrggbb', () => {
		expect(sgrCodes({ color: 'red' }, 24)).toBe('');
		expect(sgrCodes({ color: '#fff' }, 24)).toBe('');
		expect(sgrCodes({}, 24)).toBe('');
	});
});
