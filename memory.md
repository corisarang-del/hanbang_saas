# 한방SaaS 세션 메모리

Last updated: 2026-04-18 Asia/Seoul

## 현재 목적

이 저장소는 기존 브랜드 보일러플레이트를 `한방SaaS`로 리브랜딩하고, 업로드된 한방 ZIP의 보안 하드닝과 planning 워크플로우를 접목한 Cloudflare-native SaaS 보일러플레이트다.

현재 이름 기준은 아래로 고정한다.

- 제품명: `한방SaaS`
- 영문 표시명: `HanbangSaaS`
- 패키지/리소스 slug: `hanbang-saas`
- npm workspace scope: `@hanbang-saas/*`
- 주요 패키지: `@hanbang-saas/worker`, `@hanbang-saas/landing`, `@hanbang-saas/admin`, `@hanbang-saas/com`
- CLI: `create-hanbang-saas`
- GitHub 링크: `https://github.com/corisarang-del/hanbang_saas`
- 도메인 placeholder: `example.com`, `admin.example.com`, `app.example.com`

저장소 실제 폴더명 `/Users/apple/Desktop/coding/hanbang/octoworkers`는 아직 바꾸지 않는다. 폴더명은 제품명이 아니라 로컬 checkout 세부사항으로만 본다.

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

## 현재 완료 상태

- 리브랜딩:
  - 패키지명, import, lockfile, GitHub Actions, CLI 이름을 `hanbang-saas` 기준으로 맞췄다.
  - 화면 문구, HTML title/meta, fallback settings, 테스트 fixture, CMS seed SQL을 `한방SaaS`/`HanbangSaaS` 기준으로 바꿨다.
  - `AGENTS.md`와 `CLAUDE.md`는 루트 및 하위 앱/패키지/워커 단위에서 동기화했다.
- Worker 리소스:
  - `worker/wrangler.jsonc`의 Worker/D1/Vectorize/R2 리소스명은 `hanbang-saas`, `hanbang-saas-staging`, `hanbang-saas-doc-index`, `hanbang-saas-media` 기준이다.
  - 실제 운영 도메인은 확정하지 않고 `example.com`, `admin.example.com`, `app.example.com` placeholder로 유지했다.
  - production/staging 모두 `GITHUB_ALLOWED_USERS`, `GITHUB_CLIENT_ID` placeholder를 갖고 있다.
- 보안 하드닝:
  - `rateLimit`에 `dailyMaxRequests`, `keyPrefix`를 추가했다.
  - 로그인, GitHub OAuth, 공개 lead, email send, admin AI 경로에 daily quota를 적용했다.
  - GitHub OAuth는 `GITHUB_ALLOWED_USERS`가 비어 있으면 시작하지 않는다.
  - 공개 lead 입력은 trim, 최대 길이 제한, 이메일 소문자 정규화를 적용한다.
  - AI 카피 생성 실패는 내부 설정값이나 provider 원문을 노출하지 않는 일반 메시지를 반환한다.
  - 쿠키명은 HTTPS에서 `__Host-hanbang_saas_admin`, 로컬 HTTP에서 `hanbang_saas_admin`을 쓴다.
  - 관리자 로그인 화면에 샘플 credential을 노출하지 않도록 수정했다.
- CLI:
  - `create-hanbang-saas`로 이름을 바꿨다.
  - scaffold 치환 로직을 `cli/src/scaffold-replace.ts`로 분리했다.
  - slug와 scope가 다를 때 `@scope/*`가 보존되도록 수정했다.
  - custom admin domain 치환이 `example.com` 일반 치환보다 먼저 적용되도록 했다.
  - `cli/dist/index.js`는 소스 변경에 맞춰 재생성했다.
- 문서:
  - `README.md`, `docs/00-quick-start.md`, `docs/05-cli-scaffolding.md`, `docs/13-complete-usage-guide.md`, `docs/16-hanbang-portable-workflow.md`에 다른 폴더/새 프로젝트에서 처음 실행하는 설치법과 명령어를 보강했다.
  - `docs/02-deployments.md`에 Cloudflare placeholder 체크리스트와 secret 주입 명령을 추가했다.
  - `docs/03-security-hardening-2026-04.md`, `docs/14-codex-vibelabs-guide.md`, `docs/15-socrates-boilerplate-workflow.md`, `docs/16-hanbang-portable-workflow.md`, `docs/planning/*`를 추가했다.
- 테스트:
  - `worker/test/security.test.ts`: daily quota, GitHub OAuth allowlist, public lead 길이 제한, 로컬 쿠키명, AI 실패 메시지 일반화 검증.
  - `worker/test/cli-replacement.test.ts`: CLI scope/admin domain 치환 결과 검증.
  - `worker/test/admin-login-screen.test.ts`: 로그인 화면에 샘플 credential 문자열이 들어가지 않는지 검증.

