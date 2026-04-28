# 한방보일러플레이트 Portable 워크플로우

이 문서는 한방 보일러플레이트를 다른 폴더, 새 프로젝트, 파생 프로젝트에 적용할 때 보는 범용 운영 가이드다.

핵심은 세 가지다.

- planning 중심 흐름은 재사용 가능하다.
- 어떤 상황에 어떤 경로를 탈지 먼저 결정해야 한다.
- 폴더 구조, 인증 방식, 기존 모듈, 테스트 명령은 프로젝트마다 수동 매핑이 필요할 수 있다.

현재 저장소 전용 설명은 `15-socrates-boilerplate-workflow.md`를 본다.
실제로 따라치는 순서와 명령어는 `README.md`와 `13-complete-usage-guide.md`를 본다.
서비스별 샘플은 `docs/planning/` 아래에 프로젝트별로 작성한다.

## 운영 개념

한방보일러플레이트는 “예쁜 UI 템플릿”보다 “기획을 구조화해서 안전하게 구현으로 내리는 틀”에 가깝다.

핵심 운영 개념은 아래다.

- 먼저 기획을 닫고
- 그 다음 공개 화면과 관리자 화면을 나누고
- 그 다음 API와 계약을 정하고
- 마지막에 구현한다.

왜 이렇게 하냐면, 한방 구조는 처음부터 아래 경계를 분명히 잡을수록 강해지기 때문이다.

- `apps/landing`: 공개 웹사이트
- `apps/admin`: 관리자 화면
- `worker`: API, 권한, DB, 외부 연동
- `packages/com`: 공용 계약

즉 한방에서는 “무엇을 만들까”만큼 “어디에 놓을까”가 중요하다.

## 경로 선택표

### 1. 메인 플로우

`socrates -> screen-spec -> tasks-generator -> 구현`

이 경로를 기본값으로 본다.

언제 쓰는지:

- 일반적인 SaaS
- 공개 화면과 관리자 화면이 둘 다 있는 경우
- 기획부터 구현까지 정식 경로가 필요한 경우

장점:

- planning 문서가 남는다.
- 공개/관리자/API 경계가 일찍 고정된다.
- 한방 구조와 가장 자연스럽게 맞는다.

### 2. 아이디어 탐색 보조 경로

`neurion -> socrates -> screen-spec -> tasks-generator`

언제 쓰는지:

- 아이디어가 너무 흐릴 때
- 서비스 방향이 아직 2~3개로 갈릴 때
- 화면보다 문제 정의가 먼저 필요한 때

주의:

- `neurion`은 브레인스토밍 단계다.
- 이 단계만으로 구현에 내려가면 안 된다.
- 반드시 `socrates`나 `doubt`로 한 번 더 좁혀야 한다.

### 3. 연역형 대안 경로

`doubt -> screen-spec -> tasks-generator -> 구현`

언제 쓰는지:

- 기능이 많은데 뭘 버려야 할지 모를 때
- “정말 필요한 기능만 남기기”가 중요할 때
- 개인정보, 권한, 운영 리스크가 큰 서비스일 때

장점:

- 기능 범위를 줄이기 좋다.
- 전제 검증과 제외 범위를 먼저 잡기 좋다.

주의:

- UI 아이디어 발산에는 약할 수 있다.
- 결국 `screen-spec`, `tasks-generator`를 거쳐 구조화해야 한다.

### 4. 빠른 프로토타입 경로

`harness -> 프로토타입 -> 필요 시 메인 플로우로 승격`

언제 쓰는지:

- 랜딩 단독 MVP
- 빠른 UI 목업
- 관리자 없는 실험 화면
- 일단 보여줄 것을 빨리 확인해야 하는 경우

장점:

- 빠르게 결과를 보기 좋다.
- 초기 아이디어 검증 속도가 빠르다.

주의:

- 한방의 기본 개발 경로로 쓰면 안 된다.
- `harness` 결과만 믿고 운영용 코드로 확장하지 않는다.
- 가치가 확인되면 `socrates` 또는 `doubt` 경로로 승격한다.

### 5. 상위 라우팅 경로

`forge`

이건 구현 단계라기보다 “어느 경로를 탈지” 정하는 상위 오케스트레이션 개념으로 본다.

언제 쓰는지:

- 완전 백지 상태일 때
- 아이디어 탐색, 리뷰, 빌드까지 어느 경로가 맞는지 한 번에 잡고 싶을 때

주의:

- 문서상 라우터 개념으로 쓰고, 실제 구현은 결국 `socrates`, `doubt`, `harness` 중 하나로 내려간다고 이해하면 된다.

## 공통으로 그대로 적용되는 것

