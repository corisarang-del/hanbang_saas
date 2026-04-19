#!/usr/bin/env node

// src/index.ts
import fs3 from "node:fs";
import path3 from "node:path";
import { execSync, spawnSync } from "node:child_process";
import { createInterface } from "node:readline";

// src/hanbanglabs.ts
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
var HANBANGLABS_DIR = "hanbanglabs";
function parseHanBanglabsCliOptions(argv) {
  const flagIndex = argv.indexOf("--hanbanglabs");
  const rawMode = flagIndex >= 0 ? argv[flagIndex + 1] : "core";
  const mode = rawMode === "none" ? "none" : "core";
  return {
    includeClaude: argv.includes("--include-claude"),
    installToCodex: argv.includes("--install-hanbanglabs"),
    mode,
    scaffoldOnly: argv.includes("--scaffold-only")
  };
}
function applyHanBanglabsAddon(options) {
  if (options.mode === "none") return { vendoredSkills: [], installedSkills: [] };
  const sourceBase = path.join(options.sourceRoot, HANBANGLABS_DIR);
  const targetBase = path.join(options.targetRoot, HANBANGLABS_DIR);
  const manifest = readManifest(sourceBase);
  const vendoredSkills = copyHanBanglabsBundle(sourceBase, targetBase, manifest.coreSkills);
  if (options.includeClaude) copyClaudeProfile(sourceBase, targetBase);
  const installedSkills = options.installToCodex ? installCoreSkills(targetBase, options.codexHome ?? path.join(os.homedir(), ".codex"), vendoredSkills) : [];
  return { vendoredSkills, installedSkills };
}
function copyClaudeProfile(sourceBase, targetBase) {
  const sourceProfile = path.join(sourceBase, "profiles", "claude");
  if (!fs.existsSync(sourceProfile)) return;
  copyDirectory(sourceProfile, path.join(targetBase, "profiles", "claude"));
}
function readManifest(sourceBase) {
  const manifestPath = path.join(sourceBase, "manifest.json");
  const parsed = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
  if (!Array.isArray(parsed.coreSkills)) throw new Error("hanbanglabs manifest must define coreSkills");
  return { coreSkills: parsed.coreSkills };
}
function copyHanBanglabsBundle(sourceBase, targetBase, coreSkills) {
  fs.mkdirSync(targetBase, { recursive: true });
  copyFileIfExists(path.join(sourceBase, "README.md"), path.join(targetBase, "README.md"));
  copyFileIfExists(path.join(sourceBase, "manifest.json"), path.join(targetBase, "manifest.json"));
  copyFileIfExists(path.join(sourceBase, "install-codex-skills.cjs"), path.join(targetBase, "install-codex-skills.cjs"));
  const copied = [];
  for (const skill of coreSkills) {
    const sourceSkill = path.join(sourceBase, "skills", skill);
    if (!fs.existsSync(sourceSkill)) continue;
    copyDirectory(sourceSkill, path.join(targetBase, "skills", skill));
    copied.push(skill);
  }
  return copied;
}
function installCoreSkills(projectHanBanglabsDir, codexHome, skills) {
  const installed = [];
  for (const skill of skills) {
    const sourceSkill = path.join(projectHanBanglabsDir, "skills", skill);
    if (!fs.existsSync(sourceSkill)) continue;
    copyDirectory(sourceSkill, path.join(codexHome, "skills", skill));
    installed.push(skill);
  }
  return installed;
}
function copyFileIfExists(source, target) {
  if (!fs.existsSync(source)) return;
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(source, target);
}
function copyDirectory(source, target) {
  fs.mkdirSync(target, { recursive: true });
  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    if (entry.name === ".DS_Store") continue;
    const sourcePath = path.join(source, entry.name);
    const targetPath = path.join(target, entry.name);
    if (entry.isDirectory()) copyDirectory(sourcePath, targetPath);
    else fs.copyFileSync(sourcePath, targetPath);
  }
}

