# Audit Report Template

> 감사 결과를 구조화하여 기록하는 템플릿

## 로드 시점
리포트 작성 시

---

## 템플릿

```markdown
# Audit Report

**프로젝트**: {project-name}
**날짜**: {YYYY-MM-DD}
**감사 범위**: Security / License / Privacy
**실행자**: Claude Labs `/audit`

---

## 요약

| 모듈 | Critical | High | Medium | Low | 총계 |
|------|----------|------|--------|-----|------|
| Security | 0 | 0 | 0 | 0 | 0 |
| License | 0 | 0 | 0 | 0 | 0 |
| Privacy | 0 | 0 | 0 | 0 | 0 |
| **합계** | **0** | **0** | **0** | **0** | **0** |

**전체 판정**: PASS / WARN / FAIL

---

## Security 결과

### 의존성 취약점

실행 명령어: {npm audit / pip-audit / cargo audit}
실행 시간: {timestamp}

| 패키지 | 버전 | CVE | 심각도 | 대응 |
|--------|------|-----|--------|------|
| {pkg} | {ver} | {cve} | {sev} | {fix} |

### OWASP Top 10 스캔

| 항목 | 상태 | 발견사항 |
|------|------|---------|
| A01: Broken Access Control | PASS/FAIL | {details} |
| A02: Cryptographic Failures | PASS/FAIL | {details} |
| A03: Injection | PASS/FAIL | {details} |
| A04: Insecure Design | PASS/FAIL | {details} |
| A05: Security Misconfiguration | PASS/FAIL | {details} |
| A06: Vulnerable Components | PASS/FAIL | {details} |
| A07: Auth Failures | PASS/FAIL | {details} |
| A08: Data Integrity | PASS/FAIL | {details} |
| A09: Logging & Monitoring | PASS/FAIL | {details} |
| A10: SSRF | PASS/FAIL | {details} |

### 시크릿 탐지

| 파일 | 유형 | 심각도 |
|------|------|--------|
| {file} | {type} | {sev} |

---

## License 결과

### 의존성 라이선스 요약

| 라이선스 | 패키지 수 | 호환성 |
|---------|-----------|--------|
| MIT | {n} | PASS |
| Apache-2.0 | {n} | PASS |
| GPL-3.0 | {n} | FAIL |

### 라이선스 충돌

| 의존성 | 라이선스 | 프로젝트 라이선스 | 상태 |
|--------|---------|-----------------|------|
| {dep} | {license} | {project-license} | PASS/FAIL |

---

## Privacy 결과

### PII 데이터 매핑

| 데이터 | 위치 | 암호화 | 삭제 가능 |
|--------|------|--------|-----------|
| {data} | {location} | YES/NO | YES/NO |

### GDPR 준수 현황

| 항목 | 상태 | 비고 |
|------|------|------|
| 동의 메커니즘 | PASS/FAIL | {note} |
| 데이터 삭제 | PASS/FAIL | {note} |
| 데이터 이동성 | PASS/FAIL | {note} |
| 데이터 최소화 | PASS/FAIL | {note} |
| 암호화 저장 | PASS/FAIL | {note} |

---

## 권장 조치

### Critical (즉시 수정)
1. {action}

### High (배포 전 수정)
1. {action}

### Medium (계획적 수정)
1. {action}

### Low (개선 권장)
1. {action}

---

## 감사 환경

| 항목 | 값 |
|------|-----|
| OS | {os} |
| 런타임 | {runtime} |
| 패키지 매니저 | {package-manager} |
| 스캔 도구 버전 | {tool-versions} |
```
