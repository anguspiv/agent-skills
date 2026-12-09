import fs from 'node:fs';
import path from 'node:path';
import { parseFrontmatter } from './frontmatter.mjs';

// Agent Skills spec: 1-64 chars, [a-z0-9-], no leading/trailing/double hyphen.
export function isValidName(name) {
  return typeof name === 'string' && name.length >= 1 && name.length <= 64 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(name);
}

export function isSemver(v) {
  return typeof v === 'string' && /^\d+\.\d+\.\d+$/.test(v);
}

/**
 * Every plugin folder under plugins/, sorted by name. A plugin's version lives
 * in its own package.json, which release-please bumps.
 * @returns {{name:string, dir:string, rel:string, version:string|undefined}[]}
 */
export function listPlugins(root) {
  const base = path.join(root, 'plugins');
  if (!fs.existsSync(base)) return [];
  return fs
    .readdirSync(base, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => {
      const dir = path.join(base, d.name);
      const pkgFile = path.join(dir, 'package.json');
      const version = fs.existsSync(pkgFile) ? JSON.parse(fs.readFileSync(pkgFile, 'utf8')).version : undefined;
      return { name: d.name, dir, rel: `plugins/${d.name}`, version };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Every skill in every plugin (or in one plugin), sorted by name.
 * @returns {{name:string, plugin:string, dir:string, rel:string, file:string, data:object, body:string}[]}
 */
export function listSkills(root, only) {
  return listPlugins(root)
    .filter((p) => !only || p.name === only)
    .flatMap((p) => {
      const base = path.join(p.dir, 'skills');
      if (!fs.existsSync(base)) return [];
      return fs
        .readdirSync(base, { withFileTypes: true })
        .filter((d) => d.isDirectory() && fs.existsSync(path.join(base, d.name, 'SKILL.md')))
        .map((d) => {
          const dir = path.join(base, d.name);
          const file = path.join(dir, 'SKILL.md');
          const { data, body } = parseFrontmatter(fs.readFileSync(file, 'utf8'));
          return { name: d.name, plugin: p.name, dir, rel: `${p.rel}/skills/${d.name}`, file, data, body };
        });
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** @returns {string[]} errors, empty when valid */
export function validateSkill(skill) {
  const errors = [];
  const { data, name, body } = skill;
  if (!isValidName(name)) errors.push(`name "${name}" is invalid (lowercase letters, digits, single hyphens, 1-64 chars)`);
  if (data.name !== name) errors.push(`name "${data.name}" does not match directory "${name}"`);
  if (!data.description || typeof data.description !== 'string') errors.push('description is required');
  else if (data.description.length > 1024) errors.push(`description exceeds 1024 characters (${data.description.length})`);
  const version = data.metadata?.version;
  if (!isSemver(version)) errors.push(`metadata.version "${version}" is not semver (x.y.z)`);
  if (data.compatibility && data.compatibility.length > 500) errors.push('compatibility exceeds 500 characters');
  if (!body || !body.trim()) errors.push('body is empty');
  return errors;
}

/**
 * Rules that span plugins: valid plugin folder names, a semver version in each
 * plugin's package.json, and skill names unique across the whole repo (skills.sh
 * installs by bare name and keeps only the first of a duplicate).
 * @returns {string[]} problems, empty when valid
 */
export function validateSkills(plugins, skills) {
  const problems = [];
  for (const p of plugins) {
    if (!isValidName(p.name)) problems.push(`plugin "${p.name}" is invalid (lowercase letters, digits, single hyphens, 1-64 chars)`);
    if (!isSemver(p.version)) problems.push(`${p.rel}/package.json version "${p.version}" is not semver (x.y.z)`);
  }
  const seen = new Map();
  for (const s of skills) {
    const first = seen.get(s.name);
    if (first) problems.push(`skill name "${s.name}" is used by ${first.rel} and ${s.rel}; names must be unique across plugins`);
    else seen.set(s.name, s);
  }
  return problems;
}
