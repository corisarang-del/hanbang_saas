# 한방SaaS 세션 메모리

Last updated: 2026-04-18 Asia/Seoul

## 현재 목적

이 저장소는 기존 브랜드 보일러플레이트를 `한방SaaS`로 리브랜딩하고, 업로드된 한방 ZIP의 보안 하드닝과 planning 워크플로우를 접목하는 중이다.

현재 이름 기준은 아래로 고정한다.

- 제품명: `한방SaaS`
- 영문 표시명: `HanbangSaaS`
- 패키지/리소스 slug: `hanbang-saas`
- npm workspace scope: `@hanbang-saas/*`
- 주요 패키지: `@hanbang-saas/worker`, `@hanbang-saas/landing`, `@hanbang-saas/admin`, `@hanbang-saas/com`
- CLI: `create-hanbang-saas`
- GitHub 링크: `https://github.com/corisarang-del/hanbang_saas`
- 도메인 placeholder: `example.com`, `admin.example.com`, `app.example.com`

저장소 실제 폴더명은 아직 바꾸지 않는다. 로컬 checkout 경로는 `/Users/apple/Desktop/coding/hanbang/octo''workers`처럼 shell 문자열 결합으로 접근하면 된다. 폴더명은 제품명이 아니라 로컬 세부사항으로만 본다.

## 아키텍처 불변 조건

Cloudflare-native SaaS 구조는 유지한다.

```text
apps/landing      -> 공개 사이트와 CMS 페이지
apps/admin        -> 인증 기반 운영 콘솔
worker            -> Hono + Cloudflare Workers API와 asset routing
packages/com      -> 공유 TypeScript contract
worker/migrations -> D1 schema와 seed history
```

신규 기능 기본 흐름은 아래 순서를 따른다.

```text
공유 contract -> D1 migration -> worker biz module -> admin/landing UI -> behavior test
```

## 현재까지 완료된 일

- 리브랜딩:
  - 패키지명, import, lockfile, GitHub Actions, CLI 치환 규칙을 `hanbang-saas` 기준으로 맞췄다.
  - 화면 문구, HTML title/meta, fallback settings, 테스트 fixture, CMS seed SQL을 `한방SaaS`/`HanbangSaaS` 기준으로 바꿨다.
  - `AGENTS.md`와 `CLAUDE.md`는 루트 및 하위 앱/패키지/워커 단위에서 같은 내용으로 동기화했다.
- Worker 리소스:
  - `worker/wrangler.jsonc`의 Worker/D1/Vectorize/R2 리소스명은 `hanbang-saas`, `hanbang-saas-staging`, `hanbang-saas-doc-index`, `hanbang-saas-media` 기준이다.
  - 실제 운영 도메인은 확정하지 않고 placeholder로 유지했다.
- 보안 하드닝:
  - `rateLimit`에 `dailyMaxRequests`, `keyPrefix`를 추가했다.
  - 로그인, GitHub OAuth, 공개 lead, email send, admin AI 경로에 daily quota를 적용했다.
  - GitHub OAuth는 `GITHUB_ALLOWED_USERS`가 비어 있으면 시작하지 않는다.
  - 공개 lead 입력은 trim, 최대 길이 제한, 이메일 소문자 정규화를 적용한다.
  - AI 카피 생성 실패는 내부 설정값이나 provider 원문을 노출하지 않는 일반 메시지를 반환한다.
  - 쿠키명은 HTTPS에서 `__Host-hanbang_saas_admin`, 로컬 HTTP에서 `hanbang_saas_admin`을 쓴다.
- 문서:
  - `docs/03-security-hardening-2026-04.md`
  - `docs/14-codex-vibelabs-guide.md`
  - `docs/15-socrates-boilerplate-workflow.md`
  - `docs/16-hanbang-portable-workflow.md`
  - `docs/planning/README.md`
  - `docs/planning/00-project-brief.md`
  - `README.md`와 `docs/13-complete-usage-guide.md`에서 위 문서들을 연결했다.
