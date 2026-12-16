import { describe, expect, it } from 'vitest';
import { parseCliArgs, USAGE } from './args.js';

const THAI = /[฀-๿]/;

describe('parseCliArgs', () => {
	it('accepts no arguments: interactive with nothing prefilled', () => {
		expect(parseCliArgs([])).toEqual({
			kind: 'run',
			dir: undefined,
			name: undefined,
			yes: false,
			git: true
		});
	});

	it('reads the folder, name, and flags', () => {
		expect(parseCliArgs(['my-app', '--name', 'ระบบจอง', '--yes', '--no-git'])).toEqual({
			kind: 'run',
			dir: 'my-app',
			name: 'ระบบจอง',
			yes: true,
			git: false
		});
	});

	it('accepts --name=value, short flags, and the folder after the options', () => {
		expect(parseCliArgs(['--name=A B', '-y', 'out/my-app'])).toEqual({
			kind: 'run',
			dir: 'out/my-app',
			name: 'A B',
			yes: true,
			git: true
		});
	});

	it('lets a name start with a dash when written with =', () => {
		expect(parseCliArgs(['--name=-odd', '-y'])).toMatchObject({ kind: 'run', name: '-odd' });
	});

	it('answers --help and -h before anything else, even next to bad arguments', () => {
		expect(parseCliArgs(['--help'])).toEqual({ kind: 'help' });
		expect(parseCliArgs(['-h', '--yes'])).toEqual({ kind: 'help' });
		expect(parseCliArgs(['a', 'b', '--help'])).toEqual({ kind: 'help' });
	});

	it('answers --version and -v', () => {
		expect(parseCliArgs(['--version'])).toEqual({ kind: 'version' });
		expect(parseCliArgs(['-v'])).toEqual({ kind: 'version' });
	});

	it.each([
		['an unknown flag', ['--nope']],
		['an unknown short flag', ['-x']],
		['a missing value', ['--name']],
		['a missing value before another flag', ['--name', '--yes']],
		['two folders', ['one', 'two']],
		['--yes without --name', ['my-app', '--yes']],
		['a value for a boolean flag', ['--yes=maybe']]
	])('rejects %s with a Thai message', (_label, argv) => {
		const result = parseCliArgs(argv);
		expect(result.kind).toBe('error');
		if (result.kind === 'error') expect(result.message).toMatch(THAI);
	});

	it('names the offending argument', () => {
		const unknown = parseCliArgs(['--nope']);
		const extra = parseCliArgs(['one', 'two']);
		expect(unknown.kind === 'error' && unknown.message).toContain('--nope');
		expect(extra.kind === 'error' && extra.message).toContain('two');
	});
});

describe('USAGE', () => {
	it('documents every flag in Thai', () => {
		for (const flag of ['--name', '--yes', '--no-git', '--help', '--version'])
			expect(USAGE).toContain(flag);
		expect(USAGE).toMatch(THAI);
		expect(USAGE).toContain('@importstar/project-starter');
	});
});
