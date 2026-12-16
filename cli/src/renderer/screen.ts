import { sgrCodes, type ColorDepth } from './color.js';
import { layoutTree, type Row } from './layout.js';
import type { TermFragment } from './nodes.js';

export interface ScreenOptions {
	root: TermFragment;
	/** Everything goes out through here, one call per frame */
	write(data: string): void;
	size(): { columns: number; rows: number };
	depth: ColorDepth;
	/** Widest the frame gets on a big terminal. Default 80 */
	maxWidth?: number;
}

const ENTER = '\u001b[?1049h\u001b[?25l\u001b[?2004h\u001b[2J';
const LEAVE = '\u001b[0m\u001b[?2004l\u001b[?25h\u001b[?1049l';

/**
 * Draws the component tree.
 *
 * Live frames use the alternate screen: every row is placed with an absolute cursor move and
 * cleared first, so there is no cursor-up arithmetic to get wrong after a resize or when the
 * frame is taller than the terminal (the last `rows` rows are shown). `finish()` leaves the
 * alternate screen and prints the final frame as ordinary text, so it stays in the scrollback.
 */
export class Screen {
	readonly #options: ScreenOptions;
	#entered = false;
	#lastFrame = '';

	constructor(options: ScreenOptions) {
		this.#options = options;
	}

	#paint(row: Row): string {
		return row.spans
			.map((span) => {
				const codes = sgrCodes(span.style, this.#options.depth);
				return codes === '' ? span.text : `\u001b[${codes}m${span.text}\u001b[0m`;
			})
			.join('');
	}

	#width(): number {
		return Math.max(1, Math.min(this.#options.size().columns, this.#options.maxWidth ?? 80));
	}

	enter(): void {
		if (this.#entered) return;
		this.#entered = true;
		this.#options.write(ENTER);
	}

	draw(force = false): void {
		if (!this.#entered) return;
		const { rows: height } = this.#options.size();
		const rows = layoutTree(this.#options.root, { width: this.#width(), overflow: 'clip' });
		const visible = rows.length > height ? rows.slice(rows.length - height) : rows;
		let frame = visible
			.map((row, index) => `\u001b[${index + 1};1H\u001b[2K${this.#paint(row)}`)
			.join('');
		if (visible.length < height) frame += `\u001b[${visible.length + 1};1H\u001b[J`;
		if (!force && frame === this.#lastFrame) return;
		this.#lastFrame = frame;
		this.#options.write(frame);
	}

	/** The terminal changed size: clear it and draw again */
	resize(): void {
		if (!this.#entered) return;
		this.#lastFrame = '';
		this.#options.write('\u001b[2J');
		this.draw(true);
	}

	/** Puts the terminal back as it was. Safe to call any number of times. */
	leave(): void {
		if (!this.#entered) return;
		this.#entered = false;
		this.#options.write(LEAVE);
	}

	/** Leaves the alternate screen and prints the whole final frame, commands unbroken. */
	finish(): void {
		const wasEntered = this.#entered;
		const rows = layoutTree(this.#options.root, { width: this.#width(), overflow: 'allow' });
		const text = rows.map((row) => `${this.#paint(row)}\n`).join('');
		if (wasEntered) {
			this.#entered = false;
			this.#options.write(LEAVE + text);
		} else {
			this.#options.write(text);
		}
	}
}
