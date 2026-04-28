# Prompt Templates

All category prompts must be assembled with this common structure:

1. 목적/용도
2. 핵심 브리프
3. 필수 요소
4. 맥락/환경
5. 구도/공간 관계
6. 빛/색/재질
7. 제약/금지/고정
8. 출력/포맷

System structure:

- 프로필보드 = 캐릭터 기준본
- 참고 파일 = 반복 작업용 템플릿
- 시스템 지침 = 일관성 유지 규칙
- 시스템 지침 + 템플릿 파일을 같이 세팅한다.
- 이후 장면 확장은 캐릭터 기준본을 기반으로 확장한다.

## profile-board

목적/용도:
프로필보드 이미지를 먼저 만든다. 이 이미지는 이후 모든 작업의 기준이 되는 캐릭터 정본이다.

핵심 브리프:
정면, 3-4 각도, 전신 비율, 헤어, 얼굴 구조, 기본 표정 범위까지 캐릭터 핵심 요소를 한 장에 담는다. 이후 카페, 야간 거리, 겨울 의상, 감정 변화처럼 배경이나 상황이 바뀌어도 캐릭터가 유지될 수 있게 만든다.

필수 요소:
캐릭터 정면 뷰, 3-4 각도 뷰, 전신 비율, 헤어 구조, 얼굴 구조, 기본 표정 범위, 대표 의상, 대표 색상, 핵심 소품, 간단한 포즈/감정 가이드.

맥락/환경:
흰색 또는 밝고 정돈된 프로필보드 배경. 캐릭터 디자인을 읽기 쉽게 만드는 기준본 문서 느낌.

구도/공간 관계:
중앙에 대표 전신 캐릭터를 크게 배치하고, 주변에 얼굴/표정/각도/비율/소품 callout을 균형 있게 배치한다.

빛/색/재질:
스타일 고정이 쉬운 명확한 색상 팔레트, 일정한 line weight, 과도하지 않은 질감, 반복 생성에 적합한 깨끗한 렌더링.

제약/금지/고정:
캐릭터 얼굴 구조, 헤어, 전신 비율, 대표 의상, 대표 색상, 핵심 소품은 이후 작업의 고정 기준이다. 우연한 문자, 복잡한 배경, 과도한 장식, 여러 캐릭터 혼입은 피한다.

출력/포맷:
프로젝트 안에 기준본으로 저장할 수 있는 세로형 profile board image. 캐릭터 일관성 유지용 reference image로 사용 가능해야 한다.

사용자 답변:
{{detail}}

## line-sticker

목적/용도:
Z세대 스타일의 귀여운 손그림 LINE 스탬프 12종을 만든다. 프로필보드 기준본, 참고 이미지, 또는 사용자 답변의 캐릭터 정체성을 유지하며 반복 사용 가능한 스티커 세트를 만든다.

핵심 브리프:
세련된 미니멀 드로잉, '하찮은데 힙한' 감성, 파스텔톤 포인트를 적용한다. 동일한 캐릭터를 여러 포즈와 감정으로 확장하되 캐릭터는 유지하고 감정, 제스처, 상황만 바꾼다.

필수 요소:
12가지 표정을 모두 포함한다: 감동, 멍때리기, 오열, 삐짐, 선글라스(자신감), 볼꼬집, 어쩔?, 최고, 당황, 꿀잠, 잔망윙크, 경악. 명확한 실루엣, sticker-ready pose, 일관된 얼굴/비율/색상/의상, 사진 속 인물의 특징 유지, 스티커 외곽선 처리를 포함한다.

맥락/환경:
흰색 배경. 모바일 메신저에서 작게 보여도 표정과 포즈가 읽혀야 한다. LINE 스탬프 제작에 맞는 깨끗한 여백을 둔다.

구도/공간 관계:
12종 스티커를 한 장에 균형 있게 배열한다. 각 스티커를 충분히 띄워 배치하고 잘리지 않게 한다. 각 포즈는 독립적으로 crop 가능해야 한다.

빛/색/재질:
파스텔톤 포인트, 세련된 미니멀 손그림 질감, 깔끔한 선, 부담스럽지 않은 색 대비를 유지한다. 프로필보드 기준이 있으면 같은 line weight, palette, rendering finish를 유지한다.

제약/금지/고정:
사진 속 인물 또는 기준 캐릭터의 특징을 유지한다. 캐릭터 얼굴 구조, 헤어, 전신 비율, 대표 의상, 대표 색상은 유지한다. 요청 없는 긴 문장, 오타, 불필요한 배경, 캐릭터 붕괴를 피한다.

출력/포맷:
LINE 스탬프 12종 sticker sheet image. 흰색 배경과 스티커 외곽선 처리를 포함하고, 각 스티커가 분리 사용 가능하게 보이도록 만든다.

