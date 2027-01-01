#!/usr/bin/env node
/**
 * PromptForge Automated Smoke & Integrity Test Suite (zero dependencies, Node 18+).
 * Runs in CI alongside scripts/build-catalog.mjs --check.
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function assert(cond, msg) {
  if (!cond) throw new Error(`ASSERTION FAILED: ${msg}`);
}

// 1. Load generated bundle + prompt vault in sandboxed VM
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'data/bundle.js'), 'utf8'), ctx);
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'assets/prompts-data.js'), 'utf8'), ctx);

const bundle = ctx.window.PROMPTFORGE_BUNDLE;
const prompts = ctx.window.PROMPTFORGE_PROMPTS;
const adaptPromptForModel = ctx.window.adaptPromptForModel;

assert(bundle && bundle.modelsData, 'bundle.modelsData missing');
assert(Array.isArray(prompts) && prompts.length >= 50, `Expected >=50 prompts, got ${prompts?.length}`);
assert(typeof adaptPromptForModel === 'function', 'adaptPromptForModel missing');

// 2. Model uniqueness & pricing sanity
const modelIds = new Set();
for (const m of bundle.modelsData.models) {
  assert(m.id && !modelIds.has(m.id), `Duplicate/empty model id: ${m.id}`);
  modelIds.add(m.id);
  if (m.inputPrice != null) assert(m.inputPrice >= 0, `Negative inputPrice on ${m.id}`);
  if (m.outputPrice != null) assert(m.outputPrice >= 0, `Negative outputPrice on ${m.id}`);
  assert(fs.existsSync(path.join(ROOT, m.docPath)), `Missing docPath for ${m.id}: ${m.docPath}`);
}

// 3. Glossary integrity
const termIds = new Set();
for (const t of bundle.glossary.terms) {
  assert(t.id && !termIds.has(t.id), `Duplicate/empty term id: ${t.id}`);
  termIds.add(t.id);
  assert(bundle.glossary.categories.includes(t.category), `Unknown glossary category "${t.category}" on ${t.id}`);
}

// 4. All prompts x all adapters matrix (zero undefined/NaN/[object Object] leaks)
const adapters = bundle.modelsData.adapterProfiles.map((a) => a.id);
let runs = 0;
const seenPromptIds = new Set();
for (const p of prompts) {
  assert(p.id && !seenPromptIds.has(p.id), `Duplicate/empty prompt id: ${p.id}`);
  seenPromptIds.add(p.id);
  const vals = {};
  for (const f of p.fields) vals[f.id] = f.type === 'select' ? f.options[0] : 'Test input value';
  const base = p.template(vals);
  for (const a of adapters) {
    const out = adaptPromptForModel(base, a, p);
    assert(out && typeof out.text === 'string' && out.text.trim().length > 20, `Empty output for ${p.id} x ${a}`);
    assert(!/\bundefined\b/.test(out.text), `"undefined" leaked in ${p.id} x ${a}`);
    assert(!/\bNaN\b/.test(out.text), `"NaN" leaked in ${p.id} x ${a}`);
    assert(!out.text.includes('[object Object]'), `"[object Object]" leaked in ${p.id} x ${a}`);
    runs++;
  }
}

// 5. Companion skill packages (extraFiles + evals)
const packagedSkills = bundle.skills.filter((s) => (s.extraFiles || []).length > 0);
assert(packagedSkills.length >= 6, `Expected >=6 multi-file skill packages, got ${packagedSkills.length}`);
let evalCasesTotal = 0;
for (const s of packagedSkills) {
  for (const ef of s.extraFiles) {
    assert(fs.existsSync(path.join(ROOT, ef.path)), `Missing companion file ${ef.path}`);
    if (ef.relPath === 'evals/evals.json') {
      const parsed = JSON.parse(ef.content);
      assert(Array.isArray(parsed.cases) && parsed.cases.length >= 3, `${ef.path} needs >=3 cases`);
      evalCasesTotal += parsed.cases.length;
    }
  }
}

// 6. Test standalone validator script (valid pass + invalid fail)
const validatorScript = path.join(ROOT, 'skills/skill-author/scripts/validate-skill.mjs');
const validOut = execFileSync(process.execPath, [validatorScript, path.join(ROOT, 'skills/model-router')], { encoding: 'utf8' });
assert(validOut.includes('is valid'), 'validate-skill.mjs did not report valid skill');

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pf-skill-test-'));
try {
  const badSkillDir = path.join(tmpDir, 'Bad_Name');
  fs.mkdirSync(badSkillDir, { recursive: true });
  fs.writeFileSync(path.join(badSkillDir, 'SKILL.md'), '---\nname: wrong-name\ndescription: too short\n---\n# Bad\n');
  let failedAsExpected = false;
  try {
    execFileSync(process.execPath, [validatorScript, badSkillDir], { stdio: 'pipe' });
  } catch (err) {
    failedAsExpected = err.status !== 0;
  }
  assert(failedAsExpected, 'validate-skill.mjs should fail on mismatched/invalid skill name');

  // Test JSON extractor checker (valid pass + missing key fail)
  const jsonChecker = path.join(ROOT, 'skills/structured-data-extractor/scripts/check-extracted-json.mjs');
  const goodJson = path.join(tmpDir, 'good.json');
  fs.writeFileSync(goodJson, JSON.stringify([{ vendor: 'Acme', invoiceDate: '2026-12-01', currency: 'USD', taxId: null }]));
  const goodCheck = execFileSync(process.execPath, [jsonChecker, goodJson, '--required', 'vendor,invoiceDate,taxId'], { encoding: 'utf8' });
  assert(goodCheck.includes('0 errors'), 'check-extracted-json.mjs failed on valid JSON');

  const badJson = path.join(tmpDir, 'bad.json');
  fs.writeFileSync(badJson, JSON.stringify([{ vendor: 'Acme' }]));
  let jsonFailed = false;
  try {
    execFileSync(process.execPath, [jsonChecker, badJson, '--required', 'vendor,invoiceDate'], { stdio: 'pipe' });
  } catch (err) {
    jsonFailed = err.status !== 0;
  }
  assert(jsonFailed, 'check-extracted-json.mjs should fail on missing required key');
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

// 7. Static security scan on client JS
const appJs = fs.readFileSync(path.join(ROOT, 'assets/app.js'), 'utf8');
assert(!/\beval\s*\(/.test(appJs), 'assets/app.js must not use eval()');
assert(!/\bnew\s+Function\s*\(/.test(appJs), 'assets/app.js must not use new Function()');
assert(!/\bdocument\.write\s*\(/.test(appJs), 'assets/app.js must not use document.write()');
assert(!/innerHTML\s*=\s*`[^`]*\$\{state\.(skillSearch|dictSearch|promptSearch|modelSearch)\}/.test(appJs), 'Unescaped search query in innerHTML');

console.log(`✔ Smoke tests passed: ${modelIds.size} models, ${termIds.size} terms, ${prompts.length}×${adapters.length}=${runs} prompt runs, ${packagedSkills.length} multi-file skills (${evalCasesTotal} eval cases), CLI scripts & security checks OK.`);
