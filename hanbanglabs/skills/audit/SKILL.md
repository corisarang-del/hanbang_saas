---
name: audit
description: 보안(OWASP Top 10)/라이선스(SPDX)/개인정보(GDPR) 감사 + 구조화된 리포트 생성. Phase 5 품질 검증 이후 또는 독립 실행.
---

> **HanBanglabs Codex profile**: 이 core 스킬은 한방SaaS의 Codex 작업 흐름용으로 동봉된다. 새 Codex 작업 상태는 `.codex` 기준으로 만들고, 원문 references 안의 Claude 전용 표현은 향후 별도 Claude 프로필에서 정리할 레거시 문맥으로만 해석한다.


## Pipeline Context

| 항목 | 내용 |
|------|------|
| **파이프라인 위치** | Phase 5 (감사) — 품질 검증 이후 |
| **입력 소스** | 프로젝트 코드베이스 + `package.json`/`requirements.txt` |
| **출력 대상** | `docs/audit/audit-report-{date}.md` |
| **체크포인트 참조** | `.claude/docs/checkpoint-workflow.md` |
| **전체 흐름** | `.claude/docs/master-pipeline.md` |

---

# Audit (감사)

## 개요

보안, 라이선스, 개인정보 보호 관점에서 프로젝트를 체계적으로 감사하고 구조화된 리포트를 생성한다.

**핵심 원칙:** 출시 전 반드시 확인해야 할 3대 리스크를 자동으로 스캔.

---

## 활성화 트리거

| 유형 | 트리거 |
|------|--------|
| **명령어** | `/audit`, `/audit security`, `/audit license`, `/audit gdpr` |
| **자연어** | "보안 감사", "라이선스 확인", "GDPR 검사", "컴플라이언스", "취약점 스캔" |
| **자동** | Phase 5 완료 후 (auto-orchestrate 연동 시) |

---

## 3모듈 워크플로우

### Module 1: Security (보안) — Infrastructure-First 순서

> gstack 패턴 도입: 실제 침해는 코드 취약점보다 인프라 노출에서 발생한다. 인프라부터 감사한다.

```
Phase 1: Infrastructure Surface (인프라 공격 표면) — 최우선
   ├── 1a. 노출된 환경변수 탐지
   │   ├── CI/CD 로그에 시크릿 노출 여부
   │   ├── .env 파일이 git에 커밋된 이력 (git log --all -p -- '*.env')
   │   └── Docker 이미지 내 하드코딩된 시크릿
   │
   ├── 1b. Stale 크레덴셜 탐지
   │   ├── git 히스토리에 남은 API 키/토큰 (git log -p | grep -i 'api_key\|secret\|token')
   │   ├── 로테이션되지 않은 오래된 키
   │   └── 비활성화되지 않은 이전 팀원 크레덴셜
   │
   ├── 1c. 인프라 노출 확인
   │   ├── 잊혀진 staging/dev 서버 (프로덕션 DB 접근 가능 여부)
   │   ├── 공개된 S3 버킷 / 스토리지
   │   └── 불필요하게 열린 포트
   │
   └── 1d. 서드파티 통합 점검
       ├── 웹훅 입력 검증 여부
       ├── OAuth 콜백 URL 화이트리스트
       └── 서드파티 SDK 버전 및 취약점
       ↓
Phase 2: Dependency Scan (의존성 취약점)
   ├── npm audit / pip-audit / cargo audit
   └── 알려진 CVE 매칭
       ↓
Phase 3: Application Security (OWASP Top 10 코드 스캔)
   ├── Injection (SQL, XSS, Command)
   ├── Broken Authentication
   ├── Sensitive Data Exposure
   ├── Security Misconfiguration
   └── references/owasp-checklist.md 참조
       ↓
Phase 4: 심각도별 분류 (Critical/High/Medium/Low)
```

**왜 인프라 우선인가?**
- 코드 레벨 XSS 취약점은 WAF로 완화 가능하지만, 노출된 API 키는 즉시 악용 가능
- git 히스토리의 시크릿은 코드 리뷰로 잡히지 않음
- staging 서버의 프로덕션 DB 접근은 가장 흔한 실제 침해 경로

### Module 2: License (라이선스)

```
1. 의존성 라이선스 수집
   ├── npm: license-checker
   ├── pip: pip-licenses
   └── cargo: cargo-license
       ↓
2. SPDX 호환성 검증
   ├── references/spdx-compatibility.md 참조
   ├── 프로젝트 라이선스와 의존성 라이선스 호환 확인
   └── Copyleft 감염 위험 체크 (GPL → MIT 불가)
       ↓
3. 라이선스 충돌 리포트
```

### Module 3: Privacy (개인정보)

```
1. 데이터 흐름 분석
   ├── 사용자 입력 필드 추적
   ├── DB 스키마에서 PII 컬럼 식별
   └── API 응답에 PII 노출 확인
       ↓
2. GDPR 체크리스트
   ├── references/gdpr-checklist.md 참조
   ├── 동의 메커니즘 확인
   ├── 데이터 삭제 기능 확인
   └── 데이터 이동성 확인
       ↓
3. 개인정보 리스크 리포트
```

---

## 리포트 생성

리포트는 `docs/audit/audit-report-{date}.md`에 저장.

```
references/report-template.md 참조
```

---

## 제약조건

### MUST DO
- 각 모듈 실행 후 발견사항을 심각도별로 분류
- Critical/High 항목은 즉시 대응책 제시
- 리포트에 실행한 도구와 버전 명시
- 의존성 스캔은 실제 명령어 실행 (추측 금지)

### MUST NOT DO
- 스캔 없이 "문제 없습니다" 주장
- Critical 취약점을 Low로 다운그레이드
- 라이선스 충돌을 무시
- 리포트 없이 감사 완료 주장

---

## 참조 라우팅

| Topic | Reference | Load When |
|-------|-----------|-----------|
| OWASP Top 10 체크리스트 | references/owasp-checklist.md | Security 모듈 실행 시 |
| SPDX 라이선스 호환성 | references/spdx-compatibility.md | License 모듈 실행 시 |
| GDPR 체크리스트 | references/gdpr-checklist.md | Privacy 모듈 실행 시 |
| 리포트 템플릿 | references/report-template.md | 리포트 작성 시 |

---

## 빠른 시작

```bash
# 전체 감사
/audit

# 보안만
/audit security

# 라이선스만
/audit license

# GDPR만
/audit gdpr
```

---

## ⏭️ 다음 단계

> 감사 완료 후 Critical/High 항목이 있으면 즉시 수정 권장.

- Critical 발견 → 즉시 수정 + 재감사
- 라이선스 충돌 → 대체 라이브러리 검토
- GDPR 미준수 → 개인정보 처리 방침 업데이트
