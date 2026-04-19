---
name: auto-orchestrate
description: docs/planning/06-tasks.md를 분석하여 의존성 기반 자동 직렬/병렬 실행. Phase 병합까지 완전 자동화.
trigger: /orchestrate에서 "완전 자동화" 선택 시 내부 호출
---

> **HanBanglabs Codex profile**: 이 core 스킬은 한방SaaS의 Codex 작업 흐름용으로 동봉된다. 새 Codex 작업 상태는 `.codex` 기준으로 만들고, 원문 references 안의 Claude 전용 표현은 향후 별도 Claude 프로필에서 정리할 레거시 문맥으로만 해석한다.


# Auto-Orchestrate

> **역할**: `docs/planning/06-tasks.md`의 모든 태스크를 의존성 분석 기반으로 자동 실행. 구현, branch-backed Git Worktree, TDD, 리뷰, QA, 병합, 푸시까지 Phase 단위로 닫는 자동화 오케스트레이션.

---

## Pipeline Context

| 항목 | 내용 |
|------|------|
| **파이프라인 위치** | 5단계 (자동 개발) — 파이프라인의 실행 엔진 |
| **입력 소스** | `/tasks-generator` → `docs/planning/06-tasks.md` (Canonical Contract) |
| **출력 대상** | 구현된 소스 코드 + 테스트, `.claude/orchestrate-state.json`, `.codex/metrics/` |
| **품질 체인** | `references/quality-chain.md` — verification → evaluation → code-review → security → frontend |
| **전체 흐름** | `.claude/docs/master-pipeline.md` |

---

## 활성화 트리거

- `/orchestrate`에서 "완전 자동화" 선택 시
- `/auto-orchestrate` 직접 실행 시
- `--resume` 옵션으로 재개 시

---

## 핵심 워크플로우

### 실행 계약 (Canonical Contract)

- **태스크 문서 경로**: 항상 `docs/planning/06-tasks.md`를 기준으로 읽습니다. `docs/planning/TASKS.md`와 루트 `TASKS.md`는 레거시 참조로만 취급합니다.
- **태스크 ID**: `P0-T0.1`, `P2-R1-T1`, `P2-S1-T1`, `P2-S1-V` 형식을 표준으로 사용합니다.
- **Worktree/브랜치**: Phase 1+ 작업은 항상 `git worktree add <worktree> -b <phase-branch> main` 형태의 **브랜치 기반 Git Worktree**를 사용합니다. `git subtree`는 이 워크플로우의 표준이 아닙니다.
- **전문가 완료 조건**: specialist는 각 태스크를 Worktree에서 구현하고, TDD와 자체 검증을 끝낸 뒤 **해당 Phase 브랜치에 로컬 커밋**까지 완료한 상태에서만 `TASK_DONE:{task_id}:{commit_sha}`를 보고합니다.
- **병합/푸시 책임자**: 전문가 에이전트는 태스크 구현과 검증만 담당합니다. **Phase 리뷰, QA, 보안 게이트, main 병합, 원격 푸시는 오케스트레이터만 수행**합니다.

### 표준 실행 체인

```
태스크 선택
    ↓
전문가 위임
    ↓
Git Worktree 준비 (Phase 1+)
    ↓
TDD 사이클 (RED → GREEN → REFACTOR)
    ↓
전문가 자체 검증 + 로컬 커밋
    ↓
Phase 리뷰/QA/보안 게이트
    ↓
실패 시 → 같은 Phase 브랜치에서 TDD 루프로 복귀
    ↓
통과 시 → orchestrator가 main 병합
    ↓
orchestrator가 merge commit 확인 후 원격 push
```

### 1단계: `06-tasks.md` 파싱 + 의존성 분석
- kongkong2로 2번 읽기 (ID + 완료 조건)
- 의존성 그래프 구축 (Phase 0 = 의존성 없음)

### 2단계: Git Worktree 설정
- `06-tasks.md`에서 Phase별 Worktree/브랜치 경로 확인
- 없으면 `git worktree add <worktree> -b <phase-branch> main` 명령으로 생성
- **⚠️ 모든 Phase 작업은 반드시 Worktree에서 수행**
- **⚠️ subtree 기반 분기 전략은 사용하지 않음**

