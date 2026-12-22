# 🧾 연락 멘헤라 영수증

> 카톡 답장 하나에 몇 번 흔들리는지 30초 만에 뽑아드립니다.

인스타 스토리·스레드·카톡에서 친구들끼리 **"나 81% 나옴 ㅋㅋ 너는?"** 하고 캡처·공유하게 만드는 초경량 바이럴 밈 웹앱입니다.
**v3.1 업그레이드**: 💰 **수익화 2트랙** — 가짜 990원 목업을 걷어내고 ① **크몽 #962461 외주 유입 배너**(실제 새 탭 이동) + ② **쿠팡 파트너스 준비형 슬롯**(등급별 「새벽 3시 멘탈 진정템」, URL 채우면 자동 노출) · 🖼️ **OG 썸네일 1200×630 + 절대 URL 메타 태그**(카톡·인스타·스레드 공유 카드).
**v3 기능**: 💞 **쌍방 케미 영수증**(공유 링크로 둘이 비교 → 1080×1920 스토리 PNG) · 💘 **썸/연애 중/짝사랑 중 3모드** · 🔊 **Web Audio 감열지 출력음(지이이잉→쿵!) + 진동 + 도장 slam/프린트 연출** · 📊 **등급별 밈 별명·팩폭·카톡 특징 3줄·스토리 복붙 멘트**.
**지뢰계(Jirai-kei) × 새벽 3시 카톡 × 핑크·블랙 감열지 영수증** 감성으로 리뉴얼했습니다 — 딥 버건디-블랙 배경(`#140A10 → #1F0E18`, 도트 격자 + 핑크 글로우), 옅은 베이비 핑크 감열지(`#FFF2F6` / `#FFE8F0` + 핑크 체크 패턴), 핫체리 핑크(`#FF3E7F`)·잉크 블랙(`#180C12`)·실버 그레이, 레이스 상하 테두리·리본·깨진 하트+반창고·삐뚤어진 스탬프 도장·픽셀 상태 배지(`03:17 AM`, `READ 1`, `NO REPLY…`, `BAT 3%`)로 구성했습니다.
인스타 스토리용 1080×1920 PNG(`receiptCanvas.js`)도 같은 팔레트·장식으로 그려집니다.

> ⚠️ **재미로 보는 연애·연락 성향 밈 테스트입니다 (의학적 진단 아님).**
> 모든 문항과 결과는 카톡 답장 속도·읽씹·인스타 스토리·잠수 같은 유쾌한 일상 상황만 다룹니다.

---

## ✨ 핵심 기능

