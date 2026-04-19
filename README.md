# 한방SaaS

Cloudflare 중심으로 바로 시작할 수 있는 SaaS 보일러플레이트입니다.

- `landing`: 공개 랜딩 페이지 Vite 앱
- `admin`: 로그인 기반 운영 콘솔 Vite 앱
- `worker`: Hono + Cloudflare Workers API/정적자산/보안/배포 진입점
- `D1`: 운영 데이터
- `Images`: 업로드 및 메타데이터 관리
- `AI Gateway`: 카피 생성 예제
- `Workers AI`: 텍스트 생성 / 임베딩 예제
- `Vectorize`: 시맨틱 검색 인덱스 예제
- `KV`: 서버리스 키값 저장소 예제
- `R2`: 오브젝트 저장소 예제
- `Realtime`: WebSocket 에코 예제
- `Agents`: Durable Object 기반 운영 에이전트 예제

## 빠른 시작

### 처음 설치

macOS에서 Node.js와 pnpm이 없다면 먼저 설치합니다.

```bash
brew install node
npm install -g pnpm@9.15.0
node --version
pnpm --version
```

이 저장소는 `pnpm@9.15.0` 기준입니다. 다른 버전을 쓰고 있으면 아래처럼 맞춥니다.

```bash
npm install -g pnpm@9.15.0
```

### 현재 저장소에서 바로 실행

```bash
pnpm install
cp worker/.dev.vars.example worker/.dev.vars
# worker/.dev.vars 값 편집
pnpm --filter @hanbang-saas/worker db:migrate:local
pnpm dev
```

Workers AI / Vectorize / Agents까지 함께 검증하려면 원격 Cloudflare 리소스를 쓰는 개발 모드도 준비되어 있습니다.

```bash
pnpm dev:remote
```

개발 포트:

- Landing: `http://localhost:5173`
- Admin: `http://localhost:5174`
- Worker API: `http://localhost:8787`

### 다른 폴더에 새 프로젝트로 생성

이 저장소를 그대로 템플릿처럼 쓰려면 CLI를 실행합니다.

```bash
cd /path/to/hanbang-saas
node cli/dist/index.js
```

CLI가 묻는 출력 디렉토리에 `/Users/me/projects/my-saas`처럼 다른 폴더를 입력하면, 그 위치에 새 프로젝트가 생성됩니다.

기본 생성 결과는 Codex용 파일만 포함합니다. Claude Code용 `.claude/`까지 원할 때만 아래 옵션을 붙입니다.

```bash
create-hanbang-saas --include-claude
```

### 다른 컴퓨터에서 실행 준비

다른 컴퓨터에서는 Node.js 20+, pnpm, git이 필요하고 `npm global bin` 경로가 PATH에 잡혀 있어야 합니다.

```bash
node --version
npm install -g pnpm@9.15.0
pnpm --version
git --version
npm bin -g
```

`create-hanbang-saas` 명령이 안 잡히면 `npm bin -g`가 출력한 경로를 PATH에 추가합니다.

```bash
export PATH="$(npm bin -g):$PATH"
```

Cloudflare 리소스 생성과 배포까지 자동화하려면 Wrangler 로그인도 먼저 해둡니다.

```bash
npx wrangler login
npx wrangler whoami
```

Cloudflare 없이 파일 생성만 확인하려면 `--scaffold-only`를 쓰면 됩니다.

CLI를 수정한 뒤 다시 빌드해야 하면 `cli` 폴더에서 의존성을 설치하고 번들 파일을 만듭니다.

```bash
cd /path/to/hanbang-saas/cli
pnpm install
node build.js
node dist/index.js
```

수동으로 다른 폴더에서 시작하려면 복사 후 프로젝트 루트에서 같은 초기화 명령을 실행합니다.

```bash
git clone https://github.com/corisarang-del/hanbang_saas my-saas
cd my-saas
pnpm install
cp worker/.dev.vars.example worker/.dev.vars
pnpm --filter @hanbang-saas/worker db:migrate:local
pnpm dev
```

배포 전에는 [배포 가이드](./docs/02-deployments.md)의 Cloudflare placeholder 체크리스트를 먼저 끝냅니다.

## 구조

공통 규칙:

- 공통 모듈: `com`
- 비즈니스 모듈: `biz/{3글자}`
- 예제/확장 모듈: `biz/ext`

주요 코드 맵:

