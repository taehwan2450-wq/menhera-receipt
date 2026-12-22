// 인스타 스토리용 1080×1920 영수증 PNG 생성 (HTML5 Canvas, 100% 클라이언트)
// 지뢰계 × 새벽 3시 카톡 × 핑크·블랙 감열지 영수증
import { METRICS, barcodeBars, displayNick, receiptNo, normalizeMode, modeInfo } from './data.js';

const C = {
  bg0: '#140A10',
  bg1: '#1F0E18',
  bg2: '#2B1020',
  paper: '#FFF2F6',
  paper2: '#FFE8F0',
  paper3: '#FFFAFC',
  ink: '#180C12',
  soft: '#5C3949',
  faint: '#7F5668',
  hot: '#FF3E7F',
  hot2: '#FF6B9D',
  hot3: '#FFA6C4',
  hotDeep: '#D4175C',
  hotInk: '#C4124F',
  black: '#12070D',
};

const SANS = '"Noto Sans KR", "Noto Sans CJK KR", "Malgun Gothic", sans-serif';
const MONO = '"IBM Plex Mono", "Noto Sans Mono CJK KR", Consolas, monospace';

export const STORY_W = 1080;
export const STORY_H = 1920;

function font(weight, size, family = SANS) {
  return `${weight} ${size}px ${family}`;
}

function dashed(ctx, x1, x2, y, color = C.ink, width = 2.6) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash([11, 9]);
  ctx.beginPath();
  ctx.moveTo(x1, y + 0.5);
  ctx.lineTo(x2, y + 0.5);
  ctx.stroke();
  ctx.restore();
}

