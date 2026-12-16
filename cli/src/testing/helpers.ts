import { spawnSync } from 'node:child_process';
import {
	lstatSync,
	mkdirSync,
	mkdtempSync,
	readdirSync,
	readFileSync,
	readlinkSync,
	realpathSync,
	rmSync,
	writeFileSync
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, afterEach } from 'vitest';

const tmpDirs: string[] = [];

/** A real temp directory that is removed after the current test. */
export function makeTmpDir(label = 'ps'): string {
	const dir = realpathSync(mkdtempSync(join(tmpdir(), `${label}-`)));
	tmpDirs.push(dir);
	return dir;
}

/** Remove temp dirs after each test, or after the whole file when they are made in `beforeAll`. */
export function registerTmpCleanup(scope: 'each' | 'file' = 'each'): void {
	const cleanup = (): void => {
		for (const dir of tmpDirs.splice(0)) rmSync(dir, { recursive: true, force: true });
	};
	if (scope === 'each') afterEach(cleanup);
	else afterAll(cleanup);
}

/**
 * Environment for git that ignores the developer's own configuration: no global or system
 * config, no identity, and none of the variables git sets when it runs a hook.
 */
export function isolatedGitEnv(
	home: string,
	extra: Record<string, string> = {}
): NodeJS.ProcessEnv {
	const env: NodeJS.ProcessEnv = {};
	for (const [key, value] of Object.entries(process.env)) {
		if (key.startsWith('GIT_') || key === 'EMAIL') continue;
		env[key] = value;
	}
	return {
		...env,
		HOME: home,
		XDG_CONFIG_HOME: join(home, 'xdg'),
		GIT_CONFIG_GLOBAL: join(home, 'gitconfig'),
		GIT_CONFIG_SYSTEM: join(home, 'gitconfig-system'),
		GIT_CONFIG_NOSYSTEM: '1',
		...extra
	};
}

export const IDENTITY = {
	GIT_AUTHOR_NAME: 'Test Author',
	GIT_AUTHOR_EMAIL: 'author@example.test',
	GIT_COMMITTER_NAME: 'Test Committer',
	GIT_COMMITTER_EMAIL: 'committer@example.test'
};

export function git(args: string[], cwd: string, env: NodeJS.ProcessEnv): string {
	const result = spawnSync('git', args, {
		cwd,
		env,
		encoding: 'utf8',
		maxBuffer: 64 * 1024 * 1024
	});
	if (result.status !== 0) {
		throw new Error(`git ${args.join(' ')} failed (${result.status}): ${result.stderr}`);
	}
	return result.stdout;
}

export function writeFixture(root: string, path: string, content: string, mode = 0o644): void {
	const full = join(root, path);
	mkdirSync(dirname(full), { recursive: true });
	writeFileSync(full, content, { mode });
}

export interface TreeEntry {
	mode: '100644' | '100755' | '120000';
	/** file content, or the link target for a symlink */
	data: string;
}

/** Every file and symlink under `root` (without `.git`), keyed by posix path. Does not follow links. */
export function readTree(root: string): Map<string, TreeEntry> {
	const tree = new Map<string, TreeEntry>();
	const walk = (relative: string): void => {
		for (const name of readdirSync(join(root, relative)).sort()) {
			if (relative === '' && name === '.git') continue;
			const path = relative === '' ? name : `${relative}/${name}`;
			const full = join(root, path);
			const stat = lstatSync(full);
			if (stat.isSymbolicLink()) tree.set(path, { mode: '120000', data: readlinkSync(full) });
			else if (stat.isDirectory()) walk(path);
			else {
				tree.set(path, {
					mode: (stat.mode & 0o111) !== 0 ? '100755' : '100644',
					data: readFileSync(full, 'utf8')
				});
			}
		}
	};
	walk('');
	return tree;
}

/** `git ls-tree -r HEAD` as path -> mode. */
export function committedModes(repo: string, env: NodeJS.ProcessEnv): Map<string, string> {
	const modes = new Map<string, string>();
	for (const record of git(['ls-tree', '-r', '-z', 'HEAD'], repo, env).split('\0')) {
		if (record === '') continue;
		const tab = record.indexOf('\t');
		modes.set(record.slice(tab + 1), record.slice(0, record.indexOf(' ')));
	}
	return modes;
}
