#!/usr/bin/env node
// 버튼 반응 시간 측정: 누름 → 첫 반응(누른 버튼·진행 표시·주소가 바뀜) → 완료(다음 화면).
// 데모 모드 서버(`npm run build && npm start`, Supabase 환경변수 없이)가 떠 있어야 한다.
// 사용법: node scripts/tap-latency.mjs [--base http://localhost:3000] [--cpu 4] [--lat 500] [--runs 3] [--only 이름,이름] [--out result.json]
//   --lat: 서버 요청(페이지·RSC·서버 액션·/api)마다 일부러 더하는 지연(ms). 실서버의 왕복·콜드 스타트 흉내
// 헤드리스 Chromium이라 절대값은 실기기와 다르다. 같은 환경에서 전/후 비교용으로만 쓴다.
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require("playwright")); }
catch { ({ chromium } = require(require.resolve("playwright", { paths: [process.env.NODE_PATH ?? "", "/usr/lib/node_modules", "/usr/local/lib/node_modules"] }))); }

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i < 0 ? d : process.argv[i + 1]; };
const BASE = arg("base", "http://localhost:3000");
const CPU = Number(arg("cpu", 4));
const LAT = Number(arg("lat", 500));
const RUNS = Number(arg("runs", 3));
const ONLY = arg("only", "").split(",").filter(Boolean);
const OUT = arg("out", "");

const demoLogin = async (ctx) => ctx.addCookies([{ name: "demo_session", value: encodeURIComponent(JSON.stringify({ tree: { name: "포닉스", color: null, theme: "classic" } })), url: BASE }]);

// start: 시작 주소 · prep: 누르기 전 준비 · tap: 누를 요소 · done: 끝난 조건(브라우저 안에서 평가)
const SCENARIOS = [
  { name: "홈 → 내 트리 만들기(로그인)", start: "/", tap: (p) => p.getByRole("link", { name: /내 트리 만들기/ }), done: "location.pathname==='/login' && !!document.querySelector('form button')" },
  { name: "홈 → 교수님 찾아보기", start: "/", tap: (p) => p.getByRole("link", { name: /교수님께 마음 전하기/ }), done: "location.pathname==='/professors' && !!document.querySelector('main h1')" },
  { name: "트리 → 트리 꾸며주기", start: "/t/demo", tap: (p) => p.getByRole("link", { name: /트리 꾸며주기/ }), done: "location.pathname==='/t/demo/write' && !!document.querySelector('[role=tab]')" },
  { name: "교수님 목록 → 꾸미러 가기", start: "/professors", tap: (p) => p.getByRole("link", { name: /꾸미러 가기/ }).first(), done: "/\\/write$/.test(location.pathname) && !!document.querySelector('[role=tab]')" },
  { name: "편지 쓰기 → 트리로", start: "/t/demo/write", tap: (p) => p.getByRole("link", { name: /트리로/ }), done: "location.pathname==='/t/demo' && !!document.querySelector('main')" },
  { name: "편지 → 트리에 달기", start: "/t/demo/write", prep: async (p) => { await p.getByRole("button", { name: "이 장식으로 편지 쓰기" }).tap(); await p.locator("textarea").fill("메리 크리스마스"); }, tap: (p) => p.getByRole("button", { name: /트리에 달기/ }), done: "location.pathname==='/t/demo' && location.search.includes('added=1')" },
  { name: "로그인(데모) → 트리 만들기 화면", start: "/login?next=/create", tap: (p) => p.getByRole("button", { name: /카카오/ }), done: "location.pathname==='/create'" },
  { name: "내 트리 → 수정하기", start: "/t/demo", login: true, tap: (p) => p.getByRole("link", { name: /내 트리 수정하기/ }), done: "location.pathname==='/me/style' && !!document.querySelector('form')" },
  { name: "수정하기 → 저장", start: "/me/style", login: true, tap: (p) => p.getByRole("button", { name: "저장하기" }), done: "location.pathname==='/t/demo'" },
  { name: "내 트리 → 인스타 스토리에 올리기", start: "/t/demo", login: true, tap: (p) => p.getByRole("button", { name: /스토리에 올리기/ }), done: "!!document.querySelector('[role=dialog] img, a[download]')" },
];

