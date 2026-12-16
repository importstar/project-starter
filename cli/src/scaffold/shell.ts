const SAFE = /^[A-Za-z0-9_@%+=:,./-]+$/;

/** Quotes one argument for display as a copy-pasteable command. Never used to run anything. */
export function quoteArg(arg: string, platform: NodeJS.Platform = process.platform): string {
	if (SAFE.test(arg)) return arg;
	if (platform === 'win32') return `"${arg.replaceAll('"', '\\"')}"`;
	return `'${arg.replaceAll("'", `'\\''`)}'`;
}

export function quoteCommand(
	args: readonly string[],
	platform: NodeJS.Platform = process.platform
): string {
	return args.map((arg) => quoteArg(arg, platform)).join(' ');
}
