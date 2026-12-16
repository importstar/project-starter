import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { run } from './cli.js';
import { runInteractive } from './interactive.js';
import { createProject, loadManifest } from './scaffold/index.js';

const controller = new AbortController();
process.on('SIGINT', () => {
	// first Ctrl+C asks the scaffold to clean up; a second one leaves immediately
	if (controller.signal.aborted) process.exit(130);
	controller.abort();
});

// template.json is written next to main.js by `bun run build`
const templateFile = join(dirname(fileURLToPath(import.meta.url)), 'template.json');

const code = await run({
	argv: process.argv.slice(2),
	env: process.env,
	cwd: process.cwd(),
	stdin: process.stdin,
	stdout: process.stdout,
	stderr: process.stderr,
	version: __CLI_VERSION__,
	loadManifest: () => loadManifest(pathToFileURL(templateFile)),
	create: createProject,
	interactive: runInteractive,
	signal: controller.signal
});

process.exitCode = code;
// let buffered output drain, but never hang on a stray handle
setTimeout(() => process.exit(code), 250).unref();
