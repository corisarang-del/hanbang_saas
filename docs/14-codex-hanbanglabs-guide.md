# Codex + HanBanglabs 스킬로 한방SaaS 사용하기

이 문서는 한방SaaS를 처음 만지는 창업자, 메이커, 1인 개발자가 **Codex와 HanBanglabs core 스킬**을 함께 사용해 자기 SaaS를 만드는 방법을 설명합니다. 코드를 잘 몰라도 전체 그림을 먼저 잡고, 필요한 순간에 Codex에게 어떤 스킬을 쓰라고 말하면 되는지에 초점을 맞췄습니다.

> HanBanglabs core 스킬은 한방SaaS 프로젝트 안의 `hanbanglabs/skills`에 함께 제공됩니다. 필요하면 `node hanbanglabs/install-codex-skills.cjs`로 Codex 전역 스킬 위치에 설치해서 사용할 수 있습니다.

## 0. 현재 적용 방식 확인

가장 중요한 원칙은 **한방SaaS 구조를 바꾸지 않고 HanBanglabs 스킬만 Codex 작업 방식으로 얹는 것**입니다.

HanBanglabs 스킬은 한방SaaS 앱 안에 들어가는 기능이 아닙니다. `apps/landing`, `apps/admin`, `worker`, `packages/com`, `worker/migrations`에 스킬 파일을 복사하지 않습니다. 스킬은 Codex가 더 잘 기획하고, 질문하고, 작업을 쪼개고, 검증하게 만드는 프로젝트 동봉 작업 지침입니다.

현재 의도한 적용 방식은 다음과 같습니다.

| 항목 | 유지/적용 방식 |
|------|----------------|
| 한방SaaS 코드 구조 | 그대로 유지 |
| HanBanglabs 스킬 위치 | 프로젝트 `hanbanglabs/skills` + 선택적 `~/.codex/skills` |
| 한방SaaS repo 안의 변경 | 문서와 실제 서비스 기능 구현만 |
| 스킬 사용법 | Codex에게 "socrates 스킬로..."처럼 자연어로 요청 |
| 기능 구현 방식 | 기존 한방SaaS 모듈 규칙을 따른다 |

즉, 바뀌는 것은 코드 구조가 아니라 **Codex에게 일을 시키는 방식**입니다. HanBanglabs 스킬은 설계자, 질문자, 리뷰어, 작업 분해자 역할을 하고, 실제 구현은 한방SaaS의 기존 구조 안에서 이루어집니다.

## 0.1 절대 변경하지 않는 기준선

HanBanglabs 스킬이 아무리 강력한 자동화 흐름을 제안해도 아래 기준선은 유지합니다.

- `apps/landing`은 공개 랜딩 앱으로 둡니다.
- `apps/admin`은 운영 콘솔 앱으로 둡니다.
- `worker`는 Hono + Cloudflare Workers API와 정적 자산 서빙 진입점으로 둡니다.
- `packages/com`은 프런트와 Worker가 공유하는 타입 계약 위치로 둡니다.
- `worker/migrations`는 D1 스키마 변경 기록 위치로 둡니다.
- 새 기능은 `contracts.ts → migration → worker biz module → admin UI → tests` 순서로 추가합니다.
- HanBanglabs의 `/socrates`, `/screen-spec`, `/tasks-generator` 같은 slash command 표현은 Codex에서 자연어 요청으로 번역해서 씁니다.
- 자동화 스킬이 Next.js, Supabase, 별도 백엔드, 별도 DB로 갈아타자고 제안해도 한방SaaS 기본 스택을 유지합니다.

Codex에게 요청할 때는 아래 문장을 반복해서 넣으면 좋습니다.

```text
한방SaaS 구조를 바꾸지 말고, 기존 landing/admin/worker/D1 구조 안에서 작업해줘.
HanBanglabs 스킬은 기획과 작업 분해에만 사용하고, 실제 구현은 한방SaaS 모듈 규칙을 따라줘.
```

## 0.2 설치 상태와 확인 방법

HanBanglabs 스킬은 프로젝트에 동봉되어 있고, 원하면 전역 Codex 스킬 위치에 설치할 수 있습니다.

```bash
find hanbanglabs/skills -mindepth 2 -maxdepth 2 -name SKILL.md
```

