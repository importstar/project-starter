import {
	chmodSync,
	existsSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	statSync,
	symlinkSync,
	writeFileSync
} from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { sampleEntries, sampleManifest } from '../testing/fixtures.js';
import { isolatedGitEnv, makeTmpDir, readTree, registerTmpCleanup } from '../testing/helpers.js';
import { createProject, describeFsError, type ProgressEvent } from './create.js';
import type { ManifestEntry } from './manifest.js';

registerTmpCleanup();

const NOW = new Date(2026, 11, 16, 9, 30);
const THAI = /[\u0e00-\u0e7f]/;

function setup() {
	const cwd = makeTmpDir('ps-create');
	const env = isolatedGitEnv(makeTmpDir('ps-home'));
	return { cwd, env };
}

describe('createProject: files', () => {
	it('writes every manifest entry with the right path, mode and link target', async () => {
		const { cwd, env } = setup();
		const manifest = sampleManifest();
		const result = await createProject(
			{ manifest, projectName: 'ระบบจอง', target: 'my-app', cwd, env, now: NOW, git: false },
			() => {}
		);
		expect(result.ok).toBe(true);

		const tree = readTree(join(cwd, 'my-app'));
		const expected = new Map(
			manifest.files.map((entry) => [
				entry.path,
				{ mode: entry.mode, data: entry.mode === '120000' ? entry.target : entry.content }
			])
		);
		// README is the only file whose content is allowed to differ
		const actualReadme = tree.get('README.md');
		tree.delete('README.md');
		expected.delete('README.md');
		expect(Object.fromEntries(tree)).toEqual(Object.fromEntries(expected));
		expect(actualReadme?.mode).toBe('100644');
	});

	it('sets modes explicitly even under a restrictive umask', async () => {
		const { cwd, env } = setup();
		const previous = process.umask(0o077);
		try {
			await createProject(
				{
					manifest: sampleManifest(),
					projectName: 'x',
					target: 'my-app',
					cwd,
					env,
					now: NOW,
					git: false
				},
				() => {}
			);
		} finally {
			process.umask(previous);
		}
		const script = statSync(join(cwd, 'my-app/.claude/hooks/run.sh')).mode & 0o777;
		const plain = statSync(join(cwd, 'my-app/AGENTS.md')).mode & 0o777;
		expect(script).toBe(0o755);
		expect(plain).toBe(0o644);
	});

	it('changes only the first heading and the Template row of README.md', async () => {
		const { cwd, env } = setup();
		const manifest = sampleManifest();
		await createProject(
			{ manifest, projectName: 'ระบบจอง', target: 'my-app', cwd, env, now: NOW, git: false },
			() => {}
		);
		const original = (manifest.files.find((e) => e.path === 'README.md') as { content: string })
			.content;
		const actual = readFileSync(join(cwd, 'my-app/README.md'), 'utf8').split('\n');
		const before = original.split('\n');
		expect(actual).toHaveLength(before.length);
		const changed = actual.flatMap((line, index) => (line === before[index] ? [] : [index]));
		expect(changed).toEqual([0, 6]);
		expect(actual[0]).toBe('# 🚀 ระบบจอง (Client Project Delivery)');
		expect(actual[6]).toBe('| **Template** | project-starter `v2.1.0` · สร้างเมื่อ 2026-12-16 |');
	});

	it('never alters .template-version, even when the manifest and CLI versions differ', async () => {
		const { cwd, env } = setup();
		const entries = sampleEntries().map((entry) =>
			entry.path === '.template-version' ? { ...entry, content: '9.9.9\n' } : entry
		);
		await createProject(
			{
				manifest: sampleManifest(entries),
				projectName: 'x',
				target: 'my-app',
				cwd,
				env,
				now: NOW,
				git: false
			},
			() => {}
		);
		expect(readFileSync(join(cwd, 'my-app/.template-version'), 'utf8')).toBe('9.9.9\n');
	});

	it('keeps "$&" and other replacement patterns in the project name literal', async () => {
		const { cwd, env } = setup();
		const name = "A $& B $1 $' $` $$";
		await createProject(
			{
				manifest: sampleManifest(),
				projectName: `  ${name}  `,
				target: 'my-app',
				cwd,
				env,
				now: NOW,
				git: false
			},
			() => {}
		);
		const first = readFileSync(join(cwd, 'my-app/README.md'), 'utf8').split('\n')[0];
		expect(first).toBe(`# 🚀 ${name} (Client Project Delivery)`);
	});

	it('accepts an existing empty directory and keeps it', async () => {
		const { cwd, env } = setup();
		mkdirSync(join(cwd, 'my-app'));
		const result = await createProject(
			{
				manifest: sampleManifest(),
				projectName: 'x',
				target: 'my-app',
				cwd,
				env,
				now: NOW,
				git: false
			},
			() => {}
		);
		expect(result.ok).toBe(true);
		expect(existsSync(join(cwd, 'my-app/README.md'))).toBe(true);
	});

	it('creates missing parent directories', async () => {
		const { cwd, env } = setup();
		const result = await createProject(
			{
				manifest: sampleManifest(),
				projectName: 'x',
				target: 'a/b/my-app',
				cwd,
				env,
				now: NOW,
				git: false
			},
			() => {}
		);
		expect(result.ok).toBe(true);
		expect(existsSync(join(cwd, 'a/b/my-app/README.md'))).toBe(true);
	});
});

