# PR Architecture Guardian (`v1.0.0`)

[![CI](https://github.com/MIshaqButt/pr-architecture-guardian/actions/workflows/ci.yml/badge.svg)](https://github.com/MIshaqButt/pr-architecture-guardian/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-cyan.svg)](LICENSE)
[![Node 20+](https://img.shields.io/badge/Node-20+-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-8B5CF6)](package.json)

A **zero-dependency Pull Request Reviewer GitHub Action & CLI** that automatically audits **Flutter/Dart** and **TypeScript/Node.js** PR diffs for **Clean Architecture boundary violations**, **hardcoded secrets & injection leaks**, and **performance/reliability traps** — posting a clean Markdown review table and `0–100` Architecture Score directly onto every Pull Request.

---

## Architecture

```mermaid
flowchart LR
    PR["GitHub Pull Request<br/>(or Local Directory)"] --> Diff["Unified Diff Parser<br/>(src/diff.mjs)"]
    Diff --> Rules["Rule Engine<br/>(ARCH · SEC · FLT · TS)"]
    Rules --> Score["Architecture Score (0–100)<br/>+ Severity Gate"]
    Score --> Comment["GitHub PR Markdown Comment<br/>or CLI JSON/Stdout"]
```

---

## Drop-In GitHub Action Usage

Add `.github/workflows/pr-guardian.yml` to any Flutter or TypeScript repository:

```yaml
name: PR Architecture Guardian
on: [pull_request]

permissions:
  contents: read
  pull-requests: write

jobs:
  guard:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - uses: MIshaqButt/pr-architecture-guardian@v1.0.0
        with:
          fail-on: error
          post-comment: true
```

---

## Local CLI Usage (Zero `npm install` Required)

```bash
git clone https://github.com/MIshaqButt/pr-architecture-guardian.git
cd pr-architecture-guardian

# Run unit tests
npm test

# Audit any local directory
node src/cli.mjs --path ./src

# Audit a git diff file
git diff main...HEAD > pr.diff
node src/cli.mjs --diff pr.diff --fail-on error
```

---

## Built-In Rule Catalog

| Rule ID | Category | Severity | What It Catches |
| :--- | :--- | :--- | :--- |
| `ARCH-001` | Clean Architecture | `error` | `domain/` importing `data/`, `presentation/`, `package:flutter/`, `dio`, `@prisma/client`, or `express` |
| `ARCH-002` | Clean Architecture | `warning` | Flutter UI widgets directly importing `dio`, `http`, `sqflite`, or `hive` |
| `SEC-001` | Security | `error` | Hardcoded OpenAI (`sk-`), AWS (`AKIA`), GitHub (`ghp_`), or Google (`AIza`) API keys |
| `SEC-002` | Security | `error` | `eval()`, `new Function()`, or `dangerouslySetInnerHTML` sinks |
| `SEC-003` | Security | `error` | SQL injection via string interpolation / concatenation |
| `FLT-001` | Flutter Performance | `warning` | Raw `print()` calls left in Dart production code |
| `FLT-002` | Flutter Performance | `error` | `setState()` called directly inside `Widget build()` |
| `TS-001` | TypeScript Safety | `warning` | Explicit `: any` / `as any` bypassing type safety |
| `TS-002` | Code Hygiene | `warning` | Debug `console.log()` left in source files |

---

## Author

Built by **Muhammad Ishaq Butt** — Senior Mobile & Full-Stack Engineer (Flutter · Next.js · NestJS · Python · AI).

- Portfolio: https://mishaqbutt-portfolio.vercel.app
- GitHub: https://github.com/MIshaqButt
- LinkedIn: https://www.linkedin.com/in/mishaqbutt/
- Medium: https://medium.com/@ishaq.info1