전역에 설치하려면 다음 명령을 실행합니다.

```bash
node hanbanglabs/install-codex-skills.cjs
```

확인해야 할 핵심 스킬은 다음입니다.

| 영역 | 스킬 |
|------|------|
| 기획 | `socrates`, `doubt`, `council` |
| 명세/작업 분해 | `screen-spec`, `tasks-generator` |
| 구현 보조 | `typescript-pro`, `react-19`, `database-optimizer`, `rag` |
| 이미지 생성/참조 | `hangbang-image` |
| 자동화/프로토타입 | `forge`, `harness`, `auto-orchestrate` |
| 검증 | `code-review`, `audit`, `verification-before-completion` |

새로 설치한 전역 스킬은 현재 실행 중인 Codex 세션에 바로 보이지 않을 수 있습니다. 이 경우 새 Codex 세션을 열어야 합니다.

현재 HanBanglabs core는 **Codex용 한방 프로필**입니다. 스킬의 직접 실행 지침은 `.codex`와 현재 Codex 세션 도구 기준으로 해석합니다. references 안에 남아 있는 Claude 계열 표현은 원문 이력과 향후 별도 Claude용 HanBanglabs 프로필을 위한 맥락으로만 남깁니다.

## 1. 한방SaaS를 무엇으로 보면 되나요?

한방SaaS는 "내 SaaS를 시작하기 위한 완성형 뼈대"입니다. 빈 프로젝트가 아니라, 이미 다음 네 덩어리가 들어 있습니다.

| 구성 | 역할 | 처음 볼 곳 |
|------|------|------------|
| Landing | 고객이 보는 공개 사이트와 리드 수집 폼 | `apps/landing` |
| Admin | 운영자가 쓰는 대시보드, 리드, 미디어, CMS, 이메일 관리 | `apps/admin` |
| Worker | API, 인증, 보안, 정적 파일 서빙, Cloudflare 연결 | `worker` |
| D1 | settings, leads, media, pages, users, logs 저장 | `worker/migrations` |

쉽게 말하면 Landing은 가게 앞 쇼윈도, Admin은 사무실, Worker는 직원과 계산대, D1은 장부입니다. Codex에게 일을 맡길 때도 이 네 덩어리를 기준으로 말하면 정확도가 올라갑니다.

## 2. 처음 실행하기

먼저 로컬에서 기본 동작을 확인합니다.

```bash
pnpm install
cp worker/.dev.vars.example worker/.dev.vars
pnpm --filter @hanbang-saas/worker db:migrate:local
pnpm dev
```

확인할 주소는 다음과 같습니다.

| 주소 | 확인할 것 |
|------|-----------|
| `http://localhost:5173` | 공개 랜딩 페이지가 뜨는지 |
| `http://localhost:5174` | 어드민 로그인 화면이 뜨는지 |
| `http://localhost:8787/api/health` | `{ ok: true }` 응답이 오는지 |

Workers AI, Vectorize, Durable Object Agent처럼 Cloudflare 원격 리소스가 필요한 기능까지 확인하려면 다음 명령을 씁니다.

```bash
pnpm dev:remote
```

초기 실행이 안 되면 먼저 `worker/.dev.vars`, `worker/wrangler.jsonc`, 로컬 D1 마이그레이션 상태를 확인합니다.

## 3. 내 서비스로 바꾸는 순서

처음부터 모든 기능을 바꾸려고 하지 말고 아래 순서로 좁게 진행하는 것이 좋습니다.

1. **브랜드와 문구 바꾸기**
   - Admin의 Settings 탭에서 brand, hero title, subtitle, CTA를 수정합니다.
   - 코드로 바꿀 때는 `site_settings` seed와 `apps/landing` 문구를 함께 확인합니다.

2. **도메인과 Cloudflare 리소스 연결**
   - `worker/wrangler.jsonc`의 `APP_DOMAIN`, `ADMIN_DOMAIN`, `SAAS_DOMAIN`을 실제 도메인으로 바꿉니다.
   - D1 database id, KV namespace id, Images delivery hash를 실제 값으로 채웁니다.

