import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { sanitizedGitEnv } from '../src/scaffold/git-env.js';
import type { ManifestEntry, TemplateManifest } from '../src/scaffold/manifest.js';
import { findMissingPlaceholders } from '../src/scaffold/readme.js';

export class BuildTemplateError extends Error {
	override name = 'BuildTemplateError';
}

export interface BuildOptions {
	/** Root of the template repository (the directory that contains `cli/`) */
	repoRoot: string;
	env?: NodeJS.ProcessEnv;
}

const VERSION = /^\d+\.\d+\.\d+$/;

/** Not part of the template: the CLI itself and the workflow that publishes it. */
function isExcluded(path: string): boolean {
	return path.startsWith('cli/') || path === '.github/workflows/cli.yml';
}

function runGit(repoRoot: string, args: string[], env: NodeJS.ProcessEnv): Buffer {
	const result = spawnSync('git', args, {
		cwd: repoRoot,
		env,
		maxBuffer: 256 * 1024 * 1024
	});
	if (result.error !== undefined) {
		throw new BuildTemplateError(`cannot run git: ${result.error.message}`);
	}
	if (result.status !== 0) {
		throw new BuildTemplateError(
			`git ${args.join(' ')} failed in ${repoRoot}: ${result.stderr.toString('utf8').trim()}`
		);
	}
	return result.stdout;
}

function decodeUtf8(buffer: Buffer, path: string): string {
	try {
		// ignoreBOM keeps a leading BOM in the text so the file round-trips byte for byte
		return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(buffer);
	} catch {
		throw new BuildTemplateError(
			`${path}: content is not valid UTF-8. template.json stores text only; remove or re-encode this file`
		);
	}
}

interface IndexEntry {
	mode: string;
	sha: string;
	path: string;
}

function listIndex(repoRoot: string, env: NodeJS.ProcessEnv): IndexEntry[] {
	const output = runGit(repoRoot, ['ls-files', '-s', '-z'], env).toString('utf8');
	const entries: IndexEntry[] = [];
	for (const record of output.split('\0')) {
		if (record === '') continue;
		const match = /^(\d{6}) ([0-9a-f]+) (\d)\t([\s\S]+)$/.exec(record);
		if (match === null) throw new BuildTemplateError(`cannot parse git ls-files output: ${record}`);
		const [, mode = '', sha = '', stage = '', path = ''] = match;
		if (stage !== '0') {
			throw new BuildTemplateError(`${path}: has unresolved merge conflicts in the index`);
		}
		entries.push({ mode, sha, path });
	}
	return entries;
}

function readWorkingTree(path: string, what: string): string {
	try {
		return readFileSync(path, 'utf8');
	} catch {
		throw new BuildTemplateError(`cannot read ${what} (${path})`);
	}
}

/**
 * Builds the manifest from the git index (what `git add` has staged), so uncommitted edits in
 * the working tree never leak into the package.
 */
export function buildManifest(options: BuildOptions): TemplateManifest {
	const { repoRoot } = options;
	const env = sanitizedGitEnv(options.env ?? process.env);

	const files: ManifestEntry[] = [];
	for (const { mode, sha, path } of listIndex(repoRoot, env)) {
		if (isExcluded(path)) continue;
		if (mode !== '100644' && mode !== '100755' && mode !== '120000') {
			throw new BuildTemplateError(
				`${path}: unsupported file mode ${mode} (submodules and special files cannot be packed)`
			);
		}
		const text = decodeUtf8(runGit(repoRoot, ['cat-file', 'blob', sha], env), path);
		files.push(mode === '120000' ? { path, mode, target: text } : { path, mode, content: text });
	}
	files.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));

	const staged = files.find((entry) => entry.path === '.template-version');
	if (staged === undefined || staged.mode === '120000') {
		throw new BuildTemplateError('.template-version is not staged in the git index');
	}
	const readme = files.find((entry) => entry.path === 'README.md');
	if (readme === undefined || readme.mode === '120000') {
		throw new BuildTemplateError('README.md is not staged in the git index');
	}

	const cliVersion = (
		JSON.parse(readWorkingTree(join(repoRoot, 'cli', 'package.json'), 'cli/package.json')) as {
			version?: unknown;
		}
	).version;
	const templateVersion = readWorkingTree(
		join(repoRoot, '.template-version'),
		'.template-version'
	).trim();
	const stagedVersion = staged.content.trim();

	if (typeof cliVersion !== 'string' || !VERSION.test(cliVersion)) {
		throw new BuildTemplateError('cli/package.json "version" must look like X.Y.Z');
	}
	if (cliVersion !== templateVersion) {
		throw new BuildTemplateError(
			`cli/package.json version (${cliVersion}) differs from .template-version (${templateVersion}). Make them match`
		);
	}
	if (stagedVersion !== templateVersion) {
		throw new BuildTemplateError(
			`.template-version is ${templateVersion} in the working tree but ${stagedVersion} in the git index, and the package is built from the index. Stage it: git add .template-version`
		);
	}

	const problems = findMissingPlaceholders(readme.content);
	if (problems.length > 0) {
		throw new BuildTemplateError(
			`${problems.join('\n')}\nThe CLI fills these in, so the README in the git index must still contain them`
		);
	}

	return { schema: 1, version: templateVersion, files };
}

export function writeManifest(manifest: TemplateManifest, file: string): void {
	mkdirSync(dirname(file), { recursive: true });
	writeFileSync(file, `${JSON.stringify(manifest)}\n`);
}