### 3단계: Task 실행 (TDD 필수!)
- 전문가 에이전트를 Task 도구로 호출
- **Phase 1+ 태스크: TDD 3단계 강제 (RED→GREEN→REFACTOR)**
- 프롬프트에 `TDD_MODE:RED_FIRST` 포함하여 전문가 호출
- 병렬 가능한 태스크 그룹화 (같은 Phase, 다른 파일, **최대 3-4개**)
- 프론트엔드 → 스크린샷 검증 필수
- 전문가는 자체 검증이 끝나면 **Phase 브랜치에 로컬 커밋**하고 `TASK_DONE:{task_id}:{commit_sha}` 형식으로 보고
- **⚡ CLI 출력 압축**: 전문가 에이전트는 모든 Bash 명령어에 압축 규칙을 적용 (`pytest --tb=short -q`, `git diff --stat` 등). 각 에이전트 .md에 압축 규칙 테이블 내장. 참조: `/Users/apple/.codex/skills/token-optimizer/SKILL.md`

### 4단계: 에러 복구 (컨텍스트 인식)
- 1-2회: 단순 재시도 (같은 에이전트 내)
- 3회: 새 에이전트로 이어서 진행 (컨텍스트 리셋)
- 4회: 프롬프트 단순화 후 재호출
- 5회: FAIL → CLAUDE.md 기록 후 건너뛰기
- **⚠️ 전문가 호출 시 반드시 `max_turns: 12` 설정 (컨텍스트 폭발 방지, 복합 태스크만 15)**

### 5단계: Phase 완료 → 품질 체인 실행
- 품질 게이트 검증 (테스트, 커버리지, 린트, 빌드, 타입, 보안)
- **품질 체인 실행 순서**: verification → evaluation → code-review → security-review(조건부) → frontend-review(조건부)
- 버그, 회귀, 취약점, 품질 미달 발견 시 → 같은 Phase 브랜치에서 specialist를 다시 호출하여 **TDD 루프 재진입**
- 슬랙 알림 전송 (웹훅 URL 설정된 경우)
- **전문가 에이전트는 여기서 멈추지 않고 `TASK_DONE`/`FAIL`만 보고**
- **일반 모드**: AskUserQuestion으로 병합/`/compact` 선택
- **Ultra-Thin 모드**: 경량 품질 검증 → 자동 병합 → `git push origin <target-branch>` 시도 → 즉시 다음 Phase

---

## tmux 병렬 모드 (`--tmux`)

> **핵심**: 각 태스크를 독립 tmux 패널의 Claude CLI 프로세스로 실행. 완전한 프로세스 격리.

### 기존 방식과의 차이

```
┌─────────────────────────────────────────────────────────────────┐
│  기존 (Task 도구 + run_in_background):                          │
│  ├── Claude Code 내부 서브에이전트                               │
│  ├── 서브에이전트 중첩 불가 (1단계만)                            │
│  └── 메인 컨텍스트 프로세스 공유                                 │
│                                                                 │
│  tmux 모드 (--tmux):                                            │
│  ├── 완전 독립 OS 프로세스                                       │
│  ├── 각 에이전트 자체 컨텍스트 윈도우 보유                       │
│  ├── 중첩 제한 없음                                              │
│  ├── 파일 기반 통신 (/tmp/task-*.done, /tmp/task-*-result.md)   │
│  └── 하나가 죽어도 나머지 영향 없음                              │
└─────────────────────────────────────────────────────────────────┘
```

### tmux 모드 워크플로우

```
1단계: 06-tasks.md 분석 → 의존성 기반 병렬 그룹 생성
    ↓
2단계: tmux 세션 생성 (tmux new-session -d -s vibe)
    ↓
3단계: 그룹별 순차 실행 (그룹 내 병렬)
  ├── 각 태스크마다 tmux split-window
  ├── claude --dangerously-skip-permissions -p '...' 실행
  └── 완료 신호: /tmp/task-{ID}.done
    ↓
4단계: 완료 모니터링 (while 루프로 .done 파일 체크)
    ↓
5단계: 결과 취합 (/tmp/task-{ID}-result.md 읽기)
    ↓
6단계: Phase 병합 → 다음 그룹 진행
```

