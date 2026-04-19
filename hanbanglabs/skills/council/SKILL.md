---
name: council
description: 멀티 에이전트 기획 리뷰 위원회. 분산 모드(Clabs) + 단일세션 모드(Agent 서브에이전트) 자동 감지.
trigger: >
  /council, 리뷰 위원회, 기획 토론, council, 멀티 에이전트 리뷰
---

> **HanBanglabs Codex profile**: 이 core 스킬은 한방SaaS의 Codex 작업 흐름용으로 동봉된다. 새 Codex 작업 상태는 `.codex` 기준으로 만들고, 원문 references 안의 Claude 전용 표현은 향후 별도 Claude 프로필에서 정리할 레거시 문맥으로만 해석한다.


# Council: 멀티 에이전트 기획 리뷰 위원회

> 여러 AI CLI가 기획을 심의하고 토론하여 더 견고한 기획을 만든다.
> "집단 지성은 개인 천재를 이긴다."

---

## Pipeline Context

| 항목 | 내용 |
|------|------|
| **파이프라인 위치** | 1.5단계 (기획 보강) — socrates 이후, screen-spec 이전 |
| **입력 소스** | `docs/planning/01-prd.md` ~ `07-coding-convention.md` |
| **출력 대상** | `docs/planning/council-report.md` — 리뷰 종합 + 기획 보완 제안 |
| **선행 조건** | Clabs 모드: `$CLABS_SOCKET` + 2개 이상 페인 필요 / 단일세션 모드: 조건 없음 |
| **실행 모드** | 자동 감지: $CLABS_SOCKET 있으면 분산 모드, 없으면 단일세션 모드 |
| **전체 흐름** | `/socrates` → **`/council`** → `/screen-spec` |

---

## 활성화 트리거

- `/council` 명령 입력 시
- "리뷰 위원회", "기획 토론", "멀티 에이전트 리뷰" 키워드
- `/socrates` 완료 후 다음 단계 선택에서 "기획 리뷰" 선택 시

---

## 핵심 워크플로우

### Phase 0: 환경 검증 및 모드 감지

#### 단계 1: 실행 모드 결정

```bash
if [ -n "$CLABS_SOCKET" ]; then
  MODE="distributed"  # Clabs 다중 페인 모드
else
  MODE="single-session"  # 단일 세션 에이전트 모드
fi
```

#### 모드별 조건 확인

**분산 모드 (DISTRIBUTED — $CLABS_SOCKET 있음)**:
1. `clabs pane list` 실행 → 활성 페인 목록 확인
2. 현재 페인 ID 확인 (`$CLABS_PANE_ID`)
3. 최소 2개 페인(본인 + 리뷰어 1명) 필요
> **참조**: 분산 모드 상세는 "## 분산 모드: Clabs 멀티 페인" 섹션 참조

**단일세션 모드 (SINGLE-SESSION — $CLABS_SOCKET 없음)**:
1. 조건 없음 — 언제든 실행 가능
2. 3명의 Agent 서브에이전트를 병렬 스폰
> **참조**: 단일세션 모드 상세는 "## 단일세션 모드: Agent 서브에이전트" 섹션 참조

---

## 분산 모드: Clabs 멀티 페인

> $CLABS_SOCKET 환경변수가 있을 때만 실행되는 모드.
> 여러 터미널 페인의 AI CLI들과 통신하여 병렬 리뷰를 수행한다.

### Phase 1: 참여자 자동 감지

1. `clabs pane list`로 모든 페인 목록 획득
2. 현재 페인(`$CLABS_PANE_ID`)을 제외한 나머지 페인에 대해:
3. **각 페인의 터미널 출력을 읽어 CLI 자동 감지**:

```bash
# 각 페인의 최근 출력을 읽어 CLI 종류 판별
buffer=$(clabs pane read "$pane_id" --lines 30)
```

**감지 패턴**:
| 출력에 포함된 키워드 | CLI 판별 | cli_type |
|---------------------|----------|----------|
| `claude`, `anthropic`, `❯` | Claude Code | `claude` |
| `Gemini`, `Google`, `gemini>` | Gemini CLI | `gemini` |
| `OpenAI Codex`, `codex`, `gpt-` | Codex CLI | `codex` |
| `Copilot`, `GitHub` | Copilot CLI | `copilot` |
| (미감지) | 일반 터미널 | `generic` |

