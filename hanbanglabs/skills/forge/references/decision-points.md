# Forge 결정 포인트

## 모든 결정 포인트 목록

| Phase | 결정 | 선택지 | 기본값 |
|-------|------|--------|--------|
| 0 | 시작 지점 | 브레인스토밍/기획/명세/빌드 | 기획부터 |
| 0 | 브레인스토밍 방식 | eureka/neurion | eureka |
| 2 | 기획 리뷰 | 리뷰/건너뛰기 | 리뷰 |
| 4 | 빌드 방식 | auto-orchestrate/harness/건너뛰기 | harness |
| 4 | 사이클 수 (harness) | 1/3/5/커스텀 | 3 |
| 4 | 품질 기준 (harness) | 관대/기본/엄격/커스텀 | 기본(7) |
| 5 | 자가개선 | fix/security/frontend/건너뛰기 | fix |

## 결정 기준 가이드

### 빌드 방식 선택 기준

| 상황 | 추천 |
|------|------|
| 엄격한 TDD + 코드 품질 중요 | /auto-orchestrate |
| 빠른 프로토타입 + 시각적 QA | /harness |
| 기존 프로젝트에 기능 추가 | /auto-orchestrate |
| 처음부터 새 앱 | /harness |
| 복잡한 백엔드 로직 | /auto-orchestrate |
| UI 중심 앱 | /harness |

### 자가개선 선택 기준

| 빌드 결과 | 추천 |
|-----------|------|
| 에러/경고 존재 | /autoresearch fix |
| 인증/결제 기능 포함 | /autoresearch security |
| UI 중심 앱 | /autoresearch-frontend |
| 에러 없고 보안 불필요 | 건너뛰기 |
