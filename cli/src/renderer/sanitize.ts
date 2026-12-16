/** Embeddings, overrides and isolates: they can make text read in a different order than written. */
const BIDI_CONTROLS = /[‪-‮⁦-⁩]/g;

/**
 * Text from the component tree goes to the terminal as data, never as commands: this removes
 * everything that could start an escape sequence (all of \p{Cc}: C0, DEL and C1, including the
 * 8-bit CSI). `\n` is the one line break left.
 */
export function sanitizeText(text: string): string {
	return text
		.replaceAll(/\r\n|\p{Zl}|\p{Zp}|\u0085/gu, '\n')
		.replaceAll('\t', ' ')
		.replaceAll(/\p{Cc}/gu, (char) => (char === '\n' ? char : ''))
		.replaceAll(BIDI_CONTROLS, '');
}
