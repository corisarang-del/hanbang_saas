---
name: forge
description: 아이디어→기획→리뷰→명세→빌드→자가개선 풀 파이프라인 오케스트레이터. /eureka·/neurion 브레인스토밍 → /socrates 심층기획 → /council 리뷰 → /screen-spec·/tasks-generator 명세 → /auto-orchestrate 또는 /harness 빌드 → /autoresearch 자가개선.
---

> **HanBanglabs Codex profile**: 이 core 스킬은 한방SaaS의 Codex 작업 흐름용으로 동봉된다. 새 Codex 작업 상태는 `.codex` 기준으로 만들고, 원문 references 안의 Claude 전용 표현은 향후 별도 Claude 프로필에서 정리할 레거시 문맥으로만 해석한다.


# Forge: 풀 파이프라인 오케스트레이터

> "대장간에서 아이디어를 단련하여 완성품으로 만든다."
> 브레인스토밍부터 자가개선까지, 6단계를 하나의 파이프라인으로 엮는다.

---

## Pipeline Context

| 항목 | 내용 |
|------|------|
| **파이프라인 위치** | 최상위 오케스트레이터 — 모든 기획/빌드 스킬을 순차 호출 |
| **입력 소스** | 사용자 아이디어 (1문장~상세 기획) |
| **출력 대상** | 완성된 앱 + forge-report.md |
| **호출 스킬** | eureka, neurion, socrates, council, screen-spec, tasks-generator, auto-orchestrate, harness, autoresearch |

---

## 활성화 트리거

- `/forge` 명령 입력 시
- `/forge "소셜 독서 앱 만들어줘"` (프롬프트와 함께)

---

## 핵심 워크플로우

### Phase 0: 진입점 — 아이디어 구체화

AskUserQuestion:
```json
{
  "questions": [{
    "question": "어떤 단계에서 시작할까요?",
    "header": "시작 지점",
    "options": [
      {"label": "아이디어 브레인스토밍부터", "description": "/eureka(AI 재귀) 또는 /neurion(협업 브레인스토밍)으로 시작"},
      {"label": "기획부터 (아이디어 있음)", "description": "바로 /socrates 심층 기획으로 진행"},
      {"label": "명세부터 (기획 완료)", "description": "docs/planning/ 존재 시 /screen-spec부터"},
      {"label": "빌드부터 (명세 완료)", "description": "docs/planning/06-tasks.md 존재 시 바로 빌드"}
    ],
    "multiSelect": false
  }]
}
```

**선택별 동작:**

- "브레인스토밍부터" → AskUserQuestion으로 eureka vs neurion 선택 → 해당 Skill 호출 → 완료 후 Phase 1로
- "기획부터" → Phase 1로
- "명세부터" → Phase 3으로
- "빌드부터" → Phase 4로

### Phase 1: 심층 기획 — /socrates v2

```
Skill({ skill: "socrates" })
```

소크라테스 v2가 10개 명확성 차원으로 40-50개 질문을 진행한다.
완료 시 9개 기획 문서(docs/planning/01~09)가 생성된다.

**⚠️ 컨텍스트 관리**: socrates가 긴 대화를 소비하므로, 완료 후 핸드오프 파일 저장을 권장.

### Phase 2: 기획 리뷰 — /council v2 (선택)

AskUserQuestion:
```json
{
  "questions": [{
    "question": "기획 리뷰를 받으시겠어요?\n\nCTO/UX/Security 3명의 AI 리뷰어가 기획을 검토합니다.",
    "header": "기획 리뷰",
    "options": [
      {"label": "리뷰 받기 (권장)", "description": "3명의 전문가 관점에서 기획 검토 (10-15분)"},
      {"label": "건너뛰기", "description": "바로 명세 생성으로 진행"}
    ],
    "multiSelect": false
  }]
}
```

- "리뷰 받기" → Skill({ skill: "council" }) → council-report.md 생성 → 수정 필요 시 사용자 확인
- "건너뛰기" → Phase 3으로

### Phase 3: 명세 생성 — /screen-spec + /tasks-generator

```
// 순차 실행 (screen-spec 출력이 tasks-generator 입력)
Skill({ skill: "screen-spec" })
// screen-spec 완료 확인 후
Skill({ skill: "tasks-generator" })
```

