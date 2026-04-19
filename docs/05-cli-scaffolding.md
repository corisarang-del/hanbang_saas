# CLI 스캐폴딩 도구 (create-hanbang-saas)

## 개요

`create-hanbang-saas`는 한방SaaS 보일러플레이트를 복사하고, HanBanglabs core 스킬 번들을 포함하며, Cloudflare 리소스 생성과 배포까지 하나의 대화형 CLI로 자동화하는 도구입니다.

## 실행

### 현재 보일러플레이트에서 바로 실행

```bash
cd /path/to/hanbang-saas
node cli/dist/index.js
```

CLI가 묻는 출력 디렉토리에 상대 경로나 절대 경로를 넣을 수 있습니다.

```text
출력 디렉토리: ../my-saas
출력 디렉토리: /Users/me/projects/my-saas
```

HanBanglabs core 스킬을 포함하지 않으려면:

```bash
node cli/dist/index.js --hanbanglabs none
```

Cloudflare 로그인, 의존성 설치, 리소스 생성, 배포 없이 scaffold 결과만 확인하려면:

```bash
node cli/dist/index.js --scaffold-only
```

기본 생성 결과는 Codex용 파일만 포함합니다. Claude Code용 `.claude/` 운영 파일까지 같이 넣고 싶을 때만:

```bash
node cli/dist/index.js --include-claude
```

이 옵션을 쓰면 `.claude/`와 함께 `hanbanglabs/profiles/claude`도 생성 프로젝트에 포함됩니다.

새 프로젝트 생성과 동시에 Codex 전역 스킬 위치에도 설치하려면:

```bash
node cli/dist/index.js --install-hanbanglabs
```

### CLI 소스를 수정한 뒤 다시 실행

```bash
cd /path/to/hanbang-saas/cli
pnpm install
node build.js
node dist/index.js
```

## 사전 요구사항

| 도구 | 용도 | 자동 처리 |
|------|------|----------|
| Node.js 20+ | 런타임 | 없으면 에러 |
| pnpm | 패키지 관리 | 없으면 자동 설치 |
| git | 버전 관리 | 없으면 에러 |
| wrangler | Cloudflare CLI | npx로 자동 실행 |
| gh (선택) | GitHub CLI | 없으면 건너뜀 |

## 10단계 상세

### 1단계: 사전 요구사항 확인

Node.js, pnpm, git 버전을 확인합니다. pnpm이 없으면 `npm install -g pnpm`으로 자동 설치합니다.

처음 설치 예시:

```bash
brew install node
npm install -g pnpm@9.15.0
node --version
pnpm --version
git --version
```

Cloudflare 배포까지 진행하려면 로그인 상태도 먼저 확인할 수 있습니다.

```bash
npx wrangler whoami
npx wrangler login
```

### 2단계: Cloudflare 로그인

`wrangler whoami`로 인증 상태를 확인합니다. 미인증 시 `wrangler login`을 실행하여 브라우저에서 OAuth 인증을 진행합니다. Account ID를 자동으로 추출합니다.

### 3단계: 프로젝트 정보

| 항목 | 예시 | 용도 |
|------|------|------|
| 프로젝트 이름 | My SaaS | 문서, 브랜딩 |
| 프로젝트 슬러그 | my-saas | 패키지명, Worker명, D1명 |
| 패키지 스코프 | my-saas | @scope/worker, @scope/com |
| 앱 도메인 | my-saas.com | wrangler.jsonc APP_DOMAIN |
| 어드민 도메인 | admin.my-saas.com | wrangler.jsonc ADMIN_DOMAIN |
| 관리자 이메일 | founder@my-saas.com | ADMIN_ALLOWED_EMAILS |

### 4단계: 모듈 선택

| 모듈 | 설명 | 기본 |
|------|------|------|
| AI 카피 생성 (aid) | AI Gateway 카피 제안 | Y |
| 시맨틱 검색 (vec) | Vectorize 임베딩 검색 | Y |
| DO 에이전트 (agt) | Durable Object 운영 에이전트 | Y |
| KV/R2/WS 예제 (ext) | Cloudflare 서비스 예제 | Y |