// 누른 요소 안의 변화, <html>의 속성 변화, 진행 표시(role=progressbar/status, aria-busy)가 생기면 "첫 반응"
const ARM = `(() => {
  const el = window.__tapTarget; window.__fb = null; window.__done = null; window.__t0 = performance.now();
  const href = location.href;
  const hit = () => { if (window.__fb == null) window.__fb = performance.now(); };
  const mo = new MutationObserver((muts) => {
    for (const m of muts) {
      const n = m.target.nodeType === 1 ? m.target : m.target.parentElement;
      if (!n) continue;
      if ((el && el.isConnected && (el.contains(n))) || (m.type === 'attributes' && n === document.documentElement)) { hit(); return; }
      for (const a of m.addedNodes) if (a.nodeType === 1 && (a.matches('[role=progressbar],[role=status],[aria-busy=true],[role=dialog]') || a.querySelector('[role=progressbar],[aria-busy=true]'))) { hit(); return; }
    }
  });
  mo.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true });
  const tick = () => { if (location.href !== href) hit(); if (window.__fb == null) requestAnimationFrame(tick); else mo.disconnect(); };
  requestAnimationFrame(tick);
})()`;

const browser = await chromium.launch();
const rows = [];
for (const s of SCENARIOS) {
  if (ONLY.length && !ONLY.some((o) => s.name.includes(o))) continue;
  const fb = [], done = [];
  for (let r = 0; r < RUNS; r++) {
    const ctx = await browser.newContext({ viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
    if (s.login) await demoLogin(ctx);
    const page = await ctx.newPage();
    await page.route("**/*", async (route) => {
      const q = route.request();
      const h = q.headers();
      const server = q.resourceType() === "document" || h["rsc"] || h["next-action"] || new URL(q.url()).pathname.startsWith("/api/");
      if (server && LAT > 0) await new Promise((res) => setTimeout(res, LAT));
      await route.continue();
    });
    await page.goto(BASE + s.start, { waitUntil: "networkidle" });
    if (s.prep) await s.prep(page);
    await page.waitForTimeout(1500); // 미리 불러오기(prefetch)가 끝날 시간 — 사람도 읽고 누른다
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU });
    const target = s.tap(page);
    await target.evaluate((el) => { window.__tapTarget = el; });
    await page.evaluate(ARM);
    await target.tap({ noWaitAfter: true });
    try {
      await page.waitForFunction(`(${s.done}) && (window.__done ??= performance.now())`, null, { polling: "raf", timeout: 30000 });
      await page.waitForFunction("window.__fb != null", null, { timeout: 30000 }).catch(() => {});
      const t = await page.evaluate(() => ({ fb: window.__fb - window.__t0, done: window.__done - window.__t0 }));
      fb.push(t.fb); done.push(t.done);
    } catch (e) {
      console.error(`  ${s.name}: 실패 — ${e.message.split("\n")[0]}`);
    }
    await ctx.close();
  }
  const med = (a) => (a.length ? Math.round([...a].sort((x, y) => x - y)[Math.floor(a.length / 2)]) : NaN);
  const row = { name: s.name, feedback: med(fb), done: med(done), runs: fb.length };
  rows.push(row);
  console.log(`${row.name.padEnd(28)}  첫 반응 ${String(row.feedback).padStart(5)}ms   완료 ${String(row.done).padStart(5)}ms   (${row.runs}회 중간값)`);
}
await browser.close();
if (OUT) writeFileSync(OUT, JSON.stringify({ cpu: CPU, lat: LAT, rows }, null, 2));