3. **환경변수와 시크릿 설정**
   - 로컬은 `worker/.dev.vars`를 사용합니다.
   - 배포 환경은 `wrangler secret put`으로 `ADMIN_LOGIN_PASSWORD`, `ADMIN_JWT_SECRET`, `AI_PROVIDER_API_KEY`, `CLOUDFLARE_IMAGES_API_TOKEN`, `RESEND_API_KEY` 등을 넣습니다.

4. **데이터베이스 초기화**
   - 로컬은 `pnpm --filter @hanbang-saas/worker db:migrate:local`
   - 운영은 `pnpm --filter @hanbang-saas/worker db:migrate:remote`
   - 스테이징은 `pnpm --filter @hanbang-saas/worker db:migrate:remote:staging`

5. **필요한 기능만 활성화**
   - Images, AI Gateway, Workers AI, Vectorize, Resend, R2는 서비스에 필요한 것부터 붙입니다.
   - R2와 Vectorize는 기본 설정에서 주석 처리된 부분이 있으므로 바인딩을 켠 뒤 API를 확인합니다.

6. **GitHub Actions 배포 연결**
   - `develop`은 staging, `main`은 production 배포 흐름으로 보는 구조입니다.
   - 배포 전에는 `pnpm check`, `pnpm test`, `pnpm build`를 순서대로 확인합니다.

## 4. 어드민 콘솔 사용법

Admin 앱은 운영자가 매일 보는 업무 화면입니다. "내 서비스가 돌아가고 있는지"를 확인하고, 고객과 콘텐츠를 관리하는 곳이라고 보면 됩니다.

| 탭 | 실제로 하는 일 |
|----|----------------|
| Dashboard | 리드 수, 미디어 수, 최근 리드, AI 설정 상태 확인 |
| System | 사용자, 리드, 페이지, 이메일, API 요청 통계 확인 |
| Users | 관리자 계정 생성, 역할 변경, 활성/비활성 전환 |
| Leads | 고객 문의 확인, 상태 변경, 태그와 노트 기록 |
| Media | Cloudflare Images 업로드 URL 발급, 이미지 메타데이터 관리 |
| Pages | 마크다운 CMS 페이지 작성, 발행, 비공개, 삭제 |
| Email | 이메일 템플릿 작성, 리드에게 발송, 로그 확인 |
| Settings | 랜딩 페이지의 브랜드와 hero 문구 수정 |
| Search | 리드와 미디어를 키워드로 찾기 |
| Access Logs / API Logs | 운영 중 접근과 API 요청 흐름 확인 |
| Extensions | KV, R2, Workers AI, Vectorize, WebSocket, Agent 예제 확인 |

초기 운영에서는 Settings, Leads, Pages, Email만 먼저 익혀도 충분합니다. Extensions는 Cloudflare 기능을 붙일 때 참고하는 실험실에 가깝습니다.

## 5. 새 기능 추가 공식

한방SaaS에서 새 기능을 추가할 때는 항상 아래 순서를 기본 공식으로 잡습니다.

```text
공유 타입 → DB 마이그레이션 → Worker 비즈니스 모듈 → Admin UI → 테스트
```

구체적으로는 다음과 같습니다.

1. `packages/com/src/contracts.ts`에 프런트와 백엔드가 같이 쓸 타입을 추가합니다.
2. `worker/migrations/`에 D1 테이블 또는 컬럼 변경 SQL을 추가합니다.
3. `worker/src/biz/{3글자}/routes.ts`와 필요하면 `repository.ts`, `service.ts`를 만듭니다.
4. `worker/src/index.ts`에 새 API route와 필요한 role middleware를 등록합니다.
5. `apps/admin/src/biz/{3글자}/`에 hook과 component를 추가합니다.
6. `worker/test/app.test.ts`에 `app.request()` 기반 테스트를 추가합니다.

예를 들어 "결제 관리"를 넣는다면 `pay` 모듈을 만들고, contracts에는 `PaymentRecord`, migration에는 `payments` 테이블, Worker에는 `/api/admin/payments`, Admin에는 PaymentPanel을 추가하는 식입니다.

## 6. Codex에서 HanBanglabs 스킬을 부르는 법

HanBanglabs core 스킬은 `/socrates`, `/screen-spec`, `/auto-orchestrate`처럼 slash command에서 유래한 이름을 유지합니다. Codex에서는 같은 의도를 자연어로 말하면 됩니다.

