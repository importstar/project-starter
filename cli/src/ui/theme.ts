import tokens from '../../../tokens.json';

/** Accent colours come from the root tokens.json. Body text keeps the terminal's own colour. */
export const theme = {
	accent: tokens.colors.primary['500'],
	success: tokens.colors.status.success,
	warning: tokens.colors.status.warning,
	error: tokens.colors.status.error
} as const;