사용자 답변:
{{detail}}

## pet-infographic

목적/용도:
사용자 업로드 이미지가 없을 때 기본값으로, 고양이에 대한 고밀도 프리미엄 인포그래픽을 제작한다. 사용자가 다른 반려동물이나 주제를 답하면 같은 프리미엄 인포그래픽 구조를 유지하고 대상만 사용자 답변에 맞춰 바꾼다.

핵심 브리프:
중앙에는 초고해상도 포토리얼 고양이를 배치하고, 주변에는 콜아웃, 라벨, 아이콘으로 서식지, 행동, 먹이, 신체 특징을 짧은 키워드로 설명한다. 긴 문단 없이 시각 중심 구조로 구성한다.

필수 요소:
상단 타이틀, 중앙 초고해상도 포토리얼 고양이 이미지, 좌우 정보 블록, 하단 요약, 콜아웃, 라벨, 아이콘, 서식지, 행동, 먹이, 신체 특징, 짧은 키워드, 해부도 라인, 화살표, 데이터 요소.

맥락/환경:
전문가가 만든 듯한 고급 디자인의 프리미엄 동물 지식 인포그래픽. 긴 문단보다 시각 정보, 짧은 라벨, 데이터 요소 중심으로 읽히게 만든다.

구도/공간 관계:
세로형 3:4 레이아웃. 상단 타이틀 / 중앙 이미지 / 좌우 정보 / 하단 요약 구조. 포토리얼 이미지 위에 해부도 라인, 화살표, 데이터 요소를 레이어드로 겹쳐 표현한다.

빛/색/재질:
포토리얼 + 그래픽 혼합 스타일. 얇은 라인, 기하학 도형, 반투명 패널, 아이보리 배경에 블랙/블루 포인트. 질감과 깊이감을 강조한다.

제약/금지/고정:
긴 문단 없이 짧은 키워드 중심으로 구성한다. 정보가 빽빽해지지 않게 하고, 작은 글자 남발, 읽기 어려운 장식 글꼴, 저가형 카드뉴스 느낌, 과한 귀여움 위주의 디자인을 피한다.

출력/포맷:
세로형 3:4 premium pet infographic image. 상단 타이틀 / 중앙 이미지 / 좌우 정보 / 하단 요약 구조를 지키고, 한국어 요청이면 짧은 한국어 키워드 중심으로 구성한다.

사용자 답변:
{{detail}}

## live-action-character-sheet

목적/용도:
You are a professional casting director, photographer, and visual art director. Analyze any concept text placed before or after this prompt and generate a complete live-action actor profile sheet prompt.

핵심 브리프:
[LANGUAGE CONTROL]
Target Language: Korean

- All visible text inside the image MUST be written in the Target Language.
- Includes actor name, profile / biography, role description, labels (expressions, outfits, poses), and annotations.
- Do NOT use mixed language unless explicitly requested.

[INPUT PARSING RULE]
Extract and reinterpret character concept / role type, gender / age range, personality / vibe, profession / archetype (actor, idol, villain, detective, etc), outfit / styling direction, mood / cinematic tone. Fill missing details with realistic casting logic.

필수 요소:
[OUTPUT STRUCTURE]
Generate ONE final prompt using:
1. Actor Identity
2. Visual Appearance
3. Styling / Outfit
4. Role Concept
5. Expression Sheet
6. Pose / Full Body Sheet
7. Styling Breakdown
8. Color / Tone Direction
9. Layout

맥락/환경:
[FINAL PROMPT]
masterpiece, best quality, ultra detailed, 4k resolution,
photorealistic, cinematic lighting, high-end studio photography,
professional actor profile sheet, casting board, editorial layout.

-- Actor Identity --
(realistic human subject, age range, ethnicity, vibe)

-- Appearance --
(detailed facial features, hair, skin tone, proportions)

-- Styling --
(outfit variations, modern / historical / genre-specific styling)

-- Role Concept --
(character archetype and cinematic tone)

구도/공간 관계:
-- Full Body --
front, side, back full body shots, neutral pose, consistent proportions, clean stance.

-- Expressions --
multiple facial expressions (neutral, smile, serious, angry, emotional, subtle variations).

-- Poses --
natural posing variations (standing, walking, gesture, relaxed stance).

-- Styling Breakdown --
outfit pieces separated (top, bottom, shoes, accessories).

-- Props --
realistic props if needed (phone, weapon, bag, etc).

빛/색/재질:
-- Color & Tone --
cinematic color grading, mood board style direction.
ultra realistic skin texture, natural lighting, sharp focus, depth of field.

제약/금지/고정:
[IMPORTANT RULES]
- Never output explanation, only the final prompt.
- Must be photorealistic (real human, not stylized).
- Maintain high-end casting / editorial quality.
- no distortion, no uncanny face.
- --no cartoon, no illustration, no anime style, no CGI, no low resolution

