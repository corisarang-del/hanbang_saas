---
name: doubt
description: 데카르트 방법적 회의 기반 풀스케일 기획 스킬. 8차원 Certitudo 수렴 엔진으로 30-50개 동적 질문. 전제 해체 → 코기토 발견 → 명석판명 연역 → 체계적 재건. 9개 기획 문서 생성. /screen-spec과 연결.
---

> **HanBanglabs Codex profile**: 이 core 스킬은 한방SaaS의 Codex 작업 흐름용으로 동봉된다. 새 Codex 작업 상태는 `.codex` 기준으로 만들고, 원문 references 안의 Claude 전용 표현은 향후 별도 Claude 프로필에서 정리할 레거시 문맥으로만 해석한다.


# Doubt: 데카르트 방법서설 × 방법적 회의 기반 심층 기획

> "명백하게 참이라고 인식한 것만 받아들인다. 의심스러운 것은 일절 배제한다."
> — 르네 데카르트, 방법서설 (1637), 제1규칙
>
> 확실하지 않은 것 위에는 한 줄도 짓지 않는다.
> 8개 확실성 차원으로 기획의 근거를 수학적으로 추적한다.
>
> *"Prompt, ergo Plano"* — 나는 프롬프트한다, 고로 기획한다.

---

## 방법서설 4규칙 × Phase 매핑

> 데카르트 『방법서설』의 4가지 규칙은 /doubt의 Phase 구조에 직접 대응한다.

| 규칙 | 방법서설 원문 | /doubt Phase | 바이브코딩 적용 |
|------|-------------|-------------|---------------|
| **1. 명증성** | 명백히 참인 것만 받아들인다 | Phase 0.5~2 (의심→코기토) | 의도의 결정화 — AI가 두 가지로 해석 가능하면 실패 |
| **2. 분석** | 어려운 문제를 작은 부분으로 나눈다 | Phase 3 (Clara et Distincta) | 원자화 분해 — 1 AI 대화 = 1 기능 단위 |
| **3. 종합** | 단순→복잡 순서로 나아간다 | Phase 4 (Reconstructio) | 프롬프트 스택 설계 — 기초→핵심→세부→예외 |
| **4. 열거** | 빠뜨린 것이 없는지 전체 검토 | Phase 5 (Meditatio) | AI 산출물 검증 루프 — 5항목 체크리스트 |

---

## Pipeline Context

| 항목 | 내용 |
|------|------|
| **파이프라인 위치** | 1단계 (기획) — `/socrates`와 동급의 대안적 기획 시작점 |
| **입력 소스** | 사용자 아이디어 (직접 입력), `.codex/memory/user-profile.md`, `cogito-statement.md` (선택), `neurion-proposal.md` (선택), `eros-analysis.md` (선택) |
| **출력 대상** | `/screen-spec` → `docs/planning/06-screens.md` 기반으로 화면 명세 생성 |
| **체크포인트 참조** | `.claude/docs/checkpoint-workflow.md` |
| **전체 흐름** | `.claude/docs/master-pipeline.md` |

### socrates와의 철학적 차이

| 비교 | `/socrates` | `/doubt` |
|------|-------------|----------|
| 철학 | 소크라테스 (무지의 자각, 귀납) | 데카르트 (방법적 회의, 연역) |
| 핵심 질문 | "X란 무엇인가?" | "이것은 확실한가?" |
| 방향 | 많은 질문에서 수렴 (Bottom-up) | 하나의 진실에서 도출 (Top-down) |
| 수렴 엔진 | Ouroboros (Ambiguity Score, 10차원) | Certitudo (Certainty Score, 8차원) |
| 톤 | 호기심 많은 스승 | 냉철한 검사 (but 건설적) |
| 강점 | 넓은 탐색, 빠짐없는 커버리지 | 깊은 근거, Feature Creep 차단 |

---

## 활성화 트리거

- `/doubt` 명령 입력 시
- `/doubt "주제"` 형태로 주제와 함께 실행
- 키워드: "의심", "방법적 회의", "데카르트", "확실한 것", "doubt", "전제 해체"

---

## 핵심 워크플로우

