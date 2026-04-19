# Build-Eval 루프 제어 프로토콜

> 하네스 오케스트레이터의 Build → Eval → Feedback 루프 상세 제어 규칙.

---

## 루프 구조

```
cycle = 1
max_cycles = 3 (rubric.json에서 설정 가능)

while cycle <= max_cycles:
    builder.run(spec, features, rubric, feedback[cycle-1])
    scores = evaluator.run(rubric, features, impl_map)

    if scores.pass:
        break  # 성공!

    cycle += 1

if cycle > max_cycles:
    # 최선 결과로 종료
    best_cycle = max(cycles, key=lambda c: c.overall_score)
    report(best_cycle)
```

---

## 사이클별 전략

### 사이클 1: 전체 구현

- 모든 P0 기능 구현
- 가능한 한 많은 P1 기능 구현
- P2는 시간이 남으면

### 사이클 2: BLOCKING 수정 + 보완

- feedback-1.md의 BLOCKING issues 전부 수정
- NON-BLOCKING issues 중 점수 향상 기대되는 것 수정
- 미완성 P1 기능 완성

### 사이클 3: 마무리

- feedback-2.md의 남은 issues 수정
- 전체적 품질 다듬기
- 이 사이클에서도 통과 못하면 최선 결과로 종료

---

## 판정 규칙

### PASS 조건

```
모든 rubric 기준의 점수 >= 해당 기준의 임계값
```

### FAIL 후 계속 여부

```
if any(criterion.score < criterion.threshold):
    if cycle < max_cycles:
        continue  # 다음 사이클
    else:
        stop  # 최선 결과로 종료
```

### 조기 종료 조건

```
# 점수가 악화되면 조기 종료
if cycle >= 2:
    if scores[cycle].overall < scores[cycle-1].overall:
        warn("점수가 악화되었습니다. 이전 사이클이 더 나을 수 있습니다.")
        # 단, 자동 종료는 하지 않음 (사용자가 판단)
```

---

## 상태 전이 다이어그램

```
INIT → PLANNING → PLAN_COMPLETE
                        ↓
                   BUILDING → BUILD_COMPLETE
                        ↓
                   EVALUATING → EVAL_COMPLETE
                        ↓
                   ┌─ PASS ─→ COMPLETE
                   └─ FAIL ─→ cycle < max? → BUILDING
                              cycle >= max? → BEST_EFFORT
```

---

## 핸드오프 (루프 완료 후)

```json
{
  "context_summary": {
    "project_name": "...",
    "user_prompt": "...",
    "final_score": 8.0,
    "cycles_completed": 2,
    "features_implemented": 10,
    "features_total": 12
  },
  "completed_skill": "harness",
  "output_files": [
    "docs/harness/final-report.md",
    "docs/harness/spec.md",
    "docs/harness/implementation-map.json"
  ],
  "next_options": [
    "/autoresearch-frontend (UI 반복 개선)",
    "/auto-orchestrate (구조화된 추가 개발)",
    "/audit (보안 감사)"
  ]
}
```

이 핸드오프는 `.claude/handoffs/handoff-{TIMESTAMP}.json`에 저장된다.

---

## 비용 추적

각 Agent 호출 완료 시 토큰 사용량을 기록:

```json
{
  "cycle": 1,
  "planner_tokens": 5000,
  "builder_tokens": 150000,
  "evaluator_tokens": 30000,
  "total_tokens": 185000,
  "estimated_cost": "$42"
}
```

harness-state.json에 누적 기록하여 final-report에 포함.
