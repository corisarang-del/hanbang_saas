# create-hanbang-saas 임시 scaffold 검증과 HanBanglabs 정리 요청

사용자 입력:

> . create-hanbang-saas를 실제 임시 프로젝트에 한 번 실행해서 대화형 scaffold 결과까지 확인하기
>   2. hanbanglabs core 스킬 중 한방SaaS에 안 맞는 Claude Code 잔여 문구를 점진적으로 Codex/한방 기준으로 정리
>      하기
>   3. npm 배포용으로 create-hanbang-saas 패키지에 scaffold source 포함 전략까지 잡기
>
> 그런데 2번은 일단 코덱스용 한방으로 할건데 클로드용으로도 나중에 따로 만들거니 그거 염두에 두고 정리

처리 요약:

- `--scaffold-only`로 실제 임시 프로젝트 scaffold를 검증할 수 있게 했다.
- HanBanglabs core 스킬을 Codex용 한방 프로필로 정리하되, Claude용 별도 프로필 분리 여지를 문서에 남겼다.
- npm pack 시 scaffold source를 `template`으로 포함하고 pack 이후 정리하는 전략을 구현했다.
