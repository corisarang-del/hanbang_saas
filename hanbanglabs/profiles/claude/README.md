# HanBanglabs Claude Profile

이 프로필은 한방SaaS를 Claude Code에서 사용할 때 필요한 최소 구조다.

현재 기본 `create-hanbang-saas`는 Codex용 scaffold만 생성한다. Claude Code 파일이 필요하면 `--include-claude`를 붙여 `.claude/`와 이 profile을 함께 포함한다.

## 포함 구조

- `commands/`: Claude Code slash command wrapper
- `agents/`: Claude Code 전용 리뷰 에이전트 초안
- `skills/`: Claude Code에서 읽을 HanBanglabs workflow skill

## 운영 원칙

- 앱 코드는 기존 한방SaaS 구조에 둔다.
- Claude profile은 Codex용 `hanbanglabs/skills`를 덮어쓰지 않는다.
- 구현 순서는 `contracts.ts -> D1 migration -> worker biz module -> admin/landing UI -> tests`를 유지한다.