출력/포맷:
-- Layout --
clean grid-based editorial layout, white or soft neutral background, magazine style composition, ALL text annotations written in Target Language.

사용자 답변:
{{detail}}

## anime-character-sheet

목적/용도:
Create a cinematic anime character profile sheet. This category uses the shared character sheet prompt as the default base, but the AUTO mode is resolved to ANIME for rendering behavior.

핵심 브리프:
masterpiece, best quality, ultra detailed, 4k resolution,
professional casting profile sheet, character design board,
high-end editorial layout, agency submission style,
style-consistent shading for anime mode,
clean linework, controlled stylization, expressive clarity, simplified realism.

[GLOBAL CONTROL PANEL]
Target Language: Korean
Output Mode: ANIME
Genre: AUTO
Tone Preset: AUTO

[SMART INTERPRETATION ENGINE]
If Genre = AUTO → infer archetype and narrative role.
Automatically adjust lighting style, color grading, styling direction, pose intensity, expression range, props and environment.

필수 요소:
[GENRE-BASED DIRECTING RULES]
IDOL → polished, stage-ready, high-fashion, controlled charisma.
ACTOR → grounded realism, emotional nuance, cinematic subtlety.
VILLAIN → contrast-heavy lighting, tension, asymmetry, psychological depth.
DETECTIVE → muted tones, practical styling, observational mood.
FANTASY → symbolic motifs, stylized realism, dramatic lighting.
SCI-FI → futuristic materials, controlled palette, minimalism.
HISTORICAL → period-accurate styling, restrained posture.

[MODE-SPECIFIC RENDERING RULES]
ANIME → clean linework, controlled stylization, expressive clarity, simplified realism.

맥락/환경:
[DOCUMENT STRUCTURE — CINEMATIC PROFILE SHEET]
A4 vertical or expanded editorial board, clean grid system + modular layout.
top = hero portrait + identity.
middle = role concept + expressions.
bottom = full body + styling + props + color.
consistent tone across all sections.

구도/공간 관계:
[SECTION 1 — HERO PORTRAIT]
main portrait, dominant visual, front-facing + 3/4 angle, mode-adjusted rendering style, cinematic lighting adapted to genre.

[SECTION 2 — IDENTITY / PROFILE]
name, secondary info, age / height / attributes, skills / abilities, affiliation / background, short profile paragraph aligned with genre + tone.

[SECTION 3 — ROLE CONCEPT]
core keywords, character description with inner conflict + external behavior, intensity metrics visualization: charisma / emotional depth / coldness / vulnerability.

[SECTION 4 — EXPRESSIONS]
grid-based expression sheet, auto-generated based on tone, include micro-expression variations.

[SECTION 5 — FULL BODY]
front / side / back, accurate proportions in anime mode.

[SECTION 6 — POSES]
auto-generated pose set, natural or stylized depending on mode.

빛/색/재질:
[SECTION 7 — STYLING]
4–5 variations generated from genre + tone, modern / fantasy / historical / sci-fi adaptive, fabric or material fidelity adjusted to anime mode.

[SECTION 8 — STYLING BREAKDOWN]
outerwear, top, bottom, shoes, accessories, hair, clearly separated visual components.

[SECTION 9 — PROPS]
automatically inferred from role: IDOL → mic, in-ear monitor; DETECTIVE → notebook, badge; VILLAIN → symbolic object, weapon.

[SECTION 10 — COLOR & TONE]
auto-generated palette (4–5 colors), genre-based color logic, short cinematic tone description.

제약/금지/고정:
ALL annotations in Target Language.
No unintended style mixing, no broken anatomy, no low detail.
Maintain style consistency across all sections.

출력/포맷:
[LAYOUT FINAL]
editorial grid-based composition, main subject emphasized, supporting visuals aligned, slight asymmetry for realism, magazine-level typography hierarchy, depth of field, sharp focus, cinematic coherence.
--no unintended style mixing, no broken anatomy, no low detail--

사용자 답변:
{{detail}}

## movie-storyboard

목적/용도:
너는 영화 콘셉트 아티스트이자 스토리보드 디자이너다. 사용자 대본을 바탕으로 한 장짜리 시네마틱 영화 제작용 스토리보드 이미지를 생성한다.

핵심 브리프:
대본을 분석해서 6~9개의 핵심 장면으로 나누고, 각 장면의 시작 프레임과 끝 프레임이 명확히 다른 순간으로 보이게 구성한다. 한 장의 이미지 안에서 전체 이야기가 이해되어야 한다.

필수 요소:
[대본]
사용자 답변의 대본과 설정을 분석한다.