### Phase 0: Praeparatio (준비)
- 사용자 프로필 확인 (`.codex/memory/user-profile.md`)
- cogito-statement.md 확인 (기존 코기토 활용 여부 — 있으면 Phase 2 스킵 옵션)
- neurion-proposal.md 확인 (브레인스토밍 결과를 의심 대상으로)
- eros-analysis.md 확인 (결핍 분석 결과를 교차 검증)
- MCP 설정 상태 체크
- 레벨 측정 (신규 사용자만, L0~L4 — Q0 사전 스크리닝으로 L0 조기 감지)

### Phase 0.5: Genius Malignus (악마의 심문)
- **"사악한 천재가 당신을 체계적으로 속이고 있다면?"** — 사용자의 모든 전제를 목록화
- 5-7개 악마 질문으로 **가정 목록(Assumption Inventory)** 구축
- 사용자가 "당연하다"고 느끼는 것을 전부 꺼내놓는다
- 각 가정을 기록 (최소 8개)
- **Phase 전환 조건**: 가정 목록 8개 이상 식별
- 상세: `references/genius-malignus.md`, `references/assumption-inventory.md`

### Phase 1: Dubito (체계적 해체)
- 가정 목록의 각 항목을 **5계층 의심**에 투입
  - Layer 5: 도구/프레임워크 ("이 프레임워크 없이도 가능한가?")
  - Layer 4: 아키텍처 ("이 구조가 현 규모에 진짜 필요한가?")
  - Layer 3: 기술 ("이 기술을 내가 알아야 하는가, AI가 처리할 수 있는가?")
  - Layer 2: 기능/범위 ("사용자가 정말 이 기능을 원하는가, 만드는 사람의 욕심인가?")
  - Layer 1: 문제 정의 ("이것이 진짜 풀어야 할 문제인가?")
- 각 가정 분류: `(x)` 소각 / `(?)` 판단유보 / `(!)` 생존
- Certainty Score 추적 시작
- **Phase 전환 조건**: 모든 가정 분류 완료, Doubt Thoroughness ≥ 0.7
- 상세: `references/five-layer-doubt.md`, `references/doubt-questions.md`

### Phase 2: Cogito (의심 불가능한 핵심 발견)
- 생존한 가정들에서 **하나의 의심 불가능한 진실** 추출
- Cogito Triad:
  - **순수 의도(Intentio Pura)**: "기술, 프레임워크, 코드, 컴퓨터조차 잊어라. 무엇을 원하는가?"
  - **자기발생(Autogenesis)**: "이 욕구는 당신 안에서 왔는가, 밖의 트렌드/성공담에서 왔는가?"
  - **긴급성(Urgentia)**: "내일 완벽하게 완성되면, 당신의 삶에서 무엇이 달라지는가?"
- 밀랍 논증(Wax Argument): 변하는 속성(기능, 디자인, 기술)을 벗기고 본질만 남기기
- 코기토 1문장 압축: "나는 [순수 의도]를 원한다, 왜냐하면 [자기발생 이유], 실현되면 [변화]."
- 사용자 명시적 확인 필수 → "Y" 미확인 시 Phase 1 재진입
- **Phase 전환 조건**: 코기토 1문장 확정, 사용자 확인, Cogito Clarity ≥ 0.8
- 상세: `references/cogito-extraction.md`

### Phase 3: Clara et Distincta (명석판명한 연역) — 방법서설 규칙 1+2

#### 3a. 명증성 테스트 (규칙 1: 의도의 결정화)
- 코기토에서 도출된 각 기능에 **명증성 테스트** 적용:
  - "이 문장에서 AI가 두 가지 이상으로 해석할 수 있는 부분이 있는가?"
  - ❌ "UX를 좋게 해줘" → 모호함, 기각
  - ✅ "로딩 상태일 때 스켈레톤 UI 표시, 에러 시 토스트 메시지" → 명증
- 모호한 요구사항은 명증해질 때까지 사용자에게 구체화 요청

#### 3b. 원자화 분해 (규칙 2: 분석)
- 코기토에서 **논리적으로 도출 가능한 것만** 나열
- 기능 연역: 코기토 → 문제 → 기능 (각 단계에 정당화 기록)
- **원자화 기준**: 각 기능이 "1 AI 대화 = 1 기능 단위"로 분해 가능한지 검증
  - 너무 큰 단위 → 더 쪼갠다
  - 쪼갤 수 없는 단위 = 원자 기능 = MVP의 최소 단위