- 아이디어를 바로 구현하지 않고 planning 문서부터 고정한다.
- 사용자가 샘플이미지나 스크린샷을 갖고 있으면 그 이미지를 우선 기준으로 삼고, planning 질문도 이미지에 맞춘다.
- `socrates`로 기능, 사용자 흐름, 화면, 데이터 요구를 먼저 좁힌다.
- 샘플이미지가 없으면 `socrates` 또는 `doubt` 결과를 `hangbang-image` 브리프로 바꿔 새 이미지를 만든다.
- `screen-spec`로 공개 화면과 관리자 화면을 분리한다.
- `tasks-generator`로 프론트, API, 데이터 작업을 태스크로 쪼갠다.
- 구현 후에는 코드 리뷰, 완료 전 검증, 보안 점검을 붙인다.
- API/DB/권한 로직은 UI와 분리한다.
- 공용 계약은 한 곳에 모은다.
- 공개 API와 관리자 API는 분리한다.
- 공개 입력에는 rate limit와 daily quota를 같이 검토한다.
- planning 없이 운영 코드로 바로 내려가지 않는다.

## 프로젝트마다 수동 매핑해야 하는 것

- 공개 앱과 관리자 앱의 실제 폴더 경로
- 공용 계약 파일 위치
- 인증 방식과 권한 모델
- 기존 도메인 모듈 재사용 여부
- DB 마이그레이션 위치
- lint, typecheck, test 명령
- 배포 플랫폼 설정

즉 workflow는 공통이지만, 경로와 인프라는 각 프로젝트에 맞게 번역해야 한다.

## 경우 1. 새 프로젝트 생성 직후

가장 추천되는 경우다.  
`create-hanbang-saas`로 막 생성한 프로젝트를 기준으로 보면 된다.
새 프로젝트에는 기본으로 HanBanglabs core 스킬 번들이 `hanbanglabs/skills`에 같이 들어간다. 이 스킬은 앱 기능이 아니라 Codex 작업 흐름용 지침이다.

### 처음 설치와 실행 명령

한 번도 실행한 적 없는 Mac에서는 먼저 런타임을 맞춘다.

```bash
brew install node
npm install -g pnpm@9.15.0
node --version
pnpm --version
git --version
```

보일러플레이트 저장소에서 CLI를 실행한다.

```bash
cd /path/to/hanbang-saas
node cli/dist/index.js
```

HanBanglabs core 스킬을 빼고 만들 때만 아래처럼 실행한다.

```bash
node cli/dist/index.js --hanbanglabs none
```

출력 디렉토리는 현재 폴더 밖으로 지정할 수 있다.

```text
출력 디렉토리: ../my-saas
출력 디렉토리: /Users/me/projects/my-saas
```

CLI가 만든 프로젝트에서 첫 실행은 아래 순서로 한다.

```bash
cd /Users/me/projects/my-saas
pnpm install
cp worker/.dev.vars.example worker/.dev.vars
# worker/.dev.vars 편집
pnpm --filter @your-scope/worker db:migrate:local
pnpm dev
```

Codex 전역 스킬로도 쓰려면 새 프로젝트 안에서 한 번 설치한다.

```bash
node hanbanglabs/install-codex-skills.cjs
```

예를 들어 CLI에서 패키지 스코프를 `acme`로 입력했다면 아래처럼 실행한다.

```bash
pnpm --filter @acme/worker db:migrate:local
```

Cloudflare 원격 리소스까지 확인하려면 로그인 후 remote dev를 쓴다.

```bash
npx wrangler login
pnpm dev:remote
```

### 기본 전제

- `apps/landing`
- `apps/admin`
- `worker`
- `packages/com`

이 구조가 이미 생성돼 있다면, 한방 보일러플레이트 기본 매핑을 거의 그대로 적용할 수 있다.

### 추천 순서

1. `docs/planning/00-project-brief.md` 작성
2. 아래 중 planning 경로 선택
3. `screen-spec`
4. `tasks-generator`
5. 구현
6. 코드 리뷰, 검증, 보안 점검

planning 경로 선택:

- 일반 SaaS: `socrates`
- 아이디어가 흐림: `neurion -> socrates`
- 범위를 줄여야 함: `doubt`
- 샘플이미지가 있음: 이미지 분석 -> 이미지 기준 `socrates` 또는 `doubt` -> `screen-spec`
- UI만 빨리 볼 것: `harness`, 이후 정식 planning으로 승격

### 생성 직후 필수 체크리스트

- 앱 구조가 `landing/admin/worker/packages/com`으로 생성됐는지 확인
- 환경 변수와 `wrangler` placeholder를 채워야 하는지 확인
- 공개 화면과 관리자 화면 경계를 먼저 정했는지 확인
- 핵심 기능 3개를 먼저 확정했는지 확인
- 저장해야 하는 데이터와 관리자 권한 범위를 먼저 정했는지 확인
- 첫 번째 공개 API와 첫 번째 관리자 API 경계를 정했는지 확인
- 공용 계약 파일 위치를 확정했는지 확인
- 공개 입력에 rate limit와 daily quota가 필요한지 정했는지 확인
- 테스트 위치와 `pnpm lint`, `pnpm typecheck`, `pnpm test` 기준을 확인했는지 확인

### 이 경우 공통 기본값

