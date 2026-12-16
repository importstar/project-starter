import { existsSync, mkdirSync, readdirSync, symlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { sampleManifest } from '../testing/fixtures.js';
import { IDENTITY, isolatedGitEnv, makeTmpDir, registerTmpCleanup } from '../testing/helpers.js';
import { checkTarget, createProject, type ProgressEvent } from './create.js';

registerTmpCleanup();

const NOW = new Date(2026, 11, 16, 9, 30);
const THAI = /[฀-๿]/;

function setup() {
	const cwd = makeTmpDir('ps-abort');
	const env = isolatedGitEnv(makeTmpDir('ps-home'), IDENTITY);
	return { cwd, env };
}

describe('gh repo create step', () => {
	it('tells organisation users to put the org in front of the name', async () => {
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
		if (!result.ok) throw new Error(result.error.message);
		const gh = result.nextSteps.find((step) => step.id === 'gh-repo-create');
		expect(gh?.command).toBe('gh repo create my-app --private --source . --push');
		expect(gh?.description).toContain('<org>/my-app');
		expect(gh?.description).toMatch(THAI);
	});
});

describe('checkTarget', () => {
	it('accepts a missing path and an empty directory', () => {
		const { cwd } = setup();
		expect(checkTarget('my-app', cwd)).toBeNull();
		mkdirSync(join(cwd, 'empty'));
		expect(checkTarget('empty', cwd)).toBeNull();
	});

	it('reports a non-empty directory, a file and a symlink in Thai, without touching them', () => {
		const { cwd } = setup();
		mkdirSync(join(cwd, 'full'));
		writeFileSync(join(cwd, 'full/x'), 'x');
		writeFileSync(join(cwd, 'file'), 'x');
		mkdirSync(join(cwd, 'real'));
		symlinkSync(join(cwd, 'real'), join(cwd, 'link'));
		expect(checkTarget('full', cwd)).toMatchObject({ code: 'target-not-empty' });
		expect(checkTarget('file', cwd)).toMatchObject({ code: 'target-is-file' });
		expect(checkTarget('link', cwd)).toMatchObject({ code: 'target-is-symlink' });
		expect(checkTarget('full', cwd)?.message).toMatch(THAI);
		expect(readdirSync(join(cwd, 'full'))).toEqual(['x']);
	});

	it('reports an invalid folder name', () => {
		const { cwd } = setup();
		expect(checkTarget('แอป', cwd)).toMatchObject({ code: 'invalid-target' });
		expect(checkTarget('', cwd)).toMatchObject({ code: 'invalid-target' });
	});
});

describe('cancelling with an AbortSignal', () => {
	const run = (
		cwd: string,
		env: NodeJS.ProcessEnv,
		signal: AbortSignal,
		target: string,
		onProgress: (e: ProgressEvent) => void = () => {}
	) =>
		createProject(
			{ manifest: sampleManifest(), projectName: 'x', target, cwd, env, now: NOW, signal },
			onProgress
		);

	it('does nothing when the signal is already aborted', async () => {
		const { cwd, env } = setup();
		const controller = new AbortController();
		controller.abort();
		const result = await run(cwd, env, controller.signal, 'out/my-app');
		expect(result).toMatchObject({ ok: false, error: { code: 'cancelled' } });
		if (!result.ok) expect(result.error.message).toMatch(THAI);
		expect(readdirSync(cwd)).toEqual([]);
	});

	it('stops while writing files and removes what it created', async () => {
		const { cwd, env } = setup();
		const controller = new AbortController();
		const result = await run(cwd, env, controller.signal, 'out/my-app', (event) => {
			if (event.stage === 'files') queueMicrotask(() => controller.abort());
		});
		expect(result).toMatchObject({ ok: false, error: { code: 'cancelled' } });
		expect(readdirSync(cwd)).toEqual([]);
	});

	it('stops during git and removes the files and .git it created', async () => {
		const { cwd, env } = setup();
		const controller = new AbortController();
		const result = await run(cwd, env, controller.signal, 'my-app', (event) => {
			if (event.stage === 'git-add') controller.abort();
		});
		expect(result).toMatchObject({ ok: false, error: { code: 'cancelled' } });
		expect(readdirSync(cwd)).toEqual([]);
	});

	it('leaves a pre-existing empty target directory empty again', async () => {
		const { cwd, env } = setup();
		mkdirSync(join(cwd, 'my-app'));
		const controller = new AbortController();
		await run(cwd, env, controller.signal, 'my-app', (event) => {
			if (event.stage === 'git-init') controller.abort();
		});
		expect(existsSync(join(cwd, 'my-app'))).toBe(true);
		expect(readdirSync(join(cwd, 'my-app'))).toEqual([]);
	});

	it('yields to the event loop while writing, so a key press can be read', async () => {
		const { cwd, env } = setup();
		let ran = false;
		setImmediate(() => (ran = true));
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
			(event) => {
				if (event.stage === 'done') expect(ran).toBe(true);
			}
		);
		expect(ran).toBe(true);
	});
});
