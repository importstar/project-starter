import { mkdirSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
	git,
	isolatedGitEnv,
	makeTmpDir,
	registerTmpCleanup,
	writeFixture
} from '../src/testing/helpers.js';
import { BuildTemplateError, buildManifest, writeManifest } from './build-template.js';

registerTmpCleanup();

const README = [
	'# 🚀 [Project Name] (Client Project Delivery)',
	'',
	'| **Template** | project-starter `v[X.Y.Z]` · สร้างเมื่อ [YYYY-MM-DD] |',
	''
].join('\n');

interface Repo {
	root: string;
	env: NodeJS.ProcessEnv;
	stage(): void;
}

/** A real git repository with a minimal valid template staged in its index (never committed). */
function makeRepo(
	overrides: { cliVersion?: string; templateVersion?: string; readme?: string } = {}
): Repo {
	const root = makeTmpDir('ps-build');
	const env = isolatedGitEnv(makeTmpDir('ps-home'));
	git(['init', '-q', '-b', 'main'], root, env);
	writeFixture(root, 'README.md', overrides.readme ?? README);
	writeFixture(root, 'AGENTS.md', 'rules\nภาษาไทย ✓\n');
	writeFixture(root, '.template-version', `${overrides.templateVersion ?? '2.1.0'}\n`);
	writeFixture(root, '.claude/hooks/run.sh', '#!/bin/sh\necho ok\n', 0o755);
	writeFixture(root, 'docs/a b/ไฟล์.md', 'spaces and Thai in the path\n');
	writeFixture(
		root,
		'cli/package.json',
		JSON.stringify({ version: overrides.cliVersion ?? '2.1.0' })
	);
	writeFixture(root, 'cli/src/main.ts', 'export {};\n');
	writeFixture(root, '.github/workflows/cli.yml', 'name: cli\n');
	writeFixture(root, '.github/workflows/spec-lint.yml', 'name: spec\n');
	symlinkSync('AGENTS.md', join(root, 'CLAUDE.md'));
	mkdirSync(join(root, '.agents/skills'), { recursive: true });
	writeFixture(root, '.agents/skills/x.md', 'skill\n');
	symlinkSync('../.agents/skills', join(root, '.claude/skills'));
	const repo: Repo = { root, env, stage: () => git(['add', '-A', '-f'], root, env) };
	repo.stage();
	return repo;
}

