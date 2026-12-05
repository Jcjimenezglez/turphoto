#!/usr/bin/env tsx
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const pkg = JSON.parse(readFileSync(join(process.cwd(), "package.json"), "utf8")) as {
  scripts: Record<string, string>;
};

assert.match(
  pkg.scripts.dev ?? "",
  /--webpack/,
  "dev server must use webpack (not Turbopack)"
);
assert.equal(pkg.scripts.deploy, "git push origin main");
assert.match(pkg.scripts.postinstall ?? "", /patch-package/);
assert.equal(existsSync(join(process.cwd(), "patches/@base-ui+react+1.2.0.patch")), true);
assert.equal(existsSync(join(process.cwd(), "proxy.ts")), true);

for (const [name, cmd] of Object.entries(pkg.scripts)) {
  assert.equal(
    /vercel\s+--prod/.test(cmd),
    false,
    `script "${name}" must not call vercel --prod (Git push to main deploys)`
  );
}

console.log("ok: package.json deploy/dev/patch invariants");
