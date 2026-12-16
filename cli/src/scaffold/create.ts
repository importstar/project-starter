import {
	chmodSync,
	closeSync,
	lstatSync,
	mkdirSync,
	openSync,
	readdirSync,
	rmSync,
	symlinkSync,
	writeFileSync
} from 'node:fs';
import { basename, isAbsolute, join, posix, relative, resolve, sep } from 'node:path';
import { commitInitialFiles, gitSteps, type GitContext } from './git.js';
import type { ManifestEntry, TemplateManifest } from './manifest.js';
import { fillReadme, findMissingPlaceholders, formatLocalDate } from './readme.js';
import { quoteArg } from './shell.js';
import type {
	CreateError,
	CreateProjectResult,
	GitOutcome,
	NextStep,
	ProgressEvent,
	ScaffoldWarning
} from './types.js';
import { validateProjectName, validateTargetPath } from './validate.js';

export type { CreateProjectResult, NextStep, ProgressEvent, ScaffoldWarning } from './types.js';

export interface CreateProjectOptions {
	manifest: TemplateManifest;
	/** Raw input, validated here */
	projectName: string;
	/** Raw input, validated here. May be a path; its last segment is the repository name. */
	target: string;
	/** Relative targets are resolved against this. Default: process.cwd() */
	cwd?: string;
	/** false for --no-git. Default: true */
	git?: boolean;
	/** For the date in README.md. Default: now */
	now?: Date;
	/** Environment for git. Default: process.env */
	env?: NodeJS.ProcessEnv;
	/** Decides how commands are quoted. Default: process.platform */
	platform?: NodeJS.Platform;
	/** Aborting removes whatever this run created and returns `cancelled` */
	signal?: AbortSignal;
}

const fail = (code: CreateError['code'], message: string): CreateProjectResult => ({
	ok: false,
	error: { code, message }
});

// ---- manifest checks -------------------------------------------------------------------

function isUnsafeLinkTarget(path: string, target: string): boolean {
	if (target === '' || target.includes('\0') || target.includes('\\')) return true;
	if (target.startsWith('/') || /^[A-Za-z]:/.test(target)) return true;
	const resolved = posix.join(posix.dirname(path), target);
	return resolved === '..' || resolved.startsWith('../');
}

function pathProblem(path: string): string | null {
	if (path === '' || path.includes('\0') || path.includes('\\')) return 'ชื่อ path ไม่ถูกต้อง';
	if (path.startsWith('/') || /^[A-Za-z]:/.test(path)) return 'เป็น path แบบ absolute';
	for (const segment of path.split('/')) {
		if (segment === '' || segment === '.' || segment === '..') return 'มี path ที่ออกนอกโฟลเดอร์ได้';
		if (segment.toLowerCase() === '.git') return 'เป็นไฟล์ในโฟลเดอร์ .git';
	}
	return null;
}

/** Why this manifest must not be written to disk, or null when it is safe. */
function manifestProblem(entries: readonly ManifestEntry[]): string | null {
	const seen = new Set<string>();
	for (const entry of entries) {
		const problem = pathProblem(entry.path);
		if (problem !== null) return `${entry.path}: ${problem}`;
		if (seen.has(entry.path)) return `${entry.path}: ซ้ำกัน`;
		seen.add(entry.path);
		if (entry.mode === '120000' && isUnsafeLinkTarget(entry.path, entry.target)) {
			return `${entry.path}: symlink ชี้ออกนอกโปรเจกต์ (${entry.target})`;
		}
	}
	// no entry may sit inside another entry's path: that is how a file gets written through a symlink
	for (const path of seen) {
		let slash = path.indexOf('/');
		while (slash !== -1) {
			if (seen.has(path.slice(0, slash)))
				return `${path}: อยู่ภายใต้ไฟล์หรือ symlink ${path.slice(0, slash)}`;
			slash = path.indexOf('/', slash + 1);
		}
	}
	return null;
}

// ---- errors ----------------------------------------------------------------------------

export function describeFsError(error: unknown, path: string): CreateError {
	const errno = error instanceof Error ? (error as NodeJS.ErrnoException) : undefined;
	if (errno?.code === 'EPERM' && errno.syscall === 'symlink') {
		return {
			code: 'symlink-not-permitted',
			message: `สร้าง symbolic link ไม่ได้ (${path}) ถ้าใช้ Windows ให้เปิด Developer Mode (Settings > System > For developers) หรือรันในฐานะผู้ดูแลระบบ แล้วลองใหม่`
		};
	}
	const reason = errno?.message ?? String(error);
	return { code: 'write-failed', message: `เขียน ${path} ไม่สำเร็จ: ${reason}` };
}

const CANCELLED: CreateError = { code: 'cancelled', message: 'ยกเลิกแล้ว ลบไฟล์ที่สร้างไว้เรียบร้อย' };

