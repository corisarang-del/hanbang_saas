# Evidence Tracking (증거 추적)

> 검증 증거를 자동으로 수집하고 추적하는 시스템

## 로드 시점
검증 실행 시 자동 로드

---

## 증거 추적 프로토콜

### 1. 데이터 수집

검증 명령어 실행 시 다음을 자동 기록:

| 필드 | 설명 | 예시 |
|------|------|------|
| `command` | 실행한 명령어 | `npm test` |
| `exit_code` | 종료 코드 | `0` (성공), `1` (실패) |
| `passed` | 통과한 테스트 수 | `34` |
| `failed` | 실패한 테스트 수 | `0` |
| `timestamp` | 실행 시간 | ISO 8601 형식 |
| `output_snippet` | 출력 핵심 부분 (최대 500자) | `34 passed, 0 failed` |

### 2. 실패 카운터

동일한 검증 대상에 대한 연속 실패를 추적:

```
failure_counter = {
  "npm test": { consecutive: 0, total: 0 },
  "npm run build": { consecutive: 0, total: 0 }
}
```

**실패 카운터 규칙:**
- 성공 시 → `consecutive` 리셋, `total` 유지
- 실패 시 → `consecutive` + 1, `total` + 1
- `consecutive >= 3` → systematic-debugging 권장 트리거

### 3. 수정 사이클 추적

```
수정 사이클 = 실패 → 코드 수정 → 재검증
```

| 사이클 | 설명 |
|--------|------|
| 0 사이클 | 첫 검증에 통과 (이상적) |
| 1-2 사이클 | 정상 범위 |
| 3+ 사이클 | systematic-debugging 필요 |

### 4. 캐시 파일 위치

```
.claude/cache/verification-evidence.json
```

- 세션 시작 시 초기화 (이전 세션 데이터는 last-session.json으로 이동)
- `/session-report`가 이 파일을 읽어 리포트에 포함
- 파일이 없으면 자동 생성

### 5. Phase 완료 시 증거 요약

Phase 완료를 주장할 때 다음 요약을 포함:

```
## 검증 증거 요약
- 검증 실행: {n}회
- 통과율: {pass_rate}%
- 수정 사이클: {cycle_count}회
- 최종 상태: PASS/FAIL
```

---

## session-report 연동

`/session-report` 스킬이 `verification-evidence.json`을 읽어 리포트의 "품질 메트릭" 섹션에 포함:

| 메트릭 | 소스 |
|--------|------|
| 테스트 통과율 | `summary.pass_rate` |
| 검증 실행 횟수 | `cycles.total_runs` |
| 수정 사이클 수 | `cycles.fix_cycles` |
| 최종 상태 | `summary.last_status` |

이를 통해 세션 종료 시 전체 작업의 품질을 정량화할 수 있다.