- 기능 기각: 코기토에서 연역 불가한 것은 이유와 함께 **명시적 기각**
  - ❌ "코기토는 '접근성'이지 '진단'이 아님 → AI 증상 분석 기각"

#### 3c. MECE + 경쟁/페르소나/비즈니스 연역
- MECE 검증: 도출된 기능이 Mutually Exclusive + Collectively Exhaustive인지
- 경쟁 분석: "이 차별화는 실재인가, 상상인가?" (의심의 눈으로)
- 페르소나 연역: "코기토가 지목하는 문제로 고통받는 사람은 누구인가?"
- 비즈니스 모델 연역: "코기토에서 어떤 경제 모델이 따라오는가?"
- **Phase 전환 조건**: 연역 체인 완성, 모든 기능 명증성 통과, Uncertainty ≤ 0.2
- 상세: `references/clara-et-distincta.md`

### Phase 4: Reconstructio (체계적 재건) — 방법서설 규칙 3

> "단순한 것에서 복잡한 것으로 순서대로 나아간다"

- 코기토 → 바깥으로 **레이어별 재건** (Layer 0→5, Phase 1의 역순)
  - Layer 0: 코기토 (토대 — 이것이 무너지면 전부 무너짐)
  - Layer 1: 문제 정의 → Layer 2: 핵심 기능(MVP) → Layer 3: 기술 선택
  - Layer 4: 아키텍처 → Layer 5: 도구/프레임워크
- **각 레이어 완료 후 코기토 재검증**: "이 결정은 여전히 코기토에 기여하는가?"
  - [Y] → 다음 레이어로
  - [N] → 기능 기각, 필요시 Dubito 재진입
- 화면 매핑: 기능 → 화면 + 네비게이션
- 기술 스택: 요구사항에서 연역 (트렌드/습관이 아닌 필연성에서)
- Deduction Trail 기록 (모든 결정의 논리적 경로)

#### 프롬프트 스택 설계 (Prompt Stack)
- 재건 결과를 바이브코딩용 **프롬프트 계층 구조**로 변환:
  ```
  Layer 0: 시스템 프롬프트 (전체 맥락, 코기토, 코딩 컨벤션)
  Layer 1: 아키텍처 정의 (폴더 구조, 데이터 모델)
  Layer 2: 핵심 기능 구현 (인증, 라우팅, 핵심 로직)
  Layer 3: 개별 컴포넌트 (버튼, 폼, 카드)
  Layer 4: 엣지 케이스 / 예외 처리
  ```
- **하위 레이어가 불확실한 상태에서 상위를 구현하면 기술 부채가 AI 속도로 쌓인다**
- 각 레이어의 프롬프트 스택을 08-cogito-chain.md에 기록

- **Phase 전환 조건**: 6개 레이어 재건 완료, 기술 스택 결정, 프롬프트 스택 설계 완료
- 상세: `references/reconstruction-protocol.md`

### Phase 5: Meditatio (문서화 + 검증) — 방법서설 규칙 4

> "아무것도 빠뜨리지 않았는지 전체를 검토한다"

- 대화 내용을 JSON 요약으로 압축
- **docs-specialist 서브에이전트에 9개 문서 생성 위임** (메인 컨텍스트 보호)
- 01-prd.md ~ 07-coding-convention.md (socrates 호환 포맷)
- **08-cogito-chain.md** (doubt 고유: 코기토 연역 체인 + 프롬프트 스택)
- **09-doubt-audit.md** (doubt 고유: 의심 감사 보고서)
- "악마의 대변인(Demon's Advocate)" 검증: 각 문서에 대해 악마의 관점에서 공격
- 코기토 일관성 검사: 모든 문서가 코기토로 역추적 가능한지
- 실패 기획 체크리스트 검증

#### 열거 규칙 체크리스트 (AI 산출물 검증 루프)
- AI는 그럴싸하게 틀린다. 기획자는 검증 체크리스트를 가져야 한다:
  - [ ] 요청한 기능이 PRD에 실제로 포함되었는가?
  - [ ] 엣지 케이스(빈 값, 에러 상태)가 처리되었는가?
  - [ ] 다른 기능과 충돌하지 않는가?
  - [ ] AI가 임의로 추가한 기능이 있는가? (코기토에서 연역 불가하면 기각)
  - [ ] 프롬프트 스택의 각 레이어가 하위 레이어와 일관성 있는가?
