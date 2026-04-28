# 이미지 기반 새 웹앱 만들기 가이드

이 문서는 `https://github.com/corisarang-del/hanbang_saas`를 clone한 뒤, 다른 폴더에서 새 웹앱을 만드는 흐름이야. 핵심 기준은 두 갈래야. 사용자가 만들고 싶은 샘플이미지나 스크린샷을 이미 갖고 있으면 그 이미지를 우선 기준으로 삼고, `socrates` 또는 `doubt` 질문도 이미지의 의도와 제품 방향을 해석하는 쪽으로 맞춘다. 샘플이미지가 없으면 `socrates` 또는 `doubt`로 서비스 방향을 먼저 정한 뒤 그 결과에 맞는 이미지를 `hanbang-image`로 만든다.

예시는 `이미지갤러리 SaaS`로 잡을게. 이미지를 업로드하고, 공개 갤러리로 보여주고, Admin에서 승인/태그/노출 상태를 관리하는 작은 SaaS야.

## 전체 흐름

```text
Step 0. 준비물 확인
Step 1. 한방SaaS 저장소 clone
Step 2. CLI 빌드
Step 3. 새 프로젝트 생성
Step 4. 로컬 실행
Step 5. 샘플이미지 유무에 따라 기획 경로 선택
Step 6. socrates 또는 doubt로 이미지 기반 기획 고정
Step 7. 이미지 브리프 작성 또는 hanbang-image 생성
Step 8. screen-spec로 화면 명세화
Step 9. tasks-generator로 작업 분해
Step 10. TDD로 구현
Step 11. 로컬 검증
Step 12. Cloudflare/GitHub 배포 준비
Step 13. staging/production 배포
Step 14. 배포 후 점검
```

구현 순서는 항상 이 구조를 지켜.

```text
contracts.ts -> D1 migration -> worker biz module -> admin/landing UI -> tests
```

## Step 0. 준비물 확인

필요한 도구는 이거야.

| 준비물 | 용도 |
| --- | --- |
| Node.js 20+ | CLI와 앱 실행 |
| pnpm 9.15 | workspace 패키지 설치 |
| Git | 원본 clone, 새 저장소 push |
| Codex | 샘플이미지 분석, 기획, 이미지 브리프, 구현 보조 |
| Cloudflare 계정 | Worker, D1, KV, 도메인 배포 |
| GitHub 계정 | 새 프로젝트 저장소 관리 |

버전 확인:

```bash
node --version
git --version
npm --version
corepack enable
npm install -g pnpm@9.15.0
pnpm --version
codex --version
```

Cloudflare까지 배포할 거면:

```bash
npx wrangler --version
npx wrangler login
npx wrangler whoami
```

## Step 1. 한방SaaS 저장소 clone

원본은 새 앱을 만드는 도구 폴더로 둬.

```bash
mkdir -p /Users/apple/Desktop/coding/tools
cd /Users/apple/Desktop/coding/tools
git clone https://github.com/corisarang-del/hanbang_saas.git
cd hanbang_saas
```

이미 clone했다면:

```bash
cd /Users/apple/Desktop/coding/tools/hanbang_saas
git pull
```

## Step 2. CLI 빌드

```bash
cd /Users/apple/Desktop/coding/tools/hanbang_saas
pnpm install
cd cli
node build.js
test -f /Users/apple/Desktop/coding/tools/hanbang_saas/cli/dist/index.js
```

`cli/dist/index.js`는 생성된 프로젝트를 만드는 데 필요한 빌드 산출물이므로 보존해.

## Step 3. 새 프로젝트 생성

작업용 폴더를 따로 만들어.

```bash
mkdir -p /Users/apple/Desktop/coding/image-gallery
cd /Users/apple/Desktop/coding/image-gallery
node /Users/apple/Desktop/coding/tools/hanbang_saas/cli/dist/index.js --scaffold-only
```

예시 입력값:

| 질문 | 입력 |
| --- | --- |
| 프로젝트 이름 | 이미지갤러리 SaaS |
| 프로젝트 슬러그 | image-gallery |
| 패키지 스코프 | image-gallery |
| 앱 도메인 | image-gallery.example.com |
| 어드민 도메인 | admin.image-gallery.example.com |
| 관리자 이메일 | founder@image-gallery.example.com |
| Cloudflare Account ID | REPLACE_WITH_ACCOUNT_ID |
| AI 카피 생성 | y |
| 시맨틱 검색 | n |
| Durable Object 에이전트 | n |
| KV/R2/WebSocket 예제 | n |
| 출력 디렉토리 | ./image-gallery-app |

확인:

```bash
ls /Users/apple/Desktop/coding/image-gallery/image-gallery-app
```

