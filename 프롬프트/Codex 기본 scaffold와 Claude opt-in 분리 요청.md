# Codex 기본 scaffold와 Claude opt-in 분리 요청

사용자 입력:

> 1. 코덱스패키지에서는 코덱스만 설치하는데 .cluade/를 원할때만 기본 포함
> 2번, 3번 실행. 그런데 다른 컴퓨터나 다른 폴더, 다른프로젝트에서도 실행되는지 알려줘.

처리 요약:

- 기본 scaffold는 Codex용 파일만 포함하고 `.claude/`는 제외하도록 변경했다.
- `--include-claude` 옵션을 추가해서 Claude Code용 파일을 원할 때만 포함하게 했다.
- npm tarball 실제 생성, 전역 설치, repo 밖 `/tmp` 실행까지 검증했다.
- Claude용 HanBanglabs 별도 프로필 분리 계획을 문서화했다.
