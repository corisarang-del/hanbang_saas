---
name: autoresearch-frontend
description: >
  프론트엔드 프로젝트에 autoresearch(재귀적 자기개선) 루프를 적용하는 스킬.
  agent-browser(Chrome MCP)로 DOM + 스크린샷 + 콘솔 에러를 자동 수집하여 Frozen Metric을 구성하고,
  에이전트가 코드를 수정 → 테스트 → keep/revert하는 자율 실험 루프를 실행한다.
  2계층 RSI(Inner: 코드 개선, Outer: 전략 개선)를 지원한다.
trigger: >
  "프론트엔드 자동 개선", "UI 자동 테스트 루프", "autoresearch 프론트엔드",
  "자동으로 UI 개선해줘", "밤새 프론트엔드 돌려줘", "RSI 루프",
  "agent-browser로 테스트", "화면 자동 점검", "회귀 테스트 자동화"
---

> **HanBanglabs Codex profile**: 이 core 스킬은 한방SaaS의 Codex 작업 흐름용으로 동봉된다. 새 Codex 작업 상태는 `.codex` 기준으로 만들고, 원문 references 안의 Claude 전용 표현은 향후 별도 Claude 프로필에서 정리할 레거시 문맥으로만 해석한다.


# Autoresearch Frontend (v1.0)

> autoresearch 코어의 프론트엔드 도메인 특화.
> agent-browser(Chrome MCP)가 "눈으로 봐야 아는 것"을 메트릭화하여 자율 개선 루프를 가능하게 한다.

---

## 1. Karpathy 원칙 매핑

| autoresearch 원칙 | 프론트엔드 적용 |
|---|---|
| 고정 인프라 (prepare.py) | Chrome MCP 테스트 러너 + 메트릭 수집 |
| 단일 수정 파일 (train.py) | 개선 대상 컴포넌트/페이지 |
| 연구 디렉티브 (program.md) | 개선 목표 정의 (UX, 성능, 접근성) |
| Frozen Metric (val_bpb) | 복합 점수: error + dom + form + visual |
| keep/revert (git) | 메트릭 개선 시 commit, 아니면 reset |

---

## 2. Frozen Metric 정의

### 복합 점수

```python
score = (
    error_score * w_error +     # 콘솔 에러 0개=100, 1개당 -20
    dom_score * w_dom +          # 접근성 트리 검증 통과율
    form_score * w_form +        # 폼 입력→제출 성공률
    visual_score * w_visual      # 레이아웃 정상 여부
)
# 기본 가중치: error=0.35, dom=0.25, form=0.25, visual=0.15
```

### 메트릭 수집 방법

| 메트릭 | Chrome MCP 도구 | 측정 방법 |
|--------|----------------|----------|
| 콘솔 에러 수 | `read_console_messages` | error/warning 카운트 |
| DOM 접근성 | `read_page` / `get_page_text` | 필수 요소 존재 여부 |
| 폼 성공률 | `form_input` → `computer click` | 제출 후 성공 상태 확인 |
| 시각 정상 | `javascript_tool` (getBoundingClientRect) | 요소 위치/크기 범위 체크 |

---

## 3. 실행 모드

### 모드 1: 셋업 (`/autoresearch-frontend setup`)

1. 사용자 인터뷰:
   - 대상 프로젝트 경로
   - dev 서버 실행 커맨드 (예: `npm run dev`)
   - 테스트할 경로 목록 (예: `/`, `/dashboard`, `/form`)
   - 개선 목표 (UX, 성능, 접근성, 에러 제거)
   - 수정 범위 (특정 컴포넌트 or 전체)

2. 생성 파일:
   - `autoresearch/outer/program.md` — 연구 디렉티브
   - `autoresearch/eval/test-routes.json` — 테스트 경로 + 기대 상태
   - `autoresearch/eval/metric_weights.json` — 기본 가중치
   - `autoresearch/inner_results.tsv` — 헤더

3. 베이스라인 실행:
   - dev 서버 시작
   - Chrome MCP로 전 경로 순회
   - 초기 메트릭 기록

### 모드 2: Inner Loop (`/autoresearch-frontend run`)

```
LOOP FOREVER:
│
├── 1. program.md 읽기 → 개선 방향 파악
│
├── 2. 대상 코드 수정 (한 번에 하나의 가설만)
│
├── 3. git commit -m "experiment: {설명}"
│
├── 4. eval 실행:
│      a. Chrome MCP: tabs_create → navigate to dev server
│      b. 각 test-route에 대해:
│         - read_page → DOM 구조 검증
│         - read_console_messages → 에러 수집
│         - 폼이 있으면 form_input + click 시뮬레이션
│         - javascript_tool → 레이아웃 검증
│      c. 복합 점수 산출
│
├── 5. 판정:
│      ├── 점수 개선 → keep
│      ├── 점수 동일/악화 → git reset --hard HEAD~1
│      └── crash → 기록 후 revert
│
├── 6. inner_results.tsv 기록
│
└── 7. 다음 가설 → 1로 (NEVER STOP)
```

