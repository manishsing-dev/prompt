#!/usr/bin/env node
/**
 * PromptForge Wiki & Skills Catalog Builder / Validator
 * Zero-dependency Node.js script (Node 18+).
 *
 * Usage:
 *   node scripts/build-catalog.mjs          # Validates & regenerates data/bundle.js
 *   node scripts/build-catalog.mjs --check  # Validates only; exits non-zero if stale or invalid
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CHECK_ONLY = process.argv.includes('--check');

const errors = [];
const warnings = [];

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8').replace(/\r\n/g, '\n');
}

function listMarkdownFiles(dirRel) {
  const full = path.join(ROOT, dirRel);
  if (!fs.existsSync(full)) return [];
  return fs
    .readdirSync(full, { withFileTypes: true })
    .filter((d) => d.isFile() && d.name.endsWith('.md'))
    .map((d) => `${dirRel}/${d.name}`.replace(/\\/g, '/'))
    .sort();
}

function parseFrontmatter(content, filePath) {
  if (!content.startsWith('---\n')) {
    return { data: {}, body: content, hasFrontmatter: false };
  }
  const end = content.indexOf('\n---\n', 4);
  if (end === -1) {
    errors.push(`${filePath}: Unclosed YAML frontmatter delimiter`);
    return { data: {}, body: content, hasFrontmatter: false };
  }
  const rawYaml = content.slice(4, end);
  const body = content.slice(end + 5).replace(/^\n+/, '');
  const data = {};
  let currentKey = null;

  for (const line of rawYaml.split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const nested = line.match(/^\s{2,}([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (nested && currentKey && typeof data[currentKey] === 'object' && !Array.isArray(data[currentKey])) {
      data[currentKey][nested[1]] = stripQuotes(nested[2]);
      continue;
    }
    const listItem = line.match(/^\s{2,}-\s+(.*)$/);
    if (listItem && currentKey) {
      if (!Array.isArray(data[currentKey])) data[currentKey] = [];
      data[currentKey].push(stripQuotes(listItem[1]));
      continue;
    }
    const kv = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (kv) {
      const [, key, val] = kv;
      currentKey = key;
      if (val === '') {
        data[key] = {};
      } else {
        data[key] = stripQuotes(val);
      }
    }
  }
  return { data, body, hasFrontmatter: true };
}

function stripQuotes(s) {
  const trimmed = s.trim();
  if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function extractTitle(body, fallback) {
  const m = body.match(/^#\s+(.+)$/m);
  return m ? m[1].trim() : fallback;
}

function extractSummary(body) {
  const lines = body.split('\n');
  for (const line of lines) {
    const t = line.trim();
    if (!t || t.startsWith('#') || t.startsWith('>') || t.startsWith('|') || t.startsWith('```') || t.startsWith('---') || t.startsWith('- ')) continue;
    return t.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*_`]/g, '').slice(0, 180);
  }
  return '';
}

function validateRelativeLinks(filePath, content) {
  const dir = path.dirname(path.join(ROOT, filePath));
  const linkRegex = /\[[^\]]+\]\(([^)#\s]+)(?:#[^)]*)?\)/g;
  let match;
  while ((match = linkRegex.exec(content)) !== null) {
    const href = match[1];
    if (/^(https?:|mailto:|data:)/.test(href)) continue;
    const resolved = path.resolve(dir, href);
    if (!fs.existsSync(resolved)) {
      errors.push(`${filePath}: Broken relative link -> ${href}`);
    }
  }
}

// 1. Validate models.json
const modelsPath = path.join(ROOT, 'data/models.json');
if (!fs.existsSync(modelsPath)) {
  errors.push('Missing data/models.json');
}
const modelsData = JSON.parse(readText('data/models.json'));
for (const m of modelsData.models || []) {
  if (!fs.existsSync(path.join(ROOT, m.docPath))) {
    errors.push(`data/models.json: model "${m.id}" references missing docPath "${m.docPath}"`);
  }
}

// 2. Collect wiki guides
const guideFiles = listMarkdownFiles('guides').filter((f) => !f.endsWith('/README.md'));
const guides = guideFiles.map((filePath) => {
  const raw = readText(filePath);
  const { data, body } = parseFrontmatter(raw, filePath);
  validateRelativeLinks(filePath, body);
  const slug = path.basename(filePath, '.md');
  return {
    id: slug,
    path: filePath,
    title: data.title || extractTitle(body, slug),
    category: data.category || 'Handbook',
    summary: data.summary || extractSummary(body),
    readTime: data.readTime || `${Math.max(2, Math.round(body.split(/\s+/).length / 220))} min`,
    order: Number(data.order || slug.match(/^\d+/)?.[0] || 99),
    updated: data.updated || modelsData.snapshotDate,
    content: body,
  };
}).sort((a, b) => a.order - b.order);

// 3. Collect model wiki pages
const modelFiles = listMarkdownFiles('models').filter((f) => !f.endsWith('/README.md'));
const modelDocs = modelFiles.map((filePath) => {
  const raw = readText(filePath);
  const { data, body } = parseFrontmatter(raw, filePath);
  validateRelativeLinks(filePath, body);
  const slug = path.basename(filePath, '.md');
  return {
    id: slug,
    path: filePath,
    providerId: data.providerId || '',
    title: data.title || extractTitle(body, slug),
    summary: data.summary || extractSummary(body),
    updated: data.updated || modelsData.snapshotDate,
    content: body,
  };
});

// 4. Collect & validate Agent Skills (agentskills.io spec)
const skillsDir = path.join(ROOT, 'skills');
const skills = [];
if (fs.existsSync(skillsDir)) {
  for (const entry of fs.readdirSync(skillsDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (!entry.isDirectory()) continue;
    const relSkill = `skills/${entry.name}/SKILL.md`;
    const fullSkill = path.join(ROOT, relSkill);
    if (!fs.existsSync(fullSkill)) {
      warnings.push(`skills/${entry.name}: Directory is missing SKILL.md`);
      continue;
    }
    const raw = readText(relSkill);
    const { data, body, hasFrontmatter } = parseFrontmatter(raw, relSkill);
    const linesCount = raw.split('\n').length;

    if (!hasFrontmatter) {
      errors.push(`${relSkill}: Missing required YAML frontmatter`);
    }
    if (!data.name) {
      errors.push(`${relSkill}: Missing required frontmatter field "name"`);
    } else {
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(data.name)) {
        errors.push(`${relSkill}: "name" must be lowercase kebab-case without leading/trailing/double hyphens (got "${data.name}")`);
      }
      if (data.name.length > 64) {
        errors.push(`${relSkill}: "name" exceeds 64 chars`);
      }
      if (data.name !== entry.name) {
        errors.push(`${relSkill}: "name" ("${data.name}") must match parent directory ("${entry.name}")`);
      }
    }
    if (!data.description || typeof data.description !== 'string' || !data.description.trim()) {
      errors.push(`${relSkill}: Missing required frontmatter field "description"`);
    } else if (data.description.length > 1024) {
      errors.push(`${relSkill}: "description" exceeds 1024 chars (${data.description.length})`);
    }
    if (linesCount > 500) {
      warnings.push(`${relSkill}: Exceeds recommended 500-line limit (${linesCount} lines)`);
    }

    validateRelativeLinks(relSkill, body);

    const extraFiles = [];
    for (const sub of ['references', 'scripts', 'evals']) {
      const subDir = path.join(ROOT, 'skills', entry.name, sub);
      if (!fs.existsSync(subDir)) continue;
      for (const f of fs.readdirSync(subDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
        if (!f.isFile()) continue;
        const relExtra = `${sub}/${f.name}`;
        const fullExtra = `skills/${entry.name}/${relExtra}`;
        const extraRaw = readText(fullExtra);
        if (f.name.endsWith('.md')) validateRelativeLinks(fullExtra, extraRaw);
        if (relExtra === 'evals/evals.json') {
          try {
            const parsedEval = JSON.parse(extraRaw);
            if (!Array.isArray(parsedEval.cases) || parsedEval.cases.length === 0) {
              errors.push(`${fullExtra}: Must define a non-empty "cases" array`);
            } else {
              for (const c of parsedEval.cases) {
                if (!c.id || !c.prompt || !Array.isArray(c.checks) || c.checks.length === 0) {
                  errors.push(`${fullExtra}: Invalid case "${c.id || 'unnamed'}"`);
                }
              }
            }
          } catch (err) {
            errors.push(`${fullExtra}: Invalid JSON (${err.message})`);
          }
        }
        extraFiles.push({
          name: f.name,
          relPath: relExtra,
          path: fullExtra,
          kind: sub === 'references' ? 'reference' : sub === 'scripts' ? 'script' : 'eval',
          lines: extraRaw.split('\n').length,
          content: extraRaw,
        });
      }
    }

    const evalFile = extraFiles.find((x) => x.relPath === 'evals/evals.json');
    const evalCount = evalFile ? (() => { try { return JSON.parse(evalFile.content).cases.length; } catch { return 0; } })() : 0;

    const meta = (data.metadata && typeof data.metadata === 'object' && !Array.isArray(data.metadata)) ? data.metadata : {};
    skills.push({
      id: entry.name,
      name: data.name || entry.name,
      title: meta.title || extractTitle(body, entry.name),
      category: meta.category || 'Workflow',
      bestModels: meta.bestModels || 'All frontier models',
      description: data.description || '',
      license: data.license || 'MIT',
      compatibility: data.compatibility || 'Universal Agent Skills (agentskills.io)',
      allowedTools: data['allowed-tools'] || '',
      path: relSkill,
      lines: linesCount,
      extraFiles,
      evalCount,
      rawMarkdown: raw,
      content: body,
    });
  }
}

// 5. Validate top-level markdown links too
for (const doc of ['README.md', 'AGENTS.md', 'models/README.md', 'guides/README.md', 'skills/README.md']) {
  if (fs.existsSync(path.join(ROOT, doc))) {
    validateRelativeLinks(doc, readText(doc));
  }
}

// 5b. Validate glossary.json
const glossaryPath = path.join(ROOT, 'data/glossary.json');
let glossary = { categories: [], terms: [] };
if (fs.existsSync(glossaryPath)) {
  glossary = JSON.parse(readText('data/glossary.json'));
  const seenIds = new Set();
  for (const t of glossary.terms || []) {
    if (!t.id || !t.term || !t.category || !t.definition) {
      errors.push(`data/glossary.json: Term missing required fields (id/term/category/definition): ${JSON.stringify(t.id || t.term)}`);
    }
    if (seenIds.has(t.id)) {
      errors.push(`data/glossary.json: Duplicate term id "${t.id}"`);
    }
    seenIds.add(t.id);
    if (t.related && !fs.existsSync(path.join(ROOT, t.related))) {
      errors.push(`data/glossary.json: Term "${t.id}" references missing related path "${t.related}"`);
    }
  }
} else {
  warnings.push('data/glossary.json not found');
}

// 6. Templates
const templates = listMarkdownFiles('templates').concat(
  fs.existsSync(path.join(ROOT, 'templates'))
    ? fs.readdirSync(path.join(ROOT, 'templates'))
        .filter((n) => n.endsWith('.template'))
        .map((n) => `templates/${n}`)
        .sort()
    : []
).map((filePath) => {
  const raw = readText(filePath);
  return {
    id: path.basename(filePath),
    path: filePath,
    title: path.basename(filePath),
    content: raw,
  };
});

// Check results
if (warnings.length) {
  console.warn(`Warnings (${warnings.length}):`);
  for (const w of warnings) console.warn(`  ⚠ ${w}`);
}
if (errors.length) {
  console.error(`Validation failed with ${errors.length} error(s):`);
  for (const e of errors) console.error(`  ✖ ${e}`);
  process.exit(1);
}

const bundle = {
  generatedBy: 'scripts/build-catalog.mjs',
  snapshotDate: modelsData.snapshotDate,
  counts: {
    models: modelsData.models.length,
    providers: modelsData.providers.length,
    guides: guides.length,
    skills: skills.length,
    templates: templates.length,
    glossaryTerms: (glossary.terms || []).length,
  },
  modelsData,
  modelDocs,
  guides,
  skills,
  glossary,
  templates,
};

const jsOutput = `// Auto-generated by scripts/build-catalog.mjs — do not edit manually.\n// Source of truth: data/models.json, data/glossary.json, models/*.md, guides/*.md, skills/*/SKILL.md, templates/*\nwindow.PROMPTFORGE_BUNDLE = ${JSON.stringify(bundle, null, 2)};\n`;
const targetPath = path.join(ROOT, 'data/bundle.js');

if (CHECK_ONLY) {
  if (!fs.existsSync(targetPath)) {
    console.error('✖ data/bundle.js is missing. Run: node scripts/build-catalog.mjs');
    process.exit(1);
  }
  const existing = fs.readFileSync(targetPath, 'utf8').replace(/\r\n/g, '\n');
  if (existing !== jsOutput) {
    console.error('✖ data/bundle.js is out of date. Run: node scripts/build-catalog.mjs');
    process.exit(1);
  }
  console.log(`✔ Validated ${modelsData.models.length} models, ${modelDocs.length} model docs, ${guides.length} guides, ${(glossary.terms || []).length} dictionary terms, ${skills.length} skills, ${templates.length} templates.`);
} else {
  fs.writeFileSync(targetPath, jsOutput, 'utf8');
  console.log(`✔ Built data/bundle.js (${(Buffer.byteLength(jsOutput) / 1024).toFixed(1)} KB): ${modelsData.models.length} models, ${modelDocs.length} model docs, ${guides.length} guides, ${(glossary.terms || []).length} dictionary terms, ${skills.length} skills, ${templates.length} templates.`);
}
