#!/usr/bin/env node
// 편지지·봉투 굽기 (C8, docs/d5/README.md): public/letter/*.svg → 같은 이름 .webp (2배, 투명)
// SVG 의 grain 필터는 움직이는 동안 다시 그리면 무거워서 화면은 WebP 를 쓴다 (spec.md 4.2 성능 규칙).
// 사용법: node scripts/bake-letter.mjs   (gen-letter.py 로 SVG 를 다시 만들었으면 꼭 다시 돌린다)
// 필요한 것: Google Chrome, cwebp (brew install webp). 다른 경로면 CHROME=… CWEBP=… 로 지정한다.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const DIR = join(dirname(fileURLToPath(import.meta.url)), "../public/letter");
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const CWEBP = process.env.CWEBP || "/opt/homebrew/bin/cwebp";
const JOBS = [["letter", 360, 540, 80], ["letter-confession", 360, 540, 80], ["envelope-closed", 360, 260, 55], ["envelope-open", 360, 420, 55]];

// 원본이 없으면 빈 그림으로 기존 WebP 를 덮어쓰게 되므로 먼저 확인한다
for (const f of [CHROME, CWEBP, ...JOBS.map(([name]) => join(DIR, `${name}.svg`))]) {
  if (!existsSync(f)) {
    console.error(`파일이 없어요: ${f}`);
    process.exit(1);
  }
}

const tmp = mkdtempSync(join(tmpdir(), "bake-letter-"));
try {
  for (const [name, w, h, q] of JOBS) {
    const html = join(tmp, `${name}.html`);
    const png = join(tmp, `${name}.png`);
    const out = join(DIR, `${name}.webp`);
    writeFileSync(html, `<!doctype html><style>html,body{margin:0;background:transparent}img{display:block}</style><img width="${w}" height="${h}" src="${pathToFileURL(join(DIR, `${name}.svg`)).href}"><script>document.documentElement.dataset.bake = "wait"; onload = () => { document.documentElement.dataset.bake = document.querySelector("img").naturalWidth ? "ok" : "bad"; }</script>`);
    // 창은 넉넉히 잡고(헤드리스 최소 창 크기 때문) 왼쪽 위만 cwebp 로 자른다
    const chrome = (arg) => execFileSync(CHROME, ["--headless=new", `--user-data-dir=${join(tmp, "profile")}`, "--no-first-run", "--disable-extensions", "--hide-scrollbars",
      "--force-device-scale-factor=2", "--window-size=800,700", "--default-background-color=00000000", arg, pathToFileURL(html).href], { stdio: ["ignore", "pipe", "ignore"], timeout: 90_000, encoding: "utf8" });
    if (!chrome("--dump-dom").includes('data-bake="ok"')) throw new Error(`${name}.svg 를 그리지 못했어요`);
    chrome(`--screenshot=${png}`);
    execFileSync(CWEBP, ["-quiet", "-crop", "0", "0", String(w * 2), String(h * 2), "-q", String(q), "-alpha_q", "90", "-m", "6", png, "-o", out]);
    console.log(`${name}.webp  ${(statSync(out).size / 1024).toFixed(1)}KB`);
  }
} finally {
  rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
