import { defineConfig } from "tsup";

// Production build of the API into ESM bundles: the server (dist/index.js) and the template seed
// (dist/seed.js, run on every deploy; it is idempotent) and the admin role tool (dist/grant-admin.js).
// Workspace packages ship TypeScript sources, so they are bundled in; other dependencies stay external.
export default defineConfig({
  entry: { index: "src/index.ts", seed: "prisma/seed.ts", "grant-admin": "scripts/grant-admin.ts" },
  format: ["esm"],
  platform: "node",
  target: "node20",
  clean: true,
  noExternal: ["@rb/schema", "@rb/templates"],
});
