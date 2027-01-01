#!/usr/bin/env node
// التحقق الآلي من جودة محتوى المكتبة (البرومبتات + المسارات).
// التشغيل: npm run validate

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const promptsDir = path.join(root, 'data', 'prompts');
const playbooksDir = path.join(root, 'data', 'playbooks');
const specialtiesFile = path.join(root, 'src', 'data', 'specialties.ts');

const LEVELS = new Set(['مبتدئ', 'متوسط', 'متقدم']);

const BODY_SECTIONS = [
  'المهمة:',
  'السياق:',
  'المنهجية:',
  'قواعد القرار والتحذيرات:',
  'المخرجات:',
  'معايير الجودة:',
];

const GENERAL_SECTIONS = [
  'المهمة:',
  'المدخلات:',
  'المنهجية:',
  'قواعد القرار والتحذيرات:',
  'المخرجات:',
  'معايير الجودة:',
];

// ألفاظ عامية مصرية واضحة لا تُستخدم في الفصحى
const DIALECT_WORDS = [
  'مش',
  'ده',
  'دي',
  'ديه',
  'دول',
  'عشان',
  'علشان',
  'إزاي',
  'ازاي',
  'ليه',
  'كده',
  'كدا',
  'بتاع',
  'بتاعة',
  'بتاعته',
  'هبعتها',
  'هبعته',
  'مبعوت',
  'مبعوتة',
  'عايز',
  'عايزة',
  'عاوز',
  'عاوزة',
  'هيكون',
  'هتكون',
  'هيعمل',
  'هتعمل',
  'متنساش',
  'خليك',
  'قولي',
  'قولّي',
  'اسألني',
  'وضحلي',
  'اكتبلي',
  'سيبلي',
  'أوي',
  'اوي',
  'برضه',
  'برضو',
  'لسه',
  'دلوقتي',
  'أهو',
  'اهو',
  'حاجة',
  'حاجات',
];

const DIALECT_REGEX = new RegExp(
  `(?<![\\u0621-\\u064A])(${DIALECT_WORDS.join('|')})(?![\\u0621-\\u064A])`,
  'g',
);

const VARIABLE_REGEX = /\{\{\s*([^{}]+?)\s*\}\}/g;

const errors = [];
const warnings = [];

function err(file, message) {
  errors.push(`${file}: ${message}`);
}

function warn(file, message) {
  warnings.push(`${file}: ${message}`);
}

function readFrontmatter(raw) {
  const normalized = raw.replace(/\r\n/g, '\n');
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(normalized);
  if (!match) return null;
  let data;
  try {
    data = parse(match[1]);
  } catch (error) {
    return { parseError: error.message };
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { parseError: 'frontmatter is not an object' };
  }
  return { data, body: match[2].trim() };
}

function extractVariables(text) {
  const seen = [];
  for (const match of text.matchAll(VARIABLE_REGEX)) {
    const name = match[1].trim();
    if (name && !seen.includes(name)) seen.push(name);
  }
  return seen;
}

function checkDialect(file, label, text) {
  const found = new Set();
  for (const match of text.matchAll(DIALECT_REGEX)) found.add(match[1]);
  if (found.size > 0) {
    warn(`${file} [${label}]`, `Egyptian dialect words: ${[...found].join(', ')}`);
  }
}

function loadSpecialtyIds() {
  const source = fs.readFileSync(specialtiesFile, 'utf8');
  const start = source.indexOf('export const SPECIALTIES');
  const block = start >= 0 ? source.slice(start) : source;
  const ids = new Set();
  for (const match of block.matchAll(/^\s{4}id:\s*'([^']+)'/gm)) ids.add(match[1]);
  return ids;
}

function listFiles(dir, extension) {
  if (!fs.existsSync(dir)) return [];
  const result = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) result.push(...listFiles(full, extension));
    else if (entry.name.endsWith(extension)) result.push(full);
  }
  return result;
}

const specialtyIds = loadSpecialtyIds();
const promptIds = new Map();
const promptFiles = listFiles(promptsDir, '.md');

