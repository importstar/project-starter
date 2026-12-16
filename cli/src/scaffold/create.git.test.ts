import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { sampleManifest } from '../testing/fixtures.js';
import {
	IDENTITY,
	committedModes,
	git,
	isolatedGitEnv,
	makeTmpDir,
	registerTmpCleanup
} from '../testing/helpers.js';
import { createProject, type CreateProjectResult } from './create.js';

registerTmpCleanup();

const NOW = new Date(2026, 11, 16, 9, 30);
const MESSAGE = 'chore: init project from project-starter v2.1.0';

function setup(extraEnv: Record<string, string> = {}, identity = true) {
	const cwd = makeTmpDir('ps-git');
	const home = makeTmpDir('ps-home');
	const env = isolatedGitEnv(home, { ...(identity ? IDENTITY : {}), ...extraEnv });
	return { cwd, home, env, target: join(cwd, 'my-app') };
}

async function run(
	cwd: string,
	env: NodeJS.ProcessEnv,
	overrides: { target?: string } = {}
): Promise<Extract<CreateProjectResult, { ok: true }>> {
	const result = await createProject(
		{
			manifest: sampleManifest(),
			projectName: 'ระบบจอง',
			target: overrides.target ?? 'my-app',
			cwd,
			env,
			now: NOW,
			platform: 'linux'
		},
		() => {}
	);
	if (!result.ok) throw new Error(result.error.message);
	return result;
}

describe('createProject: git', () => {
	it('commits everything on main with the expected message and no leftovers', async () => {
		const { cwd, env, target } = setup();
		const result = await run(cwd, env);
		expect(result.git).toBe('committed');
		expect(result.warnings).toEqual([]);
		expect(git(['log', '--format=%s'], target, env).trim()).toBe(MESSAGE);
		expect(git(['rev-parse', '--abbrev-ref', 'HEAD'], target, env).trim()).toBe('main');
		expect(git(['rev-list', '--count', 'HEAD'], target, env).trim()).toBe('1');
		expect(git(['status', '--porcelain', '--untracked-files=all'], target, env)).toBe('');

		const modes = committedModes(target, env);
		const expected = new Map(sampleManifest().files.map((entry) => [entry.path, entry.mode]));
		expect(Object.fromEntries(modes)).toEqual(Object.fromEntries(expected));
	});

	it('does not set an identity of its own', async () => {
		const { cwd, env, target } = setup();
		await run(cwd, env);
		expect(git(['log', '--format=%an <%ae>'], target, env).trim()).toBe(
			'Test Author <author@example.test>'
		);
		const local = readFileSync(join(target, '.git/config'), 'utf8');
		expect(local).not.toMatch(/\[user\]/);
	});

	it('commits .claude even when a global gitignore ignores it', async () => {
		const { cwd, home, env, target } = setup();
		writeFileSync(join(home, 'ignore'), '.claude/\n.claude\n');
		writeFileSync(join(home, 'gitconfig'), `[core]\n\texcludesFile = ${join(home, 'ignore')}\n`);
		const result = await run(cwd, env);
		expect(result.git).toBe('committed');
		const modes = committedModes(target, env);
		expect(modes.has('.claude/settings.json')).toBe(true);
		expect(modes.has('.claude/hooks/run.sh')).toBe(true);
		expect(modes.has('.claude/skills')).toBe(true);
		expect(modes.size).toBe(sampleManifest().files.length);
	});

	it('keeps executable bits when core.fileMode is false', async () => {
		const { cwd, env, target } = setup({
			GIT_CONFIG_COUNT: '1',
			GIT_CONFIG_KEY_0: 'core.fileMode',
			GIT_CONFIG_VALUE_0: 'false'
		});
		await run(cwd, env);
		expect(git(['config', '--get', 'core.fileMode'], target, env).trim()).toBe('false');
		expect(committedModes(target, env).get('.claude/hooks/run.sh')).toBe('100755');
		expect(committedModes(target, env).get('AGENTS.md')).toBe('100644');
	});

	it('ignores GIT_DIR, GIT_WORK_TREE and GIT_INDEX_FILE inherited from the caller', async () => {
		const decoyRoot = makeTmpDir('ps-decoy');
		const decoyEnv = isolatedGitEnv(makeTmpDir('ps-home'), IDENTITY);
		git(['init', '-q', '-b', 'main'], decoyRoot, decoyEnv);
		writeFileSync(join(decoyRoot, 'decoy.txt'), 'decoy');
		const { cwd, env, target } = setup({
			GIT_DIR: join(decoyRoot, '.git'),
			GIT_WORK_TREE: decoyRoot,
			GIT_INDEX_FILE: join(decoyRoot, '.git/index')
		});
		const result = await run(cwd, env);
		expect(result.git).toBe('committed');
		expect(existsSync(join(target, '.git'))).toBe(true);
		expect(committedModes(target, isolatedGitEnv(makeTmpDir('ps-home'))).size).toBe(
			sampleManifest().files.length
		);
		// the decoy repository saw nothing
		expect(git(['status', '--porcelain'], decoyRoot, decoyEnv).trim()).toBe('?? decoy.txt');
		expect(() => git(['rev-parse', '--verify', 'HEAD'], decoyRoot, decoyEnv)).toThrow();
	});

	it('does not bypass hooks: a failing pre-commit hook keeps the files and returns a warning', async () => {
		const { cwd, home, env, target } = setup();
		const hooks = join(home, 'hooks');
		mkdirSync(hooks);
		writeFileSync(join(hooks, 'pre-commit'), '#!/bin/sh\necho "no commits today" >&2\nexit 1\n');
		chmodSync(join(hooks, 'pre-commit'), 0o755);
		writeFileSync(join(home, 'gitconfig'), `[core]\n\thooksPath = ${hooks}\n`);
		const result = await run(cwd, env);
		expect(result.git).toBe('incomplete');
		expect(result.warnings).toHaveLength(1);
		expect(result.warnings[0]).toMatchObject({ code: 'git-commit-failed' });
		expect(result.warnings[0]?.detail).toContain('no commits today');
		expect(existsSync(join(target, 'README.md'))).toBe(true);
		expect(() => git(['rev-parse', '--verify', 'HEAD'], target, env)).toThrow();
		expect(result.nextSteps.map((s) => s.id)).toEqual([
			'cd',
			'git-commit',
			'gh-repo-create',
			'lefthook-install',
			'open-ai-tool'
		]);
	});

	it('does not bypass signing: a failing signer keeps the files and returns a warning', async () => {
		const { cwd, env, target } = setup({
			GIT_CONFIG_COUNT: '2',
			GIT_CONFIG_KEY_0: 'commit.gpgsign',
			GIT_CONFIG_VALUE_0: 'true',
			GIT_CONFIG_KEY_1: 'gpg.program',
			GIT_CONFIG_VALUE_1: join(cwd0(), 'no-such-gpg')
		});
		const result = await run(cwd, env);
		expect(result.git).toBe('incomplete');
		expect(result.warnings[0]).toMatchObject({ code: 'git-commit-failed' });
		expect(existsSync(join(target, 'README.md'))).toBe(true);
	});
});

