# SPDX 라이선스 호환성 매트릭스

> 프로젝트 라이선스와 의존성 라이선스 간 호환성 확인

## 로드 시점
License 모듈 실행 시

---

## 주요 라이선스 분류

### Permissive (허용적)
- MIT, BSD-2-Clause, BSD-3-Clause, ISC, Apache-2.0
- 거의 모든 프로젝트와 호환

### Weak Copyleft (약한 카피레프트)
- LGPL-2.1, LGPL-3.0, MPL-2.0
- 동적 링크 시 허용, 수정 시 공개 필요

### Strong Copyleft (강한 카피레프트)
- GPL-2.0, GPL-3.0, AGPL-3.0
- 파생물 전체 소스 공개 필요

---

## 호환성 매트릭스

| 프로젝트 \ 의존성 | MIT | Apache-2.0 | LGPL-3.0 | GPL-3.0 | AGPL-3.0 |
|-------------------|-----|------------|----------|---------|----------|
| **MIT** | ✅ | ✅ | ⚠️ | ❌ | ❌ |
| **Apache-2.0** | ✅ | ✅ | ⚠️ | ❌ | ❌ |
| **LGPL-3.0** | ✅ | ✅ | ✅ | ❌ | ❌ |
| **GPL-3.0** | ✅ | ✅ | ✅ | ✅ | ❌ |
| **AGPL-3.0** | ✅ | ✅ | ✅ | ✅ | ✅ |

- ✅ 호환 — 사용 가능
- ⚠️ 조건부 — 동적 링크만 허용
- ❌ 비호환 — 라이선스 충돌

---

## 위험 패턴

| 패턴 | 리스크 | 대응 |
|------|--------|------|
| MIT 프로젝트에 GPL 의존성 | 프로젝트 전체가 GPL 감염 | 대체 라이브러리 검토 |
| Apache-2.0에 GPL-2.0 의존성 | 특허 조항 충돌 | GPL-3.0 또는 대체 |
| 상용 프로젝트에 AGPL 의존성 | 소스 공개 의무 발생 | 즉시 제거 필요 |
| 라이선스 미명시 의존성 | 법적 리스크 불확실 | 저자에게 확인 |

---

## 검사 명령어

```bash
# Node.js
npx license-checker --summary
npx license-checker --failOn "GPL-3.0;AGPL-3.0"

# Python
pip install pip-licenses
pip-licenses --format=table --with-urls

# Rust
cargo install cargo-license
cargo license
```
