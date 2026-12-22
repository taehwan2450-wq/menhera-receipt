import './styles.css';
import {
  QUESTIONS,
  METRICS,
  MODES,
  DISCLAIMER,
  computeResult,
  computeDuo,
  sanitizeNick,
  displayNick,
  formatDate,
  buildShareUrl,
  parseShareParams,
  barcodeBars,
  questionFor,
  modeInfo,
  buildStoryCopy,
} from './data.js';
import {
  storyBlob,
  duoStoryBlob,
  buildReceiptViewModel,
  buildDuoViewModel,
  ensureCanvasFonts,
} from './receiptCanvas.js';
import * as sound from './sound.js';

const app = document.getElementById('app');
const TOTAL = QUESTIONS.length;

const state = {
  screen: 'home',
  nick: '',
  mode: 'dating',
  qIndex: 0,
  answers: Array(TOTAL).fill(null),
  result: null,
  meta: null,
  friend: parseShareParams(window.location.search),
  challenger: null,
  tab: 'personal',
  fresh: false,
  busy: false,
  saving: false,
};

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/* ───────────────────────── 사운드 · 진동 ───────────────────────── */
let muteBtn = null;
function updateMuteButton() {
  if (!muteBtn) return;
  const muted = sound.isMuted();
  muteBtn.textContent = muted ? '🔇' : '🔊';
  muteBtn.setAttribute('aria-label', muted ? '소리 켜기' : '소리 끄기');
  muteBtn.setAttribute('aria-pressed', muted ? 'true' : 'false');
  muteBtn.classList.toggle('is-muted', muted);
}
function ensureMuteButton() {
  if (muteBtn) return;
  muteBtn = document.createElement('button');
  muteBtn.id = 'mute-toggle';
  muteBtn.type = 'button';
  muteBtn.className = 'mute-toggle';
  muteBtn.addEventListener('click', () => {
    const muted = sound.toggleMuted();
    updateMuteButton();
    if (!muted) {
      sound.unlockAudio();
      sound.playTick();
    }
    showToast(muted ? '소리 꺼짐 🔇' : '소리 켜짐 🔊');
  });
  document.body.appendChild(muteBtn);
  updateMuteButton();
}
// 첫 사용자 인터랙션에서 AudioContext 잠금 해제 (자동재생 정책 대응)
['pointerdown', 'touchstart', 'keydown'].forEach((ev) => {
  window.addEventListener(ev, () => sound.unlockAudio(), { passive: true });
});

/* ───────────────────────── 지뢰계 장식 조각 ───────────────────────── */
const useIcon = (name, cls = '') =>
  `<svg class="ic ${cls}" aria-hidden="true" focusable="false"><use href="#i-${name}"></use></svg>`;

// 상단 미니 스테이터스 바 — ♡ 03:17 AM · 읽씹 경보 ON · 배터리 4%
function statusBarHtml() {
  return `
    <div class="statusbar mono" aria-hidden="true">
      <span class="sb-cell sb-time">${useIcon('heart', 'ic-heart')}03:17 AM</span>
      <span class="sb-cell sb-alert"><i class="sb-led"></i>읽씹 경보 ON</span>
      <span class="sb-cell sb-bat">${useIcon('bat', 'ic-bat')}배터리 4%</span>
    </div>
    <div class="check-band" aria-hidden="true"></div>`;
}

function bowHtml(cls = '') {
  return `<div class="paper-ribbon ${cls}" aria-hidden="true"><svg viewBox="0 0 120 98" focusable="false"><use href="#i-bow"></use></svg></div>`;
}

function printerSlotHtml() {
  return `
    <div class="printer-slot" aria-hidden="true">
      <span class="slot-led"></span>
      <span class="slot-label mono">THERMAL 58mm · PRINTING</span>
      <span class="slot-led slot-led-2"></span>
    </div>`;
}

/* ───────────────────────── 토스트 ───────────────────────── */
let toastEl = null;
let toastTimer = 0;
function showToast(msg) {
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.className = 'toast';
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.remove('show'), 2400);
}

/* ───────────────────────── 모델 ───────────────────────── */
function currentVm() {
  return buildReceiptViewModel(state.result, {
    nick: state.nick,
    date: state.meta.date.full,
  });
}

function friendVm() {
  return buildReceiptViewModel(state.friend, {
    nick: state.friend.nick,
    date: state.friend.date ? state.friend.date.full : '',
  });
}

function currentDuoVm() {
  const duo = computeDuo(
    {
      nick: state.nick,
      score: state.result.score,
      grade: state.result.grade,
      metrics: state.result.metrics,
      mode: state.result.mode,
    },
    {
      nick: state.challenger.nick,
      score: state.challenger.score,
      grade: state.challenger.grade,
      metrics: state.challenger.metrics,
      mode: state.challenger.mode,
    }
  );
  return buildDuoViewModel(duo, { date: state.meta.date.full });
}

function buildMyShareUrl() {
  const base = `${window.location.origin}${window.location.pathname}`;
  return buildShareUrl(base, {
    nick: state.nick,
    score: state.result.score,
    gradeIdx: state.result.gradeIdx,
    metrics: state.result.metrics,
    top: state.result.top,
    date: state.meta.date,
    mode: state.result.mode,
  });
}

