import { EventEmitter } from 'node:events';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { USAGE } from './args.js';
import { run, type CliDeps, type InteractiveOptions } from './cli.js';
import { createProject } from './scaffold/index.js';
import { sampleManifest } from './testing/fixtures.js';
import {
	git,
	IDENTITY,
	isolatedGitEnv,
	makeTmpDir,
	registerTmpCleanup
} from './testing/helpers.js';

registerTmpCleanup();

const THAI = /[฀-๿]/;

function harness(overrides: Partial<CliDeps> & { tty?: boolean; identity?: boolean } = {}) {
	const { tty = false, identity = true, ...rest } = overrides;
	const cwd = makeTmpDir('ps-cli');
	const env = isolatedGitEnv(makeTmpDir('ps-home'), identity ? IDENTITY : {});
	const out: string[] = [];
	const err: string[] = [];
	const interactive = vi.fn<(options: InteractiveOptions) => Promise<number>>(async () => 0);
	const deps: CliDeps = {
		argv: [],
		env,
		cwd,
		stdin: { isTTY: tty },
		stdout: { isTTY: tty, write: (text: string) => out.push(text) },
		stderr: { write: (text: string) => err.push(text) },
		version: '2.1.0',
		loadManifest: async () => sampleManifest(),
		create: createProject,
		interactive,
		signal: new AbortController().signal,
		now: new Date(2026, 11, 16),
		...rest
	};
	return { deps, cwd, env, interactive, stdout: () => out.join(''), stderr: () => err.join('') };
}

describe('run: help, version and bad arguments', () => {
	it('prints usage for --help and exits 0', async () => {
		const h = harness({ argv: ['--help'] });
		expect(await run(h.deps)).toBe(0);
		expect(h.stdout()).toBe(USAGE);
		expect(h.stderr()).toBe('');
	});

	it('prints only the version for --version', async () => {
		const h = harness({ argv: ['--version'] });
		expect(await run(h.deps)).toBe(0);
		expect(h.stdout()).toBe('2.1.0\n');
	});

	it.each([
		['an unknown flag', ['--bogus']],
		['a missing value', ['--name']],
		['an extra positional', ['a', 'b']],
		['--yes without a name', ['--yes']]
	])('exits 1 with the message and the usage on stderr for %s', async (_label, argv) => {
		const h = harness({ argv, tty: true });
		expect(await run(h.deps)).toBe(1);
		expect(h.stdout()).toBe('');
		expect(h.stderr()).toMatch(THAI);
		expect(h.stderr()).toContain(USAGE);
		expect(h.interactive).not.toHaveBeenCalled();
	});
});

describe('run: not a terminal', () => {
	it.each([
		['stdin is not a TTY', { stdin: { isTTY: false }, stdout: { isTTY: true, write: () => true } }],
		['stdout is not a TTY', { stdin: { isTTY: true }, stdout: { isTTY: false, write: () => true } }]
	])('without --yes exits 1 instead of waiting when %s', async (_label, streams) => {
		const h = harness({ argv: [], ...streams });
		expect(await run(h.deps)).toBe(1);
		expect(h.stderr()).toContain('--yes');
		expect(h.stderr()).toContain(USAGE);
		expect(h.interactive).not.toHaveBeenCalled();
	});
});

describe('run: interactive', () => {
	it('starts the UI with the command line values prefilled and returns its exit code', async () => {
		const h = harness({ argv: ['my-app', '--name', 'ระบบจอง', '--no-git'], tty: true });
		h.interactive.mockResolvedValue(130);
		expect(await run(h.deps)).toBe(130);
		expect(h.interactive).toHaveBeenCalledTimes(1);
		const options = h.interactive.mock.calls[0]?.[0];
		expect(options).toMatchObject({
			initialName: 'ระบบจอง',
			initialDir: 'my-app',
			git: false,
			version: '2.1.0',
			cwd: h.cwd
		});
		expect(options?.manifest.version).toBe('2.1.0');
	});

	it('starts with empty fields when nothing was given', async () => {
		const h = harness({ tty: true });
		await run(h.deps);
		expect(h.interactive.mock.calls[0]?.[0]).toMatchObject({
			initialName: '',
			initialDir: '',
			git: true
		});
	});

	it('exits 1 with a Thai message when template.json cannot be read', async () => {
		const h = harness({
			tty: true,
			loadManifest: async () => {
				throw new Error('อ่าน template.json ไม่ได้');
			}
		});
		expect(await run(h.deps)).toBe(1);
		expect(h.stderr()).toContain('อ่าน template.json ไม่ได้');
		expect(h.interactive).not.toHaveBeenCalled();
	});
});

