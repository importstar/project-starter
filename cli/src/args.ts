import { parseArgs } from 'node:util';

export type ArgsResult =
	| { kind: 'help' }
	| { kind: 'version' }
	| { kind: 'error'; message: string }
	| { kind: 'run'; dir: string | undefined; name: string | undefined; yes: boolean; git: boolean };

export const USAGE = `project-starter: สร้างโปรเจกต์ใหม่จาก importstar/project-starter

วิธีใช้
  bunx @importstar/project-starter [โฟลเดอร์] [options]

options
  --name <ชื่อ>   ชื่อโปรเจกต์ (ภาษาไทยได้) ถ้าใส่มา จะเติมไว้ในหน้าถามให้
  -y, --yes       ไม่ถาม ใช้ค่าจาก argument ต้องใส่ --name ด้วย
                  ถ้าไม่ใส่โฟลเดอร์ จะตั้งจากชื่อโปรเจกต์ (เฉพาะตัวอักษรอังกฤษ)
  --no-git        ไม่สร้าง git repository และไม่ commit
  -h, --help      แสดงวิธีใช้
  -v, --version   แสดงเวอร์ชัน

ตัวอย่าง
  bunx @importstar/project-starter
  bunx @importstar/project-starter my-app --name "ระบบจองห้อง" --yes

ถ้าไม่ใช่ terminal (เช่นรันใน CI) ต้องใส่ --yes
`;

const OPTIONS = {
	name: { type: 'string' },
	yes: { type: 'boolean', short: 'y' },
	'no-git': { type: 'boolean' },
	help: { type: 'boolean', short: 'h' },
	version: { type: 'boolean', short: 'v' }
} as const;

const wants = (argv: readonly string[], long: string, short: string): boolean => {
	const end = argv.indexOf('--');
	const scanned = end === -1 ? argv : argv.slice(0, end);
	return scanned.includes(long) || scanned.includes(short);
};

function explain(error: unknown): string {
	const code = (error as NodeJS.ErrnoException).code;
	const detail = error instanceof Error ? error.message : String(error);
	if (code === 'ERR_PARSE_ARGS_UNKNOWN_OPTION') return `ไม่รู้จัก option นี้: ${detail}`;
	if (code === 'ERR_PARSE_ARGS_INVALID_OPTION_VALUE') return `option ต้องมีค่า หรือไม่ควรมีค่า: ${detail}`;
	return `argument ไม่ถูกต้อง: ${detail}`;
}

/** Never throws and never reads the environment: the caller decides what to print and exit with. */
export function parseCliArgs(argv: readonly string[]): ArgsResult {
	if (wants(argv, '--help', '-h')) return { kind: 'help' };
	if (wants(argv, '--version', '-v')) return { kind: 'version' };

	let parsed;
	try {
		parsed = parseArgs({ args: [...argv], options: OPTIONS, allowPositionals: true, strict: true });
	} catch (error) {
		return { kind: 'error', message: explain(error) };
	}
	const [dir, ...extra] = parsed.positionals;
	if (extra.length > 0) {
		return {
			kind: 'error',
			message: `ระบุโฟลเดอร์ได้โฟลเดอร์เดียว แต่มี argument เกินมา: ${extra.join(' ')}`
		};
	}
	const { name, yes } = parsed.values;
	if (yes === true && name === undefined) {
		return { kind: 'error', message: 'ใช้ --yes ต้องระบุ --name "ชื่อโปรเจกต์" ด้วย เพราะจะไม่ถามอะไรเลย' };
	}
	return { kind: 'run', dir, name, yes: yes === true, git: parsed.values['no-git'] !== true };
}