/* ───────────────────────── 조각 HTML ───────────────────────── */
function modePickerHtml() {
  const cur = modeInfo(state.mode);
  return `
    <div class="mode-picker" role="group" aria-label="관계 모드 선택">
      <div class="mode-picker-head">
        <span class="field-label">지금 우리 관계는? <em>모드 선택</em></span>
        <span class="field-count mono">MODE</span>
      </div>
      <div class="mode-grid">
        ${MODES.map(
          (m) => `
          <button type="button" class="mode-btn ${state.mode === m.key ? 'is-active' : ''}" data-mode="${m.key}" aria-pressed="${state.mode === m.key}">
            <span class="mode-emoji" aria-hidden="true">${m.emoji}</span><span>${esc(m.label)}</span>
          </button>`
        ).join('')}
      </div>
      <p class="mode-hint" id="mode-hint">${esc(cur.desc)}</p>
    </div>`;
}

function sampleHtml() {
  return `
    <div class="sample" aria-hidden="true">
      <div class="sample-row"><span>문항 수</span><span class="dots"></span><span class="v">10 Q</span></div>
      <div class="sample-row"><span>예상 소요</span><span class="dots"></span><span class="v">30 SEC</span></div>
      <div class="sample-row"><span>멘헤라 등급</span><span class="dots"></span><span class="v">5단계</span></div>
      <div class="sample-row total"><span>총점</span><span class="dots"></span><span class="v">0~100%</span></div>
    </div>`;
}

function friendBannerHtml(f) {
  return `
    <div class="friend-banner" role="region" aria-label="친구 도전장">
      <div class="fb-top">
        <span class="fb-kicker mono">FRIEND CHALLENGE</span>
        <span class="fb-pill mono">도전장 도착 · ${esc(f.modeLabel)}</span>
      </div>
      <p class="fb-text"><strong>${esc(f.nick)}</strong>님이 <strong class="fb-score">${f.score}%</strong> 멘헤라 영수증을 보냈습니다<br />— 나는 몇 %일까?</p>
      <div class="fb-actions">
        <button class="fb-preview" id="view-shared" type="button">보낸 사람 영수증 보기 <span aria-hidden="true">→</span></button>
        <span class="fb-mode mono">${esc(f.modeBadge)}</span>
      </div>
    </div>`;
}

function homeHtml() {
  const f = state.friend;
  return `
    <div class="stage home-stage ${f ? 'is-friend' : ''}">
      <div class="topline">※ ${esc(DISCLAIMER)}</div>
      ${f ? friendBannerHtml(f) : ''}
      <div class="paper-wrap">
        <article class="paper home-paper">
          ${bowHtml('ribbon-home')}
          <span class="paper-sparkle sparkle-a" aria-hidden="true">${useIcon('sparkle')}</span>
          <span class="paper-sparkle sparkle-b" aria-hidden="true">${useIcon('sparkle')}</span>
          ${statusBarHtml()}
          <header class="masthead">
            <div class="kicker">MENHERA RECEIPT · 2026</div>
            <div class="home-title-row">
              <h1 class="home-title" aria-label="연락 멘헤라 영수증">연락 멘헤라<br /><span>영수증</span></h1>
              <span class="title-heart" aria-hidden="true">${useIcon('heart')}</span>
              <div class="stamp home-stamp" aria-hidden="true">밈 테스트<br>진단 아님</div>
            </div>
            <p class="subtitle">카톡 답장 하나에 몇 번 흔들리는지<br>30초 만에 뽑아드립니다</p>
          </header>
          ${modePickerHtml()}
          ${f ? '' : sampleHtml()}
          <form class="nick-form" id="nick-form" autocomplete="off">
            <div class="field-head">
              <label class="field-label" for="nick-input">닉네임 <em>선택</em></label>
              <span class="field-count mono" id="nick-count">${Array.from(sanitizeNick(state.nick)).length}/12</span>
            </div>
            <input
              id="nick-input"
              name="nick"
              type="text"
              maxlength="12"
              placeholder="영수증에 찍힐 이름"
              value="${esc(state.nick)}"
              enterkeyhint="go"
              autocomplete="off"
            />
            <button type="submit" class="btn btn-primary btn-start" id="start-btn">
              <span>${f ? '나도 영수증 뽑기 시작' : '영수증 뽑기 시작'} <span class="arrow">→</span></span>
              <span class="btn-sub">10문항 · 약 30초 · 무료${f ? ' · 쌍방 케미까지' : ''}</span>
            </button>
          </form>
          <div class="home-meta"><span>로그인 없음</span><span>·</span><span>서버 전송 없음</span><span>·</span><span>결과 즉시 생성</span></div>
          <svg class="home-broken" viewBox="0 0 110 106" aria-hidden="true" focusable="false"><use href="#i-broken"></use></svg>
        </article>
      </div>
      <p class="under-note">인스타 스토리용 9:16 영수증 PNG로 저장하고 친구에게 도전장을 던져보세요</p>
    </div>`;
}

