# 🧾 연락 멘헤라 영수증

> 카톡 답장 하나에 몇 번 흔들리는지 30초 만에 뽑아드립니다.

인스타 스토리·스레드·카톡에서 친구들끼리 **"나 81% 나옴 ㅋㅋ 너는?"** 하고 캡처·공유하게 만드는 초경량 바이럴 밈 웹앱입니다.
**지뢰계(Jirai-kei) × 새벽 3시 카톡 × 핑크·블랙 감열지 영수증** 감성으로 리뉴얼했습니다 — 딥 버건디-블랙 배경(`#140A10 → #1F0E18`, 도트 격자 + 핑크 글로우), 옅은 베이비 핑크 감열지(`#FFF2F6` / `#FFE8F0` + 핑크 체크 패턴), 핫체리 핑크(`#FF3E7F`)·잉크 블랙(`#180C12`)·실버 그레이, 레이스 상하 테두리·리본·깨진 하트+반창고·삐뚤어진 스탬프 도장·픽셀 상태 배지(`03:17 AM`, `READ 1`, `NO REPLY…`, `BAT 3%`)로 구성했습니다.
인스타 스토리용 1080×1920 PNG(`receiptCanvas.js`)도 같은 팔레트·장식으로 그려집니다.

> ⚠️ **재미로 보는 연애·연락 성향 밈 테스트입니다 (의학적 진단 아님).**
> 모든 문항과 결과는 카톡 답장 속도·읽씹·인스타 스토리·잠수 같은 유쾌한 일상 상황만 다룹니다.

---

## ✨ 핵심 기능

| 화면 | 내용 |
| --- | --- |
| **첫 화면** | 390×844 모바일에서 스크롤 없이 바로 시작. 타이틀 + 한 줄 부제 + 닉네임(선택) + `영수증 뽑기 시작 →` 버튼(58px) |
| **테스트 10문항** | 한 화면 1문항 · 4지선다(0~10점 가중치, 총점 0~100% 환산) · 10칸 진행 바 · 선택 즉시 다음 문항 · `← 이전`으로 돌아가면 이전 선택 복원 |
| **결과 영수증** | 상단 스테이터스 바(`♡ 03:17 AM · 읽씹 경보 ON · 배터리 4%`) · `RECEIPT NO. #2026-XXXX` · 발급 일시 · 닉네임 · **핫핑크 멘헤라 지수 XX%** · 5단계 등급 · 등급 스티커(81~100%는 강렬한 **`응급 진정 필요`** 핑크/블랙 도장) · 항목표 5종(연락 집착력/눈치 센서/소설 집필력/자존심 방어력/화해 회복력) · **최대 발작 버튼 TOP 1** · **응급 진정 처방 3줄** · 픽셀 배지 · 바코드 · 오늘의 팁 |
| **퀴즈 마이크로 인터랙션** | 선택지 호버/클릭 시 살짝 떨림(`tremble`)과 심박수 팝(`heartbeat`), 하트/눈물 칩 |
| **영수증 이미지 저장 (PNG)** | HTML5 Canvas로 **1080×1920** 인스타 스토리용 영수증 PNG를 실제 생성·다운로드 |
| **링크 복사 (친구 도전장)** | `?n=닉네임&s=점수&t=등급&m=지표5&q=문항&o=선택지&d=발급시각` 쿼리로 공유 |
| **친구 도전 화면** | 공유 링크 접속 시 *"OO님이 XX% 멘헤라 영수증을 보냈습니다 — 나는 몇 %일까?"* 배너 + 보낸 사람 영수증 미리보기 + `나도 영수증 뽑기 시작 →` |
| **990원 업셀 미리보기** | `커플 쌍방 멘헤라 궁합 리포트 (990원 · 출시 알림 받기)` 카드 → 목업 모달. **실제 결제 없음**(알림 신청은 localStorage 저장 데모) |

### 5단계 밈 등급

| 점수 | 등급 |
| --- | --- |
| 0~20% | Lv.0 · AI급 냉혈한 |
| 21~40% | Lv.1 · 쿨내나는 어른 |
| 41~60% | Lv.2 · 적당히 쫄보 |
| 61~80% | Lv.3 · 카톡 감시자 |
| 81~100% | Lv.4 · 새벽 3시 장문 장인 |

---

## 🛠 기술 스택

