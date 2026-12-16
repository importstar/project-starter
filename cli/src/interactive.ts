import { flushSync, mount, unmount } from 'svelte';
import type { InteractiveOptions } from './cli.js';
import renderer, { dispatchKey, setChangeListener } from './renderer/index.js';
import { guardExit, startTerminal } from './renderer/terminal.js';
import { checkTarget, createProject } from './scaffold/index.js';
import App from './ui/App.svelte';

/** How long Ctrl+C waits for the cleanup of a half-written project before giving up */
const CLEANUP_GRACE_MS = 3000;

/**
 * Runs the full-screen UI. Resolves with the exit code: 0 for success (git warnings included),
 * 1 for an error, 130 for Ctrl+C. The terminal is restored before it resolves.
 */
export function runInteractive(options: InteractiveOptions): Promise<number> {
	return new Promise<number>((resolve) => {
		const root = renderer.createFragment();
		const controller = new AbortController();
		let pending: Promise<unknown> = Promise.resolve();
		let interrupted = false;

		const terminal = startTerminal({
			root,
			onKey: (event) => {
				dispatchKey(root, event);
				// flush now, so a key that follows in the same chunk reaches the new focus
				flushSync();
			},
			onInterrupt: () => {
				void interrupt();
			},
			...options.terminal
		});
		const disposeGuard = guardExit({ terminal });
		setChangeListener(() => terminal.invalidate());

		const leave = (code: number): void => {
			disposeGuard();
			resolve(code);
		};

		async function interrupt(): Promise<void> {
			if (interrupted) {
				// a second Ctrl+C: stop waiting for the cleanup
				terminal.restore();
				leave(130);
				return;
			}
			interrupted = true;
			controller.abort();
			await Promise.race([
				pending.catch(() => undefined),
				new Promise((done) => setTimeout(done, CLEANUP_GRACE_MS))
			]);
			terminal.restore();
			process.stderr.write('ยกเลิกแล้ว\n');
			leave(130);
		}

		const app = mount(App, {
			target: root,
			renderer,
			props: {
				version: options.version,
				cwd: options.cwd,
				git: options.git,
				initialName: options.initialName,
				initialDir: options.initialDir,
				checkTarget: (target: string) => checkTarget(target, options.cwd),
				create: async (input, onProgress) => {
					const creating = createProject(
						{
							manifest: options.manifest,
							projectName: input.name,
							target: input.target,
							cwd: options.cwd,
							git: options.git,
							env: options.env,
							signal: controller.signal
						},
						onProgress
					);
					pending = creating;
					const result = await creating;
					// Ctrl+C is already shutting down: do not show "cancelled" as an error screen
					if (controller.signal.aborted) return new Promise<never>(() => {});
					return result;
				},
				onfinish: (outcome) => {
					// print the final frame first: unmounting empties the tree
					terminal.finish();
					void unmount(app);
					leave(outcome === 'success' ? 0 : 1);
				}
			}
		});
	});
}