제외한 모듈은 파일 복사에서 제외되고, `index.ts`에서 import/route 등록도 자동 제거됩니다.

### 5단계: 파일 복사 + 커스터마이징

보일러플레이트 전체 파일을 복사하면서 자동으로 치환:

- `hanbang-saas` → 프로젝트 슬러그
- `@hanbang-saas/` → `@스코프/`
- `example.com` → 실제 도메인
- `admin.example.com` → 어드민 도메인
- `app.example.com` → `app.{앱 도메인}`
- `REPLACE_WITH_*` → 입력한 Cloudflare ID
- `한방SaaS` → 프로젝트 이름
- `founder@example.com` → 관리자 이메일

제외 대상:

- `node_modules`, `.wrangler`, `dist`, `coverage`
- `cli`, `hanbanglabs`, `pnpm-lock.yaml`, `worker/public`
- `.claude/` (단, `--include-claude`를 주면 포함)
- `memory.md`, `NEXT_SESSION_HANDOFF.md`
- `개발일지/`, `프롬프트/`
- `worker/test/cli-replacement.test.ts`

파일 복사 직후에는 HanBanglabs add-on 단계가 별도로 실행됩니다. 기본값은 `--hanbanglabs core`이며, 새 프로젝트의 `hanbanglabs/skills`에 한방SaaS 작업 흐름에 필요한 core 스킬만 복사합니다. 이 스킬들은 앱 런타임 코드가 아니라 Codex 작업 지침입니다.

현재 HanBanglabs 기본 번들은 Codex용 프로필입니다. core 스킬의 references 안에 남아 있는 Claude 계열 표현은 원문 이력과 향후 Claude용 별도 프로필을 위한 맥락으로만 남기고, Codex 실행에서는 `.codex`와 현재 세션 도구 기준으로 해석합니다. npm 패키지는 `--include-claude` opt-in을 지원하기 위해 template source 안에는 Claude 파일과 `hanbanglabs/profiles/claude`를 보관하지만, 기본 생성 프로젝트에는 복사하지 않습니다.

포함되는 core 스킬:

- 기획: `socrates`, `doubt`, `council`
- 화면/태스크: `screen-spec`, `tasks-generator`
- 구현 보조: `typescript-pro`, `react-19`, `database-optimizer`, `rag`
- 자동화: `forge`, `harness`, `auto-orchestrate`
- 검증: `code-review`, `audit`, `systematic-debugging`, `verification-before-completion`
- 프런트 검증: `playwright`, `autoresearch-frontend`

### 6단계: 의존성 설치

`pnpm install`을 실행합니다.

`--scaffold-only` 모드에서는 5단계 파일 복사와 HanBanglabs core vendoring까지만 실행하고 여기서 종료합니다.

### 7단계: Cloudflare 리소스 생성

대화형으로 아래 리소스를 생성합니다:

| 리소스 | 명령 | 결과 |
|--------|------|------|
| D1 (prod) | `wrangler d1 create {slug}` | database_id → wrangler.jsonc 반영 |
| D1 (staging) | `wrangler d1 create {slug}-staging` | staging database_id → wrangler.jsonc 반영 |
| KV | `wrangler kv namespace create APP_KV` | ID 출력 (수동 반영) |
| Vectorize | `wrangler vectorize create {slug}-doc-index` | vec 모듈 선택 시 |
| R2 | `wrangler r2 bucket create {slug}-media` | ext 모듈 선택 시 |

생성 후 `wrangler.jsonc`의 플레이스홀더를 실제 ID로 자동 업데이트합니다.

### 8단계: D1 마이그레이션

- 로컬: `db:migrate:local` (항상 실행)
- 원격 prod: `db:migrate:remote` (D1 생성 시 선택)
- 원격 staging: `db:migrate:remote:staging` (staging D1 생성 시 선택)

