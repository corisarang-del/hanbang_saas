# Forge 파이프라인 흐름도

## 전체 파이프라인

```
┌─────────────────────────────────────────────────────────┐
│                    /forge 시작                            │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Phase 0: 진입점                                         │
│  ├── "브레인스토밍" → /eureka OR /neurion                │
│  ├── "기획부터" → Phase 1                                │
│  ├── "명세부터" → Phase 3                                │
│  └── "빌드부터" → Phase 4                                │
│                                                          │
│  Phase 1: 심층 기획                                      │
│  └── /socrates v2 (40-50 질문, 9개 문서)                 │
│                                                          │
│  Phase 2: 기획 리뷰 [선택]                               │
│  └── /council v2 (CTO + UX + Security)                   │
│      └── council-report.md                               │
│                                                          │
│  Phase 3: 명세 생성                                      │
│  ├── /screen-spec → YAML 화면 명세                       │
│  └── /tasks-generator → 06-tasks.md                      │
│                                                          │
│  Phase 4: 빌드 [선택]                                    │
│  ├── /auto-orchestrate (구조화 TDD)                      │
│  └── /harness v2 (eval 루프 + 설정 가능 사이클)          │
│                                                          │
│  Phase 5: 자가개선 [선택]                                │
│  ├── /autoresearch fix (에러 수정)                       │
│  ├── /autoresearch security (보안 감사)                  │
│  └── /autoresearch-frontend (UI QA)                      │
│                                                          │
│  Phase 6: 최종 리포트                                    │
│  └── forge-report.md                                     │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

## 예상 소요 시간

| Phase | 최소 | 일반 | 최대 |
|-------|------|------|------|
| Phase 0 (브레인스토밍) | 5분 | 15분 | 30분 |
| Phase 1 (소크라테스) | 20분 | 40분 | 60분 |
| Phase 2 (카운슬) | 5분 | 10분 | 20분 |
| Phase 3 (명세) | 5분 | 15분 | 30분 |
| Phase 4 (빌드) | 1시간 | 3시간 | 8시간 |
| Phase 5 (자가개선) | 10분 | 30분 | 2시간 |
| **전체** | **~2시간** | **~5시간** | **~12시간** |

## 세션 분리 권장 지점

| 지점 | 이유 |
|------|------|
| Phase 1 → Phase 2 | socrates 대화로 컨텍스트 소모 큼 |
| Phase 3 → Phase 4 | 명세 생성 후 빌드 전 검토 시간 |
| Phase 4 → Phase 5 | 빌드 결과 확인 후 개선 여부 결정 |
