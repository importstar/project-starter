import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { loadManifest, parseManifest } from './manifest.js';

const good = {
	schema: 1,
	version: '2.1.0',
	files: [
		{ path: 'README.md', mode: '100644', content: '# hi\n' },
		{ path: 'run.sh', mode: '100755', content: '#!/bin/sh\n' },
		{ path: 'CLAUDE.md', mode: '120000', target: 'AGENTS.md' }
	]
};

describe('parseManifest', () => {
	it('accepts a well formed manifest', () => {
		expect(parseManifest(good)).toEqual(good);
	});

	it.each([
		['not an object', 'nope'],
		['null', null],
		['wrong schema', { ...good, schema: 2 }],
		['missing version', { ...good, version: undefined }],
		['bad version', { ...good, version: 'two' }],
		['files not an array', { ...good, files: {} }],
		['unknown mode', { ...good, files: [{ path: 'a', mode: '100666', content: '' }] }],
		['file without content', { ...good, files: [{ path: 'a', mode: '100644' }] }],
		['symlink without target', { ...good, files: [{ path: 'a', mode: '120000' }] }],
		[
			'symlink with content',
			{ ...good, files: [{ path: 'a', mode: '120000', target: 'b', content: 'x' }] }
		],
		['empty path', { ...good, files: [{ path: '', mode: '100644', content: '' }] }],
		['numeric path', { ...good, files: [{ path: 1, mode: '100644', content: '' }] }]
	])('rejects %s', (_label, value) => {
		expect(() => parseManifest(value)).toThrow(/template/i);
	});
});

describe('loadManifest', () => {
	it('reads and parses a JSON file from a URL', async () => {
		const dir = await mkdtemp(join(tmpdir(), 'ps-manifest-'));
		try {
			const file = join(dir, 'template.json');
			await writeFile(file, JSON.stringify(good));
			expect(await loadManifest(pathToFileURL(file))).toEqual(good);
		} finally {
			await rm(dir, { recursive: true, force: true });
		}
	});

	it('explains a missing file', async () => {
		await expect(
			loadManifest(pathToFileURL(join(tmpdir(), 'definitely-missing.json')))
		).rejects.toThrow(/template\.json/);
	});

	it('explains broken JSON', async () => {
		const dir = await mkdtemp(join(tmpdir(), 'ps-manifest-'));
		try {
			const file = join(dir, 'template.json');
			await writeFile(file, '{ nope');
			await expect(loadManifest(pathToFileURL(file))).rejects.toThrow(/template\.json/);
		} finally {
			await rm(dir, { recursive: true, force: true });
		}
	});
});
