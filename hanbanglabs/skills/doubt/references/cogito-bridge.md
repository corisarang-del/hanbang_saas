# Cogito Bridge: /cogito ↔ /doubt 연동 프로토콜

> `/cogito`는 경량 코기토 추출 스킬이고,
> `/doubt`는 풀스케일 데카르트 기획 스킬이다.
> 두 스킬의 코기토 출력은 호환 가능하며, 중복 작업을 방지한다.

---

## 1. 연동 시나리오

### 시나리오 A: /cogito 먼저 실행 → /doubt 이어서

```
/cogito 실행
    ↓
cogito-statement.md 생성
    ↓
/doubt 실행
    ↓
Phase 0에서 cogito-statement.md 발견
    ↓
"기존 코기토가 있습니다. 활용하시겠습니까?"
    ↓
┌─ Yes → Phase 2 스킵 (코기토 검증만 수행)
│       → Phase 0.5 + 1은 여전히 실행 (가정 해체는 필수)
│       → Phase 3부터 기존 코기토 기반 연역
│
└─ No  → 새로운 코기토 도출 (Phase 2 정상 실행)
         → 기존 cogito-statement.md 무시
```

### 시나리오 B: /doubt 먼저 실행 (cogito-statement.md 없음)

```
/doubt 실행
    ↓
Phase 0에서 cogito-statement.md 미발견
    ↓
Phase 0.5 → Phase 1 → Phase 2 정상 진행
    ↓
Phase 2에서 코기토 확정 시
    ↓
cogito-statement.md를 Side Effect로 생성
    ↓
다른 스킬에서 활용 가능
```

### 시나리오 C: /doubt 먼저 → /cogito 나중 (불필요)

```
/doubt 완료 후 cogito-statement.md 이미 존재
    ↓
/cogito 실행 시
    ↓
"이미 /doubt에서 코기토가 도출되었습니다.
 재검증하시겠습니까?"
    ↓
Yes → /cogito의 5 Layer 의심으로 재검증
No  → 기존 코기토 유지
```

---

## 2. cogito-statement.md 포맷 호환성

### /cogito 출력 형식

```markdown
# Cogito Statement

## Core Cogito
나는 [순수 의도]를 원한다.

## Five Layers Survived
- Layer 5 (도구): [소각/생존 결과]
- Layer 4 (아키텍처): [소각/생존 결과]
- Layer 3 (기술): [소각/생존 결과]
- Layer 2 (기능): [소각/생존 결과]
- Layer 1 (문제): [소각/생존 결과]

## Reconstruction Principles
- [연역 원칙 1]
- [연역 원칙 2]

## Generated At
- skill: cogito
- date: YYYY-MM-DD
- session_id: xxx
```

### /doubt Phase 2 출력 형식

```markdown
# Cogito Statement

## Core Cogito
나는 [순수 의도]를 원한다, 왜냐하면 [자기발생 이유], 실현되면 [변화].

## Cogito Triad
- Intentio Pura: [순수 의도]
- Autogenesis: [자기발생 검증]
- Urgentia: [긴급성 답변]

## Assumption Inventory Summary
- Total: {N}개
- Burned (x): {N}개
- Suspended (?): {N}개
- Survived (!): {N}개

## Five Layer Doubt Results
- Layer 5 (도구): [결과]
- Layer 4 (아키텍처): [결과]
- Layer 3 (기술): [결과]
- Layer 2 (기능): [결과]
- Layer 1 (문제): [결과]

## Generated At
- skill: doubt
- phase: 2 (Cogito)
- date: YYYY-MM-DD
- certainty_score: {Uncertainty 값}
```

### 호환성 매핑

| /cogito 필드 | /doubt 필드 | 변환 |
|-------------|------------|------|
| Core Cogito | Core Cogito | 직접 호환 (doubt는 Triad 추가) |
| Five Layers Survived | Five Layer Doubt Results | 동일 구조 |
| Reconstruction Principles | Deduction Trail (Phase 3) | doubt에서 확장 |
| (없음) | Assumption Inventory | doubt 고유 |
| (없음) | Cogito Triad | doubt 고유 (더 깊은 검증) |

---

## 3. /cogito 코기토를 /doubt에서 활용할 때

### 검증 프로세스 (Phase 2 스킵 시)