- 테스트:
  - `worker/test/security.test.ts`에 5개 behavior test를 추가했다.
  - daily quota 초과 429, GitHub OAuth allowlist 누락 503, public lead message 2000자 초과 거부, 로컬 HTTP 쿠키명, AI provider 실패 메시지 일반화를 다룬다.
- 기록:
  - `개발일지/한방SaaS 리브랜딩 및 보안 워크플로우 업그레이드.md`
  - `프롬프트/한방SaaS 리브랜딩 후 한방 보일러플레이트 업그레이드 요청.md`

## 검증 상태

완료된 검색 검증:

```bash
rg "octo""workers|Octo""workers|옥토""워커스|@octo""workers" . -g '!node_modules' -g '!.git'
rg -n "johun""sang|hanbang-saas""\\.com|admin""\\.hanbang-saas|app""\\.hanbang-saas|github.com/hanbang""-saas|github.com/johun""sang|johun""sang@gmail|octo""-terminal|Octo""Terminal|fire""auto|한방 ""SaaS" . -g '!node_modules' -g '!.git'
diff -u AGENTS.md CLAUDE.md
```

위 검색과 diff는 최종적으로 결과가 없었다.

막힌 검증:

```bash
pnpm --filter @hanbang-saas/worker test
pnpm check
pnpm build
```

현재 Codex 셸 PATH에서 `pnpm`, `node`, `npm`, `corepack`을 찾지 못해 실행하지 못했다. 새 세션은 먼저 Node/pnpm PATH부터 확인해야 한다.

## 테스트 규칙

새 테스트는 사용자가 추가한 repo 규칙을 따른다.

- TDD로 실패 테스트를 먼저 작성한다.
- behavior를 검증하고 구현 상세를 검증하지 않는다.
- mock은 DB, third-party HTTP API, filesystem, clock, randomness, network 같은 process/system boundary에만 둔다.
- 내부 collaborator, value object, pure utility, unit under test는 mock하지 않는다.
- `toHaveBeenCalledWith` 같은 호출 검증을 primary assertion으로 쓰지 않는다.
- return value와 observable state를 검증한다.
- 테스트 이름은 observable behavior를 말한다. 기본 형식은 `<subject>_<expected_behavior>_when_<condition>`이다.
- 비결정적 LLM text, timestamp, network output snapshot은 만들지 않는다.
- flaky test는 커밋하지 않는다.

## 새 세션 시작 체크리스트

1. 작업 디렉터리를 `/Users/apple/Desktop/coding/hanbang/octo''workers`로 잡는다.
2. `git status --short`로 기존 변경 범위를 확인한다.
3. `command -v node`, `command -v npm`, `command -v corepack`, `command -v pnpm`으로 PATH를 확인한다.
4. Node/pnpm이 잡히면 아래 순서로 검증한다.

```bash
pnpm --filter @hanbang-saas/worker test
pnpm check
pnpm build
rg "octo""workers|Octo""workers|옥토""워커스|@octo""workers" . -g '!node_modules' -g '!.git'
```

5. 실패가 나오면 `systematic-debugging` 원칙으로 원인부터 좁히고, 수정 전에는 behavior test를 먼저 보강한다.
6. 검증이 끝나면 변경 파일을 기능별로 나눠 리뷰하고 커밋한다.

## 주의할 점

- `guide.md`는 쇼핑몰 특화 문서라 범용 보일러플레이트에는 가져오지 않는 방향이다.
- ZIP에서 온 개인값, 실제 도메인, 특정 배포값은 placeholder로 유지해야 한다.
- 기존 사용자의 변경이 섞여 있을 수 있으니 `git reset --hard`, checkout 되돌리기 같은 파괴적 명령은 쓰지 않는다.
- 현재 변경 범위가 크다. 다음 세션에서 무리하게 정리 리팩터링을 추가하지 말고 검증과 오류 수정에 집중한다.
