# 기획 문서 생성 규칙 — /doubt 전용 (Output Documents)

> **로드 시점**: Phase 5 (Meditatio) 문서 생성 시
>
> /doubt는 9개 기획 문서를 생성한다.
> 01-07은 /socrates와 동일 구조 (파이프라인 호환성 보장).
> 08-09는 /doubt 고유 문서 (코기토 연역 체인 + 의심 감사 보고서).

---

## 9개 기획 문서 개요

```
./docs/planning/
├── 01-prd.md                  # 제품 요구사항 (코기토에서 연역)
├── 02-trd.md                  # 기술 요구사항 (기능에서 연역)
├── 03-user-flow.md            # 사용자 플로우 (문제 정의에서 연역)
├── 04-database-design.md      # 데이터베이스 설계 (기능에서 연역)
├── 05-design-system.md        # 디자인 시스템
├── 06-screens.md              # 화면 목록 (/screen-spec 입력, socrates 동일 포맷)
├── 07-coding-convention.md    # 코딩 컨벤션
├── 08-cogito-chain.md         # [UNIQUE] 코기토 연역 체인
└── 09-doubt-audit.md          # [UNIQUE] 의심 감사 보고서
```

---

## 01-prd.md: 제품 요구사항 명세

### socrates와의 차이

| 항목 | socrates | doubt |
|------|----------|-------|
| 기능 출처 | 사용자 답변에서 귀납 | 코기토에서 연역 |
| 기각 섹션 | 없음 | **명시적 기각 목록 + 코기토 기반 사유** 포함 |
| 사용자 스토리 | 답변 기반 | 코기토 기반 |

### 필수 추가 섹션 (socrates 대비)

```markdown
## 6. 코기토 기반 기능 정당화
| 기능 | 코기토에서의 연역 경로 | 필연성 등급 |
|------|---------------------|-----------|
| {기능명} | 코기토 → {중간 단계} → 기능 | MUST / SHOULD |

## 7. 명시적 기각 목록
| 기각된 기능 | 기각 사유 (코기토 기반) | Phase |
|-----------|---------------------|-------|
| {기능명} | "코기토는 '{X}'이지 '{Y}'가 아님" | Phase 3 |
```

### Footer (모든 문서 공통)

```markdown
---
> Cogito: "{코기토 1문장}"
> Deduction Trail: 08-cogito-chain.md 참조
> Doubt Audit: 09-doubt-audit.md 참조
```

---

## 02-trd.md: 기술 요구사항 명세

### socrates와의 차이

기술 스택 선택이 **트렌드/습관이 아닌 코기토에서의 필연성**으로 정당화된다.

```markdown
## 1. 기술 스택
### 프론트엔드: {기술}
- **코기토 정당화**: "{코기토}"에서 "{특성}"이 필요 → {기술} 선택
- **대안 기각**: {대안 기술} — "{기각 사유}"

### 백엔드: {기술}
- **코기토 정당화**: ...
```

### Taste Decision 표시

```markdown
## 6. Taste Decisions (사용자 선택 기록)
| 결정 | 선택지 A | 선택지 B | 사용자 선택 | 이유 |
|------|---------|---------|-----------|------|
| CSS 프레임워크 | Tailwind | styled-components | Tailwind | "유틸리티 클래스 선호" |
```

---

## 03-user-flow.md: 사용자 플로우

### socrates와의 차이

플로우가 **문제 정의에서 연역**된다. "사용자가 이렇게 움직일 것이다"가 아니라
"문제 해결을 위해 이 경로가 논리적으로 필연적이다"로 작성된다.

```markdown
## 1. 메인 플로우 (코기토 연역)

코기토: "{코기토 1문장}"
→ 문제: "{문제 정의}"
→ 해결 경로: 다음 플로우가 논리적으로 도출됨

```mermaid
graph TD
    A[진입] -->|문제 인식| B[핵심 행동]
    B -->|해결| C[결과 확인]
    C -->|반복| B
```
```

---

## 04-database-design.md: 데이터베이스 설계

### socrates와의 차이

테이블이 **기능에서 연역**된다. "있으면 좋겠다"가 아니라 "이 기능이 존재하려면 이 데이터가 필연적이다."

```markdown
## 1. 연역 기반 테이블 설계

| 기능 | 필요 데이터 | 테이블 | 코기토 연결 |
|------|-----------|--------|-----------|
| {기능명} | {데이터} | {테이블명} | 코기토 → 기능 → 데이터 |
```

---

## 05-design-system.md: 디자인 시스템

socrates 구조와 동일. 코기토 footer만 추가.

---

## 06-screens.md: 화면 목록

### /screen-spec 파이프라인 호환성 필수

이 파일은 **/screen-spec의 입력**이므로, socrates와 **동일한 포맷**을 유지해야 한다.

```markdown
# {프로젝트명} 화면 목록

## 화면 1: {화면명}
- ID: screen-01
- 경로: /{path}
- 기능: {연역된 기능}
- 컴포넌트: {컴포넌트 목록}
- 코기토 연결: 코기토 → {중간 단계} → 이 화면

## 화면 간 이동
```mermaid
graph LR
    screen-01 --> screen-02
    screen-02 --> screen-03
