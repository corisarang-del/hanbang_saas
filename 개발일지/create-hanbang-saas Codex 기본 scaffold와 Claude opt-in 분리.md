# create-hanbang-saas Codex 기본 scaffold와 Claude opt-in 분리

- `create-hanbang-saas` 기본 scaffold에서 `.claude/`를 제외했다.
- Claude Code용 운영 파일은 `--include-claude`를 선택했을 때만 생성 프로젝트에 포함하도록 했다.
- `parseHanBanglabsCliOptions`에 `includeClaude` 옵션을 추가했다.
- `shouldCopyScaffoldFile`에 `.claude/` opt-in 필터를 추가했다.
- npm tarball을 실제 생성하고 전역 설치했다.
- 전역 설치된 `create-hanbang-saas`를 repo 밖 `/tmp`에서 실행했다.
- 기본 실행 결과는 `.codex/`와 `hanbanglabs/skills`만 포함하고 `.claude/`는 없는 것을 확인했다.
- `--include-claude` 실행 결과는 `.claude/settings.json`, `.claude/commands/scaffold.md`, `.codex/`, `hanbanglabs/skills`가 함께 있는 것을 확인했다.
- Claude용 HanBanglabs 별도 프로필 분리 계획을 `docs/17-hanbanglabs-claude-profile-plan.md`에 작성했다.

검증:

- `pnpm --filter @hanbang-saas/worker test test/cli-replacement.test.ts`
- `npm pack`
- `npm install -g ./create-hanbang-saas-0.1.0.tgz`
- `/tmp`에서 전역 `create-hanbang-saas --scaffold-only` 실행
- `/tmp`에서 전역 `create-hanbang-saas --scaffold-only --include-claude` 실행
