// 연락 멘헤라 영수증 — Web Audio API 합성 사운드 + 모바일 햅틱 (외부 오디오 파일 0개)
// 모든 소리는 브라우저에서 실시간 합성하며, 자동재생 정책/미지원 기기에서도 조용히 무시합니다.

const STORAGE_KEY = 'menhera_muted';

let ctx = null;
let muted = false;
try {
  muted = window.localStorage.getItem(STORAGE_KEY) === '1';
} catch {
  muted = false;
}

function AudioCtor() {
  return window.AudioContext || window.webkitAudioContext || null;
}

function ensureCtx() {
  if (ctx) return ctx;
  const AC = AudioCtor();
  if (!AC) return null;
  try {
    ctx = new AC();
  } catch {
    ctx = null;
  }
  return ctx;
}

export function isMuted() {
  return muted;
}

export function setMuted(next) {
  muted = Boolean(next);
  try {
    window.localStorage.setItem(STORAGE_KEY, muted ? '1' : '0');
  } catch {
    /* 저장 실패 무시 */
  }
  return muted;
}

export function toggleMuted() {
  return setMuted(!muted);
}

// 첫 사용자 인터랙션에서 AudioContext 잠금 해제 (자동재생 정책 대응)
export function unlockAudio() {
  const c = ensureCtx();
  if (!c) return;
  try {
    if (c.state === 'suspended' && typeof c.resume === 'function') {
      const p = c.resume();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }
  } catch {
    /* 무시 */
  }
}

function liveCtx() {
  if (muted) return null;
  const c = ensureCtx();
  if (!c) return null;
  try {
    if (c.state === 'suspended' && typeof c.resume === 'function') {
      const p = c.resume();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }
  } catch {
    /* 무시 */
  }
  return c;
}

export function vibrate(pattern) {
  if (muted) return;
  try {
    if (navigator && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    /* 미지원 기기 무시 */
  }
}

/* ─────────── 개별 신디사이저 ─────────── */
function noiseBuffer(c, seconds) {
  const len = Math.max(1, Math.floor(c.sampleRate * seconds));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
  return buf;
}

// 문항 선택: 가벼운 틱/팝
export function playTick() {
  const c = liveCtx();
  if (!c) return;
  try {
    const t = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(760, t);
    osc.frequency.exponentialRampToValueAtTime(1240, t + 0.045);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.075, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);
    osc.connect(gain).connect(c.destination);
    osc.start(t);
    osc.stop(t + 0.09);

    const pop = c.createOscillator();
    const pGain = c.createGain();
    pop.type = 'square';
    pop.frequency.setValueAtTime(240, t);
    pop.frequency.exponentialRampToValueAtTime(120, t + 0.03);
    pGain.gain.setValueAtTime(0.035, t);
    pGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    pop.connect(pGain).connect(c.destination);
    pop.start(t);
    pop.stop(t + 0.06);
  } catch {
    /* 무시 */
  }
}

// 감열지 출력음: 지이이잉— (모터 + 프린터 헤드 버즈 + 노이즈)
export function playPrinter(duration = 0.88) {
  const c = liveCtx();
  if (!c) return;
  try {
    const t = c.currentTime;
    const end = t + duration;
    const master = c.createGain();
    master.gain.setValueAtTime(0.0001, t);
    master.gain.exponentialRampToValueAtTime(0.9, t + 0.035);
    master.gain.setValueAtTime(0.9, end - 0.12);
    master.gain.exponentialRampToValueAtTime(0.0001, end);
    master.connect(c.destination);

    // 모터 저음 험
    const motor = c.createOscillator();
    const motorGain = c.createGain();
    motor.type = 'sawtooth';
    motor.frequency.setValueAtTime(88, t);
    motor.frequency.linearRampToValueAtTime(116, end);
    motorGain.gain.setValueAtTime(0.07, t);
    motor.connect(motorGain).connect(master);
    motor.start(t);
    motor.stop(end);

    // 헤드 버즈 (고음 지이이잉) + 38Hz 트레몰로로 떨리는 느낌
    const buzz = c.createOscillator();
    const buzzGain = c.createGain();
    const trem = c.createOscillator();
    const tremGain = c.createGain();
    buzz.type = 'square';
    buzz.frequency.setValueAtTime(430, t);
    buzz.frequency.linearRampToValueAtTime(540, t + duration * 0.6);
    buzz.frequency.linearRampToValueAtTime(470, end);
    buzzGain.gain.setValueAtTime(0.032, t);
    trem.type = 'sine';
    trem.frequency.setValueAtTime(36, t);
    tremGain.gain.setValueAtTime(0.02, t);
    trem.connect(tremGain).connect(buzzGain.gain);
    buzz.connect(buzzGain).connect(master);
    buzz.start(t);
    buzz.stop(end);
    trem.start(t);
    trem.stop(end);

    // 종이 긁히는 노이즈
    const noise = c.createBufferSource();
    noise.buffer = noiseBuffer(c, duration);
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2100, t);
    bp.frequency.linearRampToValueAtTime(3200, end);
    bp.Q.setValueAtTime(1.3, t);
    const nGain = c.createGain();
    nGain.gain.setValueAtTime(0.05, t);
    noise.connect(bp).connect(nGain).connect(master);
    noise.start(t);
    noise.stop(end);
  } catch {
    /* 무시 */
  }
}

// 도장 쾅!: 저음 임팩트 + 짧은 노이즈 슬랩
export function playStamp(delay = 0) {
  const c = liveCtx();
  if (!c) return;
  try {
    const t = c.currentTime + Math.max(0, delay);

    const thump = c.createOscillator();
    const g = c.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(170, t);
    thump.frequency.exponentialRampToValueAtTime(46, t + 0.26);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.55, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
    thump.connect(g).connect(c.destination);
    thump.start(t);
    thump.stop(t + 0.36);

    const slap = c.createBufferSource();
    slap.buffer = noiseBuffer(c, 0.14);
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(680, t);
    lp.frequency.exponentialRampToValueAtTime(180, t + 0.12);
    const sg = c.createGain();
    sg.gain.setValueAtTime(0.32, t);
    sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
    slap.connect(lp).connect(sg).connect(c.destination);
    slap.start(t);
    slap.stop(t + 0.14);

    const click = c.createOscillator();
    const cg = c.createGain();
    click.type = 'square';
    click.frequency.setValueAtTime(98, t);
    cg.gain.setValueAtTime(0.08, t);
    cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    click.connect(cg).connect(c.destination);
    click.start(t);
    click.stop(t + 0.06);
  } catch {
    /* 무시 */
  }
}

// 결과 진입 시퀀스: 지이이잉(프린트) → (약 1.0초 뒤) 쿵!(도장)
export function playResultSequence({ staggerMs = 980 } = {}) {
  const c = liveCtx();
  if (!c) return;
  try {
    playPrinter(0.88);
    playStamp(staggerMs / 1000);
  } catch {
    /* 무시 */
  }
  vibrate([14, 50, 14, 50, 14, 50, 40]);
  try {
    window.setTimeout(() => {
      vibrate([40, 30, 130]);
    }, staggerMs);
  } catch {
    /* 무시 */
  }
}

export function playTickFeedback() {
  playTick();
  vibrate(8);
}