## 커밋 상태

작업은 기능별로 커밋되어 있다.

```text
7389837 docs: add session handoff records
ccafd54 docs: document setup and Cloudflare placeholders
c2e4d08 fix: preserve CLI scaffold scope replacements
10a734a security: harden auth quotas and public inputs
ba3d47a chore: rebrand workspace to HanbangSaaS
```

마지막 확인 시점에는 `git status --short`가 비어 있었다. 이후 이 메모리와 새 인수인계 기록 업데이트가 추가 변경으로 남을 수 있다.

## 검증 상태

최신 fresh run 결과는 아래다.

```bash
pnpm --filter @hanbang-saas/worker test
# 4 files passed, 51 tests passed

pnpm check
# apps/landing, apps/admin, worker tsc --noEmit 통과

pnpm build
# landing/admin Cloudflare build 통과, Vite esbuild deprecation warning 제거 확인
```

추가 검색 검증:

- 개인값/실도메인/옛 링크 검색 결과 없음.
- `admin@local.dev`, `admin1234` 앱/빌드 산출물 검색 결과 없음.
- `diff -u AGENTS.md CLAUDE.md` 결과 없음.
- 옛 브랜드 검색에서 `NEXT_SESSION_HANDOFF.md`의 의도적 로컬 경로와 검색 예시만 남았다.

검증 환경:

- Homebrew Node 설치됨: `node v25.9.0`
- npm: `11.12.1`
- pnpm: `9.15.0`
- Homebrew Node 배포에서 `corepack` 명령은 확인되지 않았다.
- `rg` 명령도 없어 잔존 문자열 검색은 `find`/`grep`으로 대체했다.

주의:

- `apps/landing/vite.config.ts`, `apps/admin/vite.config.ts`에서 React SWC build 경로를 조정해 Vite `esbuild` 옵션 deprecation warning을 제거했다.
- `node cli/build.js`는 sandbox 네트워크에서 `npx esbuild` 조회가 막힐 수 있다. 이미 설치된 root esbuild 바이너리로 같은 옵션의 번들을 생성했던 이력이 있다.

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

1. 작업 디렉터리를 `/Users/apple/Desktop/coding/hanbang/octoworkers`로 잡는다.
2. `git status --short`로 새 변경이 있는지 확인한다.
3. `git log --oneline -8`로 위 커밋들이 있는지 확인한다.
4. 런타임을 확인한다.

```bash
command -v node
command -v npm
command -v pnpm
node --version
pnpm --version
```

5. 이어서 아래 검증을 다시 실행한다.

```bash
pnpm --filter @hanbang-saas/worker test
pnpm check
pnpm build
```

6. 검색 도구가 있으면 `rg`, 없으면 `find`/`grep`으로 잔존값을 확인한다.

```bash
find . -name node_modules -prune -o -path './.git' -prune -o -path './worker/public' -prune -o -type f -print0 | xargs -0 grep -nE 'johunsang|hanbang-saas\.com|admin\.hanbang-saas|app\.hanbang-saas|github.com/hanbang-saas|github.com/johunsang|johunsang@gmail|octo-terminal|OctoTerminal|fireauto|한방 SaaS'
find . -name node_modules -prune -o -path './.git' -prune -o -path './worker/public' -prune -o -type f -print0 | xargs -0 grep -nE 'octoworkers|Octoworkers|옥토워커스|@octoworkers'
diff -u AGENTS.md CLAUDE.md
```

7. 실패가 나오면 `systematic-debugging` 원칙으로 원인부터 좁히고, 수정 전에는 behavior test를 먼저 보강한다.

## 다음에 이어서 할 일

우선순위는 아래다.

1. GitHub push는 `origin`을 `https://github.com/corisarang-del/hanbang_saas.git`로 맞춘 상태에서 재시도한다. 현재 HTTPS 인증이 없어 `fatal: could not read Username for 'https://github.com': Device not configured`로 막혔다.
2. 배포 전 `worker/wrangler.jsonc` placeholder를 실제 Cloudflare 값으로 채운다.
3. Cloudflare secret을 production/staging 각각 주입한다.
4. 실제 도메인이 확정되면 `example.com`, `admin.example.com`, `app.example.com` placeholder와 routes 주석을 운영값으로 바꾼다.

## 주의할 점

- `guide.md`는 쇼핑몰 특화 문서라 범용 보일러플레이트에는 가져오지 않는 방향이다.
- ZIP에서 온 개인값, 실제 도메인, 특정 배포값은 placeholder로 유지해야 한다.
- 기존 사용자의 변경이 섞여 있을 수 있으니 `git reset --hard`, checkout 되돌리기 같은 파괴적 명령은 쓰지 않는다.
- 앞으로 새 작업을 시작하기 전에는 현재 검증 상태를 맹신하지 말고 fresh run을 먼저 한다.
