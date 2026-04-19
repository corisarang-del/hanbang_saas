---
name: socrates
description: 소크라테스식 1:1 심층 기획 컨설팅. 10개 명확성 차원 × 강화된 수렴 엔진으로 40-50개 동적 질문. 경쟁분석/페르소나/비즈니스모델 검증 포함. 9개 기획 문서 생성. /screen-spec과 연결.
---

> **HanBanglabs Codex profile**: 이 core 스킬은 한방SaaS의 Codex 작업 흐름용으로 동봉된다. 새 Codex 작업 상태는 `.codex` 기준으로 만들고, 원문 references 안의 Claude 전용 표현은 향후 별도 Claude 프로필에서 정리할 레거시 문맥으로만 해석한다.


# Socrates v2: 소크라테스식 심층 기획 컨설팅

> "X란 무엇인가?" — 현상이 아닌 본질을 먼저 묻는다.
> Ambiguity가 0.15 이하가 될 때까지, 코드를 한 줄도 짜지 않는다.
> 10개 명확성 차원으로 기획의 빈 곳을 수학적으로 추적한다.

---

## Pipeline Context

| 항목 | 내용 |
|------|------|
| **파이프라인 위치** | 1단계 (기획) — 파이프라인의 시작점 |
| **입력 소스** | 사용자 아이디어 (직접 입력), `.codex/memory/user-profile.md`, `neurion-proposal.md` (선택), `eros-analysis.md` (선택) |
| **출력 대상** | `/screen-spec` → `docs/planning/06-screens.md` 기반으로 화면 명세 생성 |
| **체크포인트 참조** | `.claude/docs/checkpoint-workflow.md` — Phase 체크포인트 + 핸드오프 체크포인트 |
| **전체 흐름** | `.claude/docs/master-pipeline.md` |

---

## 활성화 트리거

- `/socrates` 명령 입력 시
- `docs/planning/` 폴더가 비어있을 때
- 프로젝트 초기 기획 단계

---

## 핵심 워크플로우

### 1단계: 초기 설정
- 사용자 프로필 확인 (`.codex/memory/user-profile.md`)
- neurion-proposal.md 확인 (브레인스토밍 기획안 활용 여부)
- eros-analysis.md 확인 (에로스 분석 결과 활용 여부 — 결핍/목표 상태를 기획 입력으로)
- MCP 설정 상태 체크 (Stitch, Gemini, Context7)
- 레벨 측정 (신규 사용자만, L1~L4)

### 1.5단계: 존재론적 탐색 (Phase 0.5 — Ontological Inquiry)
- **"X란 무엇인가?"** — 기능을 묻기 전에 문제의 본질을 먼저 묻는다
- "당신이 풀려는 문제는 무엇인가요?" (존재 확인)
- "그 문제의 정체가 뭔가요? 증상이 아니라 원인을 말해주세요." (표면→본질)
- "그 문제가 완전히 해결된 세계를 상상해보세요. 무엇이 달라져 있나요?" (완성 기준 정의)
- "그 해결된 세계에서, 당신의 앱은 어떤 역할인가요?" (문제→솔루션 연결)
- Ambiguity Score 초기 측정 시작

### 1.7단계: 경쟁 분석 (Phase 0.7 — Competitive Analysis) [NEW v2]
- 유사 서비스/경쟁사 3개 이상 식별 (WebSearch 활용 가능)
- 각 경쟁사의 강점/약점 SWOT 분석
- 사용자 서비스와의 차별화 포인트 구체화
- "다르다"가 아닌 "낫다"로 설명할 수 있어야 Phase 통과
- **Phase 전환 조건**: 경쟁환경 clarity ≥ 0.5
- 상세: `references/competitive-analysis-phase.md`

### 1.8단계: 페르소나 딥다이브 (Phase 0.8 — Persona Deep Dive) [NEW v2]
- 2-3개 구체적 사용자 페르소나 정의
- 각 페르소나의 인구통계/심리통계/일상 루틴
- Jobs-to-be-Done (JTBD) 프레임워크로 진짜 니즈 발굴
- "30대 직장인"이 아닌 "매일 야근하는 30대 마케터 김민수"까지 구체화
- **Phase 전환 조건**: 페르소나 clarity ≥ 0.5
- 상세: `references/persona-deep-dive.md`

