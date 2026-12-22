// 연락 멘헤라 영수증 — Playwright 실제 클릭 검증 + 시각 캡처
// 실행: npm run build && npm run verify
import http from 'node:http';
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { computeResult, gradeFromScore, GRADES, QUESTIONS } from '../src/data.js';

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
function must(cond, message) {
  if (!cond) throw new Error(`MUST FAIL: ${message}`);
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
    bucket.push(`requestfailed: ${req.url()} (${f ? f.errorText : 'unknown'})`);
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

  // ── 데이터 단위 검증 ──
  check('데이터: 10문항 × 4지선다', QUESTIONS.length === 10 && QUESTIONS.every((q) => q.options.length === 4));
  check('데이터: 선택지 가중치 0~10 · 지표 5개 · 발작문구', QUESTIONS.every((q) => q.options.every((o) => o.w >= 0 && o.w <= 10 && Array.isArray(o.m) && o.m.length === 5 && o.panic.length > 0)));
  check('데이터: 5단계 등급 경계 0~100 연속', GRADES.length === 5 && GRADES[0].range[0] === 0 && GRADES[4].range[1] === 100 && GRADES.every((g, i) => (i === 0 ? g.range[0] === 0 : g.range[0] === GRADES[i - 1].range[1] + 1)));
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
  check('채점: 5개 등급 모두 도달 가능 (0/39/55/72/100%)', probeResults.every((r) => r.ok), JSON.stringify(probeResults));
  check('채점: 0%·100% 경계', computeResult([0, 0, 0, 0, 0, 0, 0, 0, 0, 0]).score === 5 && computeResult([3, 3, 3, 3, 3, 3, 3, 3, 3, 3]).score === 100);

  browser = await chromium.launch({ headless: true });

  // ═══════════════════════════════════════════════════════════
  // 1) 모바일 390×844 전체 플로우
  // ═══════════════════════════════════════════════════════════
  const mobileCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    locale: 'ko-KR',
    acceptDownloads: true,
  });
  await mobileCtx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE });
  const page = await mobileCtx.newPage();
  const mobileErrors = [];
  attachErrorLog(page, mobileErrors);
  allErrors.push({ scope: 'mobile', errors: mobileErrors });

  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(250);

  // 홈: 390×844 스크롤 없이 시작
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
    };
  });
  console.log('HOME mobile metrics:', JSON.stringify(homeMetrics));
  check('모바일 홈: 390×844 스크롤 없음', homeMetrics.scrollH <= homeMetrics.innerH + 1, `scrollH=${homeMetrics.scrollH}, innerH=${homeMetrics.innerH}`);
  check('모바일 홈: 가로 오버플로 0', homeMetrics.scrollW <= homeMetrics.innerW + 1, `scrollW=${homeMetrics.scrollW}`);
  check('모바일 홈: 시작 버튼 44px 이상', homeMetrics.ctaH >= 44, `ctaH=${homeMetrics.ctaH}`);
  check('모바일 홈: 타이틀 "연락 멘헤라 영수증"', homeMetrics.h1 === '연락 멘헤라 영수증', homeMetrics.h1);
  check('모바일 홈: 밈 테스트 고지 노출', homeMetrics.disclaimer.includes('재미로 보는 연애·연락 성향 밈 테스트') && homeMetrics.disclaimer.includes('의학적 진단 아님'), homeMetrics.disclaimer);
  check('모바일 홈: Noto Sans KR 로드됨', homeMetrics.fonts.some((f) => f.includes('Noto Sans KR')), JSON.stringify(homeMetrics.fonts));
  check('모바일 홈: 오프화이트 배경(#F7F5EF) 계열', homeMetrics.bodyBg !== 'rgb(255, 255, 255)', homeMetrics.bodyBg);

  await page.screenshot({ path: path.join(DOWNLOADS, 'menhera-home-mobile.png') });

  // 퀴즈 시작
  await page.fill('#nick-input', '태환');
  check('닉네임 카운터 2/12', (await page.textContent('#nick-count')).trim() === '2/12');
  await page.click('#start-btn');
  await page.waitForSelector('.q-card[data-q="0"]');
  await page.waitForTimeout(260);

  const quiz1 = await page.evaluate(() => {
    const card = document.querySelector('.q-card');
    return {
      scrollH: document.documentElement.scrollHeight,
      innerH: window.innerHeight,
      scrollW: document.documentElement.scrollWidth,
      innerW: window.innerWidth,
      title: document.querySelector('.q-title').textContent,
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
  check('퀴즈 1: 선택지 터치 높이 44px 이상', quiz1.optMinH >= 44, `min=${quiz1.optMinH}`);
  check('퀴즈 1: 첫 문항 뒤로가기 비활성', quiz1.backDisabled === true);
  check('퀴즈 1: 진행 표시 1/10', quiz1.progressNow === '1');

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

  // 10문항 응답 (Q1은 복원된 3번을 다시 눌러 진행)
  const picks = [3, 3, 2, 3, 2, 2, 1, 2, 2, 3];
  const expected = computeResult(picks);
  console.log('EXPECTED result:', JSON.stringify(expected));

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
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);

  const resDom = await page.evaluate(() => {
    const q = (s) => document.querySelector(s);
    const all = (s) => [...document.querySelectorAll(s)];
    return {
      score: q('.score-num').textContent.replace(/\s+/g, ''),
      grade: q('.grade-line').textContent.replace(/\s+/g, ' ').trim(),
      tag: q('.grade-tag').textContent.trim(),
      meta: all('.meta-row').map((r) => r.textContent.replace(/\s+/g, ' ').trim()),
      items: all('.item-row').map((r) => [r.querySelector('.item-name').textContent.trim(), r.querySelector('.item-val').textContent.trim()]),
      panic: q('.tp-quote').textContent.trim(),
      context: q('.tp-context').textContent.trim(),
      rx: all('.rx li').map((li) => li.textContent.replace(/\s+/g, ' ').trim()),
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
      redUsed: getComputedStyle(q('.tp-badge')).backgroundColor,
      docOverflowX: document.documentElement.scrollWidth > window.innerWidth + 1,
      elementsOutside: all('.stage *')
        .filter((el) => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && (r.right > window.innerWidth + 1 || r.left < -1);
        })
        .slice(0, 5)
        .map((el) => `${el.tagName}.${el.className}`),
    };
  });
  console.log('RESULT dom summary:', JSON.stringify({ ...resDom, bodyText: undefined }, null, 1));

  check('결과: 점수 일치', resDom.score === `${expected.score}%`, `${resDom.score} vs ${expected.score}%`);
  check('결과: 등급 일치', resDom.grade.includes(expected.grade.name) && resDom.grade.includes(expected.grade.level), resDom.grade);
  check('결과: RECEIPT NO. #2026-XXXX', /^#2026-\d{4}$/.test(resDom.receiptNoShort), resDom.receiptNoShort);
  check('결과: 발급 일시/닉네임 표시', resDom.meta.some((m) => m.includes('발급')) && resDom.meta.some((m) => m.includes('태환')), resDom.meta.join(' | '));
  check('결과: 5개 항목표 우측 정렬 값', JSON.stringify(resDom.items.map((i) => i[1])) === JSON.stringify(expected.metrics.map((m) => `${m}%`)), JSON.stringify(resDom.items));
  check('결과: TOP1 발작 버튼 문구 일치', resDom.panic.includes(expected.top.panic), resDom.panic);
  check('결과: TOP1 문항 컨텍스트', resDom.context.includes('Q.01'), resDom.context);
  check('결과: 응급 진정 처방 3줄', resDom.rx.length === 3 && resDom.rx.every((l, i) => l.includes(expected.prescription[i])), JSON.stringify(resDom.rx));
  check('결과: 오늘의 팁 일치', resDom.tip === expected.tip, resDom.tip);
  check('결과: 바코드 장식 46바', resDom.bars === 46, `bars=${resDom.bars}`);
  check('결과: 하단 고지문 (의학적 진단 아님)', resDom.foot.includes('재미로 보는 연애·연락 성향 밈 테스트입니다') && resDom.foot.includes('의학적 진단 아님'), resDom.foot);
  check('결과: 가로 오버플로 0', resDom.scrollW <= resDom.innerW + 1 && !resDom.docOverflowX, `scrollW=${resDom.scrollW}, elements=${JSON.stringify(resDom.elementsOutside)}`);
  check('결과: 저장 버튼 44px 이상', resDom.saveH >= 44, `h=${resDom.saveH}`);
  check('결과: 990원 업셀 카드 문구', resDom.bodyText.includes('커플 쌍방 멘헤라 궁합 리포트') && resDom.bodyText.includes('990원 · 출시 알림 받기'), 'missing upsell copy');
  check('결과: 다시 뽑기/링크 복사 버튼 존재', resDom.bodyText.includes('링크 복사 (친구 도전장)') && resDom.bodyText.includes('다시 뽑기'));

  await page.screenshot({ path: path.join(DOWNLOADS, 'menhera-receipt-mobile.png'), fullPage: true });
  await page.screenshot({ path: path.join(QA, 'result-mobile-viewport.png') });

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

  // 링크 복사
  await page.click('#copy-link');
  await page.waitForTimeout(400);
  const clipboard = await page.evaluate(() => navigator.clipboard.readText());
  console.log('CLIPBOARD:', clipboard);
  const shared = new URL(clipboard);
  check('링크 복사: 클립보드에 공유 URL', clipboard.startsWith(BASE) && shared.searchParams.get('s') === `${expected.score}`, clipboard);
  check('링크 복사: 쿼리 파라미터 n/s/t/m/q/o', shared.searchParams.get('n') === '태환' && shared.searchParams.get('s') === `${expected.score}` && shared.searchParams.get('t') === `${expected.gradeIdx}` && shared.searchParams.get('m') === expected.metrics.join('-') && shared.searchParams.get('q') === `${expected.top.qIndex}` && shared.searchParams.get('o') === `${expected.top.oIndex}`, clipboard);
  const toastAfterCopy = await page.textContent('.toast');
  check('링크 복사: 토스트 피드백', toastAfterCopy.includes('도전장 링크 복사 완료'), toastAfterCopy);

  // 990원 업셀 모달
  await page.click('#open-upsell');
  await page.waitForSelector('.modal');
  await page.waitForTimeout(200);
  const modalInfo = await page.evaluate(() => {
    const m = document.querySelector('.modal');
    return {
      text: m.innerText.replace(/\s+/g, ' '),
      role: m.getAttribute('role'),
      ariaModal: m.getAttribute('aria-modal'),
      rect: m.getBoundingClientRect().toJSON(),
      scrollH: m.scrollHeight,
      clientH: m.clientHeight,
    };
  });
  console.log('MODAL:', JSON.stringify({ text: modalInfo.text, rect: modalInfo.rect, scrollH: modalInfo.scrollH, clientH: modalInfo.clientH }));
  check('업셀 모달: 열림 + 타이틀', modalInfo.text.includes('커플 쌍방 멘헤라 궁합 리포트') && modalInfo.text.includes('990원'), modalInfo.text.slice(0, 80));
  check('업셀 모달: role=dialog aria-modal', modalInfo.role === 'dialog' && modalInfo.ariaModal === 'true');
  check('업셀 모달: 뷰포트 내 배치', modalInfo.rect.x >= 0 && modalInfo.rect.right <= 391 && modalInfo.rect.y >= 0 && modalInfo.rect.bottom <= 845, JSON.stringify(modalInfo.rect));
  await page.screenshot({ path: path.join(QA, 'upsell-modal-mobile.png') });
  await page.fill('#notify-contact', 'taehwan@example.com');
  await page.click('#notify-submit');
  await page.waitForSelector('#notify-success:not([hidden])');
  await page.waitForTimeout(200);
  const successText = await page.textContent('#notify-success');
  check('업셀 모달: 알림 신청 성공 상태(데모)', successText.includes('신청 완료'), successText);
  const waitlist = await page.evaluate(() => JSON.parse(localStorage.getItem('menhera_waitlist') || '[]'));
  check('업셀 모달: localStorage에 신청 기록', waitlist.length === 1 && waitlist[0].contact === 'taehwan@example.com', JSON.stringify(waitlist));
  await page.screenshot({ path: path.join(QA, 'upsell-modal-success-mobile.png') });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(150);
  check('업셀 모달: ESC 닫기', (await page.locator('.modal-backdrop').count()) === 0);

  // 다시 뽑기
  await page.click('#retry-btn');
  await page.waitForSelector('.q-card[data-q="0"]');
  const retryState = await page.evaluate(() => ({
    title: document.querySelector('.q-title').textContent,
    selected: document.querySelectorAll('.opt.selected').length,
    url: location.href,
  }));
  check('다시 뽑기: Q1으로 초기화', retryState.selected === 0 && retryState.url === `${BASE}/`, JSON.stringify(retryState));
  await mobileCtx.close();

  // ═══════════════════════════════════════════════════════════
  // 2) 친구 도전장(공유 URL) 모바일 접속
  // ═══════════════════════════════════════════════════════════
  const friendCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    locale: 'ko-KR',
  });
  const fpage = await friendCtx.newPage();
  const friendErrors = [];
  attachErrorLog(fpage, friendErrors);
  allErrors.push({ scope: 'friend', errors: friendErrors });

  await fpage.goto(clipboard, { waitUntil: 'networkidle' });
  await fpage.evaluate(() => document.fonts.ready);
  await fpage.waitForTimeout(250);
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
    };
  });
  console.log('FRIEND banner:', JSON.stringify(banner));
  check('친구 링크: 도전장 배너 문구', banner.text.includes(`태환님이 ${expected.score}% 멘헤라 영수증을 보냈습니다 — 나는 몇 %일까?`), banner.text);
  check('친구 링크: 친구 모드 홈 390×844 스크롤 없음', banner.scrollH <= banner.innerH + 1, `scrollH=${banner.scrollH}`);
  check('친구 링크: 가로 오버플로 0', banner.scrollW <= banner.innerW + 1);
  check('친구 링크: "나도 영수증 뽑기 시작" CTA', banner.cta.includes('나도 영수증 뽑기 시작') && banner.ctaH >= 44, banner.cta);
  await fpage.screenshot({ path: path.join(QA, 'friend-banner-mobile.png') });

  await fpage.click('#view-shared');
  await fpage.waitForSelector('.receipt');
  await fpage.evaluate(() => document.fonts.ready);
  await fpage.waitForTimeout(200);
  const sharedInfo = await fpage.evaluate(() => ({
    ribbon: document.querySelector('.shared-ribbon')?.textContent || '',
    score: document.querySelector('.score-num').textContent.replace(/\s+/g, ''),
    grade: document.querySelector('.grade-line').textContent.replace(/\s+/g, ' ').trim(),
    nick: document.querySelector('.meta-row .nick').textContent.trim(),
    panic: document.querySelector('.tp-quote').textContent.trim(),
    items: [...document.querySelectorAll('.item-val')].map((v) => v.textContent),
    receiptNo: document.querySelector('.meta-row .mono').textContent,
    scrollW: document.documentElement.scrollWidth,
    innerW: window.innerWidth,
  }));
  console.log('SHARED receipt:', JSON.stringify(sharedInfo));
  check('친구 링크: 보낸 사람 영수증 미리보기', sharedInfo.ribbon.includes('공유받은 영수증') && sharedInfo.score === `${expected.score}%` && sharedInfo.nick.includes('태환'), JSON.stringify(sharedInfo));
  const sharedNoShort = (sharedInfo.receiptNo.match(/#2026-\d{4}/) || [''])[0];
  check('친구 링크: 동일한 영수증 번호/항목', sharedNoShort === resDom.receiptNoShort && sharedInfo.items.join(',') === expected.metrics.map((m) => `${m}%`).join(','), `${sharedInfo.receiptNo} vs ${resDom.receiptNoShort}`);
  check('친구 링크: 공유 화면 가로 오버플로 0', sharedInfo.scrollW <= sharedInfo.innerW + 1);
  await fpage.screenshot({ path: path.join(QA, 'shared-receipt-mobile.png'), fullPage: true });

  await fpage.click('#accept-challenge');
  await fpage.waitForSelector('.q-card[data-q="0"]');
  const afterAccept = await fpage.evaluate(() => ({ title: document.querySelector('.q-title').textContent, url: location.href }));
  check('친구 링크: 도전 수락 → 바로 테스트 시작', afterAccept.title === QUESTIONS[0].title && !afterAccept.url.includes('?s='), JSON.stringify(afterAccept));
  await friendCtx.close();

  // ═══════════════════════════════════════════════════════════
  // 3) 악성 파라미터(XSS) 방어 확인
  // ═══════════════════════════════════════════════════════════
  const xssCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ko-KR' });
  const xpage = await xssCtx.newPage();
  const xssErrors = [];
  attachErrorLog(xpage, xssErrors);
  await xpage.goto(`${BASE}/?n=${encodeURIComponent('<img src=x onerror="window.__xss=1">')}&s=82&t=3&m=70-60-80-40-50&q=1&o=3`, { waitUntil: 'networkidle' });
  await xpage.waitForTimeout(300);
  const xss = await xpage.evaluate(() => ({ flag: window.__xss ?? null, imgs: document.querySelectorAll('.friend-banner img').length, bannerText: document.querySelector('.friend-banner')?.innerText || '' }));
  check('보안: 공유 파라미터 HTML 주입 차단', xss.flag === null && xss.imgs === 0, JSON.stringify(xss));
  await xssCtx.close();

  // ═══════════════════════════════════════════════════════════
  // 4) 데스크톱 1280×900 전체 플로우 (100% 등급)
  // ═══════════════════════════════════════════════════════════
  const desktopCtx = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    deviceScaleFactor: 1,
    locale: 'ko-KR',
    acceptDownloads: true,
  });
  await desktopCtx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE });
  const dpage = await desktopCtx.newPage();
  const desktopErrors = [];
  attachErrorLog(dpage, desktopErrors);
  allErrors.push({ scope: 'desktop', errors: desktopErrors });

  await dpage.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await dpage.evaluate(() => document.fonts.ready);
  await dpage.waitForTimeout(250);
  await dpage.screenshot({ path: path.join(QA, 'home-desktop.png') });
  await dpage.fill('#nick-input', '데스크톱 멘헤라');
  await dpage.click('#start-btn');
  await dpage.waitForSelector('.q-card[data-q="0"]');
  const dpicks = [3, 3, 3, 3, 3, 3, 3, 3, 3, 3];
  for (let i = 0; i < dpicks.length; i += 1) {
    await dpage.waitForSelector(`.q-card[data-q="${i}"]`);
    await dpage.click(`.q-card[data-q="${i}"] .opt[data-opt="${dpicks[i]}"]`);
  }
  await dpage.waitForSelector('.receipt');
  await dpage.evaluate(() => document.fonts.ready);
  await dpage.waitForTimeout(300);
  const dres = await dpage.evaluate(() => ({
    score: document.querySelector('.score-num').textContent.replace(/\s+/g, ''),
    grade: document.querySelector('.grade-line').textContent.replace(/\s+/g, ' ').trim(),
    stageW: document.querySelector('.stage').getBoundingClientRect().width,
    paperW: document.querySelector('.receipt').getBoundingClientRect().width,
    scrollW: document.documentElement.scrollWidth,
    innerW: window.innerWidth,
    scrollH: document.documentElement.scrollHeight,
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

  // 데스크톱에서도 PNG 저장 + 링크 복사 동작 확인
  const [ddl] = await Promise.all([dpage.waitForEvent('download', { timeout: 15000 }), dpage.click('#save-png')]);
  const dPath = path.join(QA, 'desktop-saved-story.png');
  await ddl.saveAs(dPath);
  const dsize = pngSize(dPath);
  check('데스크톱: PNG 저장 1080×1920', dsize.w === 1080 && dsize.h === 1920 && dsize.bytes > 20000, JSON.stringify(dsize));
  await dpage.click('#copy-link');
  await dpage.waitForTimeout(350);
  const dclip = await dpage.evaluate(() => navigator.clipboard.readText());
  const durl = new URL(dclip);
  check('데스크톱: 링크 복사 100%/t=4', durl.searchParams.get('s') === '100' && durl.searchParams.get('t') === '4' && durl.searchParams.get('n') === '데스크톱 멘헤라', dclip);
  await desktopCtx.close();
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
