# GitHub clone부터 배포까지 13단계 가이드

이 문서는 npm publish 없이 GitHub clone 방식으로 한방SaaS를 써서 새 웹앱을 만드는 순서야. “사전 준비 → 클론 → AI 시작 → 세팅 → 콘텐츠 → 테스트 → 도메인 → 배포 → 기능 추가” 흐름을 한방SaaS와 HanBanglabs 기준으로 정리했어.

예시는 `조각어플`로 잡을게. 조각어플은 같이 만날 약속을 잡고 함께 가는 오프라인 약속 웹앱이야.

---

## 전체 흐름

```text
Step 0.  사전 준비
Step 1.  Cloudflare 로그인
Step 2.  한방SaaS 도구 클론 & CLI 빌드
Step 3.  조각어플 프로젝트 생성
Step 4.  로컬 초기 실행
Step 5.  Codex/HanBanglabs 시작
Step 6.  프로젝트 기획 프롬프트 입력
Step 7.  화면 명세 생성
Step 8.  태스크 분해
Step 9.  TDD로 첫 기능 구현
Step 10. 랜딩/Admin 콘텐츠 교체
Step 11. 로컬 전체 테스트
Step 12. Cloudflare 리소스와 도메인 준비
Step 13. staging/production 배포
Step 14. 배포 후 확인 체크리스트
```

핵심 구현 순서는 항상 이거야.

```text
contracts.ts -> D1 migration -> worker biz module -> admin/landing UI -> tests
```

---

## Step 0. 사전 준비

다른 컴퓨터에서 처음 시작하면 먼저 필수 도구를 확인해.

```bash
node --version
git --version
npm --version
```

Node.js는 `20+`가 필요해. pnpm은 한방SaaS 기준 버전으로 맞춰.

```bash
corepack enable
npm install -g pnpm@9.15.0
pnpm --version
```

Cloudflare 배포까지 할 거면 Wrangler 로그인이 필요해.

```bash
npx wrangler --version
npx wrangler login
npx wrangler whoami
```

브라우저가 안 열리는 환경이면 이렇게 해.

```bash
npx wrangler login --browser false
```

Codex는 프로젝트 폴더에서 실행할 거야. 전역 명령이 잡히는지 확인해.

```bash
codex --version
```

---

## Step 1. Cloudflare 로그인

Cloudflare 리소스 자동 생성이나 배포까지 할 거면 먼저 로그인해.

```bash
npx wrangler login
npx wrangler whoami
```

`Account ID`가 보이면 메모해둬. 나중에 `worker/wrangler.jsonc`에 들어가.

처음엔 Cloudflare 없이 로컬 scaffold만 만들 거면 이 단계는 나중에 해도 돼.

---

## Step 2. 한방SaaS 도구 클론 & CLI 빌드

npm publish 없이 쓸 거라서 한방SaaS 저장소를 “프로젝트 생성 도구”처럼 clone해.

```bash
mkdir -p /Users/apple/Desktop/coding/tools
cd /Users/apple/Desktop/coding/tools
git clone https://github.com/corisarang-del/hanbang_saas.git
cd hanbang_saas
pnpm install
cd cli
node build.js
```

이미 clone했다면 업데이트만 해.

```bash
cd /Users/apple/Desktop/coding/tools/hanbang_saas
git pull
pnpm install
cd cli
node build.js
```

확인:

```bash
test -f /Users/apple/Desktop/coding/tools/hanbang_saas/cli/dist/index.js
```

에러가 없으면 CLI 준비 끝이야.

---

## Step 3. 조각어플 프로젝트 생성

새 웹앱을 만들 폴더로 이동해.

```bash
mkdir -p /Users/apple/Desktop/coding/jogak
cd /Users/apple/Desktop/coding/jogak
```

처음에는 파일 생성만 하는 `--scaffold-only`를 추천해.

```bash
node /Users/apple/Desktop/coding/tools/hanbang_saas/cli/dist/index.js --scaffold-only
```

Claude Code 파일까지 같이 넣고 싶을 때만 이렇게 해.

```bash
node /Users/apple/Desktop/coding/tools/hanbang_saas/cli/dist/index.js --scaffold-only --include-claude
```

입력값은 이렇게 넣어.

| 질문 | 입력 |
| --- | --- |
| 프로젝트 이름 | 조각어플 |
| 프로젝트 슬러그 | jogak |
| 패키지 스코프 | jogak |
| 앱 도메인 | jogak.example.com |
| 어드민 도메인 | admin.jogak.example.com |
| 관리자 이메일 | founder@jogak.example.com |
| Cloudflare Account ID | REPLACE_WITH_ACCOUNT_ID |
| AI 카피 생성 | y |
| 시맨틱 검색 | n |
| Durable Object 에이전트 | n |
| KV/R2/WebSocket 예제 | n |
| 출력 디렉토리 | ./jogak-app |

확인:

```bash
ls /Users/apple/Desktop/coding/jogak/jogak-app
```

`apps`, `worker`, `packages`, `hanbanglabs`가 보이면 성공이야.

---

## Step 4. 로컬 초기 실행

