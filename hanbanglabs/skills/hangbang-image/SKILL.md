---
name: hangbang-image
description: Build HangBang-style repeatable image prompts and generate local image files through the bundled Codex OAuth Responses script. Use for character profile boards, LINE sticker sheets, pet infographics, live-action actor sheets, anime character sheets, and movie storyboard sheets.
---

# HangBang Image

Use this skill when the user wants a repeatable local image workflow for image assets.

## Start Flow

Always begin by showing these categories first:

1. `프로필보드` - 캐릭터 기준본과 프로필보드
2. `라인스티커` - 일관된 마스코트 포즈/감정 스티커 시트
3. `반려동물-인포그래픽` - 반려동물 정보 그래픽
4. `실사-캐릭터시트` - 실사 배우/캐스팅 프로필 시트
5. `애니-캐릭터시트` - 애니 캐릭터 프로필/디자인 보드
6. `마케팅·광고` - 광고, 캠페인, 프로모션 이미지
7. `크리에이터` - 썸네일, 커버, 헤더, 프로필 이미지
8. `교육·학습` - 수업, 학습지, 강의, 교육 정보 이미지
9. `비즈니스` - 발표, 보고서, 세미나, 업무용 비주얼
10. `커머스` - 상품 상세, 배너, 썸네일, 판매 이미지
11. `아트·브랜딩` - 콜라주, 포스터, 캐릭터, 무드보드
12. `라이프·공간` - 인테리어, 여행, 레시피, 웰니스 이미지
13. `테크·제품` - SaaS, 문서, AI, 하드웨어 제품 이미지
14. `영화스토리보드` - 대본 기반 시네마틱 스토리보드 시트

After the user picks one of the first 5 Korean categories or `영화스토리보드`, show the matching input form from `references/input-forms.md` and ask only for missing details.

After the user picks one of the 8 Korean categories, show its subcategory list first. Then show `한글 실무형 카테고리 공통 입력폼` from `references/input-forms.md` and ask only for missing details.

Korean category subcategories:

- `마케팅·광고`: `브랜드-런칭-포스터`, `SNS-이벤트-배너`, `앱-광고-키비주얼`, `신제품-패키지-광고`, `카페-시즌-메뉴-비주얼`, `패션-세일-캠페인-컷`
- `크리에이터`: `유튜브-썸네일-콘셉트`, `팟캐스트-커버`, `뉴스레터-헤더`, `릴스-표지-이미지`, `블로그-히어로-이미지`, `프로필-일러스트-세트`
- `교육·학습`: `수업용-인포그래픽`, `과학-개념-포스터`, `학습지-표지`, `역사-타임라인-비주얼`, `영단어-카드-세트`, `온라인-강의-커버`
- `비즈니스`: `비즈니스-대시보드-커버`, `피치덱-표지`, `팀-소개-섹션-배경`, `보고서-표지-디자인`, `세미나-포스터`, `재무-리포트-비주얼`
- `커머스`: `뷰티-제품-상세페이지-첫-컷`, `배달앱-음식-썸네일`, `가구-상품-배너`, `패션-상품-플랫레이`, `마켓-할인-배너`, `전자제품-광고-컷`
- `아트·브랜딩`: `에디토리얼-콜라주`, `수채화-북커버`, `클레이-캐릭터-콘셉트`, `전시-포스터-비주얼`, `스티커-팩-디자인`, `로고-무드보드`
- `라이프·공간`: `거실-인테리어-무드`, `여행-포스터`, `레시피-카드-메인-이미지`, `웰니스-루틴-포스터`, `반려동물-상품-비주얼`, `홈오피스-셋업-비주얼`
- `테크·제품`: `SaaS-랜딩-히어로`, `개발자-문서-헤더`, `AI-기능-소개-이미지`, `기기-UI-목업`, `보안-솔루션-비주얼`, `로보틱스-서비스-컷`, `오픈소스-README-히어로`, `하드웨어-제품-발표-포스터`

## Prompt Assembly

Build the final prompt from:

1. category template in `references/prompt-templates.md`, or Korean subcategory template in `references/practical-prompt-templates.md`
2. user details
3. optional local reference image files passed with `--reference-image`
4. system guidance files in `references/`
5. common prompt structure: 목적/용도 → 핵심 브리프 → 필수 요소 → 맥락/환경 → 구도/공간 관계 → 빛/색/재질 → 제약/금지/고정 → 출력/포맷

