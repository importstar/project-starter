import { spawn } from 'node:child_process';
import { sanitizedGitEnv } from './git-env.js';
import { quoteArg, quoteCommand } from './shell.js';
import type { NextStep, ScaffoldWarning } from './types.js';

export interface GitResult {
	/** null when git could not be started */
	status: number | null;
	stdout: string;
	stderr: string;
	spawnError?: NodeJS.ErrnoException;
}

/** Runs git with an argument array and no shell. */
export function runGit(
	args: readonly string[],
	cwd: string,
	env: NodeJS.ProcessEnv,
	signal?: AbortSignal
): Promise<GitResult> {
	return new Promise((resolve) => {
		let stdout = '';
		let stderr = '';
		let settled = false;
		const finish = (result: GitResult): void => {
			if (settled) return;
			settled = true;
			resolve(result);
		};
		const child = spawn('git', [...args], {
			cwd,
			env: sanitizedGitEnv(env),
			shell: false,
			windowsHide: true,
			stdio: ['ignore', 'pipe', 'pipe'],
			...(signal === undefined ? {} : { signal })
		});
		child.stdout.setEncoding('utf8').on('data', (chunk: string) => (stdout += chunk));
		child.stderr.setEncoding('utf8').on('data', (chunk: string) => (stderr += chunk));
		child.on('error', (error: NodeJS.ErrnoException) =>
			finish({ status: null, stdout, stderr, spawnError: error })
		);
		child.on('close', (status) => finish({ status, stdout, stderr }));
	});
}

export function commitMessage(version: string): string {
	return `chore: init project from project-starter v${version}`;
}

export interface GitContext {
	version: string;
	/** Paths whose mode is 100755 */
	executables: readonly string[];
	platform: NodeJS.Platform;
}

type GitStepId = Extract<
	NextStep['id'],
	'git-init' | 'git-add' | 'git-chmod' | 'git-config-name' | 'git-config-email' | 'git-commit'
>;

function step(id: GitStepId, description: string, command: string): NextStep {
	return { id, description, command };
}

/** The commands that do what this module does, for when the user has to do it by hand. */
export function gitSteps(
	which: 'all' | 'from-add' | 'identity-and-commit' | 'commit',
	context: GitContext
): NextStep[] {
	const { version, executables, platform } = context;
	const init = step('git-init', 'สร้าง git repository', 'git init -b main');
	const add = step('git-add', 'เพิ่มไฟล์ทั้งหมด (-f กันไฟล์ที่ถูก gitignore ส่วนตัวตกหล่น)', 'git add -A -f');
	const chmod = step(
		'git-chmod',
		'ตั้งสิทธิ์ไฟล์ที่ต้องรันได้',
		quoteCommand(['git', 'update-index', '--chmod=+x', '--', ...executables], platform)
	);
	const commit = step(
		'git-commit',
		'commit แรก',
		`git commit -m ${quoteArg(commitMessage(version), platform)}`
	);
	const configName = step(
		'git-config-name',
		'ตั้งชื่อผู้ใช้ git (ครั้งเดียวต่อเครื่อง)',
		'git config --global user.name "Your Name"'
	);
	const configEmail = step(
		'git-config-email',
		'ตั้งอีเมลผู้ใช้ git (ครั้งเดียวต่อเครื่อง)',
		'git config --global user.email "you@example.com"'
	);
	const maybeChmod = executables.length > 0 ? [chmod] : [];
	switch (which) {
		case 'all':
			return [init, add, ...maybeChmod, commit];
		case 'from-add':
			return [add, ...maybeChmod, commit];
		case 'identity-and-commit':
			return [configName, configEmail, commit];
		case 'commit':
			return [commit];
	}
}

export interface GitProblem {
	warning: ScaffoldWarning;
	/** What the user must run, in order, to finish what failed */
	steps: NextStep[];
}

export type GitReport =
	| { committed: true; cancelled: false }
	| { committed: false; cancelled: true }
	| { committed: false; cancelled: false; problem: GitProblem };

export interface GitProgress {
	(stage: 'git-init' | 'git-add' | 'git-commit'): void;
}

function problem(
	code: ScaffoldWarning['code'],
	message: string,
	steps: NextStep[],
	detail?: string
): GitReport {
	const commands = steps.flatMap((s) => (s.command === null ? [] : [s.command]));
	const warning: ScaffoldWarning = { code, message, commands };
	if (detail !== undefined && detail.trim() !== '') warning.detail = detail.trim();
	return { committed: false, cancelled: false, problem: { warning, steps } };
}