`apps`, `worker`, `packages`, `hanbanglabs`가 있으면 기본 scaffold는 끝난 거야.

## Step 4. 로컬 실행

```bash
cd /Users/apple/Desktop/coding/image-gallery/image-gallery-app
pnpm install
pnpm --filter @image-gallery/worker db:migrate:local
pnpm dev
```

확인 주소:

```text
Landing: http://localhost:5173
Admin:   http://localhost:5174
Worker:  http://localhost:8787/api/health
```

## Step 5. 샘플이미지 유무에 따라 기획 경로 선택

사용자가 만들고 싶은 샘플이미지나 스크린샷을 갖고 있으면 그걸 우선으로 해. 이때 목표는 이미지를 그대로 베끼는 게 아니라, 이미지가 암시하는 서비스, 화면 구조, 사용 흐름, 톤을 한방SaaS 구조로 번역하는 거야.

```text
첨부한 샘플이미지를 우선 기준으로 웹앱 기획을 잡아줘.
이미지에서 보이는 화면 구조, 핵심 사용자 행동, 데이터 객체, 공개 화면과 Admin 화면 경계를 먼저 추출해줘.
그 다음 socrates 또는 doubt 질문을 이미지 내용에 맞춰서 해줘.
이미지 자체를 그대로 복제하지 말고, 한방SaaS 구조에서 구현 가능한 제품 방향으로 정리해줘.
```

샘플이미지가 없으면 서비스의 본질을 먼저 잡고, 그 결과를 이미지 브리프로 바꿔. 이미지가 예쁘게 나와도 공개 화면, Admin 기능, 데이터 구조가 애매하면 구현이 흔들려.

## Step 6. socrates 또는 doubt로 이미지 기반 기획 고정

### socrates 경로

서비스 방향이 아직 흐릿하면 이렇게 요청해. 샘플이미지가 있을 때는 질문이 이미지에 맞춰져야 해.

샘플이미지가 있을 때:

```text
socrates 스킬로 첨부한 샘플이미지를 기준으로 이미지갤러리 SaaS를 기획해줘.
질문은 이미지에서 보이는 사용자, 화면 목적, 핵심 행동, 데이터 객체, 운영자 관리 흐름에 맞춰서 해줘.
타깃 사용자, 해결할 문제, MVP 기능 3개, 공개 Landing과 Admin 경계를 확정해줘.
구현 순서는 contracts.ts -> D1 migration -> worker biz module -> admin/landing UI -> tests를 지켜줘.
```

샘플이미지가 없을 때:

```text
socrates 스킬로 이미지갤러리 SaaS를 한방SaaS 구조에 맞게 기획해줘.
타깃 사용자, 해결할 문제, MVP 기능 3개, 공개 Landing과 Admin 경계를 먼저 확정해줘.
구현 순서는 contracts.ts -> D1 migration -> worker biz module -> admin/landing UI -> tests를 지켜줘.
```

결과물은 최소한 아래를 포함해야 해.

| 항목 | 예시 |
| --- | --- |
| 타깃 | 소규모 브랜드 운영자 |
| 핵심 문제 | 제품/캠페인 이미지를 정리하고 공개 승인하는 일이 번거로움 |
| MVP 기능 | 이미지 등록, 태그/상태 관리, 공개 갤러리 |
| 공개 화면 | 갤러리 목록, 상세, 리드 문의 |
| Admin 화면 | 이미지 목록, 승인 상태, 태그 편집 |
| 성공 기준 | 운영자가 5분 안에 이미지 10개를 등록하고 공개 가능 |

### doubt 경로

기능이 너무 많거나 전제가 불안하면 먼저 의심해. 샘플이미지가 있을 때는 이미지의 전제가 실제 서비스로 성립하는지 따져.

샘플이미지가 있을 때:

```text
doubt 스킬로 첨부한 샘플이미지 기반 웹앱 아이디어의 전제를 검증해줘.
이미지에서 좋아 보이는 요소 중 실제 MVP에서 버릴 것, 나중으로 미룰 것, 운영/보안/저작권 리스크를 정리해줘.
질문은 이미지의 화면 구조와 사용자가 기대할 행동에 맞춰서 해줘.
한방SaaS 기본 구조는 바꾸지 말고 구현 가능한 범위로 줄여줘.
```

샘플이미지가 없을 때:

```text
doubt 스킬로 이미지갤러리 SaaS의 핵심 전제를 검증해줘.
버릴 기능, 나중으로 미룰 기능, 운영/보안/저작권 리스크를 정리해줘.
한방SaaS 기본 구조는 바꾸지 말고 MVP 범위만 줄여줘.
```

