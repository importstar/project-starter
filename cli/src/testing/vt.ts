import stringWidth from 'string-width';

interface Line {
	cells: string[];
	/** The line continues on the next row because the terminal wrapped it, not because of a newline */
	wrapped: boolean;
}

const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

/**
 * A small terminal emulator for tests: enough of xterm to check what a frame looks like on screen.
 * It knows cursor movement, erasing, autowrap with the deferred-wrap quirk, scrolling, the
 * alternate screen and the DEC private modes the CLI switches (cursor, bracketed paste).
 */
export class VT {
	cols: number;
	rows: number;
	cursorVisible = true;
	bracketedPaste = false;
	alternate = false;
	/** every escape sequence that was understood, for assertions */
	unknownSequences: string[] = [];

	#main: Line[];
	#alt: Line[];
	#scrollback: Line[] = [];
	#x = 0;
	#y = 0;
	#pendingWrap = false;
	#saved = { x: 0, y: 0 };

	constructor(cols: number, rows: number) {
		this.cols = cols;
		this.rows = rows;
		this.#main = this.#blank();
		this.#alt = this.#blank();
	}

	get #screen(): Line[] {
		return this.alternate ? this.#alt : this.#main;
	}

	#blankLine(): Line {
		return { cells: Array<string>(this.cols).fill(' '), wrapped: false };
	}

	#blank(): Line[] {
		return Array.from({ length: this.rows }, () => this.#blankLine());
	}

	resize(cols: number, rows: number): void {
		this.cols = cols;
		this.rows = rows;
		const fit = (screen: Line[]): Line[] => {
			const next = screen.slice(0, rows).map((line) => ({
				wrapped: line.wrapped,
				cells: [
					...line.cells.slice(0, cols),
					...Array<string>(Math.max(0, cols - line.cells.length)).fill(' ')
				]
			}));
			while (next.length < rows) next.push(this.#blankLine());
			return next;
		};
		this.#main = fit(this.#main);
		this.#alt = fit(this.#alt);
		this.#x = Math.min(this.#x, cols - 1);
		this.#y = Math.min(this.#y, rows - 1);
		this.#pendingWrap = false;
	}

	cursor(): { x: number; y: number } {
		return { x: this.#x, y: this.#y };
	}

	feed(data: string): void {
		let i = 0;
		let text = '';
		const flush = (): void => {
			if (text !== '') this.#print(text);
			text = '';
		};
		while (i < data.length) {
			const char = data[i] ?? '';
			if (char === '\u001b') {
				flush();
				i = this.#escape(data, i);
			} else if (char === '\n' || char === '\r' || char === '\b' || char === '\u0007') {
				flush();
				this.#control(char);
				i++;
			} else {
				text += char;
				i++;
			}
		}
		flush();
	}

	#control(char: string): void {
		if (char === '\r') this.#x = 0;
		else if (char === '\b') this.#x = Math.max(0, this.#x - 1);
		else if (char === '\n') {
			this.#x = 0; // the tty line discipline maps \n to \r\n
			this.#lineFeed();
		}
		this.#pendingWrap = false;
	}

	#lineFeed(): void {
		if (this.#y < this.rows - 1) {
			this.#y++;
			return;
		}
		const screen = this.#screen;
		const gone = screen.shift();
		if (gone !== undefined && !this.alternate) this.#scrollback.push(gone);
		screen.push(this.#blankLine());
	}

	#print(text: string): void {
		for (const { segment } of segmenter.segment(text)) {
			const width = stringWidth(segment);
			const screen = this.#screen;
			if (width === 0) {
				const line = screen[this.#y];
				const column = this.#pendingWrap ? this.#x : this.#x - 1;
				if (line !== undefined && column >= 0)
					line.cells[column] = (line.cells[column] ?? '') + segment;
				continue;
			}
			if (this.#pendingWrap || this.#x + width > this.cols) {
				const line = screen[this.#y];
				if (line !== undefined) line.wrapped = true;
				this.#x = 0;
				this.#lineFeed();
				this.#pendingWrap = false;
			}
			const line = this.#screen[this.#y];
			if (line === undefined) continue;
			line.cells[this.#x] = segment;
			if (width === 2) line.cells[this.#x + 1] = '';
			this.#x += width;
			if (this.#x >= this.cols) {
				this.#x = this.cols - 1;
				this.#pendingWrap = true;
			}
		}
	}

	#escape(data: string, start: number): number {
		const next = data[start + 1];
		if (next === '[') {
			let j = start + 2;
			while (j < data.length && /[ -?]/.test(data[j] ?? '')) j++;
			const params = data.slice(start + 2, j);
			const final = data[j] ?? '';
			this.#csi(params, final);
			return j + 1;
		}
		if (next === ']') {
			let j = start + 2;
			while (
				j < data.length &&
				data[j] !== '\u0007' &&
				!(data[j] === '\u001b' && data[j + 1] === '\\')
			)
				j++;
			return data[j] === '\u0007' ? j + 1 : j + 2;
		}
		return start + 2;
	}

	#csi(params: string, final: string): void {
		const numbers = params
			.replace(/^\?/, '')
			.split(';')
			.map((part) => (part === '' ? 0 : parseInt(part, 10)));
		const n = (index: number, fallback: number): number => {
			const value = numbers[index];
			return value === undefined || value === 0 ? fallback : value;
		};
		const screen = this.#screen;
		this.#pendingWrap = false;
		switch (final) {
			case 'A':
				this.#y = Math.max(0, this.#y - n(0, 1));
				return;
			case 'B':
				this.#y = Math.min(this.rows - 1, this.#y + n(0, 1));
				return;
			case 'C':
				this.#x = Math.min(this.cols - 1, this.#x + n(0, 1));
				return;
			case 'D':
				this.#x = Math.max(0, this.#x - n(0, 1));
				return;
			case 'G':
				this.#x = Math.min(this.cols - 1, n(0, 1) - 1);
				return;
			case 'H':
			case 'f':
				this.#y = Math.min(this.rows - 1, n(0, 1) - 1);
				this.#x = Math.min(this.cols - 1, n(1, 1) - 1);
				return;
			case 'J': {
				const mode = numbers[0] ?? 0;
				const from = mode === 2 || mode === 3 ? 0 : this.#y + (mode === 0 ? 0 : 0);
				if (mode === 0) {
					this.#eraseLine(this.#y, this.#x, this.cols);
					for (let row = this.#y + 1; row < this.rows; row++) this.#eraseLine(row, 0, this.cols);
				} else if (mode === 1) {
					for (let row = 0; row < this.#y; row++) this.#eraseLine(row, 0, this.cols);
					this.#eraseLine(this.#y, 0, this.#x + 1);
				} else {
					for (let row = from; row < this.rows; row++) this.#eraseLine(row, 0, this.cols);
				}
				return;
			}
			case 'K': {
				const mode = numbers[0] ?? 0;
				if (mode === 0) this.#eraseLine(this.#y, this.#x, this.cols);
				else if (mode === 1) this.#eraseLine(this.#y, 0, this.#x + 1);
				else this.#eraseLine(this.#y, 0, this.cols);
				return;
			}
			case 'm':
				return;
			case 's':
				this.#saved = { x: this.#x, y: this.#y };
				return;
			case 'u':
				this.#x = this.#saved.x;
				this.#y = this.#saved.y;
				return;
			case 'h':
			case 'l': {
				const on = final === 'h';
				for (const mode of numbers) {
					if (mode === 25) this.cursorVisible = on;
					else if (mode === 2004) this.bracketedPaste = on;
					else if (mode === 1049) {
						if (on && !this.alternate) {
							this.#saved = { x: this.#x, y: this.#y };
							this.alternate = true;
							this.#alt = this.#blank();
						} else if (!on && this.alternate) {
							this.alternate = false;
							this.#x = this.#saved.x;
							this.#y = this.#saved.y;
						}
					} else this.unknownSequences.push(`CSI ?${params}${final}`);
				}
				return;
			}
			default:
				void screen;
				this.unknownSequences.push(`CSI ${params}${final}`);
		}
	}

	#eraseLine(row: number, from: number, to: number): void {
		const line = this.#screen[row];
		if (line === undefined) return;
		for (let column = from; column < Math.min(to, this.cols); column++) line.cells[column] = ' ';
		if (from === 0 && to >= this.cols) line.wrapped = false;
	}

	/** Visible rows of the active buffer, trailing spaces removed */
	lines(): string[] {
		return this.#screen.map((line) => line.cells.join('').trimEnd());
	}

	/** Rows of the normal buffer including what scrolled off, without trailing blank rows */
	history(): string[] {
		const all = [...this.#scrollback, ...this.#main].map((line) => line.cells.join('').trimEnd());
		while (all.length > 0 && all[all.length - 1] === '') all.pop();
		return all;
	}

	/** For each history row: does it continue on the next one without a real line break? */
	historyWrapped(): boolean[] {
		return [...this.#scrollback, ...this.#main]
			.slice(0, this.history().length)
			.map((line) => line.wrapped);
	}
}
