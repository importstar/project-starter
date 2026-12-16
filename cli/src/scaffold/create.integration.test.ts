import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { join, resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { buildManifest } from '../../scripts/build-template.js';
import {
	IDENTITY,
	committedModes,
	git,
	isolatedGitEnv,
	makeTmpDir,
	readTree,
	registerTmpCleanup
} from '../testing/helpers.js';
import { createProject } from './create.js';
import { loadManifest, type TemplateManifest } from './manifest.js';
import { writeManifest } from '../../scripts/build-template.js';

registerTmpCleanup('file');

// The real template: this repository's git index, exactly what `npm run build` packs.
const REPO_ROOT = resolve(import.meta.dirname, '../../..');
const NOW = new Date(2026, 11, 16);

let manifest: TemplateManifest;
let project: string;
let env: NodeJS.ProcessEnv;
let readme: { original: string; generated: string };

beforeAll(async () => {
	manifest = buildManifest({ repoRoot: REPO_ROOT });
	const cwd = makeTmpDir('ps-real');
	env = isolatedGitEnv(makeTmpDir('ps-home'), IDENTITY);
	const result = await createProject(
		{ manifest, projectName: 'โปรเจกต์ทดสอบ', target: 'generated-app', cwd, env, now: NOW },
		() => {}
	);
	if (!result.ok) throw new Error(result.error.message);
	project = result.targetDir;
	const original = manifest.files.find((entry) => entry.path === 'README.md');
	if (original === undefined || original.mode === '120000')
		throw new Error('no README in manifest');
	readme = {
		original: original.content,
		generated: readFileSync(join(project, 'README.md'), 'utf8')
	};
});

describe('generating the real template', () => {
	it('survives writing template.json and loading it back', async () => {
		const file = join(makeTmpDir('ps-json'), 'dist', 'template.json');
		writeManifest(manifest, file);
		expect(await loadManifest(pathToFileURL(file))).toEqual(manifest);
	});

	it('matches the manifest on path, mode, content and symlink target', () => {
		const tree = readTree(project);
		const expected = new Map(
			manifest.files.map((entry) => [
				entry.path,
				{ mode: entry.mode, data: entry.mode === '120000' ? entry.target : entry.content }
			])
		);
		expect([...tree.keys()].sort()).toEqual([...expected.keys()].sort());
		for (const [path, entry] of tree) {
			if (path === 'README.md') continue;
			expect(entry, path).toEqual(expected.get(path));
		}
		expect(tree.get('CLAUDE.md')).toEqual({ mode: '120000', data: 'AGENTS.md' });
		expect(tree.get('.claude/skills')).toEqual({ mode: '120000', data: '../.agents/skills' });
		expect(tree.get('.claude/hooks/always-pause.sh')?.mode).toBe('100755');
	});

	it('has a committed tree equal to the manifest, and nothing left uncommitted', () => {
		const modes = committedModes(project, env);
		expect(Object.fromEntries(modes)).toEqual(
			Object.fromEntries(manifest.files.map((entry) => [entry.path, entry.mode]))
		);
		expect(git(['status', '--porcelain', '--untracked-files=all'], project, env)).toBe('');
		expect(git(['log', '--format=%s'], project, env).trim()).toBe(
			`chore: init project from project-starter v${manifest.version}`
		);
	});

	it('changes only the first heading and the Template row of README.md', () => {
		const before = readme.original.split('\n');
		const after = readme.generated.split('\n');
		expect(after).toHaveLength(before.length);
		const changed = after.flatMap((line, index) => (line === before[index] ? [] : [index]));
		expect(changed).toHaveLength(2);
		expect(after[changed[0] ?? 0]).toBe(
			(before[changed[0] ?? 0] ?? '').replace('[Project Name]', 'โปรเจกต์ทดสอบ')
		);
		expect(after[changed[1] ?? 0]).toBe(
			`| **Template** | project-starter \`v${manifest.version}\` · สร้างเมื่อ 2026-12-16 |`
		);
	});

	it('keeps .template-version identical to the template', () => {
		expect(readFileSync(join(project, '.template-version'), 'utf8')).toBe(`${manifest.version}\n`);
	});

	it.each(['check-workspace.sh', 'check-specs.sh'])(
		'passes .github/scripts/%s inside the project',
		(script) => {
			const result = spawnSync('bash', [`.github/scripts/${script}`], {
				cwd: project,
				env,
				encoding: 'utf8'
			});
			expect(result.stderr + result.stdout).toBe('');
			expect(result.status).toBe(0);
		}
	);
});
