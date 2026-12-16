import type { ManifestEntry, TemplateManifest } from '../scaffold/manifest.js';

export const SAMPLE_README = [
	'# 🚀 [Project Name] (Client Project Delivery)',
	'',
	'ข้อความภาษาไทย and [Project Name] in prose',
	'',
	'| Field | Value |',
	'| :--- | :--- |',
	'| **Template** | project-starter `v[X.Y.Z]` · สร้างเมื่อ [YYYY-MM-DD] |',
	''
].join('\n');

export function sampleEntries(): ManifestEntry[] {
	return [
		{ path: '.template-version', mode: '100644', content: '2.1.0\n' },
		{ path: 'README.md', mode: '100644', content: SAMPLE_README },
		{ path: 'AGENTS.md', mode: '100644', content: 'rules\n' },
		{ path: 'CLAUDE.md', mode: '120000', target: 'AGENTS.md' },
		{ path: '.agents/skills/intent-writer/SKILL.md', mode: '100644', content: 'skill ไทย\n' },
		{ path: '.claude/skills', mode: '120000', target: '../.agents/skills' },
		{ path: '.claude/hooks/run.sh', mode: '100755', content: '#!/bin/sh\necho ok\n' },
		{ path: '.claude/settings.json', mode: '100644', content: '{}\n' },
		{ path: 'docs/ROLES.md', mode: '100644', content: '# roles\n' }
	];
}

export function sampleManifest(entries: ManifestEntry[] = sampleEntries()): TemplateManifest {
	return { schema: 1, version: '2.1.0', files: entries };
}
