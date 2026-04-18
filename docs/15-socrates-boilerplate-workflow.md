# Socrates + 한방보일러플레이트 워크플로우

이 문서는 현재 저장소 전용 운영 가이드다.  
즉 여기 적힌 경로, 모듈 코드, 예시는 지금 한방 보일러플레이트 본체 구조를 기준으로 한다.

다른 폴더나 다른 프로젝트에 그대로 복붙해서 쓰는 문서는 아니다.  
새 프로젝트나 파생 프로젝트에 공통 적용하는 기준은 `16-hanbang-portable-workflow.md`를 본다.

## 이 문서가 다루는 범위

- 현재 저장소에서 `socrates` 결과를 실제 코드 구조에 꽂는 방법
- `apps/landing`, `apps/admin`, `worker`, `packages/com`으로 기능을 배치하는 기준
- 현재 보일러플레이트에 이미 들어있는 보안/공용 계약/모듈 패턴 재사용 기준

## 현재 repo 기준 추천 순서

1. 필요하면 `/spike`로 불확실한 전제를 먼저 줄인다.
2. `/socrates`로 기능, 사용자 흐름, 화면을 고정한다.
3. `/screen-spec`로 공개 화면과 관리자 화면을 분리한다.
4. `/tasks-generator`로 구현 태스크를 만든다.
5. 필요하면 `/design-linker`로 디자인 레퍼런스를 태스크에 연결한다.
6. 구현은 `auto-orchestrate` 또는 수동 TDD로 진행한다.
7. 마무리는 `code-review`, `verification-before-completion`, 보안 점검으로 닫는다.

즉 현재 repo에서는 기획 문서만 만들고 끝내는 게 아니라, planning 문서에서 실제 `landing/admin/worker` 코드로 떨어지는 흐름을 의식해야 한다.

현재 repo에서는 기본 planning 경로를 `socrates`로 본다.  
다만 아래 경로는 상황에 따라 보조적으로 쓸 수 있다.

- 아이디어가 너무 흐리면 `neurion -> socrates`
- 요구사항을 줄이고 전제를 의심해야 하면 `doubt`
- 랜딩이나 UI만 빨리 보고 싶으면 `harness`

이 대안 경로의 운영 개념과 portable 기준은 `16-hanbang-portable-workflow.md`와 `13-complete-usage-guide.md`를 본다.

## 현재 repo에서 각 단계가 만드는 것

### 1. `/socrates`

목표:

- 핵심 기능 3개 압축
- 사용자 흐름 정리
- 화면 목록 도출
- 공개 화면과 관리자 화면 분리
- 저장해야 하는 데이터와 권한 범위 초안 고정

이 단계 산출물은 `docs/planning/`에 둔다.

권장 파일:

- `docs/planning/00-project-brief.md`
- `docs/planning/01-prd.md`
- `docs/planning/02-user-flow.md`
- `docs/planning/03-features.md`
- `docs/planning/04-data-model.md`
- `docs/planning/05-api-draft.md`
- `docs/planning/06-screens.md`
- `docs/planning/07-coding-convention.md`

### 2. `/screen-spec`

목표:

- 각 화면 목적과 사용자 행동 정의
- 각 화면이 읽는 데이터와 수정하는 데이터 정의
- 공개 화면과 관리자 화면 경계 확정
- 각 화면이 어느 앱에 들어갈지 결정

현재 repo 기준 화면 분류:

- 공개 웹사이트면 `apps/landing`
- 로그인 후 운영 화면이면 `apps/admin`
- 권한 체크, 데이터 저장/조회, 외부 연동은 `worker`

### 3. `/tasks-generator`

목표:

- 화면별 구현 태스크를 쪼갠다
- 새 도메인 모듈이 필요한지 정한다
- 기존 `biz/*` 패턴을 재사용할지 결정한다
- 프론트, API, 공용 계약, 마이그레이션 작업을 연결한다

이 단계부터는 planning 문서를 현재 보일러플레이트 구조에 직접 매핑해야 한다.

## 현재 repo 구조에 매핑하는 법

### 공개 웹 화면

다음 같은 것은 `apps/landing`으로 간다.

- 랜딩 페이지
- 소개 페이지
- 가격 페이지
- 가이드/CMS 공개 페이지
- 공개 제출 폼

주로 건드리는 곳:

- `apps/landing/src/App.tsx`
- `apps/landing/src/biz/mkt/components/*`
- `apps/landing/src/biz/mkt/hooks/*`
- 공개 API가 필요하면 `worker/src/biz/pub/routes.ts`

### 관리자 화면

다음 같은 것은 `apps/admin`으로 간다.

- 운영 대시보드
- 유저/리드/콘텐츠 관리
- 발송/로그/통계
- 내부 생성형 도구

주로 건드리는 곳:

