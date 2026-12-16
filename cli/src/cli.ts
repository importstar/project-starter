import { parseCliArgs, USAGE } from './args.js';
import { sanitizeText } from './renderer/sanitize.js';
import type { TerminalOptions } from './renderer/terminal-types.js';
import {
	suggestSlug,
	validateProjectName,
	type CreateProjectResult,
	type ProgressEvent,
	type TemplateManifest,
	type createProject
} from './scaffold/index.js';

export interface Writable {
	write(text: string): unknown;
	/** Real streams report a closed pipe as an 'error' event; fakes may leave this out */
	on?(event: 'error', listener: () => void): unknown;
}

export interface InteractiveOptions {
	manifest: TemplateManifest;
	cwd: string;
	env: NodeJS.ProcessEnv;
	/** false for --no-git */
	git: boolean;
	initialName: string;
	initialDir: string;
	version: string;
	/** Replaces the real process streams (tests) */
	terminal?: Pick<TerminalOptions, 'stdin' | 'stdout' | 'write'>;
}

/** Everything the CLI touches, so tests can run it without a terminal or the real process. */
export interface CliDeps {
	argv: readonly string[];
	env: NodeJS.ProcessEnv;
	cwd: string;
	stdin: { isTTY?: boolean };
	stdout: Writable & { isTTY?: boolean };
	stderr: Writable;
	version: string;
	loadManifest(): Promise<TemplateManifest>;
	create: typeof createProject;
	/** Runs the full-screen UI and resolves with the exit code */
	interactive(options: InteractiveOptions): Promise<number>;
	/** Aborted on SIGINT in --yes mode */
	signal: AbortSignal;
	now?: Date;
}

/** Output is data: nothing from a project name, a path or git can carry an escape sequence. */
const plain = (text: string): string => sanitizeText(text);

function fail(deps: CliDeps, message: string, withUsage = false): number {
	deps.stderr.write(`${plain(message)}\n`);
	if (withUsage) deps.stderr.write(`\n${USAGE}`);
	return 1;
}

function printResult(deps: CliDeps, result: Extract<CreateProjectResult, { ok: true }>): void {
	const { stdout, stderr } = deps;
	for (const warning of result.warnings) {
		stderr.write(`คำเตือน: ${plain(warning.message)}\n`);
		if (warning.detail !== undefined) stderr.write(`${plain(warning.detail)}\n`);
		stderr.write(`${warning.commands.map((command) => `  ${plain(command)}\n`).join('')}`);
	}
	stdout.write(`สร้างโปรเจกต์เสร็จแล้ว: ${plain(result.targetDir)}\n`);
	stdout.write('\nขั้นต่อไป\n');
	result.nextSteps.forEach((step, index) => {
		stdout.write(`${index + 1}. ${plain(step.description)}\n`);
		if (step.command !== null) stdout.write(`   ${plain(step.command)}\n`);
	});
}

async function runYes(
	deps: CliDeps,
	args: { dir: string | undefined; name: string; git: boolean }
): Promise<number> {
	const name = validateProjectName(args.name);
	if (!name.ok) return fail(deps, name.message);
	const target = args.dir ?? suggestSlug(name.value);
	if (target === '') {
		return fail(
			deps,
			'ตั้งชื่อโฟลเดอร์จากชื่อโปรเจกต์ไม่ได้ เพราะไม่มีตัวอักษรอังกฤษเหลืออยู่ ให้ระบุโฟลเดอร์เป็น argument แรก เช่น my-app'
		);
	}

	let manifest: TemplateManifest;
	try {
		manifest = await deps.loadManifest();
	} catch (error) {
		return fail(deps, error instanceof Error ? error.message : String(error));
	}

	const result = await deps.create(
		{
			manifest,
			projectName: name.value,
			target,
			cwd: deps.cwd,
			git: args.git,
			env: deps.env,
			signal: deps.signal,
			...(deps.now === undefined ? {} : { now: deps.now })
		},
		(event: ProgressEvent) => {
			deps.stdout.write(`${plain(event.message)}\n`);
		}
	);
	if (!result.ok) {
		deps.stderr.write(`${plain(result.error.message)}\n`);
		return result.error.code === 'cancelled' ? 130 : 1;
	}
	printResult(deps, result);
	return 0;
}

/**
 * stdout or stderr can close under us (`... | head -3`). By then the project is usually already
 * made, so a closed stream must not crash or print a trace: drop what cannot be delivered and let
 * the exit code describe the work. Bun throws EPIPE from write(); Node emits an 'error' event.
 */
function tolerant<T extends Writable>(stream: T): T {
	let broken = false;
	stream.on?.('error', () => {
		broken = true;
	});
	return new Proxy(stream, {
		get(target, property, receiver) {
			if (property !== 'write') return Reflect.get(target, property, target) as unknown;
			return (text: string): boolean => {
				if (broken) return false;
				try {
					target.write(text);
					return true;
				} catch {
					broken = true;
					return false;
				}
			};
		}
	});
}

/** Returns the exit code. Never calls process.exit itself. */
export async function run(rawDeps: CliDeps): Promise<number> {
	const deps: CliDeps = {
		...rawDeps,
		stdout: tolerant(rawDeps.stdout),
		stderr: tolerant(rawDeps.stderr)
	};
	const args = parseCliArgs(deps.argv);
	if (args.kind === 'help') {
		deps.stdout.write(USAGE);
		return 0;
	}
	if (args.kind === 'version') {
		deps.stdout.write(`${deps.version}\n`);
		return 0;
	}
	if (args.kind === 'error') return fail(deps, args.message, true);

	if (args.yes && args.name !== undefined) {
		return runYes(deps, { dir: args.dir, name: args.name, git: args.git });
	}
	if (deps.stdin.isTTY !== true || deps.stdout.isTTY !== true) {
		return fail(
			deps,
			'ต้องรันใน terminal เพื่อตอบคำถาม ถ้ารันใน CI หรือให้ Agent รัน ให้ใช้ --yes พร้อม --name',
			true
		);
	}

	let manifest: TemplateManifest;
	try {
		manifest = await deps.loadManifest();
	} catch (error) {
		return fail(deps, error instanceof Error ? error.message : String(error));
	}
	return deps.interactive({
		manifest,
		cwd: deps.cwd,
		env: deps.env,
		git: args.git,
		initialName: args.name ?? '',
		initialDir: args.dir ?? '',
		version: deps.version
	});
}
