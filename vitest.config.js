import { defineConfig } from 'vitest/config';

// Plain Node tests: messages are rendered offline, no Lambda, Sheety, or GroupMe needed.
export default defineConfig({
	test: {
		environment: 'node',
		include: ['test/**/*.test.mjs'],
	},
});
