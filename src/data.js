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
    title: '상대가 내 카톡을 읽고 30분째 답이 없다',
    options: [
      { text: '바쁘거나 화장실 갔겠지 뭐. 내 할 거 함', w: 0, m: [1, 1, 1, 9, 8], panic: '읽씹 30분쯤은 그냥 화장실 타임' },
      { text: '알림 울리면 바로 보려고 폰 한 번 슬쩍 봄', w: 3, m: [4, 4, 2, 6, 7], panic: '안 기다리는 척하면서 폰 화면 한 번 켬' },
      { text: '“아 내 말이 좀 애매했나?” 방금 보낸 톡 다시 읽음', w: 7, m: [8, 8, 7, 3, 4], panic: '방금 보낸 2줄짜리 톡 5번째 복습 중' },
      { text: '혼자 기분 나빠졌다가, 걱정됐다가, 이미 이별 시뮬레이션 돌림', w: 10, m: [10, 9, 10, 2, 2], panic: '읽씹 30분 = 머릿속 드라마 12부작 완결' },
    ],
  },
  {
    id: 2,
    tag: '스토리 vs 카톡',
    title: '내 카톡은 안 읽었는데 인스타 스토리는 새로 올라왔다',
    options: [
      { text: '원래 카톡보다 인스타 먼저 보는 사람도 있지~', w: 0, m: [1, 1, 1, 9, 9], panic: '스토리랑 카톡은 별개의 세계' },
      { text: '조금 서운하긴 한데 일단 스토리 하트만 누르고 넘김', w: 4, m: [4, 5, 3, 6, 6], panic: '하트로 은은하게 “나 살아있어” 표시' },
      { text: '몇 분 전에 올렸는지 계산하고 카톡이랑 시간 비교함', w: 7, m: [8, 8, 7, 4, 4], panic: '스토리 업로드 시각 vs 내 카톡 전송 시각 대조 완료' },
      { text: '“오 스토리 올릴 시간은 있네?” 하면서 바로 캡처하거나 답장 쏘고 싶음', w: 10, m: [10, 10, 9, 2, 2], panic: '스토리는 올리면서 내 톡은? 급발진 직전' },
    ],
  },
  {
    id: 3,
    tag: '단답형',
    title: '신나서 길게 보냈는데 “ㅇㅇ” / “응” 한 글자 왔다',
    options: [
      { text: '별생각 없음. 귀찮거나 바쁜가 보지', w: 0, m: [1, 2, 1, 10, 8], panic: '“응”은 그냥 마침표로 받아들임' },
      { text: '기분 살짝 식어서 나도 똑같이 짧게 답장함', w: 4, m: [4, 6, 4, 7, 5], panic: '받은 만큼 돌려주는 무언의 단답 대결' },
      { text: '“나 뭐 잘못 말했나?” 앞 대화 쭉 올려서 다시 찾아봄', w: 7, m: [7, 9, 8, 3, 4], panic: '오전부터 나눈 카톡 거꾸로 정독 중' },
      { text: '“화났어?” “왜 말이 짧아?” 바로 물어보거나 혼자 시무룩해짐', w: 10, m: [9, 10, 10, 2, 3], panic: '단답 1타에 멘탈 바로 흔들림' },
    ],
  },
  {
    id: 4,
    tag: '프사 변경',
    title: '상대가 말없이 프사나 상메를 바꿨다',
    options: [
      { text: '오 바꿨네? 잘 나왔다~ 하고 끝', w: 0, m: [1, 2, 1, 9, 8], panic: '프사 바뀐 건 그냥 새 사진 올린 것' },
      { text: '확대해서 보고 배경이 어디인지 슬쩍 궁금해짐', w: 3, m: [4, 5, 3, 6, 7], panic: '새 프사 배경이랑 손끝까지 확대 완료' },
      { text: '상메 한 줄이 나한테 하는 말인가 계속 곱씹음', w: 7, m: [7, 9, 8, 3, 4], panic: '상메 노래 가사 검색해서 해석까지 끝냄' },
      { text: '“누가 찍어줬어?” “이거 무슨 뜻이야?” 바로 캐묻고 싶어짐', w: 10, m: [10, 10, 10, 2, 2], panic: '프사 하나 바꿨을 뿐인데 FBI 출동' },
    ],
  },
  {
    id: 5,
    tag: '잘 자 후 활동',
    title: '분명 “잘 자” 했는데 2시간 뒤 인스타 활동 중이 뜬다',
    options: [
      { text: '잠 안 와서 릴스 좀 보나 보지 뭐', w: 0, m: [1, 1, 1, 9, 8], panic: '잘 자고 잠 안 오는 게 국룰이지' },
      { text: '“어? 안 자네?” 싶지만 그냥 나도 릴스 보고 잠', w: 3, m: [4, 5, 3, 6, 7], panic: '잠깐 눈길 갔다가 그냥 다시 릴스행' },
      { text: '괜히 잠 다 깨서 “아직 안 자?” 보낼까 말까 10분 고민함', w: 7, m: [8, 8, 7, 4, 4], panic: '“안 자?” 쳤다가 지웠다가 반복 중' },
      { text: '“나한테만 잘 자라고 한 거 아냐?” 온갖 의심으로 밤샘', w: 10, m: [10, 9, 10, 2, 2], panic: '초록불 하나로 새벽 3시까지 잠 못 잠' },
    ],
  },
  {
    id: 6,
    tag: '안 사라지는 1',
    title: '내가 먼저 보낸 카톡의 “1”이 몇 시간째 안 사라진다',
    options: [
      { text: '폰을 안 보나 보네. 나중에 답 오겠지~', w: 0, m: [1, 1, 1, 9, 9], panic: '숫자 1은 그냥 숫자 1일 뿐' },
      { text: '답 올 때쯤 됐나 싶어서 30분에 한 번씩 확인함', w: 4, m: [6, 4, 3, 5, 6], panic: '카톡 열었다 닫았다 은근히 체크 중' },
      { text: '미리보기로만 읽고 일부러 안 누르는 건가 싶음', w: 7, m: [9, 8, 7, 3, 4], panic: '알림창으로 다 읽고 씹는 중일 거라 확신' },
      { text: '점점 불안해져서 “바빠?” “괜찮아?” 한 번 더 보내버림', w: 10, m: [10, 9, 9, 2, 3], panic: '결국 못 참고 더블톡 발사 완료' },
    ],
  },
  {
    id: 7,
    tag: '바빴어',
    title: '연락 없다가 “아 미안 오늘 너무 바빴어”라고 왔다',
    options: [
      { text: '“고생했어! 푹 쉬어” 하고 진짜 별일 아님', w: 0, m: [1, 2, 1, 9, 9], panic: '바빴으면 당연히 그럴 수 있지' },
      { text: '“그렇구나” 넘기는데 오늘 뭐 하느라 바빴는지는 궁금함', w: 3, m: [4, 5, 3, 6, 7], panic: '믿긴 믿는데 오늘 일정은 살짝 궁금' },
      { text: '“화장실 갈 때 10초는 있었을 텐데…” 속으로 서운함', w: 7, m: [8, 7, 7, 4, 4], panic: '“10초도 없었어?” 목구멍까지 올라옴' },
      { text: '“나한테 쓸 시간 1분도 없는 거지?” 결국 서운한 거 다 터짐', w: 10, m: [9, 10, 10, 2, 2], panic: '이해하는 척하다가 서운함 폭발' },
    ],
  },
  {
    id: 8,
    tag: '이모티콘 1개',
    title: '할 말 고민해서 보냈는데 이모티콘 딱 하나만 왔다',
    options: [
      { text: '귀엽네 ㅋㅋ 대충 잘 읽었다는 뜻이지', w: 0, m: [1, 2, 1, 9, 8], panic: '이모티콘도 충분히 다정한 답장' },
      { text: '나도 대충 이모티콘 하나 보내고 대화 자연스럽게 닫음', w: 3, m: [3, 4, 2, 7, 7], panic: '이모티콘에는 이모티콘으로 평화롭게 종료' },
      { text: '“아 더 말하기 싫다는 건가?” 갑자기 기죽어서 멈춤', w: 7, m: [8, 8, 8, 3, 4], panic: '이모티콘 1개 = 대화 차단 신호로 수신' },
      { text: '이모티콘 표정이랑 말투까지 따지면서 내 말 실수했나 찾음', w: 10, m: [9, 10, 10, 2, 3], panic: '이모티콘 표정 분석으로 혼자 10분 고민' },
    ],
  },
  {
    id: 9,
    tag: '싸우고 난 뒤',
    title: '살짝 서운하거나 다투고 먼저 사과·연락했을 때 내 마음은?',
    options: [
      { text: '풀리면 장땡! 내가 먼저 해도 전혀 안 억울함', w: 0, m: [1, 2, 1, 7, 10], panic: '먼저 푸는 게 결국 둘 다 편함' },
      { text: '조금 자존심 상하긴 해도 일단 풀고 나면 금방 잊음', w: 3, m: [3, 4, 3, 6, 8], panic: '30분만 살짝 삐지고 바로 해피엔딩' },
      { text: '보내고 5분 지나니까 “왜 내가 먼저 숙였지?” 억울해짐', w: 7, m: [6, 8, 7, 5, 4], panic: '사과한 나 자신한테 뒤늦게 배신감 느낌' },
      { text: '답장 올 때까지 심장 쿵쾅거리면서 말투 100번 고쳐 썼다 지웠다 함', w: 10, m: [9, 9, 10, 2, 3], panic: '장문 사과문 초안만 메모장에 4개 저장됨' },
    ],
  },
  {
    id: 10,
    tag: '연락 빈도',
    title: '솔직히 연인 사이에 딱 이 정도는 연락해야 한다',
    options: [
      { text: '바쁠 땐 미리 말만 해주면 자기 전 한 번도 괜찮음', w: 0, m: [1, 2, 1, 9, 9], panic: '서로 생활 존중하는 쿨한 페이스' },
      { text: '아침·점심·저녁 근황 2~3번 정도면 충분함', w: 3, m: [3, 4, 3, 6, 7], panic: '적당한 안부 공유가 제일 오래감' },
      { text: '일상 공유 계속 하면서 30분~1시간 안에 답장 왔으면 좋겠음', w: 7, m: [8, 7, 6, 4, 5], panic: '1시간 넘게 연락 끊기면 살짝 불안해짐' },
      { text: '어디 가는지, 누구 만나는지, 언제 집에 가는지 실시간 보고가 편함', w: 10, m: [10, 9, 8, 2, 3], panic: '실시간 생존 신고가 있어야 하루가 평온함' },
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
