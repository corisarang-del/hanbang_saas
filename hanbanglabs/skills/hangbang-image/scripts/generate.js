#!/usr/bin/env node
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const SKILL_ROOT = resolve(__dirname, "..");
const CONFIG_PATH = join(SKILL_ROOT, "config.json");
const HISTORY_PATH = join(SKILL_ROOT, "history.jsonl");
const PROMPT_TEMPLATES_PATH = join(SKILL_ROOT, "references", "prompt-templates.md");
const PRACTICAL_PROMPT_TEMPLATES_PATH = join(SKILL_ROOT, "references", "practical-prompt-templates.md");
const CONSISTENCY_RULES_PATH = join(SKILL_ROOT, "references", "consistency-rules.md");
const SYSTEM_REFERENCE_FILES = [
  "references/consistency-rules.md",
  "references/profile-board-guide.md",
  "references/scene-expansion.md",
  "references/pose-emotion-guide.md",
  "references/style-lock-rules.md",
  "references/repeat-request-guide.md",
];
const OAUTH_PORT = 10531;
const OAUTH_URL = `http://127.0.0.1:${OAUTH_PORT}`;

const CATEGORIES = {
  "profile-board": {
    id: "profile-board",
    label: "프로필보드",
    folder: "profile-board",
    templateId: "profile-board",
  },
  "line-sticker": {
    id: "line-sticker",
    label: "라인스티커",
    folder: "line-sticker",
    templateId: "line-sticker",
  },
  "pet-infographic": {
    id: "pet-infographic",
    label: "반려동물-인포그래픽",
    folder: "pet-infographic",
    templateId: "pet-infographic",
  },
  "live-action-character-sheet": {
    id: "live-action-character-sheet",
    label: "실사-캐릭터시트",
    folder: "live-action-character-sheet",
    templateId: "live-action-character-sheet",
  },
  "anime-character-sheet": {
    id: "anime-character-sheet",
    label: "애니-캐릭터시트",
    folder: "anime-character-sheet",
    templateId: "anime-character-sheet",
  },
  "movie-storyboard": {
    id: "movie-storyboard",
    label: "영화스토리보드",
    folder: "movie-storyboard",
    templateId: "movie-storyboard",
  },
};

const KOREAN_BASE_CATEGORIES = {
  "프로필보드": "profile-board",
  "라인스티커": "line-sticker",
  "반려동물-인포그래픽": "pet-infographic",
  "실사-캐릭터시트": "live-action-character-sheet",
  "애니-캐릭터시트": "anime-character-sheet",
  "영화스토리보드": "movie-storyboard",
};

for (const [categoryId, templateId] of Object.entries(KOREAN_BASE_CATEGORIES)) {
  CATEGORIES[categoryId] = {
    id: categoryId,
    label: categoryId,
    folder: categoryId,
    templateId,
  };
}

const PRACTICAL_SUBCATEGORIES = {
  "마케팅·광고": [
    "브랜드-런칭-포스터",
    "SNS-이벤트-배너",
    "앱-광고-키비주얼",
    "신제품-패키지-광고",
    "카페-시즌-메뉴-비주얼",
    "패션-세일-캠페인-컷",
  ],
  "크리에이터": [
    "유튜브-썸네일-콘셉트",
    "팟캐스트-커버",
    "뉴스레터-헤더",
    "릴스-표지-이미지",
    "블로그-히어로-이미지",
    "프로필-일러스트-세트",
  ],
  "교육·학습": [
    "수업용-인포그래픽",
    "과학-개념-포스터",
    "학습지-표지",
    "역사-타임라인-비주얼",
    "영단어-카드-세트",
    "온라인-강의-커버",
  ],
  "비즈니스": [
    "비즈니스-대시보드-커버",
    "피치덱-표지",
    "팀-소개-섹션-배경",
    "보고서-표지-디자인",
    "세미나-포스터",
    "재무-리포트-비주얼",
  ],
  "커머스": [
    "뷰티-제품-상세페이지-첫-컷",
    "배달앱-음식-썸네일",
    "가구-상품-배너",
    "패션-상품-플랫레이",
    "마켓-할인-배너",
    "전자제품-광고-컷",
  ],
  "아트·브랜딩": [
    "에디토리얼-콜라주",
    "수채화-북커버",
    "클레이-캐릭터-콘셉트",
    "전시-포스터-비주얼",
    "스티커-팩-디자인",
    "로고-무드보드",
  ],
  "라이프·공간": [
    "거실-인테리어-무드",
    "여행-포스터",
    "레시피-카드-메인-이미지",
    "웰니스-루틴-포스터",
    "반려동물-상품-비주얼",
    "홈오피스-셋업-비주얼",
  ],
  "테크·제품": [
    "SaaS-랜딩-히어로",
    "개발자-문서-헤더",
    "AI-기능-소개-이미지",
    "기기-UI-목업",
    "보안-솔루션-비주얼",
    "로보틱스-서비스-컷",
    "오픈소스-README-히어로",
    "하드웨어-제품-발표-포스터",
  ],
};

