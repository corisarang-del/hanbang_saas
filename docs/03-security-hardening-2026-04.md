# 2026-04 Security Hardening

이 문서는 `fireauto-secure` 기준으로 2026-04에 보일러플레이트에 추가 반영한 보안 기본값만 따로 정리한 문서다.

이 문서는 현재 repo에서 `socrates -> screen-spec -> tasks-generator -> 구현` 흐름 뒤에 붙는 보안 확인 기준으로 읽으면 된다.  
planning 단계에서 공개 화면, 관리자 화면, API 경계를 먼저 정하고, 구현 후 이 문서 기준으로 빠진 기본값이 없는지 확인한다.

## 반영 내용

- GitHub OAuth는 `GITHUB_ALLOWED_USERS`가 비어 있으면 시작되지 않는다.
- 공개 lead 제출은 입력 길이 제한과 공백 정리를 거친다.
- 분당 rate limit만 두지 않고 일일 quota도 같이 둔다.
- AI 실패 응답은 내부 설정값이나 업스트림 오류 원문을 그대로 노출하지 않는다.

## 기본 quota

- `POST /api/auth/login`: `10/min`, `100/day`
- `GET /api/auth/github`: `10/min`, `100/day`
- `POST /api/public/leads`: `5/min`, `20/day`
- `POST /api/admin/email/send`: `10/min`, `100/day`
- `POST /api/admin/ai/*`: `20/min`, `200/day`

## 운영 원칙

- GitHub OAuth를 켜려면 `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `ADMIN_JWT_SECRET`, `GITHUB_ALLOWED_USERS`를 모두 채워야 한다.
- 공개 입력은 최소 길이 검증만 두지 말고 최대 길이도 함께 둔다.
- 관리자 생성형 API와 메일 발송 API는 minute rate limit만으로 끝내지 말고 daily quota를 둔다.
- 사용자에게 돌려주는 오류 메시지는 내부 provider 이름, secret 존재 여부, 업스트림 원문을 직접 드러내지 않는다.

## planning 단계에서 먼저 정해야 하는 것

- 공개 엔드포인트와 관리자 엔드포인트를 어디서 나눌지
- 관리자만 가능한 작업과 공개 사용자도 가능한 작업을 어떻게 나눌지
- 새 기능이 기존 `worker/src/biz/*` 패턴을 재사용할지 새 도메인 모듈이 필요한지
- 첫 번째 공개 API와 첫 번째 관리자 API에 어떤 제한이 필요한지

## 새 한방 SaaS에도 그대로 가져갈 기본값

- 공개 API와 관리자 API를 섞지 않는다.
- minute rate limit만 두지 말고 daily quota까지 같이 본다.
- OAuth 또는 관리자 로그인은 allowlist나 명시적 접근 통제가 없는 기본 공개 모드로 두지 않는다.
- 공개 입력은 trim, 최대 길이 제한, 오류 메시지 축약을 기본값으로 둔다.
- GPS 같은 민감 정보는 저장하지 않는다.