| 원문 계열 표현 | Codex식 해석 |
|---------------|--------------|
| `/socrates` | "socrates 스킬을 사용해서 이 SaaS 아이디어를 기획해줘" |
| `/doubt` | "doubt 스킬로 이 아이디어의 전제를 검증해줘" |
| `/screen-spec` | "screen-spec 스킬로 관리자 화면 명세를 만들어줘" |
| `/tasks-generator` | "tasks-generator 스킬로 구현 태스크를 쪼개줘" |
| `/code-review` | "code-review 스킬로 이번 변경을 리뷰해줘" |

전역 스킬은 `~/.codex/skills`에 설치되어 있어야 하며, 새 Codex 세션을 열어야 목록에 반영될 수 있습니다. 현재 Codex용 프로필에서는 `.codex`와 Codex 도구를 우선합니다. Claude용 프로필은 나중에 별도 번들로 분리할 수 있도록 references 원문 맥락을 한 번에 삭제하지 않습니다.

## 7. 한방SaaS에 추천하는 핵심 스킬 조합

전체 스킬을 전부 외울 필요는 없습니다. 한방SaaS에서는 아래 조합만 먼저 쓰면 충분합니다.

### 기획

- `socrates`: 아이디어가 흐릿할 때 1:1 질문으로 서비스 방향, 고객, 기능을 정리합니다.
- `doubt`: "이 서비스가 정말 필요한가?", "전제가 틀렸다면?"을 검증합니다.
- `council`: CTO, UX, Security 관점처럼 여러 시선으로 기획을 리뷰합니다.

### 화면과 작업 분해

- `screen-spec`: landing/admin 화면을 실제 구현 가능한 화면 명세로 바꿉니다.
- `tasks-generator`: 명세를 파일 단위, 모듈 단위 구현 태스크로 쪼갭니다.

### 구현

- `typescript-pro`: Worker, 공유 타입, Vite 앱의 TypeScript 변경을 안정적으로 다룹니다.
- `react-19`: landing/admin 컴포넌트, hooks, 상태 관리 개선에 씁니다.
- `database-optimizer`: D1 schema, query, index, migration을 점검합니다.
- `rag`: Workers AI, Vectorize, 문서 검색 기능을 확장할 때 씁니다.

### 자동화와 프로토타입

- `forge`: 아이디어에서 기획, 명세, 빌드, 자가개선까지 길게 이어지는 큰 흐름을 잡습니다.
- `harness`: 빠르게 MVP를 만들어 보고 평가 루프를 돌릴 때 씁니다.
- `auto-orchestrate`: 이미 태스크가 잘 쪼개져 있을 때 구현 순서를 자동화하는 용도입니다.

### 품질

- `code-review`: 기능 구현 후 버그, 회귀, 테스트 누락을 찾습니다.
- `trinity`: 코드 품질을 더 넓은 관점에서 평가합니다.
- `audit`: 보안, 라이선스, 개인정보/GDPR 관점 점검에 씁니다.
- `systematic-debugging`: 원인을 모르는 버그를 단계적으로 좁힙니다.
- `verification-before-completion`: 완료 선언 전에 실행/검증 증거를 확인합니다.

### 리서치와 개선

- `deep-research`: 경쟁 서비스, Cloudflare 기능, 가격 정책, 기술 선택을 조사합니다.
- `autoresearch`: 개선 가설을 세우고 작은 실험을 반복할 때 씁니다.
- `autoresearch-frontend`: landing/admin UI를 브라우저 검증과 함께 개선할 때 씁니다.

## 8. 추천 워크플로우

### 스킬을 쓰는 정확한 순서

실제 웹앱을 만들 때는 아래 순서가 가장 안정적입니다.

사용자가 만들고 싶은 샘플이미지나 스크린샷을 이미 갖고 있으면 그 이미지를 우선 기준으로 봅니다. 이 경우 `socrates`와 `doubt`는 일반 질문을 던지는 대신, 이미지에서 보이는 사용자, 화면 목적, 핵심 행동, 데이터 객체, 운영 리스크를 한방SaaS 구조로 번역하는 질문을 해야 합니다. 샘플이미지가 없을 때만 서비스 기획을 먼저 잡고 `hangbang-image`로 새 이미지를 생성합니다.

