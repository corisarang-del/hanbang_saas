# 빠른 시작

처음부터 다른 폴더에 새 웹앱을 만들고, Codex 프롬프트로 기능을 붙이고, Cloudflare 배포까지 진행하려면 [GitHub clone부터 배포까지 13단계 가이드](./20-github-clone-to-production-guide.md)를 먼저 보면 돼.

## CLI로 자동 세팅 (권장)

### 0. 도구 설치

처음 실행하는 Mac에서는 Node.js와 pnpm부터 맞춥니다.

```bash
brew install node
npm install -g pnpm@9.15.0
which node
node --version
pnpm --version
git --version
```

macOS에서 `pnpm dev`가 Rolldown native binding 코드 서명 오류로 실패하면 터미널이 Homebrew Node가 아닌 다른 Node를 먼저 잡는 상태인지 확인합니다. `which node`가 `/opt/homebrew/bin/node`가 아니면 아래처럼 PATH를 앞에 둔 뒤 새 터미널을 엽니다.

```bash
echo 'export PATH="/opt/homebrew/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
which node
node --version
```

Cloudflare 배포까지 진행할 경우 Wrangler는 프로젝트 의존성 또는 `npx wrangler`로 실행합니다.

```bash
npx wrangler --version
npx wrangler login
```

### 1. 현재 보일러플레이트에서 새 프로젝트 생성

```bash
cd /path/to/hanbang-saas
node cli/dist/index.js
```

10단계 대화형 CLI가 서버 세팅부터 배포까지 전부 처리합니다.
출력 디렉토리에 `../my-saas` 또는 `/Users/me/projects/my-saas`처럼 다른 폴더를 입력하면 해당 위치에 새 프로젝트를 생성합니다.

| 단계 | 내용 |
|------|------|
| 1 | 사전 요구사항 확인 (Node.js, pnpm, git) |
| 2 | Cloudflare 로그인 (`wrangler login`) |
| 3 | 프로젝트 정보 (이름, 도메인, 이메일) |
| 4 | 모듈 선택 (AI, Vector, Agent, Examples) |
| 5 | 파일 복사 + 이름/도메인/ID 자동 치환 + HanBanglabs core 스킬 포함 |
| 6 | `pnpm install` |
| 7 | Cloudflare 리소스 생성 (D1, KV, Vectorize, R2) |
| 8 | D1 마이그레이션 (로컬 + 원격) |
| 9 | Workers 시크릿 설정 |
| 10 | 빌드 → 타입체크 → 테스트 → 배포 → 헬스체크 → Git → GitHub |

HanBanglabs core 스킬은 새 프로젝트의 `hanbanglabs/skills`에 같이 들어갑니다. Codex 전역 스킬로 설치하려면 새 프로젝트에서 다음 명령을 실행합니다.

```bash
node hanbanglabs/install-codex-skills.cjs
```

스킬 번들이 필요 없는 파생 프로젝트라면 CLI 실행 시 `--hanbanglabs none`을 붙입니다.

Cloudflare 계정 연결 없이 scaffold 결과만 빠르게 확인하려면 CLI 실행 시 `--scaffold-only`를 붙입니다.

기본 생성 결과는 Codex용 파일만 포함합니다. Claude Code용 `.claude/` 파일도 필요하면 `--include-claude`를 붙입니다.

## 수동 세팅

### 같은 저장소에서 바로 실행

```bash
cd /path/to/hanbang-saas
pnpm install
cp worker/.dev.vars.example worker/.dev.vars
# worker/.dev.vars 편집
pnpm --filter @hanbang-saas/worker db:migrate:local
pnpm dev
```

### 다른 폴더에 복사해서 실행

```bash
git clone <this-repo> my-project
cd my-project
pnpm install
cp worker/.dev.vars.example worker/.dev.vars
# .dev.vars 편집
pnpm --filter @hanbang-saas/worker db:migrate:local
pnpm dev
```

처음 실행 전 최소로 채울 값:

```bash
# worker/.dev.vars
ADMIN_LOGIN_PASSWORD=your-local-password
ADMIN_JWT_SECRET=your-random-secret-at-least-48-characters
GITHUB_ALLOWED_USERS=your-github-username
```

AI, Images, Email을 쓰는 경우에만 아래 값을 추가로 채웁니다.

```bash
AI_PROVIDER_API_KEY=your-ai-key
CLOUDFLARE_IMAGES_API_TOKEN=your-images-token
RESEND_API_KEY=your-resend-key
GITHUB_CLIENT_ID=your-github-oauth-client-id
GITHUB_CLIENT_SECRET=your-github-oauth-client-secret
```

개발 포트:

- Landing: http://localhost:5173
- Admin: http://localhost:5174
- Worker API: http://localhost:8787

## 커스터마이징 순서

1. 프로젝트 이름 교체 → `package.json` 5곳
2. Cloudflare 리소스 설정 → `wrangler.jsonc`
3. 시크릿 → `.dev.vars` + `wrangler secret put`
4. DB 초기화 → `db:migrate:local`
5. 불필요한 예제 모듈 제거 (선택)
6. 비즈니스 모듈 추가 → `_templates/` 참고

상세는 [CLAUDE.md](../CLAUDE.md)의 "보일러플레이트 커스터마이징 가이드" 참고.