결과물은 아래처럼 남겨.

| 구분 | 예시 |
| --- | --- |
| 버릴 기능 | 실시간 협업 편집 |
| 미룰 기능 | AI 자동 태그, 결제 |
| 운영 리스크 | 저작권 없는 이미지 업로드, 공개 승인 누락 |
| 보안 리스크 | 관리자 인증, 이미지 URL 노출 정책 |
| MVP 판단 | 업로드 자체보다 승인/노출 관리에 집중 |

## Step 7. 이미지 브리프 작성 또는 hanbang-image 생성

샘플이미지가 있으면 분석 결과를 제품 브리프로 바꿔. 샘플이미지가 없으면 기획 결과를 이미지 생성 브리프로 바꿔. 브리프는 `hanbang-image` 생성에도 쓰고, reference image를 화면 명세로 바꿀 때도 기준으로 써.

```text
이미지 브리프:
- 서비스: 이미지갤러리 SaaS
- 타깃: 소규모 브랜드 운영자
- 핵심 장면: 이미지 업로드, 태그 정리, 공개 승인, 갤러리 미리보기
- 톤: 깔끔한 B2B SaaS, 과장 없는 운영 도구 느낌
- 사용 위치: Landing hero, 제품 소개 섹션, Admin empty state
- 피해야 할 것: 실제 사진 저작권이 애매한 인물, 과한 장식, 구현할 수 없는 UI
```

## Step 7-1. hanbang-image 생성 또는 기존 이미지 분석

새 이미지를 만들 거면 vendored 스킬을 써. 새 프로젝트에는 `hanbanglabs/skills/hangbang-image`가 같이 들어가므로 전역 설치 없이도 경로를 지정해서 실행할 수 있어.

먼저 dry run:

```bash
cd /Users/apple/Desktop/coding/image-gallery/image-gallery-app
node hanbanglabs/skills/hangbang-image/scripts/generate.js \
  --project image-gallery \
  --category "테크·제품" \
  --subcategory "SaaS-랜딩-히어로" \
  --prompt "이미지 업로드, 태그 정리, 공개 승인, 갤러리 미리보기를 보여주는 이미지갤러리 SaaS 히어로 이미지. 깔끔한 B2B 운영 도구 느낌." \
  --dry-run
```

실제 생성은 OAuth 준비 뒤 `--dry-run`을 빼고 실행해.

```bash
node hanbanglabs/skills/hangbang-image/scripts/generate.js \
  --project image-gallery \
  --category "테크·제품" \
  --subcategory "SaaS-랜딩-히어로" \
  --prompt "이미지 업로드, 태그 정리, 공개 승인, 갤러리 미리보기를 보여주는 이미지갤러리 SaaS 히어로 이미지. 깔끔한 B2B 운영 도구 느낌."
```

사용자가 이미 가진 이미지나 스크린샷이 있으면 생성보다 분석을 먼저 해. 이후 `socrates`/`doubt` 질문도 그 이미지 기준으로 이어간다.

```text
첨부한 이미지를 reference image로 분석해줘.
이미지 자체를 그대로 복제하지 말고, 레이아웃 구조, 정보 밀도, 컴포넌트 역할, 색/타이포 방향만 추출해줘.
그 결과를 이미지갤러리 SaaS의 Landing과 Admin 화면 명세로 바꿀 수 있게 정리해줘.
```

## Step 8. screen-spec로 화면 명세화

이미지 분석 결과나 생성 이미지 브리프를 바로 코드로 옮기지 말고 화면 명세로 고정해.

```text
screen-spec 스킬로 이미지갤러리 SaaS 화면 명세를 작성해줘.
socrates/doubt 결과와 이미지 브리프를 기준으로 Landing, Admin 이미지 관리, 공개 갤러리 화면을 나눠줘.
한방SaaS 구조는 유지하고 apps/landing, apps/admin, worker, packages/com 변경 범위를 구분해줘.
```

화면 명세에는 최소한 이게 있어야 해.

| 화면 | 포함할 내용 |
| --- | --- |
| Landing hero | 가치 제안, CTA, 생성/분석 이미지 사용 위치 |
| 공개 갤러리 | 공개 승인된 이미지 목록, 태그 필터 |
| Admin 이미지 목록 | 상태, 태그, 업로드 날짜, 공개 여부 |
| Admin 이미지 상세 | 제목, alt, 태그, 상태 변경 |
| Empty/error/loading | 운영자가 다음 행동을 알 수 있는 상태 |

## Step 9. tasks-generator로 작업 분해

