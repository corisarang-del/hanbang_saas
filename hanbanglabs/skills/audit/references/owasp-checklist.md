# OWASP Top 10 체크리스트

> 웹 애플리케이션 보안 취약점 체크리스트 (2021 기준)

## 로드 시점
Security 모듈 실행 시

---

## 체크리스트

### A01: Broken Access Control (접근 제어 실패)
- [ ] 인증 없이 접근 가능한 엔드포인트가 있는가?
- [ ] CORS 정책이 올바르게 설정되었는가?
- [ ] 다른 사용자의 리소스에 접근 가능한가? (IDOR)
- [ ] 관리자 기능에 권한 검사가 있는가?

**Grep 패턴:**
```bash
# 인증 없는 라우트 찾기
grep -rn "app\.\(get\|post\|put\|delete\)" --include="*.py" --include="*.ts" --include="*.js"
# CORS 와일드카드
grep -rn "allow_origins.*\*\|Access-Control-Allow-Origin.*\*"
```

### A02: Cryptographic Failures (암호화 실패)
- [ ] 비밀번호가 해시 없이 저장되는가?
- [ ] HTTPS가 강제되는가?
- [ ] 민감 데이터가 로그에 기록되는가?

**Grep 패턴:**
```bash
# 평문 비밀번호 저장
grep -rn "password.*=.*request\|password.*=.*body"
# HTTP 하드코딩
grep -rn "http://" --include="*.py" --include="*.ts" --include="*.env"
```

### A03: Injection (인젝션)
- [ ] SQL 쿼리에 파라미터 바인딩을 사용하는가?
- [ ] 사용자 입력이 HTML에 이스케이프 없이 삽입되는가? (XSS)
- [ ] 사용자 입력이 시스템 명령어에 사용되는가? (Command Injection)

**Grep 패턴:**
```bash
# Raw SQL
grep -rn "execute.*f\"|cursor\.execute.*%" --include="*.py"
# dangerouslySetInnerHTML
grep -rn "dangerouslySetInnerHTML\|innerHTML" --include="*.tsx" --include="*.jsx"
# Command injection
grep -rn "exec\|spawn\|system\|popen" --include="*.py" --include="*.js"
```

### A04: Insecure Design (불안전한 설계)
- [ ] 비즈니스 로직에 rate limiting이 있는가?
- [ ] 실패 시 안전한 기본값으로 폴백하는가?

### A05: Security Misconfiguration (보안 설정 오류)
- [ ] 디버그 모드가 프로덕션에서 비활성화되는가?
- [ ] 기본 자격증명이 변경되었는가?
- [ ] 불필요한 포트/서비스가 노출되지 않는가?

**Grep 패턴:**
```bash
# 디버그 모드
grep -rn "DEBUG.*=.*True\|debug.*=.*true" --include="*.py" --include="*.env"
# 기본 시크릿 키
grep -rn "SECRET.*=.*secret\|SECRET.*=.*change" --include="*.py" --include="*.env"
```

### A06: Vulnerable Components (취약한 컴포넌트)
- [ ] `npm audit` / `pip-audit` 결과 Critical이 있는가?
- [ ] 오래된 의존성이 있는가?

### A07: Auth Failures (인증 실패)
- [ ] 비밀번호 강도 정책이 있는가?
- [ ] 브루트포스 방지가 있는가?
- [ ] 세션 만료가 설정되었는가?

### A08: Data Integrity (데이터 무결성)
- [ ] 의존성 무결성 검증이 있는가? (lock 파일)
- [ ] CI/CD 파이프라인이 안전한가?

### A09: Logging & Monitoring (로깅/모니터링)
- [ ] 로그인 실패가 기록되는가?
- [ ] 민감 데이터가 로그에 포함되지 않는가?

### A10: SSRF (서버 사이드 요청 위조)
- [ ] 사용자 입력 URL을 서버에서 fetch하는가?
- [ ] 내부 네트워크 접근이 차단되는가?

---

## 심각도 분류

| 심각도 | 기준 | 대응 |
|--------|------|------|
| **Critical** | 원격 코드 실행, 인증 우회, SQL 인젝션 | 즉시 수정 필수 |
| **High** | XSS, IDOR, 시크릿 노출 | 배포 전 수정 |
| **Medium** | CORS 미설정, 디버그 모드, 약한 해시 | 계획적 수정 |
| **Low** | 로깅 부족, 헤더 미설정 | 개선 권장 |
