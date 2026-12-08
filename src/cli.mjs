#!/usr/bin/env node
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parseUnifiedDiff } from './diff.mjs';
import { formatMarkdownReport, reviewEntries } from './reviewer.mjs';

function walkDirectory(dir, rootDir = dir, entries = []) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === '.git' || name === 'dist' || name === '.venv') {
      continue;
    }
    const full = join(dir, name);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      walkDirectory(full, rootDir, entries);
    } else if (/\.(dart|ts|tsx|js|mjs|py)$/.test(name)) {
      const rel = relative(rootDir, full);
      const lines = readFileSync(full, 'utf8').split(/\r?\n/);
      lines.forEach((content, idx) => {
        entries.push({ file: rel, line: idx + 1, content });
      });
    }
  }
  return entries;
}

async function postGithubComment(markdown) {
  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPOSITORY;
  const eventPath = process.env.GITHUB_EVENT_PATH;
  if (!token || !repo || !eventPath) return;

  const event = JSON.parse(readFileSync(eventPath, 'utf8'));
  const prNumber = event.pull_request?.number;
  if (!prNumber) return;

  await fetch(`https://api.github.com/repos/${repo}/issues/${prNumber}/comments`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ body: markdown }),
  });
}

function parseArgs(argv) {
  const args = { diff: null, path: null, failOn: 'error', json: false, postComment: false };
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === '--diff') args.diff = argv[++i];
    else if (token === '--path') args.path = argv[++i];
    else if (token === '--fail-on') args.failOn = argv[++i] || 'error';
    else if (token === '--json') args.json = true;
    else if (token === '--post-comment') args.postComment = true;
  }
  return args;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  let entries = [];

  if (args.diff) {
    const diffText = readFileSync(args.diff, 'utf8');
    entries = parseUnifiedDiff(diffText);
  } else if (args.path) {
    entries = walkDirectory(args.path);
  } else {
    process.stderr.write('Usage: pr-architecture-guardian --diff <file.diff> | --path <dir> [--fail-on error|warning|none] [--json] [--post-comment]\n');
    process.exit(1);
  }

  const report = reviewEntries(entries);
  const markdown = formatMarkdownReport(report);

  if (args.postComment) {
    await postGithubComment(markdown);
  }

  if (args.json) {
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  } else {
    process.stdout.write(`${markdown}\n`);
  }

  if (args.failOn === 'error' && report.errors > 0) {
    process.exit(1);
  }
  if (args.failOn === 'warning' && (report.errors > 0 || report.warnings > 0)) {
    process.exit(1);
  }
}

main();
