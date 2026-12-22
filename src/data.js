// 연락 멘헤라 영수증 — 문항/채점/등급/모드/쌍방 케미/공유 데이터
// 재미로 보는 연애·연락 성향 밈 테스트입니다. (의학적 진단 아님)

export const DISCLAIMER = '재미로 보는 연애·연락 성향 밈 테스트입니다 (의학적 진단 아님)';

export const METRICS = [
  { key: 'obsession', name: '연락 집착력' },
  { key: 'sense', name: '눈치 센서' },
  { key: 'novel', name: '소설 집필력' },
  { key: 'pride', name: '자존심 방어력' },
  { key: 'recover', name: '화해 회복력' },
];

/* ───────────────────────── 수익화 2트랙 (v3.1) ───────────────────────── */
// 트랙 1 — 실제 작동: T.P STUDIO 외주 유입 배너 (크몽 판매글 #962461)
export const KMONG_URL = 'https://kmong.com/gig/962461';
export const KMONG_BANNER = {
  kicker: 'TRACK 01 · 바이럴 웹 외주',
  pill: '제작 문의',
  title: '이런 바이럴 웹·가게 홈페이지 만들어 드려요',
  desc: 'T.P STUDIO · 모바일 반응형 15만 원부터',
  cta: '크몽에서 견적 보기 →',
};

// 트랙 2 — 쿠팡 파트너스 준비형 슬롯.
// 지금은 모든 url이 빈 문자열이라 화면에 아무것도 노출되지 않는다(가짜·더미 링크 금지).
// 발급받은 쿠팡 파트너스 링크를 해당 등급의 url에 넣으면 카드 + 대가성 고지가 자동으로 뜬다.
export const COUPANG_DISCLOSURE =
  '이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.';

export const COUPANG_ITEMS = [
  {
    gradeIdx: 0,
    gradeLevel: 'Lv.0',
    gradeName: 'AI급 냉혈한',
    slot: '새벽 3시 멘탈 진정템',
    name: '침묵의 무음 벽시계',
    reason: '초침 소리도 신경 쓰이는 새벽, 시간을 덜 보게 해줄 물건',
    url: '',
  },
  {
    gradeIdx: 1,
    gradeLevel: 'Lv.1',
    gradeName: '쿨내나는 어른',
    slot: '새벽 3시 멘탈 진정템',
    name: '캐모마일 허브티',
    reason: '기다리는 동안 손에 쥐고 있을 따뜻한 한 잔',
    url: '',
  },
  {
    gradeIdx: 2,
    gradeLevel: 'Lv.2',
    gradeName: '적당히 쫄보',
    slot: '새벽 3시 멘탈 진정템',
    name: '손가락 스트레스 볼',
    reason: '답장 올 때까지 쥐어짜면 마음이 조금 풀리는 용도',
    url: '',
  },
  {
    gradeIdx: 3,
    gradeLevel: 'Lv.3',
    gradeName: '카톡 감시자',
    slot: '새벽 3시 멘탈 진정템',
    name: '새벽 감성 무드등',
    reason: '폰 대신 볼 것을 하나 두면 읽씹 확인 횟수가 줄어든다',
    url: '',
  },
  {
    gradeIdx: 4,
    gradeLevel: 'Lv.4',
    gradeName: '새벽 3시 장문 장인',
    slot: '새벽 3시 멘탈 진정템',
    name: '눈가 냉찜질 안대',
    reason: '장문 쓰고 울다가 잠 못 이룬 새벽의 붓기 진정용',
    url: '',
  },
];

