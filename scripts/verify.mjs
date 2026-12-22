// 연락 멘헤라 영수증 v3 — Playwright 실제 클릭 검증 + 시각 캡처
// 실행: npm run build && npm run verify
// (Playwright 브라우저: PLAYWRIGHT_BROWSERS_PATH, 로컬 공용 모듈 /workspace/.tools/pw 자동 사용)
import http from 'node:http';
import { existsSync, mkdirSync, readFileSync, rmSync, copyFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  computeResult,
  gradeFromScore,
  GRADES,
  QUESTIONS,
  MODES,
  DUO_CHEMISTRY,
  computeDuo,
  parseShareParams,
  buildShareUrl,
  buildStoryCopy,
  questionFor,
  normalizeMode,
  modeInfo,
  KMONG_URL,
  KMONG_BANNER,
  COUPANG_ITEMS,
  COUPANG_DISCLOSURE,
  coupangItemFor,
} from '../src/data.js';

// Playwright: 일반 환경에서는 로컬 node_modules, 이 작업 환경에서는 공용 모듈을 사용
let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  const fallback = process.env.PLAYWRIGHT_MODULE || '/workspace/.tools/pw/node_modules/playwright/index.mjs';
  ({ chromium } = await import(fallback));
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const WORKSPACE = path.resolve(ROOT, '../..');
const MODE_KEYS_FOR_TEST = MODES.map((m) => m.key);
const DOWNLOADS = process.env.MENHERA_OUT || path.join(WORKSPACE, 'downloads');
const QA = process.env.MENHERA_QA || path.join(ROOT, 'qa');
const PORT = 4173;
const BASE = `http://127.0.0.1:${PORT}`;

mkdirSync(DOWNLOADS, { recursive: true });
mkdirSync(QA, { recursive: true });

const failures = [];
const passes = [];
function check(name, cond, detail = '') {
  if (cond) {
    passes.push(name);
    console.log(`PASS  ${name}`);
  } else {
    failures.push(`${name}${detail ? ` — ${detail}` : ''}`);
    console.log(`FAIL  ${name}${detail ? ` — ${detail}` : ''}`);
  }
}

async function waitServer(url, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      /* retry */
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('preview server timeout');
}

function pngSize(file) {
  const buf = readFileSync(file);
  const sig = buf.subarray(0, 8).toString('hex');
  const w = buf.readUInt32BE(16);
  const h = buf.readUInt32BE(20);
  return { sig, w, h, bytes: buf.length };
}

function attachErrorLog(page, bucket) {
  page.on('console', (msg) => {
    if (msg.type() === 'error') bucket.push(`console: ${msg.text()}`);
  });
  page.on('pageerror', (err) => bucket.push(`pageerror: ${err.message}`));
  page.on('requestfailed', (req) => {
    const f = req.failure();
    // 페이지 이동으로 취소된 요청(폰트 등)은 오류로 계산하지 않음
    if (f && f.errorText === 'net::ERR_ABORTED') return;
    bucket.push(`requestfailed: ${req.url()} (${f ? f.errorText : 'unknown'})`);
  });
}

// Web Audio · vibrate 호출 계측 (실제 합성/진동이 일어나는지 확인)
async function instrument(ctx) {
  await ctx.addInitScript(() => {
    window.__vibrations = [];
    try {
      navigator.vibrate = (p) => {
        window.__vibrations.push(p);
        return true;
      };
    } catch {
      /* ignore */
    }
    window.__audio = { created: 0, oscillators: 0 };
    try {
      const Orig = window.AudioContext || window.webkitAudioContext;
      if (Orig) {
        const Wrapped = function (...args) {
          const c = new Orig(...args);
          window.__audio.created += 1;
          const origCreate = c.createOscillator.bind(c);
          c.createOscillator = () => {
            window.__audio.oscillators += 1;
            return origCreate();
          };
          return c;
        };
        Wrapped.prototype = Orig.prototype;
        window.AudioContext = Wrapped;
        window.webkitAudioContext = Wrapped;
      }
    } catch {
      /* ignore */
    }
  });
}

// 모바일에서 잘림·가로 오버플로·클릭 요소 겹침을 수치로 점검
async function layoutReport(page) {
  return page.evaluate(() => {
    const vw = window.innerWidth;
    const stage = document.querySelector('.stage');
    const clipped = [];
    const all = stage ? [...stage.querySelectorAll('*')] : [];
    for (const el of all) {
      const cs = getComputedStyle(el);
      if (cs.position === 'fixed' || cs.position === 'absolute') continue;
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) continue;
      if (r.right > vw + 1 || r.left < -1) {
        clipped.push(`${el.tagName}.${String(el.className).slice(0, 30)}`);
      }
    }
    const clickables = stage
      ? [...stage.querySelectorAll('button, input, a')].filter((el) => {
          const cs = getComputedStyle(el);
          if (cs.display === 'none' || cs.visibility === 'hidden') return false;
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0;
        })
      : [];
    const rects = clickables.map((el) => ({ el, r: el.getBoundingClientRect() }));
    const overlaps = [];
    for (let i = 0; i < rects.length; i += 1) {
      for (let j = i + 1; j < rects.length; j += 1) {
        const a = rects[i].r;
        const b = rects[j].r;
        const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (ox > 2 && oy > 2) {
          overlaps.push(
            `${rects[i].el.id || rects[i].el.className} × ${rects[j].el.id || rects[j].el.className}`
          );
        }
      }
    }
    const last = stage ? [...stage.children].at(-1) : null;
    return {
      scrollW: document.documentElement.scrollWidth,
      innerW: vw,
      scrollH: document.documentElement.scrollHeight,
      innerH: window.innerHeight,
      lastBottom: last ? Math.round(last.getBoundingClientRect().bottom) : 0,
      clipped: [...new Set(clipped)].slice(0, 6),
      clippedCount: clipped.length,
      overlaps: overlaps.slice(0, 6),
      overlapCount: overlaps.length,
    };
  });
}

// dist 정적 서버 (외부 의존 없이 검증)
const DIST = path.join(ROOT, 'dist');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};
const preview = http.createServer((req, res) => {
  try {
    const u = new URL(req.url, BASE);
    let rel = decodeURIComponent(u.pathname);
    if (rel === '/' || rel === '') rel = '/index.html';
    const file = path.normalize(path.join(DIST, rel));
    if (!file.startsWith(DIST) || !existsSync(file)) {
      res.writeHead(404, { 'content-type': 'text/plain' });
      res.end('not found');
      return;
    }
    const body = readFileSync(file);
    res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(body);
  } catch (e) {
    res.writeHead(500, { 'content-type': 'text/plain' });
    res.end(String(e));
  }
});
await new Promise((resolve) => preview.listen(PORT, '127.0.0.1', resolve));

let browser;
const allErrors = [];

