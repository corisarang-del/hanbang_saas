# HanBanglabs Claude 프로필 분리 계획

현재 `hanbanglabs/`는 Codex용 한방 프로필입니다. Claude Code용 HanBanglabs는 같은 core 철학을 공유하되, 설치 위치와 실행 도구가 다르므로 별도 프로필로 분리합니다.

## 분리 원칙

- Codex 기본 패키지는 `.codex/`, `hanbanglabs/`, 한방SaaS 앱 구조를 우선합니다.
- `.claude/`는 `create-hanbang-saas --include-claude`를 선택한 경우에만 생성 프로젝트에 포함합니다.
- Claude용 프로필은 Codex용 `SKILL.md`를 직접 덮어쓰지 않고, 별도 변환 산출물로 관리합니다.
- references 안의 Claude 계열 원문은 향후 Claude 프로필 변환의 입력 자료로 남깁니다.

## 현재 구조

```text
hanbanglabs/
├── manifest.json              # Codex core manifest
├── skills/                    # Codex용 core skills
└── profiles/
    └── claude/
        ├── manifest.json      # Claude용 skill/command/agent manifest
        ├── README.md
        ├── skills/
        ├── commands/
        └── agents/
```

## CLI 옵션 방향

| 옵션 | 생성 결과 |
|------|-----------|
| 기본 | Codex용 `.codex/` + `hanbanglabs/skills` |
| `--include-claude` | 기본 결과 + `.claude/` |
| 향후 `--hanbanglabs-profile claude` | Claude profile을 기본 작업 프로필로 선택 |

## 변환 순서

1. Codex core skill의 front matter와 실행 지침은 그대로 둡니다.
2. Claude용 profile 디렉토리에 Claude Code용 command, agent, skill wrapper를 생성합니다.
3. `.claude/commands`는 slash command 중심으로 얇게 만들고, 실제 장문 지침은 profile skill로 둡니다.
4. 한방SaaS 앱 구조 규칙은 Codex/Claude 양쪽에서 공유합니다.
5. npm 패키지에서는 기본 Codex-only scaffold를 유지하고 Claude는 opt-in으로 둡니다.

## 검증 기준

- 기본 scaffold에는 `.claude/`가 없어야 합니다.
- `--include-claude` scaffold에는 `.claude/settings.json`, `.claude/commands/*`가 있어야 합니다.
- Codex용 `hanbanglabs/skills`와 Claude용 profile 산출물이 서로 덮어쓰지 않아야 합니다.
