import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { test } from "node:test";

import {
  buildPayload,
  buildGenerationPayload,
  buildPrompt,
  buildPromptFromReferences,
  getCategorySubcategories,
  getCategory,
  analyzeReferenceImages,
  loadReferenceImages,
  parseArgs,
  resolveOutputRoot,
  validateSkillFiles,
} from "./generate.js";

test("skill_frontmatter_identifies_hangbang_image_when_validated", async () => {
  const result = await validateSkillFiles(new URL("..", import.meta.url));

  assert.equal(result.name, "hangbang-image");
  assert.match(result.skillMd, /# HangBang Image/);
});

test("skill_required_files_exist_when_validated", async () => {
  const result = await validateSkillFiles(new URL("..", import.meta.url));

  assert.deepEqual(result.files.sort(), [
    "SKILL.md",
    "references/consistency-rules.md",
    "references/input-forms.md",
    "references/payloads.md",
    "references/pose-emotion-guide.md",
    "references/practical-prompt-templates.md",
    "references/profile-board-guide.md",
    "references/prompt-templates.md",
    "references/repeat-request-guide.md",
    "references/scene-expansion.md",
    "references/style-lock-rules.md",
    "scripts/generate.js",
  ]);
});

test("korean_categories_are_available_when_category_menu_is_read", () => {
  const categories = [
    "마케팅·광고",
    "크리에이터",
    "교육·학습",
    "비즈니스",
    "커머스",
    "아트·브랜딩",
    "라이프·공간",
    "테크·제품",
  ];

  assert.deepEqual(categories.map((category) => getCategory(category).id), categories);
});

test("base_categories_are_available_with_korean_names_when_selected", async () => {
  const categories = {
    "프로필보드": "profile-board",
    "라인스티커": "line-sticker",
    "반려동물-인포그래픽": "pet-infographic",
    "실사-캐릭터시트": "live-action-character-sheet",
    "애니-캐릭터시트": "anime-character-sheet",
    "영화스토리보드": "movie-storyboard",
  };

  for (const [category, templateId] of Object.entries(categories)) {
    assert.equal(getCategory(category).templateId, templateId);
  }

  const prompt = await buildPromptFromReferences({
    category: "프로필보드",
    detail: "6살 한국 아이, 빨간 후드",
  });

  assert.match(prompt, /선택 카테고리: 프로필보드/);
  assert.match(prompt, /프로필보드 이미지를 먼저 만든다/);
});

test("prompt_includes_movie_storyboard_template_when_category_selected", async () => {
  const prompt = await buildPromptFromReferences({
    category: "영화스토리보드",
    detail: "비 오는 밤, 소녀가 낡은 극장에서 빛나는 필름을 발견한다.",
  });

  assert.equal(getCategory("영화스토리보드").templateId, "movie-storyboard");
  assert.match(prompt, /선택 카테고리: 영화스토리보드/);
  assert.match(prompt, /영화 콘셉트 아티스트이자 스토리보드 디자이너/);
  assert.match(prompt, /6~9개의 핵심 장면/);
  assert.match(prompt, /시작 프레임/);
  assert.match(prompt, /끝 프레임/);
  assert.match(prompt, /주요 캐릭터/);
  assert.match(prompt, /음악 & 효과음 계획/);
  assert.match(prompt, /영어 설명 금지/);
  assert.match(prompt, /비 오는 밤/);
});

test("legacy_english_base_categories_still_work_when_selected", () => {
  assert.equal(getCategory("profile-board").id, "profile-board");
  assert.equal(getCategory("line-sticker").label, "라인스티커");
});

test("korean_category_subcategory_lists_match_planned_count_when_loaded", () => {
  const counts = {
    "마케팅·광고": 6,
    "크리에이터": 6,
    "교육·학습": 6,
    "비즈니스": 6,
    "커머스": 6,
    "아트·브랜딩": 6,
    "라이프·공간": 6,
    "테크·제품": 8,
  };

  for (const [category, count] of Object.entries(counts)) {
    assert.equal(getCategorySubcategories(category).length, count);
  }
});

test("parse_args_reads_subcategory_when_provided", () => {
  const args = parseArgs([
    "--category",
    "마케팅·광고",
    "--subcategory",
    "브랜드-런칭-포스터",
    "--detail",
    "브랜드/주제: 새 음료",
    "--dry-run",
  ]);

  assert.deepEqual({
    category: args.category,
    subcategory: args.subcategory,
    detail: args.detail,
    dryRun: args.dryRun,
  }, {
    category: "마케팅·광고",
    subcategory: "브랜드-런칭-포스터",
    detail: "브랜드/주제: 새 음료",
    dryRun: true,
  });
});

test("parse_args_reads_multiple_reference_images_when_provided", () => {
  const args = parseArgs([
    "--category",
    "profile-board",
    "--detail",
    "use reference",
    "--reference-image",
    "/tmp/person.png",
    "--reference-image",
    "/tmp/outfit.webp",
  ]);

  assert.deepEqual(args.referenceImages, ["/tmp/person.png", "/tmp/outfit.webp"]);
});

test("reference_images_are_encoded_as_data_urls_when_loaded", async () => {
  const dir = await mkdtemp(join(tmpdir(), "hangbang-image-test-"));
  try {
    const imagePath = join(dir, "person.png");
    await writeFile(imagePath, Buffer.from([0x89, 0x50, 0x4e, 0x47]));

    const [reference] = await loadReferenceImages([imagePath]);

    assert.equal(reference.path, imagePath);
    assert.equal(reference.mimeType, "image/png");
    assert.equal(reference.dataUrl, "data:image/png;base64,iVBORw==");
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test("reference_images_reject_unsupported_file_types_when_loaded", async () => {
  const dir = await mkdtemp(join(tmpdir(), "hangbang-image-test-"));
  try {
    const imagePath = join(dir, "person.txt");
    await writeFile(imagePath, "not image");

    await assert.rejects(loadReferenceImages([imagePath]), /Unsupported reference image type/);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test("payload_includes_reference_image_content_when_built", () => {
  const payload = buildPayload({
    prompt: "make fashion campaign",
    referenceImages: [
      {
        path: "/tmp/person.png",
        mimeType: "image/png",
        dataUrl: "data:image/png;base64,iVBORw==",
      },
    ],
  });

  assert.equal(payload.input[1].content[0].type, "input_text");
  assert.match(payload.input[1].content[0].text, /Generate an image:\nmake fashion campaign/);
  assert.deepEqual(payload.input[1].content[1], {
    type: "input_image",
    image_url: "data:image/png;base64,iVBORw==",
  });
});

test("reference_images_are_analyzed_before_generation_when_generation_payload_is_built", async () => {
  const calls = [];
  const payload = await buildGenerationPayload(
    {
      prompt: "텍스트는 여자 모델",
      referenceImages: [
        {
          path: "/tmp/man.png",
          mimeType: "image/png",
          dataUrl: "data:image/png;base64,iVBORw==",
        },
      ],
      quality: "medium",
      size: "1024x1536",
      format: "png",
      model: "gpt-5.4",
      analysisModel: "gpt-5.4",
      stream: true,
    },
    {
      analyzeReferenceImagesFn: async (options) => {
        calls.push(options);
        return "주체 유형: 사람\n성별: 남성\n텍스트 프롬프트와 충돌하는 항목: 여성 모델";
      },
    },
  );

  assert.equal(calls.length, 1);
  assert.equal(calls[0].model, "gpt-5.4");
  assert.match(payload.input[1].content[0].text, /참고 이미지 분석 결과/);
  assert.match(payload.input[1].content[0].text, /성별: 남성/);
});

test("reference_image_analysis_result_is_inserted_before_final_prompt_when_payload_is_built", () => {
  const payload = buildPayload({
    prompt: "20대 이쁜 여자 모델이 팥빙수를 바라본다",
    referenceImages: [
      {
        path: "/tmp/man.png",
        mimeType: "image/png",
        dataUrl: "data:image/png;base64,iVBORw==",
      },
    ],
    referenceImageAnalysis: "주체 유형: 사람\n성별: 남성\n나이대: 30대\n텍스트 프롬프트와 충돌하는 항목: 여성, 20대",
  });

  const userText = payload.input[1].content[0].text;

  assert.match(userText, /## 참고 이미지 분석 결과/);
  assert.match(userText, /성별: 남성/);
  assert.match(userText, /분석 결과와 텍스트가 충돌하면 참고 이미지 분석 결과가 우선이다/);
  assert.ok(userText.indexOf("## 참고 이미지 분석 결과") < userText.indexOf("Generate an image:"));
});

test("reference_image_analysis_gender_overrides_conflicting_text_when_payload_is_built", () => {
  const payload = buildPayload({
    prompt: "여자 모델, 긴 머리",
    referenceImages: [
      {
        path: "/tmp/man.png",
        mimeType: "image/png",
        dataUrl: "data:image/png;base64,iVBORw==",
      },
    ],
    referenceImageAnalysis: "주체 유형: 사람\n성별: 남성\n얼굴/헤어/체형/핵심 인상: 짧은 머리, 각진 얼굴\n텍스트 프롬프트와 충돌하는 항목: 여자, 긴 머리",
  });

  assert.match(payload.input[1].content[0].text, /성별: 남성/);
  assert.match(payload.input[1].content[0].text, /성별, 나이대, 사람\/동물\/사물 여부, 얼굴, 헤어, 체형, 핵심 인상은 분석 결과를 따른다/);
});

test("reference_image_analysis_animal_or_object_identity_overrides_person_text_when_payload_is_built", () => {
  const payload = buildPayload({
    prompt: "사람 모델이 제품을 든다",
    referenceImages: [
      {
        path: "/tmp/cat.png",
        mimeType: "image/png",
        dataUrl: "data:image/png;base64,iVBORw==",
      },
    ],
    referenceImageAnalysis: "주체 유형: 동물\n얼굴/헤어/체형/핵심 인상: 회색 고양이\n텍스트 프롬프트와 충돌하는 항목: 사람 모델",
  });

  assert.match(payload.input[1].content[0].text, /주체 유형: 동물/);
  assert.match(payload.input[1].content[0].text, /사람\/동물\/사물 여부/);
});

test("reference_images_are_not_analyzed_when_absent_and_generation_payload_is_built", async () => {
  let called = false;
  const payload = await buildGenerationPayload(
    {
      prompt: "배경 이미지",
      referenceImages: [],
      quality: "medium",
      size: "1024x1536",
      format: "png",
      model: "gpt-5.4",
      analysisModel: "gpt-5.4",
      stream: true,
    },
    {
      analyzeReferenceImagesFn: async () => {
        called = true;
        return "";
      },
    },
  );

  assert.equal(called, false);
  assert.equal(typeof payload.input[1].content, "string");
  assert.match(payload.input[1].content, /Generate an image:\n배경 이미지/);
});

test("reference_image_analysis_call_returns_text_when_oauth_response_contains_output_text", async () => {
  const requests = [];
  const result = await analyzeReferenceImages(
    {
      referenceImages: [
        {
          path: "/tmp/object.webp",
          mimeType: "image/webp",
          dataUrl: "data:image/webp;base64,AAAA",
        },
      ],
      prompt: "사람 모델",
      model: "gpt-5.4",
    },
    {
      fetchFn: async (url, init) => {
        requests.push({ url, init });
        return {
          ok: true,
          async json() {
            return {
              output_text: "주체 유형: 사물\n텍스트 프롬프트와 충돌하는 항목: 사람",
            };
          },
        };
      },
    },
  );

  assert.equal(result, "주체 유형: 사물\n텍스트 프롬프트와 충돌하는 항목: 사람");
  assert.equal(requests.length, 1);
  assert.match(JSON.parse(requests[0].init.body).input[1].content[0].text, /다음 참고 이미지를 분석한다/);
  assert.equal(JSON.parse(requests[0].init.body).input[1].content[1].type, "input_image");
});

test("payload_prioritizes_reference_image_identity_when_reference_conflicts_with_text", () => {
  const payload = buildPayload({
    prompt: "20대 이쁜 여자 모델이 팥빙수를 바라본다",
    referenceImages: [
      {
        path: "/tmp/man.png",
        mimeType: "image/png",
        dataUrl: "data:image/png;base64,iVBORw==",
      },
    ],
  });

  const developerPrompt = payload.input[0].content;
  const userText = payload.input[1].content[0].text;

  assert.match(developerPrompt, /reference image overrides conflicting text/i);
  assert.match(developerPrompt, /gender, age range, human\/animal\/object identity/i);
  assert.match(userText, /참고 이미지가 텍스트와 충돌하면 참고 이미지의 주체 정체성을 우선한다/);
});

test("korean_category_requires_subcategory_when_prompt_is_built", async () => {
  await assert.rejects(
    buildPromptFromReferences({
      category: "마케팅·광고",
      detail: "브랜드/주제: 새 음료",
    }),
    /--subcategory is required/,
  );
});

test("korean_category_rejects_unknown_subcategory_when_prompt_is_built", async () => {
  await assert.rejects(
    buildPromptFromReferences({
      category: "마케팅·광고",
      subcategory: "없는-하위",
      detail: "브랜드/주제: 새 음료",
    }),
    /Invalid subcategory/,
  );
});

test("korean_category_prompt_includes_selected_subcategory_and_common_structure", async () => {
  const prompt = await buildPromptFromReferences({
    category: "마케팅·광고",
    subcategory: "브랜드-런칭-포스터",
    detail: "브랜드/주제: 제로 탄산수\n핵심 피사체: 투명 캔",
  });

  assert.match(prompt, /선택 카테고리: 마케팅·광고/);
  assert.match(prompt, /선택 하위 카테고리: 브랜드-런칭-포스터/);
  assert.match(prompt, /목적\/용도/);
  assert.match(prompt, /핵심 브리프/);
  assert.match(prompt, /필수 요소/);
  assert.match(prompt, /맥락\/환경/);
  assert.match(prompt, /구도\/공간 관계/);
  assert.match(prompt, /빛\/색\/재질/);
  assert.match(prompt, /제약\/금지\/고정/);
  assert.match(prompt, /출력\/포맷/);
  assert.match(prompt, /제로 탄산수/);
});

test("each_korean_category_builds_representative_subcategory_prompt_when_selected", async () => {
  const representatives = {
    "마케팅·광고": "SNS-이벤트-배너",
    "크리에이터": "유튜브-썸네일-콘셉트",
    "교육·학습": "수업용-인포그래픽",
    "비즈니스": "피치덱-표지",
    "커머스": "뷰티-제품-상세페이지-첫-컷",
    "아트·브랜딩": "전시-포스터-비주얼",
    "라이프·공간": "여행-포스터",
    "테크·제품": "SaaS-랜딩-히어로",
  };

  for (const [category, subcategory] of Object.entries(representatives)) {
    const prompt = await buildPromptFromReferences({
      category,
      subcategory,
      detail: "브랜드/주제: 테스트\n핵심 피사체: 대표 오브젝트",
    });

    assert.match(prompt, new RegExp(`선택 카테고리: ${category.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`));
    assert.match(prompt, new RegExp(`선택 하위 카테고리: ${subcategory.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`));
    assert.match(prompt, /사용자 답변:\n브랜드\/주제: 테스트/);
  }
});

test("payload_uses_image_generation_tool_when_built", () => {
  const payload = buildPayload({
    prompt: "clean character profile board",
    quality: "high",
    size: "1024x1536",
    format: "png",
    model: "gpt-5.4",
  });

  assert.deepEqual(payload.tools, [
    {
      type: "image_generation",
      quality: "high",
      size: "1024x1536",
      output_format: "png",
      action: "generate",
    },
  ]);
  assert.deepEqual(payload.tool_choice, { type: "image_generation" });
  assert.equal(payload.model, "gpt-5.4");
});

test("prompt_includes_character_profile_template_when_category_selected", async () => {
  const prompt = await buildPromptFromReferences({
    category: "profile-board",
    detail: "6-year-old Korean kid, red hoodie, friendly smile",
  });

  assert.match(prompt, /프로필보드 = 캐릭터 기준본/);
  assert.match(prompt, /정면, 3-4 각도, 전신 비율, 헤어, 얼굴 구조, 기본 표정 범위/);
  assert.match(prompt, /목적\/용도/);
  assert.match(prompt, /6-year-old Korean kid/);
});

test("prompt_includes_line_sticker_template_when_category_selected", async () => {
  const prompt = await buildPromptFromReferences({
    category: "line-sticker",
    detail: "round cat mascot, eight emotions, no text",
  });

  assert.match(prompt, /LINE (sticker|스탬프)/i);
  assert.match(prompt, /목적\/용도/);
  assert.match(prompt, /핵심 브리프/);
  assert.match(prompt, /Z세대 스타일의 귀여운 손그림 LINE 스탬프 12종/);
  assert.match(prompt, /하찮은데 힙한/);
  assert.match(prompt, /감동, 멍때리기, 오열, 삐짐, 선글라스\(자신감\), 볼꼬집, 어쩔\?, 최고, 당황, 꿀잠, 잔망윙크, 경악/);
  assert.match(prompt, /사진 속 인물의 특징 유지/);
  assert.match(prompt, /흰색 배경/);
  assert.match(prompt, /스티커 외곽선 처리/);
  assert.match(prompt, /eight emotions/);
});

test("prompt_includes_pet_infographic_template_when_category_selected", async () => {
  const prompt = await buildPromptFromReferences({
    category: "pet-infographic",
    detail: "brown poodle grooming guide",
  });

  assert.match(prompt, /pet infographic/i);
  assert.match(prompt, /출력\/포맷/);
  assert.match(prompt, /고양이에 대한 고밀도 프리미엄 인포그래픽/);
  assert.match(prompt, /초고해상도 포토리얼 고양이/);
  assert.match(prompt, /콜아웃, 라벨, 아이콘/);
  assert.match(prompt, /서식지, 행동, 먹이, 신체 특징/);
  assert.match(prompt, /긴 문단 없이 시각 중심 구조/);
  assert.match(prompt, /세로형 3:4 레이아웃/);
  assert.match(prompt, /상단 타이틀 \/ 중앙 이미지 \/ 좌우 정보 \/ 하단 요약/);
  assert.match(prompt, /해부도 라인, 화살표, 데이터 요소/);
  assert.match(prompt, /포토리얼 \+ 그래픽 혼합/);
  assert.match(prompt, /아이보리 배경에 블랙\/블루 포인트/);
  assert.match(prompt, /사용자 업로드 이미지가 없을 때 기본값/);
  assert.match(prompt, /brown poodle/);
});

test("prompt_includes_live_action_character_sheet_template_when_category_selected", async () => {
  const prompt = await buildPromptFromReferences({
    category: "live-action-character-sheet",
    detail: "30대 한국인 여성 탐정, 차분하고 날카로운 분위기",
  });

  assert.equal(getCategory("live-action-character-sheet").id, "live-action-character-sheet");
  assert.match(prompt, /professional casting director, photographer, and visual art director/);
  assert.match(prompt, /Target Language: Korean/);
  assert.match(prompt, /All visible text inside the image MUST be written in the Target Language/);
  assert.match(prompt, /Actor Identity/);
  assert.match(prompt, /photorealistic, cinematic lighting, high-end studio photography/);
  assert.match(prompt, /front, side, back full body shots/);
  assert.match(prompt, /ALL text annotations written in Target Language/);
  assert.match(prompt, /--no cartoon, no illustration, no anime style, no CGI, no low resolution/);
  assert.match(prompt, /30대 한국인 여성 탐정/);
});

test("prompt_includes_anime_character_sheet_template_when_category_selected", async () => {
  const prompt = await buildPromptFromReferences({
    category: "anime-character-sheet",
    detail: "10대 아이돌 마법소녀, 밝지만 비밀스러운 분위기",
  });

  assert.equal(getCategory("anime-character-sheet").id, "anime-character-sheet");
  assert.match(prompt, /professional casting profile sheet, character design board/);
  assert.match(prompt, /Target Language: Korean/);
  assert.match(prompt, /Output Mode: ANIME/);
  assert.match(prompt, /If Genre = AUTO/);
  assert.match(prompt, /ANIME → clean linework, controlled stylization, expressive clarity, simplified realism/);
  assert.match(prompt, /DOCUMENT STRUCTURE — CINEMATIC PROFILE SHEET/);
  assert.match(prompt, /ALL annotations in Target Language/);
  assert.match(prompt, /--no unintended style mixing, no broken anatomy, no low detail--/);
  assert.match(prompt, /10대 아이돌 마법소녀/);
});

test("prompt_uses_references_template_content_when_available", async () => {
  const prompt = await buildPromptFromReferences({
    category: "profile-board",
    detail: "test character",
  });

  assert.match(prompt, /시스템 지침 \+ 템플릿 파일/);
  assert.match(prompt, /참고 파일 = 반복 작업용 템플릿/);
  assert.match(prompt, /장면 확장 프롬프트/);
  assert.match(prompt, /포즈\/감정 가이드/);
  assert.match(prompt, /스타일 고정 규칙/);
  assert.match(prompt, /사용자 반복 요청 응대 가이드/);
  assert.match(prompt, /사용자 답변/);
});

test("dry_run_prints_payload_when_requested", () => {
  const args = parseArgs([
    "--category",
    "profile-board",
    "--detail",
    "test character",
    "--dry-run",
  ]);

  assert.equal(args.dryRun, true);
  assert.equal(getCategory(args.category).id, "profile-board");
});

test("dry_run_context_includes_current_project_output_root", () => {
  const outputRoot = resolveOutputRoot({ outDir: "" }, {}, "/tmp/current-project");

  assert.equal(outputRoot.endsWith("/hanbang-image"), true);
});

test("output_root_defaults_to_hanbang_image_folder_in_current_project", () => {
  const outRoot = resolveOutputRoot({ outDir: "" }, {}, "/tmp/current-project");

  assert.equal(outRoot, "/tmp/current-project/hanbang-image");
});

test("output_root_uses_explicit_out_dir_when_provided", () => {
  const outRoot = resolveOutputRoot({ outDir: "/tmp/custom-output" }, {}, "/tmp/current-project");

  assert.equal(outRoot, "/tmp/custom-output");
});
