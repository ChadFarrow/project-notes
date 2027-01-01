// Pure data work: raw GraphQL pages → normalized repos → the model the renderers use.
// Nothing here reads the clock, the disk or the network; `now` is passed in.

import { parseHeader, prGroup, prHold, stackedOn } from './notes.mjs';

const DAY = 24 * 60 * 60 * 1000;
export const IDLE_DAYS = 7;
export const STALE_DAYS = 180;

// A marker must start its line (after list, quote or emphasis characters) and name
// the repo as ChadFarrow/<repo>, optionally as a full URL. A loose `For:` match
// catches ordinary prose, so the owner prefix is required.
const FOR_MARKER =
  /^[\s>*_`-]*For:[*_`\s]*(?:https:\/\/github\.com\/)?ChadFarrow\/([A-Za-z0-9._-]+)/gim;

export function parseForMarkers(body) {
  const names = [];
  for (const m of (body || '').matchAll(FOR_MARKER)) {
    const name = m[1].replace(/\.+$/, '');
    if (name && !names.includes(name)) names.push(name);
  }
  return names;
}

// Flattens the paginated response. Bodies are read for markers and then dropped:
// the repo is public and some of these repos are private. A private repo also
// keeps no description and no language, so INDEX.md, a note (its AUTO block, or
// the stub the sync makes) and data.json cannot show them (Chad, 2026-11-19).
export function normalizeRepos(pages) {
  return pages.flatMap((page) => page.data.user.repositories.nodes).map((r) => ({
    name: r.name,
    url: r.url,
    description: r.isPrivate ? '' : r.description || '',
    isFork: r.isFork,
    isPrivate: r.isPrivate,
    pushedAt: r.pushedAt,
    language: r.isPrivate ? null : r.primaryLanguage?.name ?? null,
    parent: r.parent?.nameWithOwner ?? null,
    defaultBranch: r.defaultBranchRef?.name ?? null,
    prsTotal: r.pullRequests.totalCount,
    prs: r.pullRequests.nodes.map((p) => ({
      number: p.number,
      title: p.title,
      url: p.url,
      isDraft: p.isDraft,
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
      headRefName: p.headRefName,
      mergeable: p.mergeable,
      checks: p.statusCheckRollup?.state ?? null,
      author: p.author?.login ?? 'ghost',
      labels: (p.labels?.nodes ?? []).map((l) => l.name),
      forTargets: parseForMarkers(p.body),
    })),
    issuesTotal: r.issues.totalCount,
    issues: r.issues.nodes.map((i) => ({
      number: i.number,
      title: i.title,
      url: i.url,
      createdAt: i.createdAt,
      updatedAt: i.updatedAt,
      author: i.author?.login ?? 'ghost',
      comments: i.comments.totalCount,
      forTargets: parseForMarkers(i.body),
    })),
    branchesTotal: r.refs.totalCount,
    branches: r.refs.nodes.map((b) => ({ name: b.name, committedDate: b.target?.committedDate ?? null })),
  }));
}