class WriteFailure extends Error {
	constructor(readonly detail: CreateError) {
		super(detail.message);
	}
}

// ---- writing ---------------------------------------------------------------------------

type TargetState = 'missing' | 'empty-directory' | CreateError;

function inspectTarget(targetDir: string): TargetState {
	let stat;
	try {
		stat = lstatSync(targetDir);
	} catch (error) {
		if ((error as NodeJS.ErrnoException).code === 'ENOENT') return 'missing';
		return describeFsError(error, targetDir);
	}
	if (stat.isSymbolicLink()) {
		return {
			code: 'target-is-symlink',
			message: `${targetDir} เป็น symbolic link ไม่เขียนทับ เลือกชื่อโฟลเดอร์ใหม่`
		};
	}
	if (!stat.isDirectory()) {
		return {
			code: 'target-is-file',
			message: `${targetDir} เป็นไฟล์อยู่แล้ว ไม่เขียนทับ เลือกชื่อโฟลเดอร์ใหม่`
		};
	}
	try {
		if (readdirSync(targetDir).length > 0) {
			return {
				code: 'target-not-empty',
				message: `โฟลเดอร์ ${targetDir} มีไฟล์อยู่แล้ว ไม่เขียนทับ เลือกชื่อโฟลเดอร์ใหม่หรือโฟลเดอร์ว่าง`
			};
		}
	} catch (error) {
		return describeFsError(error, targetDir);
	}
	return 'empty-directory';
}

/** Writes the entries. Throws WriteFailure; `created` lists everything this run made. */
async function writeEntries(
	targetDir: string,
	entries: readonly ManifestEntry[],
	created: string[],
	signal: AbortSignal | undefined
): Promise<void> {
	const ensureDir = (dir: string): void => {
		try {
			// returns the first directory it had to create, which is the one to remove again
			const first = mkdirSync(dir, { recursive: true });
			if (first !== undefined) created.push(first);
		} catch (error) {
			throw new WriteFailure(describeFsError(error, dir));
		}
	};

	ensureDir(targetDir);
	// links last, so that a link's target exists when Windows decides between file and directory links
	const ordered = [
		...entries.filter((entry) => entry.mode !== '120000'),
		...entries.filter((entry) => entry.mode === '120000')
	];
	for (const entry of ordered) {
		// the sync fs calls block the event loop, so give a Ctrl+C byte the chance to be read
		await new Promise<void>((done) => setImmediate(done));
		if (signal?.aborted) throw new WriteFailure(CANCELLED);
		const full = join(targetDir, ...entry.path.split('/'));
		ensureDir(join(full, '..'));
		try {
			if (entry.mode === '120000') {
				symlinkSync(entry.target, full);
				created.push(full);
			} else {
				const mode = entry.mode === '100755' ? 0o755 : 0o644;
				const fd = openSync(full, 'wx', mode);
				created.push(full);
				try {
					writeFileSync(fd, entry.content);
				} finally {
					closeSync(fd);
				}
				chmodSync(full, mode); // the umask may have narrowed it
			}
		} catch (error) {
			throw new WriteFailure(describeFsError(error, entry.path));
		}
	}
}

function removeCreated(created: readonly string[]): void {
	for (const path of [...created].reverse()) {
		try {
			rmSync(path, { recursive: true, force: true });
		} catch {
			// best effort: never fail the cleanup of a failure
		}
	}
}

// ---- next steps ------------------------------------------------------------------------

function cdCommand(cwd: string, targetDir: string, platform: NodeJS.Platform): string {
	const rel = relative(cwd, targetDir);
	const outside = rel === '' || rel === '..' || rel.startsWith(`..${sep}`) || isAbsolute(rel);
	const shown = outside ? targetDir : rel.startsWith('-') ? `.${sep}${rel}` : rel;
	return `cd ${quoteArg(shown, platform)}`;
}

function buildNextSteps(
	cwd: string,
	targetDir: string,
	dirName: string,
	platform: NodeJS.Platform,
	gitSection: NextStep[]
): NextStep[] {
	return [
		{ id: 'cd', description: 'เข้าโฟลเดอร์โปรเจกต์', command: cdCommand(cwd, targetDir, platform) },
		...gitSection,
		{
			id: 'gh-repo-create',
			description: `สร้าง repository บน GitHub และ push ครั้งแรก (ต้องทำก่อน lefthook install เพราะ hook บล็อกการ push เข้า main) คำสั่งนี้สร้างใต้บัญชีส่วนตัวของคุณ ถ้าจะสร้างใต้ organisation ให้ใช้ <org>/${dirName} แทน`,
			command: `gh repo create ${quoteArg(dirName, platform)} --private --source . --push`
		},
		{
			id: 'lefthook-install',
			description: 'ติดตั้ง Git hooks ของทีม',
			command: 'lefthook install'
		},
		{
			id: 'open-ai-tool',
			description:
				'เปิด AI tool (เช่น Claude Code หรือ Codex) ในโฟลเดอร์นี้ ให้ Agent ทำ Init ที่เหลือตาม AGENTS.md หมวด 0.2',
			command: null
		}
	];
}