for (const categoryId of Object.keys(PRACTICAL_SUBCATEGORIES)) {
  CATEGORIES[categoryId] = {
    id: categoryId,
    label: categoryId,
    folder: categoryId,
    templateId: categoryId,
    requiresSubcategory: true,
  };
}

const REQUIRED_FILES = [
  "SKILL.md",
  "scripts/generate.js",
  "references/input-forms.md",
  "references/prompt-templates.md",
  "references/consistency-rules.md",
  "references/payloads.md",
  "references/practical-prompt-templates.md",
  "references/profile-board-guide.md",
  "references/scene-expansion.md",
  "references/pose-emotion-guide.md",
  "references/style-lock-rules.md",
  "references/repeat-request-guide.md",
];

export function parseArgs(argv = process.argv.slice(2)) {
  const parsed = {
    category: "",
    detail: "",
    subcategory: "",
    referenceImages: [],
    prompt: "",
    project: "default",
    quality: "",
    size: "",
    n: "1",
    format: "",
    outDir: "",
    dryRun: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const raw = argv[i];
    if (raw === "--dry-run") {
      parsed.dryRun = true;
      continue;
    }
    if (!raw.startsWith("--")) continue;
    const parsedKey = raw.slice(2).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    const key = parsedKey === "referenceImage" ? "referenceImages" : parsedKey;
    if (!(key in parsed)) continue;
    if (Array.isArray(parsed[key])) {
      parsed[key].push(argv[i + 1] ?? "");
    } else {
      parsed[key] = argv[i + 1] ?? "";
    }
    i++;
  }

  return parsed;
}

export function getCategory(categoryId) {
  const category = CATEGORIES[categoryId];
  if (!category) {
    throw new Error(`Invalid category: ${categoryId || "(missing)"}`);
  }
  return category;
}

export function getCategorySubcategories(categoryId) {
  getCategory(categoryId);
  return [...(PRACTICAL_SUBCATEGORIES[categoryId] || [])];
}

function validateSubcategory(categoryId, subcategory = "") {
  const allowed = PRACTICAL_SUBCATEGORIES[categoryId];
  if (!allowed) return "";
  const clean = subcategory.trim();
  if (!clean) {
    throw new Error(`--subcategory is required for category: ${categoryId}`);
  }
  if (!allowed.includes(clean)) {
    throw new Error(`Invalid subcategory for ${categoryId}: ${clean}`);
  }
  return clean;
}

