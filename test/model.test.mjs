import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalizeRepos, normalizeUpstream, normalizeWatched, parseForMarkers, buildModel, hasWork, issueGroups } from '../scripts/lib/model.mjs';
import { parseHeader } from '../scripts/lib/notes.mjs';

const pages = JSON.parse(readFileSync(new URL('./fixtures/repos-pages.json', import.meta.url)));
const NOW = new Date('2026-09-27T12:00:00Z');

function notes() {
  return [
    { file: 'app-one.md', header: parseHeader('**Category:** Apps\n**Uses:** SVC-core, Missing-Lib, app-one\n') },
    { file: 'svc-core.md', header: parseHeader('**Category:** Libraries\n') },
    { file: 'hidden-repo.md', header: parseHeader('**Track:** no\n') },
    { file: 'upstream-fork.md', header: parseHeader('**Track:** upstream\n') },
    { file: 'gone-repo.md', header: parseHeader('') },
  ];
}

function model(extra = {}) {
  return buildModel({ repos: normalizeRepos(pages), notes: notes(), now: NOW, owner: 'ChadFarrow', ...extra });
}

const project = (m, name) => m.projects.find((p) => p.name === name);

// ---------- normalizeRepos ----------

test('normalizeRepos flattens the pages and keeps every repo', () => {
  const repos = normalizeRepos(pages);
  assert.deepEqual(repos.map((r) => r.name),
    ['app-one', 'fork-thing', 'hidden-repo', 'secret-repo', 'svc-core', 'upstream-fork']);
});

test('normalizeRepos keeps no description and no language of a private repo', () => {
  const repos = normalizeRepos(pages);
  const secret = repos.find((r) => r.name === 'secret-repo');
  assert.equal(secret.isPrivate, true);
  assert.equal(secret.description, '');
  assert.equal(secret.language, null);
  assert.ok(!JSON.stringify(repos).includes('Private work'));
  const app = repos.find((r) => r.name === 'app-one');
  assert.equal(app.description, 'The main app');
  assert.equal(app.language, 'TypeScript');
});

test('normalizeRepos drops bodies and keeps the For: targets', () => {
  const svc = normalizeRepos(pages).find((r) => r.name === 'svc-core');
  const issue = svc.issues.find((i) => i.number === 7);
  assert.equal(issue.body, undefined);
  assert.deepEqual(issue.forTargets, ['App-One']);
  assert.ok(!JSON.stringify(normalizeRepos(pages)).includes('Adds the helper'));
});

test('normalizeRepos flattens author, checks, language, parent and branch data', () => {
  const [app] = normalizeRepos(pages);
  const pr = app.prs.find((p) => p.number === 1);
  assert.equal(pr.author, 'ChadFarrow');
  assert.equal(pr.checks, 'SUCCESS');
  assert.equal(app.prs.find((p) => p.number === 5).checks, null);
  assert.equal(app.language, 'TypeScript');
  assert.equal(app.defaultBranch, 'main');
  assert.equal(app.branches.length, 4);
  const fork = normalizeRepos(pages).find((r) => r.name === 'fork-thing');
  assert.equal(fork.parent, 'upstream/fork-thing');
  assert.equal(fork.language, null);
});

// ---------- parseForMarkers ----------

test('parseForMarkers reads the plain, bold, URL and multiple forms', () => {
  assert.deepEqual(parseForMarkers('text\nFor: ChadFarrow/app-one\n'), ['app-one']);
  assert.deepEqual(parseForMarkers('**For:** https://github.com/ChadFarrow/App-One.'), ['App-One']);
  assert.deepEqual(parseForMarkers('> For: `ChadFarrow/a`\n- For: ChadFarrow/b\nFor: ChadFarrow/a'), ['a', 'b']);
});

test('parseForMarkers ignores prose that is not a marker', () => {
  assert.deepEqual(parseForMarkers('Two models.\nFor: rule 2 both are fine, see ChadFarrow/app-one'), []);
  assert.deepEqual(parseForMarkers('This work is For: ChadFarrow/app-one'), []);
  assert.deepEqual(parseForMarkers(null), []);
});

// ---------- ready but idle ----------

const readyNames = (m) => m.readyIdle.map((r) => (r.pr ? `${r.project.name}#${r.pr.number}` : `${r.project.name} ×${r.count}`));

test('readyIdle keeps own, non-draft, green, non-conflicting PRs idle 7+ days', () => {
  const m = model();
  assert.deepEqual(readyNames(m), ['secret-repo ×1', 'app-one#6', 'app-one#1']);
  assert.equal(m.readyIdle[2].idleDays, 7);
  // #2 draft, #3 conflict, #5 only 6.9 days, #9 failing, #10 pending, #11 bot: all out.
});

