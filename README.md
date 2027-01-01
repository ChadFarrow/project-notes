# project-notes

One place to see the open work across every ChadFarrow repo.

### [→ Open the web dashboard](https://notes.podtards.com)

The web dashboard shows the status of every open PR as a coloured lamp, lets you filter the list, and lets you edit a project's category, the repos it uses, and your notes and TODOs without markdown. To edit, you set up a GitHub token once on each device; the page tells you how.

[The same dashboard as markdown](LATEST.md) shows what needs attention now, then the open PRs, issues and branches for each project. Both update every 4 hours.

- [Project index](INDEX.md) — every repo, grouped by category, with a link to its note
- [Dashboard history](audits/README.md) — one snapshot per day
- [PC2.0 specs](PC2.0-SPECS.md) — which projects use which Podcasting 2.0 tags
- [References](references/README.md) — bookmarks by topic and starred repos

## Project notes

Each repo has a note at `projects/<repo>.md`. Write your notes and TODOs anywhere outside the `<!-- AUTO:START -->` … `<!-- AUTO:END -->` block. The sync rewrites only that block.

These lines at the top of a note control the dashboard:

| Line | Effect |
|---|---|
| `**Category:** Nostr` | Groups the project on the dashboard and in the index. |
| `**Uses:** boostbox, msp-podping-service` | Shows the open work in those repos, and adds a "Used by" line to each of them. |
| `**Track:** no` | Leaves the project out of the dashboard. `**Track:** upstream` hides only its branches and its stale warning. |
| `**Watch:** SpencerPearson/small-group-scoop` | Shows the open PR and issue counts of a repo that another account owns, with a link. It never shows titles, because the repo can be private. The web editor does not change this line. |

To show a PR or an issue under the project it was opened for, add this line to its body:

```
For: ChadFarrow/<project-repo>
```

This repo and its web page are public. So a private repo shows counts only: its open PRs, its open issues and its branches with no PR, each with a link to the list on GitHub. Its titles and branch names stay on GitHub.

To keep a PR out of *Ready to merge*, make it a draft, or give it the label `hold` or `alpha`. The dashboard then shows it under *On hold: do not merge*. An `alpha` PR also gets a yellow *Test in alpha* badge.

## Obsidian

The iCloud vault `project-notes` holds a copy of this repo for Obsidian on the Mac and the phone. Notes that you write there reach GitHub within minutes: new notes go in `notes/`, and your text in a project note goes to its file in `projects/`. The dashboard and the live blocks flow the other way only. The Mac mini does the sync, so it must be on. The To do list is the folder `notes/todo/`, one note per repo: tick a box when it is done.

The folder `roadmaps/` holds one roadmap per project: the goal, the work for now, next and later, the questions to plan, and what is done. You move the items between the sections. The roadmap of a private repo stays on the Mac mini and in the vault, as its To do note does.

## How it updates

A GitHub Action runs `scripts/sync.mjs` every 4 hours and commits the result. To preview a run locally, use `node scripts/sync.mjs --dry-run`. [CLAUDE.md](CLAUDE.md) has the details.
