// 연락 멘헤라 영수증 — 문항/채점/등급/공유 데이터
// 재미로 보는 연애·연락 성향 밈 테스트입니다. (의학적 진단 아님)

export const DISCLAIMER = '재미로 보는 연애·연락 성향 밈 테스트입니다 (의학적 진단 아님)';

export const METRICS = [
  { key: 'obsession', name: '연락 집착력' },
  { key: 'sense', name: '눈치 센서' },
  { key: 'novel', name: '소설 집필력' },
  { key: 'pride', name: '자존심 방어력' },
  { key: 'recover', name: '화해 회복력' },
];

// 각 선택지: w = 멘헤라 점수(0~10), m = [연락 집착력, 눈치 센서, 소설 집필력, 자존심 방어력, 화해 회복력] (0~10)
export const QUESTIONS = [
  {
    id: 1,
    tag: '읽씹 30분',
    title: '읽씹 30분 됐을 때 내 머릿속은?',
    options: [
      { text: '아직 바쁜가 보지 뭐 ㅎㅎ', w: 1, m: [2, 1, 1, 8, 7], panic: '읽씹 30분쯤은 그냥 커피 타임' },
      { text: '폰 확인 한 번쯤은 했을 텐데?', w: 4, m: [5, 4, 3, 5, 6], panic: '30분이면 폰 한 번은 봤을 시간인데…' },
      { text: '톡이 안 뜨네… 내 메시지가 이상한가', w: 7, m: [8, 7, 6, 3, 4], panic: '“안녕”이라고 보낸 게 실수였나 계속 재확인' },
      { text: '이미 머릿속으로 대화 3시간치 돌려봄', w: 10, m: [10, 9, 10, 2, 2], panic: '읽씹 30분 = 머릿속 시나리오 3시간' },
    ],
  },
  {
    id: 2,
    tag: '스토리 vs 카톡',
    title: '상대가 인스타 스토리는 올렸는데 내 카톡만 안 봤다?',
    options: [
      { text: '아 그냥 넘어감. 각자 사는 거지', w: 0, m: [1, 1, 2, 9, 8], panic: '스토리와 카톡은 별개의 세계' },
      { text: '스토리에 좋아요 하나 박고 기다림', w: 3, m: [4, 5, 3, 6, 7], panic: '일단 좋아요로 존재감만 살짝 남기기' },
      { text: '스토리 올린 시간부터 계산 들어감', w: 7, m: [8, 8, 7, 4, 4], panic: '스토리 업로드 시간과 내 톡의 타임라인 대조' },
      { text: '스토리 답장으로 “아 바쁘세요?” 남기기', w: 10, m: [10, 9, 9, 2, 3], panic: '“스토리는 보셨네요”를 가장 공손하게 번역' },
    ],
  },
  {
    id: 3,
    tag: '단답형',
    title: '“응” 단답형이 왔을 때',
    options: [
      { text: 'ㅇㅇ 하고 쿨하게 대화 종료', w: 0, m: [1, 2, 2, 10, 8], panic: '“응”은 그냥 문장 부호지' },
      { text: '나도 “응” 하고 똑같이 가봄 (속으론 쫄)', w: 4, m: [5, 6, 5, 5, 5], panic: '“응”이 오면 “응”으로 받아치는 자존심 배틀' },
      { text: '“아 나 뭐 잘못했나” 지난 카톡 올려봄', w: 7, m: [7, 9, 8, 3, 4], panic: '지난 카톡 20개를 거꾸로 정독 중' },
      { text: '단답 3연타면 손절 각 아니냐며 시뮬레이션', w: 10, m: [9, 10, 10, 2, 2], panic: '“응” 3연타 → 관계 종료 시나리오 재생' },
    ],
  },
  {
    id: 4,
    tag: '프사 변경',
    title: '상대가 프사/상태메시지를 바꿨다',
    options: [
      { text: '오 신경 쓰이네 ㅋㅋ', w: 2, m: [2, 3, 2, 8, 7], panic: '프사 바뀐 건 그냥 신기한 일' },
      { text: '바뀐 이유가 나랑 관련 있나 살짝 생각', w: 5, m: [5, 6, 6, 5, 5], panic: '새 프사, 혹시 나랑 찍은 사진 각?' },
      { text: '스토리 보면서 “이거 나랑 상관 있나” 분석', w: 8, m: [7, 9, 8, 3, 4], panic: '상태메시지 한 줄에 숨은 의미 심층 분석' },
      { text: '누구랑 놀았냐며 댓글 예정목록 작성', w: 10, m: [10, 10, 10, 2, 2], panic: '누구랑 찍은 거야? 댓글 예정목록 1번 대기' },
    ],
  },
  {
    id: 5,
    tag: '잘 자 후 접속',
    title: '“잘 자” 하고 2시간 뒤 온라인 떴다',
    options: [
      { text: '잠 안 자나 보지 뭐', w: 0, m: [1, 1, 1, 9, 8], panic: '잘 자고 일어났나 보다, 그게 전부' },
      { text: '오… 깜짝 놀라긴 함', w: 4, m: [5, 5, 3, 6, 6], panic: '어… 안 잤네? 정도의 가벼운 놀람' },
      { text: '저장해 둔 마지막 접속 시간과 대조', w: 7, m: [8, 8, 7, 4, 4], panic: '2시간 전 “잘 자”와 현재 접속 시간 타임스탬프' },
      { text: '“안 자???” 캡처해두고 인소 집필', w: 10, m: [10, 9, 10, 2, 2], panic: '안 자??? 스크린샷 저장 후 새벽 인소 1화 집필' },
    ],
  },
  {
    id: 6,
    tag: '카톡 1',
    title: '내가 먼저 연락했는데 “1”이 안 사라졌다',
    options: [
      { text: '바쁜가 보지, 나도 할 거 함', w: 1, m: [2, 2, 1, 8, 7], panic: '“1” 하나에 목숨 걸지 않기' },
      { text: '10분마다 들어가서 확인해 봄', w: 5, m: [7, 5, 4, 5, 5], panic: '10분 단위로 카톡방 재입장' },
      { text: '어디 오픈하냐며 목록 훔쳐봄', w: 8, m: [9, 8, 6, 3, 4], panic: '“1”이 안 사라지는 원인 추적: 오픈 목록 훔쳐보기' },
      { text: '“1”이 안 사라지는 시간의 비밀을 푸는 중', w: 10, m: [10, 9, 9, 2, 2], panic: '“1”이 안 사라지는 걸로 방정식 세우는 중' },
    ],
  },
  {
    id: 7,
    tag: '바빴어',
    title: '“바빠서 연락 못 했어”라는 말을 들었다',
    options: [
      { text: '그럴 수 있지~', w: 0, m: [1, 2, 1, 9, 9], panic: '바빴다니 그럴 수 있지, 끝' },
      { text: '바빴던 진짜 이유가 궁금', w: 4, m: [4, 5, 3, 6, 7], panic: '진짜 바빴던 건지 살짝 궁금한 정도' },
      { text: '바쁜 와중에도 폰은 봤겠지…', w: 7, m: [8, 7, 7, 4, 5], panic: '바쁜 와중에도 폰 잠금화면은 봤겠지…' },
      { text: '증거 찾아서 제출합니다 팀장님', w: 10, m: [9, 10, 9, 2, 3], panic: '알리바이 증거 수집 후 진상 조사 착수' },
    ],
  },
  {
    id: 8,
    tag: '이모티콘',
    title: '상대가 이모티콘만 보냈다',
    options: [
      { text: 'ㅋㅋ 귀여운 거 보내네', w: 1, m: [1, 2, 1, 8, 8], panic: '이모티콘도 귀여운 답장이지' },
      { text: '이모티콘도 답장이니 비슷하게 보냄', w: 4, m: [4, 5, 3, 6, 7], panic: '이모티콘으로 받은 만큼 이모티콘으로 돌려주기' },
      { text: '이모티콘 1개 = 대화 끊을 각?', w: 8, m: [8, 8, 8, 3, 4], panic: '이모티콘 한 장이면 대화 종료 신호인가…' },
      { text: '이모티콘에도 뜻이 있다며 해석 시작', w: 10, m: [9, 10, 10, 2, 3], panic: '이모티콘 표정과 각도로 속마음 해독 중' },
    ],
  },
  {
    id: 9,
    tag: '먼저 사과',
    title: '먼저 사과하고 나서 후회한 적',
    options: [
      { text: '거의 없음. 내가 틀리면 인정', w: 0, m: [1, 2, 1, 8, 10], panic: '미안할 땐 미안하다고, 후회는 안 해' },
      { text: '사과는 했는데 “먼저 하는 나 멋져” 정도', w: 3, m: [3, 4, 2, 7, 8], panic: '먼저 사과하는 나, 솔직히 좀 멋짐' },
      { text: '사과 후 5분 지나면 “왜 내가…” 생각', w: 7, m: [6, 7, 7, 4, 5], panic: '사과 후 5분 뒤 “왜 내가 먼저 했지” 후회 시작' },
      { text: '사과 후 머릿속으로 답장 대본 다시 씀', w: 10, m: [8, 9, 10, 2, 3], panic: '사과문 송출 후 답장 시나리오 3개 버전 재작성' },
    ],
  },
  {
    id: 10,
    tag: '연락 빈도',
    title: '연락 빈도 이상형',
    options: [
      { text: '바쁠 땐 알려주면 1일 1연락도 OK', w: 0, m: [1, 2, 1, 8, 9], panic: '1일 1연락이면 충분한 성숙한 관계' },
      { text: '하루 2~3번 서로 근황 공유', w: 3, m: [3, 4, 3, 6, 7], panic: '하루 2~3번 근황 공유가 이상적' },
      { text: '답장 속도가 내 기대치를 넘으면 안심', w: 6, m: [7, 6, 5, 4, 5], panic: '답장 속도로 안심을 채우는 타입' },
      { text: '실시간 위치 공유까지 해야 안심', w: 10, m: [10, 9, 8, 3, 3], panic: '실시간 위치 공유까지 있어야 마음이 놓임' },
    ],
  },
];