For repeat requests, keep the established canonical traits unchanged unless the user explicitly changes them.
If the user provides an image file path, pass it with `--reference-image` so the Responses payload includes it as `input_image`.
When a reference image conflicts with text, the reference image wins for subject identity. Gender, age range, human/animal/object identity, face, body type, and core visual impression must follow the image. Text is used only for non-conflicting styling, background, product, layout, and copy.

The bundled script must read `references/prompt-templates.md` at runtime. Do not duplicate category templates only in code.
For Korean categories, the bundled script must read `references/practical-prompt-templates.md` at runtime.

Guidance files:

- `references/input-forms.md` - 입력폼 템플릿
- `references/prompt-templates.md` - 프로필보드 생성 프롬프트 and category templates
- `references/practical-prompt-templates.md` - 한글 실무형 카테고리 하위 템플릿
- `references/consistency-rules.md` - 캐릭터 일관성 유지 규칙
- `references/profile-board-guide.md` - 프로필보드 = 캐릭터 기준본
- `references/scene-expansion.md` - 장면 확장 프롬프트
- `references/pose-emotion-guide.md` - 포즈/감정 가이드
- `references/style-lock-rules.md` - 스타일 고정 규칙
- `references/repeat-request-guide.md` - 사용자 반복 요청 응대 가이드

For `profile-board`, create the canonical character reference first: front view, 3-4 angle, full-body proportions, hair, face structure, and base expression range. Save it inside the project and use it as the baseline for future scene expansion.

## Generate

Use the bundled script:

```bash
cd /path/to/current-project
node /Users/apple/.codex/skills/hangbang-image/scripts/generate.js --category "프로필보드" --detail "6-year-old Korean kid, red hoodie, friendly smile" --project sample-character --quality medium --size 1024x1536 --format png
```

Dry-run prompt and payload without network:

```bash
node /Users/apple/.codex/skills/hangbang-image/scripts/generate.js --category "라인스티커" --detail "round cat mascot, eight emotions, no text" --dry-run
```

Korean subcategory dry-run:

```bash
node /Users/apple/.codex/skills/hangbang-image/scripts/generate.js --category "마케팅·광고" --subcategory "브랜드-런칭-포스터" --detail "브랜드/주제: 새 음료, 핵심 피사체: 투명 캔" --dry-run
```

Reference image:

```bash
node /Users/apple/.codex/skills/hangbang-image/scripts/generate.js --category "마케팅·광고" --subcategory "패션-세일-캠페인-컷" --reference-image "/path/to/person.png" --detail "브랜드/주제: 한방아웃도어, 핵심 피사체: reference image subject wearing summer outdoor clothes" --project hangbang-outdoor
```

Options:

- `--category`: one of the 6 Korean base categories or one of the 8 Korean practical categories. Legacy English base category names still work for compatibility
- `--subcategory`: required for the 8 Korean categories
- `--reference-image`: optional local `png`, `jpg`, `jpeg`, or `webp` file. Repeat this flag for multiple reference images
- `--detail`: user-provided detail text
- `--prompt`: fully assembled prompt override
- `--project`: output subfolder under the current project's `hanbang-image/` folder
- `--quality`: `low`, `medium`, `high`, or `auto`
- `--size`: `1024x1024`, `1024x1536`, `1536x1024`, or `auto`
- `--format`: `png`, `jpeg`, or `webp`
- `--n`: 1-8 images
- `--out-dir`: output root override
- `--dry-run`: print category prompt and Responses payload, then exit

## Output

Default output root: `./hanbang-image` in the current project directory where the command is run.

Project outputs go under `/<project>/`. Character profile boards additionally save under `profile-board/` so the canonical reference stays easy to find.

Use `--out-dir` or `HANGBANG_IMAGE_OUT_DIR` only when the user explicitly asks for a different output root.

## OAuth

The script uses the Codex OAuth proxy:

- session file: `~/.codex/auth.json` or `~/.chatgpt-local/auth.json`
- proxy command: `npx --yes openai-oauth --port 10531`
- endpoint: `POST http://127.0.0.1:10531/v1/responses`

Mainline model default is `gpt-5.4`; override with `OPENAI_IMAGEGEN_MAIN_MODEL`.
Image model intent is recorded as `gpt-image-2`; Responses payload uses the official `image_generation` tool.
