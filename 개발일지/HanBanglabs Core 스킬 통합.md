# HanBanglabs Core 스킬 통합

- 기존 외부 스킬팩 사용자-facing 명칭을 HanBanglabs로 바꿨다.
- 한방SaaS 런타임 구조는 유지하고, `hanbanglabs/`를 Codex 작업 스킬 번들 위치로 추가했다.
- core 스킬 18개만 `hanbanglabs/skills`에 벤더링했다.
- `hanbanglabs/manifest.json`, `README.md`, `install-codex-skills.cjs`를 추가했다.
- `create-hanbang-saas` CLI에 `--hanbanglabs core|none`, `--install-hanbanglabs` 흐름을 붙였다.
- scaffold 기본 복사에서는 `hanbanglabs/`를 제외하고, 별도 add-on 단계에서 core 스킬만 복사하게 했다.
- README, AGENTS, CLAUDE, quick start, CLI 문서, 완전 사용 가이드, portable workflow를 HanBanglabs 기준으로 갱신했다.
- TDD로 CLI add-on 테스트를 먼저 추가하고 실패를 확인한 뒤 구현했다.
- `@types/node`를 worker devDependency에 추가해서 Node temp filesystem 기반 테스트 타입체크를 통과시켰다.
- 검증: `pnpm test`, `pnpm check`, `pnpm build`, `node build.js`, 임시 `CODEX_HOME` 설치 스크립트 실행 통과.
