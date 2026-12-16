/** Variables git sets for hooks or that redirect it to another repository. */
const REDIRECTING_VARIABLES = [
	'GIT_DIR',
	'GIT_WORK_TREE',
	'GIT_INDEX_FILE',
	'GIT_COMMON_DIR',
	'GIT_OBJECT_DIRECTORY',
	'GIT_ALTERNATE_OBJECT_DIRECTORIES',
	'GIT_NAMESPACE',
	'GIT_PREFIX'
];

/** A copy of `env` that cannot make git act on a repository other than the one in `cwd`. */
export function sanitizedGitEnv(env: NodeJS.ProcessEnv): NodeJS.ProcessEnv {
	const clean = { ...env };
	for (const name of REDIRECTING_VARIABLES) delete clean[name];
	return clean;
}
