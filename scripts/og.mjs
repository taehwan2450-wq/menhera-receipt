// 연락 멘헤라 영수증 v3.1 — OG 썸네일(1200×630) 생성기
// Playwright HTML → PNG. 실행: npm run og  (결과: public/og-image.png)
// GitHub Actions 빌드에는 Playwright가 없으므로 생성된 PNG를 저장소에 커밋한다.
import { existsSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  const fallback = process.env.PLAYWRIGHT_MODULE || '/workspace/.tools/pw/node_modules/playwright/index.mjs';
  ({ chromium } = await import(fallback));
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT = process.env.OG_OUT || path.join(ROOT, 'public', 'og-image.png');

const W = 1200;
const H = 630;

// 핑크 감열지 영수증 아래쪽 톱니 절단선 (고정 px 폴리곤)
const RW = 430;
const RH = 594;
const TEETH = 30;
const DEPTH = 9;
function zigzagClip() {
  let pts = `0px 0px, ${RW}px 0px`;
  for (let i = TEETH; i >= 0; i -= 1) {
    const x = ((i / TEETH) * RW).toFixed(1);
    const y = i % 2 === 0 ? RH : RH - DEPTH;
    pts += `, ${x}px ${y}px`;
  }
  pts += ', 0px 0px';
  return `polygon(${pts})`;
}

// 바코드 (시드 고정 → 매번 같은 막대)
function barcode() {
  let x = 20261222;
  const bars = [];
  for (let i = 0; i < 34; i += 1) {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    const w = 2 + (x % 4);
    const gap = 2 + ((x >>> 3) % 2);
    bars.push(`<i style="width:${w}px;margin-right:${gap}px"></i>`);
  }
  return bars.join('');
}

const html = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600;700&family=Noto+Sans+KR:wght@400;500;700;900&display=swap" rel="stylesheet" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: ${W}px; height: ${H}px; overflow: hidden; }
  body {
    font-family: 'Noto Sans KR', 'Noto Sans CJK KR', 'Apple SD Gothic Neo', sans-serif;
    color: #fff2f6;
    background: #140a10;
  }
  .mono { font-family: 'IBM Plex Mono', ui-monospace, monospace; letter-spacing: 0; }
  .og {
    position: relative;
    width: ${W}px;
    height: ${H}px;
    overflow: hidden;
    background:
      radial-gradient(46% 60% at 88% 6%, rgba(255, 62, 127, 0.42), transparent 70%),
      radial-gradient(52% 64% at 2% 108%, rgba(164, 28, 102, 0.5), transparent 72%),
      radial-gradient(40% 30% at 46% 52%, rgba(255, 110, 160, 0.12), transparent 72%),
      linear-gradient(180deg, #1a0b13 0%, #140a10 48%, #1f0e18 100%);
  }
  .dots {
    position: absolute;
    inset: 0;
    background-image:
      radial-gradient(rgba(255, 186, 210, 0.16) 1.2px, transparent 1.7px),
      repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.03) 0 1px, transparent 1px 3px);
    background-size: 20px 20px, auto;
  }
  .glow-line {
    position: absolute;
    left: 0;
    top: 0;
    width: 8px;
    height: 100%;
    background: repeating-linear-gradient(180deg, #ff3e7f 0 26px, transparent 26px 40px);
    opacity: 0.55;
  }
  /* ── 왼쪽 카피 ── */
  .left {
    position: absolute;
    left: 62px;
    top: 46px;
    width: 640px;
  }
  .status {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 8px 16px;
    border: 2px solid #ff3e7f;
    border-radius: 999px;
    background: #180c12;
    box-shadow: 4px 4px 0 rgba(255, 62, 127, 0.55);
    font-size: 21px;
    font-weight: 600;
    color: #ffe4ef;
    transform: rotate(-1.2deg);
  }
  .status .heart { color: #ff3e7f; font-size: 20px; }
  .status .sep { color: #c08ea4; }
  .kicker {
    margin-top: 30px;
    font-size: 20px;
    font-weight: 600;
    letter-spacing: 0.24em;
    color: #ff6b9d;
  }
  h1 {
    margin-top: 12px;
    font-size: 98px;
    font-weight: 900;
    line-height: 1.04;
    letter-spacing: -0.055em;
    color: #fff2f6;
    text-shadow: 5px 5px 0 rgba(255, 62, 127, 0.32);
    word-break: keep-all;
  }
  h1 .hot {
    color: #ff3e7f;
    text-shadow: 5px 5px 0 #180c12;
  }
  .sub {
    margin-top: 26px;
    font-size: 32px;
    font-weight: 700;
    letter-spacing: -0.02em;
    color: #ffe4ef;
  }
  .sub b { color: #ff6b9d; font-weight: 900; }
  .desc {
    margin-top: 12px;
    font-size: 20px;
    font-weight: 500;
    line-height: 1.5;
    color: #dcadc0;
  }
  .chips {
    margin-top: 22px;
    display: flex;
    gap: 9px;
    font-size: 17px;
    font-weight: 600;
  }
  .chips span {
    padding: 5px 13px;
    border-radius: 999px;
    background: #2b1020;
    border: 1.5px solid #ff6b9d;
    color: #ffa6c4;
  }
  .chips span.hotchip {
    background: #ff3e7f;
    border-color: #180c12;
    color: #180c12;
    font-weight: 700;
  }
  /* ── 오른쪽 핑크 감열지 영수증 ── */
  .stage-r {
    position: absolute;
    right: 54px;
    top: 22px;
    width: ${RW}px;
    height: ${RH}px;
    transform: rotate(-3.5deg);
    filter: drop-shadow(0 26px 34px rgba(0, 0, 0, 0.6));
  }
  .receipt {
    position: relative;
    width: ${RW}px;
    height: ${RH}px;
    padding: 28px 28px 16px;
    color: #180c12;
    background-color: #fff2f6;
    background-image:
      repeating-linear-gradient(90deg, rgba(255, 62, 127, 0.07) 0 11px, transparent 11px 22px),
      repeating-linear-gradient(0deg, rgba(255, 62, 127, 0.05) 0 11px, transparent 11px 22px),
      linear-gradient(180deg, #fff8fb 0%, #fff2f6 46%, #ffe6ef 100%);
    clip-path: ${zigzagClip()};
  }
  .check-band {
    position: absolute;
    left: 0;
    right: 0;
    height: 11px;
    background-image:
      repeating-linear-gradient(90deg, #180c12 0 5.5px, transparent 5.5px 11px),
      repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.05) 0 5.5px, transparent 5.5px 11px);
    background-color: #ff3e7f;
    opacity: 0.92;
  }
  .check-top { top: 0; }
  .check-bottom { bottom: 0; }
  .bow {
    position: absolute;
    top: -30px;
    left: 50%;
    width: 90px;
    transform: translateX(-50%) rotate(-3deg);
    filter: drop-shadow(0 3px 0 rgba(24, 12, 18, 0.25));
  }
  .r-status {
    display: flex;
    justify-content: space-between;
    margin-top: 8px;
    padding: 3px 9px;
    font-size: 12px;
    font-weight: 600;
    background: #180c12;
    color: #ff9dbf;
    border-radius: 4px;
  }
  .r-status b { color: #fff2f6; }
  .r-title {
    margin-top: 9px;
    text-align: center;
    font-size: 27px;
    font-weight: 900;
    letter-spacing: -0.045em;
  }
  .dash {
    height: 0;
    margin: 8px 0;
    border-top: 2.5px dashed #e3a3bc;
  }
  .r-meta {
    display: flex;
    justify-content: space-between;
    font-size: 12.5px;
    font-weight: 600;
    color: #5c3949;
    margin-top: 3px;
  }
  .r-meta .mono { font-size: 12px; letter-spacing: 0; }
  .score-wrap { position: relative; text-align: center; margin-top: 5px; }
  .score-label { font-size: 12px; font-weight: 700; color: #5c3949; letter-spacing: 0.04em; }
  .score {
    margin-top: -2px;
    font-family: 'IBM Plex Mono', monospace;
    font-size: 64px;
    font-weight: 700;
    line-height: 1.02;
    letter-spacing: -0.04em;
    color: #ff3e7f;
    text-shadow: 3px 3px 0 #180c12;
  }
  .score span { font-size: 32px; }
  .grade {
    margin-top: 1px;
    font-size: 17px;
    font-weight: 900;
    letter-spacing: -0.03em;
  }
  .tag {
    margin-top: 1px;
    font-size: 11.5px;
    font-weight: 500;
    color: #5c3949;
  }
  .stamp {
    position: absolute;
    right: 4px;
    top: 2px;
    transform: rotate(9deg);
    padding: 4px 6px;
    border: 3px solid #ff3e7f;
    border-radius: 6px;
    font-size: 10px;
    font-weight: 900;
    line-height: 1.2;
    text-align: center;
    color: #ff3e7f;
    opacity: 0.9;
  }
  .items { display: grid; gap: 3px; }
  .items div {
    display: flex;
    align-items: baseline;
    gap: 7px;
    font-size: 12.5px;
    font-weight: 600;
  }
  .items i {
    flex: 1;
    border-bottom: 2px dotted #e3a3bc;
    transform: translateY(-3px);
  }
  .items b {
    font-family: 'IBM Plex Mono', monospace;
    font-size: 13px;
    color: #c4124f;
  }
  .meme-label {
    display: inline-block;
    padding: 1px 7px;
    background: #180c12;
    color: #ff6b9d;
    font-size: 10.5px;
    font-weight: 700;
    border-radius: 999px;
    box-shadow: 2px 2px 0 #ff3e7f;
  }
  .meme {
    margin-top: 4px;
    font-size: 22px;
    font-weight: 900;
    letter-spacing: -0.04em;
    color: #180c12;
  }
  .pix {
    display: flex;
    justify-content: space-between;
    margin-top: 6px;
    font-size: 10.5px;
    font-weight: 600;
    color: #5c3949;
  }
  .pix .hotpix { color: #ff3e7f; font-weight: 700; }
  .barcode { display: flex; align-items: stretch; height: 22px; margin-top: 5px; }
  .barcode i { display: block; background: #180c12; }
  .r-foot {
    margin-top: 4px;
    text-align: center;
    font-size: 10px;
    font-weight: 500;
    color: #7f5668;
  }
</style>
</head>
<body>
<div class="og">
  <div class="dots"></div>
  <div class="glow-line"></div>
  <div class="left">
    <div class="status mono"><span class="heart">♥</span> 03:17 AM <span class="sep">·</span> 읽씹 경보 ON <span class="sep">·</span> 배터리 4%</div>
    <div class="kicker mono">MENHERA RECEIPT · 2026</div>
    <h1>읽씹 30분째...<br /><span class="hot">나만 이래?</span></h1>
    <p class="sub">연락 멘헤라 영수증 · <b>쌍방 케미 테스트</b></p>
    <p class="desc">카톡 답장 하나에 몇 번 흔들리는지<br />30초 만에 뽑아보는 연애·연락 성향 밈 테스트</p>
    <div class="chips mono"><span>10문항</span><span>30초</span><span>무료</span><span class="hotchip">쌍방 케미 영수증</span></div>
  </div>
  <div class="stage-r">
    <div class="receipt">
      <span class="check-band check-top"></span>
      <span class="check-band check-bottom"></span>
      <svg class="bow" viewBox="0 0 120 98" aria-hidden="true">
        <path d="M56 46C46 60 40 76 35 92l15-6 6 10 9-44Z" fill="#D4175C" stroke="#180C12" stroke-width="4.2" stroke-linejoin="round"/>
        <path d="M64 46c10 14 16 30 21 46l-15-6-6 10-9-44Z" fill="#D4175C" stroke="#180C12" stroke-width="4.2" stroke-linejoin="round"/>
        <path d="M58 40C40 12 8 6 4 26 0 46 30 54 58 44Z" fill="#FF3E7F" stroke="#180C12" stroke-width="4.5" stroke-linejoin="round"/>
        <path d="M62 40C80 12 112 6 116 26c4 20-26 28-54 18Z" fill="#FF3E7F" stroke="#180C12" stroke-width="4.5" stroke-linejoin="round"/>
        <rect x="50" y="30" width="20" height="22" rx="7" fill="#FF6B9D" stroke="#180C12" stroke-width="4"/>
      </svg>
      <div class="r-status mono"><span>♥ <b>03:17 AM</b></span><span>읽씹 경보 ON</span><span>BAT 4%</span></div>
      <div class="r-title">연락 멘헤라 영수증</div>
      <div class="dash"></div>
      <div class="r-meta"><span class="mono">RECEIPT NO. #2026-0317</span><span>발급 2026.12.22</span></div>
      <div class="r-meta"><span>닉네임 · 새벽감성</span><span>10문항 · 30초 컷</span></div>
      <div class="dash"></div>
      <div class="score-wrap">
        <div class="score-label">멘헤라 지수</div>
        <div class="score">81<span>%</span></div>
        <div class="grade">Lv.4 · 새벽 3시 장문 장인</div>
        <div class="tag">“읽씹 30분 = 머릿속 드라마 12부작 완결”</div>
        <div class="stamp">밈 테스트<br />진단 아님</div>
      </div>
      <div class="dash"></div>
      <div class="items">
        <div><span>연락 집착력</span><i></i><b>82%</b></div>
        <div><span>눈치 센서</span><i></i><b>84%</b></div>
        <div><span>소설 집필력</span><i></i><b>77%</b></div>
      </div>
      <div class="dash"></div>
      <div><span class="meme-label mono">MEME ID</span></div>
      <div class="meme">새벽 3시 장문 제조기</div>
      <div class="pix mono"><span>READ 1</span><span class="hotpix">NO REPLY…</span><span>AM 03:17</span><span>BAT 3%</span></div>
      <div class="barcode">${barcode()}</div>
      <div class="r-foot">재미로 보는 연애·연락 성향 밈 테스트 · 의학적 진단 아님</div>
    </div>
  </div>
</div>
</body>
</html>`;

const tmpHtml = path.join(ROOT, '.og-render.tmp.html');
mkdirSync(path.dirname(OUT), { recursive: true });
writeFileSync(tmpHtml, html, 'utf8');

const browser = await chromium.launch({ headless: true });
try {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, locale: 'ko-KR' });
  const page = await ctx.newPage();
  await page.goto(`file://${tmpHtml}`, { waitUntil: 'networkidle' });
  await page.evaluate(async () => {
    await Promise.all([
      document.fonts.load('900 98px "Noto Sans KR"', '읽씹 30분째... 나만 이래?'),
      document.fonts.load('700 32px "Noto Sans KR"', '연락 멘헤라 영수증 · 쌍방 케미 테스트'),
      document.fonts.load('700 78px "IBM Plex Mono"', '81% 03:17 AM'),
    ]);
    await document.fonts.ready;
  });
  await page.waitForTimeout(400);
  await page.screenshot({ path: OUT, clip: { x: 0, y: 0, width: W, height: H } });
  await ctx.close();
} finally {
  await browser.close();
  if (existsSync(tmpHtml)) rmSync(tmpHtml);
}

const buf = readFileSync(OUT);
const w = buf.readUInt32BE(16);
const h = buf.readUInt32BE(20);
console.log(`OG image written: ${OUT} (${w}×${h}, ${(buf.length / 1024).toFixed(1)} KB)`);
if (w !== W || h !== H) {
  console.error(`Unexpected size ${w}×${h} (expected ${W}×${H})`);
  process.exitCode = 1;
}
