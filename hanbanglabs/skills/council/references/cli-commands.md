# clabs CLI 명령어 참조

Clabs 터미널 앱의 inter-pane 통신 도구. Unix domain socket (`$CLABS_SOCKET`)을 통해 Clabs 앱과 통신한다.

---

## 환경변수

| 변수 | 설명 | 예시 |
|------|------|------|
| `CLABS_SOCKET` | 소켓 경로 | `~/.clabs/sock` |
| `CLABS_PANE_ID` | 현재 페인 ID | `pane-default-tab1` |
| `CLABS_APP` | Clabs 내부 여부 | `1` |

---

## 명령어

### 페인 목록 조회

```bash
clabs pane list
```

출력 (JSON):
```json
[
  {"pane_id": "pane-default-tab1", "pid": 12345, "alive": true},
  {"pane_id": "pane-1709123456-1", "pid": 12346, "alive": true}
]
```

### 텍스트 전송

```bash
# 직접 메시지
clabs pane send pane-2 "안녕하세요, 리뷰를 부탁합니다"

# 파일 내용 전송
clabs pane send pane-2 --file /tmp/review-request.md
```

### 출력 버퍼 읽기

```bash
# 최근 100줄 (기본)
clabs pane read pane-2

# 최근 50줄
clabs pane read pane-2 --lines 50
```

출력: JSON 문자열 배열 (각 요소는 PTY 출력 청크)

### 응답 대기

```bash
# 기본 (generic, 120초)
clabs pane wait-response pane-2

# Claude CLI 전용 (3초 idle + 프롬프트 감지)
clabs pane wait-response pane-2 --timeout 180 --cli-type claude

# Gemini CLI
clabs pane wait-response pane-2 --cli-type gemini
```

출력:
```json
{"response": "리뷰 내용..."}
```

### 전송 + 응답 수집 (원샷)

**가장 많이 사용하는 명령어**

```bash
clabs pane get-response pane-2 "이 기획을 리뷰해주세요: ..." --timeout 180 --cli-type claude
```

파일로 보낼 때:
```bash
clabs pane get-response pane-2 --file /tmp/review-request.md --timeout 180 --cli-type gemini
```

---

## CLI 타입별 응답 감지

| cli-type | idle 임계 | 프롬프트 패턴 | 비고 |
|----------|----------|--------------|------|
| `claude` | 3초 | `❯` 또는 `>` | Claude Code |
| `gemini` | 5초 | `>` | Gemini CLI |
| `codex` | 5초 | `$` | Codex CLI |
| `generic` | 8초 | (없음) | 침묵만으로 판정 |

---

## 에러 처리

| 상황 | 출력 | 대응 |
|------|------|------|
| Clabs 미실행 | `Cannot connect to Clabs` | Clabs 앱 실행 확인 |
| 페인 없음 | `PTY not found: pane-X` | `clabs pane list`로 확인 |
| 타임아웃 | 마지막까지 수집된 출력 반환 | 타임아웃 증가 또는 CLI 상태 확인 |

---

## 스킬에서 사용 패턴

```bash
# Phase 0: 환경 확인
if [ -z "$CLABS_SOCKET" ]; then
  echo "Clabs 터미널에서 실행해주세요"
  exit 1
fi

# 페인 목록 가져오기
panes=$(clabs pane list)

# 리뷰 요청 전송 + 응답 수집
response=$(clabs pane get-response "$target_pane" \
  "다음 기획을 리뷰해주세요: $summary" \
  --timeout 180 --cli-type "$cli_type")

# 응답에서 JSON 추출
echo "$response" | jq -r '.response'
```
