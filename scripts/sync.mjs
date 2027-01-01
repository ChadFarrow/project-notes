#!/usr/bin/env node
// Regenerates the dashboard (LATEST.md + audits/), INDEX.md, references/starred.md and
// the AUTO block of every note in projects/. Same command in the workflow and locally:
//
//   node scripts/sync.mjs              write the changed files
//   node scripts/sync.mjs --dry-run    only list what would change
//   ... --site <dir>                   also build the web dashboard into <dir>
//                                      (site/ + data.json + lib/notes.js); --dry-run
//                                      does not stop this, it only guards the repo

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { gitIgnored } from './lib/gitignored.mjs';
import { fetchRepos, fetchStars, fetchUpstream, fetchWatched, pickToken, probeToken } from './lib/github.mjs';
import { normalizeRepos, normalizeUpstream, normalizeWatched } from './lib/model.mjs';
import { parseHeader, TODO_FILE } from './lib/notes.mjs';
import { buildOutputs } from './lib/render.mjs';
import { buildSiteFiles, siteDirProblem } from './lib/site.mjs';

const OWNER = 'ChadFarrow';
const root = path.resolve(import.meta.dirname, '..');
const dryRun = process.argv.includes('--dry-run');

const siteFlag = process.argv.indexOf('--site');
const siteArg = siteFlag >= 0 ? process.argv[siteFlag + 1] : undefined;
const siteDir = siteFlag >= 0 && siteArg && !siteArg.startsWith('--') ? path.resolve(siteArg) : null;
if (siteFlag >= 0) {
  const problem = siteDir ? siteDirProblem(root, siteDir) : '--site needs a folder';
  if (problem) {
    console.error(problem);
    process.exit(2);
  }
}

const { token, degradedReason, warning } = pickToken(process.env, probeToken);
if (warning) console.log(`::warning::${warning}`);

const listMd = (dir) => (existsSync(dir)
  ? readdirSync(dir, { withFileTypes: true }).filter((d) => d.isFile() && d.name.endsWith('.md')).map((d) => d.name)
  : []);
const projectsDir = path.join(root, 'projects');
const notes = listMd(projectsDir).map((file) => ({ file, text: readFileSync(path.join(projectsDir, file), 'utf8') }));
// A git-ignored to-do note belongs to a private repo: it is on this Mac only, never on
// GitHub, so a local build leaves it out too and matches the public page.
const todoPaths = [
  ...(existsSync(path.join(root, TODO_FILE)) ? [TODO_FILE] : []),
  ...listMd(path.join(root, 'notes/todo')).map((name) => `notes/todo/${name}`),
];
const privateTodo = gitIgnored(root, todoPaths);
const todoFiles = todoPaths.filter((rel) => !privateTodo.has(rel))
  .map((rel) => ({ path: rel, text: readFileSync(path.join(root, rel), 'utf8') }));
// The roadmaps that git does not ignore. Only their names are read: a private repo's must be ignored.
const roadmapPaths = listMd(path.join(root, 'roadmaps')).map((name) => `roadmaps/${name}`);
const ignoredRoadmaps = gitIgnored(root, roadmapPaths);
const roadmapFiles = roadmapPaths.filter((rel) => !ignoredRoadmaps.has(rel)).sort();

// Fetch everything before writing anything: a failed fetch must leave the repo untouched.
const repos = normalizeRepos(await fetchRepos(token, OWNER));
const stars = await fetchStars(token, OWNER);
const upstream = normalizeUpstream(await fetchUpstream(token, OWNER), OWNER);
const watchNames = [...new Map(notes.flatMap((n) => parseHeader(n.text).watch).map((w) => [w.toLowerCase(), w])).values()];
const watched = watchNames.length ? normalizeWatched(await fetchWatched(token, watchNames, OWNER), watchNames) : new Map();
// A repo whose To do note the .gitignore lists is private to the dashboard as well: counts
// only, even if GitHub says public (the list is out of date, or the run is between the two).
const listedPrivate = new Set([...gitIgnored(root, repos.map((r) => `notes/todo/${r.name}.md`))]
  .map((rel) => rel.slice('notes/todo/'.length, -'.md'.length)));

const { files, problems, siteData } = buildOutputs({
  owner: OWNER,
  now: new Date(),
  repos,
  stars,
  notes,
  auditFiles: listMd(path.join(root, 'audits')),
  degradedReason,
  watched,
  todoFiles,
  listedPrivate,
  roadmapFiles,
  upstream,
});

let changed = 0;
for (const [rel, content] of files) {
  const abs = path.join(root, rel);
  const old = existsSync(abs) ? readFileSync(abs, 'utf8') : null;
  if (old === content) continue;
  changed++;
  console.log(`${dryRun ? 'would write' : 'wrote'} ${rel}${old === null ? ' (new)' : ''}`);
  if (!dryRun) {
    mkdirSync(path.dirname(abs), { recursive: true });
    writeFileSync(abs, content);
  }
}
// The site is built after the repo files, from the same fetch. Existing files in the
// folder are overwritten, never deleted.
if (siteDir) {
  const siteSrc = path.join(root, 'site');
  const sources = new Map(readdirSync(siteSrc, { withFileTypes: true })
    .filter((d) => d.isFile() && !d.name.startsWith('.'))
    .map((d) => [d.name, readFileSync(path.join(siteSrc, d.name), 'utf8')]));
  const notesSource = readFileSync(path.join(root, 'scripts/lib/notes.mjs'), 'utf8');
  for (const [rel, content] of buildSiteFiles({ sources, notesSource, siteData })) {
    mkdirSync(path.dirname(path.join(siteDir, rel)), { recursive: true });
    writeFileSync(path.join(siteDir, rel), content);
  }
  console.log(`built the site in ${siteDir}`);
}
for (const p of problems) console.log(`::warning::${p}`);
console.log(`${repos.length} repos · ${changed} files ${dryRun ? 'would change' : 'changed'} · ${problems.length} note problems`);
