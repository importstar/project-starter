import { expect, it } from 'vitest';

// The CLI ships for Bun only. If this fails, the tests are running on another runtime (for
// example `vitest` started through Node) and would prove nothing about the shipped binary.
it('runs the test suite on Bun', () => {
	expect(process.versions.bun).toBeTypeOf('string');
});