```text
tasks-generator 스킬로 위 화면 명세를 한방SaaS 구현 작업으로 쪼개줘.
반드시 contracts.ts -> D1 migration -> worker biz module -> admin/landing UI -> tests 순서로 작성해줘.
새 모듈은 3글자 biz 약어를 쓰고, 공용 타입은 packages/com/src/contracts.ts에 둬.
```

예시 작업 분해:

```text
1. packages/com/src/contracts.ts에 GalleryImage, GalleryTag, 공개 조회 응답 타입 추가
2. worker/migrations/0007_gallery_images.sql 작성
3. worker/src/biz/gal/repository.ts, service.ts, routes.ts 추가
4. worker/src/index.ts에 /api/admin/gallery, /api/public/gallery 등록
5. apps/admin/src/biz/gal 훅과 컴포넌트 추가
6. apps/landing/src/biz/gal 공개 갤러리 컴포넌트 추가
7. worker/test/app.test.ts에 실패 테스트 먼저 추가하고 구현
8. pnpm check, pnpm test, pnpm build 실행
```

## Step 10. TDD로 구현

새 기능은 실패 테스트부터 시작해.

```text
먼저 이미지갤러리 SaaS의 공개 갤러리 API 테스트를 추가해줘.
관리자가 approved 상태로 바꾼 이미지만 /api/public/gallery에 노출되는 동작을 검증해.
DB 바인딩은 기존 worker/test/app.test.ts 패턴을 쓰고, 내부 서비스는 mock하지 마.
```

그 다음 구현 요청:

```text
방금 실패한 테스트를 통과하도록 구현해줘.
구현 순서는 contracts.ts -> D1 migration -> worker biz module -> admin/landing UI -> tests를 지켜줘.
기존 한방SaaS 구조를 바꾸지 말고 필요한 모듈만 추가해줘.
```

테스트 기준:

- 동작을 검증하고 내부 호출 횟수는 주요 검증으로 쓰지 않는다.
- DB, 파일시스템, 네트워크처럼 경계만 mock한다.
- 공개 API와 관리자 API를 분리한다.
- 이미지 저작권/공개 상태/관리자 권한을 구현 전후로 다시 확인한다.

## Step 11. 로컬 검증

```bash
pnpm check
pnpm test
pnpm build
```

앱을 띄워서 확인:

```bash
pnpm dev
```

브라우저 체크:

```text
Landing: 공개 갤러리와 CTA가 보이는지
Admin: 이미지 등록/상태 변경/태그 편집 흐름이 가능한지
Worker: /api/health와 신규 API가 기대 응답을 주는지
```

## Step 12. Cloudflare/GitHub 배포 준비

`worker/wrangler.jsonc`의 placeholder를 실제 값으로 교체해.

```text
REPLACE_WITH_ACCOUNT_ID
REPLACE_WITH_D1_DATABASE_ID
REPLACE_WITH_IMAGES_DELIVERY_HASH
example.com
admin.example.com
```

시크릿:

```bash
cp worker/.dev.vars.example worker/.dev.vars
wrangler secret put ADMIN_LOGIN_PASSWORD
wrangler secret put ADMIN_JWT_SECRET
wrangler secret put CLOUDFLARE_IMAGES_API_TOKEN
```

GitHub 저장소:

```bash
git init
git add .
git commit -m "Initial image gallery SaaS scaffold"
git remote add origin git@github.com:YOUR_ORG/image-gallery.git
git push -u origin main
```

## Step 13. staging/production 배포

```bash
pnpm deploy:staging
pnpm deploy:prod
```

배포 전에는 최소한 아래가 통과해야 해.

```bash
pnpm check
pnpm test
pnpm build
```

## Step 14. 배포 후 점검

점검 프롬프트:

```text
배포된 이미지갤러리 SaaS를 점검해줘.
Landing 공개 갤러리, Admin 이미지 관리, 인증, 공개 승인 상태, 이미지 URL 노출 정책, 모바일 레이아웃을 확인해줘.
문제가 있으면 재현 절차와 수정 태스크를 한방SaaS 구조 기준으로 정리해줘.
```

정리 기준:

- `hanbanglabs`, `_templates`, `apps`, `worker`, `packages/com`은 새 프로젝트 생성과 런타임에 필요한 핵심 구조라 보존한다.
- `cli/dist/index.js`는 CLI 실행에 필요한 빌드 산출물이라 보존한다.
- `cli/create-hanbang-saas-*.tgz`는 `npm pack` 생성물이므로 커밋하지 않는다.
- `.DS_Store`, `history.jsonl`, 생성 이미지 출력물은 커밋하지 않는다.
- 문서 중복은 현재 기준 문서만 남기고 오래된 이동 안내 문서는 제거한다.