1. **`socrates`로 서비스 본질 잡기**
   - 무엇을 만들지보다 먼저 누구의 어떤 문제를 풀지 정리합니다.
   - 샘플이미지가 있으면 이미지 속 화면 구조와 사용자 행동을 기준으로 질문합니다.
   - 결과물은 타깃 사용자, 핵심 문제, MVP 기능 3개, 성공 기준입니다.

2. **`doubt`로 전제 검증하기**
   - "사람들이 정말 이걸 필요로 하는가?", "운영자가 감당할 수 있는가?", "개인정보나 신뢰 문제가 있는가?"를 따집니다.
   - 결과물은 버릴 기능, 미룰 기능, 꼭 검증해야 할 리스크입니다.

3. **`council`로 기획 리뷰하기**
   - CTO, UX, 보안, 운영 관점으로 기획을 다시 봅니다.
   - 결과물은 우선순위 조정과 MVP 범위입니다.

4. **`hangbang-image`로 이미지 생성 또는 참조 이미지 정리하기**
   - 샘플이미지가 있으면 그대로 복제하지 않고 레이아웃, 톤, 컴포넌트 의도를 추출합니다.
   - 샘플이미지가 없으면 기획 결과를 브리프로 바꿔 새 히어로/제품 이미지를 생성합니다.

5. **`screen-spec`로 화면 명세 만들기**
   - Landing 화면, Admin 화면, 폼, 목록, 상세, 상태 변경 흐름을 화면 단위로 씁니다.
   - 결과물은 구현자가 바로 볼 수 있는 화면 명세입니다.

6. **`tasks-generator`로 작업 쪼개기**
   - 화면 명세를 한방SaaS 공식 구조에 맞게 쪼갭니다.
   - 결과물은 `contracts.ts`, migration, Worker 모듈, Admin UI, 테스트 순서의 작업 목록입니다.

7. **구현 스킬로 실제 코드 변경하기**
   - Worker/API/타입은 `typescript-pro` 관점으로 진행합니다.
   - Admin/Landing UI는 `react-19` 관점으로 진행합니다.
   - D1 schema와 query는 `database-optimizer` 관점으로 점검합니다.

8. **검증 스킬로 완료 전 점검하기**
   - `code-review`로 버그와 테스트 누락을 찾습니다.
   - `audit`로 보안/개인정보/라이선스 리스크를 봅니다.
   - `verification-before-completion`로 실제 실행 증거와 검증 명령을 확인합니다.

### 새 SaaS 만들기

```text
socrates → screen-spec → tasks-generator → Codex 구현 → code-review
```

Codex에게 이렇게 요청합니다.

```text
socrates 스킬을 사용해서 한방SaaS를 기반으로 B2B 예약 관리 SaaS를 만들 기획을 잡아줘.
그 다음 screen-spec과 tasks-generator 흐름으로 landing/admin/worker 작업을 나눠줘.
```

### 빠른 MVP

```text
harness → 검증 → 한방SaaS 모듈로 정착
```

아직 기능이 맞는지 모를 때는 빠른 프로토타입으로 확인한 뒤, 살아남은 기능만 한방SaaS의 `biz/{3글자}` 모듈로 옮깁니다.

### 기존 한방SaaS 개선

```text
research.md 읽기 → tasks-generator → 구현 → code-review
```

이미 `research.md`에 구조 분석이 있으므로 Codex에게 먼저 그 파일을 읽히고, 새 기능을 공식 순서에 맞춰 나누게 합니다.

```text
research.md와 docs/08-module-guide.md를 읽고, 리드에 priority 필드를 추가하는 작업을 tasks-generator 스타일로 쪼갠 뒤 구현해줘.
```

### 보안/배포 전 점검

```text
audit → verification-before-completion → pnpm check/test/build
```

배포 직전에는 Codex에게 아래처럼 요청합니다.

```text
audit 스킬과 verification-before-completion 스킬 관점으로 현재 변경을 점검하고,
문서/테스트/빌드 확인 순서를 제안한 뒤 필요한 검증 명령을 실행해줘.
```

최소 확인 명령은 다음입니다.

```bash
pnpm check
pnpm test
pnpm build
```

### 프런트 개선

```text
react-19 → autoresearch-frontend → 스크린샷/브라우저 검증
```

