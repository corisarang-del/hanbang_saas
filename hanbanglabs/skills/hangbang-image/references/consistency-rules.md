# Consistency Rules

- 입력폼 템플릿, 프로필보드 생성 프롬프트, 장면 확장 프롬프트, 캐릭터 일관성 유지 규칙, 포즈/감정 가이드, 스타일 고정 규칙, 사용자 반복 요청 응대 가이드를 구분해서 추론한다.
- 프로필보드 = 캐릭터 기준본이다.
- 참고 파일 = 반복 작업용 템플릿이다.
- 시스템 지침 = 일관성 유지 규칙이다.
- 프로필보드 이미지를 프로젝트 안에 저장해두고 이후 생성은 항상 이 기준 기반으로 확장한다.
- Preserve canonical character traits across repeated generations.
- Treat the first approved profile board as the visual reference.
- Expand scenes without changing face shape, hairstyle, body proportions, outfit identity, signature colors, or core personality.
- For scene expansion such as cafe, night street, winter outfit, or emotion change, preserve the canonical character and change only the requested scene attributes.
- Vary pose, emotion, camera angle, and props only when requested or useful for the category.
- Keep style, line weight, rendering finish, and palette stable inside one project.
- When the user asks for another version, reuse the previous character bible and change only the requested dimension.
- Avoid adding visible text unless the category or user explicitly requests it.
- If text is requested, prefer short labels and high contrast.