test('readyIdle gives a private repo one entry: a count and the idle days, no PR', () => {
  const idle = structuredClone(pages);
  const secret = idle[1].data.user.repositories.nodes.find((r) => r.name === 'secret-repo');
  secret.pullRequests.nodes.find((p) => p.number === 3).updatedAt = '2026-09-18T00:00:00Z';
  const m = buildModel({ repos: normalizeRepos(idle), notes: [], now: NOW, owner: 'ChadFarrow' });
  assert.deepEqual(readyNames(m), ['secret-repo ×2', 'app-one#6', 'app-one#1']);
  assert.deepEqual(Object.keys(m.readyIdle[0]).sort(), ['count', 'idleDays', 'minIdleDays', 'project']);
  assert.equal(m.readyIdle[0].idleDays, 19);
  assert.equal(m.readyIdle[0].minIdleDays, 9);
});

test('readyIdle ignores PRs in untracked repos', () => {
  const m = buildModel({
    repos: normalizeRepos(pages),
    notes: [{ file: 'app-one.md', header: parseHeader('**Track:** no\n') }],
    now: NOW, owner: 'ChadFarrow',
  });
  assert.deepEqual(readyNames(m), ['secret-repo ×1']);
});

test('readyIdle leaves out a PR that is on hold, and one stacked on an open PR', () => {
  const held = structuredClone(pages);
  const nodes = held[0].data.user.repositories.nodes.find((r) => r.name === 'app-one').pullRequests.nodes;
  nodes.find((p) => p.number === 1).labels = { nodes: [{ name: 'hold' }] };
  nodes.find((p) => p.number === 6).title = 'Second step (stacked on #1)';
  const m = buildModel({ repos: normalizeRepos(held), notes: [], now: NOW, owner: 'ChadFarrow' });
  assert.deepEqual(readyNames(m), ['secret-repo ×1']);
});

test('a private PR keeps the kind of its hold, never its label or its title', () => {
  const held = structuredClone(pages);
  const nodes = held[1].data.user.repositories.nodes.find((r) => r.name === 'secret-repo').pullRequests.nodes;
  Object.assign(nodes.find((p) => p.number === 4), { title: 'Secret words (alpha)', labels: { nodes: [{ name: 'secret label' }] } });
  const p = project(buildModel({ repos: normalizeRepos(held), notes: [], now: NOW, owner: 'ChadFarrow' }), 'secret-repo');
  assert.equal(p.prStates.filter((s) => s.hold === 'test').length, 1);
  assert.doesNotMatch(JSON.stringify(p), /Secret words|secret label/);
});

// ---------- work in other accounts ----------

test('normalizeUpstream keeps the public facts, newest first, and drops the body and own repos', () => {
  const item = (repo, number, updated, extra = {}) => ({
    repository_url: `https://api.github.com/repos/${repo}`, number, title: `T${number}`, html_url: `https://github.com/${repo}/issues/${number}`,
    comments: 1, body: 'Body text', created_at: '2026-09-01T00:00:00Z', updated_at: updated, ...extra,
  });
  const list = normalizeUpstream([item('a/b', 1, '2026-09-02T00:00:00Z'), item('chadfarrow/own', 2, '2026-09-09T00:00:00Z'),
    item('c/d', 3, '2026-09-05T00:00:00Z', { pull_request: {}, draft: true })], 'ChadFarrow');
  assert.deepEqual(list.map((i) => [i.repo, i.kind, i.number, i.isDraft]), [['c/d', 'PR', 3, true], ['a/b', 'issue', 1, false]]);
  assert.ok(!JSON.stringify(list).includes('Body text'));
});

// ---------- Uses, Used by, For ----------

test('uses resolves names without case and reports unknown and self names', () => {
  const m = model();
  assert.deepEqual(project(m, 'app-one').uses, ['svc-core']);
  assert.deepEqual(project(m, 'svc-core').usedBy, ['app-one']);
  assert.ok(m.problems.some((p) => p.includes('Missing-Lib')));
  assert.ok(m.problems.some((p) => p.includes('app-one.md') && p.includes('itself')));
});

test('openedElsewhere collects marked items from other repos, newest first', () => {
  const m = model();
  const items = project(m, 'app-one').openedElsewhere;
  assert.deepEqual(items.map((i) => `${i.repo} ${i.kind} #${i.number}`),
    ['secret-repo PR #undefined', 'svc-core issue #7']);
  // An item of a private repo carries no number, title or link.
  assert.deepEqual(items[0], { repo: 'secret-repo', kind: 'PR', countsOnly: true, updatedAt: '2026-09-26T00:00:00Z' });
});

test('a For: marker naming its own repo is ignored, an unknown one is a problem', () => {
  const m = model();
  assert.ok(!project(m, 'svc-core').openedElsewhere.some((e) => e.repo === 'svc-core'));
  assert.ok(m.problems.some((p) => p.includes('svc-core #8') && p.includes('nope')));
  assert.equal(m.problems.filter((p) => p.includes('svc-core #8')).length, 1);
});