### 9단계: Workers 시크릿

`wrangler secret put`으로 시크릿을 설정합니다:

| 키 | 필수 | 설명 |
|----|------|------|
| `ADMIN_LOGIN_PASSWORD` | 필수 | 어드민 로그인 비밀번호 |
| `ADMIN_JWT_SECRET` | 필수 | 자동 생성 (48자 랜덤) |
| `AI_PROVIDER_API_KEY` | 선택 | AI Gateway API 키 |
| `CLOUDFLARE_IMAGES_API_TOKEN` | 선택 | Images API 토큰 |

### 10단계: 빌드 & 배포

1. `pnpm build` — landing + admin 프로덕션 빌드
2. `pnpm check` — TypeScript 타입 체크
3. `pnpm test` — Vitest 테스트
4. 배포 대상 선택 (staging / prod / skip)
5. 헬스 체크 (`/api/health`)
6. Git 초기 커밋
7. GitHub 리포 생성 + push (선택)

## CLI 빌드

```bash
cd cli
pnpm install
node build.js
```

빌드 결과: `cli/dist/index.js` (단일 번들, Node.js 20+)

루트 `pnpm install`은 앱과 worker 개발 의존성 설치용입니다. CLI 소스를 수정해서 다시 번들링할 때는 `cli` 폴더에서 별도로 `pnpm install`을 실행합니다.

## npm 배포 포함 전략

`create-hanbang-saas`는 npm 패키지 안에 실행 번들만 들어가면 scaffold 원본을 찾을 수 없습니다. 그래서 패키징 직전에 `prepack` 스크립트가 repo 루트의 보일러플레이트 원본을 `cli/template`로 복사하고, `package.json`의 `files`는 `dist`와 `template`만 포함합니다. 패키징이 끝나면 `postpack`이 생성된 `cli/template`을 지웁니다.

```bash
cd cli
npm pack --dry-run
```

배포 패키지 실행 시에는 `dist/index.js`가 같은 패키지 안의 `template`을 scaffold source로 사용합니다. 로컬 개발에서 `node cli/dist/index.js`를 실행할 때는 기존처럼 repo 루트를 source로 사용합니다.

`template`은 생성 산출물이므로 수동 편집 대상이 아닙니다. 원본은 repo 루트에서 수정하고, 배포 전 `npm pack` 또는 `node scripts/prepare-template.cjs`로 다시 만들면 됩니다. 수동으로 만든 template을 정리하려면 `node scripts/clean-template.cjs`를 실행합니다.

## 새 프로젝트 생성 후 첫 명령

CLI가 만든 새 프로젝트 폴더로 들어가서 아래 순서로 확인합니다.

```bash
cd /Users/me/projects/my-saas
pnpm install
cp worker/.dev.vars.example worker/.dev.vars
pnpm --filter @your-scope/worker db:migrate:local
pnpm dev
```

HanBanglabs core 스킬을 Codex 전역에서 쓰려면 새 프로젝트 안에서 한 번 실행합니다.

```bash
node hanbanglabs/install-codex-skills.cjs
```

`@your-scope/worker`는 CLI에서 입력한 패키지 스코프에 맞춰 이미 치환됩니다. 예를 들어 스코프를 `acme`로 입력했다면 아래처럼 실행합니다.

```bash
pnpm --filter @acme/worker db:migrate:local
```

## 디렉토리 구조

```
cli/
├── package.json    # create-hanbang-saas 패키지
├── build.js        # esbuild 빌드 스크립트
├── scripts/
│   ├── prepare-template.cjs # npm prepack scaffold source 준비
│   └── clean-template.cjs   # npm postpack 생성 산출물 정리
├── src/
│   └── index.ts    # CLI 소스
├── dist/
│   └── index.js    # 번들된 실행 파일
└── template/       # npm pack 시 생성되는 scaffold source
```
