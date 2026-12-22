import { spawnSync } from "bun";

import { existsSync } from "node:fs";
import process from "node:process";

const SLICE_FILE = /^apps\/(?:api\/src\/modules|web\/src\/features)\//u;
const API_FILE =
  /^(?<slice>apps\/api\/src\/modules\/[^/]+)\/(?<layer>domain|application|infrastructure|http)\/(?<name>[^/]+)\/(?<entry>[^/]+\.ts)$/u;
const API_ROOT_FILE = /^apps\/api\/src\/modules\/(?<slice>[^/]+)\/\k<slice>\.module\.ts$/u;
const WEB_FILE =
  /^(?<slice>apps\/web\/src\/features\/[^/]+)\/(?<layer>components|containers)\/(?<name>[^/]+)\/(?<entry>[^/]+)\/[^/]+\.tsx?$/u;
const SUBJECT_FOLDER =
  /^(?<path>apps\/(?:api\/src\/(?:modules|shared)|web\/src\/(?:api|features|shared))\/(?<name>[^/]+))\//u;
const ROUTE_FILE = /^apps\/web\/src\/routes\/(?<rest>.+)$/u;
const ROUTE_NAME = /^(?!.*(?:^|\/)-)[\w$./]+\.tsx$/u;
const VAGUE_WORD =
  /^(?:all|base|common|constants|core|general|helpers?|lib|misc|other|shared|stuff|types|utilit(?:y|ies)|utils?)$/u;
const OWNER_LAYERS: Record<string, string> = {
  application: "domain",
  infrastructure: "domain",
  http: "domain",
  containers: "components",
};
const ENTRIES_MAX = 8;

interface IGroup {
  slice: string;
  layer: string;
  name: string;
  entries: Set<string>;
}

function listFiles(): string[] {
  const result = spawnSync(["git", "ls-files", "--cached", "--others", "--exclude-standard"]);
  return result.stdout
    .toString()
    .split("\n")
    .filter((path) => existsSync(path));
}

function collectGroups(paths: string[]): Map<string, IGroup> {
  const groups = new Map<string, IGroup>();
  for (const path of paths) {
    const { slice, layer, name, entry } =
      (API_FILE.exec(path) ?? WEB_FILE.exec(path))?.groups ?? {};
    if (slice && layer && name && entry) {
      const key = `${slice}/${layer}/${name}`;
      const group = groups.get(key) ?? { slice, layer, name, entries: new Set<string>() };
      group.entries.add(entry);
      groups.set(key, group);
    }
  }
  return groups;
}

function findMisplacedFiles(paths: string[]): string[] {
  const outsideGroup = paths.filter(
    (path) =>
      SLICE_FILE.test(path) &&
      !(API_FILE.test(path) || API_ROOT_FILE.test(path) || WEB_FILE.test(path)),
  );
  const outsideRoutes = paths.filter((path) => {
    const { rest } = ROUTE_FILE.exec(path)?.groups ?? {};
    return rest !== undefined && !ROUTE_NAME.test(rest);
  });
  return [
    ...outsideGroup.map(
      (path) =>
        `${path} is outside a group. Use <layer>/<group>/<file> in the API and <layer>/<group>/<Component>/<file> on the web.`,
    ),
    ...outsideRoutes.map((path) => `${path} is not a route. Move it to a feature.`),
  ];
}

function findVagueNames(paths: string[], groups: Map<string, IGroup>): string[] {
  const folders = new Map([...groups].map(([path, { name }]) => [path, name]));
  for (const filePath of paths) {
    const { path, name } = SUBJECT_FOLDER.exec(filePath)?.groups ?? {};
    if (path && name) {
      folders.set(path, name);
    }
  }
  return [...folders]
    .filter(([, name]) => name.split("-").some((word) => VAGUE_WORD.test(word)))
    .map(([path]) => `${path} has a vague name. Name the folder after its subject.`);
}

function findGroupProblems(groups: Map<string, IGroup>): string[] {
  const problems: string[] = [];
  for (const [path, { slice, layer, name, entries }] of groups) {
    const ownerPath = `${slice}/${OWNER_LAYERS[layer] ?? layer}/${name}`;
    if (!groups.has(ownerPath)) {
      problems.push(
        `${path} needs ${ownerPath}. Use the same group name in every layer of a slice.`,
      );
    }
    if (entries.size > ENTRIES_MAX) {
      problems.push(`${path} has ${entries.size} entries, max ${ENTRIES_MAX}. Split it.`);
    }
  }
  return problems;
}

const files = listFiles();
const sliceGroups = collectGroups(files);
const allProblems = [
  ...findMisplacedFiles(files),
  ...findVagueNames(files, sliceGroups),
  ...findGroupProblems(sliceGroups),
];

for (const problem of allProblems) {
  console.error(problem);
}
console.info(`Checked ${sliceGroups.size} slice groups`);
if (allProblems.length > 0) {
  process.exitCode = 1;
}