describe('createProject: refusing', () => {
	it('leaves a non-empty directory exactly as it was', async () => {
		const { cwd, env } = setup();
		const target = join(cwd, 'my-app');
		mkdirSync(join(target, 'keep'), { recursive: true });
		writeFileSync(join(target, 'keep/mine.txt'), 'precious');
		writeFileSync(join(target, '.hidden'), 'also precious');
		const before = readTree(target);
		const result = await createProject(
			{ manifest: sampleManifest(), projectName: 'x', target: 'my-app', cwd, env, now: NOW },
			() => {}
		);
		expect(result).toMatchObject({ ok: false, error: { code: 'target-not-empty' } });
		if (!result.ok) expect(result.error.message).toMatch(THAI);
		expect(readTree(target)).toEqual(before);
		expect(existsSync(join(target, '.git'))).toBe(false);
	});

	it('refuses an existing file', async () => {
		const { cwd, env } = setup();
		writeFileSync(join(cwd, 'my-app'), 'a file');
		const result = await createProject(
			{ manifest: sampleManifest(), projectName: 'x', target: 'my-app', cwd, env, now: NOW },
			() => {}
		);
		expect(result).toMatchObject({ ok: false, error: { code: 'target-is-file' } });
		expect(readFileSync(join(cwd, 'my-app'), 'utf8')).toBe('a file');
	});

	it('refuses a symlink, even one pointing to an empty directory', async () => {
		const { cwd, env } = setup();
		mkdirSync(join(cwd, 'real'));
		symlinkSync(join(cwd, 'real'), join(cwd, 'my-app'));
		const result = await createProject(
			{ manifest: sampleManifest(), projectName: 'x', target: 'my-app', cwd, env, now: NOW },
			() => {}
		);
		expect(result).toMatchObject({ ok: false, error: { code: 'target-is-symlink' } });
		expect(readdirSync(join(cwd, 'real'))).toEqual([]);
	});

	it.each([
		['an empty name', '', 'my-app', 'invalid-name'],
		['a multi-line name', 'a\nb', 'my-app', 'invalid-name'],
		['a bad folder name', 'ok', 'แอป', 'invalid-target'],
		['a folder starting with a dot', 'ok', '.app', 'invalid-target']
	])('rejects %s before touching the disk', async (_label, projectName, target, code) => {
		const { cwd, env } = setup();
		const result = await createProject(
			{ manifest: sampleManifest(), projectName, target, cwd, env, now: NOW },
			() => {}
		);
		expect(result).toMatchObject({ ok: false, error: { code } });
		if (!result.ok) expect(result.error.message).toMatch(THAI);
		expect(readdirSync(cwd)).toEqual([]);
	});
});