/**
 * git init, add, commit. Anything that goes wrong comes back as a problem with the commands to
 * finish by hand; the files stay where they are.
 */
export async function commitInitialFiles(
	dir: string,
	env: NodeJS.ProcessEnv,
	context: GitContext,
	signal: AbortSignal | undefined,
	progress: GitProgress
): Promise<GitReport> {
	const cancelled: GitReport = { committed: false, cancelled: true };
	const git = (args: readonly string[]): Promise<GitResult> => runGit(args, dir, env, signal);
	if (signal?.aborted) return cancelled;
	progress('git-init');
	if (signal?.aborted) return cancelled;
	const init = await git(['init', '-b', 'main']);
	if (signal?.aborted) return cancelled;
	if (init.spawnError !== undefined) {
		const missing = init.spawnError.code === 'ENOENT';
		return problem(
			missing ? 'git-unavailable' : 'git-init-failed',
			missing
				? 'ไม่พบคำสั่ง git ในเครื่อง สร้างไฟล์เสร็จแล้ว แต่ยังไม่ได้สร้าง repository ติดตั้ง git แล้วรันคำสั่งด้านล่าง'
				: `เริ่มรัน git ไม่ได้: ${init.spawnError.message}`,
			gitSteps('all', context)
		);
	}
	if (init.status !== 0) {
		return problem(
			'git-init-failed',
			'git init ไม่สำเร็จ ไฟล์ถูกสร้างครบแล้ว รันคำสั่งด้านล่างเองเมื่อแก้ปัญหาแล้ว',
			gitSteps('all', context),
			init.stderr
		);
	}

	// -f: a personal global gitignore can list .claude/ and the files would silently go missing
	progress('git-add');
	if (signal?.aborted) return cancelled;
	const add = await git(['add', '-A', '-f']);
	if (signal?.aborted) return cancelled;
	if (add.status !== 0) {
		return problem(
			'git-add-failed',
			'git add ไม่สำเร็จ ไฟล์ถูกสร้างครบแล้ว รันคำสั่งด้านล่างเองเมื่อแก้ปัญหาแล้ว',
			gitSteps('from-add', context),
			add.stderr
		);
	}
	if (context.executables.length > 0) {
		// survives core.fileMode=false, where `git add` would record every file as 100644
		const chmod = await git(['update-index', '--chmod=+x', '--', ...context.executables]);
		if (signal?.aborted) return cancelled;
		if (chmod.status !== 0) {
			return problem(
				'git-add-failed',
				'ตั้งสิทธิ์ไฟล์ที่ต้องรันได้ไม่สำเร็จ ไฟล์ถูกสร้างครบแล้ว รันคำสั่งด้านล่างเองเมื่อแก้ปัญหาแล้ว',
				gitSteps('from-add', context).filter((s) => s.id !== 'git-add'),
				chmod.stderr
			);
		}
	}

	progress('git-commit');
	if (signal?.aborted) return cancelled;
	// useConfigOnly: never commit under a name and email git guessed from the user and hostname
	const strict = ['-c', 'user.useConfigOnly=true'];
	const [author, committer] = await Promise.all([
		git([...strict, 'var', 'GIT_AUTHOR_IDENT']),
		git([...strict, 'var', 'GIT_COMMITTER_IDENT'])
	]);
	if (signal?.aborted) return cancelled;
	if (author.status !== 0 || committer.status !== 0) {
		return problem(
			'git-identity-missing',
			'ยังไม่ได้ตั้งชื่อและอีเมลของ git จึงยังไม่ได้ commit ไฟล์ถูกสร้างและ add ครบแล้ว ตั้งค่าแล้ว commit ตามคำสั่งด้านล่าง',
			gitSteps('identity-and-commit', context)
		);
	}
	const commit = await runGit(
		[...strict, 'commit', '-m', commitMessage(context.version)],
		dir,
		env
	);
	if (commit.status !== 0) {
		return problem(
			'git-commit-failed',
			'git commit ไม่สำเร็จ (อาจเป็น hook หรือการเซ็นชื่อ commit ของคุณ) ไฟล์ถูกสร้างและ add ครบแล้ว แก้ปัญหาแล้วรันคำสั่งด้านล่าง',
			gitSteps('commit', context),
			commit.stderr || commit.stdout
		);
	}
	return { committed: true, cancelled: false };
}