/**
 * The checks createProject makes before it writes: a valid folder name, and a path that is
 * missing or an empty directory. The UI calls this before asking the user to confirm.
 */
export function checkTarget(target: string, cwd: string): CreateError | null {
	const valid = validateTargetPath(target);
	if (!valid.ok) return { code: 'invalid-target', message: valid.message };
	const state = inspectTarget(resolve(cwd, valid.value));
	return typeof state === 'object' ? state : null;
}

// ---- entry point -----------------------------------------------------------------------

/**
 * Creates a new project from the template. Expected problems (bad input, a target that is in the
 * way, a disk error) come back as `{ ok: false }` after anything this run created is removed;
 * git problems come back as warnings, with the files kept.
 */
export async function createProject(
	options: CreateProjectOptions,
	onProgress: (event: ProgressEvent) => void
): Promise<CreateProjectResult> {
	const { manifest } = options;
	const cwd = options.cwd ?? process.cwd();
	const env = options.env ?? process.env;
	const platform = options.platform ?? process.platform;
	const useGit = options.git ?? true;

	const name = validateProjectName(options.projectName);
	if (!name.ok) return fail('invalid-name', name.message);
	const target = validateTargetPath(options.target);
	if (!target.ok) return fail('invalid-target', target.message);

	const unsafe = manifestProblem(manifest.files);
	if (unsafe !== null) {
		return fail('unsafe-manifest', `template.json ไม่ปลอดภัย ไม่สร้างไฟล์ใด ๆ (${unsafe})`);
	}
	const readmeEntry = manifest.files.find((entry) => entry.path === 'README.md');
	if (readmeEntry === undefined || readmeEntry.mode === '120000') {
		return fail('template-invalid', 'template.json ไม่มี README.md');
	}
	if (findMissingPlaceholders(readmeEntry.content).length > 0) {
		return fail(
			'template-invalid',
			'README.md ใน template.json ไม่มีตำแหน่งสำหรับชื่อโปรเจกต์หรือแถว Template ติดตั้งแพ็กเกจใหม่'
		);
	}

	const targetDir = resolve(cwd, target.value);
	const dirName = basename(targetDir);
	const state = inspectTarget(targetDir);
	if (typeof state === 'object') return { ok: false, error: state };

	const readme = fillReadme(readmeEntry.content, {
		name: name.value,
		version: manifest.version,
		date: formatLocalDate(options.now ?? new Date())
	});
	const entries = manifest.files.map((entry) =>
		entry.path === 'README.md' ? { ...entry, content: readme } : entry
	);

	onProgress({ stage: 'files', message: `กำลังสร้างไฟล์ ${entries.length} รายการ` });
	const created: string[] = [];
	const signal = options.signal;
	try {
		if (signal?.aborted) throw new WriteFailure(CANCELLED);
		await writeEntries(targetDir, entries, created, signal);
	} catch (error) {
		removeCreated(created);
		if (error instanceof WriteFailure) return { ok: false, error: error.detail };
		return { ok: false, error: describeFsError(error, targetDir) };
	}

	// registered now so a cancel during git removes the repository as well
	created.push(join(targetDir, '.git'));

	const context: GitContext = {
		version: manifest.version,
		executables: manifest.files
			.filter((entry) => entry.mode === '100755')
			.map((entry) => entry.path),
		platform
	};

	let git: GitOutcome = 'skipped';
	const warnings: ScaffoldWarning[] = [];
	let gitSection: NextStep[] = [];
	if (!useGit) {
		gitSection = gitSteps('all', context);
	} else {
		const report = await commitInitialFiles(targetDir, env, context, signal, (stage) => {
			const messages = {
				'git-init': 'กำลังสร้าง git repository',
				'git-add': 'กำลังเพิ่มไฟล์เข้า git',
				'git-commit': 'กำลัง commit แรก'
			};
			onProgress({ stage, message: messages[stage] });
		});
		if (report.cancelled) {
			removeCreated(created);
			return { ok: false, error: CANCELLED };
		}
		if (report.committed) {
			git = 'committed';
		} else {
			git = 'incomplete';
			warnings.push(report.problem.warning);
			gitSection = report.problem.steps;
		}
	}

	onProgress({ stage: 'done', message: 'เสร็จแล้ว' });
	return {
		ok: true,
		targetDir,
		dirName,
		version: manifest.version,
		filesWritten: entries.length,
		git,
		warnings,
		nextSteps: buildNextSteps(cwd, targetDir, dirName, platform, gitSection)
	};
}
