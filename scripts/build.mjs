import { createHash } from "node:crypto";
import { cp, mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const files = [
  "index.html",
  "styles.css",
  "script.js",
  "motion.js",
  "organize.js",
  "ai-ui.js",
  "dashboard.js",
  "README.md",
  "sw.js",
  "favicon.ico",
  "site.webmanifest",
];

function shortHash(content) {
  return createHash("sha256").update(content).digest("hex").slice(0, 8);
}

await rm("dist", { recursive: true, force: true });
await mkdir("dist", { recursive: true });

for (const file of files) {
  await cp(file, `dist/${file}`);
}

/*
 * 为静态 CSS / JS 注入基于内容摘要的 ?v=<hash> 查询串，并配置 HTML 不强缓存，
 * 避免移动端浏览器（Via / Safari / Chrome）在部署后继续命中旧样式或旧脚本。
 */
const hashes = new Map();

for (const leaf of ["styles.css", "organize.js", "dashboard.js", "motion.js"]) {
  const content = await readFile(`dist/${leaf}`, "utf8");
  hashes.set(leaf, shortHash(content));
}

const aiUiRaw = await readFile("dist/ai-ui.js", "utf8");
const aiUiBuilt = aiUiRaw.replace(/(['"])\.\/organize\.js\1/g, `$1./organize.js?v=${hashes.get("organize.js")}$1`);
await writeFile("dist/ai-ui.js", aiUiBuilt, "utf8");
hashes.set("ai-ui.js", shortHash(aiUiBuilt));

const scriptRaw = await readFile("dist/script.js", "utf8");
const scriptBuilt = scriptRaw
  .replace(/(['"])\.\/dashboard\.js\1/g, `$1./dashboard.js?v=${hashes.get("dashboard.js")}$1`)
  .replace(/(['"])\.\/ai-ui\.js\1/g, `$1./ai-ui.js?v=${hashes.get("ai-ui.js")}$1`)
  .replace(/(['"])\.\/motion\.js\1/g, `$1./motion.js?v=${hashes.get("motion.js")}$1`);
await writeFile("dist/script.js", scriptBuilt, "utf8");
hashes.set("script.js", shortHash(scriptBuilt));

const htmlRaw = await readFile("dist/index.html", "utf8");
const htmlBuilt = htmlRaw
  .replace(/href="\.\/styles\.css"/g, `href="./styles.css?v=${hashes.get("styles.css")}"`)
  .replace(/src="\.\/script\.js"/g, `src="./script.js?v=${hashes.get("script.js")}"`);
await writeFile("dist/index.html", htmlBuilt, "utf8");

// Cloudflare Workers Static Assets 静态头配置：确保入口 HTML 每次重新校验
await writeFile(
  "dist/_headers",
  "/\n  Cache-Control: no-cache, must-revalidate\n\n/index.html\n  Cache-Control: no-cache, must-revalidate\n",
  "utf8",
);

/*
 * assets/ 里还留着制作头像用的原始大图（header_*.png、custom/*.jpg，合计约 3MB），
 * 它们不会被页面加载，全量复制进 dist 只会让每次部署白白多传这些文件。
 * 这里改成扫描页面实际引用到的资源，按需复制。
 */
const sources = ["index.html", "styles.css", "script.js", "site.webmanifest"];
const referenced = new Set();

for (const file of sources) {
  const text = await readFile(file, "utf8");
  for (const match of text.matchAll(/["'(]\.?\/?(assets\/[\w./-]+)["')]/g)) {
    referenced.add(match[1]);
  }
}

let copied = 0;
for (const path of [...referenced].sort()) {
  try {
    await stat(path);
  } catch {
    console.warn(`skip missing asset: ${path}`);
    continue;
  }
  const target = join("dist", path);
  await mkdir(dirname(target), { recursive: true });
  await cp(path, target);
  copied += 1;
}

console.log(
  `assets: copied ${copied}/${referenced.size} referenced file(s); versions: styles=${hashes.get("styles.css")} script=${hashes.get("script.js")}`,
);
