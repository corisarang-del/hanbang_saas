# octoworkers 분석 → 세팅 → 배포 프롬프트 모음

작성시각: 2026-04-13

---

## 프롬프트 1: 레포 클론 및 분석

```
https://github.com/johunsang/octoworkers 이걸 현재 폴더에 클론해주고
완벽 100% 분석하고 어떻게 사용하는지 가이드까지 research.md 파일에 기록
```

**결과**: `research.md` 생성 (API 목록, DB 스키마, 인증 모드, 바인딩, 테마 시스템, 사용 가이드 전체 정리)

---

## 프롬프트 2: 프로젝트 실행

```
이 프로젝트 폴더에서 실행시켜줘
```

**결과**: pnpm install → .dev.vars 생성 → DB 마이그레이션 → pnpm dev 실행
**발생한 문제**: `worker/public` 디렉토리 없음 → 수동 생성으로 해결

---

## 프롬프트 3: 쿠키 에러 해결

```
(자동 감지) worker dev: Error: __Host- Cookie must have Secure attributes
```

**결과**: `service.ts`에서 HTTPS/HTTP에 따라 쿠키 prefix 동적 분기

---

## 프롬프트 4: 어드민 404 에러

```
admin 클릭하니 404 에러가 뜬다
```

**결과**: `url.ts`에서 localhost일 때 `http://localhost:5174` 직접 반환으로 수정

---

## 프롬프트 5: GitHub 로그인 404 에러

```
admin에서 github 로그인할려하니 404에러가 뜬다
```

**결과**: `LoginScreen.tsx`에 이메일/비밀번호 로그인 폼 추가. `.dev.vars`에 로컬 계정 설정

---

## 프롬프트 6: docs 기반 자동 세팅

```
docs폴더의 사용법 보고 자동세팅해줘
```

**결과**:
- Cloudflare 로그인 확인 (`cori3@nate.com`)
- D1 prod/staging 생성, KV 생성
- `wrangler.jsonc` Account ID/D1 ID/KV ID/이메일 업데이트
- 원격 D1 마이그레이션 (prod + staging)
- `pnpm build` + Workers 시크릿 설정
- Production/Staging 배포 완료

---

## 프롬프트 7: 랜딩페이지 제작 방법

```
이 옥토워커스 보일러플레이트를 예를들어 랜딩페이지를 만들려고 할때
어떤식으로 해야되는지 알려줘
```

**결과**: 7단계 가이드 작성 (어드민 콘텐츠 편집 → App.tsx 수정 → 컴포넌트 수정 → 섹션 추가 → 스타일 변경 → API 연동 → 배포)

---

## 프롬프트 8: 다른 프로젝트에서 사용하는 법

```
그럼 다른 프로젝트 폴더에서 이 옥토워커스 보일러플레이트를 쓸려면
어떻게 해야되는지 설명해줘
```

**결과**: 방법 A (CLI 자동세팅), 방법 B (수동 복사) 두 가지 설명

---

## 프롬프트 9: GitHub 레포로 공개

```
이 옥토워커스 플레이트를 hanbang_saas로 이름바꿔서 내 깃헙에 올리고 싶다.
그래서 그걸 클론해서 cli 실행시키면 지금처럼 똑같이 실행되게끔 하고싶어.
```

**결과**:
- `wrangler.jsonc` 개인 ID 플레이스홀더로 초기화
- `.gitignore` 수정 (cli/dist 포함)
- `node cli/build.js` → CLI dist 빌드
- `gh repo create hanbang_saas` → push 완료
- 검증: 클론 후 `node cli/dist/index.js` 동작 확인

---

## 효과적인 프롬프트 패턴 (재사용 가능)

### 분석 요청
```
[GitHub URL]을 클론하고 100% 분석해서 사용 가이드를 [파일명]에 정리해줘
```

### 실행 요청
```
이 프로젝트를 실행시켜줘
```
→ Claude가 알아서 install → .env → migrate → dev 순으로 진행

### 에러 해결
별도 요청 없이도 서버 로그 모니터링 중 에러를 자동 감지해서 수정

### 자동 세팅
```
docs 폴더의 사용법 보고 자동세팅해줘
```
→ 문서를 읽고 필요한 모든 Cloudflare 리소스 생성 + 배포까지 진행