| 화면 | 내용 |
| --- | --- |
| **첫 화면** | 390×844 모바일에서 스크롤 없이 바로 시작. 타이틀 + 한 줄 부제 + **관계 모드 3버튼(썸 타는 중/연애 중/짝사랑 중, 기본 연애 중)** + 닉네임(선택) + `영수증 뽑기 시작 →` 버튼(58px) |
| **테스트 10문항** | 한 화면 1문항 · 4지선다(0~10점 가중치, 총점 0~100% 환산) · **상단 모드 칩(MODE: 썸/연애/짝사랑, 퀴즈 중에도 전환 가능)** · 모드별 문항 태그·문구 변주 · 10칸 진행 바 · 선택 즉시 다음 문항 · `← 이전`으로 돌아가면 이전 선택 복원 |
| **결과 영수증** | 상단 스테이터스 바(`♡ 03:17 AM · 읽씹 경보 ON · 배터리 4%`) · **`MODE: 썸/연애/짝사랑` 배지** · `RECEIPT NO. #2026-XXXX` · 발급 일시 · 닉네임 · **핫핑크 멘헤라 지수 XX%** · 5단계 등급(모드별 부제) · 등급 스티커(81~100%는 **`응급 진정 필요`** 도장 slam!) · 항목표 5종 · **최대 발작 버튼 TOP 1** · **모드 맞춤 응급 진정 처방 3줄** · **밈 별명·한 줄 팩폭·이 사람 카톡 특징 3줄** · 픽셀 배지 · 바코드 · 오늘의 팁 |
| **프린트 · 도장 연출** | 결과 진입 시 **감열지 슬롯에서 영수증이 스르륵(`printOut`)** → 1.02초 뒤 도장이 위에서 **쾅(`stampSlam`)** + 화면 미세 흔들림(`microShake`). **Web Audio API 합성**(외부 MP3 0개): 감열지 `지이이잉—` 출력음 → 도장 `쿵!`, 문항 선택 틱/팝, 상단 **🔊/🔇 음소거 토글**, 모바일 **진동**(`navigator.vibrate`) |
| **결과 유형별 밈 콘텐츠** | 5등급별 밈 별명(예: `카톡계 수도승`, `폰 두 번 보는 순애보`, `카톡계 영상 분석관`, `새벽 3시 장문 제조기`) · 한 줄 팩폭 · 카톡 특징 3줄 · **인스타 스토리·스레드 복붙 멘트 자동 생성 + [멘트 복사]** |
| **영수증 이미지 저장 (PNG)** | HTML5 Canvas로 **1080×1920** 인스타 스토리용 영수증 PNG(모드 배지·밈 별명·모드 맞춤 처방 포함)를 실제 생성·다운로드 |
| **도전장 링크 복사** | `내 닉네임 넣고 친구/연인 도전장 만들기` 버튼. `?n=닉네임&s=점수&t=등급&m=지표5&q=문항&o=선택지&r=모드&d=발급시각` (닉네임 비워도 `익명의 멘헤라`로 동작) |
| **친구 도전 화면** | 공유 링크 접속 시 *"OO님이 XX% 멘헤라 영수증을 보냈습니다 — 나는 몇 %일까?"* 배너(상대 모드 표시) + 보낸 사람 영수증 미리보기 + `나도 영수증 뽑기 시작 →` |
| **💞 쌍방 케미 영수증** | 도전장으로 들어온 사람이 10문항을 끝내면 결과에 **「쌍방 케미 영수증」 탭/카드**: 두 사람 점수·차이·평균 · 7종 케미 등급(`폭주 기관차 커플`, `서로 눈치보다 새벽 4시`, `천생연분 무덤덤즈`, `한쪽만 애타는 온도차 주의보`, `톱니 어긋난 삐걱 커플`, `쿨쿨 잠수함 듀오`, `평화롭지만 은근 불안한 동지`) · 모드 조합 반영 · 5개 지표 1:1 비교 막대 · 한 줄 처방전 · **1080×1920 쌍방 케미 스토리 PNG 저장** |
| **수익화 2트랙 (v3.1)** | 결과 하단 `MADE BY T.P STUDIO · 2 TRACKS` 카드 — ① **「이런 바이럴 웹·가게 홈페이지 만들어 드려요」 / 「T.P STUDIO · 모바일 반응형 15만 원부터」** → 클릭 시 `https://kmong.com/gig/962461` 새 탭(`target="_blank" rel="noopener noreferrer"`) · ② **등급별 「새벽 3시 멘탈 진정템」 쿠팡 파트너스 슬롯** — `COUPANG_ITEMS[].url`이 빈 값이면 **화면에 전혀 노출되지 않고**, url을 채우면 카드 + 대가성 고지(`COUPANG_DISCLOSURE`)가 자동으로 뜸 |
| **OG 썸네일 (v3.1)** | `public/og-image.png` (**1200×630**, 핑크 감열지 영수증 + "읽씹 30분째... 나만 이래?" + `03:17 AM`) · `index.html`에 `og:type/og:title/og:description/og:image/og:url` + `twitter:card=summary_large_image`/`twitter:image` 절대 URL 메타 태그 완비 |

### 5단계 밈 등급

| 점수 | 등급 |
| --- | --- |
| 0~20% | Lv.0 · AI급 냉혈한 — 밈 별명 `카톡계 수도승` |
| 21~40% | Lv.1 · 쿨내나는 어른 — 밈 별명 `멘탈 방음벽 장착러` |
| 41~60% | Lv.2 · 적당히 쫄보 — 밈 별명 `폰 두 번 보는 순애보` |
| 61~80% | Lv.3 · 카톡 감시자 — 밈 별명 `카톡계 영상 분석관` |
| 81~100% | Lv.4 · 새벽 3시 장문 장인 — 밈 별명 `새벽 3시 장문 제조기` |

### 관계 모드 3종

| 키 | 이름 | 효과 |
| --- | --- | --- |
| `some` | 💘 썸 타는 중 | 10문항 태그·제목 변주, 등급 부제·처방전·영수증 배지 `MODE: 썸` |
| `dating` (기본) | 💞 연애 중 | 기본 문항·부제·처방·배지 `MODE: 연애` |
| `crush` | 💓 짝사랑 중 | 10문항 태그·제목 변주, 등급 부제·처방전·영수증 배지 `MODE: 짝사랑` |

---

## 🛠 기술 스택

