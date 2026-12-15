export const UPSTREAM_AGENTS = ["comment-sicko", "poteto-agent"] as const;

const SPAWN_PATTERNS: readonly RegExp[] = [
  /\bspawns?\s+(?:the\s+|an?\s+)?`?([a-z0-9][a-z0-9-]*)`?\s+agent\b/g,
  /\bagents?\s+(?:such as\s+)?`([a-z0-9][a-z0-9-]*)`(?:\s+and\s+`([a-z0-9][a-z0-9-]*)`)?/g,
  /\b(?:subagent_type|agent):\s*"([a-z0-9][a-z0-9-]*)"/g,
  /\bagents\/([a-z0-9][a-z0-9-]*)\.md\b/g,
];

export function spawnedAgents(text: string): string[] {
  const names: string[] = [];
  for (const pattern of SPAWN_PATTERNS) {
    for (const match of text.matchAll(pattern)) names.push(...match.slice(1).filter((name): name is string => name !== undefined));
  }
  return names;
}

function withoutCursorColumn(text: string): string {
  return text
    .split(/\r?\n/)
    .map((line) => (line.startsWith("| ") ? line.slice(line.indexOf("|", 1)) : line))
    .join("\n");
}

export function bareAgentMentions(text: string): string[] {
  const found: string[] = [];
  const scanned = withoutCursorColumn(text);
  for (const name of UPSTREAM_AGENTS) {
    for (const match of scanned.matchAll(new RegExp(`(?<![a-z0-9-])${name}(?![a-z0-9-])`, "g"))) {
      const start = match.index;
      found.push(`${name} at ${JSON.stringify(scanned.slice(Math.max(0, start - 60), start + name.length + 20))}`);
    }
  }
  return found;
}

export function unregisteredSpawns(text: string, registered: ReadonlySet<string>): string[] {
  const problems = spawnedAgents(withoutCursorColumn(text))
    .filter((name) => !registered.has(name))
    .map((name) => `spawn instruction names \`${name}\`, which is not a registered agent`);
  return [...problems, ...bareAgentMentions(text).map((mention) => `bare upstream agent name: ${mention}`)];
}