describe('run: --yes', () => {
	it('creates the project without prompting, prints plain text, and lists the next steps', async () => {
		const h = harness({ argv: ['my-app', '--name', 'ระบบจอง', '--yes'] });
		expect(await run(h.deps)).toBe(0);
		expect(existsSync(join(h.cwd, 'my-app/README.md'))).toBe(true);
		expect(readFileSync(join(h.cwd, 'my-app/README.md'), 'utf8').split('\n')[0]).toBe(
			'# 🚀 ระบบจอง (Client Project Delivery)'
		);
		expect(git(['log', '--format=%s'], join(h.cwd, 'my-app'), h.env).trim()).toBe(
			'chore: init project from project-starter v2.1.0'
		);
		const out = h.stdout();
		expect(out).not.toContain('\u001b');
		expect(out).toContain(join(h.cwd, 'my-app'));
		expect(out).toContain('cd my-app');
		expect(out).toContain('gh repo create my-app --private --source . --push');
		expect(out).toContain('lefthook install');
		expect(h.stderr()).toBe('');
		expect(h.interactive).not.toHaveBeenCalled();
	});

	it('falls back to a folder named after the project when none is given', async () => {
		const h = harness({ argv: ['--name', 'My Booking App', '--yes', '--no-git'] });
		expect(await run(h.deps)).toBe(0);
		expect(existsSync(join(h.cwd, 'my-booking-app/README.md'))).toBe(true);
		expect(existsSync(join(h.cwd, 'my-booking-app/.git'))).toBe(false);
	});

	it('errors when there is no folder and nothing ASCII to build one from', async () => {
		const h = harness({ argv: ['--name', 'ระบบจองห้อง', '--yes'] });
		expect(await run(h.deps)).toBe(1);
		expect(h.stderr()).toMatch(THAI);
		expect(h.stderr()).toContain('โฟลเดอร์');
		expect(readdirSync(h.cwd)).toEqual([]);
	});

	it.each([
		['an empty name', ['my-app', '--name=', '--yes']],
		['a multi-line name', ['my-app', '--name=a\nb', '--yes']],
		['a bad folder', ['แอป', '--name', 'x', '--yes']]
	])('exits 1 for %s without creating anything', async (_label, argv) => {
		const h = harness({ argv });
		expect(await run(h.deps)).toBe(1);
		expect(h.stderr()).toMatch(THAI);
		expect(readdirSync(h.cwd)).toEqual([]);
	});

	it('exits 1 and leaves an occupied folder alone', async () => {
		const h = harness({ argv: ['my-app', '--name', 'x', '--yes'] });
		mkdirSync(join(h.cwd, 'my-app'));
		writeFileSync(join(h.cwd, 'my-app/mine.txt'), 'mine');
		expect(await run(h.deps)).toBe(1);
		expect(h.stderr()).toContain('มีไฟล์อยู่แล้ว');
		expect(readdirSync(join(h.cwd, 'my-app'))).toEqual(['mine.txt']);
		expect(h.stdout()).toBe('');
	});

	it('exits 0 for git warnings, printing them on stderr with the commands', async () => {
		const h = harness({ argv: ['my-app', '--name', 'x', '--yes'], identity: false });
		expect(await run(h.deps)).toBe(0);
		expect(h.stderr()).toContain('ยังไม่ได้ตั้งชื่อและอีเมล');
		expect(h.stderr()).toContain('git config --global user.name');
		expect(h.stdout()).toContain('git commit -m');
		expect(h.stdout()).not.toContain('\u001b');
	});

	it('removes control characters from anything it prints', async () => {
		const h = harness({
			argv: ['my-app', '--name', 'x', '--yes'],
			create: async () => ({
				ok: true,
				targetDir: '/x/my-app',
				dirName: 'my-app',
				version: '2.1.0',
				filesWritten: 1,
				git: 'incomplete',
				warnings: [
					{
						code: 'git-commit-failed',
						message: 'bad\u001b[2J',
						detail: 'out\u001b]0;pwn\u0007put',
						commands: []
					}
				],
				nextSteps: [{ id: 'cd', description: 'go\u001b[31m', command: 'cd x' }]
			})
		});
		await run(h.deps);
		expect(h.stdout() + h.stderr()).not.toMatch(/[\u0000-\u0008\u000b-\u001f\u007f-\u009f]/);
	});

	it('exits 130 and leaves nothing behind when interrupted', async () => {
		const controller = new AbortController();
		const h = harness({
			argv: ['my-app', '--name', 'x', '--yes'],
			signal: controller.signal,
			create: (options, onProgress) =>
				createProject(options, (event) => {
					onProgress(event);
					if (event.stage === 'files') controller.abort();
				})
		});
		expect(await run(h.deps)).toBe(130);
		expect(readdirSync(h.cwd)).toEqual([]);
		expect(h.stderr()).toContain('ยกเลิก');
	});

	it('reports progress lines before the result', async () => {
		const h = harness({ argv: ['my-app', '--name', 'x', '--yes'] });
		await run(h.deps);
		const lines = h.stdout().split('\n');
		expect(lines[0]).toContain('กำลังสร้างไฟล์');
		expect(h.stdout().indexOf('กำลังสร้างไฟล์')).toBeLessThan(
			h.stdout().indexOf('สร้างโปรเจกต์เสร็จแล้ว')
		);
	});
});

