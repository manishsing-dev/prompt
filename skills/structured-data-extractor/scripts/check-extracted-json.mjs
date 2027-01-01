#!/usr/bin/env node
/**
 * Lightweight sanity checker for LLM-extracted JSON records (zero dependencies, Node 18+).
 *
 * Usage:
 *   node skills/structured-data-extractor/scripts/check-extracted-json.mjs <data.json> [--required field1,field2]
 */

import fs from 'node:fs';

const file = process.argv[2];
const reqIdx = process.argv.indexOf('--required');
const required = reqIdx !== -1 && process.argv[reqIdx + 1]
  ? process.argv[reqIdx + 1].split(',').map((s) => s.trim()).filter(Boolean)
  : [];

if (!file) {
  console.error('Usage: node check-extracted-json.mjs <data.json> [--required key1,key2]');
  process.exit(1);
}

let parsed;
try {
  parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
} catch (err) {
  console.error(`✖ Invalid JSON: ${err.message}`);
  process.exit(1);
}

const rows = Array.isArray(parsed) ? parsed : [parsed];
const errors = [];
const warnings = [];
const isoDateRe = /^\d{4}-\d{2}-\d{2}$/;
const badPlaceholderRe = /^(n\/a|na|unknown|tbd|none|null|-)$/i;

rows.forEach((row, idx) => {
  if (!row || typeof row !== 'object' || Array.isArray(row)) {
    errors.push(`Record [${idx}]: expected JSON object`);
    return;
  }
  for (const key of required) {
    if (!(key in row)) errors.push(`Record [${idx}]: missing required key "${key}" (use null if absent in source)`);
  }
  for (const [k, v] of Object.entries(row)) {
    if (typeof v === 'string' && badPlaceholderRe.test(v.trim())) {
      warnings.push(`Record [${idx}].${k}: string placeholder "${v}" — prefer literal JSON null`);
    }
    if (/date/i.test(k) && typeof v === 'string' && !isoDateRe.test(v)) {
      warnings.push(`Record [${idx}].${k}: "${v}" is not ISO-8601 (YYYY-MM-DD)`);
    }
    if (/currency/i.test(k) && typeof v === 'string' && !/^[A-Z]{3}$/.test(v)) {
      warnings.push(`Record [${idx}].${k}: "${v}" is not a 3-letter ISO currency code`);
    }
  }
});

if (warnings.length) {
  console.warn(`Warnings (${warnings.length}):`);
  for (const w of warnings) console.warn(`  ⚠ ${w}`);
}
if (errors.length) {
  console.error(`✖ Check failed (${errors.length} error(s)):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`✔ Checked ${rows.length} JSON record(s): ${errors.length} errors, ${warnings.length} warnings.`);