function wrapLines(ctx, text, maxWidth, maxLines = 2) {
  const words = String(text).split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(next).width <= maxWidth || !cur) {
      cur = next;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    let last = kept[maxLines - 1];
    while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) {
      last = last.slice(0, -1);
    }
    kept[maxLines - 1] = `${last.trim()}…`;
    return kept;
  }
  return lines;
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/* ─────────── 배경 (딥 버건디-블랙 · 도트 · 글로우) ─────────── */
function drawBackdrop(ctx, W, H) {
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#170B12');
  bg.addColorStop(0.46, C.bg0);
  bg.addColorStop(1, C.bg1);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const glow = (cx, cy, r, rgb, a) => {
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, `rgba(${rgb},${a})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  };
  glow(950, 60, 640, '255,62,127', 0.38);
  glow(40, 1860, 700, '164,28,102', 0.42);
  glow(540, 960, 520, '255,110,160', 0.1);

  // 도트 격자
  ctx.save();
  ctx.fillStyle = 'rgba(255,186,210,0.14)';
  for (let y = 18; y < H; y += 36) {
    for (let x = 18; x < W; x += 36) {
      ctx.beginPath();
      ctx.arc(x, y, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // 옅은 스캔라인
  ctx.fillStyle = 'rgba(255,255,255,0.018)';
  for (let y = 0; y < H; y += 5) ctx.fillRect(0, y, W, 1);
  ctx.restore();
}

function drawSparkle(ctx, cx, cy, r, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx + r * 0.18, cy - r * 0.18, cx + r, cy);
  ctx.quadraticCurveTo(cx + r * 0.18, cy + r * 0.18, cx, cy + r);
  ctx.quadraticCurveTo(cx - r * 0.18, cy + r * 0.18, cx - r, cy);
  ctx.quadraticCurveTo(cx - r * 0.18, cy - r * 0.18, cx, cy - r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function heartPath(ctx, cx, cy, size) {
  // size = 전체 너비
  const s = size / 24;
  ctx.save();
  ctx.translate(cx - 12 * s, cy - 12 * s);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(12, 21.2);
  ctx.bezierCurveTo(4.4, 15.9, 1.8, 11.4, 1.8, 7.9);
  ctx.bezierCurveTo(1.8, 4.5, 4.4, 2.2, 7.4, 2.2);
  ctx.bezierCurveTo(9.2, 2.2, 10.9, 3.2, 12, 4.8);
  ctx.bezierCurveTo(13.1, 3.2, 14.8, 2.2, 16.6, 2.2);
  ctx.bezierCurveTo(19.6, 2.2, 22.2, 4.5, 22.2, 7.9);
  ctx.bezierCurveTo(22.2, 11.4, 19.6, 15.9, 12, 21.2);
  ctx.closePath();
  ctx.restore();
}

function drawHeart(ctx, cx, cy, size, color, outline = null, rot = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.translate(-cx, -cy);
  heartPath(ctx, cx, cy, size);
  ctx.fillStyle = color;
  ctx.fill();
  if (outline) {
    ctx.strokeStyle = outline;
    ctx.lineWidth = Math.max(2, size * 0.1);
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  ctx.restore();
}

/* ─────────── 종이 질감 · 레이스 · 체크 패턴 ─────────── */
function drawPaperGrain(ctx, x, y, w, h) {
  let seed = 135792468;
  const rnd = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  ctx.save();
  for (let i = 0; i < 520; i += 1) {
    const px = x + rnd() * w;
    const py = y + rnd() * h;
    const r = 0.7 + rnd() * 1.7;
    ctx.fillStyle = rnd() > 0.45 ? 'rgba(24,12,18,0.035)' : 'rgba(255,255,255,0.3)';
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawGingham(ctx, x, y, w, h, step = 12) {
  ctx.save();
  ctx.fillStyle = '#FFD3E3';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(255,62,127,0.62)';
  for (let gx = x; gx < x + w; gx += step * 2) {
    ctx.fillRect(gx, y, Math.min(step, x + w - gx), h);
  }
  ctx.fillStyle = 'rgba(255,62,127,0.3)';
  for (let gy = y; gy < y + h; gy += step) {
    ctx.fillRect(x, gy, w, Math.min(step / 2, y + h - gy));
  }
  ctx.restore();
}

function drawLace(ctx, x1, x2, y, dir) {
  // dir = -1: 위로 송곳니(상단 레이스), +1: 아래로(하단 레이스)
  const r = 18;
  ctx.save();
  for (let x = x1; x < x2; x += r * 2) {
    const cx = x + r;
    const rr = Math.min(r, (x2 - x) / 1);
    ctx.beginPath();
    if (dir < 0) ctx.arc(cx, y, rr, Math.PI, Math.PI * 2);
    else ctx.arc(cx, y, rr, 0, Math.PI);
    ctx.closePath();
    ctx.fillStyle = C.paper;
    ctx.fill();
    ctx.strokeStyle = C.hot;
    ctx.lineWidth = 3.2;
    ctx.stroke();
    // 레이스 구멍(아일렛)
    ctx.beginPath();
    ctx.arc(cx, y + dir * 10, 3.4, 0, Math.PI * 2);
    ctx.fillStyle = C.hot3;
    ctx.fill();
  }
  ctx.restore();
}

/* ─────────── 리본 · 깨진 하트 + 반창고 ─────────── */
function drawBow(ctx, cx, cy, width, rot) {
  const s = width / 120;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.scale(s, s);
  ctx.translate(-60, -49);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const strokeInk = (w) => {
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = w;
    ctx.stroke();
  };
  // 오른쪽 꼬리
  ctx.beginPath();
  ctx.moveTo(64, 46);
  ctx.bezierCurveTo(74, 60, 80, 76, 85, 92);
  ctx.lineTo(70, 86);
  ctx.lineTo(64, 96);
  ctx.lineTo(55, 52);
  ctx.closePath();
  ctx.fillStyle = C.hotDeep;
  ctx.fill();
  strokeInk(4.2);
  // 왼쪽 꼬리
  ctx.beginPath();
  ctx.moveTo(56, 46);
  ctx.bezierCurveTo(46, 60, 40, 76, 35, 92);
  ctx.lineTo(50, 86);
  ctx.lineTo(56, 96);
  ctx.lineTo(65, 52);
  ctx.closePath();
  ctx.fillStyle = C.hotDeep;
  ctx.fill();
  strokeInk(4.2);
  // 왼쪽 루프
  ctx.beginPath();
  ctx.moveTo(58, 40);
  ctx.bezierCurveTo(40, 12, 8, 6, 4, 26);
  ctx.bezierCurveTo(0, 46, 30, 54, 58, 44);
  ctx.closePath();
  ctx.fillStyle = C.hot;
  ctx.fill();
  strokeInk(4.5);
  // 오른쪽 루프
  ctx.beginPath();
  ctx.moveTo(62, 40);
  ctx.bezierCurveTo(80, 12, 112, 6, 116, 26);
  ctx.bezierCurveTo(120, 46, 90, 54, 62, 44);
  ctx.closePath();
  ctx.fillStyle = C.hot;
  ctx.fill();
  strokeInk(4.5);
  // 루프 안쪽 하이라이트
  ctx.beginPath();
  ctx.moveTo(52, 38);
  ctx.bezierCurveTo(38, 20, 16, 16, 12, 28);
  ctx.bezierCurveTo(10, 38, 30, 44, 52, 40);
  ctx.closePath();
  ctx.fillStyle = '#FF7BA6';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(68, 38);
  ctx.bezierCurveTo(82, 20, 104, 16, 108, 28);
  ctx.bezierCurveTo(110, 38, 90, 44, 68, 40);
  ctx.closePath();
  ctx.fillStyle = '#FF7BA6';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(17, 24);
  ctx.bezierCurveTo(24, 18, 35, 19, 43, 27);
  ctx.strokeStyle = 'rgba(255,242,246,0.85)';
  ctx.lineWidth = 3;
  ctx.stroke();
  // 가운데 매듭
  roundRect(ctx, 50, 30, 20, 22, 7);
  ctx.fillStyle = '#FF6B9D';
  ctx.fill();
  strokeInk(4);
  ctx.restore();
}

function drawBrokenHeart(ctx, cx, cy, width, rot) {
  const s = width / 110;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.scale(s, s);
  ctx.translate(-55, -53);
  ctx.lineJoin = 'round';

  // 하트 본체
  ctx.beginPath();
  ctx.moveTo(55, 96);
  ctx.bezierCurveTo(18, 72, 6, 48, 8, 31);
  ctx.bezierCurveTo(10, 13, 30, 6, 42, 16);
  ctx.bezierCurveTo(48, 21, 52, 28, 55, 34);
  ctx.bezierCurveTo(58, 28, 62, 21, 68, 16);
  ctx.bezierCurveTo(80, 6, 100, 13, 102, 31);
  ctx.bezierCurveTo(104, 48, 92, 72, 55, 96);
  ctx.closePath();
  ctx.fillStyle = C.hot;
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 4.6;
  ctx.stroke();

  // 하이라이트
  ctx.beginPath();
  ctx.moveTo(22, 25);
  ctx.bezierCurveTo(28, 19, 38, 19, 44, 25);
  ctx.strokeStyle = 'rgba(255,209,225,0.9)';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.stroke();

  // 금 간 틈
  ctx.beginPath();
  ctx.moveTo(55, 34);
  ctx.lineTo(63, 48);
  ctx.lineTo(47, 58);
  ctx.lineTo(61, 72);
  ctx.lineTo(53, 89);
  ctx.strokeStyle = C.paper;
  ctx.lineWidth = 6;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();

  // 반창고
  ctx.save();
  ctx.translate(66, 58);
  ctx.rotate((-24 * Math.PI) / 180);
  roundRect(ctx, -26, -11, 52, 22, 11);
  ctx.fillStyle = '#FFE2CE';
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 4;
  ctx.stroke();
  roundRect(ctx, -8, -7, 16, 14, 4);
  ctx.fillStyle = '#FFC7A8';
  ctx.fill();
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.fillStyle = C.ink;
  for (const [dx, dy] of [[-19, -5], [-19, 5], [19, -5], [19, 5]]) {
    ctx.beginPath();
    ctx.arc(dx, dy, 1.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.restore();
}

/* ─────────── 도장 · 스티커 ─────────── */
function drawLogoStamp(ctx, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.19);
  const w = 176;
  const h = 100;
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 5;
  roundRect(ctx, -w / 2, -h / 2, w, h, 10);
  ctx.stroke();
  ctx.strokeStyle = C.hot;
  ctx.lineWidth = 2.4;
  roundRect(ctx, -w / 2 + 8, -h / 2 + 8, w - 16, h - 16, 6);
  ctx.stroke();
  ctx.fillStyle = C.ink;
  ctx.font = font(900, 25);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('밈 테스트', 0, -16);
  ctx.fillText('진단 아님', 0, 18);
  ctx.restore();
}

function drawEmergencyStamp(ctx, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.05);
  const w = 440;
  const h = 124;
  roundRect(ctx, -w / 2, -h / 2, w, h, 12);
  ctx.fillStyle = 'rgba(255,62,127,0.16)';
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 6;
  roundRect(ctx, -w / 2, -h / 2, w, h, 12);
  ctx.stroke();
  ctx.strokeStyle = C.hot;
  ctx.lineWidth = 3;
  roundRect(ctx, -w / 2 + 9, -h / 2 + 9, w - 18, h - 18, 7);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = font(700, 20, MONO);
  ctx.fillStyle = C.hotInk;
  ctx.fillText('LV.4 · 새벽 3시', 0, -36);
  ctx.font = font(900, 42);
  ctx.fillStyle = C.hot;
  ctx.fillText('응급 진정 필요', 2.5, 10.5);
  ctx.fillStyle = C.ink;
  ctx.fillText('응급 진정 필요', 0, 8);
  ctx.font = font(600, 15, MONO);
  ctx.fillStyle = C.soft;
  ctx.fillText('EMERGENCY · 밈 테스트', 0, 46);
  ctx.restore();
}

function drawGradeSticker(ctx, cx, cy, text) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.04);
  ctx.font = font(900, 28);
  const tw = ctx.measureText(text).width;
  const w = tw + 64;
  const h = 58;
  roundRect(ctx, -w / 2 + 5, -h / 2 + 5, w, h, h / 2);
  ctx.fillStyle = C.ink;
  ctx.fill();
  roundRect(ctx, -w / 2, -h / 2, w, h, h / 2);
  ctx.fillStyle = C.hot;
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = C.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 1.5);
  ctx.restore();
}

function drawStatusBar(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = C.black;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = C.hot;
  ctx.fillRect(x, y + h - 2.4, w, 2.4);

  const cy = y + h / 2 - 1;
  const padX = 24;
  ctx.textBaseline = 'middle';

  // 왼쪽: ♡ 03:17 AM
  ctx.textAlign = 'left';
  drawHeart(ctx, x + padX + 10, cy, 21, C.hot);
  ctx.font = font(600, 22, MONO);
  ctx.fillStyle = '#FFB7D1';
  ctx.fillText('03:17 AM', x + padX + 28, cy + 1.5);

  // 가운데: ● 읽씹 경보 ON
  ctx.font = font(700, 22);
  const centerText = '읽씹 경보 ON';
  const tw = ctx.measureText(centerText).width;
  ctx.fillStyle = C.hot2;
  ctx.textAlign = 'center';
  ctx.fillText(centerText, x + w / 2 + 10, cy + 1.5);
  ctx.beginPath();
  ctx.arc(x + w / 2 + 10 - tw / 2 - 14, cy, 5.5, 0, Math.PI * 2);
  ctx.fillStyle = C.hot;
  ctx.fill();

  // 오른쪽: 배터리 4%
  ctx.font = font(600, 22, MONO);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#FFB7D1';
  ctx.fillText('배터리 4%', x + w - padX, cy + 1.5);
  const bw = ctx.measureText('배터리 4%').width;
  const bx = x + w - padX - bw - 40;
  ctx.strokeStyle = '#FFB7D1';
  ctx.lineWidth = 2.6;
  roundRect(ctx, bx, cy - 8, 28, 16, 4);
  ctx.stroke();
  ctx.fillStyle = '#FFB7D1';
  roundRect(ctx, bx + 30, cy - 3.5, 4.5, 7, 2);
  ctx.fill();
  ctx.fillStyle = C.hot;
  roundRect(ctx, bx + 4, cy - 4, 6, 8, 1.6);
  ctx.fill();

  ctx.textBaseline = 'alphabetic';
  ctx.restore();
}

function drawPixRow(ctx, cx, topY) {
  const items = [
    { t: 'READ 1', hot: false },
    { t: 'NO REPLY…', hot: true },
    { t: 'AM 03:17', hot: false },
    { t: 'BAT 3%', hot: false },
  ];
  const h = 32;
  const gap = 10;
  ctx.save();
  ctx.font = font(700, 18, MONO);
  const widths = items.map((it) => ctx.measureText(it.t).width + 24);
  const total = widths.reduce((a, b) => a + b, 0) + gap * (items.length - 1);
  let x = cx - total / 2;
  items.forEach((it, i) => {
    const w = widths[i];
    roundRect(ctx, x + 3.5, topY + 3.5, w, h, 4);
    ctx.fillStyle = C.ink;
    ctx.fill();
    roundRect(ctx, x, topY, w, h, 4);
    ctx.fillStyle = it.hot ? C.hot : C.paper3;
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.fillStyle = C.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(it.t, x + w / 2, topY + h / 2 + 1);
    x += w + gap;
  });
  ctx.textBaseline = 'alphabetic';
  ctx.restore();
  return topY + h + 4;
}

function drawBarcode(ctx, seed, x, y, w, h) {
  const bars = barcodeBars(seed, 46);
  const totalUnits = bars.reduce((a, b) => a + b.w + b.gap, 0) - bars[bars.length - 1].gap;
  const unit = w / totalUnits;
  let cur = x;
  ctx.fillStyle = C.ink;
  for (const b of bars) {
    const bw = b.w * unit;
    ctx.fillRect(cur, y, bw, h);
    cur += bw + b.gap * unit;
  }
}

function drawModePill(ctx, cx, cy, text) {
  ctx.save();
  ctx.font = font(700, 18, MONO);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const w = Math.max(118, ctx.measureText(text).width + 32);
  const h = 30;
  roundRect(ctx, cx - w / 2, cy - h / 2, w, h, h / 2);
  ctx.fillStyle = C.ink;
  ctx.fill();
  ctx.strokeStyle = C.hot;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.fillStyle = C.hot2;
  ctx.fillText(text, cx, cy + 1);
  ctx.textBaseline = 'alphabetic';
  ctx.restore();
}

/* ─────────── ViewModel · 폰트 ─────────── */
export function buildReceiptViewModel(result, meta = {}) {
  const nick = displayNick(meta.nick);
  const date = meta.date || '';
  const mode = normalizeMode(result.mode || meta.mode);
  const mInfo = modeInfo(mode);
  const grade = result.grade;
  const md = grade.modes?.[mode] || {};
  const no = receiptNo(`${nick}|${result.score}|${result.metrics.join('-')}|${result.gradeIdx}`);
  return {
    nick,
    score: result.score,
    grade,
    gradeIdx: result.gradeIdx ?? grade.idx,
    mode,
    modeLabel: mInfo.short,
    modeBadge: mInfo.badge,
    modeName: mInfo.label,
    tagline: result.tagline || md.tagline || grade.tagline,
    metrics: result.metrics,
    top: result.top,
    tip: result.tip,
    prescription: result.prescription || md.prescription || grade.처방,
    meme: result.meme || grade.meme || '',
    roast: result.roast || grade.roast || '',
    traits: result.traits || grade.traits || [],
    no,
    dateText: date ? date.replace('-', '.').replace('-', '.') : '',
    timeText: meta.time || '',
  };
}

/* ─────────── 쌍방 케미 ViewModel ─────────── */
export function buildDuoViewModel(duo, meta = {}) {
  const date = meta.date || '';
  const no = receiptNo(`DUO|${duo.a.nick}|${duo.a.score}|${duo.b.nick}|${duo.b.score}|${duo.chemistry.id}`);
  return {
    ...duo,
    no,
    dateText: date ? date.replace('-', '.').replace('-', '.') : '',
    timeText: meta.time || '',
  };
}

export async function ensureCanvasFonts(textSample = '') {
  if (!document.fonts || !document.fonts.load) return;
  const sample = textSample || '연락 멘헤라 영수증 0123456789%';
  const jobs = [
    ['400 24px "Noto Sans KR"', sample],
    ['500 24px "Noto Sans KR"', sample],
    ['700 24px "Noto Sans KR"', sample],
    ['900 24px "Noto Sans KR"', sample],
    ['600 24px "IBM Plex Mono"', '0123456789%RECEIPT NO.#-'],
    ['700 24px "IBM Plex Mono"', '0123456789%RECEIPT NO.#-'],
  ];
  try {
    await Promise.all(jobs.map(([f, t]) => document.fonts.load(f, t)));
    await document.fonts.ready;
  } catch {
    // 폰트 로드 실패 시 시스템 폰트로 폴백
  }
}

/* ─────────── 스토리 캔버스 드로잉 ─────────── */
export function drawStoryCanvas(canvas, vm) {
  const ctx = canvas.getContext('2d');
  const W = STORY_W;
  const H = STORY_H;
  canvas.width = W;
  canvas.height = H;

  drawBackdrop(ctx, W, H);

  // 좌우 여백 스파클/하트 장식
  drawSparkle(ctx, 42, 300, 16, C.hot2, 0.75);
  drawSparkle(ctx, 1040, 520, 22, C.hot, 0.8);
  drawSparkle(ctx, 40, 900, 12, C.hot3, 0.6);
  drawSparkle(ctx, 1042, 1180, 15, C.hot2, 0.65);
  drawSparkle(ctx, 42, 1520, 20, C.hot, 0.7);
  drawSparkle(ctx, 1038, 1650, 12, C.hot3, 0.6);
  drawHeart(ctx, 42, 640, 20, C.hot2, null, -0.25);
  drawHeart(ctx, 1040, 980, 16, '#FF7BA6', null, 0.2);

  const PX = 84;
  const PW = 912;
  const PR = PX + PW;
  const CX = W / 2;
  const L = 132;
  const R = W - 132;
  const contentW = R - L;

  // ── 레이아웃 측정 ──
  ctx.font = font(700, 36);
  const panicLines = wrapLines(ctx, `“${vm.top.panic}”`, contentW, 2);
  ctx.font = font(400, 22);
  const tipLines = wrapLines(ctx, vm.tip, contentW, 2);
  const isEmergency = vm.score >= 81;

  const bodyTop = 88;
  const statusH = 40;
  const checkH = 12;
  let y = bodyTop + statusH + checkH; // 140

  const kickerY = (y += 38);
  const titleY = (y += 62);
  const subY = (y += 34);
  const dash1 = (y += 24);
  const meta1Y = (y += 34);
  const meta2Y = (y += 34);
  const dash2 = (y += 24);
  const scoreLabelY = (y += 38);
  const scoreNumY = (y += 142);
  const gradeY = (y += 50);
  const tagY = (y += 34);
  const memeY = (y += 34);
  const badgeH = isEmergency ? 124 : 58;
  const badgeCY = memeY + (isEmergency ? 82 : 66);
  const dash3 = badgeCY + badgeH / 2 + (isEmergency ? 20 : 14);
  const itemsHeadY = dash3 + 34;
  const rowStart = itemsHeadY + 42;
  const rowStep = 43;
  const lastRowY = rowStart + rowStep * (METRICS.length - 1);
  const dash4 = lastRowY + 30;
  const topBadgeY = dash4 + 18;
  const panicY1 = topBadgeY + 70;
  const contextY = panicY1 + (panicLines.length - 1) * 46 + 36;
  const dash5 = contextY + 28;
  const rxHeadY = dash5 + 40;
  const rxStartY = rxHeadY + 44;
  const rxStep = 40;
  const rxLastY = rxStartY + rxStep * 2;
  const dash6 = rxLastY + 24;
  const pixTop = dash6 + 18;
  const barcodeTop = pixTop + 32 + 16;
  const barcodeH = 62;
  const barcodeNumY = barcodeTop + barcodeH + 26;
  const tipLabelY = barcodeNumY + 32;
  const tipY1 = tipLabelY + 28;
  const tipStep = 28;
  const dash7 = tipY1 + (tipLines.length - 1) * tipStep + 24;
  const footY1 = dash7 + 26;
  const footY2 = footY1 + 24;
  const checkFootY = footY2 + 24;
  const bodyBottom = Math.max(checkFootY + 10 + 26, 1680);

  // ── 종이(감열지) ──
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 46;
  ctx.shadowOffsetY = 16;
  ctx.fillStyle = C.paper;
  ctx.fillRect(PX, bodyTop, PW, bodyBottom - bodyTop);
  ctx.restore();

  // 핑크 체크(깅엄) 미세 패턴
  ctx.save();
  ctx.beginPath();
  ctx.rect(PX, bodyTop, PW, bodyBottom - bodyTop);
  ctx.clip();
  ctx.fillStyle = 'rgba(255,62,127,0.035)';
  for (let gx = PX; gx < PR; gx += 44) ctx.fillRect(gx, bodyTop, 22, bodyBottom - bodyTop);
  ctx.fillStyle = 'rgba(255,62,127,0.026)';
  for (let gy = bodyTop; gy < bodyBottom; gy += 44) ctx.fillRect(PX, gy, PW, 22);
  const pgrad = ctx.createLinearGradient(PX, bodyTop, PX + PW, bodyBottom);
  pgrad.addColorStop(0, 'rgba(255,255,255,0.4)');
  pgrad.addColorStop(0.45, 'rgba(255,242,246,0)');
  pgrad.addColorStop(1, 'rgba(255,62,127,0.06)');
  ctx.fillStyle = pgrad;
  ctx.fillRect(PX, bodyTop, PW, bodyBottom - bodyTop);
  drawPaperGrain(ctx, PX, bodyTop, PW, bodyBottom - bodyTop);
  ctx.restore();

  // 위아래 레이스 + 체크 패턴 띠
  drawLace(ctx, PX, PR, bodyTop, -1);
  drawLace(ctx, PX, PR, bodyBottom, 1);
  drawGingham(ctx, PX, bodyTop + statusH, PW, checkH);
  drawGingham(ctx, PX, checkFootY, PW, 10);

  // 상단 스테이터스 바
  drawStatusBar(ctx, PX, bodyTop, PW, statusH);

  // 리본(오른쪽 위 모서리) · 깨진 하트 반창고(왼쪽 위 모서리)
  drawBow(ctx, PR - 44, bodyTop - 34, 104, 0.16);
  drawBrokenHeart(ctx, PX + 48, bodyTop - 38, 92, -0.2);

  // ── 헤더 ──
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'center';
  ctx.fillStyle = C.soft;
  ctx.font = font(600, 21, MONO);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '4px';
  ctx.fillText('MENHERA RECEIPT · 2026', CX - 60, kickerY);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  drawModePill(ctx, R - 96, kickerY - 10, vm.modeBadge || 'MODE: 연애');

  ctx.fillStyle = C.ink;
  ctx.font = font(900, 60);
  ctx.fillText('연락 멘헤라 영수증', CX, titleY);

  ctx.font = font(400, 21);
  ctx.fillStyle = C.soft;
  ctx.fillText('카톡 답장 하나에 몇 번 흔들리는지 30초 만에 뽑아드립니다', CX, subY);

  dashed(ctx, L, R, dash1);

  ctx.textAlign = 'left';
  ctx.fillStyle = C.ink;
  ctx.font = font(600, 25, MONO);
  ctx.fillText(`RECEIPT NO. ${vm.no}`, L, meta1Y);

  ctx.textAlign = 'right';
  ctx.font = font(400, 21);
  ctx.fillStyle = C.soft;
  const issued = vm.dateText ? `발급 ${vm.dateText} ${vm.timeText}`.trim() : '발급 오늘';
  ctx.fillText(issued, R, meta1Y);

  ctx.textAlign = 'left';
  ctx.fillStyle = C.ink;
  ctx.font = font(700, 24);
  ctx.fillText(`닉네임 · ${vm.nick}`, L, meta2Y);

  ctx.textAlign = 'right';
  ctx.font = font(400, 20);
  ctx.fillStyle = C.faint;
  ctx.fillText('10문항 · 30초 컷', R, meta2Y);

  dashed(ctx, L, R, dash2);

  // ── 점수 ──
  ctx.textAlign = 'center';
  ctx.fillStyle = C.soft;
  ctx.font = font(700, 26);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '5px';
  ctx.fillText('멘헤라 지수', CX, scoreLabelY);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';

  // 큰 핫핑크 XX% (검정 외곽선 + 하드 섀도)
  const scoreText = `${vm.score}%`;
  ctx.save();
  ctx.font = font(900, 158);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = C.ink;
  ctx.fillText(scoreText, CX + 9, scoreNumY + 10);
  ctx.lineJoin = 'round';
  ctx.lineWidth = 12;
  ctx.strokeStyle = C.ink;
  ctx.strokeText(scoreText, CX, scoreNumY);
  const sg = ctx.createLinearGradient(0, scoreNumY - 128, 0, scoreNumY + 8);
  sg.addColorStop(0, '#FF7BA8');
  sg.addColorStop(0.5, C.hot);
  sg.addColorStop(1, '#E01B63');
  ctx.fillStyle = sg;
  ctx.fillText(scoreText, CX, scoreNumY);
  ctx.restore();

  // 스티커 · 도장
  drawBrokenHeart(ctx, 196, scoreNumY - 54, 108, -0.2);
  drawLogoStamp(ctx, 886, scoreNumY - 74);

  ctx.fillStyle = C.ink;
  ctx.font = font(900, 42);
  ctx.textAlign = 'center';
  ctx.fillText(`${vm.grade.level} · ${vm.grade.name}`, CX, gradeY);

  ctx.fillStyle = C.soft;
  ctx.font = font(500, 24);
  ctx.fillText(vm.tagline || vm.grade.tagline, CX, tagY);

  ctx.fillStyle = C.hotInk;
  ctx.font = font(900, 26);
  ctx.fillText(`밈 별명 · ${vm.meme || vm.grade.meme || ''}`, CX, memeY);

  if (isEmergency) drawEmergencyStamp(ctx, CX, badgeCY);
  else drawGradeSticker(ctx, CX, badgeCY, `${vm.grade.level} · ${vm.grade.stamp || '밈'}`);

  dashed(ctx, L, R, dash3);

  // ── 항목표 ──
  ctx.textAlign = 'left';
  ctx.fillStyle = C.soft;
  ctx.font = font(700, 21);
  ctx.fillText('상세 항목', L, itemsHeadY);
  ctx.textAlign = 'right';
  ctx.font = font(400, 19);
  ctx.fillStyle = C.faint;
  ctx.fillText('100점 만점', R, itemsHeadY);

  METRICS.forEach((metric, i) => {
    const ry = rowStart + i * rowStep;
    ctx.textAlign = 'left';
    ctx.fillStyle = C.ink;
    ctx.font = font(500, 30);
    ctx.fillText(metric.name, L, ry);
    const labelW = ctx.measureText(metric.name).width;

    ctx.textAlign = 'right';
    ctx.fillStyle = C.hotInk;
    ctx.font = font(700, 31, MONO);
    const value = `${vm.metrics[i]}%`;
    ctx.fillText(value, R, ry);
    const valueW = ctx.measureText(value).width;

    ctx.save();
    ctx.strokeStyle = '#E3A3BC';
    ctx.lineWidth = 2.6;
    ctx.setLineDash([2, 9]);
    ctx.beginPath();
    ctx.moveTo(L + labelW + 18, ry - 9);
    ctx.lineTo(R - valueW - 18, ry - 9);
    ctx.stroke();
    ctx.restore();
  });

  dashed(ctx, L, R, dash4);

  // ── TOP 1 발작 버튼 ──
  ctx.textAlign = 'left';
  roundRect(ctx, L, topBadgeY, 98, 33, 16);
  ctx.fillStyle = C.ink;
  ctx.fill();
  ctx.fillStyle = C.hot2;
  ctx.font = font(700, 20, MONO);
  ctx.textAlign = 'center';
  ctx.fillText('TOP 1', L + 49, topBadgeY + 23.5);
  ctx.textAlign = 'left';
  ctx.fillStyle = C.soft;
  ctx.font = font(700, 24);
  ctx.fillText('최대 발작 버튼', L + 110, topBadgeY + 24);

  ctx.fillStyle = C.ink;
  ctx.font = font(700, 36);
  panicLines.forEach((line, i) => {
    ctx.fillText(line, L, panicY1 + i * 46);
  });

  ctx.fillStyle = C.soft;
  ctx.font = font(400, 22);
  const qNum = String(vm.top.qIndex + 1).padStart(2, '0');
  ctx.fillText(`Q.${qNum} · ${vm.top.qTag} — ${vm.top.qTitle}`, L, contextY);

  dashed(ctx, L, R, dash5);

  // ── 응급 진정 처방 3줄 ──
  ctx.textAlign = 'left';
  ctx.fillStyle = C.ink;
  ctx.font = font(700, 29);
  ctx.fillText('응급 진정 처방 3줄', L, rxHeadY);
  ctx.textAlign = 'right';
  ctx.fillStyle = C.faint;
  ctx.font = font(400, 20);
  ctx.fillText('지금 바로 해보기', R, rxHeadY);

  vm.prescription.forEach((line, i) => {
    const ly = rxStartY + i * rxStep;
    ctx.textAlign = 'left';
    ctx.fillStyle = C.hotInk;
    ctx.font = font(600, 22, MONO);
    ctx.fillText(`0${i + 1}`, L, ly);
    ctx.fillStyle = C.ink;
    ctx.font = font(500, 26);
    const clipped = wrapLines(ctx, line, R - (L + 46), 1)[0];
    ctx.fillText(clipped, L + 46, ly);
  });

  dashed(ctx, L, R, dash6);

  // ── 픽셀 상태 배지 ──
  drawPixRow(ctx, CX, pixTop);

  // ── 바코드 ──
  drawBarcode(ctx, `${vm.no}-${vm.score}`, CX - 230, barcodeTop, 460, barcodeH);
  ctx.textAlign = 'center';
  ctx.fillStyle = C.ink;
  ctx.font = font(500, 21, MONO);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '4px';
  ctx.fillText(`${vm.no.replace('#', '')}-${vm.score}`, CX, barcodeNumY);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';

  // ── 오늘의 팁 ──
  ctx.fillStyle = C.hotInk;
  ctx.font = font(700, 21);
  ctx.fillText('오늘의 팁', CX, tipLabelY);

  ctx.fillStyle = C.ink;
  ctx.font = font(400, 22);
  tipLines.forEach((line, i) => {
    ctx.fillText(line, CX, tipY1 + i * tipStep);
  });

  dashed(ctx, L, R, dash7);

  // ── 고지문 ──
  ctx.fillStyle = C.soft;
  ctx.font = font(500, 21);
  ctx.fillText('재미로 보는 연애·연락 성향 밈 테스트입니다', CX, footY1);
  ctx.fillStyle = C.faint;
  ctx.font = font(400, 19);
  ctx.fillText('(의학적 진단 아님) · 교환·환불 대상 아님 ㅎ', CX, footY2);

  // ── 배경 하단 캡션 · 스파클 ──
  const captionY = Math.min(1898, Math.round((bodyBottom + 18 + H) / 2) + 8);
  ctx.fillStyle = '#DCADC0';
  ctx.font = font(600, 21);
  ctx.fillText('연락 멘헤라 영수증 · 친구한테 도전장 던져보기', CX, captionY);
  drawSparkle(ctx, 70, captionY - 8, 11, C.hot2, 0.7);
  drawSparkle(ctx, W - 70, captionY - 8, 11, C.hot2, 0.7);

  canvas.__layout = { bodyTop, bodyBottom, captionY };
  return canvas;
}

export async function renderStoryPng(vm) {
  const canvas = document.createElement('canvas');
  await ensureCanvasFonts(
    `${vm.nick} ${vm.modeBadge} ${vm.meme} ${vm.grade.name} ${vm.tagline || vm.grade.tagline} ${vm.tip} ${vm.prescription.join(' ')} ${vm.top.panic} ${vm.top.qTitle} ${METRICS.map((m) => m.name).join(' ')}`
  );
  drawStoryCanvas(canvas, vm);
  return canvas;
}

export async function storyBlob(vm) {
  const canvas = await renderStoryPng(vm);
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('PNG 생성에 실패했어요'));
    }, 'image/png');
  });
}

/* ─────────── 쌍방 케미 스토리 캔버스 (1080×1920) ─────────── */
function drawDuoSide(ctx, cx, top, side, roleLabel) {
  drawModePill(ctx, cx, top + 18, side.modeBadge || `MODE: ${side.modeLabel}`);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = C.ink;
  ctx.font = font(800, 30);
  ctx.fillText(`${roleLabel} · ${side.nick}`, cx, top + 64, 360);

  const scoreText = `${side.score}%`;
  ctx.save();
  ctx.font = font(900, 104);
  ctx.textAlign = 'center';
  ctx.fillStyle = C.ink;
  ctx.fillText(scoreText, cx + 5, top + 172);
  ctx.lineJoin = 'round';
  ctx.lineWidth = 9;
  ctx.strokeStyle = C.ink;
  ctx.strokeText(scoreText, cx, top + 167);
  ctx.fillStyle = C.hot;
  ctx.fillText(scoreText, cx, top + 167);
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.fillStyle = C.ink;
  ctx.font = font(700, 22);
  ctx.fillText(`${side.grade.level} ${side.grade.name}`, cx, top + 208, 360);
}

function drawDualBar(ctx, x, y, w, h, value, color) {
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = '#F2C7D8';
  ctx.fill();
  const fw = Math.max(h, (w * Math.max(0, Math.min(100, value))) / 100);
  roundRect(ctx, x, y, fw, h, h / 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2.2;
  ctx.stroke();
}

export function drawDuoStoryCanvas(canvas, vm) {
  const ctx = canvas.getContext('2d');
  const W = STORY_W;
  const H = STORY_H;
  canvas.width = W;
  canvas.height = H;

  drawBackdrop(ctx, W, H);

  drawSparkle(ctx, 42, 300, 16, C.hot2, 0.75);
  drawSparkle(ctx, 1040, 520, 22, C.hot, 0.8);
  drawSparkle(ctx, 40, 900, 12, C.hot3, 0.6);
  drawSparkle(ctx, 1042, 1180, 15, C.hot2, 0.65);
  drawSparkle(ctx, 42, 1520, 20, C.hot, 0.7);
  drawSparkle(ctx, 1038, 1650, 12, C.hot3, 0.6);
  drawHeart(ctx, 42, 640, 20, C.hot2, null, -0.25);
  drawHeart(ctx, 1040, 980, 16, '#FF7BA6', null, 0.2);

  const PX = 84;
  const PW = 912;
  const PR = PX + PW;
  const CX = W / 2;
  const L = 132;
  const R = W - 132;
  const contentW = R - L;

  const chem = vm.chemistry;
  ctx.font = font(500, 23);
  const chemTagLines = wrapLines(ctx, chem.tag, contentW, 1);
  ctx.font = font(400, 22);
  const descLines = wrapLines(ctx, chem.desc, contentW, 2);
  ctx.font = font(600, 22);
  const comboLines = wrapLines(ctx, `${vm.modeCombo.label} — ${vm.modeCombo.note}`, contentW - 20, 2);
  ctx.font = font(600, 25);
  const rxLines = wrapLines(ctx, vm.line, contentW, 2);

  const bodyTop = 88;
  const statusH = 40;
  const checkH = 12;
  let y = bodyTop + statusH + checkH; // 140

  const kickerY = (y += 38);
  const titleY = (y += 62);
  const subY = (y += 34);
  const dash1 = (y += 24);
  const vsTop = (y += 28);
  const vsH = 292;
  const vsBottom = vsTop + vsH;
  const dash2 = vsBottom + 26;
  const chemBadgeY = dash2 + 30;
  const chemNameY = chemBadgeY + 86;
  const chemTagY = chemNameY + 38;
  const chemDescY = chemTagY + 36;
  const chemDescBottom = chemDescY + (descLines.length - 1) * 30;
  const comboY = chemDescBottom + 42;
  const comboBottom = comboY + (comboLines.length - 1) * 30;
  const dash3 = comboBottom + 26;
  const metHeadY = dash3 + 32;
  const rowStart = metHeadY + 44;
  const rowStep = 78;
  const lastRowY = rowStart + rowStep * (METRICS.length - 1);
  const dash4 = lastRowY + 70;
  const rxHeadY = dash4 + 36;
  const rxStartY = rxHeadY + 42;
  const rxBottom = rxStartY + (rxLines.length - 1) * 32;
  const dash5 = rxBottom + 24;
  const pixTop = dash5 + 18;
  const barcodeTop = pixTop + 32 + 16;
  const barcodeH = 56;
  const barcodeNumY = barcodeTop + barcodeH + 26;
  const footY1 = barcodeNumY + 34;
  const footY2 = footY1 + 24;
  const checkFootY = footY2 + 24;
  const bodyBottom = Math.max(checkFootY + 10 + 26, 1760);

  // 종이
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 46;
  ctx.shadowOffsetY = 16;
  ctx.fillStyle = C.paper;
  ctx.fillRect(PX, bodyTop, PW, bodyBottom - bodyTop);
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.rect(PX, bodyTop, PW, bodyBottom - bodyTop);
  ctx.clip();
  ctx.fillStyle = 'rgba(255,62,127,0.035)';
  for (let gx = PX; gx < PR; gx += 44) ctx.fillRect(gx, bodyTop, 22, bodyBottom - bodyTop);
  ctx.fillStyle = 'rgba(255,62,127,0.026)';
  for (let gy = bodyTop; gy < bodyBottom; gy += 44) ctx.fillRect(PX, gy, PW, 22);
  const pgrad = ctx.createLinearGradient(PX, bodyTop, PX + PW, bodyBottom);
  pgrad.addColorStop(0, 'rgba(255,255,255,0.4)');
  pgrad.addColorStop(0.45, 'rgba(255,242,246,0)');
  pgrad.addColorStop(1, 'rgba(255,62,127,0.06)');
  ctx.fillStyle = pgrad;
  ctx.fillRect(PX, bodyTop, PW, bodyBottom - bodyTop);
  drawPaperGrain(ctx, PX, bodyTop, PW, bodyBottom - bodyTop);
  ctx.restore();

  drawLace(ctx, PX, PR, bodyTop, -1);
  drawLace(ctx, PX, PR, bodyBottom, 1);
  drawGingham(ctx, PX, bodyTop + statusH, PW, checkH);
  drawGingham(ctx, PX, checkFootY, PW, 10);
  drawStatusBar(ctx, PX, bodyTop, PW, statusH);
  drawBow(ctx, PR - 44, bodyTop - 34, 104, 0.16);
  drawBrokenHeart(ctx, PX + 48, bodyTop - 38, 92, -0.2);

  // 헤더
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'center';
  ctx.fillStyle = C.soft;
  ctx.font = font(600, 21, MONO);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '4px';
  ctx.fillText('DUO CHEMISTRY RECEIPT · 2026', CX, kickerY);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';

  ctx.fillStyle = C.ink;
  ctx.font = font(900, 58);
  ctx.fillText('쌍방 케미 영수증', CX, titleY);

  ctx.font = font(400, 21);
  ctx.fillStyle = C.soft;
  ctx.fillText('우리는 서로를 몇 % 흔드는 사이일까', CX, subY);

  dashed(ctx, L, R, dash1);

  // VS 박스
  roundRect(ctx, L + 5, vsTop + 5, contentW, vsH, 16);
  ctx.fillStyle = C.ink;
  ctx.fill();
  roundRect(ctx, L, vsTop, contentW, vsH, 16);
  ctx.fillStyle = C.paper3;
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 3.2;
  ctx.stroke();

  drawDuoSide(ctx, CX - 206, vsTop + 12, vm.a, '나');
  drawDuoSide(ctx, CX + 206, vsTop + 12, vm.b, '상대');

  // 가운데 VS 원
  ctx.beginPath();
  ctx.arc(CX, vsTop + 136, 44, 0, Math.PI * 2);
  ctx.fillStyle = C.ink;
  ctx.fill();
  ctx.strokeStyle = C.hot;
  ctx.lineWidth = 4.5;
  ctx.stroke();
  drawHeart(ctx, CX, vsTop + 110, 22, C.hot, null, 0);
  ctx.fillStyle = C.hot2;
  ctx.font = font(900, 30, MONO);
  ctx.textAlign = 'center';
  ctx.fillText('VS', CX, vsTop + 154);

  // 점수 차이
  ctx.fillStyle = C.hotInk;
  ctx.font = font(800, 24);
  ctx.textAlign = 'center';
  ctx.fillText(`점수 차이 ${vm.diff}%p · 평균 ${vm.avg}%`, CX, vsBottom - 26);

  dashed(ctx, L, R, dash2);

  // 케미 등급
  roundRect(ctx, L, chemBadgeY, 196, 34, 17);
  ctx.fillStyle = C.ink;
  ctx.fill();
  ctx.fillStyle = C.hot2;
  ctx.font = font(700, 16, MONO);
  ctx.textAlign = 'center';
  ctx.fillText('CHEMISTRY TYPE', L + 98, chemBadgeY + 23);
  ctx.textAlign = 'left';
  ctx.fillStyle = C.soft;
  ctx.font = font(700, 24);
  ctx.fillText('쌍방 케미 등급', L + 210, chemBadgeY + 25);

  ctx.textAlign = 'center';
  ctx.fillStyle = C.ink;
  ctx.font = font(900, 54);
  ctx.fillText(chem.name, CX, chemNameY, contentW);

  ctx.fillStyle = C.hotInk;
  ctx.font = font(600, 23);
  ctx.fillText(chemTagLines[0] || chem.tag, CX, chemTagY, contentW);

  ctx.fillStyle = C.soft;
  ctx.font = font(400, 22);
  descLines.forEach((line, i) => {
    ctx.fillText(line, CX, chemDescY + i * 30);
  });

  // 모드 조합
  ctx.fillStyle = C.ink;
  ctx.font = font(700, 22);
  comboLines.forEach((line, i) => {
    ctx.fillText(line, CX, comboY + i * 30);
  });

  dashed(ctx, L, R, dash3);

  // 5개 지표 1:1 비교
  ctx.textAlign = 'left';
  ctx.fillStyle = C.soft;
  ctx.font = font(700, 21);
  ctx.fillText('5개 지표 1:1 비교', L, metHeadY);
  ctx.textAlign = 'right';
  ctx.font = font(700, 18);
  ctx.fillStyle = C.hotInk;
  ctx.fillText('■ 나', R - 76, metHeadY);
  ctx.fillStyle = C.ink;
  ctx.fillText('■ 상대', R, metHeadY);

  vm.metrics.forEach((metric, i) => {
    const ry = rowStart + i * rowStep;
    ctx.textAlign = 'left';
    ctx.fillStyle = C.ink;
    ctx.font = font(600, 26);
    ctx.fillText(metric.name, L, ry);

    ctx.textAlign = 'right';
    ctx.fillStyle = C.hotInk;
    ctx.font = font(700, 23, MONO);
    ctx.fillText(`나 ${metric.mine}%`, R - 200, ry);
    ctx.fillStyle = C.ink;
    ctx.fillText(`상대 ${metric.theirs}%`, R, ry);

    drawDualBar(ctx, L, ry + 13, contentW, 12, metric.mine, C.hot);
    drawDualBar(ctx, L, ry + 31, contentW, 12, metric.theirs, C.ink);
  });

  dashed(ctx, L, R, dash4);

  // 한 줄 처방전
  ctx.textAlign = 'left';
  ctx.fillStyle = C.ink;
  ctx.font = font(700, 29);
  ctx.fillText('한 줄 처방전', L, rxHeadY);
  ctx.textAlign = 'right';
  ctx.fillStyle = C.faint;
  ctx.font = font(400, 20);
  ctx.fillText('지금 바로 해보기', R, rxHeadY);

  ctx.textAlign = 'left';
  ctx.fillStyle = C.ink;
  ctx.font = font(600, 25);
  rxLines.forEach((line, i) => {
    ctx.fillText(line, L, rxStartY + i * 32);
  });

  dashed(ctx, L, R, dash5);

  drawPixRow(ctx, CX, pixTop);
  drawBarcode(ctx, `${vm.no}-${vm.a.score}${vm.b.score}`, CX - 230, barcodeTop, 460, barcodeH);
  ctx.textAlign = 'center';
  ctx.fillStyle = C.ink;
  ctx.font = font(500, 21, MONO);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '4px';
  ctx.fillText(`${vm.no.replace('#', '')}-${vm.diff}`, CX, barcodeNumY);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';

  ctx.fillStyle = C.soft;
  ctx.font = font(500, 21);
  ctx.fillText('재미로 보는 연애·연락 성향 밈 테스트입니다', CX, footY1);
  ctx.fillStyle = C.faint;
  ctx.font = font(400, 19);
  ctx.fillText('(의학적 진단 아님) · 쌍방 케미는 재미로만 봐주세요 ㅎ', CX, footY2);

  const captionY = Math.min(1898, Math.round((bodyBottom + 18 + H) / 2) + 8);
  ctx.fillStyle = '#DCADC0';
  ctx.font = font(600, 21);
  ctx.fillText('쌍방 케미 영수증 · 친구/연인에게 도전장 던져보기', CX, captionY);
  drawSparkle(ctx, 70, captionY - 8, 11, C.hot2, 0.7);
  drawSparkle(ctx, W - 70, captionY - 8, 11, C.hot2, 0.7);

  canvas.__layout = { bodyTop, bodyBottom, captionY };
  return canvas;
}

export async function renderDuoStoryCanvas(canvas, vm) {
  await ensureCanvasFonts(
    `${vm.a.nick} ${vm.b.nick} ${vm.chemistry.name} ${vm.chemistry.tag} ${vm.chemistry.desc} ${vm.line} ${vm.modeCombo.label} ${vm.modeCombo.note} ${METRICS.map((m) => m.name).join(' ')}`
  );
  drawDuoStoryCanvas(canvas, vm);
  return canvas;
}

export async function renderDuoStoryPng(vm) {
  const canvas = document.createElement('canvas');
  return renderDuoStoryCanvas(canvas, vm);
}

export async function duoStoryBlob(vm) {
  const canvas = await renderDuoStoryPng(vm);
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('PNG 생성에 실패했어요'));
    }, 'image/png');
  });
}