### 1.9단계: 비즈니스 모델 검증 (Phase 0.9 — Business Model Validation) [NEW v2]
- 수익 모델 탐색 (구독/광고/프리미엄/커미션/일회성)
- 단위경제학 기초 검증 (CAC, LTV 개념적 추정)
- Go-to-Market 가설 수립 (최초 100명의 사용자를 어떻게?)
- L1/L2는 가벼운 질문 2-3개, L3/L4는 심층 트레이드오프 토론
- **Phase 전환 조건**: 비즈니스 clarity ≥ 0.3 (최소 수익 방향 정의)
- 상세: `references/business-model-validation.md`

### 2단계: 핵심 기능 도출 (Phase 1)
- 존재론적 탐색에서 도출된 본질을 기능으로 전환
- 핵심 기능 3가지 도출
- 각 기능의 Why 질문 (1~2회)
- 레벨별 질문 스타일 적용
- **Phase 전환 조건**: Ambiguity ≤ 0.4 (v2 강화: was 0.5)

### 2.5단계: 기능 딥다이브 (Phase 1.5 — Feature Deep Dive) [NEW v2]
- 핵심 기능 각각에 대해 2-4개 심층 질문
- 엣지 케이스: "인터넷 끊기면?", "데이터 0건이면?", "동시에 두 명이 수정하면?"
- 에러 상태: 각 기능의 실패 시나리오와 사용자 경험
- 데이터 의존성: "이 기능이 필요로 하는 데이터는 어디서 오는가?"
- **Phase 전환 조건**: 기능엣지 clarity ≥ 0.5
- 상세: `references/feature-deep-dive.md`

### 3단계: 화면 매핑 (Phase 2)
- 각 기능을 화면에 매핑
- 화면 간 이동 경로 정의
- 컴포넌트 도출 (버튼, 입력 필드, 목록)
- 기능→화면→컴포넌트 전환

### 4단계: 기술 스택 결정 (Phase 2.5)
- 레벨별 전략: L1/L2는 자동 추천, L3/L4는 선택지 제공
- 기술 스택 트레이드오프 설명
- 결정된 스택 기록

### 4.5단계: 프로젝트 스킬팩 설치 (Phase 2.5 직후) [NEW v1.14.0]
- 기술 스택이 확정되면 **자동으로** AskUserQuestion 실행:
  "기술 스택에 맞는 스킬팩을 설치할까요?"
  - 확정된 스택으로 `/skill-installer auto` 로직 실행
  - 예: React + FastAPI → `react-fullstack` + `fastapi-backend` 팩 추천
  - 사용자 확인 후 현재 프로젝트 `.codex/skills/`에 설치
  - 스킵 가능 (전역 스킬만으로도 진행 가능)
- **왜 이 시점인가**: 문서 생성(Phase 3)에서 기술 스택 전문 스킬이 영향을 주기 때문

### 5단계: 문서 생성 (Phase 3) — docs-specialist 위임
- 대화 내용을 JSON 요약으로 압축 (features, screens, tech_stack, user_stories 등)
- **docs-specialist 서브에이전트에 9개 문서 생성 위임** (메인 컨텍스트 보호)
- 01-prd.md ~ 09-personas.md
- 06-screens.md는 /screen-spec 입력
- 기획 검증 (망하는 기획 4요건 검사)

#### 서브에이전트 위임 프로토콜

```
Phase 3 문서 생성 시:
1. 대화 내용을 JSON 요약으로 압축:
   - project_name, features, screens, tech_stack
   - user_stories, constraints, user_level
2. Task({ subagent_type: "docs-specialist", prompt: "9개 기획 문서 생성..." })
3. 메인 컨텍스트는 요약만 유지, 실제 파일 I/O는 서브에이전트가 수행
4. 서브에이전트 완료 후 docs/planning/ 파일 존재 여부만 확인
```

---

## Taste Decision Surfacing (판단 결정 표면화)

> gstack 패턴 도입: 기획 과정에서 "정답이 명확한 결정"과 "합리적인 사람들도 의견이 갈리는 결정"을 구분한다.

### 결정 유형 분류