```text
apps/
  landing/
    src/
      com/
      biz/
        mkt/  # marketing
        ext/  # fallback/sample data
  admin/
    src/
      com/
      biz/
        aut/  # auth
      aid/  # AI drafting
      dsh/  # dashboard
      led/  # leads
      med/  # media
      set/  # settings
      srh/  # search
        ext/  # KV/R2/realtime example UI
worker/
  src/
    com/
    biz/
      aid/   # AI routes
      aut/   # auth routes/session
      dsh/   # dashboard routes
      agt/   # agent orchestration routes
      hlt/   # health
      led/   # leads
      med/   # images/media
      pub/   # public landing API
      set/   # settings
      srh/   # search
      vec/   # vector indexing/search
      ext/   # realtime/KV/R2/image example routes
```

## 포함 기능

- Hono 기반 API 라우팅
- Hono `etag` 적용
- 보안 헤더 적용
- 세션 로그인 쿠키 + JWT
- Cloudflare Access와 병행 가능한 admin 보호 모드
- D1 기반 settings/leads/media 저장
- Cloudflare Images direct upload + refresh/update/delete
- Workers AI text generation + embeddings helpers
- Vectorize reindex + semantic search
- Durable Object backed Ops Agent + callable task APIs
- Workers KV 예제 CRUD
- R2 예제 CRUD
- WebSocket realtime echo 예제
- GitHub Actions CI / staging / production 배포

## 실행 스크립트

```bash
pnpm dev
pnpm dev:remote
pnpm check
pnpm test
pnpm build
pnpm deploy:staging
pnpm deploy:prod
```

## 문서

- [빠른 시작](./docs/00-quick-start.md)
- [새 웹앱 제작 실전 가이드](./guide.md)
- [Cloudflare 초기 설정](./docs/01-cloudflare-setup.md)
- [개발/스테이징/운영 배포](./docs/02-deployments.md)
- [보안, 로그인, Access](./docs/03-security-auth.md)
- [AI, Images, KV, R2, Realtime 예제](./docs/04-cloudflare-examples.md)
- [CLI 스캐폴딩 (create-hanbang-saas)](./docs/05-cli-scaffolding.md)
- [아키텍처](./docs/06-architecture.md)
- [API 레퍼런스](./docs/07-api-reference.md)
- [모듈 가이드](./docs/08-module-guide.md)
- [테스트 가이드](./docs/09-testing.md)
- [프론트엔드 가이드](./docs/10-frontend.md)
- [템플릿 가이드](./docs/11-templates.md)
- [트러블슈팅 & 주의사항](./docs/12-troubleshooting.md)
- [완전 사용 가이드](./docs/13-complete-usage-guide.md)
- [Codex + HanBanglabs 스킬 가이드](./docs/14-codex-hanbanglabs-guide.md)
- [Socrates 보일러플레이트 워크플로우](./docs/15-socrates-boilerplate-workflow.md)
- [한방 보일러플레이트 Portable 워크플로우](./docs/16-hanbang-portable-workflow.md)
- [HanBanglabs Claude 프로필 분리 계획](./docs/17-hanbanglabs-claude-profile-plan.md)
- [create-hanbang-saas publish 전 점검](./docs/18-create-hanbang-saas-publish-guide.md)
- [AI 뉴스 정보 게시판 사이트 예시](./docs/19-ai-news-board-example-guide.md)
- [GitHub clone부터 배포까지 13단계 가이드](./docs/20-github-clone-to-production-guide.md)
- [보안 하드닝 체크리스트](./docs/03-security-hardening-2026-04.md)

## 바로 알아둘 점

- `worker/wrangler.jsonc`에는 실제 도메인, D1 ID, Images delivery hash를 넣어야 합니다.
- `Workers AI`, `Vectorize`, `Agents`는 Cloudflare 원격 리소스를 사용하므로 `pnpm dev:remote` 흐름이 특히 중요합니다.
- `ADMIN_LOGIN_PASSWORD`, `ADMIN_JWT_SECRET`, `AI_PROVIDER_API_KEY`, `CLOUDFLARE_IMAGES_API_TOKEN`은 secret으로 넣는 전제를 잡았습니다.
- `R2`는 기본값으로 주석 처리되어 있습니다. 버킷명을 확정한 뒤 활성화하면 됩니다.
- `KV`는 예제 바인딩이 포함되어 있고, `ext` API/UI에서 바로 확인할 수 있습니다.
