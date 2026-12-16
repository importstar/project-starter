/** Key event handed to `onkeydown` handlers in components. */
export interface KeyEvent {
	/** `'a'`, `'enter'`, `'backspace'`, `'escape'`, `'c'` (with ctrl) or `'unknown'` */
	name: string;
	/** Raw bytes the terminal sent */
	sequence: string;
	ctrl: boolean;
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