export function extractMarkdownSection(markdown, heading) {
  const pattern = new RegExp(`^## ${heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$`, "m");
  const match = markdown.match(pattern);
  if (!match) throw new Error(`Missing prompt template section: ${heading}`);
  const start = match.index + match[0].length;
  const rest = markdown.slice(start);
  const next = rest.search(/^##\s+/m);
  return (next === -1 ? rest : rest.slice(0, next)).trim();
}

export function extractMarkdownSubsection(markdown, heading, subheading) {
  const section = extractMarkdownSection(markdown, heading);
  const pattern = new RegExp(`^### ${subheading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$`, "m");
  const match = section.match(pattern);
  if (!match) throw new Error(`Missing prompt template subsection: ${heading} / ${subheading}`);
  const start = match.index + match[0].length;
  const rest = section.slice(start);
  const next = rest.search(/^###\s+/m);
  return (next === -1 ? rest : rest.slice(0, next)).trim();
}

export function ensurePromptStructure(prompt) {
  const required = ["목적/용도", "핵심 브리프", "필수 요소", "맥락/환경", "구도/공간 관계", "빛/색/재질", "제약/금지/고정", "출력/포맷"];
  const missing = required.filter((section) => !prompt.includes(section));
  if (missing.length > 0) {
    throw new Error(`Prompt template missing required section(s): ${missing.join(", ")}`);
  }
}

function referenceImageMimeType(path) {
  const extension = extname(path).toLowerCase();
  if (extension === ".png") return "image/png";
  if (extension === ".jpg" || extension === ".jpeg") return "image/jpeg";
  if (extension === ".webp") return "image/webp";
  throw new Error(`Unsupported reference image type: ${path}`);
}

export async function loadReferenceImages(paths = [], cwd = process.cwd()) {
  const cleanPaths = paths.map((path) => path.trim()).filter(Boolean);
  return Promise.all(
    cleanPaths.map(async (path) => {
      const absolutePath = resolve(cwd, path);
      if (!existsSync(absolutePath)) {
        throw new Error(`Missing reference image: ${path}`);
      }
      const mimeType = referenceImageMimeType(absolutePath);
      const bytes = await readFile(absolutePath);
      return {
        path: absolutePath,
        mimeType,
        dataUrl: `data:${mimeType};base64,${bytes.toString("base64")}`,
      };
    }),
  );
}

function buildReferenceImageAnalysisPayload({ referenceImages, prompt = "", model = "gpt-5.4" }) {
  return {
    model,
    input: [
      {
        role: "developer",
        content: "You analyze reference images for image generation. Return concise Korean structured text only. Do not invent unseen traits.",
      },
      {
        role: "user",
        content: [
          {
            type: "input_text",
            text: [
              "다음 참고 이미지를 분석한다.",
              "최종 이미지 생성 전 주체 정체성을 고정하기 위한 분석이다.",
              "",
              "아래 항목만 구조화해서 답한다:",
              "- 주체 유형: 사람/동물/사물/장소/기타",
              "- 성별: 보이는 경우만",
              "- 나이대: 보이는 경우만",
              "- 얼굴/헤어/체형/핵심 인상",
              "- 의상/소품/분위기",
              "- 텍스트 프롬프트와 충돌하는 항목",
              "",
              "텍스트 프롬프트:",
              prompt.trim() || "(없음)",
            ].join("\n"),
          },
          ...referenceImages.map((image) => ({
            type: "input_image",
            image_url: image.dataUrl,
          })),
        ],
      },
    ],
    stream: false,
  };
}

function extractTextFromResponse(json) {
  if (typeof json?.output_text === "string") return json.output_text.trim();
  const parts = [];
  const visit = (value) => {
    if (!value) return;
    if (typeof value === "string") return;
    if (Array.isArray(value)) {
      for (const item of value) visit(item);
      return;
    }
    if (typeof value !== "object") return;
    if ((value.type === "output_text" || value.type === "text") && typeof value.text === "string") {
      parts.push(value.text);
    }
    for (const item of Object.values(value)) visit(item);
  };
  visit(json.output || json);
  return parts.join("\n").trim();
}

export async function analyzeReferenceImages(
  { referenceImages = [], prompt = "", model = "gpt-5.4" },
  { fetchFn = fetch } = {},
) {
  if (!referenceImages.length) return "";
  const payload = buildReferenceImageAnalysisPayload({ referenceImages, prompt, model });
  const res = await fetchFn(`${OAUTH_URL}/v1/responses`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const text = typeof res.text === "function" ? await res.text() : "";
    throw new Error(`Reference image analysis failed with ${res.status}: ${text.slice(0, 500)}`);
  }
  const analysis = extractTextFromResponse(await res.json());
  if (!analysis) throw new Error("No reference image analysis text received");
  return analysis;
}

export function buildPrompt({ category, detail = "", subcategory = "", prompt = "" }) {
  if (prompt.trim()) return prompt.trim();
  const selected = getCategory(category);
  const selectedSubcategory = validateSubcategory(category, subcategory);
  const cleanDetail = detail.trim();
  if (!cleanDetail) {
    throw new Error("--detail is required when --prompt is not provided");
  }

  return [
    "목적/용도:",
    selectedSubcategory ? `${selected.label} / ${selectedSubcategory}` : selected.label,
    "",
    `User details: ${cleanDetail}`,
  ].join("\n");
}

export async function buildPromptFromReferences(
  { category, detail = "", subcategory = "", prompt = "" },
  {
    templatesPath = PROMPT_TEMPLATES_PATH,
    practicalTemplatesPath = PRACTICAL_PROMPT_TEMPLATES_PATH,
    referenceFiles = SYSTEM_REFERENCE_FILES,
  } = {},
) {
  if (prompt.trim()) return prompt.trim();
  const selected = getCategory(category);
  const selectedSubcategory = validateSubcategory(category, subcategory);
  const cleanDetail = detail.trim();
  if (!cleanDetail) {
    throw new Error("--detail is required when --prompt is not provided");
  }

  const templateId = selected.templateId || category;
  const selectedTemplatesPath = selected.requiresSubcategory ? practicalTemplatesPath : templatesPath;
  const [templates, ...referenceDocs] = await Promise.all([
    readFile(selectedTemplatesPath, "utf8"),
    ...referenceFiles.map(async (relative) => ({
      relative,
      text: await readFile(join(SKILL_ROOT, relative), "utf8"),
    })),
  ]);
  const rawTemplate = selected.requiresSubcategory
    ? extractMarkdownSubsection(templates, category, selectedSubcategory)
    : extractMarkdownSection(templates, templateId);
  const template = rawTemplate.replaceAll("{{detail}}", cleanDetail);
  ensurePromptStructure(template);

  return [
    "다음 시스템 지침 + 템플릿 파일을 함께 적용해서 이미지를 생성한다.",
    "",
    "## 시스템 지침 파일",
    ...referenceDocs.flatMap((doc) => [`### ${doc.relative}`, doc.text.trim(), ""]),
    "",
    `## 선택 카테고리: ${category}`,
    ...(selectedSubcategory ? [`## 선택 하위 카테고리: ${selectedSubcategory}`] : []),
    template,
  ].join("\n");
}

export function buildPayload({
  prompt,
  referenceImages = [],
  referenceImageAnalysis = "",
  quality = "medium",
  size = "1024x1536",
  format = "png",
  model = "gpt-5.4",
  stream = true,
}) {
  const referencePriorityPrompt =
    "When a reference image is provided, the reference image overrides conflicting text for subject identity: gender, age range, human/animal/object identity, face, body type, and core visual identity. If text says woman but the reference image shows a man, create the man from the reference image. If text says person but the reference image shows an animal or object, create the animal or object from the reference image. Use text only for non-conflicting styling, setting, product, layout, and copy.";
  const developerPrompt = [
    "You are an image generator. Use the image_generation tool to create the requested image when allowed. Preserve the user's visual intent, keep character consistency, avoid accidental visible text, and follow applicable safety policy.",
    ...(referenceImages.length ? [referencePriorityPrompt] : []),
  ].join(" ");
  const analysisText = referenceImageAnalysis.trim();
  const analysisSection = analysisText
    ? [
        "## 참고 이미지 분석 결과",
        analysisText,
        "",
        "분석 결과와 텍스트가 충돌하면 참고 이미지 분석 결과가 우선이다.",
        "성별, 나이대, 사람/동물/사물 여부, 얼굴, 헤어, 체형, 핵심 인상은 분석 결과를 따른다.",
        "텍스트는 배경, 상품, 색감, 구도, 문구, 용도처럼 충돌하지 않는 항목에만 적용한다.",
        "",
      ].join("\n")
    : "";
  const promptText = referenceImages.length
    ? [
        "참고 이미지가 텍스트와 충돌하면 참고 이미지의 주체 정체성을 우선한다.",
        "성별, 나이대, 사람/동물/사물 여부, 얼굴, 체형, 핵심 인상은 참고 이미지 내용만 따른다.",
        "텍스트는 충돌하지 않는 스타일, 배경, 상품, 구도, 문구에만 적용한다.",
        "",
        analysisSection,
        `Generate an image:\n${prompt}`,
      ].join("\n")
    : `Generate an image:\n${prompt}`;

  return {
    model,
    input: [
      { role: "developer", content: developerPrompt },
      {
        role: "user",
        content: referenceImages.length
          ? [
              { type: "input_text", text: promptText },
              ...referenceImages.map((image) => ({
                type: "input_image",
                image_url: image.dataUrl,
              })),
            ]
          : promptText,
      },
    ],
    tools: [
      {
        type: "image_generation",
        quality,
        size,
        output_format: format,
        action: "generate",
      },
    ],
    tool_choice: { type: "image_generation" },
    stream,
  };
}

export async function buildGenerationPayload(
  {
    prompt,
    referenceImages = [],
    quality = "medium",
    size = "1024x1536",
    format = "png",
    model = "gpt-5.4",
    analysisModel = "gpt-5.4",
    stream = true,
  },
  { analyzeReferenceImagesFn = analyzeReferenceImages } = {},
) {
  const referenceImageAnalysis = referenceImages.length
    ? await analyzeReferenceImagesFn({ referenceImages, prompt, model: analysisModel })
    : "";
  return buildPayload({ prompt, referenceImages, referenceImageAnalysis, quality, size, format, model, stream });
}

export async function validateSkillFiles(rootUrl = pathToFileURL(`${SKILL_ROOT}/`)) {
  const root = fileURLToPath(rootUrl);
  const files = [];
  for (const relative of REQUIRED_FILES) {
    const path = join(root, relative);
    if (!existsSync(path)) throw new Error(`Missing required file: ${relative}`);
    files.push(relative);
  }

  const skillMd = await readFile(join(root, "SKILL.md"), "utf8");
  const nameMatch = skillMd.match(/^name:\s*([a-z0-9-]+)\s*$/m);
  if (!nameMatch) throw new Error("SKILL.md missing frontmatter name");
  if (nameMatch[1] !== "hangbang-image") {
    throw new Error(`Invalid skill name: ${nameMatch[1]}`);
  }

  return { name: nameMatch[1], files, skillMd };
}

async function loadConfig() {
  if (!existsSync(CONFIG_PATH)) return {};
  return JSON.parse(await readFile(CONFIG_PATH, "utf8"));
}

async function logHistory(entry) {
  await writeFile(HISTORY_PATH, `${JSON.stringify({ timestamp: new Date().toISOString(), ...entry })}\n`, {
    flag: "a",
  });
}

function validateOptions({ quality, size, format }) {
  const qualities = new Set(["low", "medium", "high", "auto"]);
  const sizes = new Set(["1024x1024", "1024x1536", "1536x1024", "auto"]);
  const formats = new Set(["png", "jpeg", "webp"]);
  if (!qualities.has(quality)) throw new Error(`Invalid quality: ${quality}`);
  if (!sizes.has(size)) throw new Error(`Invalid size: ${size}`);
  if (!formats.has(format)) throw new Error(`Invalid format: ${format}`);
}

function checkOAuthSession() {
  const home = process.env.HOME || "";
  const paths = [join(home, ".codex", "auth.json"), join(home, ".chatgpt-local", "auth.json")];
  if (paths.some((path) => existsSync(path))) return;
  throw new Error("No OAuth session found. Run: npx @openai/codex login");
}

async function healthCheck(maxAttempts = 2) {
  for (let i = 0; i < maxAttempts; i++) {
    try {
      const res = await fetch(`${OAUTH_URL}/v1/models`, { signal: AbortSignal.timeout(1000) });
      if (res.ok) return true;
    } catch {}
    await new Promise((resolveDelay) => setTimeout(resolveDelay, 500));
  }
  return false;
}

async function startOAuthProxy() {
  if (await healthCheck(2)) {
    console.log(`[hangbang-image] Reusing OAuth proxy on ${OAUTH_URL}`);
    return { kill() {} };
  }

  console.log(`[hangbang-image] Starting OAuth proxy on port ${OAUTH_PORT}`);
  const child = spawn("npx", ["--yes", "openai-oauth", "--port", String(OAUTH_PORT)], {
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env },
  });

  child.stdout.on("data", (data) => {
    const message = data.toString().trim();
    if (message) console.log(`[oauth] ${message}`);
  });
  child.stderr.on("data", (data) => {
    const message = data.toString().trim();
    if (!message || message.includes("npm warn") || message.includes("ExperimentalWarning")) return;
    console.error(`[oauth] ${message}`);
  });

  if (await healthCheck(90)) return child;
  child.kill();
  throw new Error("OAuth proxy failed to start on port 10531");
}

function extractImagesFromResponse(json) {
  const images = [];
  const visit = (value) => {
    if (!value || typeof value !== "object") return;
    if (value.type === "image_generation_call" && typeof value.result === "string") {
      images.push(value.result);
    }
    if (Array.isArray(value)) {
      for (const item of value) visit(item);
      return;
    }
    for (const item of Object.values(value)) visit(item);
  };
  visit(json.output || json);
  return images;
}

async function fetchImage(payload) {
  const res = await fetch(`${OAUTH_URL}/v1/responses`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: payload.stream ? "text/event-stream" : "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`OAuth proxy returned ${res.status}: ${text.slice(0, 500)}`);
  }

  if (!payload.stream) {
    return extractImagesFromResponse(await res.json())[0] || null;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let imageB64 = null;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let boundary = buffer.indexOf("\n\n");
    while (boundary !== -1) {
      const block = buffer.slice(0, boundary);
      buffer = buffer.slice(boundary + 2);
      const data = block
        .split("\n")
        .filter((line) => line.startsWith("data: "))
        .map((line) => line.slice(6))
        .join("");
      if (data && data !== "[DONE]") {
        const parsed = JSON.parse(data);
        if (parsed.type === "error") throw new Error(parsed.error?.message || JSON.stringify(parsed.error));
        const found = extractImagesFromResponse(parsed);
        if (found[0]) imageB64 = found[0];
      }
      boundary = buffer.indexOf("\n\n");
    }
  }

  return imageB64;
}

function imageSignature(buffer, format) {
  if (format === "png") return buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  if (format === "jpeg") return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[buffer.length - 2] === 0xff && buffer[buffer.length - 1] === 0xd9;
  if (format === "webp") return buffer.subarray(0, 4).toString("ascii") === "RIFF" && buffer.subarray(8, 12).toString("ascii") === "WEBP";
  return false;
}

function safeSegment(value) {
  return (value || "default").replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "") || "default";
}

