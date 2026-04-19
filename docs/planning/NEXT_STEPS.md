# Next Steps

이 파일은 clone 또는 scaffold 이후 구현으로 바로 들어가지 않게 막는 반자동 planning 안내다.

## 시작 명령

```bash
pnpm plan:start
```

위 명령은 Codex에 붙여넣을 `socrates -> doubt -> screen-spec -> tasks-generator` 시작 프롬프트를 출력한다.

## 구현 전 필수 게이트

새 제품, 새 앱, 새 도메인 기능은 아래 산출물이 생기기 전까지 구현하지 않는다.

1. `docs/planning/00-project-brief.md`
2. Socrates 질문 답변
3. `docs/planning/01-prd.md`부터 `09-personas.md`
4. `doubt` 검증
5. `screen-spec` 산출물
6. `tasks-generator` 산출물
7. 실패 테스트

## Codex에 붙여넣을 기본 프롬프트

```text
hanbanglabs/skills/socrates 흐름으로 이 프로젝트를 기획해줘.

코드는 아직 구현하지 말고 Socrates 질문을 먼저 진행해줘.
답변이 충분히 쌓이면 docs/planning/01-prd.md부터 09-personas.md까지 생성해줘.
그 다음 hanbanglabs/skills/doubt 흐름으로 기획 전제, 개인정보, 보안, 비즈니스 리스크를 검증해줘.
doubt 검증 이후에는 기존 방식대로 screen-spec으로 specs/domain/resources.yaml과 specs/screens/*.yaml을 만들고, tasks-generator로 TDD 구현 태스크를 만들어줘.
```