// 등급별 쿠팡 슬롯 1개를 돌려준다. url이 비었거나 http(s)가 아니면 null → 화면 미노출.
export function coupangItemFor(gradeIdx, items = COUPANG_ITEMS) {
  const list = Array.isArray(items) ? items : [];
  const item = list.find((it) => it && it.gradeIdx === gradeIdx);
  if (!item) return null;
  const url = String(item.url || '').trim();
  if (!/^https?:\/\//i.test(url)) return null;
  return { ...item, url };
}

/* ───────────────────────── 모드 (썸 / 연애 중 / 짝사랑 중) ───────────────────────── */
export const MODES = [
  {
    key: 'some',
    label: '썸 타는 중',
    short: '썸',
    badge: 'MODE: 썸',
    emoji: '💘',
    desc: '아직 이름 붙이기 전, 답장 한 줄에 하루가 흔들리는 밀당 구간',
    hash: '썸타는중',
  },
  {
    key: 'dating',
    label: '연애 중',
    short: '연애',
    badge: 'MODE: 연애',
    emoji: '💞',
    desc: '사귀는 중, 익숙함이 무기지만 가끔 그게 독이 되는 구간',
    hash: '연애중',
  },
  {
    key: 'crush',
    label: '짝사랑 중',
    short: '짝사랑',
    badge: 'MODE: 짝사랑',
    emoji: '💓',
    desc: '내 마음만 한 발 앞서 있는, 답장 하나에 기분이 갈리는 구간',
    hash: '짝사랑중',
  },
];

export const DEFAULT_MODE = 'dating';

export function normalizeMode(raw) {
  const v = String(raw ?? '').trim().toLowerCase();
  if (v === 'some' || v === '썸' || v === '썸타는중' || v === 'soms' || v === 'flirt') return 'some';
  if (v === 'crush' || v === '짝사랑' || v === '짝사랑중' || v === 'one-sided' || v === 'onesided') return 'crush';
  if (v === 'dating' || v === '연애' || v === '연애중' || v === 'couple' || v === 'love') return 'dating';
  return DEFAULT_MODE;
}

export function modeInfo(raw) {
  const key = normalizeMode(raw);
  return MODES.find((m) => m.key === key) || MODES[1];
}

/* ───────────────────────── 문항 (모드별 태그·문구 변주 포함) ───────────────────────── */
// 각 선택지: w = 멘헤라 점수(0~10), m = [연락 집착력, 눈치 센서, 소설 집필력, 자존심 방어력, 화해 회복력] (0~10)
// modes: some(썸) / crush(짝사랑) 모드에서 달라지는 tag·title (dating은 기본값 사용)
export const QUESTIONS = [
  {
    id: 1,
    tag: '읽씹 30분',
    title: '상대가 내 카톡을 읽고 30분째 답이 없다',
    modes: {
      some: { tag: '썸 읽씹 30분', title: '썸인데 내 카톡을 읽고 30분째 답이 없다' },
      crush: { tag: '짝사랑 읽씹 30분', title: '짝사랑 상대가 내 카톡을 읽고 30분째 답이 없다' },
    },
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
    modes: {
      some: { tag: '썸 스토리 vs 카톡', title: '썸인데 내 카톡은 안 읽고 인스타 스토리는 새로 올라왔다' },
      crush: { tag: '짝사랑 스토리 vs 카톡', title: '짝사랑 상대가 내 카톡은 안 읽고 인스타 스토리는 새로 올렸다' },
    },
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
    modes: {
      some: { tag: '썸 단답형', title: '썸인데 신나서 길게 보냈더니 “ㅇㅇ” / “응” 한 글자 왔다' },
      crush: { tag: '짝사랑 단답형', title: '짝사랑 상대한테 길게 보냈는데 “ㅇㅇ” / “응” 한 글자 왔다' },
    },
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
    modes: {
      some: { tag: '썸 프사 변경', title: '썸 상대가 말없이 프사나 상메를 바꿨다' },
      crush: { tag: '짝사랑 프사 변경', title: '짝사랑 상대가 말없이 프사나 상메를 바꿨다' },
    },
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
    modes: {
      some: { tag: '썸 잘 자 후 활동', title: '썸인데 “잘 자” 하고 2시간 뒤 인스타 활동 중이 뜬다' },
      crush: { tag: '짝사랑 잘 자 후 활동', title: '짝사랑 상대가 “잘 자” 했는데 2시간 뒤 인스타 활동 중이 뜬다' },
    },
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
    modes: {
      some: { tag: '썸 안 사라지는 1', title: '썸인데 내가 먼저 보낸 카톡의 “1”이 몇 시간째 안 사라진다' },
      crush: { tag: '짝사랑 안 사라지는 1', title: '짝사랑 상대한테 먼저 보낸 카톡의 “1”이 몇 시간째 안 사라진다' },
    },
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
    modes: {
      some: { tag: '썸 바빴어', title: '썸인데 연락 없다가 “아 미안 오늘 너무 바빴어”라고 왔다' },
      crush: { tag: '짝사랑 바빴어', title: '짝사랑 상대가 연락 없다가 “아 미안 오늘 너무 바빴어”라고 왔다' },
    },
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
    modes: {
      some: { tag: '썸 이모티콘 1개', title: '썸인데 할 말 고민해서 보냈더니 이모티콘 딱 하나만 왔다' },
      crush: { tag: '짝사랑 이모티콘 1개', title: '짝사랑 상대한테 고민해서 보냈는데 이모티콘 딱 하나만 왔다' },
    },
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
    modes: {
      some: { tag: '썸 어색해진 뒤', title: '썸인데 살짝 어색해진 뒤 내가 먼저 연락했을 때 내 마음은?' },
      crush: { tag: '짝사랑 서운할 때', title: '짝사랑인데 서운한 일이 있고도 내가 먼저 연락했을 때 내 마음은?' },
    },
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
    modes: {
      some: { tag: '썸 연락 빈도', title: '솔직히 썸 타는 중엔 딱 이 정도는 연락해야 한다' },
      crush: { tag: '짝사랑 연락 빈도', title: '솔직히 짝사랑 중엔 딱 이 정도는 연락하고 싶다' },
    },
    options: [
      { text: '바쁠 땐 미리 말만 해주면 자기 전 한 번도 괜찮음', w: 0, m: [1, 2, 1, 9, 9], panic: '서로 생활 존중하는 쿨한 페이스' },
      { text: '아침·점심·저녁 근황 2~3번 정도면 충분함', w: 3, m: [3, 4, 3, 6, 7], panic: '적당한 안부 공유가 제일 오래감' },
      { text: '일상 공유 계속 하면서 30분~1시간 안에 답장 왔으면 좋겠음', w: 7, m: [8, 7, 6, 4, 5], panic: '1시간 넘게 연락 끊기면 살짝 불안해짐' },
      { text: '어디 가는지, 누구 만나는지, 언제 집에 가는지 실시간 보고가 편함', w: 10, m: [10, 9, 8, 2, 3], panic: '실시간 생존 신고가 있어야 하루가 평온함' },
    ],
  },
];

export function questionFor(q, modeRaw) {
  const mode = normalizeMode(modeRaw);
  const ov = q.modes?.[mode];
  return {
    ...q,
    tag: ov?.tag || q.tag,
    title: ov?.title || q.title,
  };
}

/* ───────────────────────── 5단계 등급 + 모드별 부제/처방 + 밈 별명 콘텐츠 ───────────────────────── */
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
    meme: '카톡계 수도승',
    roast: '읽씹 30분? 마음의 평화 그 자체. 머릿속 소설은 0페이지.',
    traits: [
      '답장 텀 기본 3시간, 내용은 “ㅇㅇ 확인~”',
      '스토리 하트는 꾸준히 누르지만 카톡은 자기 전 몰아서',
      '싸운 날도 “내일 보자”로 깔끔하게 종료',
    ],
    modes: {
      some: {
        tagline: '썸인데 너무 쿨해서 오히려 상대가 “나 관심 없나?” 초조해할지도',
        prescription: [
          '답장이 늦으면 “지금 보느라 늦었어” 한 줄은 챙기기',
          '하루 한 번 “뭐 해?” 가볍게 던져 리듬 만들기',
          '궁금한 건 꾹 참지 말고 한 번은 먼저 물어보기',
        ],
      },
      dating: {
        tagline: '읽씹? “그런가 보다” 하는 편',
        prescription: [
          '카톡 알림은 켜두되, 10분 뒤에 답장하기',
          '상대의 페이스가 달라도 기분 상하지 않기',
          '궁금하면 솔직하게 “뭐 해?” 한 번 보내기',
        ],
      },
      crush: {
        tagline: '짝사랑인데 이 평정심… 오히려 상대가 “얘 나 좋아하는 거 맞나?” 의문 가질 정도',
        prescription: [
          '호감 있으면 “보고 싶었어” 한 번쯤은 티 내기',
          '상대가 신호 보내면 30분 안에 답장하기',
          '쿨한 척 대신 작은 관심 한 줄이 더 통함',
        ],
      },
    },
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
    meme: '멘탈 방음벽 장착러',
    roast: '흔들리긴 하는데 티를 절대 안 내서 상대만 모름.',
    traits: [
      '답장은 대체로 30분~1시간, 말투는 늘 담백',
      '기분 상해도 혼자 정리하고 다음 날 평소처럼 “밥 먹었어?”',
      '“바빴나 보다~” 하고 넘기지만 답장 오면 은근 빨리 읽음',
    ],
    modes: {
      some: {
        tagline: '썸에서 이 정도 쿨함이면 상대가 “나 관심 있나?” 궁금해하는 정도',
        prescription: [
          '썸에선 가끔은 먼저 “보고 싶어” 티 내기',
          '상대가 늦으면 어디 갔는지 한 번만 물어보기',
          '쿨한 답장 뒤에 이모티콘 하나 붙여 온도 올리기',
        ],
      },
      dating: {
        tagline: '기다릴 줄 아는 게 진짜 멋이지',
        prescription: [
          '기다리는 동안 내 할 일 한 개 끝내기',
          '“괜찮아?” 대신 “바빠?”로 가볍게 묻기',
          '답장 속도로 마음 점수 매기지 않기',
        ],
      },
      crush: {
        tagline: '짝사랑하면서도 평정심 유지… 은근히 상대가 먼저 다가오는 타입',
        prescription: [
          '칭찬은 아끼지 말고 한 번에 한 가지씩',
          '상대 반응 없으면 억지로 해석하지 않기',
          '가끔은 먼저 만날 약속 하나 잡아보기',
        ],
      },
    },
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
    meme: '폰 두 번 보는 순애보',
    roast: '괜찮은 척하지만 폰은 이미 두 번 확인함.',
    traits: [
      '알림 안 오면 볼일 보다가도 슬쩍 폰 한 번 켜봄',
      '답장이 한 글자면 속으로 “내 말 애매했나?” 3초 재검토',
      '기분은 금방 올라오지만 “아니야~” 하고 괜찮은 척',
    ],
    modes: {
      some: {
        tagline: '썸 구간에서 안 달아오르려고 애쓰는 중, 폰은 계속 보는 중',
        prescription: [
          '답장 늦으면 “바빴어?” 한 번만 가볍게 묻기',
          '안달복달 대신 오늘 할 일 하나 먼저 끝내기',
          '“괜찮아” 대신 솔직하게 “살짝 서운했어”',
        ],
      },
      dating: {
        tagline: '괜찮은 척하다 폰 두 번 확인',
        prescription: [
          '폰 내려놓고 물 한 잔 마시기',
          '“내가 뭘 잘못했나” 질문 세 번은 금지',
          '답장 없으면 그냥 한 번 더 보내기 (장문 금지)',
        ],
      },
      crush: {
        tagline: '짝사랑이라 더 조심스러움, 답장 한 줄에 오늘 기분이 갈림',
        prescription: [
          '답장 텀으로 마음 점수 매기지 않기',
          '좋아하는 티는 숨기지 말고 칭찬 한 번씩',
          '상대의 행동을 혼자 해석하기 전에 물어보기',
        ],
      },
    },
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
    meme: '카톡계 영상 분석관',
    roast: '마지막 접속 시간까지 기억하고 스토리 업로드 시각까지 대조함.',
    traits: [
      '읽고 30분째 답 없으면 보낸 톡 다시 읽으며 복습',
      '인스타 스토리가 새로 뜨면 카톡 시간과 비교 분석',
      '답장 오면 “왜 이제 와?” 대신 일단 “ㅎㅎ 응~”',
    ],
    modes: {
      some: {
        tagline: '썸 타이밍엔 그 집중력이 독이 될 수도, 무기가 될 수도',
        prescription: [
          '확인 충동이 올 때 3분만 숨 참기',
          '스토리 업로드 시간 계산은 오늘부터 금지',
          '의심 질문 대신 “보고 싶어” 한 줄',
        ],
      },
      dating: {
        tagline: '마지막 접속 시간까지 기억하는 중',
        prescription: [
          '마지막 접속 시간 확인 앱 삭제하기',
          '확인 충동이 올 때 3분만 숨 참기',
          '의심 대신 “나 오늘 좀 보고 싶었어” 한 줄',
        ],
      },
      crush: {
        tagline: '짝사랑 상대의 모든 활동 시간표를 머릿속에 저장 중',
        prescription: [
          '상대의 모든 활동을 매시간 체크하지 않기',
          '추측 대신 “오늘 뭐 했어?” 가볍게 묻기',
          '기분이 갈릴 땐 친구한테 한 번 털어놓기',
        ],
      },
    },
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
    meme: '새벽 3시 장문 제조기',
    roast: '“자니?” 한 마디에 3,000자 장문 초안이 완성됨.',
    traits: [
      '답장이 늦으면 머릿속 12부작 드라마 완결까지 감',
      '장문 써 놓고 보내기 전에 10번 고치고 결국 “자?”로 축약',
      '이별 시뮬레이션 돌려놓고 다음 날 “밥 먹었어?” 보냄',
    ],
    modes: {
      some: {
        tagline: '썸에서 이 온도면 상대가 숨이 막힐 수도, 초콜릿보다 달콤할 수도',
        prescription: [
          '새벽 장문은 메모장에 10분 저장했다가 보내기',
          '질문은 한 번에 하나만, 장문은 3줄로 줄이기',
          '답장 속도보다 답장 내용을 보기',
        ],
      },
      dating: {
        tagline: '“자니?” → 3,000자 장문 발사 준비 완료',
        prescription: [
          '새벽 3시 장문은 보내지 말고 저장하기',
          '제목만 3줄로 줄여서 쓰기',
          '답장 오면 보내기 전에 한 번만 다시 읽기',
        ],
      },
      crush: {
        tagline: '짝사랑의 열정이 8부작 드라마를 넘어 시즌제로 감',
        prescription: [
          '답장 없을 때 “나 뭐 잘못했나” 결론 내리지 않기',
          '상대의 속도가 느려도 내 타이밍은 차분하게',
          '좋아함은 전하되 장문 폭격은 금지',
        ],
      },
    },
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

function gradeModeData(grade, modeRaw) {
  const mode = normalizeMode(modeRaw);
  return grade.modes?.[mode] || {};
}

export function computeResult(answers, modeRaw = DEFAULT_MODE) {
  // answers: array of option indices (length 10)
  const mode = normalizeMode(modeRaw);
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
  const md = gradeModeData(grade, mode);
  const metrics = metricSums.map((sum) => clampScore((sum / QUESTIONS.length) * 10));
  const topQ = questionFor(QUESTIONS[top.qIndex], mode);
  const topOpt = QUESTIONS[top.qIndex].options[top.oIndex];

  return {
    score,
    gradeIdx: grade.idx,
    grade,
    metrics,
    mode,
    modeLabel: modeInfo(mode).short,
    modeBadge: modeInfo(mode).badge,
    tagline: md.tagline || grade.tagline,
    meme: grade.meme,
    roast: grade.roast,
    traits: grade.traits,
    top: {
      qIndex: top.qIndex,
      oIndex: top.oIndex,
      qTag: topQ.tag,
      qTitle: topQ.title,
      panic: topOpt.panic,
    },
    tip: grade.tip,
    prescription: md.prescription || grade.처방,
  };
}

/* ───────────────────────── 쌍방 케미 (두 사람 비교) ───────────────────────── */
export const DUO_CHEMISTRY = [
  {
    id: 'double_rocket',
    name: '폭주 기관차 커플',
    emoji: '🚂',
    tag: '둘 다 81%+ 멘헤라, 새벽 3시 장문 폭격형',
    desc: '둘 다 새벽 3시에 3,000자 장문을 주고받는 사이. 서로가 서로의 최고 자극제.',
    rx: '장문은 보내기 전에 10분만 메모장에 보관하기 · 하루 한 번은 통화로 정리하기',
  },
  {
    id: 'midnight_watch',
    name: '서로 눈치보다 새벽 4시',
    emoji: '👀',
    tag: '둘 다 눈치 센서 MAX, 서로 소설 집필 중',
    desc: '읽씹 5분에 서로 8부작 소설을 쓰는 중. 안 읽은 게 아니라 서로 타이밍을 보고 있을 가능성이 큼.',
    rx: '추측 대신 “나 지금 보고 싶어” 한 줄 먼저 보내기',
  },
  {
    id: 'deadpan_soulmates',
    name: '천생연분 무덤덤즈',
    emoji: '🧘',
    tag: '둘 다 쿨해서 서로 안 흔들리는 평화 그 자체',
    desc: '읽씹해도 서로 “그럴 수 있지~” 하는 조합. 안정적이지만 가끔은 설렘이 필요함.',
    rx: '가끔은 먼저 “보고 싶다” 티 내기 · 주 1회 예약 데이트 만들기',
  },
  {
    id: 'temp_gap',
    name: '한쪽만 애타는 온도차 주의보',
    emoji: '🌡️',
    tag: '온도차 30%p 이상, 한쪽만 새벽 감성',
    desc: '한쪽은 장문 준비 완료, 한쪽은 다음 날 오후에 “ㅇㅇ”. 서로의 기본 온도를 맞춰야 함.',
    rx: '쿨한 쪽은 하루 한 번 선제 연락 · 애타는 쪽은 답장 시간 말고 답장 내용 보기',
  },
  {
    id: 'gear_mismatch',
    name: '톱니 어긋난 삐걱 커플',
    emoji: '⚙️',
    tag: '답장 텀에서 자주 어긋나는 한 쫄보 + 한 쿨함',
    desc: '한쪽은 폰 두 번 확인, 한쪽은 알림 꺼둠. 서로 다르니까 자주 삐걱하지만 맞춰 가면 단단해짐.',
    rx: '서로의 기본 답장 텀을 합의하기 (바쁘면 “늦어” 한 줄이 국룰)',
  },
  {
    id: 'calm_submarine',
    name: '쿨쿨 잠수함 듀오',
    emoji: '🤿',
    tag: '둘 다 적당히 쿨하고 적당히 챙기는 잠수형',
    desc: '연락이 뚝뚝 끊겨도 서로 안 흔들림. 편하지만 가끔 “우리 괜찮은 거지?” 확인이 필요함.',
    rx: '주 1회는 서로 근황 한 줄씩 공유하기 · “오늘 뭐 했어?” 한 번씩',
  },
  {
    id: 'balanced_flutter',
    name: '평화롭지만 은근 불안한 동지',
    emoji: '🫶',
    tag: '비슷한 온도로 서로 챙기다 가끔 혼자 소설 쓰는 사이',
    desc: '점수도 비슷하고 답장 텀도 비슷함. 서로 마음은 편하지만 가끔 괜히 혼자 해석하는 조합.',
    rx: '불안해지는 순간엔 확인하지 말고 3분 숨 참았다가 한 번만 묻기',
  },
];

export const MODE_COMBOS = {
  'some+some': { label: '썸 × 썸', note: '서로 호감 확신이 없어서 밀당만 끝판왕인 단계' },
  'some+dating': { label: '썸 × 연애', note: '한쪽은 설레고 한쪽은 익숙한 미묘한 온도차' },
  'some+crush': { label: '썸 × 짝사랑', note: '호감의 방향이 살짝 어긋난 아슬아슬한 구도' },
  'dating+dating': { label: '연애 × 연애', note: '서로가 서로에게 안정제가 되는 커플' },
  'dating+crush': { label: '연애 × 짝사랑', note: '카톡 속에선 이미 옆자리를 차지한 구도' },
  'crush+crush': { label: '짝사랑 × 짝사랑', note: '서로 마음만 앞서 있는 새벽 감성 듀오' },
};

const MODE_ORDER = { some: 0, dating: 1, crush: 2 };

export function modeCombo(modeA, modeB) {
  const a = normalizeMode(modeA);
  const b = normalizeMode(modeB);
  const [x, y] = [a, b].sort((p, q) => MODE_ORDER[p] - MODE_ORDER[q]);
  const key = `${x}+${y}`;
  return { key, ...(MODE_COMBOS[key] || MODE_COMBOS['dating+dating']), keys: [x, y] };
}

function duoSide(input) {
  const score = clampScore(input.score);
  const grade = input.grade && input.grade.idx === gradeFromScore(score).idx ? input.grade : gradeFromScore(score);
  const metrics = Array.isArray(input.metrics) && input.metrics.length === 5
    ? input.metrics.map((v) => clampScore(v))
    : defaultMetricsForScore(score);
  return {
    nick: displayNick(input.nick),
    score,
    grade,
    gradeIdx: grade.idx,
    metrics,
    mode: normalizeMode(input.mode),
    modeLabel: modeInfo(input.mode).short,
    modeBadge: modeInfo(input.mode).badge,
  };
}

export function computeDuo(meInput, otherInput) {
  const me = duoSide(meInput || {});
  const other = duoSide(otherInput || {});
  const hi = Math.max(me.score, other.score);
  const lo = Math.min(me.score, other.score);
  const diff = hi - lo;
  const avg = Math.round((me.score + other.score) / 2);
  const byId = (id) => DUO_CHEMISTRY.find((c) => c.id === id);

  let chem;
  if (lo >= 81 || avg >= 88) chem = byId('double_rocket');
  else if (avg >= 61) chem = byId('midnight_watch');
  else if (hi <= 35 && diff <= 20) chem = byId('deadpan_soulmates');
  else if (diff >= 30) chem = byId('temp_gap');
  else if (diff >= 15) chem = byId('gear_mismatch');
  else if (avg <= 45) chem = byId('calm_submarine');
  else chem = byId('balanced_flutter');

  const combo = modeCombo(me.mode, other.mode);
  const leader = me.score > other.score ? 'me' : me.score < other.score ? 'them' : 'tie';

  return {
    a: me,
    b: other,
    hi,
    lo,
    diff,
    avg,
    leader,
    chemistry: chem,
    modeCombo: combo,
    metrics: METRICS.map((m, i) => ({
      key: m.key,
      name: m.name,
      mine: me.metrics[i],
      theirs: other.metrics[i],
      diff: me.metrics[i] - other.metrics[i],
    })),
    line: chem.rx,
  };
}

/* ───────────────────────── 공유 URL · 유틸 ───────────────────────── */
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

export function buildShareUrl(baseHref, { nick, score, gradeIdx, metrics, top, date, mode }) {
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
  sp.set('r', normalizeMode(mode));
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
  let mRaw = (sp.get('m') || '').split(/[-,\s]+/).filter((v) => v !== '').map((v) => Number(v));
  if (mRaw.length === 5 && mRaw.every((v) => Number.isFinite(v) && v >= 0 && v <= 10)) {
    // 0~10 스케일 compact 지표도 허용 (예: m=8,7,9,4,3)
    mRaw = mRaw.map((v) => v * 10);
  }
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
  // 기존 ?from= 닉네임 별칭과 n 둘 다 허용 (n 우선)
  const nickRaw = sp.get('n') || sp.get('from') || '';
  const mode = normalizeMode(sp.get('r') || sp.get('mode') || sp.get('rel') || DEFAULT_MODE);
  const mInfo = modeInfo(mode);
  const md = gradeModeData(grade, mode);
  const q = questionFor(QUESTIONS[qIndex], mode);
  const opt = QUESTIONS[qIndex].options[oIndex];
  const date = parseCompactDate(sp.get('d')) || null;
  return {
    nick: displayNick(nickRaw),
    rawNick: sanitizeNick(nickRaw),
    score,
    gradeIdx: grade.idx,
    grade,
    metrics,
    mode,
    modeLabel: mInfo.short,
    modeBadge: mInfo.badge,
    tagline: md.tagline || grade.tagline,
    meme: grade.meme,
    roast: grade.roast,
    traits: grade.traits,
    top: { qIndex, oIndex, qTag: q.tag, qTitle: q.title, panic: opt.panic },
    tip: grade.tip,
    prescription: md.prescription || grade.처방,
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

export function buildStoryCopy({ nick, score, grade, mode, tagline, meme, roast, url }) {
  const m = modeInfo(mode);
  const n = displayNick(nick);
  const lines = [
    `[연락 멘헤라 영수증 · ${m.short}편]`,
    `${n} → ${clampScore(score)}% · ${grade.level} ${grade.name}`,
    `“${tagline || grade.tagline}”`,
    `밈 별명: ${meme || grade.meme} — ${roast || grade.roast}`,
    `#연락멘헤라영수증 #${m.hash}`,
  ];
  if (url) lines.push(url);
  return lines.join('\n');
}
