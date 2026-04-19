---
name: tasks-generator
description: Domain-Guarded 화면 단위 태스크 구조로 TASKS.md를 생성합니다. 화면 요구사항과 도메인 리소스 간 Interface Contract Validation을 수행합니다.
---

> **HanBanglabs Codex profile**: 이 core 스킬은 한방SaaS의 Codex 작업 흐름용으로 동봉된다. 새 Codex 작업 상태는 `.codex` 기준으로 만들고, 원문 references 안의 Claude 전용 표현은 향후 별도 Claude 프로필에서 정리할 레거시 문맥으로만 해석한다.


# Tasks Generator: Domain-Guarded 태스크 생성

> "화면이 주도하되, 도메인이 방어한다"
> 백엔드 API가 화면에 종속되지 않으면서 화면 중심 개발을 가능하게 하는 구조

## Pipeline Context

| 항목 | 내용 |
|------|------|
| **파이프라인 위치** | 3단계 (태스크 생성) |
| **입력 소스** | `/screen-spec` → `specs/screens/*.yaml`, `specs/domain/resources.yaml`, `.codex/handoffs/handoff-*.json` |
| **출력 대상** | `/auto-orchestrate` → `docs/planning/06-tasks.md` (Canonical Contract) |
| **체크포인트 참조** | `.claude/docs/checkpoint-workflow.md` — ICV 체크포인트 + 태스크 구조 확인 |
| **전체 흐름** | `.claude/docs/master-pipeline.md` |

---

## 역할

기획 문서 또는 **기존 코드베이스**를 분석하여 오케스트레이터와 서브 에이전트가 사용할 **TASKS.md**를 생성합니다.

### ⚠️ 출력 경로 필수 규칙

> **TASKS.md는 반드시 `docs/planning/06-tasks.md`에 생성합니다!**
> **프로젝트 루트에 TASKS.md를 직접 생성하면 안 됩니다!**

```bash
# 반드시 먼저 디렉토리 생성!
mkdir -p docs/planning
```

```
❌ 금지: ./TASKS.md (프로젝트 루트)
✅ 필수: docs/planning/06-tasks.md
```

### v2.0 핵심 변경

| 영역 | v1.0 | v2.0 |
|------|------|------|
| **Task 구조** | 화면 결합 (P2-S1-T1: Backend) | 분리 (P2-R1: Resource, P2-S1: Screen) |
| **검증** | 연결점만 검증 | **Domain Coverage + 연결점 검증** |
| **워크플로우** | 화면 명세 직접 변환 | **Interface Contract Validation 포함** |

---

## 실행 모드

### 자동 감지 (기본)

```bash
/tasks-generator
```

1. `specs/domain/resources.yaml` 확인
2. `specs/screens/` 폴더 확인
3. 화면 명세 YAML이 있으면 → **Domain-Guarded 모드** (권장!)
4. `docs/planning/` 폴더만 있으면 → **문서 기반 모드**
5. 둘 다 없으면 → **코드 분석 모드**

### 명시적 모드 선택

```bash
/tasks-generator from-screens  # Domain-Guarded (권장!)
/tasks-generator from-docs     # 기획 문서 기반
/tasks-generator analyze       # 코드 분석 기반
```

---

## Domain-Guarded 워크플로우 (권장!)

| Phase | 설명 | 주요 작업 |
|-------|------|----------|
| **Phase 0** | Domain Resources + **핸드오프 확인** | `resources.yaml` + `.codex/handoffs/` 최신 파일 확인 |
| **Phase 1** | Screen 명세 추출 | 각 화면의 `data_requirements` 추출 |
| **Phase 2** | Interface Contract Validation | 화면 needs vs 리소스 fields 검증 (**실패 시 중단!**) |
| **Phase 3** | Backend Resource 태스크 생성 | P{N}-R{M}-T{X} 형식 (**docs-specialist 위임 가능**) |
| **Phase 4** | Frontend Screen 태스크 생성 | P{N}-S{M}-T{X} 형식 (**docs-specialist 위임 가능**) |
| **Phase 5** | Verification 태스크 생성 | P{N}-S{M}-V 형식 |

> **상세 내용**: `references/phase-details.md` 참조

### Phase 0: 핸드오프 파일 읽기 (세션 분리 지원)

```
Phase 0 시작 시:
1. Glob(".codex/handoffs/handoff-*.json")으로 최신 핸드오프 파일 탐색
2. 파일 존재 + next_skill이 "tasks-generator" → context_summary 로드
   - features, screens, tech_stack을 요약으로 활용
   - output_files 목록에서 specs/screens/*.yaml 경로 확인
3. 파일 없음 → 기존 방식 (specs/screens/ 직접 읽기)
```

### Phase 3-5: 서브에이전트 위임 (TASKS.md 생성)

```
태스크 수 20개 이상 예상 시: docs-specialist에 TASKS.md 작성 위임
  - Task({ subagent_type: "docs-specialist", prompt: "TASKS.md 생성..." })
  - 메인 컨텍스트는 태스크 구조와 의존성만 결정
  - 실제 파일 작성은 서브에이전트가 수행

태스크 수 20개 미만: 메인 컨텍스트에서 직접 작성
```

> **핸드오프 프로토콜 상세**: `.claude/docs/session-handoff-protocol.md` 참조

---

## Task ID 형식

| 형식 | 용도 | 예시 |
|------|------|------|
| `P{N}-R{M}-T{X}` | Backend Resource | P2-R1-T1: Products API |
| `P{N}-S{M}-T{X}` | Frontend Screen | P2-S1-T1: Product List UI |
| `P{N}-S{M}-V` | Screen Verification | P2-S1-V: 연결점 검증 |