- **Vite 8 + Vanilla JS (ES Modules) + 순수 CSS** — React 없이 37KB(gzip 14KB) 단일 번들
- 외부 유료 API·서버·DB 없음: **100% 클라이언트에서 즉시 동작**
- 결과 PNG: 외부 라이브러리 없이 Canvas 2D로 직접 드로잉 (Noto Sans KR / IBM Plex Mono)
- 폰트: Google Fonts CDN(Noto Sans KR, IBM Plex Mono), 오프라인 시 시스템 폰트로 자연 폴백
- `vite.config.js`의 `base: './'` → Vercel / Netlify / Cloudflare Pages / GitHub Pages(하위 경로) 어디든 그대로 배포 가능

### 폴더 구조

```
projects/menhera-receipt/
├── index.html              # 진입 HTML (폰트, 파비콘, 메타)
├── vite.config.js          # base:'./', dist 출력
├── src/
│   ├── main.js             # 화면 상태머신·렌더·이벤트·모달·공유/저장 로직
│   ├── data.js             # 10문항·선택지 가중치/지표·5등급·처방·팁·공유 URL 파서/빌더
│   ├── receiptCanvas.js    # 1080×1920 스토리 PNG Canvas 드로잉 (딥버건디 배경·레이스·리본·깨진 하트·응급 진정 도장)
│   └── styles.css          # 지뢰계 핑크·블랙 감열지 영수증 스타일 (모바일 퍼스트)
├── scripts/verify.mjs      # Playwright 실제 클릭 검증 + 시각 캡처 62체크
├── qa/                     # 검증 부가 스크린샷 (모달·친구배너·공유영수증 등)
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
```

### 검증 (Playwright)

```bash
npm run build
npm run verify
```

- `scripts/verify.mjs`는 `dist/`를 자체 정적 서버로 띄우고 Chromium으로
  **모바일 390×844** 전체 플로우(시작 → 10문항 응답/뒤로가기 → 결과 → PNG 저장 → 링크 복사 → 업셀 모달 → 다시 뽑기)와
  **친구 도전 링크 접속 → 보낸 영수증 미리보기 → 도전 시작**, **데스크톱 1280×900**, XSS 파라미터 방어, 5등급 경계까지 검사합니다.
- 스크린샷 기본 저장 위치: 워크스페이스 `downloads/` (`MENHERA_OUT` 환경변수로 변경 가능), 부가 컷은 `qa/`.
- 다른 환경에서 실행하려면 `npm i -D playwright && npx playwright install chromium` 후 실행하세요.
  (이 작업 환경에서는 공용 Playwright 모듈 `/workspace/.tools/pw/node_modules/playwright`을 자동으로 사용합니다.)

**검증 결과 (2026-12-22): PASS 67 / FAIL 0 · 콘솔/페이지/요청 에러 0 · 가로 오버플로 0**

### 시각 산출물 (워크스페이스 `downloads/`)

- `menhera-home-mobile.png` — 첫 화면 (390×844, 스크롤 없음)
- `menhera-quiz-mobile.png` — 1문항 화면
- `menhera-receipt-mobile.png` — 결과 영수증 (모바일 전체)
- `menhera-receipt-desktop.png` — 결과 영수증 (데스크톱 1280×900 전체)
- `menhera-saved-story.png` — Canvas가 실제 생성한 **1080×1920** 인스타 스토리용 PNG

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
| `m` | 항목 5종 % (`-` 구분) | `82-82-76-32-38` |
| `q` | TOP 1 문항 인덱스 (0~9) | `0` |
| `o` | TOP 1 선택지 인덱스 (0~3) | `3` |
| `d` | 발급 시각 `YYYYMMDDHHmm` (선택) | `202612221049` |

---

## 🔒 개인정보 · 안전

- 닉네임과 응답은 **서버로 전송·저장되지 않습니다.** 공유 링크 URL에 담긴 값만으로 친구 화면의 영수증이 재구성됩니다.
- 990원 업셀 알림 신청은 결제·발송 없는 목업이며, 입력값은 브라우저 `localStorage`에만 저장됩니다.
- 화면 상단·퀴즈 하단·영수증 하단·저장 PNG 하단에 **"재미로 보는 연애·연락 성향 밈 테스트입니다 (의학적 진단 아님)"** 고지를 항상 노출합니다.
