export const NAME_PLACEHOLDER = '[Project Name]';
export const VERSION_PLACEHOLDER = 'v[X.Y.Z]';
export const DATE_PLACEHOLDER = '[YYYY-MM-DD]';

const FIRST_HEADING = /^# [^\r\n]*/m;
const TEMPLATE_ROW = /^\| \*\*Template\*\* \|[^\r\n]*/m;

const HEADING_PROBLEM = `README.md: the first heading does not contain "${NAME_PLACEHOLDER}"`;
const ROW_PROBLEM = `README.md: no Template row containing "${VERSION_PLACEHOLDER}" and "${DATE_PLACEHOLDER}" (expected "| **Template** | project-starter \`${VERSION_PLACEHOLDER}\` · สร้างเมื่อ ${DATE_PLACEHOLDER} |")`;

/** Empty when README.md still has both placeholders the CLI fills in. */
export function findMissingPlaceholders(readme: string): string[] {
	const problems: string[] = [];
	const heading = FIRST_HEADING.exec(readme)?.[0];
	if (heading === undefined || !heading.includes(NAME_PLACEHOLDER)) problems.push(HEADING_PROBLEM);
	const row = TEMPLATE_ROW.exec(readme)?.[0];
	if (row === undefined || !row.includes(VERSION_PLACEHOLDER) || !row.includes(DATE_PLACEHOLDER)) {
		problems.push(ROW_PROBLEM);
	}
	return problems;
}

export interface ReadmeValues {
	name: string;
	version: string;
	date: string;
}

/**
 * Fills the two placeholders and nothing else. Function replacers keep `$&` and friends in
 * user input literal.
 */
export function fillReadme(readme: string, values: ReadmeValues): string {
	const problems = findMissingPlaceholders(readme);
	if (problems.length > 0) throw new Error(problems.join('; '));
	return readme
		.replace(FIRST_HEADING, (heading) => heading.replace(NAME_PLACEHOLDER, () => values.name))
		.replace(TEMPLATE_ROW, (row) =>
			row
				.replace(VERSION_PLACEHOLDER, () => `v${values.version}`)
				.replace(DATE_PLACEHOLDER, () => values.date)
		);
}

/** Local calendar date as YYYY-MM-DD. */
export function formatLocalDate(date: Date): string {
	const year = String(date.getFullYear()).padStart(4, '0');
	const month = String(date.getMonth() + 1).padStart(2, '0');
	const day = String(date.getDate()).padStart(2, '0');
	return `${year}-${month}-${day}`;
}
