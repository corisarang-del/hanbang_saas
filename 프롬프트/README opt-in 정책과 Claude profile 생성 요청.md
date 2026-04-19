# README opt-in 정책과 Claude profile 생성 요청

사용자 입력:

> 2. npm publish 전 .claude opt-in 정책을 README에 더 짧게 노출
>   3. Claude용 hanbanglabs/profiles/claude 실제 구조 생성
>
> 다른컴퓨터에서 할시 node.js 20+, pnpm, git, npm global bin이 path에 잡히게 하고 wrangler login 환경설정도 해주기

처리 요약:

- README에 Codex 기본 scaffold와 `.claude/` opt-in 정책을 추가했다.
- 다른 컴퓨터 실행 준비 조건과 Wrangler 로그인 절차를 추가했다.
- Claude용 HanBanglabs profile 실제 디렉토리와 최소 command/agent/skill 구조를 생성했다.
- `--include-claude` 시 Claude profile도 생성 프로젝트에 복사되도록 CLI를 갱신했다.
