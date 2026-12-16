import { basename } from 'node:path';

export type Validation<T> = { ok: true; value: T } | { ok: false; message: string };

const MAX_NAME_LENGTH = 100;
const MAX_SLUG_LENGTH = 50;
const TARGET_BASENAME = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
const LINE_BREAKS = /[\r\n\u2028\u2029]/u;
const CONTROL_CHARACTERS = /\p{Cc}/u;

/** Trims and checks the human readable project name. Thai is fine. */
export function validateProjectName(input: string): Validation<string> {
	const value = input.trim();
	if (value === '') return { ok: false, message: 'กรุณากรอกชื่อโปรเจกต์' };
	if (LINE_BREAKS.test(value)) {
		return { ok: false, message: 'ชื่อโปรเจกต์ต้องอยู่ในบรรทัดเดียว' };
	}
	if (CONTROL_CHARACTERS.test(value)) {
		return { ok: false, message: 'ชื่อโปรเจกต์ห้ามมีอักขระควบคุม (เช่น Tab หรือ Escape)' };
	}
	if ([...value].length > MAX_NAME_LENGTH) {
		return { ok: false, message: `ชื่อโปรเจกต์ยาวเกิน ${MAX_NAME_LENGTH} ตัวอักษร` };
	}
	return { ok: true, value };
}

/**
 * The target may be a path. Only its last segment is checked: it becomes the repository name,
 * so it must start with a letter or digit and use only letters, digits, `.`, `_` and `-`.
 */
export function validateTargetPath(input: string): Validation<string> {
	const value = input.trim();
	if (value === '') return { ok: false, message: 'กรุณากรอกชื่อโฟลเดอร์' };
	if (CONTROL_CHARACTERS.test(value)) {
		return { ok: false, message: 'ชื่อโฟลเดอร์ห้ามมีอักขระควบคุม' };
	}
	const name = basename(value);
	if (!TARGET_BASENAME.test(name)) {
		return {
			ok: false,
			message:
				'ชื่อโฟลเดอร์ต้องขึ้นต้นด้วยตัวอักษรหรือตัวเลขภาษาอังกฤษ และใช้ได้เฉพาะ A-Z a-z 0-9 . _ - (เช่น my-app)'
		};
	}
	return { ok: true, value };
}

/** A folder name suggested from the project name, or an empty string when nothing ASCII is left. */
export function suggestSlug(name: string): string {
	const slug = name
		.normalize('NFKD')
		.replaceAll(/\p{M}/gu, '')
		.toLowerCase()
		.replaceAll(/[^a-z0-9]+/g, '-')
		.replaceAll(/^-+|-+$/g, '');
	if (slug.length <= MAX_SLUG_LENGTH) return slug;
	return slug.slice(0, MAX_SLUG_LENGTH).replaceAll(/-+$/g, '');
}