function quizHtml() {
  const rawQ = QUESTIONS[state.qIndex];
  const q = questionFor(rawQ, state.mode);
  const letters = ['A', 'B', 'C', 'D'];
  const segs = QUESTIONS.map((_, i) => {
    const cls = i < state.qIndex ? 'done' : i === state.qIndex ? 'now' : '';
    return `<span class="seg ${cls}"></span>`;
  }).join('');
  const chosen = state.answers[state.qIndex];
  const cur = modeInfo(state.mode);
  return `
    <div class="stage quiz-stage" data-mode="${state.mode}">
      <div class="topline">※ ${esc(DISCLAIMER)}</div>
      <div class="paper-wrap">
        <article class="paper quiz-paper">
          ${bowHtml('ribbon-quiz')}
          ${statusBarHtml()}
          <div class="quiz-top">
            <button type="button" class="back-btn" id="back-btn" ${state.qIndex === 0 ? 'disabled' : ''}>← 이전</button>
            <div class="quiz-count mono"><b>${String(state.qIndex + 1).padStart(2, '0')}</b> / ${TOTAL}</div>
          </div>
          <div class="quiz-modes" role="group" aria-label="관계 모드 변경">
            ${MODES.map(
              (m) => `
              <button type="button" class="quiz-mode-chip ${state.mode === m.key ? 'is-active' : ''}" data-mode="${m.key}" aria-pressed="${state.mode === m.key}">
                <span aria-hidden="true">${m.emoji}</span> ${esc(m.short)}
              </button>`
            ).join('')}
          </div>
          <div class="progress" role="progressbar" aria-valuemin="1" aria-valuemax="${TOTAL}" aria-valuenow="${state.qIndex + 1}" aria-label="진행 상황">
            ${segs}
          </div>
          <div class="q-card" data-q="${state.qIndex}">
            <div class="q-meta">
              <span class="q-no mono">Q.${String(q.id).padStart(2, '0')}</span>
              <span class="q-tag">${esc(q.tag)}</span>
              <span class="q-mode mono" id="quiz-mode-badge">${esc(cur.badge)}</span>
            </div>
            <h2 class="q-title">${esc(q.title)}</h2>
            <p class="q-hint">가장 솔직한 답을 골라줘 <span class="dim">(정답 없음)</span></p>
            <div class="options" role="group" aria-label="답변 선택">
              ${q.options
                .map(
                  (o, i) => `
                <button type="button" class="opt ${chosen === i ? 'selected' : ''}" data-opt="${i}" aria-pressed="${chosen === i}">
                  <span class="opt-key mono">${letters[i]}</span>
                  <span class="opt-text">${esc(o.text)}</span>
                  <span class="opt-chip ${i % 2 === 0 ? 'chip-heart' : 'chip-tear'}" aria-hidden="true">${i % 2 === 0 ? useIcon('heart') : useIcon('tear')}</span>
                </button>`
                )
                .join('')}
            </div>
          </div>
          <div class="check-band quiz-check" aria-hidden="true"></div>
          <div class="quiz-foot">재미로 보는 연애·연락 성향 밈 테스트 · 의학적 진단 아님</div>
        </article>
      </div>
    </div>`;
}

