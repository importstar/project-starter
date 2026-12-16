import { flushSync, mount, tick, unmount } from 'svelte';
import stringWidth from 'string-width';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import renderer, { dispatchKey, resetRenderer } from '../renderer/index.js';
import { layoutTree, rowText } from '../renderer/layout.js';
import type { KeyEvent } from '../renderer/nodes.js';
import type { CreateError, CreateProjectResult, NextStep } from '../scaffold/index.js';
import type { AppProps } from './types.js';
import App from './App.svelte';

type Create = AppProps['create'];

const key = (
	name: string,
	text: string | null = name.length === 1 || name.length === 2 ? name : null
): KeyEvent => ({
	name,
	sequence: name,
	ctrl: false,
	text
});
const ctrl = (name: string): KeyEvent => ({ name, sequence: name, ctrl: true, text: null });
const ENTER = key('enter', null);
const ESC = key('escape', null);
const BACKSPACE = key('backspace', null);

const CONFIRM_TITLE = 'ตรวจสอบก่อนสร้าง';
const FOLDER_LABEL = 'โฟลเดอร์ปลายทาง';

const steps: NextStep[] = [
	{ id: 'cd', description: 'เข้าโฟลเดอร์โปรเจกต์', command: 'cd my-app' },
	{
		id: 'gh-repo-create',
		description: 'สร้าง repository',
		command: 'gh repo create my-app --private --source . --push'
	},
	{ id: 'lefthook-install', description: 'ติดตั้ง hooks', command: 'lefthook install' },
	{ id: 'open-ai-tool', description: 'เปิด AI tool', command: null }
];

function success(
	overrides: Partial<Extract<CreateProjectResult, { ok: true }>> = {}
): CreateProjectResult {
	return {
		ok: true,
		targetDir: '/work/my-app',
		dirName: 'my-app',
		version: '2.1.0',
		filesWritten: 39,
		git: 'committed',
		warnings: [],
		nextSteps: steps,
		...overrides
	};
}

interface Harness {
	root: ReturnType<typeof renderer.createFragment>;
	frame(overflow?: 'clip' | 'allow', width?: number): string[];
	text(overflow?: 'clip' | 'allow', width?: number): string;
	press(...keys: KeyEvent[]): void;
	type(text: string): void;
	settle(): Promise<void>;
	props: AppProps;
	create: ReturnType<typeof vi.fn<Create>>;
	checkTarget: ReturnType<typeof vi.fn<AppProps['checkTarget']>>;
	onfinish: ReturnType<typeof vi.fn<AppProps['onfinish']>>;
}

const mounted: unknown[] = [];

function start(overrides: Partial<AppProps> = {}, createImpl?: Create): Harness {
	const root = renderer.createFragment();
	const create = vi.fn<Create>(createImpl ?? (async () => success()));
	const checkTarget = vi.fn<AppProps['checkTarget']>(() => null);
	const onfinish = vi.fn<AppProps['onfinish']>();
	const props: AppProps = {
		version: '2.1.0',
		cwd: '/work',
		git: true,
		initialName: '',
		initialDir: '',
		checkTarget,
		create,
		onfinish,
		...overrides
	};
	mounted.push(mount(App, { target: root, renderer, props }));
	flushSync();
	const frame = (overflow: 'clip' | 'allow' = 'clip', width = 60): string[] =>
		layoutTree(root, { width, overflow }).map(rowText);
	return {
		root,
		frame,
		text: (overflow, width) => frame(overflow, width).join('\n'),
		press(...keys) {
			// like main.ts: flush after every key so the next one reaches the new focus
			for (const event of keys) {
				dispatchKey(root, event);
				flushSync();
			}
		},
		type(text) {
			for (const char of [...text]) dispatchKey(root, key(char, char));
			flushSync();
		},
		async settle() {
			await tick();
			await new Promise((resolve) => setTimeout(resolve, 0));
			flushSync();
		},
		props,
		create,
		checkTarget,
		onfinish
	};
}

beforeEach(() => resetRenderer());
afterEach(() => {
	for (const app of mounted.splice(0)) void unmount(app as Parameters<typeof unmount>[0]);
});

