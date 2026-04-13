# octoworkers 클론 → 로컬 세팅 → Cloudflare 배포

작성시각: 2026-04-13

---

## 해결하고자 한 문제

johunsang/octoworkers 보일러플레이트를 분석하고 로컬에서 완전히 실행 가능한 상태로 세팅한 뒤, Cloudflare Workers에 실제 배포까지 완료한다.

---

## 진행 순서

### 1. 레포 클론 및 분석

- `git clone https://github.com/johunsang/octoworkers` → `repo/` 폴더에 클론
- `README.md`, `CLAUDE.md`, `AGENTS.md`, 전체 폴더 구조 분석
- `research.md` 파일에 완전 분석 결과 정리 (API 목록, DB 스키마, 인증 모드, 바인딩, CI/CD, 테마 시스템)

### 2. 로컬 개발 환경 세팅

- `pnpm install` 완료
- `worker/.dev.vars` 생성 (`.dev.vars.example` 복사)
- `pnpm --filter @octoworkers/worker db:migrate:local` → 10개 마이그레이션 적용
- `worker/public/` 디렉토리 생성 (Vite 빌드 전 wrangler가 요구)
- `pnpm dev` 실행 → Landing:5173, Admin:5174, Worker:8787

### 3. 버그 수정

#### 버그 1: `__Host-` 쿠키 에러
- **원인**: `__Host-` prefix 쿠키는 브라우저 스펙상 `Secure` 속성 필수. 로컬 HTTP에서 동작 불가
- **해결**: `worker/src/biz/aut/service.ts` 수정 — HTTPS면 `__Host-` prefix, HTTP(로컬)면 prefix 없는 쿠키명 사용

#### 버그 2: 어드민 URL 404
- **원인**: 랜딩(5173)의 Admin 링크가 `/admin` 경로를 반환 → Vite가 모르는 경로라 404
- **해결**: `apps/landing/src/com/url.ts` 수정 — localhost이면 `http://localhost:5174` 로 직접 이동

#### 버그 3: 어드민 GitHub 로그인 404
- **원인**: `.dev.vars`의 `GITHUB_CLIENT_ID=replace-me`로 OAuth 실패. 로그인 화면에 비밀번호 폼 없음
- **해결**: `apps/admin/src/biz/aut/components/LoginScreen.tsx`에 이메일/비밀번호 폼 추가

### 4. 로컬 인증 세팅

- `.dev.vars`에 로컬 전용 계정 설정
  - `ADMIN_LOGIN_EMAIL=admin@local.dev`
  - `ADMIN_LOGIN_PASSWORD=admin1234`
  - `ADMIN_ACCESS_MODE=session`
  - `ADMIN_ALLOWED_EMAILS=admin@local.dev`
- 로그인 화면에 로컬 계정 힌트 표시 추가

### 5. Cloudflare 배포 세팅

- `npx wrangler login` → `cori3@nate.com` 계정 인증
- Cloudflare 이메일 인증 완료 (Workers 배포 필수 조건)
- 리소스 생성:
  - D1 prod: `octoworkers` → `e3fe8cc8-3c7c-46a2-a93e-5bb0332f4f5d`
  - D1 staging: `octoworkers-staging` → `76a54c14-3dfb-41a4-bf5b-76b144a672f2`
  - KV: `APP_KV` → `87233996f131440a89eeea5420d245a3`
- `wrangler.jsonc` 업데이트 (Account ID, D1 ID, KV ID, 이메일)
- 원격 D1 마이그레이션 (prod + staging) 완료
- `pnpm build` → 프론트엔드 빌드
- Workers 시크릿 설정: `ADMIN_LOGIN_PASSWORD`, `ADMIN_JWT_SECRET`
- `wrangler deploy` → Production 배포

### 6. hanbang_saas로 GitHub 배포

- `wrangler.jsonc` 개인 ID → 플레이스홀더로 초기화
- `.gitignore` 수정: `dist` → `apps/*/dist`, `worker/dist` (cli/dist 포함 허용)
- CLI 빌드: `node cli/build.js` → `cli/dist/index.js` 생성
- GitHub 레포 생성: `hanbang_saas` (public)
- `git push` 완료

---

## 해결된 것

- 로컬 개발 환경 완전 동작 (3개 서버)
- 어드민 비밀번호 로그인 동작
- Cloudflare Production/Staging 배포 완료
- hanbang_saas GitHub 레포 공개

## 해결 안 된 것 / 남은 작업

- 커스텀 도메인 연결 (`wrangler.jsonc` routes 주석 해제 필요)
- GitHub OAuth 로컬 설정 (실제 GitHub OAuth App 등록 필요)
- Cloudflare Images, Resend 이메일, Vectorize 미설정 (선택 기능)
- CI/CD GitHub Actions 시크릿 미등록 (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`)
