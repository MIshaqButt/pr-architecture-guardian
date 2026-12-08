import test from 'node:test';
import assert from 'node:assert/strict';
import { parseUnifiedDiff } from '../src/diff.mjs';
import { formatMarkdownReport, reviewEntries } from '../src/reviewer.mjs';

test('catches Clean Architecture domain import violation and secret leak in unified diff', () => {
  const sampleDiff = `
diff --git a/lib/features/auth/domain/user_repo.dart b/lib/features/auth/domain/user_repo.dart
--- a/lib/features/auth/domain/user_repo.dart
+++ b/lib/features/auth/domain/user_repo.dart
@@ -1,2 +1,5 @@
+import 'package:dio/dio.dart';
+const apiKey = 'sk-proj-1234567890abcdef1234567890';
 class UserRepo {}
`;

  const entries = parseUnifiedDiff(sampleDiff);
  const report = reviewEntries(entries);

  assert.equal(report.status, 'FAIL');
  assert.equal(report.errors, 2);
  assert.ok(report.findings.some((f) => f.ruleId === 'ARCH-001'));
  assert.ok(report.findings.some((f) => f.ruleId === 'SEC-001'));

  const md = formatMarkdownReport(report);
  assert.ok(md.includes('PR Architecture Guardian Report'));
  assert.ok(md.includes('ARCH-001'));
  assert.ok(md.includes('SEC-001'));
});

test('passes clean Flutter & TypeScript diff with score 100', () => {
  const cleanDiff = `
diff --git a/lib/features/auth/domain/user.dart b/lib/features/auth/domain/user.dart
--- a/lib/features/auth/domain/user.dart
+++ b/lib/features/auth/domain/user.dart
@@ -1,1 +1,4 @@
+class UserEntity {
+  final String id;
+  const UserEntity(this.id);
+}
`;

  const entries = parseUnifiedDiff(cleanDiff);
  const report = reviewEntries(entries);
  assert.equal(report.status, 'PASS');
  assert.equal(report.score, 100);
  assert.equal(report.totalFindings, 0);
});

test('flags TypeScript any and SQL string interpolation', () => {
  const tsDiff = `
diff --git a/src/users/service.ts b/src/users/service.ts
--- a/src/users/service.ts
+++ b/src/users/service.ts
@@ -10,0 +11,2 @@
+export function findUser(id: any) {
+  return db.query(\`SELECT * FROM users WHERE id = \${id}\`);
+}
`;

  const report = reviewEntries(parseUnifiedDiff(tsDiff));
  assert.equal(report.status, 'FAIL');
  assert.ok(report.findings.some((f) => f.ruleId === 'TS-001'));
  assert.ok(report.findings.some((f) => f.ruleId === 'SEC-003'));
});
