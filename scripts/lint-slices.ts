import { spawnSync } from "bun";

import { existsSync } from "node:fs";
import process from "node:process";

const GROUP_ENTRY =
  /^(?<group>(?<slice>apps\/(?<app>api|web)\/src\/(?:modules|features)\/[^/]+)\/[^/]+\/(?<name>[^/]+))\/(?<entry>[^/]+)/u;
const VAGUE_NAME = /^(?:common|core|general|helpers?|misc|other|shared|utils?)$/u;
const OWNER_LAYERS: Record<string, string> = { api: "domain", web: "components" };
const ENTRIES_MAX = 8;

interface IGroup {
  name: string;
  path: string;
  ownerPath: string;
  entries: Set<string>;
}

function listFiles(): string[] {
  const result = spawnSync(["git", "ls-files", "--cached", "--others", "--exclude-standard"]);
  return result.stdout
    .toString()
    .split("\n")
    .filter((path) => existsSync(path));
}

function collectGroups(paths: string[]): IGroup[] {
  const groups = new Map<string, IGroup>();
  for (const filePath of paths) {
    const { group: path, slice, app, name, entry } = GROUP_ENTRY.exec(filePath)?.groups ?? {};
    if (path && slice && app && name && entry) {
      const ownerPath = `${slice}/${OWNER_LAYERS[app]}/${name}`;
      const group = groups.get(path) ?? { name, path, ownerPath, entries: new Set<string>() };
      group.entries.add(entry);
      groups.set(path, group);
    }
  }
  return [...groups.values()];
}

function describeProblems({ name, path, ownerPath, entries }: IGroup): string[] {
  const problems: string[] = [];
  if (!existsSync(ownerPath)) {
    problems.push(`${path} needs ${ownerPath}. Use the same group name in every layer of a slice.`);
  }
  if (VAGUE_NAME.test(name)) {
    problems.push(`${path} has a vague name. Name the group after its subject.`);
  }
  if (entries.size > ENTRIES_MAX) {
    problems.push(`${path} has ${entries.size} entries, max ${ENTRIES_MAX}. Split it.`);
  }
  return problems;
}

const groups = collectGroups(listFiles());
const problems = groups.flatMap(describeProblems);

for (const problem of problems) {
  console.error(problem);
}
console.info(`Checked ${groups.length} slice groups`);
if (problems.length > 0) {
  process.exitCode = 1;
}