출력:
- `specs/screens/*.yaml` — 화면별 상세 명세
- `specs/domain/resources.yaml` — 도메인 리소스
- `docs/planning/06-tasks.md` — 태스크 구조

### Phase 4: 빌드 — 사용자 선택

AskUserQuestion:
```json
{
  "questions": [{
    "question": "빌드 방식을 선택해주세요:",
    "header": "빌드 방식",
    "options": [
      {"label": "/auto-orchestrate (구조화 TDD)", "description": "tasks.md 기반 Phase별 TDD 빌드. 품질 게이트 5단계. 안정적."},
      {"label": "/harness (eval 루프)", "description": "spec 기반 빌드 + 브라우저 QA 피드백 루프. 사이클 수/품질 기준 설정 가능."},
      {"label": "건너뛰기", "description": "빌드 없이 기획/명세만 완료"}
    ],
    "multiSelect": false
  }]
}
```

- "/auto-orchestrate" → Skill({ skill: "auto-orchestrate" })
- "/harness" → Skill({ skill: "harness" }) (harness v2가 사이클수/임계값 질문)
- "건너뛰기" → Phase 6으로

### Phase 5: 자가개선 — /autoresearch (선택)

빌드 완료 후:

AskUserQuestion:
```json
{
  "questions": [{
    "question": "자동 품질 개선을 실행할까요?\n\nautoresearch가 코드를 반복적으로 개선합니다.",
    "header": "자가개선",
    "options": [
      {"label": "에러 자동 수정 (/autoresearch fix)", "description": "Build→Type→Test→Lint 순서로 에러 자동 수정"},
      {"label": "보안 감사 (/autoresearch security)", "description": "OWASP Top 10 + STRIDE 자율 보안 감사"},
      {"label": "프론트엔드 QA (/autoresearch-frontend)", "description": "Chrome MCP로 UI 자동 테스트 + 개선 루프"},
      {"label": "건너뛰기", "description": "빌드 결과 그대로 완료"}
    ],
    "multiSelect": false
  }]
}
```

선택에 따라 해당 autoresearch 서브커맨드 실행.

### Phase 6: 최종 리포트

```markdown
# Forge Report

## Pipeline Summary
- **시작**: {시작 시간}
- **완료**: {완료 시간}
- **경로**: {실행된 스킬 목록}

## 생성된 산출물
- docs/planning/01-09 (기획 문서 9개)
- council-report.md (기획 리뷰)
- specs/screens/*.yaml (화면 명세)
- docs/planning/06-tasks.md (태스크 구조)
- 소스 코드 (빌드 결과)

## 품질 메트릭
- 소크라테스 질문 수: {N}개
- 최종 Ambiguity Score: {score}
- Council 평균 점수: {score}/10
- 빌드 사이클: {N}회
- Evaluator 최종 점수: {score}/10

## 다음 단계 제안
- /autoresearch 추가 개선
- /code-review 코드 리뷰
- 배포 준비
```

Write to `docs/forge-report.md`.

---

## 제약 조건

### ✅ MUST DO
- 모든 Phase 전환점에서 AskUserQuestion으로 사용자 선택권 제공
- 각 Skill 호출 전 TaskCreate로 진행 상황 추적
- Phase 건너뛰기 항상 허용 (강제 진행 금지)
- 핸드오프 파일 생성 (세션 분리 시 컨텍스트 보존)

### ⛔ MUST NOT DO
- 사용자 동의 없이 빌드 시작 금지
- 스킬 호출 실패 시 조용히 넘어가지 말 것 (에러 보고 필수)
- auto-orchestrate와 harness 동시 실행 금지

---

## 참조 라우팅

| Topic | Reference | Load When |
|-------|-----------|-----------|
| 파이프라인 흐름도 | references/pipeline-flow.md | 전체 흐름 이해 필요 시 |
| 결정 포인트 | references/decision-points.md | Phase 전환 시 |

---

## 빠른 시작

```bash
# 풀 파이프라인 (처음부터)
/forge

# 프롬프트와 함께
/forge "소셜 독서 앱 만들어줘"

# 기획 완료 상태에서
/forge  → "명세부터" 선택
```
