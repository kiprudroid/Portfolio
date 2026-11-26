// guardrails-ignore-file max-file-lines: single-file Bun CLI; scripts/ has no path alias.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

interface Violation {
  rule: string;
  file: string;
  line: number;
  message: string;
}

const ROOT = path.resolve(import.meta.dir, "..");
const SKIP_DIRS = new Set([
  ".git",
  ".next",
  ".agents",
  "build",
  "coverage",
  "dist",
  "node_modules",
]);
const CODE_EXTENSIONS = new Set([".ts", ".tsx"]);
const ROUTE_FILE =
  /^(page|layout|template|error|global-error|not-found|loading|route|robots|sitemap|opengraph-image|twitter-image|icon|apple-icon|manifest)\.(ts|tsx)$/;
const CONFIG_FILE = /\.config\.(ts|cjs|js|mjs)$/;
const ENV_MODULE = /(^|\/)env\/index\.ts$/;
const SEVERITY: Record<string, "error" | "warn"> = {
  "max-file-lines": "warn",
  "no-inline-style": "warn",
  "file-naming": "error",
  "no-default-export": "error",
  "no-function-declaration": "error",
  "no-process-env": "error",
  "no-raw-fetch": "error",
  "no-relative-import": "error",
  "no-type-casts": "error",
};
const IGNORE = /guardrails-ignore(?:-file|-next-line)?\s+([a-z-]+)\s*:\s*\S/;
const FILE_IGNORE = /guardrails-ignore-file\s+([a-z-]+)\s*:\s*\S/g;

const files: string[] = [];
const walk = (dir: string): void => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) walk(path.join(dir, entry.name));
      continue;
    }
    const full = path.join(dir, entry.name);
    if (CODE_EXTENSIONS.has(path.extname(entry.name))) files.push(full);
  }
};
walk(ROOT);

const violations: Violation[] = [];
const exemptions: Violation[] = [];
const report = (
  rule: string,
  file: string,
  line: number,
  message: string,
): void => {
  violations.push({ rule, file: path.relative(ROOT, file), line, message });
};

const checkNaming = (file: string): void => {
  const name = path.basename(file);
  const isKebab = /^[a-z0-9]+(-[a-z0-9]+)*(\.test|\.spec)?\.(ts|tsx)$/.test(
    name,
  );
  const isComponent = /^[A-Z][A-Za-z0-9]*\.tsx$/.test(name);
  const isRoute = ROUTE_FILE.test(name) || CONFIG_FILE.test(name);
  const isDeclaration = name.endsWith(".d.ts") || name.endsWith(".d.cts");
  if (name === "index.ts" || name === "index.tsx") return;
  if (isKebab || isComponent || isRoute || isDeclaration) return;
  report("file-naming", file, 1, `${name} must be kebab-case`);
};

for (const file of files) {
  const relative = path.relative(ROOT, file);
  const lines = readFileSync(file, "utf8").split("\n");
  const name = path.basename(file);
  checkNaming(file);

  const fileIgnores = new Set(
    [...lines.slice(0, 5).join("\n").matchAll(FILE_IGNORE)].map(
      (match) => match[1],
    ),
  );
  const reportIfAllowed = (
    rule: string,
    line: number,
    message: string,
    previousLine?: string,
  ): void => {
    const lineIgnore = previousLine?.match(IGNORE)?.[1];
    if (fileIgnores.has(rule) || lineIgnore === rule) {
      exemptions.push({ rule, file: relative, line, message });
      return;
    }
    report(rule, file, line, message);
  };

  if (lines.length > 150) {
    reportIfAllowed("max-file-lines", lines.length, `${lines.length} lines`);
  }

  lines.forEach((line, index) => {
    const lineNumber = index + 1;
    const previousLine = lines[index - 1];

    if (/\bfrom\s+["']\.\.?\//.test(line)) {
      report("no-relative-import", file, lineNumber, line.trim());
    }
    if (/^\s*(export\s+)?(async\s+)?function\s/.test(line)) {
      report("no-function-declaration", file, lineNumber, line.trim());
    }
    if (
      /^export default\s/.test(line) &&
      !ROUTE_FILE.test(name) &&
      !CONFIG_FILE.test(name)
    ) {
      report("no-default-export", file, lineNumber, line.trim());
    }
    if (/\bas any\b|\bas unknown as\b/.test(line)) {
      report("no-type-casts", file, lineNumber, line.trim());
    }
    if (
      /\bprocess\.env\b/.test(line) &&
      !ENV_MODULE.test(relative) &&
      !CONFIG_FILE.test(name)
    ) {
      report("no-process-env", file, lineNumber, line.trim());
    }
    if (relative.startsWith("apps/web/")) {
      if (/\bstyle=\{\{/.test(line)) {
        reportIfAllowed(
          "no-inline-style",
          lineNumber,
          line.trim(),
          previousLine,
        );
      }
      if (/\bfetch\(/.test(line) && !ROUTE_FILE.test(name)) {
        report("no-raw-fetch", file, lineNumber, line.trim());
      }
    }
  });
}

const strict = process.argv.includes("--strict");
const failures = violations.filter(
  (violation) => strict || SEVERITY[violation.rule] === "error",
);

const byRule = new Map<string, Violation[]>();
for (const violation of violations) {
  const items = byRule.get(violation.rule) ?? [];
  items.push(violation);
  byRule.set(violation.rule, items);
}

for (const [rule, items] of [...byRule].sort()) {
  const level = SEVERITY[rule] ?? "error";
  console.log(`\n${level === "error" ? "✖" : "⚠"} ${rule} (${items.length})`);
  for (const item of items.slice(0, 10)) {
    console.log(`  ${item.file}:${item.line}  ${item.message}`);
  }
  if (items.length > 10) console.log(`  …and ${items.length - 10} more`);
}

if (exemptions.length > 0) {
  console.log(`\n↷ documented exemptions (${exemptions.length})`);
  for (const item of exemptions) {
    console.log(`  ${item.file}:${item.line}  ${item.rule}`);
  }
}

const summary =
  failures.length === 0
    ? "Guardrails satisfied."
    : `${failures.length} guardrail violation(s).`;
console.log(
  `\n${summary}${strict ? "" : " Run with --strict to include warnings."}`,
);
process.exit(failures.length === 0 ? 0 : 1);
