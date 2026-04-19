---
name: hanbanglabs-claude-workflow
description: Use when working on HanBangSaaS projects in Claude Code and deciding how to map planning, implementation, review, and security work into the existing boilerplate structure.
---

# HanBanglabs Claude Workflow

## Core Rule

HanBanglabs는 앱 런타임 기능이 아니라 작업 흐름이다. Claude Code에서 작업해도 구현 코드는 기존 한방SaaS 구조 안에 둔다.

## Default Flow

1. 기획은 `socrates` 또는 `doubt`로 좁힌다.
2. 화면은 `screen-spec`으로 명세화한다.
3. 구현 작업은 `tasks-generator`로 쪼갠다.
4. 구현은 `contracts.ts -> D1 migration -> worker biz module -> admin/landing UI -> tests` 순서로 진행한다.
5. 완료 전에는 테스트, 타입 체크, 빌드를 실행한다.

## Boundaries

- `apps/landing`: 공개 화면
- `apps/admin`: 운영 화면
- `worker`: API, auth, Cloudflare bindings
- `packages/com`: 공유 타입 계약
- `worker/migrations`: D1 schema 변경

## Claude Profile Notes

`.claude/` 파일은 `create-hanbang-saas --include-claude`를 선택한 경우에만 생성 프로젝트에 포함한다. Codex-only scaffold에서는 이 프로필을 사용하지 않는다.