- **Vite 8 + Vanilla JS (ES Modules) + 순수 CSS** — React 없이 단일 번들(약 88KB / gzip 28KB)
- **Web Audio API 합성 사운드**(`src/sound.js`) — 외부 오디오 파일 0개, 첫 사용자 인터랙션 후 AudioContext 활성화·자동재생 정책 안전 처리
- 외부 유료 API·서버·DB 없음: **100% 클라이언트에서 즉시 동작**
- 결과 PNG: 외부 라이브러리 없이 Canvas 2D로 직접 드로잉 (Noto Sans KR / IBM Plex Mono)
- 폰트: Google Fonts CDN(Noto Sans KR, IBM Plex Mono), 오프라인 시 시스템 폰트로 자연 폴백
- `vite.config.js`의 `base: './'` → Vercel / Netlify / Cloudflare Pages / GitHub Pages(하위 경로) 어디든 그대로 배포 가능

### 폴더 구조

```
projects/menhera-receipt/
├── index.html              # 진입 HTML (폰트, 파비콘, 설명·OG/Twitter 메타)
├── vite.config.js          # base:'./', dist 출력
├── public/
│   └── og-image.png        # 1200×630 OG 썸네일 (scripts/og.mjs로 생성, dist로 복사됨)
├── src/
│   ├── main.js             # 화면 상태머신·렌더·이벤트·공유/저장 로직 + 수익화 2트랙 카드
│   ├── data.js             # 10문항·5등급·처방·공유 URL + KMONG_URL/KMONG_BANNER/COUPANG_ITEMS/COUPANG_DISCLOSURE
│   ├── receiptCanvas.js    # 1080×1920 스토리 PNG Canvas 드로잉 (개인 영수증 + 쌍방 케미 renderDuoStoryCanvas)
│   ├── sound.js            # Web Audio 합성(감열지 지이이잉·도장 쿵·틱) + 진동 + 음소거 상태
│   └── styles.css          # 지뢰계 핑크·블랙 감열지 영수증 스타일 + 프린트/도장 애니메이션 (모바일 퍼스트)
├── scripts/
│   ├── og.mjs              # Playwright HTML→PNG로 public/og-image.png(1200×630) 생성 (npm run og)
│   └── verify.mjs          # Playwright 실제 클릭 검증 + 시각 캡처 125체크
├── qa/                     # 검증 부가 스크린샷 (친구배너·공유영수증·쿠팡 슬롯 채움 등)
└── README.md
```

---

## 🚀 실행

```bash
cd projects/menhera-receipt
npm install
npm run dev        # 로컬 개발 서버
npm run build      # dist/ 정적 빌드
npm run preview    # 빌드 결과 미리보기
npm run og         # (선택) OG 썸네일 재생성 → public/og-image.png
```

### ⚡ 쿠팡 파트너스 URL 채우는 3줄 방법

1. `src/data.js`에서 해당 등급의 `COUPANG_ITEMS` 항목을 찾아 `url: ''`에 발급받은 쿠팡 파트너스 링크를 붙여넣기 (예: `{ gradeIdx: 4, ..., url: 'https://link.coupang.com/a/xxxxx' }`)
2. `npm run build && npm run verify` — url을 채운 등급만 결과 하단에 **「새벽 3시 멘탈 진정템」 카드 + 대가성 문구**가 자동으로 뜸
3. `git add . && git commit && git push` → GitHub Actions가 Pages에 자동 배포

> url이 빈 문자열이면 카드도 대가성 문구도 **DOM에 아예 생성되지 않습니다**(가짜·더미 링크 금지). `http(s)://`가 아닌 값은 `coupangItemFor()`가 차단합니다.

### 검증 (Playwright)

```bash
npm run build
npm run verify
```

- `scripts/verify.mjs`는 `dist/`를 자체 정적 서버로 띄우고 Chromium으로
  **모바일 390×844** 전체 플로우(시작 → 10문항 응답/뒤로가기 → 결과 → PNG 저장 → 링크 복사 → 수익화 2트랙 CTA → 새 탭 이동 → 다시 뽑기)와
  **친구 도전 링크 접속 → 보낸 영수증 미리보기 → 쌍방 케미 탭/PNG**, **데스크톱 1280×900**, XSS 파라미터 방어, 5등급 경계,
  **가짜 990원 목업 제거 · 크몽 #962461 링크/속성 · 빈 쿠팡 슬롯 미노출 · url 채운 쿠팡 슬롯 자동 노출 · OG 1200×630/메타 태그**까지 검사합니다.