// src/scaffold-replace.ts
import fs2 from "node:fs";
import path2 from "node:path";
function resolveScaffoldSource(bundleDir) {
  const packageRoot = path2.resolve(bundleDir, "..");
  const packagedTemplate = path2.join(packageRoot, "template");
  if (fs2.existsSync(packagedTemplate)) return packagedTemplate;
  return path2.resolve(bundleDir, "..", "..");
}
function shouldCopyScaffoldFile(relPath, options = {}) {
  const normalized = relPath.replace(/\\/g, "/");
  if (normalized === "memory.md" || normalized === "NEXT_SESSION_HANDOFF.md") return false;
  if (normalized.startsWith(".claude/") && !options.includeClaude) return false;
  if (normalized.startsWith("\uAC1C\uBC1C\uC77C\uC9C0/") || normalized.startsWith("\uD504\uB86C\uD504\uD2B8/")) return false;
  if (normalized.startsWith("docs/\uAC1C\uBC1C\uC77C\uC9C0/") || normalized.startsWith("docs/\uD504\uB86C\uD504\uD2B8/")) return false;
  if (normalized.startsWith("hanbanglabs/")) return false;
  if (normalized === "worker/test/cli-replacement.test.ts") return false;
  return true;
}
function replaceScaffoldContent(source, config) {
  let result = source;
  const adminDomainPlaceholder = "__HANBANG_ADMIN_DOMAIN__";
  const appSubdomainPlaceholder = "__HANBANG_APP_SUBDOMAIN__";
  result = result.replace(/@hanbang-saas\//g, `@${config.scope}/`);
  result = result.replace(/admin\.example\.com/g, adminDomainPlaceholder);
  result = result.replace(/app\.example\.com/g, appSubdomainPlaceholder);
  result = result.replace(/example\.com/g, config.appDomain);
  result = result.replaceAll(adminDomainPlaceholder, config.adminDomain);
  result = result.replaceAll(appSubdomainPlaceholder, `app.${config.appDomain}`);
  if (config.accountId) result = result.replace(/REPLACE_WITH_ACCOUNT_ID/g, config.accountId);
  if (config.d1Id) result = result.replace(/REPLACE_WITH_D1_DATABASE_ID/g, config.d1Id);
  if (config.d1StagingId) result = result.replace(/REPLACE_WITH_STAGING_D1_DATABASE_ID/g, config.d1StagingId);
  if (config.imagesHash) {
    result = result.replace(/REPLACE_WITH_IMAGES_DELIVERY_HASH/g, config.imagesHash);
    result = result.replace(/REPLACE_WITH_STAGING_IMAGES_DELIVERY_HASH/g, config.imagesHash);
  }
  if (config.email) result = result.replace(/founder@example\.com/g, config.email);
  result = result.replace(/한방SaaS/g, config.name);
  result = result.replace(/HanbangSaaS/g, config.name);
  result = result.replace(/hanbang-saas/g, config.slug);
  return result;
}

// src/index.ts
function createPrompt() {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  return {
    ask(q, fallback = "") {
      const h = fallback ? ` (${fallback})` : "";
      return new Promise((r) => rl.question(`  ${q}${h}: `, (a) => r(a.trim() || fallback)));
    },
    confirm(q, fb = true) {
      return new Promise((r) => {
        rl.question(`  ${q} ${fb ? "(Y/n)" : "(y/N)"}: `, (a) => {
          const v = a.trim().toLowerCase();
          r(v ? v === "y" || v === "yes" : fb);
        });
      });
    },
    enter(msg) {
      return new Promise((r) => rl.question(`
  \u23CE ${msg} (Enter) `, () => r()));
    },
    close() {
      rl.close();
    }
  };
}
function sh(cmd, cwd, silent = false) {
  try {
    return execSync(cmd, { cwd, stdio: silent ? "pipe" : "inherit", encoding: "utf-8", timeout: 12e4 });
  } catch (e) {
    if (silent) return e.stdout ?? "";
    throw e;
  }
}
function shSafe(cmd, cwd) {
  const r = spawnSync(cmd, { cwd, shell: true, encoding: "utf-8", stdio: "pipe", timeout: 3e4 });
  return { ok: r.status === 0, out: (r.stdout ?? "") + (r.stderr ?? "") };
}
function step(n, total, title) {
  console.log(`
  \u2501\u2501\u2501 [${n}/${total}] ${title} \u2501\u2501\u2501
`);
}
function ok(msg) {
  console.log(`  \u2705 ${msg}`);
}
function warn(msg) {
  console.log(`  \u26A0\uFE0F  ${msg}`);
}
function info(msg) {
  console.log(`  \u2139\uFE0F  ${msg}`);
}
var SKIP_DIRS = /* @__PURE__ */ new Set(["node_modules", ".wrangler", ".wrangler-dry", ".wrangler-dry-staging", ".git", "dist", "coverage", "cli", "hanbanglabs"]);
var SKIP_FILES = /* @__PURE__ */ new Set(["pnpm-lock.yaml", "worker/pnpm-lock.yaml", "CLAUDE.local.md", ".claude/settings.local.json"]);
function walk(dir, base) {
  const out = [];
  for (const e of fs3.readdirSync(dir, { withFileTypes: true })) {
    const rel = path3.join(base, e.name);
    if (rel.split(path3.sep).some((p) => SKIP_DIRS.has(p))) continue;
    if (SKIP_FILES.has(rel) || rel.startsWith(path3.join("worker", "public"))) continue;
    if (e.isDirectory()) out.push(...walk(path3.join(dir, e.name), rel));
    else out.push(rel);
  }
  return out;
}
function isBin(p) {
  return [".png", ".jpg", ".jpeg", ".gif", ".ico", ".woff", ".woff2", ".ttf", ".webp"].includes(path3.extname(p).toLowerCase());
}
function replace(s, c) {
  return replaceScaffoldContent(s, c);
}
function patchIndex(s, c) {
  let r = s;
  if (!c.ext) {
    r = r.replace(/import { extRoutes }.*\n/g, "");
    r = r.replace(/.*extRoutes.*\n/g, "");
  }
  if (!c.agt) {
    r = r.replace(/import { agentsMiddleware }.*\n/g, "");
    r = r.replace(/import { OpsAgent }.*\n/g, "");
    r = r.replace(/import { agentRoutes }.*\n/g, "");
    r = r.replace(/.*agentsMiddleware.*\n/g, "");
    r = r.replace(/.*agentRoutes.*\n/g, "");
    r = r.replace(/export { OpsAgent }\n/g, "");
  }
  if (!c.vec) {
    r = r.replace(/import { vectorRoutes }.*\n/g, "");
    r = r.replace(/.*vectorRoutes.*\n/g, "");
  }
  if (!c.aid) {
    r = r.replace(/import { aiRoutes }.*\n/g, "");
    r = r.replace(/.*aiRoutes.*\n/g, "");
  }
  return r;
}
function shouldSkip(rel, c) {
  if (!c.ext && rel.includes(path3.join("biz", "ext"))) return true;
  if (!c.agt && rel.includes(path3.join("biz", "agt"))) return true;
  if (!c.vec && rel.includes(path3.join("biz", "vec"))) return true;
  if (!c.aid && rel.includes(path3.join("biz", "aid"))) return true;
  return false;
}
function secret(len = 48) {
  const c = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const b = new Uint8Array(len);
  crypto.getRandomValues(b);
  return Array.from(b, (v) => c[v % c.length]).join("");
}
async function main() {
  console.log();
  console.log("  \u{1F680} create-hanbang-saas");
  console.log("  Cloudflare Workers SaaS \u2014 \uC11C\uBC84 \uC138\uD305\uBD80\uD130 \uBC30\uD3EC\uAE4C\uC9C0");
  console.log();
  const p = createPrompt();
  const hanbanglabs = parseHanBanglabsCliOptions(process.argv.slice(2));
  const totalSteps = hanbanglabs.scaffoldOnly ? 5 : 10;
  let resolvedAccountId = "";
  try {
    step(1, totalSteps, "\uC0AC\uC804 \uC694\uAD6C\uC0AC\uD56D \uD655\uC778");
    const nodeVer = shSafe("node --version", ".");
    if (!nodeVer.ok) {
      console.error("  \u274C Node.js\uAC00 \uC124\uCE58\uB418\uC5B4 \uC788\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.");
      process.exit(1);
    }
    ok(`Node.js ${nodeVer.out.trim()}`);
    const pnpmVer = shSafe("pnpm --version", ".");
    if (!pnpmVer.ok) {
      warn("pnpm\uC774 \uC124\uCE58\uB418\uC5B4 \uC788\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4. \uC124\uCE58\uD569\uB2C8\uB2E4...");
      sh("npm install -g pnpm", ".");
    }
    ok(`pnpm ${shSafe("pnpm --version", ".").out.trim()}`);
    ok("wrangler\uB294 npx\uB85C \uC2E4\uD589");
    const gitVer = shSafe("git --version", ".");
    if (!gitVer.ok) {
      console.error("  \u274C Git\uC774 \uC124\uCE58\uB418\uC5B4 \uC788\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.");
      process.exit(1);
    }
    ok(`${gitVer.out.trim()}`);
    if (hanbanglabs.scaffoldOnly) {
      info("scaffold-only \uBAA8\uB4DC: Cloudflare \uB85C\uADF8\uC778, \uC758\uC874\uC131 \uC124\uCE58, \uB9AC\uC18C\uC2A4 \uC0DD\uC131, \uBC30\uD3EC\uB97C \uAC74\uB108\uB701\uB2C8\uB2E4.");
    }
    if (!hanbanglabs.scaffoldOnly) {
      step(2, totalSteps, "Cloudflare \uB85C\uADF8\uC778");
      const whoami = shSafe("npx wrangler whoami 2>&1", ".");
      if (!whoami.ok || whoami.out.includes("not authenticated") || whoami.out.includes("No OAuth")) {
        warn("Cloudflare\uC5D0 \uB85C\uADF8\uC778\uB418\uC5B4 \uC788\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.");
        await p.enter("wrangler login\uC744 \uC2E4\uD589\uD569\uB2C8\uB2E4 (\uBE0C\uB77C\uC6B0\uC800\uAC00 \uC5F4\uB9BD\uB2C8\uB2E4)");
        sh("npx wrangler login", ".");
      }
      const whoami2 = shSafe("npx wrangler whoami 2>&1", ".");
      const accMatch = whoami2.out.match(/([a-f0-9]{32})/);
      let accountId2 = accMatch?.[1] ?? "";
      if (accountId2) {
        ok(`Cloudflare Account: ${accountId2}`);
      } else {
        accountId2 = await p.ask("Cloudflare Account ID\uB97C \uC785\uB825\uD558\uC138\uC694");
      }
      resolvedAccountId = accountId2;
    }
    step(hanbanglabs.scaffoldOnly ? 2 : 3, totalSteps, "\uD504\uB85C\uC81D\uD2B8 \uC815\uBCF4");
    const name = await p.ask("\uD504\uB85C\uC81D\uD2B8 \uC774\uB984 (\uD45C\uC2DC\uC6A9)", "My SaaS");
    const slug = await p.ask("\uD504\uB85C\uC81D\uD2B8 \uC2AC\uB7EC\uADF8 (\uD328\uD0A4\uC9C0\uBA85/\uC6CC\uCEE4\uBA85)", name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
    const scope = await p.ask("\uD328\uD0A4\uC9C0 \uC2A4\uCF54\uD504 (@scope/)", slug);
    const appDomain = await p.ask("\uC571 \uB3C4\uBA54\uC778", `${slug}.com`);
    const adminDomain = await p.ask("\uC5B4\uB4DC\uBBFC \uB3C4\uBA54\uC778", `admin.${appDomain}`);
    const email = await p.ask("\uAD00\uB9AC\uC790 \uC774\uBA54\uC77C", `founder@${appDomain}`);
    const accountId = resolvedAccountId || (hanbanglabs.scaffoldOnly ? await p.ask("Cloudflare Account ID (\uB098\uC911\uC5D0 \uBC14\uAFD4\uB3C4 \uB428)", "REPLACE_WITH_ACCOUNT_ID") : "");
    step(hanbanglabs.scaffoldOnly ? 3 : 4, totalSteps, "\uD3EC\uD568\uD560 \uBAA8\uB4C8");
    const aid = await p.confirm("AI \uCE74\uD53C \uC0DD\uC131 (aid)?");
    const vec = await p.confirm("\uC2DC\uB9E8\uD2F1 \uAC80\uC0C9 (vec)?");
    const agt = await p.confirm("Durable Object \uC5D0\uC774\uC804\uD2B8 (agt)?");
    const ext = await p.confirm("KV/R2/WebSocket \uC608\uC81C (ext)?");
    const outDir = await p.ask("\uCD9C\uB825 \uB514\uB809\uD1A0\uB9AC", `./${slug}`);
    const target = path3.resolve(outDir);
    if (fs3.existsSync(target) && fs3.readdirSync(target).length > 0) {
      if (!await p.confirm(`${target} \uC874\uC7AC\uD569\uB2C8\uB2E4. \uB36E\uC5B4\uC4F0\uC2DC\uACA0\uC2B5\uB2C8\uAE4C?`, false)) {
        p.close();
        process.exit(0);
      }
      fs3.rmSync(target, { recursive: true, force: true });
    }
    step(hanbanglabs.scaffoldOnly ? 4 : 5, totalSteps, "\uD30C\uC77C \uBCF5\uC0AC + \uCEE4\uC2A4\uD130\uB9C8\uC774\uC9D5");
    const cfg = { name, slug, scope, appDomain, adminDomain, email, accountId, d1Id: "", d1StagingId: "", imagesHash: "", ext, agt, vec, aid };
    const src = resolveScaffoldSource(import.meta.dirname);
    const files = walk(src, "");
    let cnt = 0;
    for (const rel of files) {
      if (!shouldCopyScaffoldFile(rel, { includeClaude: hanbanglabs.includeClaude })) continue;
      if (shouldSkip(rel, cfg)) continue;
      const s = path3.join(src, rel), d = path3.join(target, rel);
      fs3.mkdirSync(path3.dirname(d), { recursive: true });
      if (isBin(rel)) {
        fs3.copyFileSync(s, d);
      } else {
        let c = fs3.readFileSync(s, "utf-8");
        c = replace(c, cfg);
        if (rel === path3.join("worker", "src", "index.ts")) c = patchIndex(c, cfg);
        fs3.writeFileSync(d, c);
      }
      cnt++;
    }
    fs3.writeFileSync(
      path3.join(target, "worker", ".dev.vars"),
      `ADMIN_LOGIN_PASSWORD=replace-me
ADMIN_JWT_SECRET=${secret()}
AI_PROVIDER_API_KEY=replace-me
CLOUDFLARE_IMAGES_API_TOKEN=replace-me
`
    );
    ok(`${cnt}\uAC1C \uD30C\uC77C \uC0DD\uC131`);
    const hanbanglabsResult = applyHanBanglabsAddon({
      sourceRoot: src,
      targetRoot: target,
      mode: hanbanglabs.mode,
      installToCodex: hanbanglabs.installToCodex,
      includeClaude: hanbanglabs.includeClaude
    });
    if (hanbanglabsResult.vendoredSkills.length > 0) {
      ok(`HanBanglabs core \uC2A4\uD0AC ${hanbanglabsResult.vendoredSkills.length}\uAC1C \uD3EC\uD568`);
    } else {
      info("HanBanglabs \uC2A4\uD0AC \uD3EC\uD568 \uC548 \uD568");
    }
    if (hanbanglabsResult.installedSkills.length > 0) {
      ok(`Codex \uC804\uC5ED \uC2A4\uD0AC ${hanbanglabsResult.installedSkills.length}\uAC1C \uC124\uCE58`);
    }
    if (hanbanglabs.scaffoldOnly) {
      step(5, totalSteps, "scaffold \uACB0\uACFC \uD655\uC778");
      p.close();
      console.log();
      console.log("  \u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501");
      console.log(`  ${cfg.name} \u2014 scaffold \uC644\uB8CC`);
      console.log("  \u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501");
      console.log();
      console.log(`  cd ${outDir}`);
      console.log("  pnpm install");
      console.log("  pnpm plan:start");
      console.log("  pnpm dev");
      console.log();
      console.log("  \uB2E4\uC74C \uB2E8\uACC4: pnpm plan:start \uCD9C\uB825 \uD504\uB86C\uD504\uD2B8\uB97C Codex\uC5D0 \uBD99\uC5EC\uB123\uACE0 Socrates \uAE30\uD68D\uBD80\uD130 \uC9C4\uD589\uD558\uC138\uC694.");
      console.log();
      return;
    }
    step(6, totalSteps, "\uC758\uC874\uC131 \uC124\uCE58");
    await p.enter("pnpm install");
    sh("pnpm install", target);
    ok("pnpm install \uC644\uB8CC");
    step(7, totalSteps, "Cloudflare \uB9AC\uC18C\uC2A4 \uC0DD\uC131");
    const wDir = path3.join(target, "worker");
    console.log(`
  \u{1F4E6} D1 \uB370\uC774\uD130\uBCA0\uC774\uC2A4`);
    if (await p.confirm(`"${slug}" D1 \uC0DD\uC131?`)) {
      const out = sh(`npx wrangler d1 create ${slug}`, wDir, true);
      const m = out.match(/database_id\s*=\s*"([^"]+)"/) ?? out.match(/([a-f0-9-]{36})/);
      cfg.d1Id = m?.[1] ?? "";
      if (cfg.d1Id) ok(`D1 prod: ${cfg.d1Id}`);
      else warn("D1 ID\uB97C \uD30C\uC2F1\uD558\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4. wrangler.jsonc\uC5D0\uC11C \uC9C1\uC811 \uC124\uC815\uD558\uC138\uC694.");
    }
    if (await p.confirm(`"${slug}-staging" D1 \uC0DD\uC131?`)) {
      const out = sh(`npx wrangler d1 create ${slug}-staging`, wDir, true);
      const m = out.match(/database_id\s*=\s*"([^"]+)"/) ?? out.match(/([a-f0-9-]{36})/);
      cfg.d1StagingId = m?.[1] ?? "";
      if (cfg.d1StagingId) ok(`D1 staging: ${cfg.d1StagingId}`);
    }
    console.log(`
  \u{1F4E6} KV \uB124\uC784\uC2A4\uD398\uC774\uC2A4`);
    if (await p.confirm("KV \uB124\uC784\uC2A4\uD398\uC774\uC2A4 \uC0DD\uC131?")) {
      const out = sh(`npx wrangler kv namespace create APP_KV`, wDir, true);
      info("KV \uC0DD\uC131 \uACB0\uACFC:");
      const kvMatch = out.match(/id\s*=\s*"([^"]+)"/);
      if (kvMatch) info(`KV ID: ${kvMatch[1]} \u2014 wrangler.jsonc kv_namespaces\uC5D0 \uBC18\uC601\uD558\uC138\uC694`);
    }
    if (vec) {
      console.log(`
  \u{1F4E6} Vectorize \uC778\uB371\uC2A4`);
      if (await p.confirm(`"${slug}-doc-index" Vectorize \uC0DD\uC131?`)) {
        shSafe(`npx wrangler vectorize create ${slug}-doc-index --dimensions 384 --metric cosine`, wDir);
        ok("Vectorize \uC778\uB371\uC2A4 \uC0DD\uC131");
      }
    }
    if (ext) {
      console.log(`
  \u{1F4E6} R2 \uBC84\uD0B7`);
      if (await p.confirm(`"${slug}-media" R2 \uBC84\uD0B7 \uC0DD\uC131?`, false)) {
        shSafe(`npx wrangler r2 bucket create ${slug}-media`, wDir);
        ok("R2 \uBC84\uD0B7 \uC0DD\uC131");
      }
    }
    const wPath = path3.join(wDir, "wrangler.jsonc");
    let wContent = fs3.readFileSync(wPath, "utf-8");
    if (cfg.accountId) wContent = wContent.replace(/REPLACE_WITH_ACCOUNT_ID/g, cfg.accountId);
    if (cfg.d1Id) wContent = wContent.replace(/REPLACE_WITH_D1_DATABASE_ID/g, cfg.d1Id);
    if (cfg.d1StagingId) wContent = wContent.replace(/REPLACE_WITH_STAGING_D1_DATABASE_ID/g, cfg.d1StagingId);
    fs3.writeFileSync(wPath, wContent);
    ok("wrangler.jsonc \uC5C5\uB370\uC774\uD2B8");
    step(8, totalSteps, "D1 \uB9C8\uC774\uADF8\uB808\uC774\uC158");
    console.log("  \uB85C\uCEEC \uB9C8\uC774\uADF8\uB808\uC774\uC158...");
    const ml = shSafe(`pnpm --filter @${scope}/worker db:migrate:local`, target);
    ml.ok ? ok("\uB85C\uCEEC \uC644\uB8CC") : warn("\uB85C\uCEEC \uC2E4\uD328 \u2014 \uB098\uC911\uC5D0 \uC2E4\uD589\uD558\uC138\uC694");
    if (cfg.d1Id && await p.confirm("\uC6D0\uACA9 D1(prod) \uB9C8\uC774\uADF8\uB808\uC774\uC158?")) {
      sh(`pnpm --filter @${scope}/worker db:migrate:remote`, target);
      ok("prod \uB9C8\uC774\uADF8\uB808\uC774\uC158 \uC644\uB8CC");
    }
    if (cfg.d1StagingId && await p.confirm("\uC6D0\uACA9 D1(staging) \uB9C8\uC774\uADF8\uB808\uC774\uC158?")) {
      sh(`pnpm --filter @${scope}/worker db:migrate:remote:staging`, target);
      ok("staging \uB9C8\uC774\uADF8\uB808\uC774\uC158 \uC644\uB8CC");
    }
    step(9, totalSteps, "Workers \uC2DC\uD06C\uB9BF");
    if (await p.confirm("Workers \uC2DC\uD06C\uB9BF\uC744 \uC124\uC815\uD558\uC2DC\uACA0\uC2B5\uB2C8\uAE4C?")) {
      const pw = await p.ask("ADMIN_LOGIN_PASSWORD");
      const jwt = secret();
      if (pw) {
        execSync(`printf '%s' '${pw}' | npx wrangler secret put ADMIN_LOGIN_PASSWORD`, { cwd: wDir, stdio: "inherit" });
        execSync(`printf '%s' '${jwt}' | npx wrangler secret put ADMIN_JWT_SECRET`, { cwd: wDir, stdio: "inherit" });
        ok("ADMIN_LOGIN_PASSWORD + ADMIN_JWT_SECRET \uC124\uC815");
      }
      if (aid && await p.confirm("AI_PROVIDER_API_KEY?", false)) {
        const k = await p.ask("AI_PROVIDER_API_KEY");
        if (k) execSync(`printf '%s' '${k}' | npx wrangler secret put AI_PROVIDER_API_KEY`, { cwd: wDir, stdio: "inherit" });
      }
      if (await p.confirm("CLOUDFLARE_IMAGES_API_TOKEN?", false)) {
        const k = await p.ask("CLOUDFLARE_IMAGES_API_TOKEN");
        if (k) execSync(`printf '%s' '${k}' | npx wrangler secret put CLOUDFLARE_IMAGES_API_TOKEN`, { cwd: wDir, stdio: "inherit" });
      }
    }
    step(10, totalSteps, "\uBE4C\uB4DC & \uBC30\uD3EC");
    await p.enter("\uD504\uB85C\uB355\uC158 \uBE4C\uB4DC");
    sh("pnpm build", target);
    ok("\uBE4C\uB4DC \uC644\uB8CC");
    console.log("  \uD0C0\uC785 \uCCB4\uD06C...");
    const chk = shSafe("pnpm check", target);
    chk.ok ? ok("\uD0C0\uC785 \uCCB4\uD06C \uD1B5\uACFC") : warn("\uD0C0\uC785 \uC5D0\uB7EC \uC788\uC74C \u2014 \uB098\uC911\uC5D0 \uD655\uC778\uD558\uC138\uC694");
    console.log("  \uD14C\uC2A4\uD2B8...");
    const tst = shSafe("pnpm test", target);
    tst.ok ? ok("\uD14C\uC2A4\uD2B8 \uD1B5\uACFC") : warn("\uD14C\uC2A4\uD2B8 \uC2E4\uD328 \u2014 \uB098\uC911\uC5D0 \uD655\uC778\uD558\uC138\uC694");
    const deployTo = await p.ask("\uBC30\uD3EC \uB300\uC0C1 (staging / prod / skip)", "staging");
    if (deployTo === "staging") {
      sh(`pnpm --filter @${scope}/worker deploy:staging`, target);
      ok(`staging \uBC30\uD3EC \uC644\uB8CC \u2192 https://${slug}-staging.workers.dev`);
    } else if (deployTo === "prod") {
      if (await p.confirm("\u26A0\uFE0F  \uD504\uB85C\uB355\uC158 \uBC30\uD3EC. \uC9C4\uD589?", false)) {
        sh(`pnpm --filter @${scope}/worker deploy`, target);
        ok(`production \uBC30\uD3EC \uC644\uB8CC \u2192 https://${slug}.workers.dev`);
      }
    } else {
      info("\uBC30\uD3EC \uAC74\uB108\uB700");
    }
    if (deployTo !== "skip") {
      const url = deployTo === "staging" ? `https://${slug}-staging.workers.dev` : `https://${slug}.workers.dev`;
      console.log(`
  \u{1F3E5} \uD5EC\uC2A4 \uCCB4\uD06C: ${url}/api/health`);
      const hc = shSafe(`curl -sf ${url}/api/health`, ".");
      hc.ok ? ok(`\uC751\uB2F5: ${hc.out.trim()}`) : warn("\uD5EC\uC2A4 \uCCB4\uD06C \uC2E4\uD328 \u2014 DNS \uC804\uD30C\uB97C \uAE30\uB2E4\uB824\uC8FC\uC138\uC694");
    }
    sh("git init", target, true);
    if (await p.confirm("\uCD08\uAE30 \uCEE4\uBC0B \uC0DD\uC131?")) {
      sh("git add -A", target, true);
      sh('git commit -m "Initial scaffold from \uD55C\uBC29SaaS boilerplate"', target, true);
      ok("\uCD08\uAE30 \uCEE4\uBC0B");
    }
    if (await p.confirm("GitHub \uB9AC\uD3EC\uC9C0\uD1A0\uB9AC\uB97C \uC0DD\uC131\uD558\uC2DC\uACA0\uC2B5\uB2C8\uAE4C?", false)) {
      const ghCheck = shSafe("gh auth status", ".");
      if (!ghCheck.ok) {
        warn("gh CLI \uB85C\uADF8\uC778\uC774 \uD544\uC694\uD569\uB2C8\uB2E4");
        sh("gh auth login", target);
      }
      const vis = await p.ask("\uACF5\uAC1C \uC5EC\uBD80 (public / private)", "private");
      sh(`gh repo create ${slug} --${vis} --source=${target} --push`, target);
      ok(`GitHub \uB9AC\uD3EC \uC0DD\uC131 + push \uC644\uB8CC`);
    }
    p.close();
    console.log();
    console.log("  \u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501");
    console.log(`  \u{1F389} ${cfg.name} \u2014 \uC138\uD305 + \uBC30\uD3EC \uC644\uB8CC!`);
    console.log("  \u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501");
    console.log();
    console.log(`  cd ${outDir}`);
    console.log("  pnpm dev");
    console.log();
    console.log("  Landing  \u2192 http://localhost:5173");
    console.log("  Admin    \u2192 http://localhost:5174");
    console.log("  Worker   \u2192 http://localhost:8787");
    console.log();
  } catch (err) {
    p.close();
    if (err.code === "ERR_USE_AFTER_CLOSE") {
      console.log("\n  \uCDE8\uC18C\uB418\uC5C8\uC2B5\uB2C8\uB2E4.");
      process.exit(0);
    }
    throw err;
  }
}
main().catch((err) => {
  console.error(err);
  process.exit(1);
});