Landing과 Admin은 React 19 + Vite 앱입니다. UI를 바꿀 때는 `react-19` 스킬로 컴포넌트 구조를 잡고, `autoresearch-frontend` 스타일로 실제 화면 검증까지 이어가면 좋습니다.

## 9. 실전 예시 1: 소개팅 사이트 만들기

소개팅 사이트를 만든다고 해서 처음부터 매칭 알고리즘, 결제, 실시간 채팅, 본인 인증을 전부 만들 필요는 없습니다. 한방SaaS 기준 MVP는 **상담 신청 + 관리자 검수 + 이메일 안내**로 시작하는 것이 안전합니다.

### 목표

- 사용자는 랜딩에서 서비스 소개를 보고 가입/상담 신청을 남깁니다.
- 운영자는 Admin에서 신청자를 검수하고 상태를 관리합니다.
- 운영자는 이메일 템플릿으로 다음 절차를 안내합니다.
- 성공 사례나 이용 안내는 CMS Pages로 발행합니다.

### 한방SaaS 매핑

| 영역 | 적용 방식 |
|------|-----------|
| Landing | 소개팅 서비스 소개, 가입/상담 신청 폼, 성공 사례 CMS |
| Admin | 가입 신청자 목록, 상태 태그, 검수 노트, 이메일 안내 |
| Worker | 신규 `mat` 모듈 또는 기존 `led` 확장 |
| D1 | `profiles`, `match_requests` 같은 테이블은 새 migration으로 추가 |
| Email | 승인/보류/추가 정보 요청 템플릿 |
| Media | 후기 이미지나 브랜드 이미지 관리 |

처음에는 기존 `leads`를 확장해도 됩니다. 다만 프로필 정보가 많아지면 `mat` 모듈을 새로 만드는 편이 깔끔합니다.

### 추천 스킬 흐름

```text
socrates → doubt → council → screen-spec → tasks-generator → typescript-pro/react-19/database-optimizer → code-review
```

### Codex 프롬프트 예시

```text
socrates 스킬을 사용해서 한방SaaS 기반 소개팅 사이트 MVP를 기획해줘.
한방SaaS 구조를 바꾸지 말고 landing/admin/worker/D1 구조 안에서 설계해줘.
처음 MVP는 상담 신청, 관리자 검수, 이메일 안내까지만 포함해줘.
```

```text
doubt 스킬로 소개팅 사이트 MVP의 위험한 전제를 검증해줘.
개인정보, 신뢰, 허위 프로필, 운영자 검수 부담, 매칭 알고리즘 과잉 설계를 중심으로 봐줘.
한방SaaS 구조를 바꾸지 말고 어떤 기능을 미뤄야 하는지 정리해줘.
```

```text
screen-spec 스킬로 소개팅 사이트의 Landing 신청 화면과 Admin 검수 화면을 명세해줘.
기존 apps/landing과 apps/admin 구조를 유지하고, 새 화면이 필요한 경우 어떤 패널/컴포넌트가 필요한지 써줘.
```

```text
tasks-generator 스킬로 소개팅 사이트 MVP 구현 작업을 쪼개줘.
반드시 contracts.ts → D1 migration → worker biz module → admin UI → app.request 테스트 순서로 나눠줘.
한방SaaS 구조를 바꾸지 말고 신규 모듈명은 mat 후보로 제안해줘.
```

### 구현 시 주의점

- 민감 개인정보를 처음부터 많이 받지 않습니다.
- 매칭 알고리즘은 MVP에서 제외하고 운영자 수동 검수로 시작합니다.
- 채팅, 결제, 본인 인증은 별도 Phase로 미룹니다.
- 가입 신청은 `leads`로 먼저 받을 수 있고, 검증 후 `mat` 모듈로 분리합니다.
- 이메일 안내는 기존 Email 탭과 Resend 연동을 활용합니다.

## 10. 실전 예시 2: 유기견 입양 중개 사이트 만들기

유기견 입양 중개 사이트는 한방SaaS와 잘 맞습니다. 공개 랜딩은 입양 가능한 동물을 보여주고, Admin은 보호소/운영자가 동물 프로필과 입양 문의를 관리하면 됩니다.

### 목표

- 방문자는 입양 가능한 강아지 목록과 상세 정보를 봅니다.
- 입양 희망자는 문의 폼을 남깁니다.
- 운영자는 Admin에서 동물 프로필, 입양 상태, 문의자를 관리합니다.
- 입양 절차, FAQ, 주의사항은 CMS Pages로 발행합니다.

