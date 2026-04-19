# npm publish 전 점검과 AI 뉴스 게시판 가이드 추가

- `cli/README.md`를 추가해서 npm publish 화면에 노출될 최소 사용법을 작성했다.
- `cli/package.json` 설명을 한방SaaS Cloudflare 보일러플레이트 기준으로 명확하게 바꿨다.
- `npm view create-hanbang-saas version` 조회 결과 현재 registry에서는 404가 나와 같은 이름의 공개 패키지가 보이지 않는 것을 확인했다.
- `docs/18-create-hanbang-saas-publish-guide.md`를 추가해 publish 전 점검 순서를 정리했다.
  - 패키지명, 버전, description 확인
  - npm 이름 조회
  - test/check/build
  - npm pack/dry-run
  - 다른 컴퓨터 준비
  - `npm publish --access public`
- `docs/19-ai-news-board-example-guide.md`를 추가했다.
  - AI 뉴스/정보/소식/게시판 사이트 예시
  - 명령어 순서
  - Mermaid 흐름도
  - Codex에 넣을 프롬프트 예시
  - `contracts.ts -> D1 migration -> worker biz module -> admin/landing UI -> tests` 구현 순서
- `.claude/commands/{socrates,screen-spec,tasks-generator}.md`를 추가해 `hanbanglabs/profiles/claude/commands`와 동기화했다.
- `npm pack --dry-run`과 `npm pack`에서 `cli/README.md`, 새 docs, `.claude/commands`, Claude profile이 tarball에 포함되는 것을 확인했다.

검증:

- `pnpm --filter @hanbang-saas/worker test test/cli-replacement.test.ts`
- `npm view create-hanbang-saas version`
- `node build.js`
- `pnpm test`
- `pnpm check`
- `pnpm build`
- `npm pack --dry-run`
- `npm pack`