4. 감지된 참여자 목록을 **사용자에게 확인**:
   - "다음 페인에서 AI CLI를 감지했습니다: pane-2(Codex), pane-3(Gemini). 맞나요?"
   - 틀리면 수정 가능
5. 역할 자동 배정 (참여자 수에 따라):
   - 1명: 일반 리뷰어
   - 2명: 아키텍처 리뷰어 + UX 리뷰어
   - 3명+: 아키텍처 + UX + 보안 리뷰어
6. 참여자 목록 구성: `[{pane_id, cli_type, role, name}]`

> **페인 이름 표시**: pane ID 대신 Clabs의 페인 이름(Terminal 2, Terminal 3 등)으로 사용자에게 보여준다.

### Phase 2: 기획 컨텍스트 + 스킬 기반 프롬프트 라우팅

1. `docs/planning/` 파일 존재 확인
2. 핵심 문서 읽기: `01-prd.md`, `02-trd.md`, `03-user-flow.md`
3. **요약본 생성** (토큰 절약 — 전체 기획을 보내면 CLI 입력 한계 초과):
   - 프로젝트명, 핵심 기능 3-5개, 기술 스택, 화면 목록
   - 사용자 스토리 핵심 3개, 주요 제약 조건

4. **스킬 기반 동적 프롬프트 라우팅** ⭐:
   사용자의 요청 의도를 분석하여 관련 스킬의 전문 체크포인트를 프롬프트에 주입한다.

> **참조**: 라우팅 상세는 `references/skill-routing.md` 로드

**라우팅 테이블**:

| 사용자 요청 키워드 | 매칭 스킬 | 프롬프트에 주입할 내용 |
|-------------------|----------|---------------------|
| "보안", "취약점", "OWASP" | `audit`, `autoresearch:security` | OWASP Top 10 체크리스트, STRIDE 위협 모델 |
| "코드 품질", "리팩토링" | `code-review`, `trinity`, `verification-before-completion` | 2단계 리뷰 기준, Trinity 5柱 점수, 검증 체크리스트 |
| "성능", "최적화" | `vercel-review`, `database-optimizer` | Core Web Vitals, 쿼리 최적화, 캐싱 전략 |
| "아키텍처", "설계" | `architecture-analyst` 에이전트 | 컴포넌트 결합도, 확장성 패턴, 데이터 흐름 |
| "UX", "사용성" | `screen-spec`, `vercel-review` | 화면 흐름, 접근성, 인터랙션 패턴 |
| "테스트", "QA" | `harness-evaluator`, `powerqa` | 회의적 QA 원칙, 루브릭 채점, 자동 QA 사이클 |
| "전체 리뷰" (기본) | `evaluation`, `code-review` | 종합 품질 게이트: 커버리지/복잡도/린트/보안 |

**스킬 체크포인트 주입 방법**:
```
1. 사용자 요청에서 키워드 매칭
2. 매칭된 스킬의 SKILL.md에서 핵심 체크리스트 추출 (Read)
3. 리뷰 프롬프트 하단에 "전문가 체크포인트" 섹션으로 추가
```

**예시 — "보안 리뷰" 요청 시 생성되는 프롬프트**:
```
[기획 요약]
...

[리뷰 관점: 보안]
다음 체크포인트를 기반으로 검토하세요:

## OWASP Top 10 체크리스트 (audit 스킬)
- A01: Broken Access Control
- A02: Cryptographic Failures
- A03: Injection
...

## STRIDE 위협 모델 (autoresearch:security)
- Spoofing: 인증 우회 가능성
- Tampering: 데이터 변조 경로
- Repudiation: 감사 로그 여부
...
```

5. 역할별 + 스킬 체크포인트 결합된 리뷰 프롬프트 최종 포맷팅

> **참조**: 기본 프롬프트 템플릿은 `references/review-templates.md` 로드

### Phase 3: 리뷰 라운드 (Turn 1 — 초기 리뷰)

각 참여자에 대해 순차 실행:

```bash
# 1. 기획 요약을 파일로 저장 (긴 메시지 대응)
# Write로 /tmp/council-review-request-{pane_id}.md 생성

# 2. 리뷰 요청 전송 + 응답 수집
response=$(clabs pane get-response "$pane_id" \
  "$(cat /tmp/council-review-request-{pane_id}.md)" \
  --timeout 180 --cli-type "$cli_type")

# 3. 응답 파싱 및 저장
```

- 각 리뷰 응답을 `reviews[]` 배열에 수집
- 타임아웃 시 해당 리뷰어 건너뛰기 (경고 표시)

### Phase 4: 멀티턴 토론 ⭐ (최소 3턴, 최대 5턴)

> **CRITICAL**: 1번 리뷰하고 끝내지 마라.
> 오케스트레이터(메인 Claude Code)가 **적극적으로 토론을 주도**한다.
> 최소 3턴의 대화를 이어가며, 각 턴마다 오케스트레이터가 분석/반론/심화 질문을 던진다.

**턴 구조**:

```
Turn 1: 초기 리뷰 (Phase 3에서 완료)
    ↓ 오케스트레이터가 리뷰 분석
Turn 2: 교차 검증 — A의 의견을 B에게, B의 의견을 A에게 전달
    ↓ 오케스트레이터가 쟁점 식별
Turn 3: 심화 질문 — 오케스트레이터가 약점/모순 파고들기
    ↓ 합의 여부 확인
Turn 4: (선택) 대안 제시 — "그러면 어떻게 하면 좋을까?"
Turn 5: (선택) 최종 확인 — 수정된 기획에 동의하는지
```

#### Turn 2: 교차 검증 (필수)

오케스트레이터가 각 리뷰어의 의견을 분석한 후, **다른 리뷰어의 의견을 공유하며 반응을 요청**:

```
각 리뷰어에게 전송:

"다른 리뷰어({역할B})가 다음과 같이 평가했습니다:

{리뷰어B의 핵심 의견 요약}

특히 '{리뷰어B의 구체적 지적}'에 대해 어떻게 생각하시나요?
동의하시나요, 아니면 다른 시각이 있으신가요?
구체적 근거와 함께 답해주세요."
```

#### Turn 3: 심화 질문 (필수)

오케스트레이터가 **약점을 파고드는 역할**. 수용하지 말고 도전하라:

```
오케스트레이터가 직접 분석:
1. 리뷰어들이 공통으로 놓친 관점은 없는지
2. 제안된 개선사항의 실현 가능성
3. 트레이드오프 — "A를 하면 B가 어려워지지 않나?"

그리고 각 리뷰어에게:

"당신이 제안한 '{개선사항}'은 좋은 지적입니다.
하지만 이걸 적용하면 {트레이드오프}가 발생하지 않을까요?
또한 {놓친 관점}에 대해서는 어떻게 보시나요?"
```

#### Turn 4: 대안 요청 (쟁점 존재 시)

```
"지금까지의 토론을 종합하면:
- 합의: {합의사항}
- 쟁점: {미해결 쟁점}

쟁점에 대해 구체적인 대안을 제시해주세요.
'이렇게 하면 양쪽 우려를 모두 해결할 수 있다'는 방안이 있다면요."
```

#### Turn 5: 최종 확인 (합의 수렴 시)

```
"지금까지의 토론 결과를 정리하면:
{수정된 기획 요약}

이 방향에 동의하시나요? 마지막으로 추가할 의견이 있으면 말씀해주세요."
```

#### 오케스트레이터의 토론 주도 원칙

| 원칙 | 설명 |
|------|------|
| **Devil's Advocate** | 리뷰어가 너무 긍정적이면 반론을 던진다 |
| **수용 금지** | "좋은 지적입니다"로 끝내지 않는다. 반드시 후속 질문 |
| **교차 대립** | A의 의견을 B에게 보여주고 반응을 유도 |
| **구체성 요구** | "더 구체적으로 설명해주세요"를 적극 사용 |
| **트레이드오프 탐색** | 모든 제안에 대해 "그렇게 하면 뭘 잃는가?" 질문 |

> **참조**: 토론 프롬프트 템플릿은 `references/workflow-protocol.md` 로드