function receiptHtml({ vm, dateFull, shared = false, fresh = false }) {
  const grade = vm.grade;
  const isEmergency = vm.score >= 81;
  const mInfo = modeInfo(vm.mode);
  const gradeBadge = isEmergency
    ? `<div class="est-stamp ${fresh ? 'slam' : ''}" aria-hidden="true"><span class="est-top">LV.4 · 새벽 3시</span><strong>응급 진정 필요</strong><span class="est-sub">EMERGENCY · 밈 테스트</span></div>`
    : `<div class="grade-sticker ${fresh ? 'pop' : ''}" aria-hidden="true"><b>${esc(grade.level)}</b> · ${esc(grade.stamp)}</div>`;
  const bars = barcodeBars(`${vm.no}-${vm.score}`, 46)
    .map((b) => `<i style="width:${(b.w * 1.55).toFixed(1)}px;margin-right:${(b.gap * 1.4).toFixed(1)}px"></i>`)
    .join('');
  const traits = vm.traits || [];
  return `
    <div class="paper-wrap ${fresh ? 'print-fresh' : ''}">
      ${printerSlotHtml()}
      <article class="paper receipt" aria-label="연락 멘헤라 영수증">
        ${bowHtml('ribbon-receipt')}
        <span class="paper-sparkle sparkle-r" aria-hidden="true">${useIcon('sparkle')}</span>
        ${statusBarHtml()}
        <div class="r-badge-row">
          <span class="mode-badge mono" data-mode="${esc(vm.mode)}">${esc(vm.modeBadge || mInfo.badge)}</span>
          ${shared ? '<span class="shared-ribbon mono">FRIEND RECEIPT · 공유받은 영수증</span>' : '<span class="mode-name mono">' + esc(mInfo.label) + '</span>'}
        </div>
        <header class="r-head">
          <div class="kicker">MENHERA RECEIPT · 2026</div>
          <h1 class="r-title">연락 멘헤라 영수증</h1>
          <p class="r-sub">카톡 답장 하나에 몇 번 흔들리는지 30초 만에 뽑아드립니다</p>
        </header>
        <hr class="dash" />
        <div class="r-meta">
          <div class="meta-row">
            <span class="mono">RECEIPT NO. ${esc(vm.no)}</span>
            <span class="meta-date">발급 ${esc(dateFull || '오늘')}</span>
          </div>
          <div class="meta-row">
            <span class="nick">닉네임 · ${esc(vm.nick)}</span>
            <span class="dim">10문항 · 30초 컷</span>
          </div>
        </div>
        <hr class="dash" />
        <section class="score-block ${isEmergency ? 'is-emergency' : ''}" aria-label="멘헤라 지수 ${vm.score}%">
          <div class="score-label">멘헤라 지수</div>
          <svg class="bh-sticker" viewBox="0 0 110 106" aria-hidden="true" focusable="false"><use href="#i-broken"></use></svg>
          <div class="score-num">${vm.score}<span>%</span></div>
          <div class="stamp r-stamp" aria-hidden="true">밈 테스트<br>진단 아님</div>
          <div class="grade-line"><span class="grade-level">${esc(grade.level)}</span> · ${esc(grade.name)}</div>
          <div class="grade-tag">${esc(vm.tagline || grade.tagline)}</div>
          ${gradeBadge}
        </section>
        <hr class="dash" />
        <section class="items" aria-label="상세 항목">
          <div class="items-head"><span>상세 항목</span><span class="dim">100점 만점</span></div>
          <ul>
            ${METRICS.map(
              (m, i) => `<li class="item-row"><span class="item-name">${esc(m.name)}</span><span class="dots"></span><span class="item-val">${vm.metrics[i]}%</span></li>`
            ).join('')}
          </ul>
        </section>
        <hr class="dash" />
        <section class="top-panic" aria-label="최대 발작 버튼 TOP 1">
          <div class="tp-head"><span class="tp-badge mono">TOP 1</span><span class="tp-label">최대 발작 버튼</span></div>
          <blockquote class="tp-quote">“${esc(vm.top.panic)}”</blockquote>
          <div class="tp-context">Q.${String(vm.top.qIndex + 1).padStart(2, '0')} · ${esc(vm.top.qTag)} — ${esc(vm.top.qTitle)}</div>
        </section>
        <hr class="dash" />
        <section class="rx" aria-label="응급 진정 처방 3줄">
          <div class="rx-head"><h2>${esc(mInfo.short)} 맞춤 응급 진정 처방 3줄</h2><span class="dim">지금 바로 해보기</span></div>
          <ol>
            ${vm.prescription.map((line, i) => `<li><span class="rx-num mono">0${i + 1}</span><span>${esc(line)}</span></li>`).join('')}
          </ol>
        </section>
        <hr class="dash" />
        <section class="meme" aria-label="밈 별명과 카톡 특징">
          <div class="tp-head"><span class="tp-badge mono">MEME ID</span><span class="tp-label">이 사람 밈 별명</span></div>
          <div class="meme-name">${esc(vm.meme)}</div>
          <p class="meme-roast">${esc(vm.roast)}</p>
          <div class="meme-traits-head">이 사람 카톡 특징 3줄</div>
          <ul class="meme-traits">
            ${traits.map((t, i) => `<li><span class="meme-k mono">0${i + 1}</span><span>${esc(t)}</span></li>`).join('')}
          </ul>
        </section>
        <hr class="dash" />
        <div class="pix-row" aria-hidden="true">
          <span class="pix">READ 1</span>
          <span class="pix pix-hot">NO REPLY…</span>
          <span class="pix">AM 03:17</span>
          <span class="pix">BAT 3%</span>
        </div>
        <div class="barcode" aria-hidden="true">${bars}</div>
        <div class="barcode-num mono">${esc(vm.no.replace('#', ''))}-${vm.score}</div>
        <div class="tip">
          <div class="tip-label">오늘의 팁</div>
          <p>${esc(vm.tip)}</p>
        </div>
        <hr class="dash tip-dash" />
        <div class="check-band check-foot" aria-hidden="true"></div>
        <footer class="r-foot">
          <p>재미로 보는 연애·연락 성향 밈 테스트입니다</p>
          <p class="dim">(의학적 진단 아님) · 교환·환불 대상 아님 ㅎ</p>
        </footer>
      </article>
    </div>`;
}

function tabsHtml(tab) {
  return `
    <div class="result-tabs" role="tablist" aria-label="영수증 선택">
      <button type="button" role="tab" class="rtab ${tab === 'personal' ? 'is-active' : ''}" id="tab-personal" aria-selected="${tab === 'personal'}" data-tab="personal">내 영수증</button>
      <button type="button" role="tab" class="rtab ${tab === 'duo' ? 'is-active' : ''}" id="tab-duo" aria-selected="${tab === 'duo'}" data-tab="duo">💞 쌍방 케미 영수증</button>
    </div>`;
}

function duoTeaserCardHtml() {
  const c = state.challenger;
  return `
    <button type="button" class="duo-teaser" id="open-duo-tab" aria-label="쌍방 케미 영수증 보기">
      <span class="dt-kicker mono">💞 DUO CHEMISTRY READY</span>
      <span class="dt-title">${esc(c.nick)}님과의 쌍방 케미 영수증 도착!</span>
      <span class="dt-desc">${esc(c.nick)} ${c.score}% × 나 ${state.result.score}% · 케미 등급 확인하고 1080×1920 스토리 PNG 저장하기 →</span>
    </button>`;
}

function couponHtml() {
  return `
    <button type="button" class="coupon" id="open-upsell" aria-haspopup="dialog">
      <div class="coupon-top">
        <span class="coupon-kicker mono">NEXT RECEIPT · COMING SOON</span>
        <span class="coupon-price">990원</span>
      </div>
      <div class="coupon-title">커플 쌍방 멘헤라 궁합 리포트</div>
      <div class="coupon-desc">쌍방 지수 비교 · 서로의 발작 버튼 · 화해 주파수 궁합</div>
      <div class="coupon-cta">990원 · 출시 알림 받기 →</div>
    </button>`;
}