describe('run: a closed stdout or stderr', () => {
	/** What Bun does when the reader of a pipe has gone away: write() throws EPIPE */
	const epipe = (): never => {
		throw Object.assign(new Error('EPIPE: broken pipe, write'), { code: 'EPIPE' });
	};
	const yesArgs = ['my-app', '--name', 'ระบบจอง', '--yes'];

	it('still creates the project and exits 0 when stdout is closed (| head -3)', async () => {
		const h = harness({
			argv: yesArgs,
			stdout: { isTTY: false, write: epipe }
		});
		expect(await run(h.deps)).toBe(0);
		expect(existsSync(join(h.cwd, 'my-app', 'README.md'))).toBe(true);
		expect(git(['log', '-1', '--format=%s'], join(h.cwd, 'my-app'), h.deps.env)).toContain(
			'chore: init project'
		);
	});

	it('exits 0 when stderr is closed and git only produces a warning', async () => {
		const h = harness({
			argv: yesArgs,
			identity: false,
			stderr: { write: epipe }
		});
		expect(await run(h.deps)).toBe(0);
		expect(existsSync(join(h.cwd, 'my-app', 'README.md'))).toBe(true);
	});

	it('keeps the error exit code when stderr is closed', async () => {
		const h = harness({ argv: ['--yes'], stderr: { write: epipe } });
		expect(await run(h.deps)).toBe(1);
	});

	it('survives an async error event on the stream, which is how Node reports EPIPE', async () => {
		const emitter = new EventEmitter();
		const written: string[] = [];
		const stdout = Object.assign(emitter, {
			isTTY: false,
			write: (text: string) => {
				written.push(text);
				// the error arrives after write() returned, and nothing else listens for it
				queueMicrotask(() => emitter.emit('error', new Error('EPIPE')));
				return true;
			}
		});
		const h = harness({ argv: yesArgs, stdout });
		expect(await run(h.deps)).toBe(0);
		// after the first failure nothing more is written to the broken stream
		expect(written.length).toBeLessThanOrEqual(1);
	});
});
