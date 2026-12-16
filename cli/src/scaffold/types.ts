export type ProgressStage = 'files' | 'git-init' | 'git-add' | 'git-commit' | 'done';

/** What the scaffold is doing now. `message` is Thai, ready to show. */
export interface ProgressEvent {
	stage: ProgressStage;
	message: string;
}

export type NextStepId =
	| 'cd'
	| 'git-init'
	| 'git-add'
	| 'git-chmod'
	| 'git-config-name'
	| 'git-config-email'
	| 'git-commit'
	| 'gh-repo-create'
	| 'lefthook-install'
	| 'open-ai-tool';

export interface NextStep {
	id: NextStepId;
	/** Thai */
	description: string;
	/** Copy-pasteable and already shell-quoted. `null` when there is nothing to type. */
	command: string | null;
}

export type WarningCode =
	| 'git-unavailable'
	| 'git-init-failed'
	| 'git-add-failed'
	| 'git-identity-missing'
	| 'git-commit-failed';

/** The files were written, but the git part did not finish. Not a failure of the scaffold. */
export interface ScaffoldWarning {
	code: WarningCode;
	/** Thai */
	message: string;
	/** Output from git, when there is any */
	detail?: string;
	/** Exact commands that finish the job, in order */
	commands: string[];
}

export type CreateErrorCode =
	| 'invalid-name'
	| 'invalid-target'
	| 'unsafe-manifest'
	| 'template-invalid'
	| 'target-not-empty'
	| 'target-is-file'
	| 'target-is-symlink'
	| 'symlink-not-permitted'
	| 'write-failed'
	| 'cancelled';

export interface CreateError {
	code: CreateErrorCode;
	/** Thai */
	message: string;
}

export type GitOutcome = 'committed' | 'skipped' | 'incomplete';

export type CreateProjectResult =
	| {
			ok: true;
			/** Absolute path of the new project */
			targetDir: string;
			/** Last segment of the target, also the suggested repository name */
			dirName: string;
			version: string;
			filesWritten: number;
			git: GitOutcome;
			warnings: ScaffoldWarning[];
			nextSteps: NextStep[];
	  }
	| { ok: false; error: CreateError };