- 스크린샷 기본 저장 위치: 워크스페이스 `downloads/` (`MENHERA_OUT` 환경변수로 변경 가능), 부가 컷은 `qa/`.
- 다른 환경에서 실행하려면 `npm i -D playwright && npx playwright install chromium` 후 실행하세요.
  (이 작업 환경에서는 공용 Playwright 모듈 `/workspace/.tools/pw/node_modules/playwright`을 자동으로 사용합니다.)

**검증 결과 (2026-12-22, v3.1): PASS 125 / FAIL 0 · 콘솔/페이지/요청 에러 0 · 가로 오버플로 0 · 모바일 잘림/겹침 0**

### 시각 산출물 (워크스페이스 `downloads/`)

- `menhera-v31-og.png` — v3.1 OG 썸네일 원본 확인본 (**1200×630**, `public/og-image.png`와 동일)
- `menhera-v31-result-cta.png` — 결과 하단 수익화 2트랙(크몽 #962461 배너) 실제 캡처
- `menhera-v3-home.png` — v3 첫 화면 (모드 선택 3버튼 포함, 390×844)
- `menhera-v3-result.png` — v3 개인 결과 영수증 + 밈 별명 + 스토리 멘트 복사 (모바일 전체)
- `menhera-v3-duo-result.png` — v3 쌍방 케미 비교 화면 (모바일 전체)
- `menhera-v3-duo-story.png` — Canvas가 실제 생성한 **1080×1920** 쌍방 케미 스토리 PNG
- `menhera-home-mobile.png` / `menhera-quiz-mobile.png` / `menhera-receipt-mobile.png` — 기본 플로우 캡처
- `menhera-receipt-desktop.png` — 결과 영수증 (데스크톱 1280×900 전체, 100% 응급 도장)
- `menhera-saved-story.png` — Canvas가 실제 생성한 **1080×1920** 개인 스토리 PNG

---

## 📤 배포 / GitHub 업로드 준비

이 폴더만 저장소 루트(또는 하위 폴더)로 올리면 됩니다.

```bash
# GitHub에 새 저장소로 올릴 때 (예시)
cd projects/menhera-receipt
git init && git add . && git commit -m "feat: 연락 멘헤라 영수증 v1"
git branch -M main
git remote add origin <원격 저장소 URL>
git push -u origin main
```

- **Vercel / Cloudflare Pages / Netlify**: Build command `npm run build`, Output directory `dist`
- **GitHub Pages**: Settings → Pages → Source: GitHub Actions에서 정적 배포하거나 `npx gh-pages -d dist` (상대 경로 base라 `https://<user>.github.io/<repo>/`에서 바로 동작)
- 별도 환경변수·서버·API 키 없음

### 공유 URL 파라미터

| 키 | 의미 | 예 |
| --- | --- | --- |
| `n` | 닉네임 (최대 12자, HTML 이스케이프) | `태환` |
| `s` | 멘헤라 지수 (0~100) | `81` |
| `t` | 등급 인덱스 (0~4) | `4` |
| `m` | 항목 5종 % (`-` 또는 `,` 구분, 전부 0~10이면 ×10 compact로 해석) | `82-84-77-32-36` 또는 `8,8,7,3,4` |
| `q` | TOP 1 문항 인덱스 (0~9) | `0` |
| `o` | TOP 1 선택지 인덱스 (0~3) | `3` |
| `r` | 관계 모드 `some`/`dating`/`crush` (없으면 기본 `dating`, `mode`/`rel` 별칭 허용) | `some` |
| `d` | 발급 시각 `YYYYMMDDHHmm` (선택) | `202612222219` |
| `from` | (하위 호환) 닉네임 별칭 — `n`이 없을 때 사용 | `태환` |

---

## 🔒 개인정보 · 안전

- 닉네임과 응답은 **서버로 전송·저장되지 않습니다.** 공유 링크 URL에 담긴 값만으로 친구 화면의 영수증이 재구성됩니다.
- 가짜 990원 결제·알림 신청 목업은 v3.1에서 **완전히 제거**했습니다(결제·이메일 입력 UI 없음).
- 외부 링크는 크몽 판매글(`https://kmong.com/gig/962461`)과, 사용자가 `url`을 채운 경우에만 쿠팡 파트너스 링크뿐이며 모두 새 탭(`rel="noopener noreferrer"`)으로 열립니다.
- 화면 상단·퀴즈 하단·영수증 하단·저장 PNG 하단에 **"재미로 보는 연애·연락 성향 밈 테스트입니다 (의학적 진단 아님)"** 고지를 항상 노출합니다.
