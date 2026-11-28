import { defineConfig } from 'vitest/config'

// One test run for the whole repository. Tests sit next to the code they cover
// and need no browser; add a DOM project here when a web test needs one.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['{packages,apps}/*/src/**/*.test.ts'],
  },
})