function personalResultHtml(vm, fresh) {
  const hasDuo = !!state.challenger;
  const storyCopy = buildStoryCopy({
    nick: vm.nick,
    score: vm.score,
    grade: vm.grade,
    mode: vm.mode,
    tagline: vm.tagline,
    meme: vm.meme,
    roast: vm.roast,
    url: buildMyShareUrl(),
  });
  return `
    ${receiptHtml({ vm, dateFull: state.meta.date.full, fresh })}
    ${hasDuo ? duoTeaserCardHtml() : ''}
    <section class="actions" aria-label="영수증 저장 및 공유">
      <div class="actions-cap mono">SAVE · SHARE · RETRY</div>
      <button type="button" class="btn btn-save" id="save-png">
        <span>영수증 이미지 저장 (PNG)</span>
        <span class="btn-sub">1080×1920 · 인스타 스토리용</span>
      </button>
      <button type="button" class="btn btn-outline" id="copy-link">
        <span>내 닉네임 넣고 친구/연인 도전장 만들기</span>
        <span class="btn-sub">쌍방 케미 링크 복사 · 닉네임 비워도 OK</span>
      </button>
      <button type="button" class="btn btn-text" id="retry-btn">다시 뽑기 ↺</button>
    </section>
    <section class="share-copy" aria-label="인스타 스토리·스레드 복붙 멘트">
      <div class="sc-head">
        <span class="sc-kicker mono">STORY / THREADS COPY</span>
        <span class="sc-title">인스타 스토리·스레드 복붙 멘트</span>
      </div>
      <pre class="sc-text" id="story-copy-text">${esc(storyCopy)}</pre>
      <button type="button" class="btn btn-outline btn-copy-story" id="copy-story">멘트 복사</button>
    </section>
    ${couponHtml()}
    <p class="under-note">영수증을 인스타 스토리에 올리고 친구에게 도전장을 던져보세요 · 아래 궁합 리포트는 출시 알림용 미리보기예요</p>`;
}

function duoCardHtml(fresh = false) {
  const dvm = currentDuoVm();
  const chem = dvm.chemistry;
  const bars = barcodeBars(`${dvm.no}-${dvm.a.score}${dvm.b.score}`, 46)
    .map((b) => `<i style="width:${(b.w * 1.55).toFixed(1)}px;margin-right:${(b.gap * 1.4).toFixed(1)}px"></i>`)
    .join('');
  return `
    <div class="paper-wrap ${fresh ? 'print-fresh' : ''}">
      ${printerSlotHtml()}
      <article class="paper receipt duo-receipt" id="duo-card" aria-label="쌍방 케미 영수증">
        ${bowHtml('ribbon-receipt')}
        <span class="paper-sparkle sparkle-r" aria-hidden="true">${useIcon('sparkle')}</span>
        ${statusBarHtml()}
        <div class="r-badge-row">
          <span class="mode-badge mono" data-mode="duo">MODE: ${esc(dvm.modeCombo.label)}</span>
          <span class="shared-ribbon mono">DUO RECEIPT · 쌍방 케미</span>
        </div>
        <header class="r-head">
          <div class="kicker">DUO CHEMISTRY RECEIPT · 2026</div>
          <h1 class="r-title">쌍방 케미 영수증</h1>
          <p class="r-sub">우리는 서로를 몇 % 흔드는 사이일까 · 재미로 보는 밈 테스트</p>
        </header>
        <hr class="dash" />
        <section class="duo-vs" aria-label="두 사람 점수 비교">
          <div class="duo-side duo-me">
            <span class="duo-mode mono">${esc(dvm.a.modeBadge)}</span>
            <div class="duo-who">나 · ${esc(dvm.a.nick)}</div>
            <div class="duo-score">${dvm.a.score}<span>%</span></div>
            <div class="duo-grade">${esc(dvm.a.grade.level)} ${esc(dvm.a.grade.name)}</div>
          </div>
          <div class="duo-vs-mark" aria-hidden="true">
            <span class="dvm-heart">${useIcon('heart')}</span>
            <b class="mono">VS</b>
          </div>
          <div class="duo-side duo-them">
            <span class="duo-mode mono">${esc(dvm.b.modeBadge)}</span>
            <div class="duo-who">상대 · ${esc(dvm.b.nick)}</div>
            <div class="duo-score">${dvm.b.score}<span>%</span></div>
            <div class="duo-grade">${esc(dvm.b.grade.level)} ${esc(dvm.b.grade.name)}</div>
          </div>
        </section>
        <div class="duo-diff">점수 차이 <b>${dvm.diff}%p</b> · 평균 <b>${dvm.avg}%</b></div>
        <hr class="dash" />
        <section class="duo-chem" aria-label="쌍방 케미 등급">
          <div class="tp-head"><span class="tp-badge mono">CHEMISTRY</span><span class="tp-label">쌍방 케미 등급</span></div>
          <div class="chem-name">${esc(chem.name)}</div>
          <div class="chem-tag">${esc(chem.tag)}</div>
          <p class="chem-desc">${esc(chem.desc)}</p>
          <div class="chem-combo"><span class="cc-label mono">모드 조합</span> <b>${esc(dvm.modeCombo.label)}</b> — ${esc(dvm.modeCombo.note)}</div>
        </section>
        <hr class="dash" />
        <section class="duo-metrics" aria-label="5개 지표 1:1 비교">
          <div class="items-head">
            <span>5개 지표 1:1 비교</span>
            <span class="dim duo-legend"><i class="lg lg-me"></i>나 ${esc(dvm.a.nick)} · <i class="lg lg-them"></i>상대 ${esc(dvm.b.nick)}</span>
          </div>
          <ul>
            ${dvm.metrics
              .map(
                (m) => `
              <li class="duo-metric">
                <div class="dm-top">
                  <span class="dm-name">${esc(m.name)}</span>
                  <span class="dm-vals"><b class="dm-me">나 ${m.mine}%</b> · <b class="dm-them">상대 ${m.theirs}%</b></span>
                </div>
                <div class="dm-bar dm-bar-me"><span style="width:${Math.max(4, m.mine)}%"></span></div>
                <div class="dm-bar dm-bar-them"><span style="width:${Math.max(4, m.theirs)}%"></span></div>
              </li>`
              )
              .join('')}
          </ul>
        </section>
        <hr class="dash" />
        <section class="rx duo-rx" aria-label="한 줄 처방전">
          <div class="rx-head"><h2>한 줄 처방전</h2><span class="dim">지금 바로 해보기</span></div>
          <p class="duo-rx-line">${esc(dvm.line)}</p>
        </section>
        <hr class="dash" />
        <div class="pix-row" aria-hidden="true">
          <span class="pix">DUO MODE</span>
          <span class="pix pix-hot">NO REPLY…</span>
          <span class="pix">AM 03:17</span>
          <span class="pix">BAT 3%</span>
        </div>
        <div class="barcode" aria-hidden="true">${bars}</div>
        <div class="barcode-num mono">${esc(dvm.no.replace('#', ''))}-${dvm.diff}</div>
        <div class="check-band check-foot" aria-hidden="true"></div>
        <footer class="r-foot">
          <p>재미로 보는 연애·연락 성향 밈 테스트입니다</p>
          <p class="dim">(의학적 진단 아님) · 쌍방 케미는 재미로만 봐주세요 ㅎ</p>
        </footer>
      </article>
    </div>
    <section class="actions" aria-label="쌍방 케미 저장 및 공유">
      <div class="actions-cap mono">DUO STORY · SAVE · SHARE</div>
      <button type="button" class="btn btn-save" id="save-duo-png">
        <span>쌍방 케미 스토리 저장 (PNG)</span>
        <span class="btn-sub">1080×1920 · 인스타 스토리 바로 업로드</span>
      </button>
      <button type="button" class="btn btn-outline" id="copy-duo-link">내 도전장 링크 복사</button>
      <button type="button" class="btn btn-text" id="tab-back-personal">← 내 영수증 보기</button>
    </section>
    <p class="under-note">${esc(dvm.a.nick)} × ${esc(dvm.b.nick)} · 점수 차이 ${dvm.diff}%p · ${esc(chem.name)}</p>`;
}