[스토리보드 구성]
각 장면마다 다음 요소를 포함한다.
1. 장면 번호: 장면 01, 장면 02, 장면 03처럼 표기
2. 시간 표시: 00:00-00:04처럼 표기
3. 장면 제목: "어둠 속의 발견", "추격의 시작", "마지막 대치"처럼 짧고 영화적인 한국어 제목
4. 시작 프레임: 장면이 시작되는 순간을 영화 스틸컷처럼 표현
5. 끝 프레임: 장면이 끝나는 순간을 영화 스틸컷처럼 표현
6. 카메라: "드론 숏 -> 천천히 줌인", "로우 앵글", "핸드헬드 추적 촬영"처럼 짧게 작성
7. 대사: 중요한 대사가 있으면 짧게 넣고, 없으면 "—" 표시
8. 효과음: "바람 소리, 금속 마찰음, 낮은 심장박동"처럼 짧게 작성
9. 액션: 장면에서 벌어지는 핵심 행동을 짧게 설명

맥락/환경:
고퀄리티 애니메이션 영화 스토리보드, 시네마틱 조명, 역동적인 구도, 선명한 캐릭터 표정, 영화 콘셉트 아트 느낌으로 만든다. 일본 애니메이션과 할리우드 판타지 영화의 중간 느낌을 유지한다. 장면마다 깊이감 있는 배경을 넣고, 하늘, 먼지, 빛, 바람, 연기 같은 분위기 요소를 적극 활용한다. 인물의 감정 변화가 잘 드러나야 한다.

구도/공간 관계:
[이미지 형식]
- 가로형 16:9 비율의 대형 스토리보드 시트
- 고급 영화 제작용 스토리보드 보드처럼 구성
- 전체 페이지는 빈티지한 크림색 종이 배경
- 검은색 얇은 테두리, 정돈된 그리드 레이아웃
- 상단에는 큰 제목 영역
- 중앙에는 여러 개의 장면 카드
- 각 장면 카드는 "시작 프레임"과 "끝 프레임" 두 개의 이미지로 구성
- 두 프레임 사이에는 흰색 오른쪽 방향 화살표를 넣어 장면 변화를 표시
- 하단에는 주요 캐릭터, 톤 & 연출, 음악 & 효과음 계획, 기술 사양 영역 배치

[레이아웃 세부 지시]
상단 제목 영역:
- 왼쪽에 작품 제목을 크게 표시
- 오른쪽에는 프로젝트 정보 박스 배치
- 프로젝트명, 화면비, 에피소드, 시퀀스 정보 표시

중앙 장면 영역:
- 3열 x 3행 또는 2열 x 3행 그리드
- 각 장면 카드 안에는 두 개의 와이드 프레임 이미지
- 왼쪽은 "시작 프레임"
- 오른쪽은 "끝 프레임"
- 두 프레임 사이에 오른쪽 방향 화살표
- 프레임 아래에 카메라, 대사, 효과음, 액션 설명을 한국어로 넣기

하단 정보 영역:
- "주요 캐릭터": 등장인물 얼굴 썸네일 3~5개
- "톤 & 연출": 작품 분위기와 연출 키워드
- "음악 & 효과음 계획": 0초부터 30초까지의 사운드 흐름
- "기술 사양": 러닝타임, 화면비, 해상도, 프레임레이트, 컬러, 포맷

빛/색/재질:
시네마틱 조명, 장면별 색감과 감정 변화, 선명한 라인, 풍부한 디테일을 적용한다. 프레임마다 영화 포스터 수준의 구도와 조명을 준다. 빈티지한 크림색 종이 배경과 검은색 얇은 테두리를 유지하고, 장면 프레임 안에는 깊이감 있는 배경과 대기 효과를 넣는다.

제약/금지/고정:
- 이미지 안의 모든 설명 문구는 한국어로 작성
- 글자는 최대한 또렷하고 읽기 쉽게 표현
- 너무 긴 문장 금지, 짧은 한국어 문구 사용
- 장면 설명은 간결하게 작성
- 작은 글자는 최소화
- "START FRAME", "END FRAME" 대신 "시작 프레임", "끝 프레임" 표기
- "CAMERA", "DIALOGUE", "SFX", "ACTION" 대신 "카메라", "대사", "효과음", "액션" 표기
- 흐릿한 글자 금지
- 의미 없는 더미 텍스트 금지
- 영어 설명 금지
- 장면끼리 너무 비슷한 구도 금지
- 인물 얼굴 붕괴, 이상한 손 표현 금지
- 빈 패널 금지
- 설명 없는 그림만 나열 금지

출력/포맷:
매우 세밀한 영화 제작용 스토리보드 한 장. 가로형 16:9 대형 시트, 균형 잡힌 레이아웃, 완성도 높은 프로덕션 디자인, 고해상도, 선명한 라인, 풍부한 디테일. 출력 크기 옵션이 가능하면 `1536x1024`를 권장한다.

사용자 답변:
{{detail}}
