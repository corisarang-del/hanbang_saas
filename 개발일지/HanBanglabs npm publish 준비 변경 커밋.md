# HanBanglabs npm publish 준비 변경 커밋

- `create-hanbang-saas` publish 전 점검, HanBanglabs core 스킬 통합, Claude opt-in profile 작업을 커밋하기 위해 변경 범위를 확인했다.
- 실제 구현 저장소는 `/Users/apple/Desktop/coding/hanbang/octoworkers`이고 원격은 `https://github.com/corisarang-del/hanbang_saas.git`이다.
- `cli/create-hanbang-saas-0.1.0.tgz`는 `npm pack` 검증 산출물이므로 커밋 대상에서 제외한다.
- 커밋 전 검증으로 이미 `pnpm test`, `pnpm check`, `pnpm build`, `npm pack --dry-run`, `npm pack`을 통과했다.
