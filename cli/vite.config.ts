import { svelte } from '@sveltejs/vite-plugin-svelte';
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

export default defineConfig({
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
		ssr: 'src/main.ts',
		target: 'node22',
		outDir: 'dist',
		emptyOutDir: true,
		minify: false,
		rollupOptions: {
			output: {
				entryFileNames: 'main.js',
				banner: '#!/usr/bin/env node'
			}
		}
	},
	test: {
		environment: 'node',
		include: ['src/**/*.test.ts', 'scripts/**/*.test.ts']
	}
});
