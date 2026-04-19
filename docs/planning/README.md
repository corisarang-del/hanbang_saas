# planning

이 폴더는 `socrates` -> `doubt` -> `screen-spec` -> `tasks-generator` 흐름의 산출물을 두는 곳이다.

현재 한방 보일러플레이트에서는 이 폴더가 구현 전 기준 문서 역할을 한다.  
즉 기능, 화면, 데이터, API 초안이 여기에서 먼저 고정되고 그 다음에 `apps/landing`, `apps/admin`, `worker`, `packages/com`으로 내려간다.

새 제품, 새 앱, 새 도메인 기능은 이 폴더의 기획 산출물 없이 구현하지 않는다. 특히 `complete_guide.md처럼`, `socrates`, `소크라테스`, `한방랩스 흐름` 요청이 있으면 질문, 기획 문서 생성, `doubt` 검증을 먼저 끝낸 뒤 TDD 구현으로 넘어간다.

권장 순서:

1. `00-project-brief.md`
2. `01-prd.md`
3. `02-user-flow.md`
4. `03-features.md`
5. `04-data-model.md`
6. `05-api-draft.md`
7. `06-screens.md`
8. `07-coding-convention.md`

한방보일러플레이트에서 이 문서들은 아래처럼 이어진다.

- 공개 화면 스펙 -> `apps/landing`
- 관리자 화면 스펙 -> `apps/admin`
- API/DB 스펙 -> `worker`
- 공통 타입 -> `packages/com/src/contracts.ts`

기획만 있고 화면 분리가 없으면 구현 단계에서 꼬이기 쉽다. 그래서 이 폴더는 반드시 유지하는 게 좋다.

실전 순서는 아래처럼 잡는다.

1. `00-project-brief.md`로 아이디어와 제외 범위를 적는다.
2. `socrates`로 핵심 기능, 사용자 흐름, 데이터 요구를 고정한다.
3. `doubt`로 기획 전제, 개인정보, 보안, 비즈니스 리스크를 검증한다.
4. `screen-spec`로 공개 화면과 관리자 화면을 분리한다.
5. `tasks-generator`로 구현 태스크를 만든다.
6. 구현 후에는 코드 리뷰, 검증, 보안 점검으로 닫는다.

clone 또는 scaffold 직후에는 `pnpm plan:start`를 실행하면 Codex에 붙여넣을 Socrates 시작 프롬프트가 출력된다. 자세한 순서는 `NEXT_STEPS.md`를 본다.

현재 repo 전용 매핑 기준은 `../15-socrates-boilerplate-workflow.md`를 본다.
새 프로젝트나 파생 프로젝트까지 포함한 portable 기준은 `../16-hanbang-portable-workflow.md`를 본다.
