/** Key event handed to `onkeydown` handlers in components. */
export interface KeyEvent {
	/**
	 * The typed character(s) for text, otherwise `'enter'`, `'backspace'`, `'escape'`, `'tab'`,
	 * `'up'`, `'down'`, `'left'`, `'right'`, `'home'`, `'end'`, `'delete'`, `'insert'`,
	 * `'pageup'`, `'pagedown'`, the letter for a Ctrl combination (`'c'`) or `'unknown'`.
	 */
	name: string;
	/** Raw characters the terminal sent for this key */
	sequence: string;
	ctrl: boolean;
	/** Text to insert (one grapheme), or null for keys that are not text */
	text: string | null;
}

export type KeyHandler = (event: KeyEvent) => void;

export interface TermFragment {
	kind: 'fragment';
	children: TermChild[];
}

export interface TermElement {
	kind: 'element';
	name: string;
	attributes: Map<string, unknown>;
	listeners: Map<string, Set<KeyHandler>>;
	children: TermChild[];
	parent: TermParent | null;
}

export interface TermText {
	kind: 'text';
	data: string;
	parent: TermParent | null;
}

export interface TermComment {
	kind: 'comment';
	data: string;
	parent: TermParent | null;
}

export type TermParent = TermFragment | TermElement;
export type TermChild = TermElement | TermText | TermComment;
export type TermNode = TermParent | TermChild;

export type TermNodes = {
	fragment: TermFragment;
	element: TermElement;
	text: TermText;
	comment: TermComment;
};