export const GRADES = [
  {
    idx: 0,
    range: [0, 20],
    level: 'Lv.0',
    name: 'AI급 냉혈한',
    tagline: '읽씹? “그런가 보다” 하는 편',
    stamp: '냉혈',
    tip: '읽씹은 대부분 상대의 일정 문제입니다. 오늘은 먼저 알림을 꺼보세요.',
    처방: [
      '카톡 알림은 켜두되, 10분 뒤에 답장하기',
      '상대의 페이스가 달라도 기분 상하지 않기',
      '궁금하면 솔직하게 “뭐 해?” 한 번 보내기',
    ],
  },
  {
    idx: 1,
    range: [21, 40],
    level: 'Lv.1',
    name: '쿨내나는 어른',
    tagline: '기다릴 줄 아는 게 진짜 멋이지',
    stamp: '쿨함',
    tip: '기다리는 건 여유가 아니라 능력입니다. 지금 페이스 그대로 가세요.',
    처방: [
      '기다리는 동안 내 할 일 한 개 끝내기',
      '“괜찮아?” 대신 “바빠?”로 가볍게 묻기',
      '답장 속도로 마음 점수 매기지 않기',
    ],
  },
  {
    idx: 2,
    range: [41, 60],
    level: 'Lv.2',
    name: '적당히 쫄보',
    tagline: '괜찮은 척하다 폰 두 번 확인',
    stamp: '쫄보',
    tip: '답장이 늦으면 상대는 바쁜 것뿐, 당신이 미움받은 게 아닙니다.',
    처방: [
      '폰 내려놓고 물 한 잔 마시기',
      '“내가 뭘 잘못했나” 질문 세 번은 금지',
      '답장 없으면 그냥 한 번 더 보내기 (장문 금지)',
    ],
  },
  {
    idx: 3,
    range: [61, 80],
    level: 'Lv.3',
    name: '카톡 감시자',
    tagline: '마지막 접속 시간까지 기억하는 중',
    stamp: '감시',
    tip: '확인하고 싶은 마음은 자연스러워요. 다만 확인은 짧게, 해석은 나중에.',
    처방: [
      '마지막 접속 시간 확인 앱 삭제하기',
      '확인 충동이 올 때 3분만 숨 참기',
      '의심 대신 “나 오늘 좀 보고 싶었어” 한 줄',
    ],
  },
  {
    idx: 4,
    range: [81, 100],
    level: 'Lv.4',
    name: '새벽 3시 장문 장인',
    tagline: '“자니?” → 3,000자 장문 발사 준비 완료',
    stamp: '장문',
    tip: '그 장문은 보내기 전에 메모장에 10분만 보관해보세요. 절반은 지워도 됩니다.',
    처방: [
      '새벽 3시 장문은 보내지 말고 저장하기',
      '제목만 3줄로 줄여서 쓰기',
      '답장 오면 보내기 전에 한 번만 다시 읽기',
    ],
  },
];

