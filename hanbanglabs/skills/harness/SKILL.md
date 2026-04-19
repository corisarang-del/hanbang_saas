---
name: harness
description: >
  Socrates(기획) → Builder(구현) → Evaluator(QA) 3-에이전트 하네스 아키텍처.
  사용자 프롬프트로 /socrates 기획을 실행한 뒤, Build-Eval 피드백 루프로 앱을 자율 생성.
  기존 socrates 기획 파이프라인의 품질 + 하네스의 자율 빌드/QA를 결합.
trigger: >
  "/harness", "하네스 실행", "앱 만들어줘",
  "풀스택 앱 자동 생성", "하네스로 빌드"
allowed-tools: Read, Write, Glob, Grep, Bash, Agent, Skill
---

> **HanBanglabs Codex profile**: 이 core 스킬은 한방SaaS의 Codex 작업 흐름용으로 동봉된다. 새 Codex 작업 상태는 `.codex` 기준으로 만들고, 원문 references 안의 Claude 전용 표현은 향후 별도 Claude 프로필에서 정리할 레거시 문맥으로만 해석한다.


# Harness — Socrates + Builder + Evaluator 통합 오케스트레이터

> **영감**: [Anthropic Harness Architecture](https://www.anthropic.com/engineering/harness-architecture)
> "세 가지 에이전트(플래너, 생성기, 평가기)로 구성된 아키텍처"
>
> **차별점**: 블로그의 경량 Planner 대신 **검증된 /socrates 기획** 사용.
> socrates의 21개 질문으로 사용자 의도를 정확히 파악한 뒤,
> harness-builder와 harness-evaluator의 Build-Eval 루프로 자율 구현.

---

## Pipeline Context

| 항목 | 내용 |
|------|------|
| **파이프라인 위치** | 하네스 파이프라인 전체 (오케스트레이터) |
| **입력** | 사용자의 프롬프트 (짧든 길든) |
| **출력** | 완성된 풀스택 앱 + `docs/harness/final-report.md` |
| **하위 스킬** | `/socrates`, `harness-builder`, `harness-evaluator` |

---

## 기존 파이프라인과의 관계

```
[기존 파이프라인]                     [하네스 파이프라인 (이 스킬)]
socrates (기획)                      socrates (기획) ← 동일!
    ↓                                    ↓
screen-spec (화면 명세)              rubric 생성 + features 변환
    ↓                                    ↓
tasks-generator (TASKS.md)           harness-builder (spec 기반 연속 빌드)
    ↓                                    ↓
auto-orchestrate (Phase/Task)        harness-evaluator (브라우저 QA)
                                         ↓
                                     Build-Eval 피드백 루프 (최대 3회)
```

**핵심 차이**: 기존 파이프라인은 TASKS.md로 세분화 후 구조적 실행.
하네스는 socrates 기획 문서를 기반으로 builder가 자유형 연속 빌드 후 evaluator가 결과 검증.

**공유 자산**: socrates 스킬, 전문가 에이전트(backend/frontend-specialist), 품질 스킬

---

## 실행 모드: 단일 vs 분산

| 모드 | 조건 | Builder/Evaluator 실행 방식 |
|------|------|---------------------------|
| **단일 모드** | `$CLABS_SOCKET` 없음 | Agent() 서브에이전트 (기존) |
| **분산 모드** ⭐ | `$CLABS_SOCKET` 있음 (Clabs 터미널) | 자동 페인 생성 + 별도 Claude Code CLI |

**분산 모드 자동 감지**: `$CLABS_SOCKET` 환경변수가 있으면 Clabs 터미널 내부이므로 자동으로 분산 모드로 전환한다.

---

## 핵심 워크플로우

> **"비판이 축적되면 창의성이 폭발한다"** — Anthropic 블로그
> 9번째까지 뻔했던 미술관 사이트가 10번째에 CSS 3D 갤러리로 탈바꿈.
> 방망이를 깎듯, 수십 차례 반복이 품질을 만든다.

### 전체 흐름

```
사용자: /harness "~~~만들어줘"
    ↓
[Phase 0] 사용자 선택: 기획 방식
    → "소크라테스 기획을 할까요?" (대화형, ~30분)
    → "빠른 기획으로 시작할까요?" (auto-planner, ~5분)
    → "기획 건너뛰기" (docs/planning/ 이미 존재 시)
    ↓
[Phase 1] 기획 (선택한 방식으로)
    ↓
[Phase 2] 아티팩트 변환 (features.json, rubric.json, spec.md)
    ↓
[Phase 2.5] 분산 모드: 페인 자동 생성 + Claude Code 실행
    ↓
┌─── BUILD-EVAL LOOP (방망이 깎기) ──────────────────┐
│                                                     │
│  [Phase 3] BUILD — 기능 하나씩 구현 (1~2시간)       │
│      ↓                                              │
│  [Phase 4] EVAL — 브라우저로 실제 클릭 테스트       │
│      Playwright/Chrome MCP로 모든 기능 검증          │
│      rubric 기준별 1-10점 채점                       │
│      ↓                                              │
│  [판정]                                             │
│      모든 기준 ≥ threshold? → Phase 5               │
│      BLOCKING 이슈? → 피드백 전달 → Phase 3          │
│      ↓                                              │
│  ** 최대 반복: 대규모 라운드 3회 **                   │
│  ** 각 라운드 내 미세 조정: 5-15회 반복 가능 **       │
│                                                     │
└─────────────────────────────────────────────────────┘
    ↓
[Phase 5] FINAL REPORT + 정리
```

---

### Phase 0: 기획 방식 선택

> **반드시** 사용자에게 기획 방식을 AskUserQuestion으로 질문하라.

```
"기획 방식을 선택해주세요:"

1. 소크라테스 기획 (추천) — 대화형 21개 질문, ~30분, 높은 품질
2. 빠른 기획 — auto-planner로 자동 생성, ~5분
3. 기획 건너뛰기 — docs/planning/ 폴더에 기존 기획이 있을 때
```

기획 방식 선택 후, 추가 두 가지 설정을 AskUserQuestion으로 물어본다:

```
"Build-Eval 사이클 수를 선택해주세요:"

1. "1 사이클 (빠른 프로토타입)" — ~2시간
2. "3 사이클 (기본) (Recommended)" — ~5시간
3. "5 사이클 (고품질)" — ~8시간
4. "커스텀" — 직접 입력
```

```
"루브릭 통과 기준을 선택해주세요:"

1. "관대 (threshold: 5)" — 빠른 MVP
2. "기본 (threshold: 7) (Recommended)" — 표준 품질
3. "엄격 (threshold: 8)" — 높은 품질
4. "커스텀" — 직접 입력
```

선택 결과를 `docs/harness/harness-state.json`에 저장:

```json
{
  "max_cycles": <user_choice>,
  "pass_threshold": <user_choice>,
  "user_configured": true
}
```

### Phase 1: 기획 실행

#### 소크라테스 선택 시:
```
1. Skill("socrates", args="{사용자 프롬프트}") 호출
2. socrates가 사용자와 대화형 기획 수행
3. 완료 시 docs/planning/ 에 7개 문서 생성
```

#### 빠른 기획 선택 시:
```
1. Skill("auto-planner", args="{사용자 프롬프트}") 호출
2. 비대화형으로 spec 자동 생성 (~5분)
3. 완료 시 docs/harness/spec.md 직접 생성
```

#### 건너뛰기 선택 시:
```
1. docs/planning/ 존재 확인
2. 있으면 Phase 2로 직접 진행
3. 없으면 에러 → 소크라테스 또는 빠른 기획 권장
```

### Phase 2: Harness 준비 (기획 → 하네스 아티팩트 변환)

socrates 출력(docs/planning/)을 harness-builder/evaluator가 소비할 형식으로 변환:

```
1. docs/planning/01-prd.md 읽기 → 기능 목록 추출
2. docs/planning/02-features.md 읽기 → features.json 생성
   - 각 기능에 ID, 우선순위, 유저스토리, 수락기준 부여
3. docs/planning/04-screen-design.md 읽기 → 라우트 목록 추출
4. docs/planning/05-tech-spec.md 읽기 → 기술 스택 확인
5. rubric.json 생성 (제품 유형에 맞는 루브릭 프리셋 적용)
6. spec.md 생성 (PRD + 화면 + 기술 설계 통합 요약)
7. Tasks.md Integration (NEW):
   IF docs/planning/06-tasks.md exists:
     a. Parse Phase/Task structure from 06-tasks.md
     b. Map each Task ID to Feature ID in features.json
     c. Create docs/harness/task-feature-map.json:
        { "P1-R1-T1": "F1", "P1-S1-T1": "F2", ... }
     d. Builder uses Task Phase ordering instead of pure feature priority
     e. Git commits reference Task IDs: "feat(P1-R1-T1): implement user auth API"
   ELSE:
     → Fall back to features.json ordering (current behavior)
```

**features.json 변환 규칙**:
```
socrates 기능 목록          →  features.json
├─ 핵심 기능 3개            →  priority: "P0"
├─ 핵심 기능의 하위 기능    →  priority: "P1"
└─ 부가 기능                →  priority: "P2"

socrates 유저스토리         →  user_stories[]
socrates 완료 조건          →  acceptance_criteria[]
socrates 화면 매핑          →  screens[], routes[]
socrates 데이터 모델        →  data_models[]
```

**rubric.json 생성 규칙** ⭐:

> Evaluator의 평가기준표. 이것이 없으면 Evaluator는 주관적으로 채점하게 된다.
> 반드시 프로젝트 유형에 맞는 rubric을 생성하라.

**기본 구조** (Anthropic 블로그 원문):
```json
{
  "project_type": "webapp",
  "pass_threshold": 7,
  "criteria": [
    {
      "name": "Design & UI",
      "weight": 0.25,
      "threshold": 7,
      "description": "시각적 품질, 일관성, 사용자 경험",
      "checklist": [
        "색상 팔레트 일관성 (3색 이내 주요색)",
        "타이포그래피 계층 (h1 > h2 > body 명확)",
        "반응형 레이아웃 (모바일/태블릿/데스크톱)",
        "AI 뻔한 패턴 탈피 (보라색 그라데이션 + 흰 카드 금지)",
        "다크/라이트 모드 지원 (기획에 있을 경우)"
      ]
    },
    {
      "name": "Functionality",
      "weight": 0.30,
      "threshold": 7,
      "description": "핵심 기능 동작 여부",
      "checklist": [
        "P0 기능 100% 동작",
        "P1 기능 80% 이상 동작",
        "CRUD 완전성 (생성-읽기-수정-삭제 모두)",
        "빈 입력 처리, 특수문자 처리",
        "에러 발생 시 사용자에게 명확한 피드백"
      ]
    },
    {
      "name": "Craft",
      "weight": 0.20,
      "threshold": 6,
      "description": "완성도, 세밀함",
      "checklist": [
        "로딩 상태 표시 (스피너/스켈레톤)",
        "빈 상태(empty state) 디자인",
        "애니메이션/트랜지션 자연스러움",
        "콘솔 에러 0개",
        "404 페이지 존재"
      ]
    },
    {
      "name": "Data Integrity",
      "weight": 0.25,
      "threshold": 7,
      "description": "데이터 정합성, 영속성",
      "checklist": [
        "새로고침 후 데이터 유지",
        "잘못된 입력 시 데이터 오염 방지",
        "관련 데이터 삭제 시 연쇄 처리 (cascade)",
        "동시 수정 충돌 처리 또는 방지"
      ]
    }
  ]
}
```

**프로젝트 유형별 추가 기준**:

| 유형 | 추가 기준 | 체크리스트 예시 |
|------|----------|-------------|
| **게임** | Gameplay | 플레이어 조작 반응성, 물리 엔진, 레벨 전환 |
| **대시보드** | Data Visualization | 차트 정확성, 필터링, 실시간 업데이트 |
| **이커머스** | Transaction | 장바구니, 결제 흐름, 재고 관리 |
| **에디터** | Content Editing | 실시간 저장, 실행취소, 협업 편집 |
| **채팅/소셜** | Real-time | WebSocket 연결, 메시지 순서, 알림 |

**socrates 기획에서 자동 체크리스트 추출**:

```
1. 01-prd.md의 "완료 조건" → checklist 항목으로 변환
2. 03-user-flow.md의 각 시나리오 → Functionality 체크리스트
3. 05-design-system.md의 디자인 원칙 → Design & UI 체크리스트
4. features.json의 각 기능 acceptance_criteria → 기능별 체크리스트

예시 변환:
  PRD: "사용자가 할일을 추가할 수 있다"
  → checklist: "할일 추가 버튼 클릭 → 입력 → 저장 → 목록에 표시"

  PRD: "완료된 할일은 취소선으로 표시"
  → checklist: "할일 완료 토글 → 취소선 스타일 적용 확인"
```

**스프린트 계약 (Sprint Contract)** — 블로그 원문:

> Builder와 Evaluator가 코드를 짜기 전에 "이번 라운드에서 '완료'란 무엇인가"를 합의.
> rubric.json의 체크리스트가 이 계약의 역할을 한다.

```
round 1 계약 예시:
  "이번 라운드에서 다음 27개 항목을 충족해야 PASS:
   - 로그인 폼 렌더링 ✓
   - 이메일 유효성 검사 ✓
   - 비밀번호 최소 8자 ✓
   - 로그인 성공 시 대시보드 리다이렉트 ✓
   ..."
```

### Phase 2.5: 페인 자동 생성 ⭐ (기획 완료 후, 빌드 전)

> 기획(Phase 1)과 아티팩트 변환(Phase 2)이 끝난 후, 이제 Builder/Evaluator를 위한 페인을 생성한다.
> `~/.clabs/sock` 파일이 존재하면 Clabs 환경이므로 분산 모드를 실행한다.

**반드시** 아래 Bash를 실행하여 환경을 확인하라:

```bash
ls ~/.clabs/sock 2>/dev/null && echo "DISTRIBUTED" || echo "SINGLE"
```

#### DISTRIBUTED인 경우: 페인 생성

```bash
# 1. 현재 페인 ID 확인
MAIN_PANE=$(clabs pane list | python3 -c "import sys,json; panes=json.load(sys.stdin); print(panes[0]['pane_id'])")

# 2. Builder 페인 생성 (수평 분할)
BUILDER_PANE=$(clabs pane split "$MAIN_PANE" --direction horizontal | python3 -c "import sys,json; print(json.load(sys.stdin)['new_pane_id'])")
echo "Builder pane: $BUILDER_PANE"
sleep 5

# 3. Evaluator 페인 생성 (Builder를 수직 분할)
EVAL_PANE=$(clabs pane split "$BUILDER_PANE" --direction vertical | python3 -c "import sys,json; print(json.load(sys.stdin)['new_pane_id'])")
echo "Evaluator pane: $EVAL_PANE"
sleep 5

# 4. 각 페인에 Claude Code 시작
clabs pane send "$BUILDER_PANE" "claude --dangerously-skip-permissions"
sleep 5
clabs pane send "$EVAL_PANE" "claude --dangerously-skip-permissions"
sleep 5

echo "분산 모드 준비 완료: Builder=$BUILDER_PANE, Evaluator=$EVAL_PANE"
```

`BUILDER_PANE`과 `EVAL_PANE` 변수를 기억한다. Phase 3/4에서 사용.
실패 시 단일 모드(Agent)로 폴백.

**레이아웃**:
```
┌─────────────────────┬──────────────┐
│ 메인 (오케스트레이터)│ Builder      │
│ 기획 완료, 조율 중  │ claude CLI   │
│                     ├──────────────┤
│                     │ Evaluator    │
│                     │ claude CLI   │
└─────────────────────┴──────────────┘
```

#### SINGLE인 경우: 단일 모드로 진행 (기존 Agent 방식)

---

### Phase 3-4: Build-Eval 루프 — "방망이 깎기"

> **Anthropic 블로그 핵심**:
> - 프론트엔드 디자인: **5-15회** 반복 → 10번째에 창의적 도약
> - 풀스택 앱: **3 대규모 라운드**, 각 라운드 1-2시간
> - "비판이 축적되면 창의성이 폭발한다"
> - Evaluator가 **Playwright로 실제 앱을 클릭하며 테스트** (코드 리뷰 아님!)
>
> **GAN 영감**: Builder(위조범)와 Evaluator(감별사)가 경쟁하며 품질 상승
> **기대 실행 시간**: 총 3~6시간, 비용 $100~200

#### Build-Eval 루프 상세 흐름

```
1. harness-state.json에서 max_cycles 읽기
2. features.json에서 기능 목록 로드 (P0 → P1 → P2 순)
   또는 task-feature-map.json이 있으면 Task Phase 순서 사용

for round in 1..=max_cycles:

  ── [Phase 3] BUILD ROUND {round} ──

  Builder에게 전달할 프롬프트:
  """
  harness-builder 스킬을 읽고 실행하세요.

  ## 입력
  - docs/harness/spec.md (전체 사양)
  - docs/harness/features.json (기능 목록)
  - docs/harness/rubric.json (평가 기준)
  - docs/planning/ (socrates 기획 문서)
  {round 2+: docs/harness/feedback-{round-1}.md — BLOCKING 이슈 먼저 수정}

  ## 빌드 방식
  - features.json의 기능을 **우선순위 순서대로 하나씩** 구현
  - 각 기능 구현 후 개발 서버에서 동작 확인
  - 모든 P0 기능 완료 → P1 → P2 순서
  - git commit을 기능 단위로 생성

  ## 완료 조건
  1. 개발 서버가 http://localhost:5173 에서 실행 중
  2. implementation-map.json 작성 (구현된 기능 목록)
  3. self-eval.md 작성 (자체 평가)
  4. touch /tmp/harness-builder-done (완료 신호)
  """

  Builder 실행 (분산 모드: clabs pane send, 단일 모드: Agent)
  완료 대기 (예상 1~2시간)

  ── [Phase 4] EVAL ROUND {round} ──

  Evaluator에게 전달할 프롬프트:
  """
  harness-evaluator 스킬을 읽고 실행하세요.

  ## 평가 방법 (블로그 원문)
  1. 개발 서버(http://localhost:5173)에 브라우저로 접속
  2. **Playwright MCP 또는 Chrome MCP로 실제 클릭 테스트**
  3. 각 기능을 실제 사용자처럼 조작하며 검증
  4. rubric.json의 각 기준별 1-10점 채점
  5. 스크린샷 촬영하여 증거 첨부

  ## 회의적 기본값 (Skeptical Defaults)
  - "기능이 작동하지 않는다"가 기본 가정
  - 증거 없이 "작동함" 판정 금지
  - 표면적 테스트만으로 통과 금지 — 엣지 케이스 반드시 테스트
  - 콘솔 에러 > 0 → Functionality 최대 7점 캡
  - "별일 아니다" 합리화 절대 금지

  ## 피드백 작성
  - BLOCKING: 반드시 수정해야 하는 이슈
  - NON-BLOCKING: 개선 권장 사항
  - 각 이슈에 구체적 재현 경로 포함

  완료 후: eval-scores-{round}.json + feedback-{round}.md + touch /tmp/harness-eval-done
  """

  Evaluator 실행 (예상 5~10분)

  ── [판정] ──

  eval-scores-{round}.json 파싱:
  - harness-state.json의 pass_threshold 사용
  - 모든 기준 ≥ pass_threshold → PASS → Phase 5
  - BLOCKING 이슈 존재 → FAIL → 다음 라운드 (feedback 전달)
  - round == max_cycles → EXIT (최선 결과)

  harness-state.json 업데이트
```

#### 분산 모드 실행 방법

```bash
# Builder 실행
clabs pane send "$BUILDER_PANE" --file /tmp/harness-builder-prompt-{N}.md

# 완료 대기 (1~2시간 소요 — 정상)
while [ ! -f /tmp/harness-builder-done ]; do
  sleep 60
  echo "⏳ Builder 작업 중... ($(date +%H:%M))"
done
rm /tmp/harness-builder-done

# Evaluator 실행
clabs pane send "$EVAL_PANE" --file /tmp/harness-eval-prompt-{N}.md

while [ ! -f /tmp/harness-eval-done ]; do
  sleep 30
done
rm /tmp/harness-eval-done
```

#### 단일 모드 실행 방법

```
Agent(
  subagent_type="general-purpose",
  description="harness-build round {N}",
  prompt="위 Builder 프롬프트 내용"
)
# 완료 후
Agent(
  subagent_type="general-purpose",
  description="harness-eval round {N}",
  prompt="위 Evaluator 프롬프트 내용"
)
```

### Phase 5: Final Report + 분산 모드 정리

```markdown
# Harness Final Report

## 프로젝트: {project_name}
## 원본 프롬프트: "{사용자 원본 프롬프트}"
## 기획: socrates 기획 완료 (docs/planning/)

## 결과 요약

| 항목 | 값 |
|------|-----|
| 최종 상태 | ✅ PASS / ⚠️ BEST EFFORT |
| 총 사이클 | {N} / {max_cycles} |
| 최종 점수 | {overall_score} / 10.0 |

## 사이클별 점수 추이

| 사이클 | Design | Functionality | Craft | Data Integrity | 종합 | 결과 |
|--------|--------|---------------|-------|----------------|------|------|
| 1 | 7 | 5 | 7 | 6 | 6.2 | ❌ |
| 2 | 8 | 8 | 8 | 8 | 8.0 | ✅ |

## 개발 서버
- Frontend: http://localhost:5173
- Backend: http://localhost:8000
```

---

## 상태 관리

**harness-state.json**:
```json
{
  "version": "3.0",
  "status": "building",
  "mode": "distributed",
  "user_prompt": "칸반 보드가 있는 프로젝트 관리 앱",
  "socrates_complete": true,
  "socrates_handoff": ".codex/handoffs/handoff-20260326T100000.json",
  "panes": {
    "main": "pane-default-xxx",
    "builder": "pane-1234-1",
    "evaluator": "pane-1234-2"
  },
  "cycle": 2,
  "max_cycles": 3,
  "build_cycles": [
    {
      "cycle": 1,
      "eval_pass": false,
      "eval_score": 6.2,
      "feedback_file": "docs/harness/feedback-1.md"
    }
  ]
}
```

**`--resume` 지원**:
- harness-state.json을 읽고 마지막 완료 Phase부터 재개
- socrates가 이미 완료되었으면 Phase 2부터 시작

---

## 제약 조건

### ✅ MUST DO
- **Phase 0에서 반드시 사용자에게 기획 방식을 질문** (소크라테스/빠른기획/건너뛰기)
- Phase 2에서 기획 출력을 하네스 아티팩트로 변환
- **Evaluator는 반드시 Playwright/Chrome MCP로 실제 브라우저 테스트** (코드 리뷰만으로는 불충분)
- 각 Phase 완료 시 harness-state.json 업데이트
- Build Round 1은 **최소 1시간 이상** 소요되어야 함 (빨리 끝나면 충분히 구현 안 한 것)
- Evaluator는 **회의적 기본값** 적용 — "작동하지 않는다"가 기본 가정
- 1% Rule: 각 하위 스킬 실행 전 SKILL.md 읽기

### ⛔ MUST NOT DO
- 직접 코드 작성 (오케스트레이터는 조율만)
- 기획 없이 바로 빌드 시작 (사용자가 "건너뛰기" 선택 시만 예외)
- rubric.json 임계값 수정
- Evaluator가 코드만 읽고 "작동함" 판정 (반드시 브라우저 테스트)
- Builder가 모든 기능을 한번에 구현 (기능별 순차 구현 필수)
- evaluator 결과 무시하고 통과 선언

---

## Quick Start

```bash
# 기본 실행 (socrates 기획 → 빌드 → QA 루프)
/harness "칸반 보드가 있는 프로젝트 관리 앱을 만들어줘"

# 고급 사용
/harness "Web Audio API를 사용하여 브라우저 내에서 모든 기능을 갖춘 DAW를 구축해 주세요"

# 중단 후 재개
/harness --resume

# 개별 실행 (socrates 완료 후 빌드/평가만)
/harness-build
/harness-eval
```

---

## auto-planner와의 관계

`auto-planner` 스킬은 독립적으로도 사용 가능한 경량 사양 생성기로 유지:
- `/auto-planner "할일 앱"` → 비대화형 5분 사양 생성 (socrates 없이)
- `/harness-build` 와 직접 연결 가능 (harness 오케스트레이터 없이)
- **harness 오케스트레이터는 socrates를 기본 사용** (더 높은 기획 품질)

---

## 예상 비용/시간

| 모드 | 시간 | 비용 | 설명 |
|------|------|------|------|
| socrates만 | ~30분 | ~$5 | 기획만 (대화형) |
| 하네스 1사이클 | ~2시간 | ~$50 | 기획 + Build + Eval 1회 |
| 하네스 3사이클 | ~5시간 | ~$150 | 기획 + 풀 Build-Eval 루프 |

---

## 예상 비용/시간 (Anthropic 블로그 기준)

| 단계 | 시간 | 비용 | 비고 |
|------|------|------|------|
| Planner (socrates) | ~30분 | ~$5 | 대화형 기획 |
| Build Round 1 | ~2시간 | ~$70 | 전체 기능 초기 구현 |
| QA Round 1 | ~10분 | ~$3 | 브라우저 테스트 |
| Build Round 2 | ~1시간 | ~$37 | 피드백 반영 수정 |
| QA Round 2 | ~7분 | ~$3 | 재테스트 |
| Build Round 3 | ~10분 | ~$6 | 잔여 이슈 수정 |
| QA Round 3 | ~10분 | ~$4 | 최종 검증 |
| **총합** | **~4시간** | **~$125** | DAW 기준 |

> **주의**: Build Round 1이 2시간 걸리는 것은 정상.
> 기능을 하나씩 구현하며 각각 동작 확인하기 때문.
> 10분만에 끝나면 Builder가 충분히 구현하지 않은 것.

---

## 참조 문서

- `references/loop-protocol.md` — Build-Eval 루프 제어 상세
