// D3 다시 그린 원본(docs/d3/re/*.svg)을 public/tree/ 레이어로 굽는다 (C5, spec.md 4.2 "트리 그림 파일").
//
//   node scripts/bake-tree.mjs
//
// - Chromium(Playwright)에서 600×740(viewBox 300×370의 2배), 배경 투명으로 그린 뒤 WebP로 저장한다.
//   눈 입체감 필터(snow-3d)·별 그림자 같은 SVG 필터가 여기서 같이 구워져 화면에서는 필터를 그리지 않는다 (C2).
// - 파일마다 SVG를 따로 그리므로 원본끼리 id(tier-*, star, snow-3d …)가 겹쳐도 상관없다. 인라인으로 넣지 않는다.
// - 그림 속 전구 31개(lv*의 레이어 6·7·8)는 굽지 않는다. 전구는 bulbs.json 24개 위치에 코드가 그린다.
// - 트리 파일의 바닥 눈(1. snow-light·레이어 24)과 별은 트리에서 빼고 따로 굽는다 (lv1에서 눈이 보이지 않게, 별은 맨 위 레이어로).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import sharp from "sharp";

// playwright는 저장소 의존성이 아니다 (perf-measure.mjs와 같은 방식으로 전역 설치본을 찾는다)
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require("playwright")); }
catch { ({ chromium } = require(require.resolve("playwright", { paths: [process.env.NODE_PATH ?? "", "/usr/lib/node_modules", "/usr/local/lib/node_modules"] }))); }

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(root, "docs/d3/re");
const OUT = join(root, "public/tree");
const W = 600;
const H = 740;

const TREE_COLORS = ["green", "beige", "cream", "gray"];
const BULBS = ["_레이어_6", "_레이어_7", "_레이어_8"];

const NOT_TREE = ["_1._snow-light", "_레이어_24", "star"];

/** 굽기 목록: [출력 파일, 원본 파일, 숨길 그룹 id, 원본 SVG에 더할 CSS] */
const JOBS = [
  // 트리 몸통(층 3개 + 줄기). 바닥 눈·별은 뺀다.
  ...TREE_COLORS.map((c) => [`tree-${c}.webp`, `tree-${c}.svg`, NOT_TREE]),
  // 포닉스 이스터에그의 포스텍 레드 트리: 초록 트리의 층만 색상을 돌린다 (줄기는 그대로)
  ["tree-red.webp", "tree-green.svg", NOT_TREE, '[id="tree-green"]{filter:hue-rotate(195deg) saturate(3.4) brightness(1.08)}'],
  // 바닥 눈 (모든 트리 색이 같은 그림). 원본에서 1. snow-light는 줄기 뒤, 레이어 24는 줄기 앞이라 두 장으로 나눈다.
  // 둘 다 층과는 겹치지 않는다 (C5에서 확인).
  ["snow-ground-back.webp", "tree-green.svg", ["trunk", "_레이어_24", "tree-green"]],
  ["snow-ground.webp", "tree-green.svg", ["_1._snow-light", "trunk", "tree-green"]],
  // 쌓인 눈 단계: lv2 조금 · lv3 중간 · lv4 수북
  ["snow-1.webp", "lv2.svg", ["_레이어_10", ...BULBS]],
  ["snow-2.webp", "lv3.svg", ["_레이어_10", "_레이어_11", ...BULBS]],
  ["snow-3.webp", "lv4.svg", ["_레이어_10", "_레이어_11", ...BULBS]],
  // 선물: lv3 1개 · lv4 2개 (레이어 11)
  ["gift-1.webp", "lv3.svg", ["snow-medium", "_레이어_10", ...BULBS]],
  ["gift-2.webp", "lv4.svg", ["snow-heavy", "_레이어_10", ...BULBS]],
  // 맨 위 별. 빛나는 별(D-7 ~)은 밝은 복사본을 겹쳐 opacity로 바꾼다 (C2)
  ["star.webp", "star.svg", []],
  ["star-glow.webp", "star.svg", [], '[id="star"]{filter:brightness(1.25) drop-shadow(0 0 3px rgba(255,226,120,.95)) drop-shadow(0 0 7px rgba(255,214,90,.7))}'],
];

function prepare(svgFile, hide, extraCss = "") {
  let svg = readFileSync(join(SRC, svgFile), "utf8");
  const css = hide.map((id) => `[id="${id}"]{display:none}`).join("") + extraCss;
  if (css) svg = svg.replace(/<defs>/, `<defs><style>${css}</style>`);
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

/** 전구 줄(lv1의 레이어 10)은 단순한 곡선이라 벡터 그대로 둔다 */
function writeGarland() {
  const lv1 = readFileSync(join(SRC, "lv1.svg"), "utf8");
  const body = lv1.match(/<g id="_레이어_10"[^>]*>([\s\S]*?)\n  <\/g>/)[1].trim();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 370">\n  <!-- docs/d3/re/lv1.svg 레이어 10 (전구 줄). scripts/bake-tree.mjs가 만든다 -->\n  ${body}\n</svg>\n`;
  writeFileSync(join(OUT, "garland.svg"), svg);
  console.log("garland.svg", svg.length, "B");
}

mkdirSync(OUT, { recursive: true });
writeGarland();
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
for (const [out, src, hide, css] of JOBS) {
  await page.setContent(
    `<html><body style="margin:0;background:transparent"><img id="i" src="${prepare(src, hide, css)}" width="${W}" height="${H}" style="display:block"></body></html>`,
  );
  await page.waitForFunction(() => document.getElementById("i").complete);
  const png = await page.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: W, height: H } });
  const webp = await sharp(png).webp({ quality: 82, alphaQuality: 90, effort: 6 }).toBuffer();
  writeFileSync(join(OUT, out), webp);
  console.log(out, Math.round(webp.length / 1024), "KB");
}
await browser.close();