try {
  await waitServer(BASE);
  console.log('preview ready:', BASE);

  // ═══════════════════════════════════════════════════════════
  // 0) 데이터 단위 검증 (v1 + v3)
  // ═══════════════════════════════════════════════════════════
  check('데이터: 10문항 × 4지선다', QUESTIONS.length === 10 && QUESTIONS.every((q) => q.options.length === 4));
  check('데이터: 선택지 가중치 0~10 · 지표 5개 · 발작문구', QUESTIONS.every((q) => q.options.every((o) => o.w >= 0 && o.w <= 10 && Array.isArray(o.m) && o.m.length === 5 && o.panic.length > 0)));
  check('데이터: 5단계 등급 경계 0~100 연속', GRADES.length === 5 && GRADES[0].range[0] === 0 && GRADES[4].range[1] === 100 && GRADES.every((g, i) => (i === 0 ? g.range[0] === 0 : g.range[0] === GRADES[i - 1].range[1] + 1)));

  check('v3 데이터: 모드 3종(썸/연애/짝사랑) · 기본 연애', MODES.length === 3 && MODES.map((m) => m.key).join(',') === 'some,dating,crush' && normalizeMode(undefined) === 'dating' && normalizeMode('썸') === 'some' && normalizeMode('crush') === 'crush');
  const qVariantsOk = QUESTIONS.every((q) => {
    const d = questionFor(q, 'dating');
    const s = questionFor(q, 'some');
    const c = questionFor(q, 'crush');
    return s.title !== d.title && c.title !== d.title && s.tag !== d.tag && c.tag !== d.tag && s.title !== c.title;
  });
  check('v3 데이터: 10문항 모두 썸/짝사랑 모드 문구·태그 변주', qVariantsOk);
  const gradeModesOk = GRADES.every((g) => {
    const t = MODE_KEYS_FOR_TEST.map((k) => g.modes?.[k]?.tagline);
    const rx = MODE_KEYS_FOR_TEST.map((k) => g.modes?.[k]?.prescription);
    return t.every(Boolean) && new Set(t).size === 3 && rx.every((r) => Array.isArray(r) && r.length === 3) && new Set(rx.map((r) => r.join('|'))).size === 3;
  });
  check('v3 데이터: 5등급 모두 모드별 부제·처방 3줄 서로 다름', gradeModesOk);
  const memeOk = GRADES.every((g) => g.meme && g.roast && Array.isArray(g.traits) && g.traits.length === 3 && g.traits.every((x) => x.length > 5));
  check('v3 데이터: 5등급 모두 밈 별명·한 줄 팩폭·카톡 특징 3줄', memeOk);

  // v3.1 데이터: 수익화 2트랙 (크몽 외주 배너 + 쿠팡 파트너스 준비형 슬롯)
  check(
    'v3.1 데이터: 크몽 #962461 링크·배너 문구',
    KMONG_URL === 'https://kmong.com/gig/962461' &&
      KMONG_BANNER.title === '이런 바이럴 웹·가게 홈페이지 만들어 드려요' &&
      KMONG_BANNER.desc === 'T.P STUDIO · 모바일 반응형 15만 원부터'
  );
  check(
    'v3.1 데이터: COUPANG_ITEMS 5등급 슬롯 · url 전부 빈 값(가짜 링크 0)',
    COUPANG_ITEMS.length === 5 &&
      COUPANG_ITEMS.every((it, i) => it.gradeIdx === i && it.gradeLevel === GRADES[i].level && it.gradeName === GRADES[i].name && it.slot === '새벽 3시 멘탈 진정템' && it.url === '') &&
      COUPANG_ITEMS.every((it) => it.name.length > 1 && it.reason.length > 3),
    JSON.stringify(COUPANG_ITEMS.map((it) => it.url))
  );
  check(
    'v3.1 데이터: COUPANG_DISCLOSURE 대가성 문구',
    COUPANG_DISCLOSURE === '이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.'
  );
  check(
    'v3.1 쿠팡 슬롯 로직: 빈 url→미노출(null), http(s) url 채우면 노출, javascript: 차단',
    [0, 1, 2, 3, 4].every((i) => coupangItemFor(i) === null) &&
      coupangItemFor(3, [{ gradeIdx: 3, url: 'https://link.coupang.com/a/test' }])?.url === 'https://link.coupang.com/a/test' &&
      coupangItemFor(3, [{ gradeIdx: 3, url: '   ' }]) === null &&
      coupangItemFor(3, [{ gradeIdx: 3, url: 'javascript:alert(1)' }]) === null
  );

  // v3.1 OG 썸네일 + 메타 태그 (절대 URL)
  const publicOg = path.join(ROOT, 'public', 'og-image.png');
  const distOg = path.join(DIST, 'og-image.png');
  const publicOgSize = existsSync(publicOg) ? pngSize(publicOg) : null;
  check(
    'v3.1 OG: public/og-image.png 1200×630 PNG',
    !!publicOgSize && publicOgSize.sig.startsWith('89504e47') && publicOgSize.w === 1200 && publicOgSize.h === 630 && publicOgSize.bytes > 30000,
    JSON.stringify(publicOgSize)
  );
  check('v3.1 OG: dist/og-image.png 빌드 산출물 포함', existsSync(distOg) && readFileSync(distOg).equals(readFileSync(publicOg)));
  if (existsSync(distOg)) copyFileSync(distOg, path.join(DOWNLOADS, 'menhera-v31-og.png'));
  const htmlMeta = (html, key) => {
    const re = new RegExp(`<meta[^>]*(?:property|name)=["']${key}["'][^>]*content=["']([^"']*)["']`, 'i');
    const m = html.match(re);
    return m ? m[1] : '';
  };
  const distHtml = readFileSync(path.join(DIST, 'index.html'), 'utf8');
  const ogImageAbs = 'https://taehwan2450-wq.github.io/menhera-receipt/og-image.png';
  const ogUrlAbs = 'https://taehwan2450-wq.github.io/menhera-receipt/';
  check(
    'v3.1 메타: og:type/og:title/og:description',
    htmlMeta(distHtml, 'og:type') === 'website' && htmlMeta(distHtml, 'og:title').includes('연락 멘헤라 영수증') && htmlMeta(distHtml, 'og:title').includes('읽씹 30분째') && htmlMeta(distHtml, 'og:description').length > 20,
    JSON.stringify({ type: htmlMeta(distHtml, 'og:type'), title: htmlMeta(distHtml, 'og:title') })
  );
  check('v3.1 메타: og:image 절대 URL', htmlMeta(distHtml, 'og:image') === ogImageAbs, htmlMeta(distHtml, 'og:image'));
  check('v3.1 메타: og:url 절대 URL', htmlMeta(distHtml, 'og:url') === ogUrlAbs, htmlMeta(distHtml, 'og:url'));
  check(
    'v3.1 메타: twitter:card summary_large_image + twitter:image 절대 URL',
    htmlMeta(distHtml, 'twitter:card') === 'summary_large_image' && htmlMeta(distHtml, 'twitter:image') === ogImageAbs,
    JSON.stringify({ card: htmlMeta(distHtml, 'twitter:card'), img: htmlMeta(distHtml, 'twitter:image') })
  );

  const gradeProbes = [
    { picks: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], level: 0 },
    { picks: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1], level: 1 },
    { picks: [2, 1, 2, 1, 2, 1, 2, 1, 2, 1], level: 2 },
    { picks: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2], level: 3 },
    { picks: [3, 3, 3, 3, 3, 3, 3, 3, 3, 3], level: 4 },
  ];
  const probeResults = gradeProbes.map((p) => {
    const r = computeResult(p.picks);
    return { score: r.score, level: r.gradeIdx, ok: r.gradeIdx === p.level && gradeFromScore(r.score).idx === p.level };
  });
  console.log('GRADE probes:', JSON.stringify(probeResults));
  check('채점: 5개 등급 모두 도달 가능', probeResults.every((r) => r.ok), JSON.stringify(probeResults));
  check('채점: 0%·100% 경계', computeResult([0, 0, 0, 0, 0, 0, 0, 0, 0, 0]).score === 0 && computeResult([3, 3, 3, 3, 3, 3, 3, 3, 3, 3]).score === 100);

  const modeResults = MODE_KEYS_FOR_TEST.map((k) => computeResult([2, 2, 2, 2, 2, 2, 2, 2, 2, 2], k));
  check(
    'v3 채점: 같은 답이라도 모드별 부제·처방 달라짐',
    new Set(modeResults.map((r) => r.tagline)).size === 3 && new Set(modeResults.map((r) => r.prescription.join('|'))).size === 3 && modeResults.every((r, i) => r.mode === MODE_KEYS_FOR_TEST[i])
  );

  // 쌍방 케미 등급 7종 도달 + 모드 조합
  const duoProbes = [
    { a: 95, b: 100, id: 'double_rocket' },
    { a: 65, b: 65, id: 'midnight_watch' },
    { a: 10, b: 15, id: 'deadpan_soulmates' },
    { a: 20, b: 60, id: 'temp_gap' },
    { a: 45, b: 65, id: 'gear_mismatch' },
    { a: 40, b: 45, id: 'calm_submarine' },
    { a: 50, b: 55, id: 'balanced_flutter' },
  ].map((p) => {
    const d = computeDuo(
      { nick: 'A', score: p.a, metrics: [50, 50, 50, 50, 50], mode: 'dating' },
      { nick: 'B', score: p.b, metrics: [40, 40, 40, 40, 40], mode: 'some' }
    );
    return { id: d.chemistry.id, expected: p.id, ok: d.chemistry.id === p.id && d.diff === Math.abs(p.a - p.b) && d.metrics.length === 5 };
  });
  check('v3 쌍방 케미: 7종 등급 모두 도달 + 점수차/지표', DUO_CHEMISTRY.length >= 6 && duoProbes.every((p) => p.ok), JSON.stringify(duoProbes));
  check('v3 쌍방 케미: 모드 조합 반영', computeDuo({ score: 60, mode: 'some' }, { score: 60, mode: 'dating' }).modeCombo.label === '썸 × 연애');

  // 공유 URL 하위 호환
  const legacy1 = parseShareParams('?s=81&m=70-60-80-40-50');
  const legacy2 = parseShareParams('?from=%ED%83%9C%ED%99%98&s=81&m=70,60,80,40,50');
  const legacyCompact = parseShareParams('?n=%ED%83%9C%ED%99%98&s=81&r=some&m=8,7,9,4,3');
  check('v3 공유 URL: 기존 단순 파라미터 하위 호환(기본 연애)', legacy1 && legacy1.score === 81 && legacy1.mode === 'dating' && legacy1.metrics.join(',') === '70,60,80,40,50', JSON.stringify(legacy1 && legacy1.mode));
  check('v3 공유 URL: ?from= 별칭 + 쉼표 지표', legacy2 && legacy2.nick === '태환' && legacy2.metrics.join(',') === '70,60,80,40,50');
  check('v3 공유 URL: r=모드 + 0~10 compact 지표(×10)', legacyCompact && legacyCompact.mode === 'some' && legacyCompact.metrics.join(',') === '80,70,90,40,30' && legacyCompact.modeBadge === 'MODE: 썸', JSON.stringify(legacyCompact && legacyCompact.metrics));
  const built = buildShareUrl('https://example.com/app/', { nick: '태환', score: 78, gradeIdx: 3, metrics: [82, 84, 77, 32, 36], top: { qIndex: 0, oIndex: 3 }, date: { compact: '202612221707' }, mode: 'crush' });
  const parsedBuilt = parseShareParams(new URL(built).search);
  check('v3 공유 URL: 빌드→파싱 왕복(r=crush)', parsedBuilt.mode === 'crush' && parsedBuilt.score === 78 && parsedBuilt.metrics.join('-') === '82-84-77-32-36');
  const copyText = buildStoryCopy({ nick: '태환', score: 78, grade: GRADES[3], mode: 'some', url: 'https://x.test/' });
  check('v3 스토리 멘트 생성: 모드·닉네임·점수·밈·해시태그', copyText.includes('썸편') && copyText.includes('태환 → 78%') && copyText.includes(GRADES[3].meme) && copyText.includes('#썸타는중') && copyText.includes('https://x.test/'));

  browser = await chromium.launch({ headless: true });

  // ═══════════════════════════════════════════════════════════
  // 1) 모바일 390×844 — 홈(모드 3버튼) → 썸 모드 퀴즈 → 결과
  // ═══════════════════════════════════════════════════════════
  const mobileCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    locale: 'ko-KR',
    acceptDownloads: true,
  });
  await instrument(mobileCtx);
  await mobileCtx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE });
  const page = await mobileCtx.newPage();
  const mobileErrors = [];
  attachErrorLog(page, mobileErrors);
  allErrors.push({ scope: 'mobile', errors: mobileErrors });

  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);

  const homeMetrics = await page.evaluate(() => {
    const cta = document.getElementById('start-btn').getBoundingClientRect();
    return {
      scrollH: document.documentElement.scrollHeight,
      innerH: window.innerHeight,
      scrollW: document.documentElement.scrollWidth,
      innerW: window.innerWidth,
      ctaH: cta.height,
      ctaBottom: cta.bottom,
      h1: document.querySelector('h1').innerText.replace(/\s+/g, ' ').trim(),
      disclaimer: document.querySelector('.topline').textContent,
      fonts: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family).filter((v, i, a) => a.indexOf(v) === i),
      bodyBg: getComputedStyle(document.body).backgroundColor,
      modeBtns: [...document.querySelectorAll('.mode-btn')].map((b) => ({
        key: b.dataset.mode,
        text: b.innerText.replace(/\s+/g, ' ').trim(),
        pressed: b.getAttribute('aria-pressed'),
        h: Math.round(b.getBoundingClientRect().height),
      })),
      activeMode: document.querySelector('.mode-btn.is-active')?.dataset.mode || '',
      muteText: document.getElementById('mute-toggle')?.textContent || '',
    };
  });
  console.log('HOME mobile metrics:', JSON.stringify(homeMetrics));
  check('모바일 홈: 390×844 스크롤 없음', homeMetrics.scrollH <= homeMetrics.innerH + 1, `scrollH=${homeMetrics.scrollH}, innerH=${homeMetrics.innerH}`);
  check('모바일 홈: 가로 오버플로 0', homeMetrics.scrollW <= homeMetrics.innerW + 1, `scrollW=${homeMetrics.scrollW}`);
  check('모바일 홈: 시작 버튼 44px 이상', homeMetrics.ctaH >= 44, `ctaH=${homeMetrics.ctaH}`);
  check('모바일 홈: 타이틀 "연락 멘헤라 영수증"', homeMetrics.h1 === '연락 멘헤라 영수증', homeMetrics.h1);
  check('모바일 홈: 밈 테스트 고지 노출', homeMetrics.disclaimer.includes('재미로 보는 연애·연락 성향 밈 테스트') && homeMetrics.disclaimer.includes('의학적 진단 아님'), homeMetrics.disclaimer);
  check('모바일 홈: Noto Sans KR 로드됨', homeMetrics.fonts.some((f) => f.includes('Noto Sans KR')), JSON.stringify(homeMetrics.fonts));
  check('v3 홈: 모드 버튼 3개(썸/연애/짝사랑) · 기본 연애 중', homeMetrics.modeBtns.length === 3 && homeMetrics.modeBtns.every((b) => b.h >= 40) && homeMetrics.activeMode === 'dating' && homeMetrics.modeBtns[0].text.includes('썸 타는 중') && homeMetrics.modeBtns[1].text.includes('연애 중') && homeMetrics.modeBtns[2].text.includes('짝사랑 중'), JSON.stringify(homeMetrics.modeBtns));
  check('v3 홈: 음소거 토글 버튼 🔊', homeMetrics.muteText === '🔊', homeMetrics.muteText);

  const homeLayout = await layoutReport(page);
  console.log('HOME layout:', JSON.stringify(homeLayout));
  check('v3 홈: 잘림·겹침 0건', homeLayout.clippedCount === 0 && homeLayout.overlapCount === 0 && homeLayout.scrollW <= homeLayout.innerW + 1, JSON.stringify(homeLayout));

  await page.screenshot({ path: path.join(DOWNLOADS, 'menhera-v3-home.png') });
  await page.screenshot({ path: path.join(DOWNLOADS, 'menhera-home-mobile.png') });

  // 음소거 토글
  await page.click('#mute-toggle');
  await page.waitForTimeout(120);
  const muted1 = await page.evaluate(() => ({ text: document.getElementById('mute-toggle').textContent, pressed: document.getElementById('mute-toggle').getAttribute('aria-pressed'), ls: localStorage.getItem('menhera_muted'), toast: document.querySelector('.toast')?.textContent || '' }));
  await page.click('#mute-toggle');
  await page.waitForTimeout(120);
  const muted2 = await page.evaluate(() => ({ text: document.getElementById('mute-toggle').textContent, pressed: document.getElementById('mute-toggle').getAttribute('aria-pressed'), ls: localStorage.getItem('menhera_muted') }));
  check('v3 사운드: 음소거 토글 🔊→🔇→🔊 + localStorage', muted1.text === '🔇' && muted1.pressed === 'true' && muted1.ls === '1' && muted1.toast.includes('소리 꺼짐') && muted2.text === '🔊' && muted2.pressed === 'false' && muted2.ls === '0', JSON.stringify({ muted1, muted2 }));

  // 모드 선택 (썸) → 퀴즈
  await page.click('.mode-btn[data-mode="some"]');
  const modeSwitched = await page.evaluate(() => ({
    active: document.querySelector('.mode-btn.is-active')?.dataset.mode,
    pressed: document.querySelector('.mode-btn[data-mode="some"]').getAttribute('aria-pressed'),
    hint: document.getElementById('mode-hint').textContent,
  }));
  check('v3 홈: 모드 클릭 → 활성 상태·힌트 변경', modeSwitched.active === 'some' && modeSwitched.pressed === 'true' && modeSwitched.hint.includes('밀당'), JSON.stringify(modeSwitched));

  await page.fill('#nick-input', '태환');
  check('닉네임 카운터 2/12', (await page.textContent('#nick-count')).trim() === '2/12');
  await page.click('#start-btn');
  await page.waitForSelector('.q-card[data-q="0"]');
  await page.waitForTimeout(300);

  const quiz1 = await page.evaluate(() => {
    const card = document.querySelector('.q-card');
    return {
      scrollH: document.documentElement.scrollHeight,
      innerH: window.innerHeight,
      scrollW: document.documentElement.scrollWidth,
      innerW: window.innerWidth,
      title: document.querySelector('.q-title').textContent,
      tag: document.querySelector('.q-tag').textContent,
      modeBadge: document.getElementById('quiz-mode-badge')?.textContent || '',
      modeChips: [...document.querySelectorAll('.quiz-mode-chip')].map((c) => ({ key: c.dataset.mode, active: c.classList.contains('is-active'), text: c.innerText.trim() })),
      opts: document.querySelectorAll('.opt').length,
      backDisabled: document.getElementById('back-btn').disabled,
      progressNow: document.querySelector('.progress').getAttribute('aria-valuenow'),
      optMinH: Math.min(...[...document.querySelectorAll('.opt')].map((b) => b.getBoundingClientRect().height)),
    };
  });
  console.log('QUIZ1 metrics:', JSON.stringify(quiz1));
  check('퀴즈 1: 390×844 스크롤 없음', quiz1.scrollH <= quiz1.innerH + 1, `scrollH=${quiz1.scrollH}, innerH=${quiz1.innerH}`);
  check('퀴즈 1: 가로 오버플로 0', quiz1.scrollW <= quiz1.innerW + 1);
  check('퀴즈 1: 4지선다 4개', quiz1.opts === 4);
  check('퀴즈 1: 선택지 터치 높이 44px 이상', quiz1.optMinH >= 44, `optMinH=${quiz1.optMinH}`);
  check('퀴즈 1: 첫 문항 뒤로가기 비활성', quiz1.backDisabled === true);
  check('퀴즈 1: 진행 표시 1/10', quiz1.progressNow === '1');
  check('v3 퀴즈: 썸 모드 문구·태그·상단 칩·배지', quiz1.title === questionFor(QUESTIONS[0], 'some').title && quiz1.tag === questionFor(QUESTIONS[0], 'some').tag && quiz1.modeBadge === 'MODE: 썸' && quiz1.modeChips.length === 3 && quiz1.modeChips.find((c) => c.key === 'some').active, JSON.stringify({ title: quiz1.title, modeBadge: quiz1.modeBadge, chips: quiz1.modeChips }));

  const quizLayout = await layoutReport(page);
  console.log('QUIZ layout:', JSON.stringify(quizLayout));
  check('v3 퀴즈: 잘림·겹침 0건', quizLayout.clippedCount === 0 && quizLayout.overlapCount === 0 && quizLayout.scrollW <= quizLayout.innerW + 1, JSON.stringify(quizLayout));

  // 퀴즈 상단 칩으로 3모드 전환 확인 (crush → some)
  await page.click('.quiz-mode-chip[data-mode="crush"]');
  await page.waitForSelector('.q-card[data-q="0"]');
  const crushState = await page.evaluate(() => ({ title: document.querySelector('.q-title').textContent, badge: document.getElementById('quiz-mode-badge').textContent, active: document.querySelector('.quiz-mode-chip.is-active')?.dataset.mode }));
  check('v3 퀴즈: 상단 칩으로 짝사랑 모드 전환', crushState.title === questionFor(QUESTIONS[0], 'crush').title && crushState.badge === 'MODE: 짝사랑' && crushState.active === 'crush', JSON.stringify(crushState));
  await page.click('.quiz-mode-chip[data-mode="some"]');
  await page.waitForSelector('.q-card[data-q="0"]');
  await page.waitForTimeout(150);

  await page.screenshot({ path: path.join(DOWNLOADS, 'menhera-quiz-mobile.png') });

  // 뒤로가기 + 선택 유지 검증
  await page.click('.q-card[data-q="0"] .opt[data-opt="3"]');
  await page.waitForSelector('.q-card[data-q="1"]');
  await page.click('#back-btn');
  await page.waitForSelector('.q-card[data-q="0"]');
  const restored = await page.evaluate(() => {
    const sel = document.querySelector('.q-card[data-q="0"] .opt.selected');
    return sel ? sel.getAttribute('data-opt') : null;
  });
  check('뒤로가기: 이전 문항 선택값 복원', restored === '3', `restored=${restored}`);

  // 10문항 응답 (썸 모드)
  const picks = [3, 3, 2, 3, 2, 2, 1, 2, 2, 3];
  const expected = computeResult(picks, 'some');
  console.log('EXPECTED result (some):', JSON.stringify({ score: expected.score, grade: expected.grade.name, mode: expected.mode, tagline: expected.tagline, meme: expected.meme }));

  const t0 = Date.now();
  for (let i = 0; i < picks.length; i += 1) {
    await page.click(`.q-card[data-q="${i}"] .opt[data-opt="${picks[i]}"]`);
    if (i < picks.length - 1) {
      await page.waitForSelector(`.q-card[data-q="${i + 1}"]`);
      if (i === 4) await page.screenshot({ path: path.join(QA, 'quiz-q5-mobile.png') });
    }
  }
  await page.waitForSelector('.receipt');
  console.log('quiz->result elapsed ms:', Date.now() - t0);

  // 결과 진입 직후: 프린트/도장 애니메이션 + 사운드/진동 계측
  const freshInfo = await page.evaluate(() => ({
    hasSlot: !!document.querySelector('.printer-slot'),
    receiptAnim: getComputedStyle(document.querySelector('.receipt')).animationName,
    wrapAnim: getComputedStyle(document.querySelector('.paper-wrap')).animationName,
    badgeAnim: getComputedStyle(document.querySelector('.est-stamp, .grade-sticker')).animationName,
    vibr: (window.__vibrations || []).length,
    audioOsc: window.__audio ? window.__audio.oscillators : -1,
    audioCreated: window.__audio ? window.__audio.created : -1,
  }));
  console.log('RESULT fresh animation/audio:', JSON.stringify(freshInfo));
  check('v3 연출: 감열지 프린터 슬롯 + printOut 슬라이드 애니메이션', freshInfo.hasSlot && freshInfo.receiptAnim === 'printOut', JSON.stringify(freshInfo));
  check('v3 연출: 도장 slam/스티커 pop + microShake', freshInfo.wrapAnim === 'microShake' && (freshInfo.badgeAnim === 'stickerPop' || freshInfo.badgeAnim === 'stampSlam'), JSON.stringify(freshInfo));
  check('v3 사운드/진동: 문항 틱 + 결과 프린트/도장 합성 호출', freshInfo.vibr >= 10 && (freshInfo.audioCreated === 0 || freshInfo.audioOsc >= 1), JSON.stringify(freshInfo));

  await page.waitForTimeout(1700);
  await page.evaluate(() => document.fonts.ready);

  const resDom = await page.evaluate(() => {
    const q = (s) => document.querySelector(s);
    const all = (s) => [...document.querySelectorAll(s)];
    return {
      score: q('.score-num').textContent.replace(/\s+/g, ''),
      grade: q('.grade-line').textContent.replace(/\s+/g, ' ').trim(),
      tag: q('.grade-tag').textContent.trim(),
      modeBadge: q('.r-badge-row .mode-badge').textContent.trim(),
      meta: all('.meta-row').map((r) => r.textContent.replace(/\s+/g, ' ').trim()),
      items: all('.item-row').map((r) => [r.querySelector('.item-name').textContent.trim(), r.querySelector('.item-val').textContent.trim()]),
      panic: q('.tp-quote').textContent.trim(),
      context: q('.tp-context').textContent.trim(),
      rxHead: q('.rx-head h2').textContent.trim(),
      rx: all('.rx li').map((li) => li.textContent.replace(/\s+/g, ' ').trim()),
      memeName: q('.meme-name')?.textContent.trim() || '',
      memeRoast: q('.meme-roast')?.textContent.trim() || '',
      traits: all('.meme-traits li').map((li) => li.textContent.replace(/\s+/g, ' ').trim()),
      storyCopy: q('#story-copy-text')?.textContent || '',
      tip: q('.tip p').textContent.trim(),
      bars: all('.barcode i').length,
      foot: q('.r-foot').textContent.replace(/\s+/g, ' ').trim(),
      scoreFont: getComputedStyle(q('.score-num')).fontFamily,
      receiptNo: all('.meta-row')[0].textContent.trim(),
      receiptNoShort: (q('.meta-row .mono').textContent.match(/#2026-\d{4}/) || [''])[0],
      scrollW: document.documentElement.scrollWidth,
      innerW: window.innerWidth,
      scrollH: document.documentElement.scrollHeight,
      saveH: q('#save-png').getBoundingClientRect().height,
      bodyText: document.body.innerText,
      bodyBg: getComputedStyle(q('.paper.receipt')).backgroundColor,
      kmong: (() => {
        const a = q('#kmong-banner');
        if (!a) return null;
        return {
          href: a.getAttribute('href'),
          target: a.getAttribute('target'),
          rel: a.getAttribute('rel'),
          text: a.innerText.replace(/\s+/g, ' ').trim(),
          h: Math.round(a.getBoundingClientRect().height),
        };
      })(),
      coupangSlots: all('#coupang-slot, .promo-coupang, #coupang-link, #coupang-disclosure').length,
      hasUpsell: !!q('#open-upsell') || !!q('.coupon'),
      hasModal: !!q('.modal-backdrop, .modal'),
      elementsOutside: all('.stage *')
        .filter((el) => {
          const cs = getComputedStyle(el);
          if (cs.position === 'fixed' || cs.position === 'absolute') return false;
          const r = el.getBoundingClientRect();
          return r.width > 0 && (r.right > window.innerWidth + 1 || r.left < -1);
        })
        .slice(0, 5)
        .map((el) => `${el.tagName}.${el.className}`),
    };
  });
  console.log('RESULT dom summary:', JSON.stringify({ ...resDom, bodyText: undefined, storyCopy: undefined }, null, 1));

  check('결과: 점수 일치', resDom.score === `${expected.score}%`, `${resDom.score} vs ${expected.score}%`);
  check('결과: 등급 일치', resDom.grade.includes(expected.grade.name) && resDom.grade.includes(expected.grade.level), resDom.grade);
  check('v3 결과: 썸 모드 부제·배지(MODE: 썸) 반영', resDom.tag === expected.tagline && resDom.modeBadge === 'MODE: 썸', JSON.stringify({ tag: resDom.tag, badge: resDom.modeBadge }));
  check('결과: RECEIPT NO. #2026-XXXX', /^#2026-\d{4}$/.test(resDom.receiptNoShort), resDom.receiptNoShort);
  check('결과: 발급 일시/닉네임 표시', resDom.meta.some((m) => m.includes('발급')) && resDom.meta.some((m) => m.includes('태환')), resDom.meta.join(' | '));
  check('결과: 5개 항목표 우측 정렬 값', JSON.stringify(resDom.items.map((i) => i[1])) === JSON.stringify(expected.metrics.map((m) => `${m}%`)), JSON.stringify(resDom.items));
  check('결과: TOP1 발작 버튼 문구 일치', resDom.panic.includes(expected.top.panic), resDom.panic);
  check('결과: TOP1 문항 컨텍스트', resDom.context.includes('Q.01'), resDom.context);
  check('결과: 모드 맞춤 응급 진정 처방 3줄', resDom.rx.length === 3 && resDom.rx.every((l, i) => l.includes(expected.prescription[i])) && resDom.rxHead.includes('썸 맞춤'), JSON.stringify({ rxHead: resDom.rxHead, rx: resDom.rx }));
  check('v3 결과: 밈 별명·한 줄 팩폭·카톡 특징 3줄', resDom.memeName === expected.meme && resDom.memeRoast === expected.roast && resDom.traits.length === 3 && resDom.traits.every((t, i) => t.includes(expected.traits[i].slice(0, 8))), JSON.stringify({ memeName: resDom.memeName, traits: resDom.traits }));
  check('v3 결과: 스토리 복붙 멘트 자동 생성', resDom.storyCopy.includes('썸편') && resDom.storyCopy.includes('태환 → 78%') && resDom.storyCopy.includes(expected.meme) && resDom.storyCopy.includes('#썸타는중'), resDom.storyCopy.slice(0, 120));
  check('결과: 오늘의 팁 일치', resDom.tip === expected.tip, resDom.tip);
  check('결과: 바코드 장식 46바', resDom.bars === 46, `bars=${resDom.bars}`);
  check('결과: 하단 고지문 (의학적 진단 아님)', resDom.foot.includes('재미로 보는 연애·연락 성향 밈 테스트입니다') && resDom.foot.includes('의학적 진단 아님'), resDom.foot);
  check('결과: 가로 오버플로 0', resDom.scrollW <= resDom.innerW + 1 && resDom.elementsOutside.length === 0, `scrollW=${resDom.scrollW}, elements=${JSON.stringify(resDom.elementsOutside)}`);
  check('결과: 저장 버튼 44px 이상', resDom.saveH >= 44, `h=${resDom.saveH}`);
  check('v3.1 결과: 가짜 990원 목업·업셀 모달 완전 제거', resDom.hasUpsell === false && resDom.hasModal === false && !resDom.bodyText.includes('990원') && !resDom.bodyText.includes('커플 쌍방 멘헤라 궁합 리포트') && !resDom.bodyText.includes('출시 알림'), JSON.stringify({ hasUpsell: resDom.hasUpsell, hasModal: resDom.hasModal }));
  check(
    'v3.1 결과: 크몽 #962461 배너 링크·문구·새 탭 속성',
    !!resDom.kmong &&
      resDom.kmong.href === 'https://kmong.com/gig/962461' &&
      resDom.kmong.target === '_blank' &&
      /\bnoopener\b/.test(resDom.kmong.rel || '') &&
      /\bnoreferrer\b/.test(resDom.kmong.rel || '') &&
      resDom.kmong.text.includes('이런 바이럴 웹·가게 홈페이지 만들어 드려요') &&
      resDom.kmong.text.includes('T.P STUDIO · 모바일 반응형 15만 원부터') &&
      resDom.kmong.h >= 44,
    JSON.stringify(resDom.kmong)
  );
  check(
    'v3.1 결과: 빈 쿠팡 슬롯 미노출 (카드·대가성 문구 없음)',
    resDom.coupangSlots === 0 && !resDom.bodyText.includes('쿠팡 파트너스') && !resDom.bodyText.includes('새벽 3시 멘탈 진정템'),
    JSON.stringify({ coupangSlots: resDom.coupangSlots })
  );
  check('v3 결과: 도전장 만들기/멘트 복사/다시 뽑기 버튼', resDom.bodyText.includes('내 닉네임 넣고 친구/연인 도전장 만들기') && resDom.bodyText.includes('멘트 복사') && resDom.bodyText.includes('다시 뽑기'));

  const resultLayout = await layoutReport(page);
  console.log('RESULT layout:', JSON.stringify(resultLayout));
  check('v3 결과: 390px 잘림·겹침 0건', resultLayout.clippedCount === 0 && resultLayout.overlapCount === 0 && resultLayout.scrollW <= resultLayout.innerW + 1, JSON.stringify(resultLayout));

  await page.screenshot({ path: path.join(DOWNLOADS, 'menhera-v3-result.png'), fullPage: true });
  await page.screenshot({ path: path.join(DOWNLOADS, 'menhera-receipt-mobile.png'), fullPage: true });
  await page.screenshot({ path: path.join(QA, 'result-mobile-viewport.png') });

  // v3.1 수익화 CTA 실제 캡처 + 크몽 #962461 새 탭 클릭 검증
  await page.locator('#monetize').scrollIntoViewIfNeeded();
  await page.waitForTimeout(250);
  await page.locator('#monetize').screenshot({ path: path.join(DOWNLOADS, 'menhera-v31-result-cta.png') });
  await page.screenshot({ path: path.join(QA, 'result-cta-mobile.png') });
  await mobileCtx.route('https://kmong.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: '<!doctype html><title>kmong verify stub</title>ok' })
  );
  const [kmongPopup] = await Promise.all([
    mobileCtx.waitForEvent('page', { timeout: 5000 }).catch(() => null),
    page.click('#kmong-banner'),
  ]);
  let popupUrl = '';
  if (kmongPopup) {
    await kmongPopup.waitForLoadState('domcontentloaded').catch(() => {});
    popupUrl = kmongPopup.url();
    await kmongPopup.close();
  }
  await mobileCtx.unroute('https://kmong.com/**');
  check('v3.1 크몽 배너 클릭: 새 탭으로 https://kmong.com/gig/962461 열림', popupUrl === 'https://kmong.com/gig/962461', popupUrl);
  await page.locator('#monetize').scrollIntoViewIfNeeded();

  // PNG 저장 (다운로드 이벤트)
  const [download] = await Promise.all([page.waitForEvent('download', { timeout: 15000 }), page.click('#save-png')]);
  const savedPath = path.join(DOWNLOADS, 'menhera-saved-story.png');
  if (existsSync(savedPath)) rmSync(savedPath);
  await download.saveAs(savedPath);
  console.log('download suggested filename:', download.suggestedFilename());
  const size = pngSize(savedPath);
  console.log('saved story PNG:', JSON.stringify(size));
  check('PNG 저장: 파일 생성', existsSync(savedPath) && size.bytes > 20000, JSON.stringify(size));
  check('PNG 저장: 시그니처/해상도 1080×1920', size.sig.startsWith('89504e47') && size.w === 1080 && size.h === 1920, `${size.w}×${size.h}`);
  check('PNG 저장: 파일명 규칙', download.suggestedFilename() === `menhera-receipt-태환-${expected.score}.png`, download.suggestedFilename());
  await page.waitForTimeout(150);
  const toastAfterSave = await page.textContent('.toast');
  check('PNG 저장: 토스트 피드백', toastAfterSave.includes('PNG 저장 완료'), toastAfterSave);

  // 스토리 멘트 복사
  await page.click('#copy-story');
  await page.waitForTimeout(400);
  const clipStory = await page.evaluate(() => navigator.clipboard.readText());
  const toastStory = await page.textContent('.toast');
  check('v3 멘트 복사: 클립보드 = 복붙 멘트 + 토스트', clipStory === resDom.storyCopy && toastStory.includes('스토리 멘트 복사 완료'), JSON.stringify({ toast: toastStory, start: clipStory.slice(0, 30) }));

  // 링크 복사 (도전장)
  await page.click('#copy-link');
  await page.waitForTimeout(400);
  const clipboard = await page.evaluate(() => navigator.clipboard.readText());
  console.log('CLIPBOARD:', clipboard);
  const shared = new URL(clipboard);
  check('링크 복사: 클립보드에 공유 URL', clipboard.startsWith(BASE) && shared.searchParams.get('s') === `${expected.score}`, clipboard);
  check('링크 복사: 쿼리 파라미터 n/s/t/m/q/o/r(모드)', shared.searchParams.get('n') === '태환' && shared.searchParams.get('s') === `${expected.score}` && shared.searchParams.get('t') === `${expected.gradeIdx}` && shared.searchParams.get('m') === expected.metrics.join('-') && shared.searchParams.get('q') === `${expected.top.qIndex}` && shared.searchParams.get('o') === `${expected.top.oIndex}` && shared.searchParams.get('r') === 'some', clipboard);
  const toastAfterCopy = await page.textContent('.toast');
  check('링크 복사: 토스트 피드백', toastAfterCopy.includes('도전장 링크 복사 완료'), toastAfterCopy);

  // 다시 뽑기
  await page.click('#retry-btn');
  await page.waitForSelector('.q-card[data-q="0"]');
  const retryState = await page.evaluate(() => ({ title: document.querySelector('.q-title').textContent, selected: document.querySelectorAll('.opt.selected').length, url: location.href, modeBadge: document.getElementById('quiz-mode-badge').textContent }));
  check('다시 뽑기: Q1·썸 모드 유지 초기화', retryState.selected === 0 && retryState.url === `${BASE}/` && retryState.modeBadge === 'MODE: 썸', JSON.stringify(retryState));
  await mobileCtx.close();

  // ═══════════════════════════════════════════════════════════
  // 2) 친구 도전장(공유 URL) 접속 → 완료 → 쌍방 케미 영수증 + PNG
  // ═══════════════════════════════════════════════════════════
  const friendCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    locale: 'ko-KR',
    acceptDownloads: true,
  });
  await instrument(friendCtx);
  await friendCtx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE });
  const fpage = await friendCtx.newPage();
  const friendErrors = [];
  attachErrorLog(fpage, friendErrors);
  allErrors.push({ scope: 'friend', errors: friendErrors });

  await fpage.goto(clipboard, { waitUntil: 'networkidle' });
  await fpage.evaluate(() => document.fonts.ready);
  await fpage.waitForTimeout(300);
  const banner = await fpage.evaluate(() => {
    const b = document.querySelector('.friend-banner');
    const t = b ? b.innerText.replace(/\s+/g, ' ').trim() : '';
    return {
      text: t,
      scrollH: document.documentElement.scrollHeight,
      innerH: window.innerHeight,
      scrollW: document.documentElement.scrollWidth,
      innerW: window.innerWidth,
      cta: document.getElementById('start-btn').innerText.replace(/\s+/g, ' ').trim(),
      ctaH: document.getElementById('start-btn').getBoundingClientRect().height,
      fbMode: document.querySelector('.fb-mode')?.textContent || '',
    };
  });
  console.log('FRIEND banner:', JSON.stringify(banner));
  check('친구 링크: 도전장 배너 문구', banner.text.includes(`태환님이 ${expected.score}% 멘헤라 영수증을 보냈습니다 — 나는 몇 %일까?`), banner.text);
  check('v3 친구 링크: 도전장에 상대 모드(썸) 표시', banner.text.includes('도전장 도착 · 썸') && banner.fbMode === 'MODE: 썸', JSON.stringify({ fbMode: banner.fbMode }));
  check('친구 링크: 친구 모드 홈 390×844 스크롤 없음', banner.scrollH <= banner.innerH + 1, `scrollH=${banner.scrollH}`);
  check('친구 링크: 가로 오버플로 0', banner.scrollW <= banner.innerW + 1);
  check('친구 링크: "나도 영수증 뽑기 시작" CTA', banner.cta.includes('나도 영수증 뽑기 시작') && banner.ctaH >= 44, banner.cta);
  const friendHomeLayout = await layoutReport(fpage);
  check('v3 친구 링크: 홈 잘림·겹침 0건', friendHomeLayout.clippedCount === 0 && friendHomeLayout.overlapCount === 0, JSON.stringify(friendHomeLayout));
  await fpage.screenshot({ path: path.join(QA, 'friend-banner-mobile.png') });

  await fpage.click('#view-shared');
  await fpage.waitForSelector('.receipt');
  await fpage.evaluate(() => document.fonts.ready);
  await fpage.waitForTimeout(300);
  const sharedInfo = await fpage.evaluate(() => ({
    ribbon: document.querySelector('.shared-ribbon')?.textContent || '',
    modeBadge: document.querySelector('.r-badge-row .mode-badge')?.textContent || '',
    score: document.querySelector('.score-num').textContent.replace(/\s+/g, ''),
    grade: document.querySelector('.grade-line').textContent.replace(/\s+/g, ' ').trim(),
    nick: document.querySelector('.meta-row .nick').textContent.trim(),
    meme: document.querySelector('.meme-name')?.textContent || '',
    panic: document.querySelector('.tp-quote').textContent.trim(),
    items: [...document.querySelectorAll('.item-val')].map((v) => v.textContent),
    receiptNo: document.querySelector('.meta-row .mono').textContent,
    scrollW: document.documentElement.scrollWidth,
    innerW: window.innerWidth,
  }));
  console.log('SHARED receipt:', JSON.stringify(sharedInfo));
  check('친구 링크: 보낸 사람 영수증 미리보기', sharedInfo.ribbon.includes('공유받은 영수증') && sharedInfo.score === `${expected.score}%` && sharedInfo.nick.includes('태환'), JSON.stringify(sharedInfo));
  check('v3 친구 링크: 공유 영수증에도 MODE: 썸 + 밈 별명', sharedInfo.modeBadge === 'MODE: 썸' && sharedInfo.meme === expected.meme, JSON.stringify({ modeBadge: sharedInfo.modeBadge, meme: sharedInfo.meme }));
  const sharedNoShort = (sharedInfo.receiptNo.match(/#2026-\d{4}/) || [''])[0];
  check('친구 링크: 동일한 영수증 번호/항목', sharedNoShort === resDom.receiptNoShort && sharedInfo.items.join(',') === expected.metrics.map((m) => `${m}%`).join(','), `${sharedInfo.receiptNo} vs ${resDom.receiptNoShort}`);
  check('친구 링크: 공유 화면 가로 오버플로 0', sharedInfo.scrollW <= sharedInfo.innerW + 1);
  await fpage.screenshot({ path: path.join(QA, 'shared-receipt-mobile.png'), fullPage: true });

  // 도전 수락 → 바로 퀴즈 시작 확인
  await fpage.click('#accept-challenge');
  await fpage.waitForSelector('.q-card[data-q="0"]');
  const afterAccept = await fpage.evaluate(() => ({ title: document.querySelector('.q-title').textContent, url: location.href }));
  check('친구 링크: 도전 수락 → 바로 테스트 시작', afterAccept.title === QUESTIONS[0].title && !afterAccept.url.includes('?s='), JSON.stringify(afterAccept));

  // 다시 도전 링크로 들어와 닉네임 입력 후 도전 (쌍방 케미 검증용)
  await fpage.goto(clipboard, { waitUntil: 'networkidle' });
  await fpage.evaluate(() => document.fonts.ready);
  await fpage.fill('#nick-input', '지민');
  await fpage.click('#start-btn');
  await fpage.waitForSelector('.q-card[data-q="0"]');
  await fpage.waitForTimeout(200);
  const friendQuiz = await fpage.evaluate(() => ({ url: location.href, badge: document.getElementById('quiz-mode-badge').textContent }));
  check('v3 친구 도전: 도전장 상대 보관 + 내 모드는 기본 연애', friendQuiz.badge === 'MODE: 연애' && !friendQuiz.url.includes('?s='), JSON.stringify(friendQuiz));

  const picks2 = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
  const expectedMe = computeResult(picks2, 'dating');
  const expectedDuo = computeDuo(
    { nick: '지민', score: expectedMe.score, grade: expectedMe.grade, metrics: expectedMe.metrics, mode: 'dating' },
    { nick: '태환', score: expected.score, grade: expected.grade, metrics: expected.metrics, mode: 'some' }
  );
  console.log('EXPECTED duo:', JSON.stringify({ me: expectedMe.score, them: expected.score, chem: expectedDuo.chemistry.name, combo: expectedDuo.modeCombo.label, diff: expectedDuo.diff }));
  for (let i = 0; i < picks2.length; i += 1) {
    await fpage.click(`.q-card[data-q="${i}"] .opt[data-opt="${picks2[i]}"]`);
    if (i < picks2.length - 1) await fpage.waitForSelector(`.q-card[data-q="${i + 1}"]`);
  }
  await fpage.waitForSelector('.receipt');
  await fpage.waitForTimeout(1700);
  await fpage.evaluate(() => document.fonts.ready);

  const challengerResult = await fpage.evaluate(() => ({
    tabs: [...document.querySelectorAll('.rtab')].map((b) => b.innerText.replace(/\s+/g, ' ').trim()),
    selectedTab: document.querySelector('.rtab.is-active')?.dataset.tab,
    teaser: document.querySelector('.duo-teaser')?.innerText.replace(/\s+/g, ' ').trim() || '',
    score: document.querySelector('.score-num').textContent.replace(/\s+/g, ''),
  }));
  console.log('CHALLENGER result:', JSON.stringify(challengerResult));
  check('v3 쌍방: 도전 완료 후 결과에 개인 영수증 + 쌍방 케미 탭/카드', challengerResult.tabs.length === 2 && challengerResult.tabs[1].includes('쌍방 케미 영수증') && challengerResult.selectedTab === 'personal' && challengerResult.teaser.includes('태환님과의 쌍방 케미 영수증 도착!') && challengerResult.score === `${expectedMe.score}%`, JSON.stringify(challengerResult));
  await fpage.screenshot({ path: path.join(QA, 'result-challenger-mobile.png'), fullPage: true });

  // 쌍방 케미 탭 전환
  await fpage.click('#open-duo-tab');
  await fpage.waitForSelector('#duo-card');
  await fpage.waitForTimeout(400);
  await fpage.evaluate(() => document.fonts.ready);

  const duoDom = await fpage.evaluate(() => {
    const q = (s) => document.querySelector(s);
    const all = (s) => [...document.querySelectorAll(s)];
    return {
      selectedTab: q('.rtab.is-active')?.dataset.tab,
      modeBadge: q('#duo-card .r-badge-row .mode-badge').textContent.trim(),
      who: all('.duo-who').map((e) => e.textContent.trim()),
      scores: all('.duo-score').map((e) => e.textContent.replace(/\s+/g, '').trim()),
      diff: q('.duo-diff').textContent.replace(/\s+/g, ' ').trim(),
      chem: q('.chem-name').textContent.trim(),
      chemTag: q('.chem-tag').textContent.trim(),
      chemDesc: q('.chem-desc').textContent.trim(),
      combo: q('.chem-combo').textContent.replace(/\s+/g, ' ').trim(),
      metrics: all('.duo-metric').map((li) => ({
        name: li.querySelector('.dm-name').textContent.trim(),
        vals: li.querySelector('.dm-vals').textContent.replace(/\s+/g, ' ').trim(),
        bars: li.querySelectorAll('.dm-bar span').length,
        widths: [...li.querySelectorAll('.dm-bar span')].map((s) => s.style.width),
      })),
      rxTitle: q('.duo-rx .rx-head h2').textContent.trim(),
      rxLine: q('.duo-rx-line').textContent.trim(),
      foot: q('#duo-card .r-foot').textContent.replace(/\s+/g, ' ').trim(),
      saveBtn: q('#save-duo-png').innerText.replace(/\s+/g, ' ').trim(),
      scrollW: document.documentElement.scrollWidth,
      innerW: window.innerWidth,
      bodyText: document.body.innerText,
    };
  });
  console.log('DUO dom:', JSON.stringify({ ...duoDom, bodyText: undefined }, null, 1));
  check('v3 쌍방: 탭 전환 + 두 사람 점수/닉네임', duoDom.selectedTab === 'duo' && duoDom.who.join('|').includes('나 · 지민') && duoDom.who.join('|').includes('상대 · 태환') && duoDom.scores.join(',') === `${expectedMe.score}%,${expected.score}%`, JSON.stringify({ who: duoDom.who, scores: duoDom.scores }));
  check('v3 쌍방: 점수 차이/평균 표시', duoDom.diff.includes(`점수 차이 ${expectedDuo.diff}%p`) && duoDom.diff.includes(`평균 ${expectedDuo.avg}%`), duoDom.diff);
  check('v3 쌍방: 케미 등급·설명·모드 조합 반영', duoDom.chem === expectedDuo.chemistry.name && duoDom.chemTag === expectedDuo.chemistry.tag && duoDom.chemDesc === expectedDuo.chemistry.desc && duoDom.combo.includes('썸 × 연애') && duoDom.combo.includes(expectedDuo.modeCombo.note) && duoDom.modeBadge === 'MODE: 썸 × 연애', JSON.stringify({ chem: duoDom.chem, combo: duoDom.combo }));
  const duoMetricsOk =
    duoDom.metrics.length === 5 &&
    duoDom.metrics.every((m, i) => m.name === expectedDuo.metrics[i].name && m.bars === 2 && m.vals.includes(`나 ${expectedDuo.metrics[i].mine}%`) && m.vals.includes(`상대 ${expectedDuo.metrics[i].theirs}%`) && m.widths[0] === `${Math.max(4, expectedDuo.metrics[i].mine)}%` && m.widths[1] === `${Math.max(4, expectedDuo.metrics[i].theirs)}%`);
  check('v3 쌍방: 5개 지표 1:1 비교 막대(2줄) + 수치 일치', duoMetricsOk, JSON.stringify(duoDom.metrics));
  check('v3 쌍방: 한 줄 처방전 + 의학적 진단 아님 고지', duoDom.rxTitle.includes('한 줄 처방전') && duoDom.rxLine === expectedDuo.line && duoDom.foot.includes('재미로 보는 연애·연락 성향 밈 테스트') && duoDom.foot.includes('의학적 진단 아님'), JSON.stringify({ rxLine: duoDom.rxLine, foot: duoDom.foot }));
  check('v3 쌍방: "쌍방 케미 스토리 저장 (PNG)" 버튼', duoDom.saveBtn.includes('쌍방 케미 스토리 저장 (PNG)') && duoDom.saveBtn.includes('1080×1920'), duoDom.saveBtn);
  check('v3 쌍방: 가로 오버플로 0', duoDom.scrollW <= duoDom.innerW + 1, `scrollW=${duoDom.scrollW}`);

  const duoLayout = await layoutReport(fpage);
  console.log('DUO layout:', JSON.stringify(duoLayout));
  check('v3 쌍방: 390px 잘림·겹침 0건', duoLayout.clippedCount === 0 && duoLayout.overlapCount === 0 && duoLayout.scrollW <= duoLayout.innerW + 1, JSON.stringify(duoLayout));

  await fpage.screenshot({ path: path.join(DOWNLOADS, 'menhera-v3-duo-result.png'), fullPage: true });
  await fpage.screenshot({ path: path.join(QA, 'duo-result-mobile.png'), fullPage: true });

  // 쌍방 케미 1080×1920 PNG 저장
  const [duoDl] = await Promise.all([fpage.waitForEvent('download', { timeout: 15000 }), fpage.click('#save-duo-png')]);
  const duoStoryPath = path.join(DOWNLOADS, 'menhera-v3-duo-story.png');
  if (existsSync(duoStoryPath)) rmSync(duoStoryPath);
  await duoDl.saveAs(duoStoryPath);
  const duoSize = pngSize(duoStoryPath);
  console.log('saved duo story PNG:', JSON.stringify(duoSize), 'name:', duoDl.suggestedFilename());
  check('v3 쌍방 PNG: 실제 저장 파일 생성(1080×1920)', existsSync(duoStoryPath) && duoSize.sig.startsWith('89504e47') && duoSize.w === 1080 && duoSize.h === 1920 && duoSize.bytes > 30000, JSON.stringify(duoSize));
  check('v3 쌍방 PNG: 파일명 규칙', duoDl.suggestedFilename() === `menhera-duo-지민-${expectedMe.score}-vs-${expected.score}.png`, duoDl.suggestedFilename());
  await fpage.waitForTimeout(150);
  const duoToast = await fpage.textContent('.toast');
  check('v3 쌍방 PNG: 토스트 피드백', duoToast.includes('쌍방 케미 스토리 PNG 저장 완료'), duoToast);

  // 내 영수증으로 복귀
  await fpage.click('#tab-back-personal');
  await fpage.waitForSelector('.receipt:not(#duo-card)');
  const backPersonal = await fpage.evaluate(() => ({ tab: document.querySelector('.rtab.is-active')?.dataset.tab, hasSave: !!document.getElementById('save-png') }));
  check('v3 쌍방: ← 내 영수증 보기 복귀', backPersonal.tab === 'personal' && backPersonal.hasSave, JSON.stringify(backPersonal));
  await friendCtx.close();

  // ═══════════════════════════════════════════════════════════
  // 3) 악성 파라미터(XSS) 방어 확인 (기존 형식 + 모드 파라미터)
  // ═══════════════════════════════════════════════════════════
  const xssCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ko-KR' });
  const xpage = await xssCtx.newPage();
  attachErrorLog(xpage, []);
  await xpage.goto(`${BASE}/?n=${encodeURIComponent('<img src=x onerror="window.__xss=1">')}&s=82&t=3&m=70-60-80-40-50&q=1&o=3&r=${encodeURIComponent('<img src=x onerror="window.__xss2=1">')}`, { waitUntil: 'networkidle' });
  await xpage.waitForTimeout(300);
  const xss = await xpage.evaluate(() => ({ flag: window.__xss ?? null, flag2: window.__xss2 ?? null, imgs: document.querySelectorAll('.friend-banner img').length, bannerText: document.querySelector('.friend-banner')?.innerText || '' }));
  check('보안: 공유 파라미터(n·r) HTML 주입 차단', xss.flag === null && xss.flag2 === null && xss.imgs === 0 && xss.bannerText.includes('MODE: 연애'), JSON.stringify(xss));
  await xssCtx.close();

  // ═══════════════════════════════════════════════════════════
  // 4) 데스크톱 1280×900 전체 플로우 (100% 등급 · 응급 도장 slam)
  // ═══════════════════════════════════════════════════════════
  const desktopCtx = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    deviceScaleFactor: 1,
    locale: 'ko-KR',
    acceptDownloads: true,
  });
  await instrument(desktopCtx);
  await desktopCtx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE });
  const dpage = await desktopCtx.newPage();
  const desktopErrors = [];
  attachErrorLog(dpage, desktopErrors);
  allErrors.push({ scope: 'desktop', errors: desktopErrors });

  await dpage.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await dpage.evaluate(() => document.fonts.ready);
  await dpage.waitForTimeout(300);
  await dpage.screenshot({ path: path.join(QA, 'home-desktop.png') });
  await dpage.fill('#nick-input', '데스크톱 멘헤라');
  await dpage.click('#start-btn');
  await dpage.waitForSelector('.q-card[data-q="0"]');
  const dpicks = [3, 3, 3, 3, 3, 3, 3, 3, 3, 3];
  const expectedDesktop = computeResult(dpicks, 'dating');
  for (let i = 0; i < dpicks.length; i += 1) {
    await dpage.waitForSelector(`.q-card[data-q="${i}"]`);
    await dpage.click(`.q-card[data-q="${i}"] .opt[data-opt="${dpicks[i]}"]`);
  }
  await dpage.waitForSelector('.receipt');
  const desktopFresh = await dpage.evaluate(() => ({
    expStampAnim: getComputedStyle(document.querySelector('.est-stamp')).animationName,
    wrapAnim: getComputedStyle(document.querySelector('.paper-wrap')).animationName,
    hasSlam: document.querySelector('.est-stamp')?.classList.contains('slam'),
    badge: document.querySelector('.r-badge-row .mode-badge')?.textContent,
  }));
  console.log('DESKTOP fresh:', JSON.stringify(desktopFresh));
  check('v3 응급 도장: 응급 진정 필요 est-stamp slam + microShake', desktopFresh.hasSlam && desktopFresh.expStampAnim === 'stampSlam' && desktopFresh.wrapAnim === 'microShake', JSON.stringify(desktopFresh));
  await dpage.waitForTimeout(1700);
  await dpage.evaluate(() => document.fonts.ready);

  const dres = await dpage.evaluate(() => ({
    score: document.querySelector('.score-num').textContent.replace(/\s+/g, ''),
    grade: document.querySelector('.grade-line').textContent.replace(/\s+/g, ' ').trim(),
    stageW: document.querySelector('.stage').getBoundingClientRect().width,
    paperW: document.querySelector('.receipt').getBoundingClientRect().width,
    scrollW: document.documentElement.scrollWidth,
    innerW: window.innerWidth,
    items: [...document.querySelectorAll('.item-row')].map((r) => [r.querySelector('.item-name').textContent.trim(), r.querySelector('.item-val').textContent.trim()]),
    panic: document.querySelector('.tp-quote').textContent.trim(),
    rx: [...document.querySelectorAll('.rx li')].length,
    bars: document.querySelectorAll('.barcode i').length,
    overflowEls: [...document.querySelectorAll('.stage *')].filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && (r.right > window.innerWidth + 1 || r.left < -1); }).length,
  }));
  console.log('DESKTOP result:', JSON.stringify(dres));
  check('데스크톱: 100% / Lv.4 새벽 3시 장문 장인', dres.score === '100%' && dres.grade.includes('새벽 3시 장문 장인'), `${dres.score} ${dres.grade}`);
  check('데스크톱: 가로 오버플로 0', dres.scrollW <= dres.innerW + 1 && dres.overflowEls === 0, `scrollW=${dres.scrollW}, overflowEls=${dres.overflowEls}`);
  check('데스크톱: 영수증 중앙 정렬 폭', dres.paperW <= 560 && dres.stageW <= 560, `paperW=${dres.paperW}`);
  check('데스크톱: 항목/처방/바코드 렌더', dres.items.length === 5 && dres.rx === 3 && dres.bars === 46);
  await dpage.screenshot({ path: path.join(DOWNLOADS, 'menhera-receipt-desktop.png'), fullPage: true });
  await dpage.screenshot({ path: path.join(QA, 'result-desktop-viewport.png') });

  const [ddl] = await Promise.all([dpage.waitForEvent('download', { timeout: 15000 }), dpage.click('#save-png')]);
  const dPath = path.join(QA, 'desktop-saved-story.png');
  await ddl.saveAs(dPath);
  const dsize = pngSize(dPath);
  check('데스크톱: PNG 저장 1080×1920', dsize.w === 1080 && dsize.h === 1920 && dsize.bytes > 20000, JSON.stringify(dsize));
  await dpage.click('#copy-link');
  await dpage.waitForTimeout(350);
  const dclip = await dpage.evaluate(() => navigator.clipboard.readText());
  const durl = new URL(dclip);
  check('데스크톱: 링크 복사 100%/t=4/r=dating', durl.searchParams.get('s') === '100' && durl.searchParams.get('t') === '4' && durl.searchParams.get('r') === 'dating' && durl.searchParams.get('n') === '데스크톱 멘헤라', dclip);
  check('v3 데스크톱: 기본 연애 모드 배지', desktopFresh.badge === 'MODE: 연애', desktopFresh.badge);
  check('v3 데스크톱: 응급 등급 100% 일치', expectedDesktop.score === 100 && dres.score === '100%');
  await desktopCtx.close();

  // ═══════════════════════════════════════════════════════════
  // 5) v3.1 쿠팡 슬롯: COUPANG_ITEMS[4].url을 채우면(번들 인터셉트) 카드 + 대가성 문구가 자동 노출
  // ═══════════════════════════════════════════════════════════
  const coupangCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    locale: 'ko-KR',
  });
  let coupangPatched = false;
  await coupangCtx.route('**/assets/*.js', async (route) => {
    const res = await route.fetch();
    let body = await res.text();
    const re = /(새벽의 붓기 진정용[`'"]\s*,\s*url:\s*)([`'"])\2/;
    if (re.test(body)) {
      body = body.replace(re, '$1$2https://link.coupang.com/a/verifytest$2');
      coupangPatched = true;
    }
    await route.fulfill({ response: res, body, headers: { ...res.headers(), 'content-type': 'text/javascript; charset=utf-8' } });
  });
  const cpage = await coupangCtx.newPage();
  const coupangErrors = [];
  attachErrorLog(cpage, coupangErrors);
  allErrors.push({ scope: 'coupang', errors: coupangErrors });
  await cpage.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await cpage.evaluate(() => document.fonts.ready);
  await cpage.waitForTimeout(300);
  await cpage.fill('#nick-input', '쿠팡테스트');
  await cpage.click('#start-btn');
  await cpage.waitForSelector('.q-card[data-q="0"]');
  for (let i = 0; i < 10; i += 1) {
    await cpage.waitForSelector(`.q-card[data-q="${i}"]`);
    await cpage.click(`.q-card[data-q="${i}"] .opt[data-opt="3"]`);
  }
  await cpage.waitForSelector('.receipt');
  await cpage.waitForTimeout(1700);
  await cpage.evaluate(() => document.fonts.ready);
  const cInfo = await cpage.evaluate(() => {
    const q = (s) => document.querySelector(s);
    const slot = q('#coupang-slot');
    const link = q('#coupang-link');
    return {
      slot: !!slot,
      grade: slot?.getAttribute('data-grade') || '',
      text: slot ? slot.innerText.replace(/\s+/g, ' ').trim() : '',
      href: link?.getAttribute('href') || '',
      target: link?.getAttribute('target') || '',
      rel: link?.getAttribute('rel') || '',
      disclosure: q('#coupang-disclosure')?.textContent || '',
      kmong: !!q('#kmong-banner'),
      scrollW: document.documentElement.scrollWidth,
      innerW: window.innerWidth,
    };
  });
  console.log('COUPANG filled slot:', JSON.stringify({ ...cInfo, patched: coupangPatched }));
  check(
    'v3.1 쿠팡 슬롯(URL 채움): 번들 패치 성공 + Lv.4 카드 자동 노출',
    coupangPatched && cInfo.slot && cInfo.grade === '4' && cInfo.text.includes('새벽 3시 멘탈 진정템') && cInfo.text.includes('눈가 냉찜질 안대') && cInfo.kmong,
    JSON.stringify(cInfo)
  );
  check(
    'v3.1 쿠팡 슬롯(URL 채움): 대가성 문구 + 새 탭 링크 속성(noopener noreferrer sponsored)',
    cInfo.disclosure === COUPANG_DISCLOSURE &&
      cInfo.href === 'https://link.coupang.com/a/verifytest' &&
      cInfo.target === '_blank' &&
      /\bnoopener\b/.test(cInfo.rel) &&
      /\bnoreferrer\b/.test(cInfo.rel) &&
      /\bsponsored\b/.test(cInfo.rel),
    JSON.stringify({ disclosure: cInfo.disclosure, href: cInfo.href, rel: cInfo.rel })
  );
  if (cInfo.slot) {
    const cLayout = await layoutReport(cpage);
    console.log('COUPANG layout:', JSON.stringify(cLayout));
    check('v3.1 쿠팡 슬롯(URL 채움): 390px 잘림·겹침 0건', cLayout.clippedCount === 0 && cLayout.overlapCount === 0 && cLayout.scrollW <= cLayout.innerW + 1, JSON.stringify(cLayout));
    await cpage.locator('#monetize').scrollIntoViewIfNeeded();
    await cpage.waitForTimeout(200);
    await cpage.screenshot({ path: path.join(QA, 'result-coupang-filled-mobile.png'), fullPage: true });
  }
  await coupangCtx.close();
} catch (err) {
  console.error('VERIFY ERROR:', err && err.stack ? err.stack : err);
  failures.push(`ERROR: ${err && err.message ? err.message : err}`);
} finally {
  if (browser) await browser.close();
  preview.close();
}

// 콘솔/네트워크 에러 집계
for (const { scope, errors } of allErrors) {
  check(`${scope}: 콘솔/페이지/요청 에러 0`, errors.length === 0, errors.slice(0, 6).join(' | '));
}

console.log('\n================ VERIFY SUMMARY ================');
console.log(`PASS ${passes.length} / FAIL ${failures.length}`);
if (failures.length) {
  console.log('FAILURES:');
  failures.forEach((f) => console.log(' -', f));
} else {
  console.log('ALL CHECKS PASSED');
}
if (failures.length) process.exitCode = 1;