### 한방SaaS 매핑

| 영역 | 적용 방식 |
|------|-----------|
| Landing | 입양 가능한 강아지 목록, 상세, 입양 절차, 문의 |
| Admin | 동물 프로필 등록, 입양 상태 관리, 문의자 관리, CMS 공지 |
| Worker | 신규 `pet` 또는 `adp` 모듈 |
| D1 | `animals`, `adoption_requests`, `shelters` 테이블은 migration으로 추가 |
| Images | Cloudflare Images direct upload로 동물 사진 관리 |
| Pages | 입양 절차, FAQ, 보호소 소개, 주의사항 |

처음 MVP에서는 `animals`와 `adoption_requests`만 있어도 충분합니다. 보호소가 여러 곳이 되는 시점에 `shelters`를 추가하면 됩니다.

### 추천 스킬 흐름

```text
socrates → council → screen-spec → tasks-generator → react-19/database-optimizer → audit → verification-before-completion
```

### Codex 프롬프트 예시

```text
socrates 스킬을 사용해서 한방SaaS 기반 유기견 입양 중개 사이트를 기획해줘.
방문자, 입양 희망자, 운영자 페르소나를 나누고 MVP 기능을 3개로 줄여줘.
한방SaaS 구조를 바꾸지 말고 landing/admin/worker/D1 구조에 맞춰줘.
```

```text
council 스킬로 유기견 입양 사이트 기획을 UX, 운영, 보안 관점에서 리뷰해줘.
입양 문의 남용, 개인정보, 허위 공고, 상태 업데이트 누락을 중심으로 리스크를 정리해줘.
```

```text
react-19 스킬 관점으로 Landing의 입양 가능 동물 목록/상세 UI를 설계해줘.
기존 apps/landing 구조를 유지하고, 이미지와 상태 배지가 잘 보이게 해줘.
```

```text
database-optimizer 스킬 관점으로 animals, adoption_requests 테이블 설계를 검토해줘.
D1 migration, 상태 필드, 검색 필터, 인덱스를 한방SaaS 방식에 맞게 제안해줘.
```

### 구현 시 주의점

- 초기 MVP는 결제/후원 자동화보다 입양 문의와 상태 관리를 우선합니다.
- 동물 사진은 기존 Cloudflare Images direct upload 흐름을 활용합니다.
- `Pages`는 입양 절차, FAQ, 보호소 안내에 적극적으로 씁니다.
- 공개 목록은 성능을 위해 status 필터와 간단한 페이지네이션을 고려합니다.
- 개인정보가 들어가는 입양 문의는 Admin에서만 확인되도록 합니다.

## 11. 복붙 가능한 Codex 요청 템플릿

아래 템플릿은 그대로 복사해서 서비스 이름만 바꿔도 됩니다. 모든 템플릿은 한방SaaS 구조를 바꾸지 않는다는 전제를 포함합니다.

### 새 서비스 기획 템플릿

```text
socrates 스킬을 사용해서 [서비스 이름]을 한방SaaS 기반 SaaS로 기획해줘.
한방SaaS 구조를 바꾸지 말고 apps/landing, apps/admin, worker, packages/com, worker/migrations 구조 안에서만 생각해줘.
타깃 사용자, 핵심 문제, MVP 기능 3개, 운영자가 Admin에서 해야 할 일을 정리해줘.
```

### 전제 검증 템플릿

```text
doubt 스킬로 [서비스 이름]의 핵심 전제를 검증해줘.
사용자 수요, 운영 부담, 개인정보/보안, 너무 이른 자동화, 과한 기능 범위를 의심해줘.
한방SaaS 구조를 바꾸지 말고 MVP에서 빼야 할 기능과 남겨야 할 기능을 구분해줘.
```

### 화면 명세 생성 템플릿

```text
screen-spec 스킬로 [서비스 이름]의 화면 명세를 만들어줘.
Landing 화면, Admin 목록 화면, Admin 상세/편집 화면, 공개 신청 폼을 나눠줘.
기존 apps/landing과 apps/admin 구조를 유지하고 새 컴포넌트가 필요한 곳만 제안해줘.
```

### 작업 분해 템플릿