### Phase 5: 최종 리포트

1. `docs/planning/council-report.md` 생성:

```markdown
# Council 리뷰 리포트

## 참여자
| 페인 | CLI | 역할 |

## 합의 사항 (모든 리뷰어 동의)
- ...

## 주요 개선 제안
- ...

## 미합의 쟁점 (사용자 결정 필요)
- ...

## 리뷰어별 상세
### [역할명] (CLI명)
- 점수: X/10
- 강점: ...
- 약점: ...
```

2. 사용자에게 결과 요약 보고
3. AskUserQuestion: "기획 문서를 업데이트할까요?"
   - 예 → 합의된 개선사항을 원본 기획 문서에 반영
   - 아니오 → 리포트만 유지

---

## 단일세션 모드: Agent 서브에이전트

> $CLABS_SOCKET이 없을 때 자동으로 실행되는 모드.
> 현재 Claude Code 세션에서 3명의 전문가 에이전트를 서브에이전트로 스폰하여 병렬 리뷰를 수행한다.

### 핵심 개념

이 모드는 분산 모드와 동일한 리뷰 품질을 추구하지만, 단일 Claude 세션에서 Agent 도구를 사용하여 3명의 전문가 관점을 병렬로 생성한다:

| Reviewer | Perspective | 리뷰 포커스 |
|----------|-------------|-----------|
| **CTO** | 아키텍처 + 확장성 | 데이터 모델 건전성, API 설계, 기술 부채 위험, 스케일링 병목 |
| **UX** | 사용자 경험 + 접근성 | 화면 흐름 일관성, 인지 부하, 에러 회복 UX, A11y |
| **Security** | 위협 모델 + 규정 준수 | OWASP Top 10, 인증/인가 간극, 데이터 프라이버시, 입력 검증 |

### Phase 1: 병렬 리뷰 (3 에이전트 동시 실행)

#### 단계 1: 기획 컨텍스트 준비

1. `docs/planning/` 파일 존재 확인
2. 핵심 문서 읽기: `01-prd.md`, `02-trd.md`, `03-user-flow.md`
3. **요약본 생성** (토큰 절약):
   - 프로젝트명, 핵심 기능 3-5개, 기술 스택, 화면 목록
   - 사용자 스토리 핵심 3개, 주요 제약 조건

#### 단계 2: 3명의 에이전트 병렬 스폰

```javascript
const reviewers = ["CTO", "UX", "Security"];
const reviews = await Promise.all(
  reviewers.map(async (reviewer) => {
    const systemPrompt = getReviewerSystemPrompt(reviewer);
    // references/single-session-personas.md에서 로드

    const response = await Agent({
      type: "general-purpose",
      description: `Council ${reviewer} Review`,
      systemPrompt: systemPrompt,
      userMessage: `
기획 문서 요약:
${planningContext}

위의 기획을 ${reviewer} 관점에서 엄격하게 검토하세요.
정중함보다는 실질적 문제 지적을 우선합니다.

## 출력 형식:
### 강점 (3-5 항목)
### 약점/위험 (3-5 항목)
### 점수: X/10
### 핵심 질문 (2-3개)
      `
    });

    return { reviewer, response };
  })
);
```

> **참조**: 각 리뷰어 페르소나는 `references/single-session-personas.md` 참조

### Phase 2: 교차 검증 (오케스트레이터 주도)

> 분산 모드의 Turn 2와 동일한 논리를 적용하되, Agent 도구로 다시 호출함.

오케스트레이터(메인 Claude)가 3명의 리뷰를 분석한 후:

1. **A의 의견을 B에게 제시**:
   ```
   Agent(CTO, `
     다른 리뷰어(UX)가 이렇게 평가했습니다:
     {UX 리뷰 요약}

     특히 '{UX의 구체적 지적}'에 대해 어떻게 생각하시나요?
     기술적으로 어떤 제약이 있을까요?
   `)
   ```

2. **B의 의견을 C에게 제시**:
   ```
   Agent(Security, `
     아키텍처 리뷰어(CTO)가 이렇게 제안했습니다:
     {CTO 제안}

     이 구조에서 보안상 우려사항이 있을까요?
     특히 {CTO가 제안한 디자인}에서요.
   `)
   ```

