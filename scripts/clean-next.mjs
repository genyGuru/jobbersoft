import { existsSync, rmSync } from "fs";
import { dirname, resolve } from "path";
import { fileURLToPath } from "url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const targets = {
  web: resolve(root, "apps/web/.next"),
  admin: resolve(root, "apps/admin/.next"),
};

const arg = (process.argv[2] ?? "all").toLowerCase();

const dirs =
  arg === "web"
    ? [targets.web]
    : arg === "admin"
      ? [targets.admin]
      : arg === "all"
        ? [targets.web, targets.admin]
        : null;

if (!dirs) {
  console.error(`Usage: node scripts/clean-next.mjs [web|admin|all]`);
  process.exit(1);
}

for (const dir of dirs) {
  if (existsSync(dir)) {
    rmSync(dir, { recursive: true, force: true });
    console.log(`Removed ${dir}`);
  } else {
    console.log(`Already clean: ${dir}`);
  }
}
