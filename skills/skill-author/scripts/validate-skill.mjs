#!/usr/bin/env node
/**
 * Standalone agentskills.io SKILL.md validator (zero dependencies, Node 18+).
 *
 * Usage:
 *   node skills/skill-author/scripts/validate-skill.mjs <path-to-skill-folder>
 */

import fs from 'node:fs';
import path from 'node:path';

const target = process.argv[2];
if (!target) {
  console.error('Usage: node validate-skill.mjs <path-to-skill-folder>');
  process.exit(1);
}

const dir = path.resolve(target);
const skillFile = path.join(dir, 'SKILL.md');
const folderName = path.basename(dir);
const errors = [];
const warnings = [];

if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) {
  console.error(`✖ Not a directory: ${dir}`);
  process.exit(1);
}
if (!fs.existsSync(skillFile)) {
  console.error(`✖ Missing SKILL.md in ${dir}`);
  process.exit(1);
}

const raw = fs.readFileSync(skillFile, 'utf8').replace(/\r\n/g, '\n');
const lineCount = raw.split('\n').length;

if (!raw.startsWith('---\n')) {
  errors.push('Missing YAML frontmatter opening delimiter ("---")');
} else {
  const end = raw.indexOf('\n---\n', 4);
  if (end === -1) {
    errors.push('Unclosed YAML frontmatter delimiter ("---")');
  } else {
    const yaml = raw.slice(4, end);
    const body = raw.slice(end + 5);
    const fields = {};
    for (const line of yaml.split('\n')) {
      const m = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
      if (m) fields[m[1]] = m[2].trim().replace(/^["']|["']$/g, '');
    }

    if (!fields.name) {
      errors.push('Missing required field "name"');
    } else {
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(fields.name)) {
        errors.push(`"name" must be lowercase kebab-case (got "${fields.name}")`);
      }
      if (fields.name.length > 64) errors.push('"name" exceeds 64 characters');
      if (fields.name !== folderName) {
        errors.push(`"name" ("${fields.name}") does not match folder name ("${folderName}")`);
      }
    }

    if (!fields.description) {
      errors.push('Missing required field "description"');
    } else if (fields.description.length > 1024) {
      errors.push(`"description" exceeds 1024 characters (${fields.description.length})`);
    } else if (fields.description.length < 40) {
      warnings.push('"description" is very short — include concrete trigger phrases ("Use when...")');
    }

    if (lineCount > 500) {
      warnings.push(`SKILL.md is ${lineCount} lines (recommended max: 500). Move heavy detail to references/.`);
    }

    // Check relative links inside SKILL.md
    const linkRe = /\[[^\]]+\]\(([^)#\s]+)(?:#[^)]*)?\)/g;
    let match;
    while ((match = linkRe.exec(body)) !== null) {
      const href = match[1];
      if (/^(https?:|mailto:|data:)/.test(href)) continue;
      if (!fs.existsSync(path.resolve(dir, href))) {
        errors.push(`Broken relative link: ${href}`);
      }
    }
  }
}

// Basic secret hygiene scan across SKILL.md
const secretPatterns = [
  /sk-[a-zA-Z0-9]{20,}/,
  /AKIA[0-9A-Z]{16}/,
  /ghp_[a-zA-Z0-9]{30,}/,
  /-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/,
];
for (const re of secretPatterns) {
  if (re.test(raw)) errors.push(`Potential hardcoded secret matched pattern ${re}`);
}

// Optional evals/evals.json check
const evalsFile = path.join(dir, 'evals', 'evals.json');
if (fs.existsSync(evalsFile)) {
  try {
    const parsed = JSON.parse(fs.readFileSync(evalsFile, 'utf8'));
    if (!Array.isArray(parsed.cases) || parsed.cases.length === 0) {
      errors.push('evals/evals.json must contain a non-empty "cases" array');
    } else {
      for (const c of parsed.cases) {
        if (!c.id || !c.prompt || !Array.isArray(c.checks) || c.checks.length === 0) {
          errors.push(`evals/evals.json: Invalid case "${c.id || 'unnamed'}" (needs id, prompt, checks[])`);
        }
      }
    }
  } catch (err) {
    errors.push(`evals/evals.json invalid JSON: ${err.message}`);
  }
}

if (warnings.length) {
  console.warn(`Warnings (${warnings.length}):`);
  for (const w of warnings) console.warn(`  ⚠ ${w}`);
}
if (errors.length) {
  console.error(`✖ Validation failed for ${folderName}:`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`✔ ${folderName}/SKILL.md is valid (${lineCount} lines${fs.existsSync(evalsFile) ? ', evals/evals.json OK' : ''}).`);
