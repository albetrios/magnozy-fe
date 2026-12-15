/** Pure: a line without its trailing full stops and spaces. */
function withoutFullStop(line: string): string {
  let end = line.trimEnd();
  while (end.endsWith('.')) end = end.slice(0, -1).trimEnd();
  return end.trimStart();
}

/**
 * Pure: the "can't go live yet" reason — magnozy-be's problems in one sentence. A missing
 * keyword reads as the prototype says it ("Add at least one keyword"), and each message
 * drops its own full stop so the body's "{{reason}}." never doubles it.
 */
export function notReadyReason(
  problems: readonly { field: string; message: string }[],
  noKeywords: string,
): string {
  const lines = problems.map((problem) =>
    /keyword/i.test(problem.field) || /trigger word/i.test(problem.message)
      ? noKeywords
      : problem.message,
  );
  return [...new Set(lines.map(withoutFullStop))].filter(Boolean).join('. ');
}
