export { checkTarget, createProject, describeFsError } from './create.js';
export type { CreateProjectOptions } from './create.js';
export { loadManifest, parseManifest, ManifestError } from './manifest.js';
export type { ManifestEntry, TemplateManifest } from './manifest.js';
export { suggestSlug, validateProjectName, validateTargetPath } from './validate.js';
export type { Validation } from './validate.js';
export type {
	CreateError,
	CreateErrorCode,
	CreateProjectResult,
	GitOutcome,
	NextStep,
	ProgressEvent,
	ScaffoldWarning
} from './types.js';