```bash
cd /Users/apple/Desktop/coding/jogak/jogak-app
pnpm install
pnpm --filter @jogak/worker db:migrate:local
pnpm dev
```

확인 주소:

```text
Landing: http://localhost:5173
Admin:   http://localhost:5174
Worker:  http://localhost:8787/api/health
```

`/api/health`에서 `{"ok":true}`가 나오면 기본 실행은 성공이야.

---

## Step 5. Codex/HanBanglabs 시작

새 터미널에서 프로젝트 루트로 들어가.

```bash
cd /Users/apple/Desktop/coding/jogak/jogak-app
codex
```

Codex가 열리면 이 프로젝트 안의 `AGENTS.md`, `CLAUDE.md`, `hanbanglabs/skills`를 기준으로 작업하면 돼.

처음에 Codex에게 이렇게 말해.

```text
이 프로젝트는 한방SaaS로 만든 조각어플이야.
AGENTS.md와 CLAUDE.md를 먼저 읽고, hanbanglabs core 스킬 흐름에 맞춰 작업해줘.
구조는 landing/admin/worker/D1/packages/com 그대로 유지해.
```

---

## Step 6. 프로젝트 기획 프롬프트 입력

바로 구현하지 말고 먼저 기획부터 잡아.

이 단계부터 Step 8까지는 구현 전 필수 게이트다. `docs/planning`, `specs/domain`, `specs/screens`, 구현 태스크가 생기기 전에는 `apps/`, `worker/`, `packages/`, `worker/migrations/` 코드를 수정하지 않는다. 사용자가 명시적으로 `기획 없이 바로 구현`이라고 말한 경우만 예외다.

```text
HanBanglabs의 socrates 흐름으로 조각어플을 기획해줘.

조각어플은 같이 만날 약속을 잡고 함께 가는 오프라인 약속 웹앱이야.

조건:
- 한방SaaS 구조는 바꾸지 마.
- landing/admin/worker/D1/packages/com 구조를 유지해.
- 공개 화면에는 약속 목록, 약속 상세, 지역/날짜 필터, 참여 신청 흐름을 둬.
- Admin에는 약속 생성, 약속 상태 관리, 참여자 관리, 신고/문의 관리를 둬.
- 처음 버전은 로그인 없이 약속을 읽고, 간단한 이름/연락처로 참여 신청하는 구조로 해.
- 결제, 채팅, 친구 기능은 v1에서 제외해.
- 구현은 아직 하지 말고 docs/planning 문서로 먼저 정리해.
```

확인:

```text
docs/planning에 PRD, 화면 목록, 기능 범위가 생겼는지 확인해줘.
```

---

## Step 7. 화면 명세 생성

Codex에 입력해.

```text
screen-spec 스킬로 조각어플의 화면 명세를 만들어줘.

필수 화면:
- 공개 홈
- 약속 목록
- 약속 상세
- 약속 만들기 또는 참여 신청 화면
- 지역/날짜 검색 결과
- Admin 약속 목록
- Admin 약속 작성/수정
- Admin 참여자 관리

각 화면마다 필요한 데이터, API, 권한, 빈 상태, 에러 상태를 정리해줘.
```

확인:

```text
각 화면이 어떤 API와 어떤 D1 테이블을 쓰는지 표로 요약해줘.
```

---

## Step 8. 태스크 분해

Codex에 입력해.

```text
tasks-generator 스킬로 조각어플 구현 태스크를 쪼개줘.

반드시 아래 순서로 나눠줘:
1. packages/com/src/contracts.ts
2. worker/migrations
3. worker/src/biz/evt
4. apps/admin/src/biz/evt
5. apps/landing/src/biz/events
6. worker/test

각 태스크는 테스트 방법과 완료 조건을 포함해줘.
```

추천 모듈명은 `evt`야. 약속, 이벤트, 모임 도메인에 짧고 명확해.

---

## Step 9. TDD로 첫 기능 구현

처음 구현 범위는 작게 잡아.

```text
위 태스크 중 Phase 1만 TDD로 구현해줘.

범위:
- 약속 도메인 공유 타입
- D1 migration
- worker의 약속 CRUD API
- 참여 신청 API
- app.request 기반 테스트

아직 UI는 만들지 마.
```

추천 데이터 모델:

| 테이블 | 용도 |
| --- | --- |
| `events` | 오프라인 약속 |
| `event_participants` | 참여 신청자 |
| `event_categories` | 밥, 카페, 전시, 산책 같은 분류 |
| `event_reports` | 신고/관리용 |

검증:

```bash
pnpm --filter @jogak/worker test
pnpm check
```

---

## Step 10. 랜딩/Admin 콘텐츠 교체

API가 먼저 통과하면 UI와 콘텐츠를 바꿔.

```text
조각어플 랜딩 페이지와 Admin 화면을 만들어줘.

공개 화면:
- 오늘/이번 주 약속 목록
- 지역 필터
- 날짜 필터
- 약속 상세
- 참여 신청 폼

Admin 화면:
- 약속 목록
- 약속 작성/수정
- 참여자 목록
- 참여 상태 변경

한방SaaS 기존 구조와 디자인 시스템을 유지하고, 새 도메인 코드는 evt 모듈 아래에 둬.
```