- `apps/admin/src/App.tsx`
- `apps/admin/src/biz/{모듈코드}/components/*`
- `apps/admin/src/biz/{모듈코드}/hooks/*`
- 서버는 `worker/src/biz/{모듈코드}/*`

### 서버/API/데이터

다음 같은 것은 `worker`로 간다.

- CRUD API
- 인증/인가
- DB 읽기/쓰기
- 업로드/메일/AI/검색
- rate limit, quota, 로그, 보안 헤더

구조:

- `worker/src/biz/{3글자}/routes.ts`
- `worker/src/biz/{3글자}/repository.ts`
- 필요하면 `worker/src/biz/{3글자}/service.ts`
- 공유 타입은 `packages/com/src/contracts.ts`
- 테이블 변경은 `worker/migrations/*.sql`

### 공용 계약

화면과 서버가 같이 보는 계약은 `packages/com/src/contracts.ts`를 기준으로 잡는다.

- 프론트가 기대하는 응답 shape
- 관리자/공개 폼 payload
- 리스트/상세 DTO
- 검증에 필요한 enum/타입

즉 화면을 먼저 만들더라도 계약은 여기서 닫아야 프론트와 워커가 따로 흔들리지 않는다.

## 현재 repo에서 모듈화하는 기준

Socrates 결과가 기능 단위로 나오면, 아래 기준으로 모듈화하면 된다.

- 공개 제출 폼: `pub` 재사용 또는 신규 `inq`, `req`, `sub`
- 관리자 목록/상세/상태관리: `led` 패턴 재사용
- CMS: `pag` 패턴 재사용
- 설정 화면: `set` 패턴 재사용
- 미디어: `med` 패턴 재사용
- AI 보조기능: `aid` 패턴 재사용
- 검색/필터: `srh` 패턴 재사용
- 새 도메인이면 `biz/{3글자}` 신규 생성

현재 repo 문맥에서는 이 규칙이 가장 실용적이다. 다만 이 3글자 코드와 기존 모듈 존재 여부는 현재 저장소 특화 요소다.

## 현재 repo에서 추가로 붙여야 하는 품질 체인

Claude 원본 문서에는 웹앱 제작 흐름이 기획에서 끝나지 않고 품질과 감사까지 이어진다.  
현재 repo에서도 그 흐름을 그대로 반영한다.

- 구현 전: planning 문서 고정
- 구현 중: TDD로 기능별 RED -> GREEN
- 구현 후: `code-review`
- 완료 주장 전: `verification-before-completion`
- 보안 점검: `docs/03-security-hardening-2026-04.md` 기준 확인
- 필요 시 출시 전 감사: `audit`

이 저장소에서 이미 보강된 보안 기본값은 아래를 포함한다.

- 공개 API와 관리자 API 분리
- minute rate limit + daily quota
- GitHub OAuth allowlist 기본값
- 내부 오류 원문 노출 억제

## 이 저장소에서 바로 시작하는 법

1. 아이디어를 `docs/planning/00-project-brief.md`에 적는다.
2. `socrates`로 핵심 기능, 사용자, 화면, 데이터 요구를 고정한다.
3. `screen-spec`로 `landing/admin/worker` 경계를 확정한다.
4. `tasks-generator`로 구현 태스크를 만든다.
5. 결과대로 `apps/landing`, `apps/admin`, `worker`, `packages/com`에 구현한다.
6. 구현 뒤 `code-review`, `verification-before-completion`, 보안 점검을 수행한다.

## 구현 전에 꼭 확인할 것

- 공개 기능인지 관리자 기능인지 먼저 분리
- 데이터 저장이 필요한지 확인
- 관리자 권한이 필요한 기능인지 확인
- 기존 `led`, `pag`, `set`, `med`, `aid` 패턴을 재사용할 수 있는지 확인
- 새 도메인이면 `biz/{3글자}` 모듈로 끊을지 먼저 결정
- API 계약을 `packages/com/src/contracts.ts`에 먼저 반영할지 결정

## 권장 운영 규칙

- Socrates 문서 없이 바로 구현하지 않기
- 화면 목록 없이 API부터 만들지 않기
- 공개 화면과 관리자 화면을 섞지 않기
- `packages/com/src/contracts.ts`를 화면/서버 계약의 단일 기준으로 쓰기
- 새 도메인 기능은 기존 모듈에 억지로 우겨넣지 말고 새 `biz/{3글자}`로 분리하기
- 현재 repo 전용 판단과 portable 판단을 섞지 않기

## 다른 프로젝트에 적용할 때

새 한방SaaS나 다른 폴더에서 이 흐름을 쓰려면 `16-hanbang-portable-workflow.md`를 본다.

실제로 따라치는 순서와 명령어 중심 가이드는 `README.md`와 `13-complete-usage-guide.md`를 본다.  
서비스별 세부 플레이북은 범용 보일러플레이트에 맞춰 별도 planning 문서로 작성한다.