describe('createProject: unsafe manifests', () => {
	const file = (path: string): ManifestEntry => ({ path, mode: '100644', content: 'x' });
	const link = (path: string, target: string): ManifestEntry => ({ path, mode: '120000', target });

	it.each([
		['parent traversal', [file('../evil.txt')]],
		['nested traversal', [file('a/../../evil.txt')]],
		['absolute path', [file('/tmp/evil.txt')]],
		['windows absolute path', [file('C:/evil.txt')]],
		['backslash path', [file('a\\..\\evil.txt')]],
		['empty segment', [file('a//b.txt')]],
		['dot segment', [file('a/./b.txt')]],
		['trailing slash', [file('a/')]],
		['git directory', [file('.git/config')]],
		['nested git directory', [file('sub/.GIT/hooks/pre-commit')]],
		['NUL in path', [file('a\u0000b')]],
		['absolute symlink target', [link('l', '/etc')]],
		['symlink escaping the project', [link('l', '../outside')]],
		['symlink escaping from a subdirectory', [link('a/b/l', '../../../outside')]],
		['file written through a symlink', [link('l', 'real'), file('l/evil.txt')]],
		['duplicate path', [file('a.txt'), file('a.txt')]],
		['file that is also a directory', [file('a'), file('a/b.txt')]]
	])('refuses %s and creates nothing', async (_label, extra) => {
		const { cwd, env } = setup();
		const manifest = sampleManifest([...sampleEntries(), ...extra]);
		const result = await createProject(
			{ manifest, projectName: 'x', target: 'out/my-app', cwd, env, now: NOW, git: false },
			() => {}
		);
		expect(result).toMatchObject({ ok: false, error: { code: 'unsafe-manifest' } });
		expect(readdirSync(cwd)).toEqual([]);
	});

	it('allows the relative links the real template uses', async () => {
		const { cwd, env } = setup();
		const result = await createProject(
			{
				manifest: sampleManifest(),
				projectName: 'x',
				target: 'my-app',
				cwd,
				env,
				now: NOW,
				git: false
			},
			() => {}
		);
		expect(result.ok).toBe(true);
	});

	it('fails with a Thai message when the manifest has no usable README placeholders', async () => {
		const { cwd, env } = setup();
		const entries = sampleEntries().map((entry) =>
			entry.path === 'README.md' ? { ...entry, content: '# Already named\n' } : entry
		);
		const result = await createProject(
			{
				manifest: sampleManifest(entries),
				projectName: 'x',
				target: 'my-app',
				cwd,
				env,
				now: NOW,
				git: false
			},
			() => {}
		);
		expect(result).toMatchObject({ ok: false, error: { code: 'template-invalid' } });
		expect(readdirSync(cwd)).toEqual([]);
	});
});

describe('createProject: cleanup after a failure part way', () => {
	// NAME_MAX makes the last write fail after the earlier ones succeeded
	const tooLong = 'x'.repeat(300);
	function withReadme(): ReturnType<typeof sampleManifest> {
		const readme = sampleEntries().find((entry) => entry.path === 'README.md');
		if (readme === undefined) throw new Error('fixture has no README');
		return sampleManifest([
			readme,
			{ path: 'a.txt', mode: '100644', content: 'a' },
			{ path: 'sub/dir/b.txt', mode: '100644', content: 'b' },
			{ path: 'run.sh', mode: '100755', content: '#!/bin/sh\n' },
			{ path: tooLong, mode: '100644', content: 'boom' }
		]);
	}

	it('removes the target and the parents it created, but not pre-existing ones', async () => {
		const { cwd, env } = setup();
		mkdirSync(join(cwd, 'existing'));
		writeFileSync(join(cwd, 'existing/sibling.txt'), 'mine');
		const result = await createProject(
			{
				manifest: withReadme(),
				projectName: 'x',
				target: 'existing/new1/new2/my-app',
				cwd,
				env,
				now: NOW,
				git: false
			},
			() => {}
		);
		expect(result).toMatchObject({ ok: false, error: { code: 'write-failed' } });
		if (!result.ok) expect(result.error.message).toMatch(THAI);
		expect(readdirSync(join(cwd, 'existing'))).toEqual(['sibling.txt']);
		expect(readFileSync(join(cwd, 'existing/sibling.txt'), 'utf8')).toBe('mine');
	});

	it('keeps a pre-existing empty target directory but empties it again', async () => {
		const { cwd, env } = setup();
		const target = join(cwd, 'my-app');
		mkdirSync(target);
		chmodSync(target, 0o750);
		const result = await createProject(
			{
				manifest: withReadme(),
				projectName: 'x',
				target: 'my-app',
				cwd,
				env,
				now: NOW,
				git: false
			},
			() => {}
		);
		expect(result.ok).toBe(false);
		expect(existsSync(target)).toBe(true);
		expect(readdirSync(target)).toEqual([]);
		expect(statSync(target).mode & 0o777).toBe(0o750);
	});

	it('does not touch an existing directory next to the target', async () => {
		const { cwd, env } = setup();
		mkdirSync(join(cwd, 'other'));
		writeFileSync(join(cwd, 'other/file'), 'x');
		await createProject(
			{
				manifest: withReadme(),
				projectName: 'x',
				target: 'my-app',
				cwd,
				env,
				now: NOW,
				git: false
			},
			() => {}
		);
		expect(readdirSync(cwd).sort()).toEqual(['other']);
		expect(readFileSync(join(cwd, 'other/file'), 'utf8')).toBe('x');
	});
});

