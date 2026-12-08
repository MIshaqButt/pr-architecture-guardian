/**
 * Parses a unified git diff and extracts added lines with their exact
 * destination file paths and line numbers.
 */
export function parseUnifiedDiff(diffText) {
  const entries = [];
  let currentFile = null;
  let currentLine = 0;

  for (const rawLine of diffText.split(/\r?\n/)) {
    if (rawLine.startsWith('+++ b/')) {
      currentFile = rawLine.slice(6).trim();
      continue;
    }
    if (rawLine.startsWith('@@ ')) {
      const match = /\+(\d+)/.exec(rawLine);
      if (match) {
        currentLine = Number(match[1]) - 1;
      }
      continue;
    }
    if (!currentFile) continue;

    if (rawLine.startsWith('+') && !rawLine.startsWith('+++')) {
      currentLine += 1;
      entries.push({
        file: currentFile,
        line: currentLine,
        content: rawLine.slice(1),
      });
    } else if (!rawLine.startsWith('-')) {
      currentLine += 1;
    }
  }

  return entries;
}