| 유형 | 설명 | 처리 방식 |
|------|------|----------|
| **Mechanical Decision** | 정답이 하나인 기술적/사실적 결정 | AI가 자동 결정, 결과만 알림 |
| **Taste Decision** | 합리적 사람도 의견이 갈리는 판단 | 전제(premise)를 설명하고 사용자에게 선택 요청 |

### Mechanical Decision 예시 (자동 결정)

```
- "Next.js에서 이미지 최적화는 next/image 사용" → 자동 결정
- "인증 토큰은 httpOnly 쿠키에 저장" → 보안 표준, 자동 결정
- "리스트 50개 이상은 가상화 적용" → 성능 표준, 자동 결정
```

### Taste Decision 예시 (사용자 판단 요청)

```
- "대시보드 첫 화면에 차트 vs 테이블 중심?" → UX 취향
- "모바일 우선 vs 데스크톱 우선?" → 타겟 사용자 의존
- "다크모드 기본 vs 라이트모드 기본?" → 브랜딩 의존
- "소셜 로그인만 vs 이메일+소셜?" → 비즈니스 전략
```

### 적용 시점

```
Phase 1 (핵심 기능 도출):
  기능 간 우선순위, 범위 결정 → Taste Decision이 많음

Phase 2 (화면 매핑):
  화면 구조, 네비게이션 패턴 → Mechanical 50% + Taste 50%

Phase 2.5 (기술 스택):
  프레임워크 선택 → Taste Decision (트레이드오프 설명 필수)
```

### 출력 형식

```markdown
## 자동 결정 (Mechanical — AI가 결정)
- ✅ REST API 대신 tRPC 사용 (타입 안전성, Next.js 프로젝트)
- ✅ Zustand 상태관리 (소규모 프로젝트에 최적)

## 판단 요청 (Taste — 사용자 결정 필요)
- 🤔 메인 네비게이션: 사이드바 vs 탑바?
  - 전제: 데이터 밀집 대시보드 → 사이드바가 유리하나, 모바일 접근성은 탑바가 우세
- 🤔 온보딩 플로우: 가입 즉시 대시보드 vs 튜토리얼 단계?
  - 전제: 리텐션 데이터 없는 초기 단계, 두 방식 모두 합리적
```

---

## 제약 조건

### ✅ MUST DO
- 반드시 AskUserQuestion 도구 사용
- Phase 진입 시 TaskCreate로 진행 상황 표시
- 모든 기능을 화면에 매핑 (Phase 2 완료 기준)
- 9개 기획 문서 모두 생성
- 완료 후 다음 단계 선택지 제공 (/screen-spec 권장)
- **Taste Decision은 반드시 전제(premise)를 설명한 후 사용자에게 선택 요청**
- **Mechanical Decision은 자동 결정 후 목록으로 알림**

### ⛔ MUST NOT DO
- 질문 없이 기획서 작성 금지
- 고정 질문 기계적 사용 금지
- Phase 2 건너뛰기 금지 (화면 매핑 필수)
- 문서 생성 없이 완료 주장 금지
- **Taste Decision을 AI가 단독 결정 금지**
- **Mechanical Decision으로 사용자 시간 낭비 금지 (자동 결정)**

---

## 참조 라우팅

| Topic | Reference | Load When |
|-------|-----------|-----------|
| 21개 질문 체계 | references/question-framework.md | 소크라테스 대화 진행 시 (Phase 1) |
| 기획 문서 생성 | references/output-documents.md | 문서 출력 단계 시 (Phase 3) |
| 화면 매핑 | references/screen-mapping.md | 기능→화면 전환 시 (Phase 2) |
| 레벨 측정 | references/level-assessment.md | 신규 사용자 최초 진입 시 |
| 소크라테스 기법 | references/socratic-method.md | 질문 생성 시 |
| 동적 질문 생성 | references/dynamic-questions.md | 답변 기반 질문 생성 시 |
| 대화 규칙 | references/conversation-rules.md | 전체 대화 중 |
| Phase별 상세 가이드 | references/phase-details.md | 각 Phase 진입 시 |
| 기술 스택 추천 | references/tech-stack-recommendation.md | Phase 2.5 진입 시 |
| 기획 검증 | references/failing-planning-checklist.md | Phase 3.5 검증 시 |
| 경쟁 분석 | references/competitive-analysis-phase.md | Phase 0.7 진입 시 |
| 페르소나 딥다이브 | references/persona-deep-dive.md | Phase 0.8 진입 시 |
| 비즈니스 모델 검증 | references/business-model-validation.md | Phase 0.9 진입 시 |
| 기능 딥다이브 | references/feature-deep-dive.md | Phase 1.5 진입 시 |
| Ouroboros 수렴 엔진 | references/ouroboros-convergence.md | Phase 전환 판정, 병리 패턴 감지, Ambiguity Score 계산 시 |

