import { svelte } from '@sveltejs/vite-plugin-svelte';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defaultServerConditions, type Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import { buildManifest, writeManifest } from './scripts/build-template.js';

// keeps Vite's defaults (including the production/development switch) and adds Svelte's condition
const conditions = ['svelte-custom-renderer', ...defaultServerConditions];

/** Writes dist/template.json after Vite has emptied dist/, and fails the build if the template is not packable. */
function templateManifest(): Plugin {
	return {
		name: 'project-starter-template-manifest',
		apply: 'build',
		writeBundle() {
			const repoRoot = resolve(import.meta.dirname, '..');
			writeManifest(
				buildManifest({ repoRoot }),
				resolve(import.meta.dirname, 'dist/template.json')
			);
		}
	};
}

const { version } = JSON.parse(
	readFileSync(resolve(import.meta.dirname, 'package.json'), 'utf8')
) as {
	version: string;
};

export default defineConfig({
	define: { __CLI_VERSION__: JSON.stringify(version) },
	plugins: [
		svelte({
			compilerOptions: { experimental: { customRenderer: true } },
			// vite-plugin-svelte compiles for the server when the Vite environment is a server one
			dynamicCompileOptions: () => ({ generate: 'client' })
		}),
		templateManifest()
	],
	resolve: { conditions },
	ssr: {
		noExternal: true,
		resolve: { conditions, externalConditions: conditions }
	},
	build: {
		// `ssr` means a server build that keeps node:* imports external; Bun implements them
		ssr: 'src/main.ts',
		target: 'es2023',
		outDir: 'dist',
		emptyOutDir: true,
		minify: false,
		rollupOptions: {
			output: {
				entryFileNames: 'main.js',
				banner: '#!/usr/bin/env bun'
			}
		}
	},
	test: {
		// Vitest's name for a server-side environment (no DOM). The run itself is on Bun, see runtime.test.ts
		environment: 'node',
		include: ['src/**/*.test.ts', 'scripts/**/*.test.ts']
	}
});