### Phase 할당 규칙

| 유형 | Phase | 예시 |
|------|-------|------|
| 프로젝트 셋업 | P0 | P0-T0.1 |
| 공통 리소스 (Auth) | P1 | P1-R1: Auth Resource |
| 공통 레이아웃 | P1 | P1-S0: 공통 레이아웃 |
| 핵심 기능 | P2+ | P2-R1, P2-S1 |

---

## 병렬 실행 규칙

| 태스크 유형 | 병렬 가능 | 조건 |
|------------|----------|------|
| Resource 태스크간 | ✅ | 서로 의존하지 않으면 |
| Screen 태스크 | ❌ | Resource 완료 후 |
| 같은 Screen의 UI/Test | ❌ | UI 완료 후 Test |
| Verification | ❌ | 모든 관련 태스크 완료 후 |

---

## 핵심 규칙 (공통)

### TDD 워크플로우

```
Phase 1+ 태스크는 반드시:
1. RED: 테스트 먼저 작성 (실패 확인)
2. GREEN: 최소 구현 (테스트 통과)
3. REFACTOR: 리팩토링 (테스트 유지)
```

### Domain-Guarded 규칙

```
1. Interface Contract Validation 통과 필수
2. Resource 태스크와 Screen 태스크 분리
3. Backend 헌법 (api-design.md) 준수
4. Field Coverage 검증 포함
```

---

## 🔴 Phase 2 ICV 체크포인트 (필수!)

> **Phase 2 (Interface Contract Validation) 완료 후 반드시 실행합니다.**
> **참조: `.claude/docs/checkpoint-workflow.md`**

ICV 결과를 사용자에게 보여주고 확인합니다:

```json
{
  "questions": [{
    "question": "Interface Contract Validation 결과:\n\n• 화면 {N}개 vs 리소스 {M}개\n• 커버리지: {커버리지}%\n• 불일치 필드: {불일치 목록 또는 '없음'}\n\n결과가 맞나요?",
    "header": "Phase 2 ICV 체크포인트",
    "options": [
      {"label": "계속 진행", "description": "ICV 결과 확인, 태스크 생성 시작"},
      {"label": "불일치 수정", "description": "resources.yaml 또는 화면 명세 수정 후 재검증"},
      {"label": "다시 하기", "description": "ICV 재실행"}
    ],
    "multiSelect": false
  }]
}
```

---

## 🔴 Phase 4 태스크 구조 체크포인트 (필수!)

> **Phase 4 (Frontend Screen 태스크 생성) 완료 후, TASKS.md 최종 작성 전에 실행합니다.**

태스크 구조 전체 요약을 사용자에게 보여주고 확인합니다:

```json
{
  "questions": [{
    "question": "태스크 구조 요약:\n\n• 총 Phase: {N}개\n• Backend Resource 태스크: {M}개\n• Frontend Screen 태스크: {K}개\n• Verification 태스크: {V}개\n• 총 태스크: {total}개\n\n누락되거나 중복된 태스크가 있나요?",
    "header": "Phase 4 태스크 구조 확인",
    "options": [
      {"label": "확인 완료, TASKS.md 생성", "description": "태스크 구조가 적절함"},
      {"label": "수정 필요", "description": "태스크 추가/제거/변경"},
      {"label": "다시 하기", "description": "태스크 생성 재실행"}
    ],
    "multiSelect": false
  }]
}
```

---

## 참조 파일

| 파일 | 설명 |
|------|------|
| [phase-details.md](./references/phase-details.md) | Phase별 상세 가이드 |
| [tasks-rules.md](./references/tasks-rules.md) | 태스크 규칙 |
| [screen-based-tasks.md](./references/screen-based-tasks.md) | 화면 기반 태스크 |
| [domain-resource-validation.md](./references/domain-resource-validation.md) | 도메인 리소스 검증 |
| [connection-verification.md](./references/connection-verification.md) | 연결점 검증 |

---

## ⏭️ 다음 단계 (CRITICAL)

> **이 섹션은 스킬 완료 후 반드시 실행합니다.**

**TASKS.md 생성 완료 후 AskUserQuestion 실행:**

```json
{
  "questions": [{
    "question": "docs/planning/06-tasks.md 생성이 완료되었습니다!\n\n다음 단계를 선택해주세요:",
    "header": "다음 단계",
    "options": [
      {"label": "/project-bootstrap 실행 (권장)", "description": "프로젝트 환경 셋업 (백엔드/프론트엔드/Docker)"},
      {"label": "/auto-orchestrate 실행", "description": "이미 환경 셋업이 완료된 경우, 바로 자동 개발 시작"},
      {"label": "수동으로 진행", "description": "직접 개발 진행"}
    ],
    "multiSelect": false
  }]
}
```

**CRITICAL: 사용자가 스킬을 선택하면 반드시 `Skill` 도구로 즉시 실행!**

```
사용자 선택: "/project-bootstrap 실행"
    ↓
Skill({ skill: "project-bootstrap" })   ← 반드시 Skill 도구 호출!

사용자 선택: "/auto-orchestrate 실행"
    ↓
Skill({ skill: "auto-orchestrate" })    ← 반드시 Skill 도구 호출!

사용자 선택: "수동으로 진행"
    ↓
종료 메시지 출력
```

> **AskUserQuestion 결과를 텍스트로만 출력하지 말고,**
> **반드시 `Skill` 도구를 호출하여 다음 스킬을 실제 실행하세요.**

**권장 워크플로우:**
```
/socrates → /screen-spec → /tasks-generator → /project-bootstrap → /auto-orchestrate
```
