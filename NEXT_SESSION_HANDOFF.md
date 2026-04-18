# 새 세션 인수인계

## 바로 시작할 위치

```bash
cd /Users/apple/Desktop/coding/hanbang/octoworkers
```

## 현재 상태

한방SaaS 리브랜딩, 보안 하드닝, CLI 스캐폴딩 수정, 설치/배포 문서 보강은 기능별 커밋까지 끝난 상태다.

핵심 이름은 아래로 고정했다.

- `한방SaaS`
- `HanbangSaaS`
- `hanbang-saas`
- `@hanbang-saas/*`
- `create-hanbang-saas`
- GitHub: `https://github.com/corisarang-del/hanbang_saas`

실제 운영 도메인은 아직 확정하지 않았고, `example.com`, `admin.example.com`, `app.example.com` placeholder를 유지한다.

## 최근 커밋

```text
7389837 docs: add session handoff records
ccafd54 docs: document setup and Cloudflare placeholders
c2e4d08 fix: preserve CLI scaffold scope replacements
10a734a security: harden auth quotas and public inputs
ba3d47a chore: rebrand workspace to HanbangSaaS
```

새 세션에서는 먼저 아래로 워크트리 상태를 확인한다.

```bash
git status --short
git log --oneline -8
```

## 먼저 확인할 것

Node와 pnpm은 이전 세션에서 설치했다.

```bash
command -v node
command -v npm
command -v pnpm
node --version
pnpm --version
```

마지막으로 확인된 값:

- `node`: `v25.9.0`
- `npm`: `11.12.1`
- `pnpm`: `9.15.0`
- `corepack`: Homebrew Node 배포에서 확인되지 않음

`rg`도 확인되지 않아 검색은 `find`/`grep`으로 대체했다.

## 검증 명령

다음 순서로 fresh run 한다.

```bash
pnpm --filter @hanbang-saas/worker test
pnpm check
pnpm build
```

마지막 검증 결과:

- `pnpm --filter @hanbang-saas/worker test`: 4개 파일, 51개 테스트 통과
- `pnpm check`: landing, admin, worker 타입 체크 통과
- `pnpm build`: landing/admin Cloudflare 빌드 통과

Vite `vite:react-swc`의 `esbuild` 옵션 deprecation warning은 `apps/landing/vite.config.ts`, `apps/admin/vite.config.ts` 조정 후 제거됐다.

## 검색 검증

`rg`가 없으면 아래 명령을 쓴다.

```bash
find . -name node_modules -prune -o -path './.git' -prune -o -path './worker/public' -prune -o -type f -print0 | xargs -0 grep -nE 'johunsang|hanbang-saas\.com|admin\.hanbang-saas|app\.hanbang-saas|github.com/hanbang-saas|github.com/johunsang|johunsang@gmail|octo-terminal|OctoTerminal|fireauto|한방 SaaS'

find . -name node_modules -prune -o -path './.git' -prune -o -path './worker/public' -prune -o -type f -print0 | xargs -0 grep -nE 'octoworkers|Octoworkers|옥토워커스|@octoworkers'

grep -R "admin1234\\|admin@local.dev" -n apps worker/public --exclude-dir=node_modules

diff -u AGENTS.md CLAUDE.md
```

마지막 검색 결과:

- 개인값/실도메인/옛 링크 검색 결과 없음
- `admin@local.dev`, `admin1234` 앱/빌드 산출물 검색 결과 없음
- `AGENTS.md` / `CLAUDE.md` diff 없음
- 옛 브랜드 검색은 이 인수인계 문서의 로컬 경로와 검색 예시만 의도적으로 잡힐 수 있음

## 주요 변경 요약

- 리브랜딩:
  - workspace, package, imports, workflows, docs, migrations를 `hanbang-saas` 기준으로 변경
- 보안:
  - daily quota와 key prefix 추가
  - GitHub OAuth allowlist 필수화
  - public lead trim/길이 제한/email lowercase 적용
  - AI provider 실패 메시지 일반화
  - 로컬/HTTPS 쿠키명 분리
  - 로그인 화면 샘플 credential 노출 제거
- CLI:
  - `create-hanbang-saas` 이름 적용
  - `cli/src/scaffold-replace.ts` 추가
  - scope와 slug가 다를 때 scope 보존
  - custom admin domain 치환 보존
  - `cli/dist/index.js` 재생성
- 문서:
  - 다른 폴더/새 프로젝트에서 처음 실행하는 설치법과 명령어 보강
  - Cloudflare placeholder 체크리스트와 secret 주입 명령 추가
  - Codex/VibeLabs, Socrates, portable workflow, planning 문서 추가

## 다음에 할 일

1. 원격 저장소에 아직 push하지 않았다면 최근 커밋들을 push한다.
   - `origin`은 `https://github.com/corisarang-del/hanbang_saas.git`로 맞춰뒀다.
   - 현재 로컬 HTTPS GitHub 인증이 없어 `git push origin main`은 `fatal: could not read Username for 'https://github.com': Device not configured`로 막힌다.
2. 배포 전 `worker/wrangler.jsonc`의 placeholder를 실제 Cloudflare 값으로 채운다.
3. production/staging Worker secret을 각각 주입한다.
4. 실제 운영 도메인이 확정되면 `example.com`, `admin.example.com`, `app.example.com`과 routes 주석을 운영값으로 바꾼다.

## 실패 시 처리 기준

- 새 테스트는 behavior 중심으로 유지한다.
- 내부 collaborator mock을 늘리지 않는다.
- DB, third-party HTTP, network, clock 같은 boundary만 fake/mock한다.
- 실패 원인이 리브랜딩 문자열이면 코드/문서/fixture/seed 중 어디서 온 값인지 먼저 분리한다.
- 수정 전에는 가능한 한 실패 behavior test를 먼저 보강한다.

## 기록 위치

- 개발 기록: `개발일지/`
- 사용자 프롬프트 기록: `프롬프트/`
- 장기 메모리: `memory.md`