describe('App: project name', () => {
	it('draws the step indicator with single spaces and no leading space', () => {
		const ui = start();
		expect(ui.frame()).toContain('1 ชื่อ › 2 โฟลเดอร์ › 3 ยืนยัน');
	});

	it('starts on the name step with the title, steps and an empty input', () => {
		const ui = start();
		const text = ui.text();
		expect(text).toContain('project-starter v2.1.0');
		expect(text).toContain('ชื่อโปรเจกต์');
		expect(text).toMatch(/1 .*›.*2 .*›.*3/);
		expect(text).toContain('█');
	});

	it('types Thai, and backspace removes one code point so a tone mark goes before its consonant', () => {
		const ui = start();
		ui.type('ก่');
		expect(ui.text()).toContain('› ก่█');
		ui.press(BACKSPACE);
		expect(ui.text()).toContain('› ก█');
		ui.press(BACKSPACE);
		expect(ui.text()).toContain('› █');
		ui.press(BACKSPACE);
		expect(ui.text()).toContain('› █');
	});

	it('takes a pasted chunk as separate keys and ignores keys that are not text', () => {
		const ui = start();
		ui.type('ระบบจอง ');
		ui.press(key('up', null), key('left', null), key('unknown', null), key('tab', null), ctrl('a'));
		ui.type('Booking');
		expect(ui.text()).toContain('› ระบบจอง Booking█');
	});

	it('clears the whole input with Ctrl+U', () => {
		const ui = start();
		ui.type('something long');
		ui.press(ctrl('u'));
		expect(ui.text()).toContain('› █');
	});

	it('shows an error and stays when Enter is pressed on an empty name', () => {
		const ui = start();
		ui.press(ENTER);
		expect(ui.text()).toContain('กรุณากรอกชื่อโปรเจกต์');
		expect(ui.text()).not.toContain(FOLDER_LABEL);
	});

	it('warns while typing when the name is too long, and does not advance', () => {
		const ui = start();
		ui.type('ก'.repeat(101));
		expect(ui.text()).toContain('ยาวเกิน 100');
		ui.press(ENTER);
		expect(ui.text()).toContain('ชื่อโปรเจกต์');
		expect(ui.text()).not.toContain(FOLDER_LABEL);
	});

	it('is prefilled from the command line', () => {
		const ui = start({ initialName: 'ชื่อจาก flag', initialDir: 'from-flag' });
		expect(ui.text()).toContain('› ชื่อจาก flag█');
		ui.press(ENTER);
		expect(ui.text()).toContain('› from-flag█');
	});
});

describe('App: folder', () => {
	it('suggests a folder from the name and lets the user edit it', () => {
		const ui = start();
		ui.type('My Booking App');
		ui.press(ENTER);
		expect(ui.text()).toContain(FOLDER_LABEL);
		expect(ui.text()).toContain('› my-booking-app█');
		ui.press(BACKSPACE, BACKSPACE, BACKSPACE);
		ui.type('x');
		expect(ui.text()).toContain('› my-booking-x█');
	});

	it('leaves the folder empty when the name has nothing ASCII to suggest from', () => {
		const ui = start();
		ui.type('ระบบจองห้อง');
		ui.press(ENTER);
		expect(ui.text()).toContain('› █');
		ui.press(ENTER);
		expect(ui.text()).toContain('กรุณากรอกชื่อโฟลเดอร์');
	});

	it('rejects an invalid folder name inline and blocks Enter', () => {
		const ui = start({ initialName: 'x', initialDir: 'bad name' });
		ui.press(ENTER);
		expect(ui.text()).toContain('ชื่อโฟลเดอร์ต้อง');
		ui.press(ENTER);
		expect(ui.text()).not.toContain(CONFIRM_TITLE);
		expect(ui.create).not.toHaveBeenCalled();
	});

	it('asks the preflight check about the folder and shows its message before confirmation', () => {
		const taken: CreateError = { code: 'target-not-empty', message: 'โฟลเดอร์ my-app มีไฟล์อยู่แล้ว' };
		const ui = start({ initialName: 'x', initialDir: 'my-app' });
		ui.checkTarget.mockImplementation((target) => (target === 'my-app' ? taken : null));
		ui.press(ENTER);
		expect(ui.text()).toContain('โฟลเดอร์ my-app มีไฟล์อยู่แล้ว');
		ui.press(ENTER);
		expect(ui.text()).toContain('โฟลเดอร์ my-app มีไฟล์อยู่แล้ว');
		expect(ui.text()).not.toContain(CONFIRM_TITLE);
		ui.press(BACKSPACE);
		ui.type('2');
		expect(ui.text()).not.toContain('มีไฟล์อยู่แล้ว');
		ui.press(ENTER);
		expect(ui.text()).toContain(CONFIRM_TITLE);
	});

	it('goes back to the name with Esc and keeps what was typed', () => {
		const ui = start();
		ui.type('Alpha');
		ui.press(ENTER);
		ui.press(ESC);
		expect(ui.text()).toContain('› Alpha█');
	});

	it('does not overwrite a folder the user edited when they come back and change the name', () => {
		const ui = start();
		ui.type('Alpha');
		ui.press(ENTER);
		ui.type('-custom');
		ui.press(ESC);
		ui.type(' Beta');
		ui.press(ENTER);
		expect(ui.text()).toContain('› alpha-custom█');
	});

	it('follows the name while the user has not edited the folder', () => {
		const ui = start();
		ui.type('Alpha');
		ui.press(ENTER);
		ui.press(ESC);
		ui.type(' Beta');
		ui.press(ENTER);
		expect(ui.text()).toContain('› alpha-beta█');
	});
});

