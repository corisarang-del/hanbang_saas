# AI 뉴스 정보 게시판 사이트 만들기 예시

이 문서는 한방SaaS와 HanBanglabs를 써서 “AI 뉴스, 정보, 소식, 게시판 기능이 있는 사이트”를 만드는 흐름 예시다.

## 전체 흐름도

```mermaid
flowchart TD
  A["아이디어 입력"] --> B["socrates로 기획 정리"]
  B --> C["screen-spec로 화면 명세"]
  C --> D["tasks-generator로 작업 분해"]
  D --> E["contracts.ts"]
  E --> F["D1 migration"]
  F --> G["worker biz module"]
  G --> H["admin/landing UI"]
  H --> I["tests/check/build"]
```

핵심 구현 순서는 항상 `contracts.ts -> D1 migration -> worker biz module -> admin/landing UI -> tests`다.

## 1. 프로젝트 생성

Codex만 쓸 때:

```bash
create-hanbang-saas --scaffold-only
```

Claude Code 파일도 같이 필요할 때:

```bash
create-hanbang-saas --scaffold-only --include-claude
```

Cloudflare까지 자동 세팅할 준비가 됐다면 `--scaffold-only` 없이 실행한다.

```bash
create-hanbang-saas
```

입력 예시:

| 질문 | 입력 |
|------|------|
| 프로젝트 이름 | AI News Board |
| 프로젝트 슬러그 | ai-news-board |
| 패키지 스코프 | ai-news-board |
| 앱 도메인 | ainews.example.com |
| 어드민 도메인 | admin.ainews.example.com |
| 관리자 이메일 | founder@ainews.example.com |

## 2. 첫 실행

```bash
cd ai-news-board
pnpm install
cp worker/.dev.vars.example worker/.dev.vars
pnpm --filter @ai-news-board/worker db:migrate:local
pnpm dev
```

확인 주소:

- Landing: `http://localhost:5173`
- Admin: `http://localhost:5174`
- Worker: `http://localhost:8787/api/health`

## 3. Codex에 넣을 첫 프롬프트

아래 프롬프트 그대로 시작해줘.

```text
HanBanglabs의 socrates 흐름으로 AI 뉴스, 정보, 소식, 게시판 기능이 있는 사이트를 기획해줘.

조건:
- 한방SaaS 구조는 바꾸지 마.
- landing/admin/worker/D1/packages/com 구조를 유지해.
- 공개 화면에는 AI 뉴스 목록, 카테고리, 검색, 인기 글, 뉴스 상세를 둬.
- Admin에는 뉴스 작성, 상태 관리, 카테고리 관리, 출처 URL 관리, 태그 관리를 둬.
- 사용자는 처음에는 로그인 없이 읽기만 가능하게 해.
- 구현은 아직 하지 말고 docs/planning 문서로 먼저 정리해.
```

## 4. 화면 명세 프롬프트

```text
screen-spec 스킬로 방금 기획한 AI 뉴스 게시판의 화면 명세를 만들어줘.

필수 화면:
- 공개 홈
- 뉴스 목록
- 뉴스 상세
- 카테고리별 목록
- 검색 결과
- Admin 뉴스 목록
- Admin 뉴스 작성/수정
- Admin 카테고리 관리

각 화면마다 필요한 데이터, API, 권한, 빈 상태, 에러 상태를 정리해줘.
```

## 5. 태스크 분해 프롬프트

```text
tasks-generator 스킬로 구현 태스크를 쪼개줘.

반드시 아래 순서로 나눠줘:
1. packages/com/src/contracts.ts
2. worker/migrations
3. worker/src/biz/nws
4. apps/admin/src/biz/nws
5. apps/landing/src/biz/news
6. worker/test

각 태스크는 테스트 방법과 완료 조건을 포함해줘.
```

## 6. 구현 프롬프트

```text
위 태스크 중 Phase 1만 TDD로 구현해줘.

범위:
- 뉴스 도메인 공유 타입
- D1 migration
- worker의 news CRUD API
- app.request 기반 테스트

아직 UI는 만들지 마.
```

## 7. 추천 데이터 모델

처음에는 작게 시작한다.

| 테이블 | 용도 |
|--------|------|
| `news_posts` | 뉴스/소식 본문 |
| `news_categories` | 카테고리 |
| `news_tags` | 태그 |
| `news_post_tags` | 글-태그 연결 |

처음부터 댓글, 회원, 결제, 추천 알고리즘을 넣지 않는다. 공개 읽기와 Admin 작성/수정/발행부터 만든다.

## 8. 검증 명령

```bash
pnpm --filter @ai-news-board/worker test
pnpm check
pnpm build
```

Cloudflare 연결 후:

```bash
npx wrangler login
pnpm --filter @ai-news-board/worker db:migrate:remote:staging
pnpm deploy:staging
```

## 9. 운영 확장 순서

1. 뉴스 CRUD
2. 카테고리/태그
3. 공개 검색
4. Admin 발행 상태
5. RSS나 외부 소스 수집
6. AI 요약
7. 이메일 뉴스레터
8. 사용자 북마크

AI 기능은 글 저장과 검색이 안정된 뒤 붙이는 편이 낫다.
