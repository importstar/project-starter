import { EventEmitter } from 'node:events';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { runInteractive } from './interactive.js';
import { resetRenderer } from './renderer/index.js';
import { sampleManifest } from './testing/fixtures.js';
import { IDENTITY, isolatedGitEnv, makeTmpDir, registerTmpCleanup } from './testing/helpers.js';
import { VT } from './testing/vt.js';

registerTmpCleanup();
afterEach(() => {
	resetRenderer();
	vi.restoreAllMocks();
});

class FakeStdin extends EventEmitter {
	isTTY = true;
	setRawMode(): this {
		return this;
	}
	resume(): this {
		return this;
	}
	pause(): this {
		return this;
	}
	type(text: string): void {
		this.emit('data', Buffer.from(text));
	}
}

class FakeStdout extends EventEmitter {
	columns = 80;
	rows = 24;
	fd = 1;
	getColorDepth(): number {
		return 1;
	}
}

function start() {
	const cwd = makeTmpDir('ps-inter');
	const stdin = new FakeStdin();
	const stdout = new FakeStdout();
	const vt = new VT(80, 24);
	const exit = runInteractive({
		manifest: sampleManifest(),
		cwd,
		env: isolatedGitEnv(makeTmpDir('ps-home'), IDENTITY),
		git: false,
		initialName: '',
		initialDir: '',
		version: '2.1.0',
		terminal: { stdin, stdout, write: (data) => vt.feed(data) }
	});
	return { cwd, stdin, vt, exit };
}

const tick = (ms = 20): Promise<void> => new Promise((done) => setTimeout(done, ms));

describe('runInteractive', () => {
	it('leaves the final frame, with the next steps, in the scrollback after success', async () => {
		const { cwd, stdin, vt, exit } = start();
		stdin.type('demo\r');
		await tick();
		stdin.type('\r');
		await tick();
		expect(vt.lines().join('\n')).toContain('ตรวจสอบก่อนสร้าง');
		stdin.type('\r');
		expect(await exit).toBe(0);
		expect(existsSync(join(cwd, 'demo'))).toBe(true);
		expect(vt.alternate).toBe(false);
		expect(vt.cursorVisible).toBe(true);
		expect(vt.bracketedPaste).toBe(false);
		const history = vt.history().join('\n');
		expect(history).toContain('สร้างโปรเจกต์เสร็จแล้ว');
		expect(history).toContain('cd demo');
	});

	it('exits 130 and restores the terminal on Ctrl+C', async () => {
		const stderr = vi.spyOn(process.stderr, 'write').mockImplementation(() => true);
		const { stdin, vt, exit } = start();
		stdin.type('de');
		await tick();
		stdin.type('\u0003');
		expect(await exit).toBe(130);
		expect(stderr).toHaveBeenCalledWith('ยกเลิกแล้ว\n');
		expect(vt.alternate).toBe(false);
		expect(vt.cursorVisible).toBe(true);
		expect(vt.bracketedPaste).toBe(false);
	});
});
