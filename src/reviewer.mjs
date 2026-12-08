import { evaluateLine } from './rules.mjs';

export function reviewEntries(entries) {
  const findings = [];
  for (const entry of entries) {
    findings.push(...evaluateLine(entry.file, entry.line, entry.content));
  }

  const errors = findings.filter((f) => f.severity === 'error').length;
  const warnings = findings.filter((f) => f.severity === 'warning').length;
  const score = Math.max(0, 100 - errors * 20 - warnings * 5);

  return {
    score,
    errors,
    warnings,
    totalFindings: findings.length,
    status: errors > 0 ? 'FAIL' : warnings > 0 ? 'WARN' : 'PASS',
    findings,
  };
}

export function formatMarkdownReport(report) {
  const badge =
    report.status === 'PASS'
      ? '✅ **PASS**'
      : report.status === 'WARN'
        ? '⚠️ **WARN**'
        : '❌ **FAIL**';

  const lines = [
    '## 🛡️ PR Architecture Guardian Report',
    '',
    `**Status:** ${badge} · **Architecture Score:** \`${report.score}/100\` · **Errors:** \`${report.errors}\` · **Warnings:** \`${report.warnings}\``,
    '',
  ];

  if (report.findings.length === 0) {
    lines.push('No Clean Architecture violations, security leaks, or performance traps detected in this diff.');
    return lines.join('\n');
  }

  lines.push('| Severity | Rule | Location | Finding | Suggested Fix |');
  lines.push('| :--- | :--- | :--- | :--- | :--- |');
  for (const f of report.findings) {
    const icon = f.severity === 'error' ? '🔴 error' : '🟡 warning';
    lines.push(`| ${icon} | \`${f.ruleId}\` | \`${f.file}:${f.line}\` | ${f.message} | ${f.fix} |`);
  }

  return lines.join('\n');
}