---

## 빠른 시작

```bash
# 1. /socrates 실행
/socrates

# 2. 레벨 측정 (신규 사용자)
→ 2-3개 질문으로 L1~L4 판정

# 3. 핵심 기능 도출 (Phase 1)
→ "무엇을 만들고 싶어요?"
→ "핵심 기능 3가지가 뭐예요?"

# 4. 화면 매핑 (Phase 2)
→ "{기능1}은 어떤 화면에서 하나요?"
→ "화면 간 이동 경로가 어떻게 되나요?"

# 5. 문서 생성 (Phase 3)
→ docs/planning/*.md 7개 파일 생성

# 6. 다음 단계
→ /screen-spec 실행 (권장)
```

---

## ⏭️ 다음 단계 (CRITICAL — 세션 분리 포함)

> **이 섹션은 스킬 완료 후 반드시 실행합니다.**
> **기획(socrates) → 명세(screen-spec) 전환은 컨텍스트 압박 해소를 위해 새 세션을 권장합니다.**

**기획 문서 생성 완료 후 AskUserQuestion 실행:**

```json
{
  "questions": [{
    "question": "기획 문서 9개가 생성되었습니다!\n\n다음 단계를 선택해주세요:",
    "header": "다음 단계",
    "options": [
      {"label": "새 세션에서 /screen-spec (권장)", "description": "컨텍스트 절약. 핸드오프 파일 저장 후 새 세션에서 /screen-spec 입력"},
      {"label": "이 세션에서 /screen-spec 계속", "description": "컨텍스트 여유 있으면 바로 진행"},
      {"label": "/forge 풀 파이프라인", "description": "/council 리뷰 → /screen-spec → /tasks-generator → 빌드까지 자동 연결"},
      {"label": "/eros 기획 검증", "description": "기획의 숨은 가정과 결핍을 디오티마 사다리로 검증"},
      {"label": "여기서 마무리", "description": "기획 문서만 저장하고 종료"}
    ],
    "multiSelect": false
  }]
}
```

**CRITICAL: 선택별 동작**

```
사용자 선택: "새 세션에서 /screen-spec"
    ↓
1. 핸드오프 파일 작성:
   - Glob(".codex/handoffs/")으로 폴더 확인
   - Write(".codex/handoffs/handoff-{YYYYMMDD-HHMMSS}.json") 생성
   - context_summary: { features, screens, tech_stack, user_stories, constraints, competitive_analysis, personas, business_model }
   - completed_skill: "socrates", next_skill: "screen-spec"
   - output_files: docs/planning/*.md 경로 목록
2. 세션 전환 안내 메시지 출력:
   "핸드오프 파일이 저장되었습니다.
    새 세션에서 /screen-spec을 실행하면 자동으로 컨텍스트를 이어받습니다."
3. Skill 도구 호출 안 함 (사용자가 새 세션에서 직접 실행)

사용자 선택: "이 세션에서 /screen-spec 계속"
    ↓
Skill({ skill: "screen-spec" })      ← 기존처럼 Skill 도구 호출!

사용자 선택: "/eros 기획 검증"
    ↓
Skill({ skill: "eros" })            ← 반드시 Skill 도구 호출!

사용자 선택: "여기서 마무리"
    ↓
종료 메시지 출력
```

> **핸드오프 프로토콜 상세**: `.claude/docs/session-handoff-protocol.md` 참조

**권장 워크플로우 (세션 분리 포함):**
```
[세션 1] /socrates → 기획 문서 생성 (9개) → 핸드오프 저장
[세션 1.5] /council → 기획 리뷰 (선택)
[세션 2] /screen-spec → 화면 명세 생성 → 핸드오프 저장
[세션 3] /tasks-generator → /project-bootstrap → /auto-orchestrate 또는 /harness
```