export function gradeFromScore(score) {
  const s = Math.max(0, Math.min(100, Math.round(Number(score) || 0)));
  return GRADES.find((g) => s >= g.range[0] && s <= g.range[1]) || GRADES[0];
}

export function clampScore(n) {
  const s = Math.round(Number(n));
  if (!Number.isFinite(s)) return 0;
  return Math.max(0, Math.min(100, s));
}

export function computeResult(answers) {
  // answers: array of option indices (length 10)
  let total = 0;
  const metricSums = [0, 0, 0, 0, 0];
  let top = { qIndex: 0, oIndex: 0, w: -1 };

  answers.forEach((oIndex, qIndex) => {
    const q = QUESTIONS[qIndex];
    const opt = q.options[oIndex] ?? q.options[0];
    total += opt.w;
    opt.m.forEach((v, i) => {
      metricSums[i] += v;
    });
    if (opt.w > top.w) {
      top = { qIndex, oIndex, w: opt.w };
    }
  });

  const score = clampScore(total);
  const grade = gradeFromScore(score);
  const metrics = metricSums.map((sum) => clampScore((sum / QUESTIONS.length) * 10));
  const topQ = QUESTIONS[top.qIndex];
  const topOpt = topQ.options[top.oIndex];

  return {
    score,
    gradeIdx: grade.idx,
    grade,
    metrics,
    top: {
      qIndex: top.qIndex,
      oIndex: top.oIndex,
      qTag: topQ.tag,
      qTitle: topQ.title,
      panic: topOpt.panic,
    },
    tip: grade.tip,
    prescription: grade.처방,
  };
}

