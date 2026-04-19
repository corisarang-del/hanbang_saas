# npm publish 점검과 AI 뉴스 게시판 가이드 요청

사용자 입력:

> 실제 npm publish 전 패키지명/버전/README 최종 점검
>   2. --include-claude 결과의 .claude/commands를 HanBanglabs profile commands와 동기화
>
> 지금까지 한 내용들을 관련문서에 추가로 업데이트 및 가이드문서를 더 쉽고 명령어 입력및 순서, 흐름도, 어떤 프롬프트를 넣어야되는지까지도 예시를 들어서 추가 업데이트. 예를 들면 ai뉴스나 정보, 소식, 게시판기능이 있는 사이트

처리 요약:

- npm publish 전 점검용 CLI README와 docs/18 가이드를 추가했다.
- AI 뉴스 정보 게시판 사이트 예시 가이드를 docs/19로 추가했다.
- `.claude/commands`를 HanBanglabs Claude profile commands와 동기화했다.
- package name registry 조회, 테스트, 타입 체크, 빌드, npm pack까지 확인했다.
