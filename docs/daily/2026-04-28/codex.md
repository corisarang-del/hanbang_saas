# Codex 작업 기록

## web_search deprecated 설정 경고 수정

- `.codex/config.toml`의 `[features].web_search = true`를 제거했다.
- 최상위 `web_search = "live"`로 대체했다.
- `docs/개발일지`, `docs/프롬프트`에 작업 기록을 남겼다.

## 이미지 기반 새 웹앱 제작 가이드 문서 추가

- `docs/21-image-to-webapp-guide.md`를 추가했다.
- `이미지갤러리 SaaS` 예시로 GitHub clone, CLI 빌드, scaffold-only 생성, 로컬 실행, 이미지 기반 기획, TDD 구현, Cloudflare 배포 흐름을 정리했다.
- `hanbang-image` 신규 이미지 생성과 기존 reference image 사용 흐름을 함께 설명했다.
- `docs/개발일지`, `docs/프롬프트`에 작업 기록을 남겼다.

## HanBanglabs 이미지 스킬 포함과 이미지 기준 기획 흐름 보강

- `hanbanglabs/skills/hangbang-image`를 vendored core skill로 추가했다.
- `hanbanglabs/manifest.json` coreSkills에 `hangbang-image`를 포함했다.
- 사용자가 샘플이미지나 스크린샷을 갖고 있으면 그 이미지를 우선 기준으로 삼고, `socrates`/`doubt` 질문도 이미지에 맞춰 진행하도록 문서를 고쳤다.
- `docs/21-image-to-webapp-guide.md`, `hanbanglabs/README.md`, `docs/14-codex-hanbanglabs-guide.md`, `docs/16-hanbang-portable-workflow.md`를 갱신했다.
- 오래된 이동 안내 중복 문서 `docs/14-socrates-boilerplate-workflow.md`, `docs/15-hanbang-portable-workflow.md`를 제거했다.
- 참조가 살아있는 `docs/18-create-hanbang-saas-publish-guide.md`, `docs/19-ai-news-board-example-guide.md`는 복구했다.