```
/cogito의 코기토를 그대로 수용하지 않는다.
/doubt의 악마적 검증을 간소화하여 적용한다:

검증 질문 3개:
1. "이 코기토가 Phase 0.5의 가정 해체를 통과하는가?"
   → 가정 목록과 교차 검증
   → 소각된 가정과 충돌하면 코기토 재검토

2. "이 코기토의 Cogito Triad를 채울 수 있는가?"
   → 순수 의도 / 자기발생 / 긴급성 확인
   → 하나라도 불명확하면 Phase 2 진입

3. "이 코기토에서 기능을 연역할 수 있는가?"
   → 시험적으로 2-3개 기능 연역 시도
   → 연역 불가하면 코기토 수정 필요
```

### 스킵 후에도 반드시 수행하는 것

```
- Phase 0.5 (악마의 심문) — 가정 해체는 필수
- Phase 1 (체계적 의심) — 5계층 의심은 필수
- Cogito Triad 보완 — /cogito에는 없는 3요소 추가
- Certainty Score 계산 — 코기토 명확성 차원 반영
```

---

## 4. /doubt → 다음 스킬 핸드오프

### /screen-spec 으로 핸드오프

```json
{
  "source_skill": "doubt",
  "cogito_statement": "나는 [X]를 원한다, 왜냐하면 [Y], 실현되면 [Z]",
  "deduction_chain": {
    "cogito": "...",
    "problems": ["..."],
    "features": [
      {"name": "...", "deduction_trail": "코기토→문제→기능", "necessity": "필연적"}
    ],
    "rejected_features": [
      {"name": "...", "reason": "코기토와 무관"}
    ]
  },
  "screens": ["..."],
  "tech_stack": "...",
  "certainty_score": 0.12,
  "output_files": [
    "docs/planning/01-prd.md",
    "docs/planning/06-screens.md"
  ]
}
```

### /tasks-generator 로 핸드오프

```json
{
  "source_skill": "doubt",
  "planning_docs": "docs/planning/",
  "cogito_chain": "docs/planning/08-cogito-chain.md",
  "doubt_audit": "docs/planning/09-doubt-audit.md",
  "deduction_validated": true
}
```

---

## 5. 추천 경로 의사결정 트리

### 언제 /cogito를 먼저 추천하는가?

```
사용자가:
├─ "빠르게 핵심만 잡고 싶어요"
│  → /cogito 추천 (20-30분)
│  → 필요하면 /doubt로 확장
│
├─ "코드 작성 전 의도만 확인하고 싶어요"
│  → /cogito 추천 (코드 연역에 특화)
│
└─ "이미 아이디어가 명확해요"
   → /cogito 추천 (검증만 하면 됨)
```

### 언제 /doubt를 직접 추천하는가?

```
사용자가:
├─ "처음부터 끝까지 기획하고 싶어요"
│  → /doubt 직접 (풀스케일, 9개 문서)
│
├─ "전제부터 의심하고 싶어요"
│  → /doubt 직접 (악마의 심문 포함)
│
├─ "기획 문서가 필요해요"
│  → /doubt 직접 (/cogito는 문서 미생성)
│
└─ "팀에 공유할 PRD/TRD가 필요해요"
   → /doubt 직접 (9개 문서 산출)
```

### 언제 /socrates를 대신 추천하는가?

```
사용자가:
├─ "넓게 탐색하고 싶어요" (Bottom-up)
│  → /socrates 추천 (귀납적 접근)
│
├─ "아직 아이디어가 모호해요"
│  → /socrates 추천 (모호성 해소에 강점)
│
└─ "의심보다는 발견이 필요해요"
   → /socrates 추천 (호기심 기반)

대비:
├─ "깊이 파고 싶어요" (Top-down)
│  → /doubt 추천 (연역적 접근)
│
└─ "확실한 것만 남기고 싶어요"
   → /doubt 추천 (의심 기반)
```

---

## 6. 주의사항

```
1. /cogito의 코기토를 /doubt에서 무비판적으로 수용하지 않는다
   → 항상 가정 해체(Phase 0.5+1)는 실행
   → 코기토 검증(3개 질문)은 실행

2. /doubt의 코기토가 /cogito의 코기토와 다를 수 있다
   → /doubt는 더 깊은 의심을 거치므로 코기토가 변형될 수 있음
   → 변형 시 새 cogito-statement.md로 덮어쓰기

3. 두 스킬을 동시에 실행하지 않는다
   → 하나의 세션에서 하나의 기획 스킬만 사용
   → 연속 사용 시 반드시 새 세션 권장
```