```text
tasks-generator 스킬로 [서비스 이름] 구현 작업을 쪼개줘.
반드시 contracts.ts → D1 migration → worker biz module → admin UI → tests 순서로 작성해줘.
한방SaaS 구조를 바꾸지 말고 신규 모듈은 3글자 약어로 제안해줘.
```

### 구현 요청 템플릿

```text
typescript-pro, react-19, database-optimizer 스킬 관점으로 구현해줘.
방금 만든 작업 분해를 따라가고, 한방SaaS 구조를 바꾸지 말아줘.
공유 타입, D1 migration, Worker routes/repository, Admin hook/component, app.request 테스트를 빠뜨리지 말아줘.
```

### 리뷰/검증 템플릿

```text
code-review, audit, verification-before-completion 스킬 관점으로 이번 변경을 점검해줘.
한방SaaS 구조가 유지됐는지, API/DB/UI/test 연결이 끊기지 않았는지 확인해줘.
필요한 경우 pnpm check, pnpm test, pnpm build 중 어떤 검증을 실행해야 하는지 구분해줘.
```

## 12. Codex에게 잘 먹히는 요청 예시

### 리드 CRM 개선

```text
typescript-pro와 database-optimizer 스킬 관점으로 작업해줘.
한방SaaS의 led 모듈에 priority 필드를 추가하고 싶어.
contracts.ts, D1 migration, worker repository/routes, admin Lead UI, app.request 테스트까지 공식 순서대로 수정해줘.
```

### CMS 페이지 개선

```text
react-19와 code-review 스킬 관점으로 봐줘.
관리자 Pages 탭에서 published/draft 필터를 추가하고 싶어.
기존 pag 모듈 패턴을 유지하고, 테스트 누락이 없게 해줘.
```

### Vectorize 검색 강화

```text
rag와 database-optimizer 스킬을 사용해줘.
현재 vec 모듈은 settings/leads/media만 인덱싱하는데 pages도 함께 인덱싱하도록 설계하고 구현해줘.
Cloudflare Vectorize 바인딩이 없을 때의 503 흐름은 유지해줘.
```

### 배포 전 최종 점검

```text
audit, code-review, verification-before-completion 스킬 관점으로 이번 변경을 점검해줘.
문서 변경인지 코드 변경인지 구분하고, 필요한 검증 명령만 실행해줘.
```

## 13. 주의할 점

- HanBanglabs core 스킬은 Codex용 한방 프로필입니다. references 안의 원문 계열 표현은 향후 Claude용 프로필 분리를 염두에 둔 레거시 맥락으로만 보고, 실제 Codex 작업은 `.codex`와 현재 세션 도구 기준으로 실행합니다.
- 스킬은 마법 버튼이 아니라 작업 방식 안내서입니다. 한방SaaS에서는 항상 `packages/com`, `worker`, `apps/admin`, `worker/test`의 연결을 생각해야 합니다.
- `auto-orchestrate`류 자동화는 태스크가 명확할수록 잘 작동합니다. 처음부터 자동 구현을 맡기기보다 `screen-spec`과 `tasks-generator`로 작업을 쪼갠 뒤 쓰는 편이 안전합니다.
- Cloudflare 원격 기능은 로컬 mock만으로 완전히 검증되지 않습니다. Images, Workers AI, Vectorize, Durable Object, R2는 `pnpm dev:remote` 또는 staging에서 따로 확인합니다.
- 문서 전용 변경은 `pnpm test`가 필수는 아니지만, 코드나 API를 바꿨다면 `pnpm check`, `pnpm test`, `pnpm build`를 기본 검증으로 봅니다.

## 14. 가장 짧은 추천 루틴

처음 쓰는 사람은 아래 한 문장을 Codex에 던지는 것부터 시작하면 됩니다.

```text
research.md와 docs/13-complete-usage-guide.md를 읽고,
socrates 스킬 관점으로 내가 만들 SaaS를 한방SaaS 구조에 맞게 기획해줘.
그 다음 screen-spec과 tasks-generator 스타일로 landing, admin, worker, D1 작업을 나눠줘.
```

이 루틴만 잘 지켜도 "아이디어 → 화면 → 태스크 → 구현 → 검증" 흐름이 한방SaaS의 구조와 크게 어긋나지 않습니다.