function resultHtml() {
  const vm = currentVm();
  const hasDuo = !!state.challenger;
  const tab = hasDuo ? state.tab : 'personal';
  return `
    <div class="stage result-stage ${state.fresh ? 'is-fresh' : ''}" data-mode="${esc(vm.mode)}">
      <div class="topline">※ ${esc(DISCLAIMER)}</div>
      ${hasDuo ? tabsHtml(tab) : ''}
      ${tab === 'duo' ? duoCardHtml(state.fresh) : personalResultHtml(vm, state.fresh)}
    </div>`;
}

function sharedHtml() {
  const vm = friendVm();
  const f = state.friend;
  return `
    <div class="stage result-stage">
      <div class="topline">※ ${esc(DISCLAIMER)}</div>
      ${receiptHtml({ vm, dateFull: f.date ? f.date.full : '공유 도착', shared: true })}
      <section class="actions" aria-label="도전 참여">
        <div class="actions-cap mono">CHALLENGE ACCEPTED?</div>
        <button type="button" class="btn btn-primary" id="accept-challenge">
          <span>나도 멘헤라 영수증 뽑기 <span class="arrow">→</span></span>
          <span class="btn-sub">10문항 · 약 30초 · 무료 · 끝나면 쌍방 케미 자동 비교</span>
        </button>
        <button type="button" class="btn btn-outline" id="shared-back">← 처음으로</button>
      </section>
      <p class="under-note">${esc(f.nick)}님의 도전장을 받았어요. 나는 몇 %인지 뽑아보고 쌍방 케미까지 확인해 보세요.</p>
    </div>`;
}

/* ───────────────────────── 렌더 & 바인딩 ───────────────────────── */
function render() {
  if (state.screen === 'home') {
    app.innerHTML = homeHtml();
    bindHome();
  } else if (state.screen === 'quiz') {
    app.innerHTML = quizHtml();
    bindQuiz();
  } else if (state.screen === 'result') {
    app.innerHTML = resultHtml();
    bindResult();
    state.fresh = false;
  } else if (state.screen === 'shared') {
    app.innerHTML = sharedHtml();
    bindShared();
  }
  window.scrollTo(0, 0);
}