describe('buildManifest', () => {
	it('records path, mode and content or symlink target, sorted by path', () => {
		const repo = makeRepo();
		const manifest = buildManifest({ repoRoot: repo.root, env: repo.env });
		expect(manifest.schema).toBe(1);
		expect(manifest.version).toBe('2.1.0');
		const byPath = new Map(manifest.files.map((entry) => [entry.path, entry]));
		expect(byPath.get('AGENTS.md')).toEqual({
			path: 'AGENTS.md',
			mode: '100644',
			content: 'rules\nภาษาไทย ✓\n'
		});
		expect(byPath.get('.claude/hooks/run.sh')).toMatchObject({ mode: '100755' });
		expect(byPath.get('CLAUDE.md')).toEqual({
			path: 'CLAUDE.md',
			mode: '120000',
			target: 'AGENTS.md'
		});
		expect(byPath.get('.claude/skills')).toEqual({
			path: '.claude/skills',
			mode: '120000',
			target: '../.agents/skills'
		});
		expect(byPath.get('docs/a b/ไฟล์.md')).toMatchObject({ mode: '100644' });
		expect(manifest.files.map((entry) => entry.path)).toEqual(
			[...manifest.files.map((entry) => entry.path)].sort()
		);
	});

	it('leaves out cli/** and the cli workflow but keeps other workflows', () => {
		const repo = makeRepo();
		const paths = buildManifest({ repoRoot: repo.root, env: repo.env }).files.map((e) => e.path);
		expect(paths.some((path) => path.startsWith('cli/'))).toBe(false);
		expect(paths).not.toContain('.github/workflows/cli.yml');
		expect(paths).toContain('.github/workflows/spec-lint.yml');
	});

	it('reads content from the index, not the working tree', () => {
		const repo = makeRepo();
		writeFileSync(join(repo.root, 'AGENTS.md'), 'edited after staging\n');
		const entry = buildManifest({ repoRoot: repo.root, env: repo.env }).files.find(
			(e) => e.path === 'AGENTS.md'
		);
		expect(entry).toMatchObject({ content: 'rules\nภาษาไทย ✓\n' });
	});

	it('ignores untracked files', () => {
		const repo = makeRepo();
		writeFixture(repo.root, 'untracked.txt', 'x');
		const paths = buildManifest({ repoRoot: repo.root, env: repo.env }).files.map((e) => e.path);
		expect(paths).not.toContain('untracked.txt');
	});

	it('fails and names the file when content is not valid UTF-8', () => {
		const repo = makeRepo();
		writeFileSync(join(repo.root, 'logo.bin'), Buffer.from([0xff, 0xfe, 0x00, 0x80]));
		repo.stage();
		expect(() => buildManifest({ repoRoot: repo.root, env: repo.env })).toThrow(
			expect.objectContaining({
				name: 'BuildTemplateError',
				message: expect.stringMatching(/logo\.bin.*UTF-8/s)
			})
		);
	});

	it('fails when cli/package.json and .template-version disagree', () => {
		const repo = makeRepo({ cliVersion: '2.1.0', templateVersion: '2.0.0' });
		expect(() => buildManifest({ repoRoot: repo.root, env: repo.env })).toThrow(
			/cli\/package\.json.*2\.1\.0.*\.template-version.*2\.0\.0/s
		);
	});

	it('compares with the working tree .template-version and says to stage it when the index copy differs', () => {
		const repo = makeRepo({ cliVersion: '2.1.0', templateVersion: '2.0.0' });
		writeFileSync(join(repo.root, '.template-version'), '2.1.0\n');
		expect(() => buildManifest({ repoRoot: repo.root, env: repo.env })).toThrow(
			/git add \.template-version/
		);
		repo.stage();
		expect(buildManifest({ repoRoot: repo.root, env: repo.env }).version).toBe('2.1.0');
	});

	it('fails when the heading placeholder is missing from the staged README', () => {
		const repo = makeRepo({ readme: README.replace('[Project Name]', 'Named') });
		expect(() => buildManifest({ repoRoot: repo.root, env: repo.env })).toThrow(/\[Project Name\]/);
	});

	it('fails when the Template row placeholders are missing from the staged README', () => {
		const repo = makeRepo({
			readme:
				'# [Project Name]\n\n| **Template** | project-starter `v2.0.0` · สร้างเมื่อ 2026-01-01 |\n'
		});
		expect(() => buildManifest({ repoRoot: repo.root, env: repo.env })).toThrow(/Template/);
	});

	it('fails for a submodule entry', () => {
		const repo = makeRepo();
		git(
			[
				'update-index',
				'--add',
				'--cacheinfo',
				'160000,1111111111111111111111111111111111111111,vendor/sub'
			],
			repo.root,
			repo.env
		);
		expect(() => buildManifest({ repoRoot: repo.root, env: repo.env })).toThrow(/vendor\/sub/);
	});

	it('fails with BuildTemplateError outside a git repository', () => {
		const dir = makeTmpDir('ps-nogit');
		expect(() =>
			buildManifest({ repoRoot: dir, env: isolatedGitEnv(makeTmpDir('ps-home')) })
		).toThrow(BuildTemplateError);
	});
});

describe('writeManifest', () => {
	it('writes JSON that round-trips, creating the directory', () => {
		const repo = makeRepo();
		const manifest = buildManifest({ repoRoot: repo.root, env: repo.env });
		const file = join(makeTmpDir('ps-out'), 'dist', 'template.json');
		writeManifest(manifest, file);
		expect(JSON.parse(readFileSync(file, 'utf8'))).toEqual(manifest);
	});
});