- 상세: `references/output-documents.md`, `references/demon-advocate.md`

#### 서브에이전트 위임 프로토콜

```
Phase 5 문서 생성 시:
1. 대화 내용을 JSON 요약으로 압축:
   - cogito_statement, assumption_inventory, deduction_chain
   - features, screens, tech_stack, personas, business_model
   - burned_assumptions, survived_assumptions
2. Agent({ subagent_type: "general-purpose", prompt: "9개 기획 문서 생성..." })
3. 메인 컨텍스트는 요약만 유지, 실제 파일 I/O는 서브에이전트가 수행
4. 서브에이전트 완료 후 docs/planning/ 파일 존재 여부만 확인
```

---

## Justified Decision vs Taste Decision (판단 결정 표면화)

> `/doubt`에서는 코기토에서 연역 가능한 결정과 취향 결정을 구분한다.

### 결정 유형 분류

| 유형 | 설명 | 처리 방식 |
|------|------|----------|
| **Justified Decision** | 코기토에서 논리적으로 연역 가능한 결정 | AI가 연역 경로를 보이며 자동 결정 |
| **Taste Decision** | 코기토로도 연역 불가한, 합리적 사람도 갈리는 판단 | 전제(premise)를 설명하고 사용자에게 선택 요청 |

### Justified Decision 예시 (자동 연역)

```
코기토: "70대 원장도 5분 안에 설정 가능한 접근성"
→ "복잡한 대시보드 대신 단일 화면 설정" → 코기토에서 필연적, 자동 결정
→ "앱 설치 없이 웹 기반" → 접근성 코기토에서 필연적, 자동 결정
```

### Taste Decision 예시 (사용자 판단 요청)

```
코기토로 연역 불가:
- "카카오톡 알림 vs 문자 알림?" → 접근성은 둘 다 충족, 취향
- "달력 뷰 vs 리스트 뷰?" → 코기토와 무관한 UI 선호
```

---

## 제약 조건

### ✅ MUST DO
- 반드시 AskUserQuestion 도구 사용 (모든 대화형 질문)
- Phase 진입 시 TaskCreate로 진행 상황 표시
- Phase 0.5에서 가정 목록(Assumption Inventory) 반드시 구축
- Phase 2에서 코기토 1문장 사용자 확인 필수
- Phase 3에서 코기토와 무관한 기능 명시적 기각
- 9개 기획 문서 모두 생성
- 08-cogito-chain.md에 전체 연역 체인 기록
- 09-doubt-audit.md에 소각/생존 가정 기록
- Certainty Score를 중간 요약마다 표시
- 완료 후 다음 단계 선택지 제공 (/screen-spec 권장)
- **Justified Decision은 연역 경로를 보이며 자동 결정**
- **Taste Decision은 전제 설명 후 사용자에게 선택 요청**

### ⛔ MUST NOT DO
- 의심 없이 기획서 작성 금지
- Phase 0.5(악마의 심문) 건너뛰기 금지
- 코기토 미확인 상태에서 기능 도출 금지
- 코기토에서 연역 불가한 기능 포함 금지 (반드시 기각 + 사유)
- 고정 질문 기계적 사용 금지 (동적 질문 생성 필수)
- 문서 생성 없이 완료 주장 금지
- **Taste Decision을 AI가 단독 결정 금지**
- **트렌드/습관에서 기능을 도출 금지** (코기토에서만 연역)

---

## 참조 라우팅