### 서브에이전트 프롬프트 필수 포함 항목

```
작업 디렉터리: [프로젝트 절대 경로]
담당 태스크: [태스크 ID] - [태스크 설명]
참고 파일: [관련 파일 목록]
제약 조건: [건드리면 안 되는 파일/범위]
완료 신호: /tmp/task-[N].done 파일 생성
결과 기록: /tmp/task-[N]-result.md 에 작업 요약 작성
```

### 사용법

```bash
# tmux 병렬 모드 실행
/auto-orchestrate --tmux

# 최대 4개 동시 실행
/auto-orchestrate --tmux --parallel 4

# 특정 Phase만
/auto-orchestrate --tmux --phase 2

# 중단 후 재개
/auto-orchestrate --tmux --resume
```

> 상세 내용: `references/tmux-parallel.md`

---

## 제약 조건

### ✅ MUST DO
- TASKS.md의 "담당" 필드 확인 → 전문가 에이전트 호출
- 태스크 ID는 `P{N}-...` 형식을 그대로 전달
- Git Worktree 생성 후 해당 디렉토리에서 작업
- 에러 발생 시 CLAUDE.md에 기록
- specialist 완료 전 Worktree 브랜치 로컬 커밋 완료 여부 확인
- Phase 완료 시 오케스트레이터가 리뷰/QA/보안 게이트 검증, 병합, push 수행
- Phase 완료 후 슬랙 알림 (웹훅 URL 있으면)

### ⛔ MUST NOT DO
- 메인 에이전트가 소스 코드 직접 작성 (**절대 금지**)
- main 브랜치에서 직접 코드 작성 (Worktree 필수)
- specialist가 main 병합 또는 원격 push 수행
- Phase 완료 후 사용자 확인 없이 바로 다음 Phase 진행 (일반 모드)
- Ultra-Thin 모드가 아닌데 자동 병합

---

## CLI 옵션

| 옵션 | 설명 |
|------|------|
| `/auto-orchestrate` | 전체 자동 실행 |
| `--phase N` | 특정 Phase만 실행 |
| `--resume` | 중단된 작업 재개 |
| `--ralph` | RALPH 루프 모드 (50회 반복) |
| `--verify` | 태스크 누락 검증 |
| `--ultra-thin` | **Ultra-Thin 모드** (200개 태스크까지 지원) |
| `--tmux` | **tmux 병렬 모드** (독립 프로세스 기반 병렬 실행) |
| `--tmux --parallel N` | tmux 최대 동시 패널 수 (기본: 3) |

---

## 참조 라우팅

| Topic | Reference | Load When |
|-------|-----------|-----------|
| Phase 실행 상세 | references/phase-execution.md | Task 실행/병렬화 판단 시 |
| 품질 체인 | references/quality-chain.md | Phase 완료 후 품질 검증 시 |
| 병합 워크플로우 | references/merge-workflow.md | Phase 완료 후 병합 시 |
| 에러 처리 | references/error-handling.md | Task 실패/재시도 시 |
| tmux 병렬 실행 | references/tmux-parallel.md | `--tmux` 모드 선택 시 |

---

## 빠른 시작

### 초기 실행

```bash
# 1. 슬랙 웹훅 URL 확인
cat .claude/orchestrate-state.json

# 2. 태스크 문서 확인
cat docs/planning/06-tasks.md

# 3. 자동 실행
/auto-orchestrate

# 4. 결과 확인
cat .claude/orchestrate-state.json
```

### 재개

```bash
# 중단된 작업 재개 (완료된 태스크 건너뛰기)
/auto-orchestrate --resume
```

### Ultra-Thin 모드 (50-200개 태스크)

```bash
# 메인 컨텍스트 76% 절감, 오토 컴팩팅 불필요
/auto-orchestrate --ultra-thin
```

---

## 상태 파일

```
.claude/
├── orchestrate-state.json  ← 진행 상황, 슬랙 URL, 완료/실패 태스크
├── progress.txt            ← RALPH 학습 기록
└── goals/progress.md       ← 목표 진행률
```
