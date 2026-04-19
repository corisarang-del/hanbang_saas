# create-hanbang-saas

한방SaaS 보일러플레이트로 새 Cloudflare Workers SaaS 프로젝트를 만드는 CLI다.

## 빠른 실행

```bash
npm install -g create-hanbang-saas
create-hanbang-saas
```

Cloudflare 로그인 없이 파일 생성만 확인하려면:

```bash
create-hanbang-saas --scaffold-only
```

기본 생성 결과는 Codex용 파일만 포함한다. Claude Code용 `.claude/`와 `hanbanglabs/profiles/claude`까지 원하면:

```bash
create-hanbang-saas --include-claude
```

## 다른 컴퓨터 준비

```bash
node --version
npm install -g pnpm@9.15.0
pnpm --version
git --version
npm bin -g
npx wrangler login
npx wrangler whoami
```

`create-hanbang-saas` 명령이 안 잡히면 `npm bin -g` 출력 경로를 PATH에 추가한다.

## 생성 후 첫 실행

```bash
cd my-saas
pnpm install
cp worker/.dev.vars.example worker/.dev.vars
pnpm --filter @my-saas/worker db:migrate:local
pnpm dev
```
