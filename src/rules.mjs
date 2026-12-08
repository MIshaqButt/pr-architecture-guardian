/**
 * Rule catalog covering Clean Architecture boundaries, Security leaks,
 * and Flutter/Dart + TypeScript performance/reliability traps.
 */
export const RULES = [
  // --- Clean Architecture ---
  {
    id: 'ARCH-001',
    category: 'Clean Architecture',
    severity: 'error',
    filePattern: /(?:^|\/)domain\/.*\.(dart|ts|tsx|js|mjs)$/,
    linePattern: /import\s+.*(?:data\/|presentation\/|infrastructure\/|package:flutter\/|package:dio\/|@prisma\/client|express)/,
    message: 'Domain layer must not depend on Data, Presentation, or framework/UI packages.',
    fix: 'Invert the dependency using an abstract Repository Port/Interface inside domain/.',
  },
  {
    id: 'ARCH-002',
    category: 'Clean Architecture',
    severity: 'warning',
    filePattern: /(?:^|\/)(?:presentation|widgets|screens|components)\/.*\.dart$/,
    linePattern: /import\s+.*(?:package:dio\/|package:http\/|sqflite|hive)/,
    message: 'Presentation widget directly imports a network or database client.',
    fix: 'Route data access through a BLoC/Cubit and UseCase instead of calling clients from UI widgets.',
  },

  // --- Security Leaks ---
  {
    id: 'SEC-001',
    category: 'Security',
    severity: 'error',
    filePattern: /\.(dart|ts|tsx|js|mjs|py|env|json|yaml|yml)$/,
    linePattern: /(?:sk-[A-Za-z0-9\-_]{20,}|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{30,}|AIza[0-9A-Za-z\-_]{35})/,
    message: 'Hardcoded API key or cloud credential detected in diff.',
    fix: 'Move secrets to environment variables / GitHub Secrets and rotate the exposed key immediately.',
  },
  {
    id: 'SEC-002',
    category: 'Security',
    severity: 'error',
    filePattern: /\.(ts|tsx|js|mjs)$/,
    linePattern: /\b(?:eval\s*\(|dangerouslySetInnerHTML|new\s+Function\s*\()/, // guardian-ignore
    message: 'Unsafe dynamic code execution or raw HTML injection sink detected.',
    fix: 'Avoid eval()/new Function() and sanitize HTML with a trusted sanitizer if rendering rich text.', // guardian-ignore
  },
  {
    id: 'SEC-003',
    category: 'Security',
    severity: 'error',
    filePattern: /\.(ts|tsx|js|mjs|py|dart)$/,
    linePattern: /(?:SELECT|INSERT|UPDATE|DELETE)\s+.*\$\{.*\}|(?:SELECT|INSERT|UPDATE|DELETE)\s+.*['"]\s*\+\s*\w+/i,
    message: 'Potential SQL injection via string interpolation/concatenation.',
    fix: 'Use parameterized queries or ORM bindings (Prisma / SQLAlchemy / Drift).',
  },

  // --- Flutter / Dart Performance & Reliability ---
  {
    id: 'FLT-001',
    category: 'Flutter Performance',
    severity: 'warning',
    filePattern: /\.dart$/,
    linePattern: /\bprint\s*\(/,
    message: 'Raw print() call left in Dart code (leaks logs in release builds).',
    fix: 'Replace with debugPrint() or a structured logger guarded by kDebugMode.',
  },
  {
    id: 'FLT-002',
    category: 'Flutter Performance',
    severity: 'error',
    filePattern: /\.dart$/,
    linePattern: /Widget\s+build\s*\([^)]*\)\s*\{[^}]*setState\s*\(/,
    message: 'Calling setState() directly inside build() triggers infinite rebuild loops.',
    fix: 'Move state mutations to event handlers, BLoC/Cubit, or initState().',
  },

  // --- TypeScript / Node.js Quality ---
  {
    id: 'TS-001',
    category: 'TypeScript Safety',
    severity: 'warning',
    filePattern: /\.(ts|tsx)$/,
    linePattern: /:\s*any\b|as\s+any\b/,
    message: 'Explicit `any` bypasses TypeScript type safety.',
    fix: 'Use `unknown` with a type guard or define an explicit interface/Zod schema.',
  },
  {
    id: 'TS-002',
    category: 'Code Hygiene',
    severity: 'warning',
    filePattern: /\.(ts|tsx|js|mjs)$/,
    linePattern: /\bconsole\.log\s*\(/,
    message: 'Debug console.log() left in source file.', // guardian-ignore
    fix: 'Remove debug logs or replace with a structured application logger.',
  },
];

/**
 * Evaluates a single added line against all matching rules.
 */
export function evaluateLine(filePath, lineNumber, content) {
  if (content.includes('guardian-ignore')) return [];
  const findings = [];
  for (const rule of RULES) {
    if (!rule.filePattern.test(filePath)) continue;
    if (rule.linePattern.test(content)) {
      findings.push({
        ruleId: rule.id,
        category: rule.category,
        severity: rule.severity,
        file: filePath,
        line: lineNumber,
        snippet: content.trim().slice(0, 140),
        message: rule.message,
        fix: rule.fix,
      });
    }
  }
  return findings;
}
