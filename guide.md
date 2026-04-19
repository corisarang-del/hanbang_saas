# 한방SaaS로 새 웹앱 만들기 실전 가이드

이 문서는 새 폴더나 새 프로젝트에서 한방SaaS 보일러플레이트를 이용해 웹앱을 만들 때 보는 실행 순서다.

한방SaaS의 기본 구조는 아래처럼 나뉜다.

- `apps/landing`: 공개 웹사이트
- `apps/admin`: 운영자 콘솔
- `worker`: Hono + Cloudflare Workers API, 인증, DB, 정적자산 서빙
- `packages/com`: landing, admin, worker가 공유하는 타입과 계약
- `worker/migrations`: D1 데이터베이스 스키마

처음부터 완전 자동 배포를 기대하기보다, 먼저 로컬에서 새 프로젝트를 생성하고 동작을 확인한 뒤 Cloudflare 실제 값을 넣어 배포하는 흐름으로 잡는 게 가장 안전하다.

## 1. 시작 방식 선택

### CLI로 새 폴더 생성

가장 권장하는 방식이다.

```bash
cd /Users/apple/Desktop/coding/hanbang/octoworkers
node cli/dist/index.js
```

출력 디렉토리는 보일러플레이트 내부보다 바깥 폴더를 권장한다.

```text
/Users/apple/Desktop/coding/my-project
```

CLI는 보일러플레이트 파일을 복사하고 프로젝트 이름, 패키지 스코프, 도메인, Cloudflare placeholder를 새 프로젝트 값으로 치환한다.

### git clone으로 직접 시작

CLI를 쓰지 않고 직접 복제해서 시작할 수도 있다.

```bash
git clone https://github.com/corisarang-del/hanbang_saas.git my-project
cd my-project
```

이 방식은 `@hanbang-saas/*`, `example.com`, `한방SaaS` 같은 값을 직접 바꿔야 하므로 CLI 방식보다 손이 더 간다.

## 2. 사전 준비

| 도구 | 확인 명령 | 기준 |
| --- | --- | --- |
| Node.js | `node --version` | 20 이상, macOS에서는 Homebrew Node 권장 |
| pnpm | `pnpm --version` | `9.15.0` 기준 |
| git | `git --version` | GitHub push에 필요 |
| gh | `gh auth status` | GitHub repo 생성/push 선택 시 필요 |
| wrangler | `pnpm exec wrangler whoami` | Cloudflare 배포 시 필요 |

macOS에서 Vite/Rolldown native binding 오류가 나면 현재 터미널의 Node 경로부터 확인한다.

```bash
which node
node --version
which pnpm
pnpm --version
```

`which node`가 `/opt/homebrew/bin/node`가 아니면 Homebrew Node를 PATH 앞에 둔다.

```bash
echo 'export PATH="/opt/homebrew/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
pnpm install --frozen-lockfile
```

## 3. 새 프로젝트 생성 후 첫 실행

CLI가 만든 새 프로젝트 폴더로 이동한다.

```bash
cd /Users/apple/Desktop/coding/my-project
pnpm install
cp worker/.dev.vars.example worker/.dev.vars
```

`worker/.dev.vars`에는 로컬 개발용 값을 넣는다. 최소한 아래 값은 필요하다.

```dotenv
ADMIN_LOGIN_EMAIL=founder@example.com
ADMIN_LOGIN_PASSWORD=change-me
ADMIN_JWT_SECRET=replace-with-long-random-secret
ADMIN_ACCESS_MODE=session
APP_DOMAIN=example.com
ADMIN_DOMAIN=admin.example.com
```

그 다음 로컬 D1 마이그레이션을 적용한다.

```bash
pnpm --filter @your-scope/worker db:migrate:local
```

`@your-scope/worker`는 CLI에서 입력한 패키지 스코프에 맞춰 바뀐다. 예를 들어 스코프를 `imsolo`로 입력했다면 아래처럼 실행한다.

```bash
pnpm --filter @imsolo/worker db:migrate:local
```

로컬 서버를 실행한다.

```bash
pnpm dev
```

| 주소 | 역할 |
| --- | --- |
| `http://localhost:5173` | 공개 웹사이트 |
| `http://localhost:5174` | 관리자 콘솔 |
| `http://localhost:8787` | Worker API |

관리자 로그인 이메일과 비밀번호는 `worker/.dev.vars`에 직접 넣은 값을 사용한다.

## 4. 어떤 파일을 바꾸면 되는지

### 공개 웹사이트

주로 여기서 작업한다.

```text
apps/landing/src/App.tsx
apps/landing/src/styles.css
apps/landing/src/biz/
```

고객이 보는 화면, 랜딩 섹션, 공개 페이지, 공개 폼은 `apps/landing`에 둔다.

### 관리자 콘솔

운영자가 쓰는 기능은 여기서 작업한다.

```text
apps/admin/src/App.tsx
apps/admin/src/biz/
apps/admin/src/styles.css
```

상품 관리, 예약 관리, 게시글 관리, 회원 관리처럼 로그인 후 쓰는 기능은 `apps/admin`에 둔다.

### API와 데이터 저장

권한, 데이터 저장, 외부 API 호출, 비즈니스 규칙은 `worker`에 둔다.

```text
worker/src/biz/{module}/routes.ts
worker/src/biz/{module}/repository.ts
worker/src/index.ts
worker/migrations/
```

### 공유 타입

프론트와 백엔드가 같이 쓰는 타입은 `packages/com`에 둔다.

```text
packages/com/src/contracts.ts
packages/com/src/index.ts
```

## 5. 새 기능 추가 순서

TDD 기준으로 아래 순서를 권장한다.