export function hash4(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const n = (h >>> 0) % 10000;
  return String(n).padStart(4, '0');
}

export function sanitizeNick(raw) {
  if (raw == null) return '';
  // 제어문자/태그 제거, 앞뒤 공백 정리, 최대 12자
  const cleaned = String(raw)
    .replace(/[\u0000-\u001f\u007f<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return Array.from(cleaned).slice(0, 12).join('');
}

export function displayNick(nick) {
  const n = sanitizeNick(nick);
  return n || '익명의 멘헤라';
}

export function formatDate(d = new Date()) {
  const p = (v) => String(v).padStart(2, '0');
  return {
    date: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`,
    time: `${p(d.getHours())}:${p(d.getMinutes())}`,
    full: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`,
    compact: `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}${p(d.getHours())}${p(d.getMinutes())}`,
  };
}

export function parseCompactDate(str) {
  if (!str || !/^\d{12}$/.test(str)) return null;
  const y = Number(str.slice(0, 4));
  const mo = Number(str.slice(4, 6));
  const d = Number(str.slice(6, 8));
  const h = Number(str.slice(8, 10));
  const mi = Number(str.slice(10, 12));
  const dt = new Date(y, mo - 1, d, h, mi);
  if (Number.isNaN(dt.getTime())) return null;
  return formatDate(dt);
}

export function receiptNo(seed) {
  return `#2026-${hash4(seed)}`;
}

export function barcodeBars(seed, count = 44) {
  // deterministic bar widths (1~4 units) from seed
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const bars = [];
  let x = h >>> 0;
  for (let i = 0; i < count; i += 1) {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    bars.push({ w: 1 + (x % 4), gap: 1 + ((x >>> 3) % 2) });
  }
  return bars;
}

export function buildShareUrl(baseHref, { nick, score, gradeIdx, metrics, top, date }) {
  const url = new URL(baseHref);
  url.search = '';
  url.hash = '';
  const sp = new URLSearchParams();
  sp.set('n', sanitizeNick(nick) || '');
  sp.set('s', String(clampScore(score)));
  sp.set('t', String(gradeIdx));
  sp.set('m', metrics.join('-'));
  sp.set('q', String(top.qIndex));
  sp.set('o', String(top.oIndex));
  if (date && date.compact) sp.set('d', date.compact);
  url.search = sp.toString();
  return url.toString();
}

export function parseShareParams(search) {
  const sp = new URLSearchParams(search || '');
  if (!sp.has('s')) return null;
  const score = clampScore(sp.get('s'));
  const tRaw = Number(sp.get('t'));
  const grade = Number.isInteger(tRaw) && GRADES[tRaw] && GRADES[tRaw].range[0] <= score && score <= GRADES[tRaw].range[1]
    ? GRADES[tRaw]
    : gradeFromScore(score);
  const mRaw = (sp.get('m') || '').split('-').map((v) => Number(v));
  const metrics = mRaw.length === 5 && mRaw.every((v) => Number.isFinite(v))
    ? mRaw.map((v) => clampScore(v))
    : defaultMetricsForScore(score);
  const qRaw = Number(sp.get('q'));
  const oRaw = Number(sp.get('o'));
  let qIndex = Number.isInteger(qRaw) && qRaw >= 0 && qRaw < QUESTIONS.length ? qRaw : null;
  let oIndex = Number.isInteger(oRaw) && oRaw >= 0 && oRaw < 4 ? oRaw : null;
  if (qIndex === null || oIndex === null) {
    const pick = defaultTopForScore(score);
    qIndex = pick.qIndex;
    oIndex = pick.oIndex;
  }
  const q = QUESTIONS[qIndex];
  const opt = q.options[oIndex];
  const date = parseCompactDate(sp.get('d')) || null;
  return {
    nick: displayNick(sp.get('n')),
    rawNick: sanitizeNick(sp.get('n')),
    score,
    gradeIdx: grade.idx,
    grade,
    metrics,
    top: { qIndex, oIndex, qTag: q.tag, qTitle: q.title, panic: opt.panic },
    tip: grade.tip,
    prescription: grade.처방,
    date,
  };
}

export function defaultTopForScore(score) {
  const s = clampScore(score);
  if (s <= 20) return { qIndex: 4, oIndex: 0 };
  if (s <= 40) return { qIndex: 0, oIndex: 1 };
  if (s <= 60) return { qIndex: 2, oIndex: 2 };
  if (s <= 80) return { qIndex: 5, oIndex: 2 };
  return { qIndex: 4, oIndex: 3 };
}

export function defaultMetricsForScore(score) {
  const s = clampScore(score);
  const base = [0.95, 0.8, 0.9, 0.55, 0.6];
  return base.map((f, i) => clampScore(s * f + (i === 3 ? (100 - s) * 0.35 : 0)));
}