콘텐츠 프롬프트:

```text
랜딩 페이지 문구를 조각어플에 맞게 바꿔줘.

톤:
- 가볍고 신뢰감 있게
- 오프라인 약속을 쉽게 잡는 느낌
- 혼자 가기 애매한 장소를 함께 가는 서비스

히어로, 기능 3개, 사용 흐름 3단계, CTA 문구까지 제안하고 적용해줘.
```

---

## Step 11. 로컬 전체 테스트

Codex에게:

```text
pnpm check, pnpm test, pnpm build 전부 실행해줘.
문제 있으면 원인부터 찾고 TDD 원칙에 맞게 수정해줘.
```

직접 실행해도 돼.

```bash
pnpm check
pnpm test
pnpm build
```

확인 체크리스트:

- 타입 에러 0개
- 테스트 전부 통과
- 빌드 성공
- `http://localhost:5173` 공개 화면 정상
- `http://localhost:5174` Admin 화면 정상
- `http://localhost:8787/api/health` 정상

---

## Step 12. Cloudflare 리소스와 도메인 준비

로컬 개발이 안정되면 Cloudflare 리소스를 준비해.

```bash
npx wrangler whoami
```

D1 생성:

```bash
cd worker
npx wrangler d1 create jogak
npx wrangler d1 create jogak-staging
```

KV가 필요하면:

```bash
npx wrangler kv namespace create APP_KV
```

생성된 ID를 `worker/wrangler.jsonc`에 넣어.

도메인이 있으면 Cloudflare에 사이트를 추가하고 네임서버를 바꿔. 도메인이 없으면 먼저 `workers.dev`로 배포해도 돼.

Codex에게 맡길 때:

```text
Cloudflare D1 prod/staging과 KV ID를 wrangler.jsonc에 반영해줘.
routes는 아직 도메인이 없으면 주석 처리하고 workers_dev로 먼저 배포 가능하게 정리해줘.
```

---

## Step 13. staging/production 배포

staging부터 가.

```bash
pnpm --filter @jogak/worker db:migrate:remote:staging
pnpm deploy:staging
```

확인:

```bash
curl -sf https://jogak-staging.workers.dev/api/health
```

production은 staging 확인 후 해.

```bash
pnpm --filter @jogak/worker db:migrate:remote
pnpm deploy:prod
```

시크릿이 필요하면 먼저 넣어.

```bash
cd worker
npx wrangler secret put ADMIN_LOGIN_PASSWORD
npx wrangler secret put ADMIN_JWT_SECRET
```

Codex에게 맡길 때:

```text
staging 배포를 준비해줘.
원격 D1 staging 마이그레이션, pnpm build, pnpm deploy:staging 순서로 실행하고,
배포 후 /api/health까지 확인해줘.
```

---

## Step 14. 배포 후 확인 체크리스트

배포 후 확인해.

- 공개 홈에서 조각어플 설명이 보이는가?
- 약속 목록이 비어 있어도 빈 상태가 자연스러운가?
- 약속 상세 페이지가 열리는가?
- 참여 신청이 저장되는가?
- Admin에서 약속을 만들고 상태를 바꿀 수 있는가?
- `api/health`가 200을 반환하는가?
- `pnpm check`, `pnpm test`, `pnpm build`가 계속 통과하는가?

Codex에게 이렇게 시켜.

```text
배포 후 점검 체크리스트를 기준으로 조각어플을 검증해줘.
문제가 있으면 재현 방법, 원인, 수정, 재검증 결과를 순서대로 정리해줘.
```

---

## 이후 기능 추가

기능은 한 번에 크게 넣지 말고 Phase로 나눠.

좋은 요청:

```text
조각어플에 카테고리 기능을 추가해줘.

범위:
- event_categories 테이블
- Admin 카테고리 CRUD
- 공개 목록 카테고리 필터
- 테스트

기존 evt 구조를 유지하고 TDD로 진행해줘.
```

```text
조각어플에 신고 기능을 추가해줘.

범위:
- event_reports 테이블
- 공개 상세의 신고 폼
- Admin 신고 목록과 처리 상태
- 악성 입력 방어 테스트
```

```text
조각어플에 알림 이메일 기능을 추가해줘.

범위:
- 참여 신청 완료 이메일
- Admin 승인/거절 이메일
- 이메일 템플릿
- 실제 발송은 env flag로 막고 테스트에서는 boundary fake를 써줘.
```

피해야 할 요청:

```text
조각어플 전체 다 만들어줘.
```

이렇게 말하면 범위가 너무 커져. 대신 “Phase 1만”, “UI 제외”, “Admin만”, “테스트 포함”처럼 범위를 잘라서 시키는 게 좋아.

---

## 한 줄 요약

```text
도구 clone -> CLI 빌드 -> jogak-app 생성 -> 로컬 실행 -> socrates 기획 -> screen-spec -> tasks-generator -> TDD 구현 -> 테스트 -> Cloudflare 배포 -> 기능 추가
```