describe('describeFsError', () => {
	const errno = (code: string, syscall: string): NodeJS.ErrnoException =>
		Object.assign(new Error(`${code}: ${syscall}`), { code, syscall });

	it('explains EPERM on symlink creation with Windows Developer Mode', () => {
		const described = describeFsError(errno('EPERM', 'symlink'), 'CLAUDE.md');
		expect(described.code).toBe('symlink-not-permitted');
		expect(described.message).toContain('Developer Mode');
		expect(described.message).toMatch(THAI);
	});

	it('maps other errors to write-failed and names the path', () => {
		const described = describeFsError(errno('EACCES', 'open'), 'docs/a.md');
		expect(described.code).toBe('write-failed');
		expect(described.message).toContain('docs/a.md');
		expect(described.message).toMatch(THAI);
	});

	it('survives a non-Error value', () => {
		expect(describeFsError('weird', 'x').code).toBe('write-failed');
	});
});

describe('createProject: progress and next steps', () => {
	it('reports stages in order without git', async () => {
		const { cwd, env } = setup();
		const events: ProgressEvent[] = [];
		await createProject(
			{
				manifest: sampleManifest(),
				projectName: 'x',
				target: 'my-app',
				cwd,
				env,
				now: NOW,
				git: false
			},
			(event) => events.push(event)
		);
		expect(events.map((e) => e.stage)).toEqual(['files', 'done']);
		for (const event of events) expect(event.message).toMatch(THAI);
	});

	it('lists next steps in order after a git commit, with quoted paths', async () => {
		const { cwd, env } = setup();
		const result = await createProject(
			{
				manifest: sampleManifest(),
				projectName: 'x',
				target: 'my dir/my-app',
				cwd,
				now: NOW,
				platform: 'linux',
				env: {
					...env,
					GIT_AUTHOR_NAME: 'T',
					GIT_AUTHOR_EMAIL: 't@example.test',
					GIT_COMMITTER_NAME: 'T',
					GIT_COMMITTER_EMAIL: 't@example.test'
				}
			},
			() => {}
		);
		if (!result.ok) throw new Error(result.error.message);
		expect(result.git).toBe('committed');
		expect(result.nextSteps.map((s) => s.id)).toEqual([
			'cd',
			'gh-repo-create',
			'lefthook-install',
			'open-ai-tool'
		]);
		expect(result.nextSteps.map((s) => s.command)).toEqual([
			"cd 'my dir/my-app'",
			'gh repo create my-app --private --source . --push',
			'lefthook install',
			null
		]);
		for (const step of result.nextSteps) expect(step.description).toMatch(THAI);
		expect(result.dirName).toBe('my-app');
		expect(result.targetDir).toBe(join(cwd, 'my dir', 'my-app'));
	});

	it('puts a bare relative name after cd without ./ unless it starts with a dash', async () => {
		const { cwd, env } = setup();
		const result = await createProject(
			{
				manifest: sampleManifest(),
				projectName: 'x',
				target: 'my-app',
				cwd,
				env,
				now: NOW,
				git: false,
				platform: 'linux'
			},
			() => {}
		);
		if (!result.ok) throw new Error(result.error.message);
		expect(result.nextSteps[0]?.command).toBe('cd my-app');
	});

	it('uses an absolute path when the target is outside the current directory', async () => {
		const { cwd, env } = setup();
		const outside = makeTmpDir('ps-outside');
		const result = await createProject(
			{
				manifest: sampleManifest(),
				projectName: 'x',
				target: join(outside, 'my-app'),
				cwd,
				env,
				now: NOW,
				git: false,
				platform: 'linux'
			},
			() => {}
		);
		if (!result.ok) throw new Error(result.error.message);
		expect(result.nextSteps[0]?.command).toBe(`cd ${join(outside, 'my-app')}`);
	});

	it('with --no-git, adds the git commands the gh step needs, in order', async () => {
		const { cwd, env } = setup();
		const result = await createProject(
			{
				manifest: sampleManifest(),
				projectName: 'x',
				target: 'my-app',
				cwd,
				env,
				now: NOW,
				git: false,
				platform: 'linux'
			},
			() => {}
		);
		if (!result.ok) throw new Error(result.error.message);
		expect(result.git).toBe('skipped');
		expect(result.warnings).toEqual([]);
		expect(existsSync(join(cwd, 'my-app/.git'))).toBe(false);
		expect(result.nextSteps.map((s) => s.command)).toEqual([
			'cd my-app',
			'git init -b main',
			'git add -A -f',
			'git update-index --chmod=+x -- .claude/hooks/run.sh',
			"git commit -m 'chore: init project from project-starter v2.1.0'",
			'gh repo create my-app --private --source . --push',
			'lefthook install',
			null
		]);
	});
});