test('an unknown For: marker in a private repo is a problem that does not show the marker', () => {
  const found = model().problems.filter((p) => p.includes('secret-repo #5'));
  assert.equal(found.length, 1);
  assert.match(found[0], /a `For:` marker names no non-archived repo \(the repo is private/);
  assert.ok(!found[0].includes('secret-unknown-target'));
});

// ---------- private repos: counts only ----------

test('a private project keeps counts and PR states, and no title or branch name', () => {
  const p = project(model(), 'secret-repo');
  assert.equal(p.countsOnly, true);
  assert.deepEqual([p.prs, p.issues, p.orphanBranches], [[], [], []]);
  assert.deepEqual([p.prsTotal, p.issuesTotal, p.orphanBranchesTotal], [3, 2, 1]);
  assert.deepEqual(p.prStates, [
    { isDraft: false, mergeable: 'MERGEABLE', checks: 'SUCCESS', hold: null, waits: false },
    { isDraft: false, mergeable: 'MERGEABLE', checks: 'SUCCESS', hold: null, waits: false },
    { isDraft: true, mergeable: 'CONFLICTING', checks: 'FAILURE', hold: 'draft', waits: false },
  ]);
  assert.ok(!JSON.stringify(p).match(/Secret|secret-(ready|draft|orphan)|Helper/), 'a title or branch name is left');
  assert.equal(project(model(), 'app-one').countsOnly, false);
});

test('a repo whose To do note the .gitignore lists is counts only, even when GitHub says public', () => {
  const m = buildModel({ repos: normalizeRepos(pages), notes: [], now: NOW, owner: 'ChadFarrow', listedPrivate: new Set(['svc-core']) });
  const p = project(m, 'svc-core');
  assert.equal(p.isPrivate, false);
  assert.equal(p.countsOnly, true);
  assert.deepEqual(p.issues, []);
  assert.equal(p.issuesTotal, 5);
  assert.ok(project(m, 'app-one').openedElsewhere.every((e) => e.countsOnly), 'svc-core #7 is a count now');
});

test('issueGroups counts a private repo\'s issues and keeps its titles out of the shared groups', () => {
  const tracked = model().projects.filter((p) => p.track !== 'no');
  const g = issueGroups(tracked);
  assert.deepEqual(g.counted.map((c) => [c.project.name, c.count]), [['secret-repo', 2]]);
  assert.deepEqual(g.shared[0].issues.map((i) => i.repo), ['app-one', 'svc-core']);
  assert.ok(!g.byProject.some((b) => b.project.name === 'secret-repo'));
  assert.equal(g.total, 2 + 3 + 2);
});

// ---------- branches, tracking, stale ----------

test('orphan branches skip the default branch and PR heads, newest first', () => {
  const m = model();
  assert.deepEqual(project(m, 'app-one').orphanBranches.map((b) => b.name), ['newer-branch', 'old-branch']);
  assert.deepEqual(project(m, 'secret-repo').orphanBranches, []);
  assert.deepEqual(project(m, 'fork-thing').orphanBranches.map((b) => b.name), ['patch-1']);
});

test('Track: upstream hides branches and the stale flag', () => {
  const p = project(model(), 'upstream-fork');
  assert.equal(p.track, 'upstream');
  assert.deepEqual(p.orphanBranches, []);
  assert.equal(p.stale, false);
});

test('stale lists tracked repos with no push for more than 180 days, oldest first', () => {
  const m = model();
  assert.deepEqual(m.stale.map((p) => p.name), ['fork-thing']);
  assert.equal(project(m, 'app-one').stale, false);
});

test('a repo with no note gets the default header and a null note file', () => {
  const p = project(model(), 'secret-repo');
  assert.equal(p.noteFile, null);
  assert.equal(p.category, 'Uncategorized');
  assert.equal(p.track, 'yes');
});

test('categories come from the notes', () => {
  const m = model();
  assert.equal(project(m, 'app-one').category, 'Apps');
  assert.equal(project(m, 'app-one').noteFile, 'app-one.md');
});

// ---------- problems ----------

test('an orphan note is a problem, except when the run is degraded', () => {
  assert.ok(model().problems.some((p) => p.includes('gone-repo.md')));
  assert.ok(!model({ degraded: true }).problems.some((p) => p.includes('gone-repo.md')));
});

test('a truncated list is a problem', () => {
  assert.ok(model().problems.some((p) => p.includes('svc-core') && p.includes('3 of 5')));
});

test('note header problems are passed through with the file name', () => {
  const m = buildModel({
    repos: normalizeRepos(pages),
    notes: [{ file: 'app-one.md', header: parseHeader('**Track:** maybe\n') }],
    now: NOW, owner: 'ChadFarrow',
  });
  assert.ok(m.problems.some((p) => p.includes('app-one.md') && p.includes('maybe')));
});

test('lastActivity is the later of the push and the newest item update', () => {
  const m = model();
  assert.equal(project(m, 'app-one').lastActivity, '2026-09-27T11:00:00Z');
  assert.equal(project(m, 'fork-thing').lastActivity, '2026-01-01T00:00:00Z');
});

// ---------- watched repos ----------

const WATCH_NAMES = ['upstream/Thing', 'gone/away', 'old/archived'];
const watchedRepo = (name, extra = {}) => ({
  nameWithOwner: name, url: `https://github.com/${name}`, isPrivate: true, isArchived: false,
  pushedAt: '2026-09-27T08:00:00Z', pullRequests: { totalCount: 0 }, issues: { totalCount: 4 }, mine: { totalCount: 1 },
  ...extra,
});
const WATCH_RESPONSE = {
  data: { r0: watchedRepo('Upstream/thing'), r1: null, r2: watchedRepo('old/archived', { isArchived: true }) },
  errors: [{ type: 'NOT_FOUND', path: ['r1'], message: "Could not resolve to a Repository with the name 'gone/away'." }],
};

test('normalizeWatched keys each repo by the name the note wrote, and maps NOT_FOUND to null', () => {
  const watched = normalizeWatched(WATCH_RESPONSE, WATCH_NAMES);
  assert.deepEqual([...watched.keys()], ['upstream/thing', 'gone/away', 'old/archived']);
  assert.deepEqual(watched.get('upstream/thing'), {
    repo: 'Upstream/thing', url: 'https://github.com/Upstream/thing', isPrivate: true, isArchived: false,
    pushedAt: '2026-09-27T08:00:00Z', prsTotal: 0, issuesTotal: 4, issuesMine: 1,
  });
  assert.equal(watched.get('gone/away'), null);
});

test('normalizeWatched stops the run on any error other than NOT_FOUND', () => {
  const response = { data: { r0: null }, errors: [{ type: 'RATE_LIMITED', message: 'API rate limit exceeded' }] };
  assert.throws(() => normalizeWatched(response, ['a/b']), /API rate limit exceeded/);
});

function watchModel(watchLine) {
  return buildModel({
    repos: normalizeRepos(pages),
    notes: [{ file: 'upstream-fork.md', header: parseHeader(`**Track:** upstream\n**Watch:** ${watchLine}\n`) }],
    now: NOW, owner: 'ChadFarrow', watched: normalizeWatched(WATCH_RESPONSE, WATCH_NAMES),
  });
}

test('a watched repo with open work makes its project active', () => {
  assert.ok(!hasWork(project(model(), 'upstream-fork')), 'quiet without the watch');
  const m = watchModel('UPSTREAM/thing');
  const fork = project(m, 'upstream-fork');
  assert.deepEqual(fork.watch.map((w) => [w.repo, w.prsTotal, w.issuesTotal]), [['Upstream/thing', 0, 4]]);
  assert.ok(hasWork(fork));
  assert.equal(fork.lastActivity, '2026-09-27T08:00:00Z');
  assert.deepEqual(m.problems.filter((p) => p.includes('Watch')), []);
});

test('a watched repo with no open work leaves its project quiet', () => {
  const quiet = { data: { r0: watchedRepo('upstream/Thing', { issues: { totalCount: 0 }, mine: { totalCount: 0 } }) } };
  const m = buildModel({
    repos: normalizeRepos(pages),
    notes: [{ file: 'upstream-fork.md', header: parseHeader('**Track:** upstream\n**Watch:** upstream/Thing\n') }],
    now: NOW, owner: 'ChadFarrow', watched: normalizeWatched(quiet, ['upstream/Thing']),
  });
  const fork = project(m, 'upstream-fork');
  assert.equal(fork.watch.length, 1);
  assert.ok(!hasWork(fork));
});

test('Watch problems: an unreadable repo, an archived repo, and a repo of the owner', () => {
  const m = watchModel('gone/away, old/archived, chadfarrow/svc-core');
  assert.deepEqual(project(m, 'upstream-fork').watch, []);
  assert.deepEqual(m.problems.filter((p) => p.includes('Watch')), [
    '`projects/upstream-fork.md`: `**Watch:**` names `gone/away`, which GitHub did not return to this token',
    '`projects/upstream-fork.md`: `**Watch:**` names `old/archived`, which is archived',
    '`projects/upstream-fork.md`: `**Watch:**` names `chadfarrow/svc-core`, a ChadFarrow repo; use `**Uses:**`',
  ]);
});

test('every project has an empty watch list when no note names one', () => {
  for (const p of model().projects) assert.deepEqual(p.watch, []);
});