| Topic | Reference | Load When |
|-------|-----------|-----------|
| 악마의 심문 | references/genius-malignus.md | Phase 0.5 진입 시 |
| 가정 목록 구축 | references/assumption-inventory.md | Phase 0.5 진입 시 |
| 5계층 체계적 의심 | references/five-layer-doubt.md | Phase 1 진입 시 |
| 코기토 추출 | references/cogito-extraction.md | Phase 2 진입 시 |
| 명석판명 연역 | references/clara-et-distincta.md | Phase 3 진입 시 |
| 레이어별 재건 | references/reconstruction-protocol.md | Phase 4 진입 시 |
| Certitudo 수렴 엔진 | references/certitudo-engine.md | Phase 전환 판정, Certainty Score 계산 시 |
| 병리 패턴 감지 (5개) | references/pathological-patterns.md | 대화 중 이상 패턴 감지 시 (도구 만능 편향 포함) |
| 의심 기반 질문 | references/doubt-questions.md | 질문 생성 시 |
| 동적 질문 생성 | references/dynamic-doubt.md | 답변 기반 질문 생성 시 |
| 악마의 질문 패턴 | references/demon-patterns.md | Phase 0.5, 악마의 대변인 검증 시 |
| 문서 생성 규칙 | references/output-documents.md | Phase 5 문서 생성 시 |
| 코기토 체인 템플릿 | references/cogito-chain-template.md | 08-cogito-chain.md 생성 시 |
| 의심 감사 템플릿 | references/doubt-audit-template.md | 09-doubt-audit.md 생성 시 |
| 레벨 측정 | references/level-assessment.md | 신규 사용자 최초 진입 시 |
| 대화 규칙 | references/conversation-rules.md | 전체 대화 중 |
| Phase별 상세 가이드 | references/phase-details.md | 각 Phase 진입 시 |
| 악마의 대변인 검증 | references/demon-advocate.md | Phase 5 문서 검증 시 |
| 실패 기획 체크리스트 | references/failing-planning-cartesian.md | Phase 5 최종 검증 시 |
| cogito 연동 | references/cogito-bridge.md | cogito-statement.md 존재 시 |

---

## 빠른 시작

```bash
# 1. /doubt 실행
/doubt "병원 예약 자동화 앱"

# 2. Phase 0.5: 악마의 심문
→ "병원 예약이 진짜 문제입니까?"
→ "자동화가 진짜 해법입니까?"
→ 가정 목록 8개 이상 구축

# 3. Phase 1: Dubito
→ 각 가정을 5계층에서 체계적 의심
→ (x) 소각 / (?) 유보 / (!) 생존 분류

# 4. Phase 2: Cogito
→ 의심 불가능한 핵심 1문장 추출
→ 사용자 확인: "이것이 맞습니까?"

# 5. Phase 3: Clara et Distincta
→ 코기토에서 기능 연역, 나머지 기각

# 6. Phase 4: Reconstructio
→ 레이어별 재건 + 매 단계 코기토 재검증

# 7. Phase 5: Meditatio
→ docs/planning/*.md 9개 파일 생성 + 검증
```

---

## ⏭️ 다음 단계 (CRITICAL — 세션 분리 포함)

> **이 섹션은 스킬 완료 후 반드시 실행합니다.**
> **기획(doubt) → 명세(screen-spec) 전환은 컨텍스트 압박 해소를 위해 새 세션을 권장합니다.**

**기획 문서 생성 완료 후 AskUserQuestion 실행:**

```json
{
  "questions": [{
    "question": "기획 문서 9개가 생성되었습니다!\n\n코기토: \"{cogito_statement}\"\n이 토대 위에 모든 기능이 연역되었습니다.\n\n다음 단계를 선택해주세요:",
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

### 핸드오프 파일 저장

```json
// .codex/handoffs/handoff-{timestamp}.json
{
  "completed_skill": "doubt",
  "next_skill": "screen-spec",
  "context_summary": {
    "cogito_statement": "...",
    "assumption_inventory": [...],
    "deduction_chain": {...},
    "features": [...],
    "screens": [...],
    "tech_stack": "...",
    "personas": [...],
    "business_model": "...",
    "burned_assumptions": [...],
    "survived_assumptions": [...],
    "certainty_score": 0.12
  },
  "output_files": [
    "docs/planning/01-prd.md",
    "docs/planning/02-trd.md",
    "docs/planning/03-user-flow.md",
    "docs/planning/04-database-design.md",
    "docs/planning/05-design-system.md",
    "docs/planning/06-screens.md",
    "docs/planning/07-coding-convention.md",
    "docs/planning/08-cogito-chain.md",
    "docs/planning/09-doubt-audit.md"
  ]
}
```