3. **C의 의견을 A에게 제시**:
   ```
   Agent(CTO, `
     보안 전문가(Security)가 이렇게 지적했습니다:
     {Security 우려}

     이를 기술적으로 어떻게 해결할 수 있을까요?
   `)
   ```

### Phase 3: 심화 질문 (오케스트레이터 주도)

오케스트레이터가 약점을 파고드는 역할:

```
각 리뷰어에게:
"당신이 제안한 '{개선사항}'은 좋습니다.
하지만 이걸 적용하면 {트레이드오프}가 발생하지 않을까요?
예를 들어, {다른 관점에서의 영향}이요.

구체적으로 어떻게 양쪽을 모두 만족할 수 있을까요?"
```

Agent 호출:
```javascript
await Agent(reviewer, deepQuestion);
```

### Phase 4: 합의 도출 (최소 2턴)

오케스트레이터가 모든 리뷰를 종합하여:

1. **공통 합의사항** 식별:
   - 3명이 모두 동의하는 개선사항
   - 2명 이상이 동의하는 사항 (with conflict note)

2. **미해결 쟁점**:
   - 리뷰어들이 의견이 나뉘는 부분
   - 각 입장과 근거 기록

3. **최종 확인**:
   ```javascript
   await Promise.all([
     Agent(CTO, `
       종합된 리뷰 결과입니다:
       {수정된 기획 요약}

       이 방향에 동의하시나요?
     `),
     Agent(UX, ...),
     Agent(Security, ...)
   ]);
   ```

### Phase 5: 최종 리포트

1. `docs/planning/council-report.md` 생성 (분산 모드와 동일한 포맷):

```markdown
# Council 리뷰 리포트

## 실행 모드
단일세션 모드 (Agent 서브에이전트 3명)

## 참여자
| 이름 | 역할 | 유형 |
|-----|------|------|
| CTO | 아키텍처 리뷰 | Agent 서브에이전트 |
| UX | UX/접근성 리뷰 | Agent 서브에이전트 |
| Security | 보안 리뷰 | Agent 서브에이전트 |

## 합의 사항
- ...

## 주요 개선 제안
- ...

## 미합의 쟁점
- ...

## 리뷰어별 상세
### CTO (아키텍처)
- 점수: X/10
- 강점: ...
- 약점: ...

### UX (사용자 경험)
- 점수: X/10
- ...

### Security (보안)
- 점수: X/10
- ...
```

2. 분산 모드와 동일하게 사용자에게 결과 요약 보고
3. AskUserQuestion: "기획 문서를 업데이트할까요?"

### 단일세션 모드 vs 분산 모드

| 항목 | 분산 모드 | 단일세션 모드 |
|------|---------|-------------|
| **실행 환경** | Clabs (다중 터미널) | 단일 Claude 세션 |
| **리뷰어 출처** | 다른 페인의 AI CLI들 | Agent 서브에이전트 |
| **병렬성** | 실제 병렬 (클로 간 완전 독립) | 시뮬레이션 병렬 (순차 Agent 호출) |
| **리포트 형식** | 동일 | 동일 |
| **리뷰 품질** | 다양한 실제 AI의 관점 | 동일한 Claude의 의도된 관점 |
| **실행 시간** | 더 빠름 (진정 병렬) | 더 느림 (3배 + 토론 turns) |
| **설정 복잡도** | 높음 (Clabs 페인 필요) | 없음 |

---

## 제약 조건

### 모드 공통 사항

#### MUST DO
- Phase 0에서 반드시 `$CLABS_SOCKET` 확인하여 모드 결정
- 각 리뷰어의 응답을 왜곡 없이 원문 그대로 기록
- 토론은 최소 2턴, 최대 3턴으로 제한 (토큰 폭발 방지)
- 타임아웃/실패 리뷰어에 대해 사용자에게 명시적으로 알림

#### MUST NOT DO
- 리뷰어 응답을 조작하거나 선택적으로 무시하지 않는다
- 사용자 동의 없이 원본 기획 문서를 수정하지 않는다
- 리뷰어가 1명일 때 "합의"라고 표현하지 않는다

### 분산 모드 (Clabs)

