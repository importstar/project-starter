import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

export interface FileEntry {
	path: string;
	mode: '100644' | '100755';
	content: string;
}

export interface SymlinkEntry {
	path: string;
	mode: '120000';
	target: string;
}

export type ManifestEntry = FileEntry | SymlinkEntry;

/** dist/template.json: the template as it is in the git index of the release commit. */
export interface TemplateManifest {
	schema: 1;
	version: string;
	files: ManifestEntry[];
}

export class ManifestError extends Error {
	override name = 'ManifestError';
}

const VERSION = /^\d+\.\d+\.\d+$/;

function fail(reason: string): never {
	throw new ManifestError(`template.json ไม่ถูกต้อง: ${reason}`);
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseEntry(value: unknown, index: number): ManifestEntry {
	if (!isRecord(value)) fail(`files[${index}] ต้องเป็น object`);
	const { path, mode } = value;
	if (typeof path !== 'string' || path === '') fail(`files[${index}].path ต้องเป็นข้อความที่ไม่ว่าง`);
	if (mode === '100644' || mode === '100755') {
		if (typeof value.content !== 'string') fail(`${path}: ต้องมี content เป็นข้อความ`);
		if ('target' in value) fail(`${path}: ไฟล์ปกติต้องไม่มี target`);
		return { path, mode, content: value.content };
	}
	if (mode === '120000') {
		if (typeof value.target !== 'string' || value.target === '') {
			fail(`${path}: symlink ต้องมี target`);
		}
		if ('content' in value) fail(`${path}: symlink ต้องไม่มี content`);
		return { path, mode, target: value.target };
	}
	return fail(`${path}: mode ไม่รู้จัก`);
}

/** Checks the shape of parsed JSON. Throws ManifestError with a Thai message. */
export function parseManifest(value: unknown): TemplateManifest {
	if (!isRecord(value)) return fail('ต้องเป็น object');
	if (value.schema !== 1) fail('schema ต้องเป็น 1');
	if (typeof value.version !== 'string' || !VERSION.test(value.version)) {
		fail('version ต้องเป็นรูปแบบ X.Y.Z');
	}
	if (!Array.isArray(value.files)) return fail('files ต้องเป็น array');
	const files = (value.files as unknown[]).map(parseEntry);
	return { schema: 1, version: value.version, files };
}

export async function loadManifest(url: URL): Promise<TemplateManifest> {
	const label = fileURLToPath(url);
	let text: string;
	try {
		text = await readFile(url, 'utf8');
	} catch {
		throw new ManifestError(`อ่าน template.json ไม่ได้ (${label}) ลองติดตั้งแพ็กเกจใหม่`);
	}
	let json: unknown;
	try {
		json = JSON.parse(text);
	} catch {
		throw new ManifestError(`template.json เสียหาย อ่านเป็น JSON ไม่ได้ (${label})`);
	}
	return parseManifest(json);
}
