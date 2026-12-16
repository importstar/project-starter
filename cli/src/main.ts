import { mount, unmount } from 'svelte';
import renderer, { dispatch, listenerTypesSeen, setChangeListener } from './renderer/index.js';
import { startTerminal } from './renderer/terminal.js';
import Spike from './ui/Spike.svelte';

const root = renderer.createFragment();

function exitWith(code: number): never {
	terminal.restore();
	process.exit(code);
}

const terminal = startTerminal({
	root,
	onKey: (event) => {
		dispatch(root, 'keydown', event);
	},
	onInterrupt: () => exitWith(130)
});
setChangeListener(() => terminal.invalidate());

process.on('SIGINT', () => exitWith(130));
process.on('SIGTERM', () => exitWith(143));
process.on('uncaughtException', (error) => {
	terminal.restore();
	console.error(error);
	process.exit(1);
});

const app = mount(Spike, {
	target: root,
	renderer,
	props: {
		onquit: () => {
			void unmount(app);
			terminal.restore();
			console.log(`listener types seen: ${[...listenerTypesSeen].join(',')}`);
		}
	}
});
