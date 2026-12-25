# 보안 / 로그인 / Access

## 현재 보안 구성

포함된 항목:

- 보안 헤더
- admin API 인증 필요
- 세션 로그인
- JWT 기반 httpOnly 쿠키
- `sameSite=Strict`
- Cloudflare Access 병행 가능
- 허용 이메일 목록 검사
- staging / production 분리

## 인증 모드

설정 키:

- `ADMIN_ACCESS_MODE`

지원 모드:

- `off`: 로컬 개발용
- `session`: 로그인 세션만 사용
- `cloudflare-access`: 서명이 확인된 Access 토큰만 사용
- `hybrid`: Access 또는 세션 둘 다 허용

권장값:

- 로컬: `off`
- staging: `hybrid`
- production: `hybrid` 또는 `cloudflare-access`

## 로그인 API

공개 인증 API:

- `GET /api/auth/me`
- `POST /api/auth/login`
- `POST /api/auth/logout`

필수 secret:

- `ADMIN_LOGIN_PASSWORD`
- `ADMIN_JWT_SECRET`

일반 var:

- `ADMIN_LOGIN_EMAIL`
- `ADMIN_ALLOWED_EMAILS`

## 첫 관리자

관리자 계정은 마이그레이션에 들어 있지 않습니다.

- `ADMIN_LOGIN_EMAIL`로 로그인하면 `admin_users`에 `super_admin`으로 등록됩니다.
- 이미 있는 계정이면 `super_admin`으로 맞추지만, 비활성화된 계정을 다시 켜지는 않습니다.
- `GITHUB_ALLOWED_USERS`로 들어온 계정은 처음에 `viewer`로 등록됩니다. 역할은 사용자 관리에서 올립니다.

## 세션 처리 방식

로그인 성공 시:

1. JWT 생성
2. `__Host-hanbang_saas_admin` 쿠키 발급
3. admin API 접근 시 쿠키 검증

## Cloudflare Access 병행

이 프로젝트는 `cf-access-jwt-assertion` 헤더의 토큰을 팀 도메인의 공개키로 검증하고, 그 안의 이메일을 사용합니다. `cf-access-authenticated-user-email` 헤더는 누구나 만들어 보낼 수 있어 믿지 않습니다.

필요한 var (둘 다 비어 있으면 Access 로그인은 꺼진 상태입니다):

- `ACCESS_TEAM_DOMAIN`: 팀 도메인. 예: `https://my-team.cloudflareaccess.com`
- `ACCESS_AUD`: Access 앱의 Application Audience (AUD) Tag. Zero Trust > Access controls > Applications > 앱 편집 > Additional settings에서 복사

Access로 들어온 이메일도 `admin_users`에 활성 계정으로 있어야 합니다. 첫 관리자는 `ADMIN_LOGIN_EMAIL`로 한 번 로그인해 등록하고, 나머지는 사용자 관리에서 추가합니다.

따라서:

- Access 정책으로 1차 제한
- 앱 세션 로그인으로 2차 제어

구성도 가능합니다.

## 허용 이메일

예:

```jsonc
"ADMIN_ALLOWED_EMAILS": "founder@example.com,ops@example.com"
```

세션 로그인과 Access 모두 이 목록을 통과해야 합니다.

## 역할

- `/agents/*`와 `/api/admin/agt/*`는 `editor` 이상만 사용할 수 있습니다.
- 사용자 관리는 `admin` 이상만 할 수 있고, 자기보다 높은 역할의 계정을 만들거나 바꾸거나 지울 수 없습니다.
- 계정을 비활성화하면 세션이 남아 있어도 바로 막힙니다.

## 보안 헤더

주요 헤더:

- `Content-Security-Policy`
- `Referrer-Policy`
- `X-Content-Type-Options`
- `X-Frame-Options`
- `Permissions-Policy`
- `Cross-Origin-Opener-Policy`
- `Cross-Origin-Resource-Policy`
- `Strict-Transport-Security`

WebSocket 예제 라우트는 업그레이드 충돌을 피하기 위해 헤더 처리에서 예외 처리했습니다.

## 추가 권장사항

운영 전 권장:

- `ADMIN_ACCESS_MODE=cloudflare-access` 또는 `hybrid`
- Access 앱 생성
- GitHub branch protection 활성화
- Cloudflare WAF 룰 추가
- 로그인 비밀번호를 충분히 길게 설정
- AI provider key와 Images token 분리
- R2/KV는 최소 권한 토큰 사용