- 공개 UI는 `apps/landing`
- 관리자 UI는 `apps/admin`
- API, 권한, DB는 `worker`
- 계약은 `packages/com`
- 공개와 관리자를 섞지 않는다.
- planning 없이 바로 구현하지 않는다.

## 경우 2. 기존 한방 파생 프로젝트

한방 보일러플레이트로 시작했지만 이미 기능이 추가된 프로젝트다.

### 공통으로 가져갈 수 있는 것

- planning 흐름
- 공개/관리자 분리 원칙
- 태스크 분해 방식
- 공용 계약 우선 원칙
- 구현 후 품질/보안 체인

### 먼저 점검해야 하는 것

- 기존 `biz/*` 모듈을 재사용할 수 있는지
- `packages/com` 계약과 실제 API가 어긋나지 않았는지
- 현재 권한 구조와 새 기능이 충돌하지 않는지
- 공개 화면과 관리자 화면 경계가 이미 무너져 있지 않은지
- 테스트 명령이 여전히 정상 동작하는지

### 이 경우의 원칙

workflow는 공통으로 가져간다.  
하지만 구현 매핑은 현재 코드 상태를 먼저 읽고 적용한다.

즉 “문서는 그대로, 파일 위치는 현 상태를 보고 번역”이 기본이다.

## 경우 3. 비한방 프로젝트

Next.js, Supabase, Express, 다른 모노레포 같은 비한방 프로젝트다.

### 그대로 가져갈 수 있는 것

- `socrates` 질문 흐름
- `screen-spec` 화면 분리 원칙
- `tasks-generator` 태스크 구조화
- planning 먼저, 구현 나중 원칙
- 품질/보안 점검 순서

### 반드시 수동 매핑해야 하는 것

- `apps/landing`, `apps/admin`, `worker`에 해당하는 실제 폴더
- 공용 타입/스키마를 어디에 둘지
- 인증/인가를 어디서 처리하는지
- DB 접근 계층이 어디인지
- 테스트 파일 위치와 실행 명령
- 보안 기본값을 어떤 미들웨어나 플랫폼 설정으로 옮길지

### 이 경우의 원칙

workflow는 재사용 가능하지만, 한방 전용 폴더 구조를 전제로 설명하면 안 된다.  
즉 `15` 문서는 참고용이고, 실제 적용은 이 문서 기준으로 수동 매핑해야 한다.

추천 경로 선택:

- 이미 제품 방향이 명확하면 `socrates`
- 방향이 너무 넓으면 `doubt`
- UI 시안만 급하면 `harness`
- 완전 백지면 `neurion` 또는 `forge`

## 새 한방SaaS에서 문제되지 않게 가져가야 하는 기본 원칙

현재 repo에 있는 내용 중 새 프로젝트에도 기본값으로 승격해야 하는 것은 아래다.

- 공개 UI와 관리자 UI를 처음부터 분리한다.
- API와 권한 로직은 UI와 분리한다.
- 공용 계약을 한 곳에 모은다.
- 공개 입력은 trim, 길이 제한, rate limit, daily quota를 기본 검토 항목으로 둔다.
- OAuth나 관리자 로그인은 allowlist 또는 명시적 접근 통제를 검토한다.
- 민감 정보는 저장하지 않는다.
- planning 문서가 닫히기 전에는 구현을 밀어붙이지 않는다.

## 새 한방SaaS에서 저장소 특화 요소를 일반화하는 법

현재 repo 특화 요소:

- 특정 `biz/*` 3글자 모듈 코드 예시
- 현재 존재하는 보안 문서 파일명
- 현재 저장소에 이미 있는 도메인 모듈 전제
- 현재 repo의 예시 화면과 예시 기능

새 프로젝트에서는 이걸 아래처럼 일반화한다.

- `biz/{3글자}`는 예시일 뿐, 도메인 이름만 일관되게 정한다.
- 보안 문서는 파일명이 아니라 “공개/관리자/API 경계와 기본 제한”이 핵심이다.
- 기존 모듈이 없다면 신규 모듈로 시작한다.
- 예시 화면은 그대로 복사하지 말고 실제 서비스의 핵심 흐름으로 다시 쓴다.

## portable 적용용 빠른 체크리스트

- 이 프로젝트가 새 한방 생성본인지, 파생 프로젝트인지, 비한방인지 먼저 분류했는지
- 공개 화면과 관리자 화면 경계를 먼저 정했는지
- 공용 계약 위치를 먼저 정했는지
- 첫 공개 API와 첫 관리자 API를 먼저 정했는지
- 인증 방식과 권한 모델을 먼저 정했는지
- 테스트 명령과 품질 게이트를 먼저 확인했는지
- 보안 기본값을 기본 설계에 포함했는지

분류가 끝나면 그 다음에 `socrates`, `screen-spec`, `tasks-generator`를 태우면 된다.

## 문서 역할 정리

- `15-socrates-boilerplate-workflow.md`
- 현재 저장소 전용
- `16-hanbang-portable-workflow.md`
  - portable 운영 개념과 경로 선택 기준
- `docs/planning/`
  - 프로젝트별 기획 산출물과 서비스별 플레이북
