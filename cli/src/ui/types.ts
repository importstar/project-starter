import type { CreateError, CreateProjectResult, ProgressEvent } from '../scaffold/index.js';

export interface AppProps {
	version: string;
	/** Relative folders are resolved against this when showing the full path */
	cwd: string;
	/** `--no-git` makes this false */
	git: boolean;
	initialName: string;
	initialDir: string;
	/** Is the folder usable? Called while typing and again before creating. */
	checkTarget(target: string): CreateError | null;
	create(
		input: { name: string; target: string },
		onProgress: (event: ProgressEvent) => void
	): Promise<CreateProjectResult>;
	/** Called once, after the last screen is in the tree */
	onfinish(outcome: 'success' | 'error'): void;
}