function startQuiz() {
  if (state.friend) {
    // 도전장으로 들어온 사람의 상대 정보는 쌍방 케미를 위해 보관하고, 주소창의 공유 파라미터만 정리
    state.challenger = state.friend;
    try {
      window.history.replaceState(null, '', window.location.pathname);
    } catch {
      /* ignore */
    }
    state.friend = null;
  }
  state.answers = Array(TOTAL).fill(null);
  state.qIndex = 0;
  state.result = null;
  state.meta = null;
  state.tab = 'personal';
  state.screen = 'quiz';
  render();
}

function finishQuiz() {
  state.result = computeResult(state.answers, state.mode);
  state.meta = {
    nick: displayNick(state.nick),
    date: formatDate(new Date()),
  };
  state.screen = 'result';
  state.tab = 'personal';
  state.fresh = true;
  render();
  ensureCanvasFonts();
  // 감열지 출력음(지이이잉) → 도장 쿵! + 진동
  sound.playResultSequence({ staggerMs: 980 });
}

function bindHome() {
  const form = document.getElementById('nick-form');
  const input = document.getElementById('nick-input');
  const count = document.getElementById('nick-count');
  input.addEventListener('input', () => {
    state.nick = input.value;
    count.textContent = `${Array.from(sanitizeNick(input.value)).length}/12`;
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    state.nick = sanitizeNick(input.value);
    sound.unlockAudio();
    startQuiz();
  });
  const hint = document.getElementById('mode-hint');
  app.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = modeInfo(btn.dataset.mode).key;
      if (state.mode === next) return;
      state.mode = next;
      app.querySelectorAll('.mode-btn').forEach((b) => {
        const on = b.dataset.mode === state.mode;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      if (hint) hint.textContent = modeInfo(state.mode).desc;
      sound.unlockAudio();
      sound.playTickFeedback();
    });
  });
  const viewShared = document.getElementById('view-shared');
  if (viewShared) {
    viewShared.addEventListener('click', () => {
      state.screen = 'shared';
      render();
    });
  }
}

function bindQuiz() {
  const back = document.getElementById('back-btn');
  back.addEventListener('click', () => {
    if (state.busy || state.qIndex === 0) return;
    state.qIndex -= 1;
    render();
  });
  app.querySelectorAll('.quiz-mode-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      if (state.busy) return;
      const next = modeInfo(chip.dataset.mode).key;
      if (state.mode === next) return;
      state.mode = next;
      sound.unlockAudio();
      sound.playTickFeedback();
      render();
    });
  });
  app.querySelectorAll('.opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (state.busy) return;
      state.busy = true;
      sound.unlockAudio();
      sound.playTickFeedback();
      const idx = Number(btn.dataset.opt);
      btn.classList.add('selected');
      btn.setAttribute('aria-pressed', 'true');
      app.querySelectorAll('.opt').forEach((b) => {
        if (b !== btn) b.disabled = true;
      });
      window.setTimeout(() => {
        state.answers[state.qIndex] = idx;
        state.busy = false;
        if (state.qIndex >= TOTAL - 1) {
          finishQuiz();
        } else {
          state.qIndex += 1;
          render();
        }
      }, 190);
    });
  });
}

async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    ta.style.top = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 8000);
}