### 모드 3: RSI 루프 (`/autoresearch-frontend rsi`)

```
[Outer Loop]
1. outer/program.md + metric_weights.json 읽기
2. Inner Loop N회 실행 (기본 30회)
3. Inner Loop 결과 분석:
   - 최종 점수, 수렴 회차, 실험당 평균 개선폭
   - 어떤 종류의 변경이 가장 효과적이었나 패턴 추출
4. outer_score 산출 (meta_eval/ — 절대 수정 불가):
   outer_score = final_score*0.5 + convergence_speed*0.3 + improvement_per_exp*0.2
5. 전략 수정 (한 번에 하나만):
   - program.md 목표/힌트 변경
   - 또는 metric_weights.json 가중치 조정 (포화 축↓, 미달 축↑)
   - 또는 수정 범위 확장/축소
6. strategy_log.tsv + autoresearch.md 기록
7. → 1로 (NEVER STOP)
```

핵심 규칙:
- **meta_eval/ 은 어떤 루프도 수정하지 않는다** (Level 0)
- **eval/ 은 Inner Loop가 수정하지 않는다** (Level 1.5)
- **Outer Loop는 코드를 직접 수정하지 않는다** — 전략만 수정

### 모드 4: 보고서 (`/autoresearch-frontend report`)

- 총 실험 수, 성공률 (Inner + Outer)
- 베이스라인 vs 현재 (% 개선)
- TOP 3 효과적 변경
- Outer Loop 전략 변화 히스토리
- git log에서 keep된 커밋 목록

---

## 4. test-routes.json 구조

```json
[
  {
    "path": "/",
    "name": "메인 대시보드",
    "checks": {
      "required_elements": ["nav", "main", "table"],
      "no_console_errors": true,
      "forms": []
    }
  },
  {
    "path": "/form/input",
    "name": "입력 폼",
    "checks": {
      "required_elements": ["form", "input[name=date]"],
      "no_console_errors": true,
      "forms": [
        {
          "fields": {"date": "2026-03-15", "name": "test"},
          "submit_button": "저장",
          "success_indicator": "저장 완료"
        }
      ]
    }
  }
]
```

---

## 5. 디렉토리 구조

### 프로젝트에 생성되는 런타임 파일

```
project-root/
└── autoresearch/
    ├── meta_eval/                  # Level 0: 절대 불변
    │   └── outer_score.py          # Outer Loop Frozen Metric
    ├── outer/                      # Level 1: Outer Loop만 수정
    │   ├── program.md              # 연구 디렉티브
    │   ├── metric_weights.json     # 메트릭 가중치
    │   └── strategy_log.tsv        # Outer Loop 실험 기록
    ├── eval/                       # Level 1.5: 고정 (Inner 기준)
    │   ├── test-routes.json        # 테스트 경로 정의
    │   └── score_calculator.py     # 복합 점수 (가중치는 outer에서 읽음)
    ├── target/                     # Level 2: Inner Loop가 수정
    │   └── [프로젝트 소스코드 심링크 or 경로]
    ├── inner_results.tsv
    ├── outer_results.tsv
    ├── autoresearch.md             # 2계층 세션 문서
    └── backups/
```

---

## 6. 전제 조건

- Chrome MCP (claude-in-chrome) 설치 및 활성화
- 대상 프로젝트의 dev 서버 실행 가능
- git 초기화 완료

---

## 7. 핵심 규칙

```
1. eval/ 디렉토리는 Inner Loop가 절대 수정하지 않는다 — Frozen Metric 원칙
2. meta_eval/ 디렉토리는 어떤 루프도 절대 수정하지 않는다
3. 한 번에 하나의 가설만 테스트 — 여러 변경 동시 적용 금지
4. 모든 실험을 results.tsv에 기록 — 실패도 기록
5. dev 서버 크래시 시 재시작 후 계속 — 루프 중단 사유 아님
6. program.md의 수정 불가 파일을 절대 건드리지 않음
7. NEVER STOP — 아이디어 고갈 시 이전 near-miss 조합, 급진적 변경 시도
8. 새 에이전트가 autoresearch.md만 읽고 이어받을 수 있어야 한다
```

---

## 8. 참고 자료

- autoresearch 코어 스킬: `.codex/skills/autoresearch/SKILL.md`
- Karpathy autoresearch: https://github.com/karpathy/autoresearch
- autoresearch-rl (Vivek): RL 후훈련에 autoresearch 패턴 적용
- Frozen Metric 철학: https://hybridhorizons.substack.com/p/the-frozen-metric-of-autoresearch
