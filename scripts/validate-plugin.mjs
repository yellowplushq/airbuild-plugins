#!/usr/bin/env node

import { promises as fs } from "node:fs";
import path from "node:path";
import process from "node:process";

const repoRoot = process.cwd();
const errors = [];
const warnings = [];

const pluginNamePattern = /^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/;
const semverPattern = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
const permissiveLicenses = new Set(["MIT", "Apache-2.0", "BSD-2-Clause", "BSD-3-Clause", "ISC"]);

function addError(message) {
  errors.push(message);
}

function addWarning(message) {
  warnings.push(message);
}

async function pathExists(targetPath) {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

async function readJsonFile(filePath, context) {
  let raw;
  try {
    raw = await fs.readFile(filePath, "utf8");
  } catch {
    addError(`${context} is missing: ${filePath}`);
    return null;
  }

  try {
    return JSON.parse(raw);
  } catch (error) {
    addError(`${context} contains invalid JSON (${filePath}): ${error.message}`);
    return null;
  }
}

function normalizeNewlines(content) {
  return content.replace(/\r\n/g, "\n");
}

function parseFrontmatter(content) {
  const normalized = normalizeNewlines(content);
  if (!normalized.startsWith("---\n")) {
    return null;
  }

  const closingIndex = normalized.indexOf("\n---\n", 4);
  if (closingIndex === -1) {
    return null;
  }

  const frontmatterBlock = normalized.slice(4, closingIndex);
  const fields = {};

  for (const line of frontmatterBlock.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }
    const separator = line.indexOf(":");
    if (separator === -1) {
      continue;
    }
    const key = line.slice(0, separator).trim();
    const value = line.slice(separator + 1).trim();
    fields[key] = value;
  }

  return fields;
}

async function walkFiles(dirPath) {
  const files = [];
  const stack = [dirPath];

  while (stack.length > 0) {
    const current = stack.pop();
    const entries = await fs.readdir(current, { withFileTypes: true });
    for (const entry of entries) {
      const entryPath = path.join(current, entry.name);
      if (entry.isDirectory()) {
        stack.push(entryPath);
      } else if (entry.isFile()) {
        files.push(entryPath);
      }
    }
  }

  return files;
}

function isSafeRelativePath(value) {
  if (typeof value !== "string" || value.length === 0) {
    return false;
  }
  if (value.startsWith("http://") || value.startsWith("https://")) {
    return true;
  }
  if (path.isAbsolute(value)) {
    return false;
  }
  const normalized = path.posix.normalize(value.replace(/\\/g, "/"));
  return !normalized.startsWith("../") && normalized !== "..";
}

function extractPathValues(value) {
  if (typeof value === "string") {
    return [value];
  }
  if (Array.isArray(value)) {
    return value.flatMap((entry) => extractPathValues(entry));
  }
  if (value && typeof value === "object") {
    const candidates = [];
    if (typeof value.path === "string") {
      candidates.push(value.path);
    }
    if (typeof value.file === "string") {
      candidates.push(value.file);
    }
    return candidates;
  }
  return [];
}

async function validateReferencedPath(pluginDir, fieldName, pathValue, pluginName) {
  if (pathValue.startsWith("http://") || pathValue.startsWith("https://")) {
    return;
  }

  if (!isSafeRelativePath(pathValue)) {
    addError(
      `${pluginName}: field "${fieldName}" has invalid path "${pathValue}". Use a relative path without ".." or absolute prefixes.`
    );
    return;
  }

  const resolved = path.resolve(pluginDir, pathValue);
  if (!(await pathExists(resolved))) {
    addError(`${pluginName}: field "${fieldName}" references missing path "${pathValue}".`);
  }
}

async function validateFrontmatterFile(filePath, componentName, requiredKeys, pluginName) {
  const content = await fs.readFile(filePath, "utf8");
  const parsed = parseFrontmatter(content);
  const relativeFile = path.relative(repoRoot, filePath);

  if (!parsed) {
    addError(`${pluginName}: ${componentName} file missing YAML frontmatter: ${relativeFile}`);
    return;
  }

  for (const key of requiredKeys) {
    if (!parsed[key] || parsed[key].length === 0) {
      addError(`${pluginName}: ${componentName} file missing "${key}" in frontmatter: ${relativeFile}`);
    }
  }
}

async function validateComponentFrontmatter(pluginDir, pluginName) {
  const rulesDir = path.join(pluginDir, "rules");
  if (await pathExists(rulesDir)) {
    for (const file of await walkFiles(rulesDir)) {
      const ext = path.extname(file).toLowerCase();
      if (ext === ".md" || ext === ".mdc" || ext === ".markdown") {
        await validateFrontmatterFile(file, "rule", ["description"], pluginName);
      }
    }
  }

  const skillsDir = path.join(pluginDir, "skills");
  if (await pathExists(skillsDir)) {
    for (const file of await walkFiles(skillsDir)) {
      if (path.basename(file) === "SKILL.md") {
        await validateFrontmatterFile(file, "skill", ["name", "description"], pluginName);
      }
    }
  }

  const agentsDir = path.join(pluginDir, "agents");
  if (await pathExists(agentsDir)) {
    for (const file of await walkFiles(agentsDir)) {
      const ext = path.extname(file).toLowerCase();
      if (ext === ".md" || ext === ".mdc" || ext === ".markdown") {
        await validateFrontmatterFile(file, "agent", ["name", "description"], pluginName);
      }
    }
  }

  const commandsDir = path.join(pluginDir, "commands");
  if (await pathExists(commandsDir)) {
    for (const file of await walkFiles(commandsDir)) {
      const ext = path.extname(file).toLowerCase();
      if (ext === ".md" || ext === ".mdc" || ext === ".markdown" || ext === ".txt") {
        await validateFrontmatterFile(file, "command", ["name", "description"], pluginName);
      }
    }
  }
}

