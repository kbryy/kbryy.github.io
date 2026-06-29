import { execFileSync } from "node:child_process";
import { cpSync, rmSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DEPLOY_NAME, OUT_DIR, TARGETS } from "./github-pages/config.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

mkdirSync(OUT_DIR, { recursive: true });

// 各ターゲットをビルドしてデプロイ名配下へ集約
for (const { key, cmd, dist, env } of TARGETS) {
  console.log(`==> ${key} (${DEPLOY_NAME})`);
  execFileSync(cmd[0], cmd.slice(1), {
    stdio: "inherit",
    env: { ...process.env, ...env },
  });
  const dest = join(OUT_DIR, `${key}-${DEPLOY_NAME}`);
  rmSync(dest, { recursive: true, force: true });
  cpSync(join(root, dist), dest, { recursive: true });
}

// ルートスコープSW・SPAフォールバック・ポータルをルート直下へ配置
cpSync(join(root, "public/mockServiceWorker.js"), join(OUT_DIR, "mockServiceWorker.js"));
cpSync(join(root, "scripts/github-pages/404.html"), join(OUT_DIR, "404.html"));
cpSync(join(root, "scripts/github-pages/index.html"), join(OUT_DIR, "index.html"));

writeFileSync(
  join(OUT_DIR, `${DEPLOY_NAME}.json`),
  JSON.stringify({ description: process.env.DESCRIPTION ?? "" })
);

console.log(`done -> ${OUT_DIR}/ (${DEPLOY_NAME})`);