```
```

---

## 07-coding-convention.md: 코딩 컨벤션

socrates 구조와 동일. 코기토 footer만 추가.

---

## 08-cogito-chain.md: 코기토 연역 체인 [UNIQUE]

> **/doubt 고유 문서.** 코기토에서 모든 결정까지의 연역 경로를 기록한다.

### 상세 템플릿

`references/cogito-chain-template.md` 참조.

### 핵심 섹션

```
1. Cogito Statement (코기토 1문장)
2. Assumption Inventory (가정 목록 + 분류)
3. Deduction Chain (코기토 → 문제 → 기능 → 기술 → 아키텍처 → 도구)
4. Justification (각 전환 단계의 정당화)
5. Rejected Items (기각 목록 + 사유)
6. Cogito Consistency Matrix (코기토 일관성 검증)
```

---

## 09-doubt-audit.md: 의심 감사 보고서 [UNIQUE]

> **/doubt 고유 문서.** 전체 의심 과정의 투명한 기록.

### 상세 템플릿

`references/doubt-audit-template.md` 참조.

### 핵심 섹션

```
1. Burned Assumptions (소각된 가정 + 사유)
2. Survived Assumptions (생존 가정 + 증거)
3. Deduction Gaps (연역 빈틈 발견 + 해결)
4. Certainty Score Progression (Phase별 점수 변화)
5. Demon's Advocate Review (문서별 악마 검증 결과)
6. Pre-mortem (사전 부검)
```

---

## 문서 생성 순서

```
1. 08-cogito-chain.md  ← 먼저 생성 (다른 문서의 참조 기반)
2. 01-prd.md           ← 코기토 체인에서 기능 추출
3. 02-trd.md           ← 기능에서 기술 연역
4. 03-user-flow.md     ← 문제 정의에서 플로우 연역
5. 04-database-design.md ← 기능에서 데이터 연역
6. 05-design-system.md ← 기본 추천값
7. 06-screens.md       ← 기능-화면 매핑
8. 07-coding-convention.md ← 기술 스택 기반
9. 09-doubt-audit.md   ← 마지막 (전체 과정 회고)
```

---

## 서브에이전트 위임 프로토콜

### 위임 JSON 구조

```json
{
  "project_name": "{프로젝트명}",
  "cogito_statement": "{코기토 1문장}",
  "assumption_inventory": [
    {"id": "A1", "content": "...", "status": "x|?|!", "phase": "0.5|1"}
  ],
  "deduction_chain": {
    "cogito": "...",
    "problem": "...",
    "features": ["..."],
    "tech_stack": "...",
    "architecture": "...",
    "tools": ["..."]
  },
  "features": [
    {"name": "...", "deduction_path": "...", "necessity": "MUST|SHOULD"}
  ],
  "rejected_features": [
    {"name": "...", "reason": "...", "phase": "3"}
  ],
  "screens": ["..."],
  "tech_stack": "...",
  "personas": ["..."],
  "business_model": "...",
  "burned_assumptions": ["..."],
  "survived_assumptions": ["..."],
  "taste_decisions": [
    {"decision": "...", "chosen": "...", "reason": "..."}
  ],
  "certainty_scores": {
    "phase_0_5": 0.78,
    "phase_1": 0.47,
    "phase_2": 0.32,
    "phase_3": 0.17,
    "phase_4": 0.08
  },
  "user_level": "L1-L4"
}
```

### 위임 프로세스

```
Phase 5 진입 시:
1. 대화 내용을 위 JSON 구조로 압축
2. Agent({ subagent_type: "general-purpose", prompt: "9개 기획 문서 생성..." })
3. 서브에이전트가 mkdir -p docs/planning 후 9개 파일 생성
4. 메인 에이전트가 Glob("docs/planning/*.md")로 9개 파일 존재 확인
5. 파일 수 < 9이면 에러 보고 + 누락 파일 직접 생성 (폴백)
```

---

## 문서 품질 검증

### 필수 체크리스트

```
□ 9개 문서 모두 docs/planning/에 생성됨
□ 모든 문서 footer에 코기토 참조 포함
□ 01-prd.md에 명시적 기각 목록 포함
□ 02-trd.md에 Taste Decision 기록 포함
□ 06-screens.md가 socrates와 동일 포맷 (screen-spec 호환)
□ 08-cogito-chain.md에 전체 연역 체인 기록
□ 09-doubt-audit.md에 소각/생존 가정 기록
□ Mermaid 다이어그램 정상 렌더링
□ Demon's Advocate 검증 통과
```

### /screen-spec 호환성 검증

```
06-screens.md 필수 필드:
□ 화면별 ID (screen-01, screen-02...)
□ URL 경로
□ 기능 목록
□ 컴포넌트 목록
□ 화면 간 이동 다이어그램
```

---

## 마지막 업데이트
**날짜**: 2026-04-03
**버전**: 1.0.0
