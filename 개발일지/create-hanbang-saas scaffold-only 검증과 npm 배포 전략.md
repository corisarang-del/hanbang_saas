# create-hanbang-saas scaffold-only 검증과 npm 배포 전략

- `create-hanbang-saas`에 `--scaffold-only` 옵션을 추가했다.
- `--scaffold-only`는 Cloudflare 로그인, 의존성 설치, 리소스 생성, 마이그레이션, 배포를 건너뛰고 파일 복사와 HanBanglabs core vendoring까지만 실행한다.
- 실제 임시 프로젝트 `/tmp/hanbang-scaffold-check-pty`에 대화형 scaffold를 실행해서 242개 파일 생성과 HanBanglabs core 스킬 18개 포함을 확인했다.
- npm 배포 시 scaffold source가 빠지지 않도록 `cli/package.json`의 `files`에 `template`을 포함했다.
- `prepack`에서 repo 루트 원본을 `cli/template`로 만들고, `postpack`에서 생성 산출물을 정리하도록 `prepare-template.cjs`, `clean-template.cjs`를 추가했다.
- HanBanglabs core 스킬의 상단 안내 문구를 Codex용 한방 프로필 기준으로 통일했다.
- references 안의 Claude 계열 표현은 향후 별도 Claude용 HanBanglabs 프로필을 위한 레거시 문맥으로 남긴다는 기준을 문서화했다.
- TDD로 `--scaffold-only` 옵션 파싱, packaged template source 해석, npm package files/prepack/postpack 계약 테스트를 먼저 실패시킨 뒤 구현했다.

검증:

- `pnpm --filter @hanbang-saas/worker test test/cli-replacement.test.ts`
- `node cli/dist/index.js --scaffold-only` 실제 대화형 임시 scaffold 실행
- `npm pack --dry-run`