async function validateMcpConfig(pluginDir, pluginName) {
  const mcpPath = path.join(pluginDir, "mcp.json");
  const mcpConfig = await readJsonFile(mcpPath, `${pluginName} MCP config`);
  if (!mcpConfig) {
    return;
  }

  if (!mcpConfig.mcpServers || typeof mcpConfig.mcpServers !== "object" || Array.isArray(mcpConfig.mcpServers)) {
    addError(`${pluginName}: mcp.json must define an "mcpServers" object.`);
    return;
  }

  const entries = Object.entries(mcpConfig.mcpServers);
  if (entries.length === 0) {
    addError(`${pluginName}: mcp.json "mcpServers" must contain at least one server.`);
    return;
  }

  for (const [serverName, config] of entries) {
    if (!config || typeof config !== "object") {
      addError(`${pluginName}: mcpServers.${serverName} must be an object.`);
      continue;
    }

    const hasUrl = typeof config.url === "string" && config.url.length > 0;
    const hasCommand = typeof config.command === "string" && config.command.length > 0;
    if (!hasUrl && !hasCommand) {
      addError(`${pluginName}: mcpServers.${serverName} must specify either "url" or "command".`);
    }

    if (hasUrl) {
      try {
        const parsed = new URL(config.url);
        if (parsed.protocol !== "https:") {
          addError(`${pluginName}: mcpServers.${serverName}.url must use https:// (got "${config.url}").`);
        }
      } catch {
        addError(`${pluginName}: mcpServers.${serverName}.url is not a valid URL: "${config.url}".`);
      }
    }
  }
}

async function main() {
  const marketplacePath = path.join(repoRoot, ".cursor-plugin", "marketplace.json");
  if (await pathExists(marketplacePath)) {
    addWarning("Found .cursor-plugin/marketplace.json; single-plugin repositories should omit it.");
  }

  const manifestPath = path.join(repoRoot, ".cursor-plugin", "plugin.json");
  const manifest = await readJsonFile(manifestPath, "Plugin manifest");
  if (!manifest) {
    summarizeAndExit();
    return;
  }

  const pluginName = typeof manifest.name === "string" ? manifest.name : "<unnamed>";

  if (typeof manifest.name !== "string" || !pluginNamePattern.test(manifest.name)) {
    addError(
      'plugin.json "name" must be lowercase kebab-case (alphanumerics, hyphens, periods) starting and ending with an alphanumeric character.'
    );
  }

  if (typeof manifest.description !== "string" || manifest.description.trim().length === 0) {
    addError(`${pluginName}: plugin.json "description" is required for Marketplace submission.`);
  }

  if (typeof manifest.version !== "string" || !semverPattern.test(manifest.version)) {
    addError(`${pluginName}: plugin.json "version" must be a valid semantic version (e.g., "1.0.0").`);
  }

  if (!manifest.author || typeof manifest.author.name !== "string" || manifest.author.name.trim().length === 0) {
    addError(`${pluginName}: plugin.json "author.name" is required.`);
  }

  if (typeof manifest.license !== "string" || !permissiveLicenses.has(manifest.license)) {
    addWarning(
      `${pluginName}: plugin.json "license" is "${manifest.license ?? ""}"; Cursor Marketplace requires a permissive license (MIT, Apache-2.0, BSD).`
    );
  }

  for (const urlField of ["homepage", "repository"]) {
    if (manifest[urlField] !== undefined) {
      try {
        const parsed = new URL(manifest[urlField]);
        if (parsed.protocol !== "https:") {
          addError(`${pluginName}: plugin.json "${urlField}" must use https://.`);
        }
      } catch {
        addError(`${pluginName}: plugin.json "${urlField}" is not a valid URL.`);
      }
    }
  }

  const manifestFields = ["logo", "rules", "skills", "agents", "commands", "hooks", "mcpServers"];
  for (const field of manifestFields) {
    for (const value of extractPathValues(manifest[field])) {
      await validateReferencedPath(repoRoot, field, value, pluginName);
    }
  }

  if (typeof manifest.logo === "string" && manifest.logo.endsWith(".svg")) {
    const svgPath = path.resolve(repoRoot, manifest.logo);
    if (await pathExists(svgPath)) {
      const svgContent = await fs.readFile(svgPath, "utf8");
      if (!svgContent.includes("<svg") || !svgContent.includes("</svg>")) {
        addError(`${pluginName}: logo "${manifest.logo}" does not appear to be a valid SVG document.`);
      }
    }
  }

  await validateComponentFrontmatter(repoRoot, pluginName);
  await validateMcpConfig(repoRoot, pluginName);

  for (const requiredFile of ["README.md", "LICENSE"]) {
    if (!(await pathExists(path.join(repoRoot, requiredFile)))) {
      addError(`${pluginName}: missing required repository file "${requiredFile}".`);
    }
  }

  summarizeAndExit();
}

function summarizeAndExit() {
  if (warnings.length > 0) {
    console.log("Warnings:");
    for (const warning of warnings) {
      console.log(`- ${warning}`);
    }
    console.log("");
  }

  if (errors.length > 0) {
    console.error("Validation failed:");
    for (const error of errors) {
      console.error(`- ${error}`);
    }
    process.exit(1);
  }

  console.log("Validation passed.");
}

await main();
