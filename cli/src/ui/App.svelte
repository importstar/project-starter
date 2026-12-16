<svelte:options customRenderer="../renderer/index.ts" />

<script lang="ts">
	import { resolve } from 'node:path';
	import { tick, untrack } from 'svelte';
	import type { CreateProjectResult } from '../scaffold/index.js';
	import { suggestSlug, validateProjectName, validateTargetPath } from '../scaffold/validate.js';
	import type { KeyEvent } from '../renderer/nodes.js';
	import Steps from './Steps.svelte';
	import TextInput from './TextInput.svelte';
	import { theme } from './theme.js';
	import type { AppProps } from './types.js';

	let { version, cwd, git, initialName, initialDir, checkTarget, create, onfinish }: AppProps =
		$props();

	type Screen = 'name' | 'folder' | 'confirm' | 'working' | 'done' | 'error';
	type Done = Extract<CreateProjectResult, { ok: true }>;

	/** Errors about the folder send the user back to pick another instead of ending the run */
	const FOLDER_ERRORS = [
		'target-not-empty',
		'target-is-file',
		'target-is-symlink',
		'invalid-target'
	];
	const DETAIL_LINES = 6;

	let screen = $state<Screen>('name');
	let name = $state(untrack(() => initialName));
	let dir = $state(untrack(() => initialDir));
	let nameAttempted = $state(false);
	let dirAttempted = $state(false);
	let notice = $state<{ dir: string; message: string } | null>(null);
	let progress = $state('กำลังเริ่ม…');
	let done = $state<Done | null>(null);
	let failure = $state('');
	/** The last folder name we filled in ourselves; an edited folder is never replaced */
	let suggested = '';

	const nameProblem = $derived.by(() => {
		const result = validateProjectName(name);
		return result.ok ? '' : result.message;
	});
	const dirProblem = $derived.by(() => {
		const result = validateTargetPath(dir);
		if (!result.ok) return result.message;
		return checkTarget(result.value)?.message ?? '';
	});
	const nameError = $derived(
		nameProblem !== '' && (nameAttempted || name.trim() !== '') ? nameProblem : ''
	);
	const dirError = $derived.by(() => {
		if (notice !== null && notice.dir === dir) return notice.message;
		return dirProblem !== '' && (dirAttempted || dir.trim() !== '') ? dirProblem : '';
	});
	const fullPath = $derived(resolve(cwd, dir.trim()));

	function submitName(): void {
		nameAttempted = true;
		if (nameProblem !== '') return;
		if (dir === '' || dir === suggested) {
			suggested = suggestSlug(name.trim());
			dir = suggested;
		}
		screen = 'folder';
	}

	function submitFolder(): void {
		dirAttempted = true;
		if (dirError !== '') return;
		screen = 'confirm';
	}

	function onConfirmKey(event: KeyEvent): void {
		if (event.ctrl) return;
		if (event.name === 'enter') void start();
		else if (event.name === 'escape') screen = 'folder';
	}

	async function finish(outcome: 'success' | 'error'): Promise<void> {
		await tick();
		onfinish(outcome);
	}

	async function start(): Promise<void> {
		const target = dir.trim();
		const problem = checkTarget(target);
		if (problem !== null) {
			notice = { dir, message: problem.message };
			screen = 'folder';
			return;
		}
		screen = 'working';
		progress = 'กำลังเริ่ม…';
		try {
			const result = await create({ name: name.trim(), target }, (event) => {
				progress = event.message;
			});
			if (result.ok) {
				done = result;
				screen = 'done';
				await finish('success');
			} else if (FOLDER_ERRORS.includes(result.error.code)) {
				notice = { dir, message: result.error.message };
				screen = 'folder';
			} else {
				failure = result.error.message;
				screen = 'error';
				await finish('error');
			}
		} catch (error) {
			failure = error instanceof Error ? error.message : String(error);
			screen = 'error';
			await finish('error');
		}
	}

	const gitLine = (outcome: Done['git']): string =>
		outcome === 'committed'
			? 'commit แรกเรียบร้อย'
			: outcome === 'skipped'
				? 'ข้าม git (--no-git)'
				: 'git ยังไม่เสร็จ (ดูคำเตือน)';

	const lastLines = (text: string): string => text.split('\n').slice(-DETAIL_LINES).join('\n');
</script>

<box>
	<box border="round" color={theme.accent}>
		<txt bold>project-starter v{version}</txt>
		<txt dim>สร้างโปรเจกต์ใหม่จาก Template</txt>
	</box>
	{#if screen === 'name' || screen === 'folder' || screen === 'confirm'}
		<txt></txt>
		<Steps current={screen === 'name' ? 1 : screen === 'folder' ? 2 : 3} />
		<txt></txt>
	{/if}

	{#if screen === 'name'}
		<TextInput
			label="ชื่อโปรเจกต์ (ภาษาไทยได้)"
			bind:value={name}
			error={nameError}
			onsubmit={submitName}
		/>
		<txt></txt>
		<txt dim>Enter ต่อไป · Ctrl+U ล้าง · Ctrl+C ยกเลิก</txt>
	{:else if screen === 'folder'}
		<TextInput
			label="โฟลเดอร์ปลายทาง"
			hint="ชื่อภาษาอังกฤษ ใช้เป็นชื่อ repository ด้วย"
			bind:value={dir}
			error={dirError}
			onsubmit={submitFolder}
			onback={() => (screen = 'name')}
		/>
		<txt></txt>
		<txt dim>Enter ต่อไป · Esc ย้อนกลับ · Ctrl+C ยกเลิก</txt>
	{:else if screen === 'confirm'}
		<box focus onkeydown={onConfirmKey}>
			<txt bold>ตรวจสอบก่อนสร้าง</txt>
			<txt><txt dim>{'ชื่อ: '}</txt>{name.trim()}</txt>
			<txt wrap="none"><txt dim>{'ที่: '}</txt>{fullPath}</txt>
			<txt>
				<txt dim>{'git: '}</txt>{git ? 'สร้าง repository และ commit แรก' : 'ข้าม git (--no-git)'}
			</txt>
			<txt></txt>
			<txt dim>Enter สร้างเลย · Esc ย้อนกลับ · Ctrl+C ยกเลิก</txt>
		</box>
	{:else if screen === 'working'}
		<txt color={theme.accent}>กำลังสร้างโปรเจกต์</txt>
		<txt dim>{progress}</txt>
		<txt></txt>
		<txt dim>Ctrl+C ยกเลิก (ลบไฟล์ที่สร้างไว้)</txt>
	{:else if screen === 'done' && done !== null}
		<txt bold color={theme.success}>✓ สร้างโปรเจกต์เสร็จแล้ว</txt>
		<txt wrap="none">{done.targetDir}</txt>
		<txt dim>{done.filesWritten} ไฟล์ · {gitLine(done.git)}</txt>
		{#each done.warnings as warning}
			<txt></txt>
			<txt bold color={theme.warning}>⚠ {warning.message}</txt>
			{#if warning.detail !== undefined}
				<txt dim>{lastLines(warning.detail)}</txt>
			{/if}
		{/each}
		<txt></txt>
		<txt bold>ขั้นต่อไป</txt>
		{#each done.nextSteps as step, index}
			<txt>{index + 1}. {step.description}</txt>
			{#if step.command !== null}
				<txt bold color={theme.accent} wrap="none">{'    ' + step.command}</txt>
			{/if}
		{/each}
	{:else if screen === 'error'}
		<txt bold color={theme.error}>✗ สร้างโปรเจกต์ไม่สำเร็จ</txt>
		<txt>{failure}</txt>
	{/if}
</box>