for (const fullPath of promptFiles) {
  const rel = path.relative(root, fullPath).replace(/\\/g, '/');
  const raw = fs.readFileSync(fullPath, 'utf8');
  const parsed = readFrontmatter(raw);

  if (!parsed) {
    err(rel, 'missing YAML frontmatter');
    continue;
  }
  if (parsed.parseError) {
    err(rel, `invalid YAML: ${parsed.parseError}`);
    continue;
  }

  const { data, body } = parsed;
  const folder = path.basename(path.dirname(fullPath));
  const fileBase = path.basename(fullPath, '.md');

  // الحقول الأساسية
  const id = typeof data.id === 'string' ? data.id.trim() : '';
  if (!id) err(rel, 'missing id');
  else if (id !== fileBase) err(rel, `id "${id}" does not match file name "${fileBase}"`);
  else if (promptIds.has(id)) err(rel, `duplicate id "${id}" (also in ${promptIds.get(id)})`);
  else promptIds.set(id, rel);

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) err(rel, `id "${id}" must be kebab-case latin`);

  const title = typeof data.title === 'string' ? data.title.trim() : '';
  if (!title) err(rel, 'missing title');
  else {
    if (title.length > 64) warn(rel, `title is long (${title.length} chars)`);
    if (!/[\u0600-\u06FF]/.test(title)) err(rel, 'title must be Arabic');
  }

  const description = typeof data.description === 'string' ? data.description.trim() : '';
  if (!description) err(rel, 'missing description');
  else {
    if (description.length < 30 || description.length > 190) {
      warn(rel, `description length is ${description.length} (recommended 30-190)`);
    }
  }

  const specialty = typeof data.specialty === 'string' ? data.specialty.trim() : '';
  if (!specialty) err(rel, 'missing specialty');
  else {
    if (specialty !== folder) err(rel, `specialty "${specialty}" does not match folder "${folder}"`);
    if (!specialtyIds.has(specialty)) err(rel, `unknown specialty "${specialty}"`);
  }

  const level = typeof data.level === 'string' ? data.level.trim() : '';
  if (!LEVELS.has(level)) err(rel, `invalid level "${level}"`);

  if (data.lang !== 'ar') err(rel, `lang must be "ar" (found "${data.lang}")`);

  if (!Array.isArray(data.tags) || data.tags.length === 0) err(rel, 'tags must be a non-empty array');
  else if (data.tags.length < 2) warn(rel, 'fewer than 2 tags');
  else if (data.tags.length > 6) warn(rel, `too many tags (${data.tags.length})`);

  // النطاق العام
  const general = typeof data.general === 'string' ? data.general.trim() : '';
  if (!general) {
    err(rel, 'missing general scope (general: |)');
  } else {
    if (/\{\{|\}\}/.test(general)) err(rel, 'general scope must not contain {{ }} placeholders');
    if (general.length < 900) err(rel, `general scope is too short (${general.length} chars)`);
    else if (general.length < 1300) warn(rel, `general scope is short (${general.length} chars)`);
    if (general.length > 3400) warn(rel, `general scope is long (${general.length} chars)`);
    for (const section of GENERAL_SECTIONS) {
      if (!general.includes(section)) err(rel, `general scope is missing section "${section}"`);
    }
    if (!/(اسأل|اطلب|افترض)/.test(general)) {
      err(rel, 'general scope must tell the model to ask or assume when context is missing');
    }
    checkDialect(rel, 'general', general);
  }

  // النطاق الخاص
  if (!body) {
    err(rel, 'missing body');
    continue;
  }
  const variables = extractVariables(body);
  const leftover = body.replace(VARIABLE_REGEX, '');
  if (/\{\{|\}\}/.test(leftover)) err(rel, 'unbalanced {{ }} in body');
  if (variables.length < 3) err(rel, `body has ${variables.length} variables (need 3-8)`);
  if (variables.length > 8) err(rel, `body has ${variables.length} variables (need 3-8)`);
  if (body.length < 900) err(rel, `body is too short (${body.length} chars)`);
  else if (body.length < 1400) warn(rel, `body is short (${body.length} chars)`);
  if (body.length > 3400) warn(rel, `body is long (${body.length} chars)`);
  for (const section of BODY_SECTIONS) {
    if (!body.includes(section)) err(rel, `body is missing section "${section}"`);
  }
  checkDialect(rel, 'body', body);
  if (title) checkDialect(rel, 'title', title);
  if (description) checkDialect(rel, 'description', description);
}

// المسارات
const playbookFiles = listFiles(playbooksDir, '.md');
const playbookIds = new Set();
for (const fullPath of playbookFiles) {
  const rel = path.relative(root, fullPath).replace(/\\/g, '/');
  const raw = fs.readFileSync(fullPath, 'utf8');
  const parsed = readFrontmatter(raw);
  if (!parsed || parsed.parseError) {
    err(rel, `invalid playbook frontmatter${parsed?.parseError ? `: ${parsed.parseError}` : ''}`);
    continue;
  }
  const { data, body } = parsed;
  const id = typeof data.id === 'string' ? data.id.trim() : '';
  if (!id) err(rel, 'missing playbook id');
  else if (playbookIds.has(id)) err(rel, `duplicate playbook id "${id}"`);
  else playbookIds.add(id);
  if (!data.title) err(rel, 'missing playbook title');
  if (!body) err(rel, 'missing playbook body');

  const steps = Array.isArray(data.steps) ? data.steps : [];
  if (steps.length < 2) err(rel, 'playbook must have at least 2 steps');
  const seenSteps = new Set();
  for (const step of steps) {
    const promptId =
      typeof step === 'string' ? step.trim() : step && typeof step === 'object' ? String(step.prompt ?? '').trim() : '';
    if (!promptId) {
      err(rel, 'playbook step without prompt id');
      continue;
    }
    if (seenSteps.has(promptId)) err(rel, `duplicate step "${promptId}"`);
    seenSteps.add(promptId);
    if (!promptIds.has(promptId)) err(rel, `step references unknown prompt "${promptId}"`);
  }
}

// التقرير
const stats = {
  prompts: promptFiles.length,
  playbooks: playbookFiles.length,
  specialties: specialtyIds.size,
  errors: errors.length,
  warnings: warnings.length,
};

if (warnings.length > 0) {
  console.log('\nWARNINGS');
  for (const item of warnings) console.log(`  ~ ${item}`);
}
if (errors.length > 0) {
  console.log('\nERRORS');
  for (const item of errors) console.log(`  x ${item}`);
}
console.log('\nVALIDATION SUMMARY');
console.log(JSON.stringify(stats, null, 2));

if (errors.length > 0) process.exit(1);