// The `fetchUpstream` items → the work that waits on another account, newest activity first.
export function normalizeUpstream(items, owner) {
  return items
    .map((i) => ({
      repo: i.repository_url.split('/').slice(-2).join('/'),
      kind: i.pull_request ? 'PR' : 'issue',
      number: i.number,
      title: i.title,
      url: i.html_url,
      isDraft: Boolean(i.draft),
      comments: i.comments,
      createdAt: i.created_at,
      updatedAt: i.updated_at,
    }))
    .filter((i) => !i.repo.toLowerCase().startsWith(`${owner.toLowerCase()}/`))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

// The `fetchWatched` response → Map<lower-case owner/repo, repo or null>. null means
// GitHub had no repo by that name that the token can read (a private repo looks the
// same as a missing one). Any other GraphQL error stops the run, as a failed fetch does.
export function normalizeWatched(response, names) {
  const errors = (response.errors ?? []).filter((e) => e.type !== 'NOT_FOUND');
  if (errors.length) throw new Error(`GraphQL errors: ${errors.map((e) => e.message).join('; ')}`);
  return new Map(names.map((name, i) => {
    const r = response.data[`r${i}`];
    return [name.toLowerCase(), r ? {
      repo: r.nameWithOwner,
      url: r.url,
      isPrivate: r.isPrivate,
      isArchived: r.isArchived,
      pushedAt: r.pushedAt,
      prsTotal: r.pullRequests.totalCount,
      issuesTotal: r.issues.totalCount,
      issuesMine: r.mine.totalCount,
    } : null];
  }));
}

const byName = (a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' });
const newest = (a, b) => (a.updatedAt < b.updatedAt ? 1 : a.updatedAt > b.updatedAt ? -1 : 0);

// The state of a PR with nothing that names it: what a private repo keeps of each PR.
// `hold` is the kind of `prHold` and `waits` says that it is stacked on an open PR, never the words.
const openNumbers = (prs) => new Set(prs.map((pr) => pr.number));
const prState = (pr, open) => ({
  isDraft: pr.isDraft, mergeable: pr.mergeable, checks: pr.checks,
  hold: prHold(pr)?.kind ?? null, waits: open.has(stackedOn(pr)),
});

// notes: [{ file: 'repo.md', header }]. `degraded` means private repos are missing
// from `repos`, so their notes must not be reported as orphans. watched: the
// `normalizeWatched` map for every `**Watch:**` entry. listedPrivate: the names of the
// repos whose To do note the .gitignore lists (sync.mjs asks git).
//
// A private repo shows counts only (Chad's choice, 2026-11-19): this repo and the web page
// are public, so its PR titles, issue titles and branch names never leave this function.
// Private means that GitHub says so, or that the .gitignore lists its To do note, so a repo
// that turns private is covered at once. Such a project gets `countsOnly: true`, empty
// `prs`, `issues`, `branches` and `orphanBranches`, no `defaultBranch`, and `prStates`
// (draft, merge and check state only).
// An item it opened for another project is `{ repo, kind, countsOnly: true }` there, and its
// ready PRs are one `readyIdle` entry with a count.
export function buildModel({
  repos, notes, now, owner, degraded = false, watched = new Map(), listedPrivate = new Set(), upstream = [],
}) {
  const problems = [];
  const lookup = new Map(repos.map((r) => [r.name.toLowerCase(), r.name]));
  const noteFor = new Map();
  for (const note of notes) {
    const key = note.file.replace(/\.md$/, '').toLowerCase();
    if (lookup.has(key)) {
      noteFor.set(lookup.get(key), note);
    } else if (!degraded) {
      problems.push(`\`projects/${note.file}\` matches no non-archived repo: archive or delete the note`);
    }
    for (const p of note.header.problems) problems.push(`\`projects/${note.file}\`: ${p}`);
  }

  const projects = [...repos].sort(byName).map((repo) => {
    const note = noteFor.get(repo.name);
    const header = note ? note.header : parseHeader('');
    const uses = [];
    for (const raw of header.uses) {
      const name = lookup.get(raw.toLowerCase());
      if (!name) problems.push(`\`projects/${note.file}\`: \`**Uses:**\` names \`${raw}\`, which is not a non-archived repo`);
      else if (name === repo.name) problems.push(`\`projects/${note.file}\`: \`**Uses:**\` names ${repo.name} itself`);
      else if (!uses.includes(name)) uses.push(name);
    }
    const watch = [];
    for (const raw of header.watch) {
      const found = watched.get(raw.toLowerCase());
      const where = `\`projects/${note.file}\`: \`**Watch:**\` names \`${raw}\``;
      if (raw.toLowerCase().startsWith(`${owner.toLowerCase()}/`)) problems.push(`${where}, a ${owner} repo; use \`**Uses:**\``);
      else if (!found) problems.push(`${where}, which GitHub did not return to this token`);
      else if (found.isArchived) problems.push(`${where}, which is archived`);
      else if (!watch.some((w) => w.repo === found.repo)) watch.push(found);
    }
    const prHeads = new Set(repo.prs.map((p) => p.headRefName));
    const orphanBranches = header.track === 'upstream' ? [] : repo.branches
      .filter((b) => b.name !== repo.defaultBranch && !prHeads.has(b.name))
      .sort((a, b) => (b.committedDate || '').localeCompare(a.committedDate || '') || a.name.localeCompare(b.name));
    const lastActivity = [repo.pushedAt, ...repo.prs.map((p) => p.updatedAt), ...repo.issues.map((i) => i.updatedAt),
      ...watch.map((w) => w.pushedAt)]
      .filter(Boolean).sort().at(-1);

    for (const [kind, total, shown] of [
      ['PRs', repo.prsTotal, repo.prs.length],
      ['issues', repo.issuesTotal, repo.issues.length],
      ['branches', repo.branchesTotal, repo.branches.length],
    ]) {
      if (total > shown) problems.push(`\`${repo.name}\`: shows ${shown} of ${total} open ${kind} (list is truncated)`);
    }

    return {
      ...repo,
      countsOnly: Boolean(repo.isPrivate || listedPrivate.has(repo.name)),
      prs: repo.prs.map((pr) => ({ ...pr, for: [] })),
      issues: repo.issues.map((issue) => ({ ...issue, for: [] })),
      noteFile: note ? note.file : null,
      category: header.category,
      track: header.track,
      uses,
      usedBy: [],
      watch,
      orphanBranches,
      orphanBranchesTotal: orphanBranches.length,
      openedElsewhere: [],
      stale: header.track === 'yes' && now - new Date(repo.pushedAt) > STALE_DAYS * DAY,
      lastActivity,
    };
  });

  const index = new Map(projects.map((p) => [p.name, p]));
  for (const p of projects) {
    for (const used of p.uses) index.get(used).usedBy.push(p.name);
  }

  for (const source of projects) {
    const items = [
      ...source.prs.map((item) => ({ kind: 'PR', item })),
      ...source.issues.map((item) => ({ kind: 'issue', item })),
    ];
    for (const { kind, item } of items) {
      for (const raw of item.forTargets) {
        const name = lookup.get(raw.toLowerCase());
        if (name === source.name) continue;
        if (!name) {
          // The marker is text from the item's body: a private repo's stays out.
          problems.push(source.countsOnly
            ? `\`${source.name} #${item.number}\`: a \`For:\` marker names no non-archived repo (the repo is private, so the marker is not shown)`
            : `\`${source.name} #${item.number}\`: \`For: ChadFarrow/${raw}\` names no non-archived repo`);
          continue;
        }
        if (!item.for.includes(name)) item.for.push(name);
        index.get(name).openedElsewhere.push(source.countsOnly
          ? { repo: source.name, kind, countsOnly: true, updatedAt: item.updatedAt }
          : {
            repo: source.name, kind, number: item.number, title: item.title, url: item.url,
            createdAt: item.createdAt, updatedAt: item.updatedAt,
          });
      }
    }
  }
  for (const p of projects) p.openedElsewhere.sort(newest);

  const tracked = projects.filter((p) => p.track !== 'no');
  // Longest idle first. A private repo's ready PRs are one entry: { project, count, idleDays
  // (the longest), minIdleDays }, placed by its longest idle PR.
  const readyIdle = [];
  const readyCounts = new Map();
  for (const { project, pr } of tracked
    .flatMap((p) => p.prs.map((pr) => ({ project: p, pr })))
    .filter(({ project, pr }) => pr.author === owner && prGroup(pr, openNumbers(project.prs)) === 'ready'
      && now - new Date(pr.updatedAt) >= IDLE_DAYS * DAY)
    .sort((a, b) => a.pr.updatedAt.localeCompare(b.pr.updatedAt))) {
    const idleDays = Math.floor((now - new Date(pr.updatedAt)) / DAY);
    if (!project.countsOnly) {
      readyIdle.push({ project, pr, idleDays });
    } else if (readyCounts.has(project.name)) {
      const entry = readyCounts.get(project.name);
      entry.count++;
      entry.minIdleDays = idleDays;
    } else {
      const entry = { project, count: 1, idleDays, minIdleDays: idleDays };
      readyCounts.set(project.name, entry);
      readyIdle.push(entry);
    }
  }

  // Now that every list above is made, a private project keeps counts only.
  for (const p of projects) {
    if (!p.countsOnly) continue;
    const open = openNumbers(p.prs);
    p.prStates = p.prs.map((pr) => prState(pr, open));
    p.prs = [];
    p.issues = [];
    p.orphanBranches = [];
    p.branches = [];
    p.defaultBranch = null;
  }

  const stale = projects.filter((p) => p.stale).sort((a, b) => a.pushedAt.localeCompare(b.pushedAt));

  return { owner, now, projects, index, readyIdle, stale, problems, upstream };
}

// ---------- shared by the dashboard and the site data ----------

export const hasWork = (p) => p.prsTotal || p.issuesTotal || p.orphanBranchesTotal || p.openedElsewhere.length
  || p.watch.some((w) => w.prsTotal || w.issuesTotal);

export const branchUrl = (p, name) => `${p.url}/tree/${name.split('/').map(encodeURIComponent).join('/')}`;

// Category order: alphabetical, Uncategorized last.
export const compareCategories = (a, b) =>
  (a === 'Uncategorized') - (b === 'Uncategorized') || a.localeCompare(b, 'en', { sensitivity: 'base' });

export function groupByCategory(projects) {
  const groups = new Map();
  for (const p of projects) {
    if (!groups.has(p.category)) groups.set(p.category, []);
    groups.get(p.category).push(p);
  }
  return [...groups.entries()].sort(([a], [b]) => compareCategories(a, b));
}

// Tracked projects with open work, most recent activity first.
export const activeProjects = (tracked) =>
  tracked.filter(hasWork).sort((a, b) => b.lastActivity.localeCompare(a.lastActivity));

const newestFirst = (a, b) => b.updatedAt.localeCompare(a.updatedAt);

// The open issues of the tracked projects: issues whose title is open in several repos
// (one group each, most recent activity first, items by repo), then the rest by
// project (newest issue first, projects by their newest issue). A private project has no
// issue list: its issues are a count in `counted` ({ project, count }, by name), and its
// titles never join a group.
export function issueGroups(tracked) {
  const issues = tracked.flatMap((p) => p.issues.map((i) => ({ ...i, repo: p.name })));
  const byTitle = new Map();
  for (const i of issues) {
    const key = i.title.trim().toLowerCase();
    if (!byTitle.has(key)) byTitle.set(key, []);
    byTitle.get(key).push(i);
  }
  const groups = [...byTitle.values()].filter((g) => new Set(g.map((i) => i.repo)).size > 1);
  const sharedUrls = new Set(groups.flat().map((i) => i.url));
  const latest = (g) => g.map((i) => i.updatedAt).sort().at(-1);
  const shared = groups
    .sort((a, b) => latest(b).localeCompare(latest(a)))
    .map((g) => ({ title: g[0].title.trim(), issues: [...g].sort((a, b) => a.repo.localeCompare(b.repo)) }));
  const byProject = tracked
    .map((project) => ({ project, issues: project.issues.filter((i) => !sharedUrls.has(i.url)).sort(newestFirst) }))
    .filter((g) => g.issues.length)
    .sort((a, b) => newestFirst(a.issues[0], b.issues[0]));
  const counted = tracked.filter((p) => p.countsOnly && p.issuesTotal).map((project) => ({ project, count: project.issuesTotal }));
  return { total: issues.length + counted.reduce((n, g) => n + g.count, 0), shared, byProject, counted };
}