describe('App: confirm and create', () => {
	const reachConfirm = (ui: Harness): void => {
		ui.type('ระบบจอง');
		ui.press(ENTER);
		ui.type('booking');
		ui.press(ENTER);
	};

	it('summarises the choices with the full path', () => {
		const ui = start();
		reachConfirm(ui);
		const text = ui.text();
		expect(text).toContain(CONFIRM_TITLE);
		expect(text).toContain('ระบบจอง');
		expect(text).toContain('/work/booking');
		expect(text).toContain('Enter');
		expect(ui.create).not.toHaveBeenCalled();
	});

	it('keeps a space between each label and its value', () => {
		const ui = start();
		reachConfirm(ui);
		const text = ui.text();
		expect(text).toContain('ชื่อ: ระบบจอง');
		expect(text).toContain('ที่: /work/booking');
		expect(text).toContain('git: สร้าง repository');
	});

	it('mentions that git is skipped with --no-git', () => {
		const ui = start({ git: false });
		reachConfirm(ui);
		expect(ui.text()).toContain('ข้าม git');
	});

	it('goes back to the folder with Esc, and creates nothing', () => {
		const ui = start();
		reachConfirm(ui);
		ui.press(ESC);
		expect(ui.text()).toContain('› booking█');
		expect(ui.create).not.toHaveBeenCalled();
	});

	it('creates with the entered values, shows progress, then the next steps in full', async () => {
		let release: (value: CreateProjectResult) => void = () => {};
		let progress: (event: { stage: 'files'; message: string }) => void = () => {};
		const ui = start({}, (_input, onProgress) => {
			progress = onProgress as typeof progress;
			return new Promise((resolve) => (release = resolve));
		});
		reachConfirm(ui);
		ui.press(ENTER);
		expect(ui.create).toHaveBeenCalledTimes(1);
		expect(ui.create.mock.calls[0]?.[0]).toEqual({ name: 'ระบบจอง', target: 'booking' });
		expect(ui.text()).toContain('กำลังสร้าง');
		progress({ stage: 'files', message: 'กำลังสร้างไฟล์ 39 รายการ' });
		flushSync();
		expect(ui.text()).toContain('กำลังสร้างไฟล์ 39 รายการ');
		ui.press(key('x'), ENTER);
		expect(ui.create).toHaveBeenCalledTimes(1);
		release(success());
		await ui.settle();
		const final = ui.text('allow', 40);
		expect(final).toContain('cd my-app');
		expect(final).toContain('gh repo create my-app --private --source . --push');
		expect(final).toContain('lefthook install');
		expect(final).toContain('เปิด AI tool');
		expect(final).toContain('/work/my-app');
		expect(ui.onfinish).toHaveBeenCalledTimes(1);
		expect(ui.onfinish).toHaveBeenCalledWith('success');
	});

	it('never clips the commands in the final frame, but clips them while live', async () => {
		const ui = start();
		reachConfirm(ui);
		ui.press(ENTER);
		await ui.settle();
		const command = 'gh repo create my-app --private --source . --push';
		expect(ui.frame('allow', 30).join('\n')).toContain(command);
		expect(ui.frame('clip', 30).join('\n')).not.toContain(command);
	});

	it('shows git warnings and details, still as a success', async () => {
		const ui = start({}, async () =>
			success({
				git: 'incomplete',
				warnings: [
					{
						code: 'git-identity-missing',
						message: 'ยังไม่ได้ตั้งชื่อและอีเมลของ git',
						detail: 'fatal: unable to auto-detect\u001b[2J email address',
						commands: ['git commit']
					}
				]
			})
		);
		reachConfirm(ui);
		ui.press(ENTER);
		await ui.settle();
		const text = ui.text('allow');
		expect(text).toContain('ยังไม่ได้ตั้งชื่อและอีเมลของ git');
		expect(text).toContain('unable to auto-detect');
		expect(text).not.toContain('\u001b');
		expect(ui.onfinish).toHaveBeenCalledWith('success');
	});

	it('lets the user choose another folder when creation fails because of the folder', async () => {
		const taken: CreateProjectResult = {
			ok: false,
			error: { code: 'target-not-empty', message: 'โฟลเดอร์ booking เพิ่งมีไฟล์' }
		};
		const results = [taken, success()];
		const ui = start({}, async () => results.shift() ?? success());
		reachConfirm(ui);
		ui.press(ENTER);
		await ui.settle();
		expect(ui.text()).toContain('โฟลเดอร์ booking เพิ่งมีไฟล์');
		expect(ui.text()).toContain('› booking█');
		expect(ui.onfinish).not.toHaveBeenCalled();
		ui.type('-2');
		ui.press(ENTER, ENTER);
		await ui.settle();
		expect(ui.create).toHaveBeenCalledTimes(2);
		expect(ui.create.mock.calls[1]?.[0]).toEqual({ name: 'ระบบจอง', target: 'booking-2' });
		expect(ui.onfinish).toHaveBeenCalledWith('success');
	});

	it('shows other errors and finishes with an error', async () => {
		const ui = start({}, async () => ({
			ok: false,
			error: { code: 'write-failed', message: 'เขียน README.md ไม่สำเร็จ: EACCES' }
		}));
		reachConfirm(ui);
		ui.press(ENTER);
		await ui.settle();
		expect(ui.text('allow')).toContain('เขียน README.md ไม่สำเร็จ: EACCES');
		expect(ui.onfinish).toHaveBeenCalledWith('error');
	});

	it('checks the folder again right before creating', () => {
		const ui = start();
		reachConfirm(ui);
		ui.checkTarget.mockReturnValue({ code: 'target-not-empty', message: 'มีคนสร้างโฟลเดอร์ตัดหน้า' });
		ui.press(ENTER);
		expect(ui.create).not.toHaveBeenCalled();
		expect(ui.text()).toContain('มีคนสร้างโฟลเดอร์ตัดหน้า');
	});

	it('fits every row in 40 columns on every screen while live', async () => {
		const wide = (rows: string[]): number => Math.max(...rows.map((row) => stringWidth(row)));
		const ui = start();
		ui.type('ระบบจองห้องประชุมสำหรับองค์กรขนาดใหญ่มาก 😀 日本語');
		expect(wide(ui.frame('clip', 40))).toBeLessThanOrEqual(40);
		ui.press(ENTER);
		ui.type('a-very-long-folder-name-that-goes-past-the-edge-of-the-terminal');
		expect(wide(ui.frame('clip', 40))).toBeLessThanOrEqual(40);
		ui.press(ENTER);
		expect(ui.text()).toContain(CONFIRM_TITLE);
		expect(wide(ui.frame('clip', 40))).toBeLessThanOrEqual(40);
		ui.press(ENTER);
		await ui.settle();
		expect(wide(ui.frame('clip', 40))).toBeLessThanOrEqual(40);
	});
});