async function handleSave() {
  if (state.saving) return;
  state.saving = true;
  const btn = document.getElementById('save-png');
  const original = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = '영수증 굽는 중…';
  try {
    const vm = currentVm();
    const blob = await storyBlob(vm);
    const safeNick = (vm.nick || 'anon').replace(/[\\/:*?"<>|\s]/g, '_');
    triggerDownload(blob, `menhera-receipt-${safeNick}-${vm.score}.png`);
    showToast('영수증 PNG 저장 완료! (1080×1920)');
  } catch (err) {
    console.error(err);
    showToast('이미지 생성에 실패했어요. 잠시 후 다시 시도해 주세요.');
  } finally {
    state.saving = false;
    if (document.body.contains(btn)) {
      btn.disabled = false;
      btn.innerHTML = original;
    }
  }
}

async function handleSaveDuo() {
  if (state.saving) return;
  state.saving = true;
  const btn = document.getElementById('save-duo-png');
  const original = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = '쌍방 케미 영수증 굽는 중…';
  try {
    const dvm = currentDuoVm();
    const blob = await duoStoryBlob(dvm);
    const safeNick = (dvm.a.nick || 'anon').replace(/[\\/:*?"<>|\s]/g, '_');
    triggerDownload(blob, `menhera-duo-${safeNick}-${dvm.a.score}-vs-${dvm.b.score}.png`);
    showToast('쌍방 케미 스토리 PNG 저장 완료! (1080×1920)');
  } catch (err) {
    console.error(err);
    showToast('이미지 생성에 실패했어요. 잠시 후 다시 시도해 주세요.');
  } finally {
    state.saving = false;
    if (document.body.contains(btn)) {
      btn.disabled = false;
      btn.innerHTML = original;
    }
  }
}

async function handleCopy() {
  if (!state.result) return;
  const url = buildMyShareUrl();
  const ok = await copyText(url);
  showToast(ok ? '도전장 링크 복사 완료! 친구한테 던져보세요' : '링크 복사에 실패했어요. 주소창의 링크를 복사해 주세요');
}

async function handleCopyStory() {
  if (!state.result) return;
  const vm = currentVm();
  const pre = document.getElementById('story-copy-text');
  const text = pre ? pre.textContent : buildStoryCopy({
    nick: vm.nick,
    score: vm.score,
    grade: vm.grade,
    mode: vm.mode,
    tagline: vm.tagline,
    meme: vm.meme,
    roast: vm.roast,
    url: buildMyShareUrl(),
  });
  const ok = await copyText(text);
  showToast(ok ? '스토리 멘트 복사 완료! 인스타에 붙여넣어 보세요' : '멘트 복사에 실패했어요. 위 글을 길게 눌러 복사해 주세요');
}

function switchTab(tab) {
  if (state.tab === tab) return;
  state.tab = tab;
  state.fresh = false;
  sound.playTick();
  render();
}

function bindResult() {
  const hasDuo = !!state.challenger;
  if (hasDuo) {
    document.getElementById('tab-personal').addEventListener('click', () => switchTab('personal'));
    document.getElementById('tab-duo').addEventListener('click', () => switchTab('duo'));
    const openDuo = document.getElementById('open-duo-tab');
    if (openDuo) openDuo.addEventListener('click', () => switchTab('duo'));
  }
  if (state.tab === 'duo') {
    document.getElementById('save-duo-png').addEventListener('click', handleSaveDuo);
    document.getElementById('copy-duo-link').addEventListener('click', handleCopy);
    document.getElementById('tab-back-personal').addEventListener('click', () => switchTab('personal'));
    return;
  }
  document.getElementById('save-png').addEventListener('click', handleSave);
  document.getElementById('copy-link').addEventListener('click', handleCopy);
  const copyStory = document.getElementById('copy-story');
  if (copyStory) copyStory.addEventListener('click', handleCopyStory);
  document.getElementById('retry-btn').addEventListener('click', () => {
    state.answers = Array(TOTAL).fill(null);
    state.qIndex = 0;
    state.result = null;
    state.meta = null;
    state.tab = 'personal';
    state.screen = 'quiz';
    render();
  });
  document.getElementById('open-upsell').addEventListener('click', openUpsell);
}

function bindShared() {
  document.getElementById('accept-challenge').addEventListener('click', () => {
    sound.unlockAudio();
    startQuiz();
  });
  document.getElementById('shared-back').addEventListener('click', () => {
    state.screen = 'home';
    render();
  });
}

/* ───────────────────────── 990원 업셀 미리보기 모달 ───────────────────────── */
function openUpsell() {
  if (document.querySelector('.modal-backdrop')) return;
  if (toastEl) toastEl.classList.remove('show');
  const opener = document.activeElement;
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="upsell-title" tabindex="-1">
      <button type="button" class="modal-x" aria-label="닫기">✕</button>
      <div class="kicker">COMING SOON · 990원</div>
      <h2 id="upsell-title">커플 쌍방<br>멘헤라 궁합 리포트</h2>
      <p class="modal-desc">두 사람의 영수증을 나란히 찍어<br>“우리가 서로를 얼마나 흔드는지” 한 장으로 뽑아드려요.</p>
      <ul class="modal-list">
        <li>쌍방 멘헤라 지수 나란히 비교</li>
        <li>서로의 최대 발작 버튼 TOP 3</li>
        <li>화해 주파수 궁합 (장문형 vs 쿨형)</li>
        <li>커플용 응급 진정 처방 3줄</li>
      </ul>
      <hr class="dash" />
      <div id="notify-form-wrap">
        <form id="notify-form" autocomplete="off">
          <div class="field-head">
            <label class="field-label" for="notify-contact">이메일 또는 카톡 ID <em>선택</em></label>
          </div>
          <input id="notify-contact" type="text" maxlength="40" placeholder="출시되면 여기로 알려드릴게요" />
          <button class="btn btn-primary" type="submit" id="notify-submit">출시 알림 받기</button>
        </form>
        <p class="modal-note">지금은 결제가 진행되지 않아요 · 출시 알림 수요 확인용 미리보기</p>
      </div>
      <div class="modal-success" id="notify-success" hidden>
        신청 완료! 출시되면 가장 먼저 알려드릴게요
        <span>데모 화면이며 실제 결제·발송은 없어요</span>
      </div>
    </div>`;
  document.body.appendChild(backdrop);
  const modal = backdrop.querySelector('.modal');

  const onKey = (e) => {
    if (e.key === 'Escape') close();
  };
  function close() {
    document.removeEventListener('keydown', onKey);
    backdrop.remove();
    if (opener && typeof opener.focus === 'function') opener.focus();
  }
  document.addEventListener('keydown', onKey);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  backdrop.querySelector('.modal-x').addEventListener('click', close);
  backdrop.querySelector('#notify-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = backdrop.querySelector('#notify-contact');
    const contact = input.value.trim().slice(0, 40);
    try {
      const list = JSON.parse(window.localStorage.getItem('menhera_waitlist') || '[]');
      list.push({ contact, at: new Date().toISOString() });
      window.localStorage.setItem('menhera_waitlist', JSON.stringify(list));
    } catch {
      /* 저장 실패해도 데모 성공 화면은 보여줌 */
    }
    backdrop.querySelector('#notify-form-wrap').hidden = true;
    backdrop.querySelector('#notify-success').hidden = false;
    showToast('출시 알림 신청 완료! (데모 · 실제 결제 없음)');
  });
  modal.focus();
}

/* ───────────────────────── 시작 ───────────────────────── */
ensureMuteButton();
render();