export function resolveOutputRoot(args, env = process.env, cwd = process.cwd()) {
  return args.outDir || env.HANGBANG_IMAGE_OUT_DIR || join(cwd, "hanbang-image");
}

async function main() {
  const args = parseArgs();
  const config = await loadConfig();
  const quality = args.quality || config.default_quality || "medium";
  const size = args.size || config.default_size || "1024x1536";
  const format = args.format || config.default_format || "png";
  const model = process.env.OPENAI_IMAGEGEN_MAIN_MODEL || config.default_model || "gpt-5.4";
  const analysisModel = process.env.OPENAI_IMAGEGEN_ANALYSIS_MODEL || config.default_analysis_model || "gpt-5.4";
  const imageModel = process.env.HANGBANG_IMAGE_MODEL || config.image_model || "gpt-image-2";
  const prompt = await buildPromptFromReferences(args);
  const referenceImages = await loadReferenceImages(args.referenceImages);
  const count = Math.min(Math.max(Number.parseInt(args.n, 10) || 1, 1), 8);
  const rootOut = resolveOutputRoot(args);
  validateOptions({ quality, size, format });

  const dryRunPayload = buildPayload({ prompt, referenceImages, quality, size, format, model, stream: true });
  if (args.dryRun) {
    console.log(JSON.stringify({
      category: args.category || "custom",
      subcategory: args.subcategory || "",
      reference_images: referenceImages.map((image) => ({ path: image.path, mime_type: image.mimeType })),
      analysis_model: analysisModel,
      reference_image_analysis: null,
      image_model: imageModel,
      output_root: rootOut,
      prompt,
      payload: dryRunPayload,
    }, null, 2));
    return;
  }

  checkOAuthSession();
  const category = args.category ? getCategory(args.category) : { folder: "custom" };
  const outDir = join(rootOut, safeSegment(args.project), category.folder);

  console.log(
    `[hangbang-image] Config: model=${model}, image_model=${imageModel}, quality=${quality}, size=${size}, format=${format}, n=${count}, reference_images=${referenceImages.length}`,
  );

  const proxy = await startOAuthProxy();
  const outputs = [];
  try {
    await mkdir(outDir, { recursive: true });
    const payload = await buildGenerationPayload({
      prompt,
      referenceImages,
      quality,
      size,
      format,
      model,
      analysisModel,
      stream: true,
    });
    for (let i = 0; i < count; i++) {
      const b64 = await fetchImage(payload);
      if (!b64) throw new Error("No image data received");
      const bytes = Buffer.from(b64, "base64");
      if (!imageSignature(bytes, format)) throw new Error(`Generated file failed ${format} signature check`);
      const outPath = join(outDir, `hangbang_${Date.now()}_${i}.${format}`);
      await writeFile(outPath, bytes);
      outputs.push(outPath);
      console.log(`[hangbang-image] Saved: ${outPath}`);
    }
    await logHistory({ type: "generate", category: args.category || "custom", subcategory: args.subcategory || "", reference_images: referenceImages.map((image) => image.path), project: args.project, quality, size, format, model, image_model: imageModel, outputs });
  } finally {
    proxy.kill();
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  main().catch((error) => {
    console.error(`[hangbang-image] Error: ${error.message}`);
    process.exit(1);
  });
}
