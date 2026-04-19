# README 다른 컴퓨터 실행 준비와 Claude profile 구조 생성

- README에 npm publish 전 `.claude/` opt-in 정책을 짧게 노출했다.
- 기본 생성 결과는 Codex용 파일만 포함하고, Claude Code용 `.claude/`는 `--include-claude`를 붙일 때만 포함한다고 문서화했다.
- 다른 컴퓨터 실행 준비 조건을 README에 추가했다.
  - Node.js 20+
  - pnpm
  - git
  - npm global bin PATH
  - `npx wrangler login`
- `hanbanglabs/profiles/claude` 실제 구조를 생성했다.
  - `manifest.json`
  - `README.md`
  - `skills/hanbanglabs-claude-workflow/SKILL.md`
  - `commands/socrates.md`
  - `commands/screen-spec.md`
  - `commands/tasks-generator.md`
  - `agents/code-reviewer.md`
  - `agents/security-auditor.md`
- `--include-claude` 실행 시 `.claude/`와 `hanbanglabs/profiles/claude`가 함께 생성 프로젝트에 포함되도록 했다.
- 기본 `--include-claude` 없는 실행에서는 Claude profile이 복사되지 않는다.

검증:

- `pnpm --filter @hanbang-saas/worker test test/cli-replacement.test.ts`
- `pnpm test`
- `pnpm check`
- `pnpm build`
- `npm pack`
- `npm install -g ./create-hanbang-saas-0.1.0.tgz`
- `/tmp`에서 `create-hanbang-saas --scaffold-only --include-claude` 실행 후 `.claude/`, `.codex/`, `hanbanglabs/profiles/claude`, core skills 18개 확인