#### MUST DO
- 리뷰 요청 시 반드시 `clabs pane` CLI 사용 (직접 파일 쓰기 금지)
- 2개 이상 페인 필요, 없으면 사용자에게 안내 후 단일세션 모드로 폴백 제안

#### MUST NOT DO
- `$CLABS_SOCKET` 없을 때 분산 모드 강행 (단일세션 모드로 자동 전환)

### 단일세션 모드 (Agent)

#### MUST DO
- Agent 도구를 사용하여 3명의 서브에이전트 병렬 스폰
- `references/single-session-personas.md`의 페르소나 시스템 프롬프트 로드 후 사용
- 각 Agent 호출에 현재까지의 기획/토론 컨텍스트 포함

#### MUST NOT DO
- Agent 응답을 자의적으로 재해석하거나 축약하지 않는다
- 토턴 초과로 인한 중단 시에도 "완료"라고 표현하지 않는다

---

## 참조 라우팅

### 분산 모드 (Clabs)

| Topic | Reference | Load When |
|-------|-----------|-----------|
| clabs CLI 사용법 | `cli-commands.md` | Phase 0 환경 검증 시 |
| 리뷰 프롬프트 템플릿 | `review-templates.md` | Phase 2 컨텍스트 준비 시 |
| 토론 워크플로우 상세 | `workflow-protocol.md` | Phase 4 진입 시 |

### 단일세션 모드 (Agent)

| Topic | Reference | Load When |
|-------|-----------|-----------|
| 리뷰어 페르소나 (CTO/UX/Security) | `single-session-personas.md` | Phase 1 에이전트 스폰 시 |
| 기획 요약 템플릿 | `review-templates.md` | Phase 1 컨텍스트 준비 시 |

---

## 빠른 시작

### 분산 모드 (Clabs 활성화 시)

```
사용자: /council
AI: 🔍 Clabs 환경을 확인합니다...
    ✅ CLABS_SOCKET 연결됨
    ✅ 3개 페인 감지: pane-1(현재), pane-2, pane-3

    각 페인에서 어떤 AI CLI가 실행 중인가요?
    1. pane-2: [Claude Code / Gemini CLI / Codex CLI / 기타]
    2. pane-3: [Claude Code / Gemini CLI / Codex CLI / 기타]

사용자: pane-2는 Gemini, pane-3는 Codex

AI: 역할을 배정합니다:
    - pane-2 (Gemini): 아키텍처 리뷰어
    - pane-3 (Codex): UX 리뷰어

    기획 문서를 요약하고 리뷰를 요청합니다...
    📤 pane-2에 리뷰 요청 전송 중...
    ⏳ Gemini 응답 대기 중... (최대 3분)
    ✅ pane-2 리뷰 완료
    📤 pane-3에 리뷰 요청 전송 중...
    ...

    📋 Council 리포트가 생성되었습니다: docs/planning/council-report.md
```

### 단일세션 모드 (Clabs 미활성화 시)

```
사용자: /council
AI: ⚠️ CLABS_SOCKET을 감지하지 못했습니다.
    단일세션 모드로 진행합니다 (3명의 Agent 서브에이전트 평행 리뷰).

    🧠 기획 문서를 분석합니다...
    ✅ docs/planning/01-prd.md 로드
    ✅ docs/planning/02-trd.md 로드
    ✅ docs/planning/03-user-flow.md 로드

    🚀 3명의 리뷰어를 병렬로 스폰합니다...
    📋 CTO (아키텍처) 리뷰 시작...
    👥 UX (사용자 경험) 리뷰 시작...
    🔒 Security (보안) 리뷰 시작...
    ⏳ 모든 리뷰어의 응답 수집 중... (약 2-3분)

    ✅ CTO 리뷰 완료 (점수: 8/10)
    ✅ UX 리뷰 완료 (점수: 7/10)
    ✅ Security 리뷰 완료 (점수: 9/10)

    🔄 교차 검증 및 심화 토론 진행 중...
    📤 CTO에게 Security 피드백 전달...
    📤 Security에게 UX 피드백 전달...

    📋 Council 리포트가 생성되었습니다: docs/planning/council-report.md

    기획 문서를 업데이트할까요? (y/n)
```
