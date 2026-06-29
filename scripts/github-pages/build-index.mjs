import { readFileSync, writeFileSync, existsSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DEPLOY_NAME, OUT_DIR, MAX_DEPLOYS, TARGETS } from "./config.mjs";

const manifestPath = join(OUT_DIR, "manifest.json");
const existing = existsSync(manifestPath)
  ? JSON.parse(readFileSync(manifestPath, "utf8"))
  : [];

// 当該環境(dev1〜dev5)を登録(既存なら上書き)し、番号順に並べる
const slotNo = (name) => Number(name.replace(/\D/g, ""));
const merged = existing.includes(DEPLOY_NAME)
  ? existing
  : [...existing, DEPLOY_NAME];
const ordered = merged.sort((a, b) => slotNo(a) - slotNo(b));
const kept = ordered.slice(0, MAX_DEPLOYS);
const evicted = ordered.slice(MAX_DEPLOYS);

// あふれたデプロイの出力を削除
for (const name of evicted) {
  for (const { key } of TARGETS) {
    rmSync(join(OUT_DIR, `${key}-${name}`), { recursive: true, force: true });
  }
}

writeFileSync(manifestPath, JSON.stringify(kept, null, 2));

// index.htmlを生成
const sections = kept
  .map((name) => {
    const links = TARGETS.map(
      (t) => `<a href="./${t.key}-${name}/">${t.label}</a>`
    ).join("");
    return `<section><h2>${name}</h2>${links}</section>`;
  })
  .join("");

const templatePath = join(
  dirname(fileURLToPath(import.meta.url)),
  "index.template.html"
);
const page = readFileSync(templatePath, "utf8").replace(
  "{{DEPLOYS}}",
  () => sections
);

writeFileSync(join(OUT_DIR, "index.html"), page);
console.log(`index updated: ${kept.join(", ")}`);