function cwd0(): string {
	return makeTmpDir('ps-nogpg');
}

describe('createProject: git problems are warnings, not failures', () => {
	it('without a git identity: keeps the files staged and tells the user what to run', async () => {
		const { cwd, env, target } = setup({}, false);
		const result = await run(cwd, env);
		expect(result.git).toBe('incomplete');
		expect(result.warnings).toHaveLength(1);
		const [warning] = result.warnings;
		expect(warning).toMatchObject({ code: 'git-identity-missing' });
		expect(warning?.commands).toEqual([
			'git config --global user.name "Your Name"',
			'git config --global user.email "you@example.com"',
			`git commit -m '${MESSAGE}'`
		]);
		expect(warning?.message).toMatch(/[฀-๿]/);

		expect(existsSync(join(target, '.git'))).toBe(true);
		expect(existsSync(join(target, 'README.md'))).toBe(true);
		expect(() => git(['rev-parse', '--verify', 'HEAD'], target, env)).toThrow();
		const staged = git(['diff', '--cached', '--name-only'], target, env).split('\n');
		expect(staged).toContain('README.md');
		expect(staged).toContain('.claude/settings.json');
		// no identity written anywhere
		expect(readFileSync(join(target, '.git/config'), 'utf8')).not.toMatch(/\[user\]/);

		expect(result.nextSteps.map((s) => s.id)).toEqual([
			'cd',
			'git-config-name',
			'git-config-email',
			'git-commit',
			'gh-repo-create',
			'lefthook-install',
			'open-ai-tool'
		]);
	});

	it('does not commit under an identity git would only guess (EMAIL variable, no user.email)', async () => {
		const { cwd, env, target } = setup(
			{
				GIT_AUTHOR_NAME: 'Test Author',
				GIT_COMMITTER_NAME: 'Test Author',
				EMAIL: 'guessed@example.test'
			},
			false
		);
		const result = await run(cwd, env);
		expect(result.git).toBe('incomplete');
		expect(result.warnings[0]).toMatchObject({ code: 'git-identity-missing' });
		expect(() => git(['rev-parse', '--verify', 'HEAD'], target, env)).toThrow();
	});

	it('when git is not installed: keeps the files and lists every git command', async () => {
		const { cwd, env, target } = setup();
		const empty = makeTmpDir('ps-emptybin');
		const result = await run(cwd, { ...env, PATH: empty });
		expect(result.git).toBe('incomplete');
		expect(result.warnings).toHaveLength(1);
		expect(result.warnings[0]).toMatchObject({ code: 'git-unavailable' });
		expect(existsSync(join(target, '.git'))).toBe(false);
		expect(existsSync(join(target, 'README.md'))).toBe(true);
		expect(result.warnings[0]?.commands).toEqual([
			'git init -b main',
			'git add -A -f',
			'git update-index --chmod=+x -- .claude/hooks/run.sh',
			`git commit -m '${MESSAGE}'`
		]);
		expect(result.nextSteps.map((s) => s.id)).toEqual([
			'cd',
			'git-init',
			'git-add',
			'git-chmod',
			'git-commit',
			'gh-repo-create',
			'lefthook-install',
			'open-ai-tool'
		]);
	});

	it('reports progress through the git stages', async () => {
		const { cwd, env } = setup();
		const stages: string[] = [];
		await createProject(
			{ manifest: sampleManifest(), projectName: 'x', target: 'my-app', cwd, env, now: NOW },
			(event) => stages.push(event.stage)
		);
		expect(stages).toEqual(['files', 'git-init', 'git-add', 'git-commit', 'done']);
	});
});