새 제품, 새 앱, 새 도메인 기능은 `docs/planning`의 Socrates 기획, `screen-spec` 화면 명세, `tasks-generator` 태스크가 먼저 있어야 한다. 구현 파일은 그 다음에 TDD로 수정한다.

1. `docs/planning/00-project-brief.md`에 목적과 제외 범위를 적는다.
2. `socrates` 질문으로 PRD, 사용자 흐름, 기능 범위, 데이터 요구를 고정한다.
3. `screen-spec`와 `tasks-generator`로 화면 명세와 구현 태스크를 만든다.
4. 보호하려는 행동을 한 문장으로 적는다.
5. `packages/com`에 필요한 공유 타입을 먼저 정한다.
6. `worker/migrations`에 D1 테이블을 추가한다.
7. 실패하는 테스트를 먼저 작성한다.
8. `worker/src/biz/{module}`에 repository와 routes를 구현한다.
9. `worker/src/index.ts`에 route를 등록한다.
10. `apps/admin` 또는 `apps/landing`에서 화면을 연결한다.
11. `pnpm check`, `pnpm test`, `pnpm build`로 검증한다.

예를 들어 상품 관리 기능이라면:

```text
packages/com/src/contracts.ts          # Product, ProductInput
worker/migrations/0011_products.sql    # products 테이블
worker/src/biz/prd/repository.ts       # D1 조회/저장
worker/src/biz/prd/routes.ts           # /api/admin/products
apps/admin/src/biz/prd/                # 상품 관리 화면
apps/landing/src/biz/prd/              # 공개 상품 목록
```

## 6. Cloudflare 실제 값 넣기

배포 전에는 `worker/wrangler.jsonc`의 placeholder를 실제 값으로 바꾼다.

필요한 값:

- Cloudflare Account ID
- 운영 D1 database id
- staging D1 database id
- KV namespace id
- 운영 도메인
- 어드민 도메인
- 선택 기능을 켰다면 Vectorize index, R2 bucket, Images, AI 관련 값

로컬에서 값 확인:

```bash
pnpm --filter @your-scope/worker exec wrangler whoami
pnpm --filter @your-scope/worker exec wrangler d1 list
pnpm --filter @your-scope/worker exec wrangler kv namespace list
```

시크릿은 소스에 넣지 않고 Wrangler로 주입한다.

```bash
pnpm --filter @your-scope/worker exec wrangler secret put ADMIN_LOGIN_PASSWORD
pnpm --filter @your-scope/worker exec wrangler secret put ADMIN_JWT_SECRET
```

staging 환경은 `--env staging`을 붙인다.

```bash
pnpm --filter @your-scope/worker exec wrangler secret put ADMIN_LOGIN_PASSWORD --env staging
```

## 7. 배포 전 체크리스트

```bash
pnpm check
pnpm test
pnpm build
```

원격 D1 마이그레이션은 실제 Cloudflare DB를 바꾸므로 `wrangler.jsonc` 값 확인 후 실행한다.

```bash
pnpm --filter @your-scope/worker db:migrate:remote:staging
pnpm deploy:staging
```

운영 배포는 staging 확인 후 진행한다.

```bash
pnpm --filter @your-scope/worker db:migrate:remote
pnpm deploy:prod
```

## 8. 자주 막히는 지점

### `Cannot find module cli/dist/index.js`

보일러플레이트 루트에서 실행해야 한다.

```bash
cd /Users/apple/Desktop/coding/hanbang/octoworkers
node cli/dist/index.js
```

CLI 소스를 수정했다면 다시 빌드한다.

```bash
cd /Users/apple/Desktop/coding/hanbang/octoworkers/cli
pnpm install
node build.js
node dist/index.js
```

### `worker/.dev.vars` ENOENT

생성된 프로젝트의 `worker` 폴더가 없는 경로를 출력 디렉토리로 잡았거나, 오래된 CLI 번들을 실행한 경우다. 보일러플레이트 루트에서 최신 `cli/dist/index.js`를 실행한다.

### `no such table: site_settings`

로컬 D1 마이그레이션이 적용되지 않은 상태다.

```bash
pnpm --filter @your-scope/worker db:migrate:local
```

실행 중인 `pnpm dev`가 있다면 재시작한다.

### Rolldown native binding 오류

앱 코드 문제가 아니라 Node 설치 경로와 native binding 로딩 문제일 가능성이 높다. `docs/12-troubleshooting.md`의 `pnpm dev에서 Rolldown native binding 오류` 항목을 따른다.

## 9. 문서 읽는 순서

새 프로젝트를 만드는 사람은 아래 순서로 보면 된다.

1. `README.md`: 저장소 전체 구조와 기본 명령
2. `docs/00-quick-start.md`: 로컬 실행 최소 절차
3. `guide.md`: 새 웹앱 제작 실전 순서
4. `docs/05-cli-scaffolding.md`: CLI 생성 과정과 치환 규칙
5. `docs/13-complete-usage-guide.md`: 기능별 상세 사용법
6. `docs/15-socrates-boilerplate-workflow.md`: 현재 보일러플레이트에서 기획을 코드로 내리는 흐름
7. `docs/16-hanbang-portable-workflow.md`: 다른 폴더와 파생 프로젝트에 적용하는 범용 흐름
8. `docs/02-deployments.md`: staging/production 배포
9. `docs/12-troubleshooting.md`: 에러별 복구 절차

## 10. 한 줄 기준

공개 화면은 `apps/landing`, 운영 화면은 `apps/admin`, 데이터와 권한은 `worker`, 공유 계약은 `packages/com`, 스키마 변경은 `worker/migrations`에 둔다.
