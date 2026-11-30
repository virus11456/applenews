// 檢查英文版是否有漏翻：列出 lib/products.ts、lib/events.ts 與各頁面裡還沒有英文翻譯的中文字串。
// 用法：node scripts/check-en.mjs        （有缺漏時 exit code 1）
//       node scripts/check-en.mjs --json （輸出缺漏清單 JSON，方便補進 lib/i18n/en.json）
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const CJK = /[　-鿿＀-￯]/;
const read = (f) => readFileSync(f, "utf8");
const strings = (src) => [...src.matchAll(/"((?:[^"\\\n]|\\.)*)"/g)].flatMap((m) => { try { return [JSON.parse(`"${m[1]}"`)]; } catch { return []; } });

// 已有的翻譯
const dataEn = JSON.parse(read("lib/i18n/en.json"));
const uiKeys = new Set(strings(read("lib/i18n/ui.ts")).filter((s) => CJK.test(s)));
const have = (s) => s in dataEn || uiKeys.has(s);

// 1. 資料：products.ts、events.ts 裡所有含中文的字串（略過整行註解）
const stripComments = (src) => src.replace(/^\s*\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");
const data = new Set(["lib/products.ts", "lib/events.ts"].flatMap((f) => strings(stripComments(read(f))).filter((s) => CJK.test(s))));

// 2. 介面：components、lib 裡 t("…")、tr(locale, "…") 用到的中文
const files = (dir) => readdirSync(dir).flatMap((n) => { const p = join(dir, n); return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(n) ? [p] : []; });
const ui = new Set();
for (const f of [...files("components"), ...files("lib")]) {
  if (f.endsWith("ui.ts")) continue;
  const src = read(f);
  for (const m of src.matchAll(/(?:\bt\(|\btr\(\s*(?:locale|l)\s*,)([^)]*)\)/g)) for (const s of strings(m[1])) if (CJK.test(s)) ui.add(s);
}

const missingData = [...data].filter((s) => !have(s));
const missingUi = [...ui].filter((s) => !have(s) && !data.has(s));
const unused = Object.keys(dataEn).filter((k) => !data.has(k));

if (process.argv.includes("--json")) {
  console.log(JSON.stringify(Object.fromEntries([...missingData, ...missingUi].map((s) => [s, ""])), null, 1));
} else {
  console.log(`資料字串 ${data.size} 個，缺英文 ${missingData.length} 個；介面字串缺 ${missingUi.length} 個；en.json 裡已不再使用的舊翻譯 ${unused.length} 個`);
  for (const s of missingData) console.log("  [資料] " + s);
  for (const s of missingUi) console.log("  [介面] " + s);
}
process.exit(missingData.length + missingUi.length > 0 ? 1 : 0);
