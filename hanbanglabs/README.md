# HanBanglabs Core

HanBanglabs는 한방SaaS 프로젝트와 함께 배포되는 Codex 작업 스킬 번들이다.
앱 런타임 기능이 아니라, Codex가 한방SaaS 구조를 지키면서 기획, 화면 명세, 태스크 분해, 구현, 검증을 하도록 돕는 작업 시스템이다.

## 원칙

- `apps/landing`, `apps/admin`, `worker`, `packages/com`, `worker/migrations` 구조는 유지한다.
- 새 기능은 `packages/com` 공유 타입, D1 migration, `worker/src/biz` 모듈, Admin/Landing UI, 테스트 순서로 구현한다.
- HanBanglabs 스킬 파일은 앱 코드 안에 넣지 않는다.
- 전역 Codex 설치는 선택이다. 프로젝트 안에 vendored copy를 남겨 재현 가능성을 우선한다.

## Core Skills

- 기획: `socrates`, `doubt`, `council`
- 화면/태스크: `screen-spec`, `tasks-generator`
- 구현 보조: `typescript-pro`, `react-19`, `database-optimizer`, `rag`
- 자동화: `forge`, `harness`, `auto-orchestrate`
- 검증: `code-review`, `audit`, `systematic-debugging`, `verification-before-completion`
- 프런트 검증: `playwright`, `autoresearch-frontend`

## Codex 전역 설치

프로젝트에 vendored 된 스킬을 현재 사용자 Codex 전역 스킬 폴더로 복사하려면:

```bash
node hanbanglabs/install-codex-skills.cjs
```

기존 스킬을 덮어쓰려면:

```bash
node hanbanglabs/install-codex-skills.cjs --force
```

기본 설치 위치는 `~/.codex/skills`다. 테스트나 별도 홈 경로를 쓰려면 `CODEX_HOME`을 지정할 수 있다.

```bash
CODEX_HOME=/tmp/codex-home node hanbanglabs/install-codex-skills.cjs
```
