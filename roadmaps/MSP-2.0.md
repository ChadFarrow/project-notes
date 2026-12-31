# MSP-2.0 roadmap

The long-term plan for [MSP-2.0](https://github.com/ChadFarrow/MSP-2.0): what is built now, and what builds on it later. Chad moves items between sections. The rules are in the `CLAUDE.md` of project-notes, under *Roadmaps*.

## Goal

MSP has an easy way in for new artists, who keep their music in storage that they own. The full editor stays the way people know it. New and advanced features start as experimental, off by default, so that the main site stays clear.

## Now

- Finish the easy way for new artists: they add their songs, and MSP puts the music in their own Cloudflare account ([#254](https://github.com/ChadFarrow/MSP-2.0/pull/254), draft).

## Next

- One page for experimental features in the side menu, with a switch for each feature, in place of the Beta switch. A feature moves to the main site when an artist has used it on a real release, a music app shows it, and old feeds still open and save the same.
- Person feeds as one of those experimental features ([#216](https://github.com/ChadFarrow/MSP-2.0/pull/216), on hold).

## Later

- Open and save the music in the artist's own Cloudflare storage from the full editor too, first as an experimental feature (Chad, 2026-12-31: two ways in, one storage). Hosting on MSP and the download stay.
- New visitors of the main site choose between the easy way and the full editor.

## To plan

- Revisit onboarding, starting from [#71](https://github.com/ChadFarrow/MSP-2.0/pull/71) (branch `new-onboarding-v2`): Chad wants to redo it with what he now knows (2026-11-26). #71 was closed on 2026-12-28: [#254](https://github.com/ChadFarrow/MSP-2.0/pull/254) takes its place.
- nsite gateway for Blossom-hosted feeds (2026-11-30): [plan](https://github.com/ChadFarrow/MSP-2.0/blob/master/docs/superpowers/specs/2026-11-30-nsite-gateway-design.md) merged in [#198](https://github.com/ChadFarrow/MSP-2.0/pull/198); gateway repo [msp-nsite-gateway](https://github.com/ChadFarrow/msp-nsite-gateway). Parked 2026-11-30 (Chad's choice): no Railway setup or DNS until a musician asks for nsite feeds; the steps are in the project note `msp-nsite-gateway`. The nsite save mode stays dev-only.
- Person feeds, namespace proposal [#800](https://github.com/Podcastindex-org/podcast-namespace/discussions/800) (opened 2026-12-01; Chad, 2026-12-04: note it, and come back to it if it gets talked about more). A feed with `<podcast:medium>person</podcast:medium>` lists one person's credits as `<podcast:remoteItem>`s, and new `feedGuid`/`feedUrl` attributes on `<podcast:person>` point to it. A credit counts only when both feeds link. For MSP: write `feedGuid` on a credited person, make person feeds, and fit them to the publisher roles of [#182](https://github.com/ChadFarrow/MSP-2.0/issues/182) and [PR #793](https://github.com/Podcastindex-org/podcast-namespace/pull/793). A person feed could replace the `npub` attribute that MSP writes on `<podcast:person>` today (not in the spec). Not started.
- Move tour (2026-12-06): a guided move for an artist who brings a release from another host. A hidden `/move` page asks if the artist is moving everything, mirroring a release that stays elsewhere, or trying a fresh single; then website or not, and the old feed address (not for a fresh single); MSP then loads the feed and a guide panel steps the artist through each change (GUIDs, payment address, old-host links, audio and cover addresses, save). First pass (Chad, 2026-12-06): one path only, moving everything; the other paths come later. Chad's plan; he approves the design first. [Design](https://github.com/ChadFarrow/MSP-2.0/blob/feat/move-tour/docs/superpowers/specs/2026-12-06-move-tour-design.md); the static page is draft [#206](https://github.com/ChadFarrow/MSP-2.0/pull/206) (hold).
- Feed updater (idea, Chad, 2026-12-06): a page like the move tour, maybe `/update`, for a feed that is already self-hosted. The artist finds the feed by search or address, MSP shows what is broken, lets them fix it, and saves it again. Today people paste an old feed into the editor as an import, which feels like making a new feed, and they must know their feed address first. The move tour code (`src/utils/moveTour.ts`, the checklist chips, the search page) is the starting point. Not started.
- Host connect (2026-12-07): put a feed and its files on the artist's own host. Stage 1 (Chad's pick): a base URL setting and a zip of the folder layout, uploaded by hand; then browser-signed bucket uploads (R2, AWS S3, B2, Spaces); then SFTP in the Desktop App. Feeds that MSP hosts are left out until Chad decides how MSP hosting works next. [Design](https://github.com/ChadFarrow/MSP-2.0/blob/docs/host-connect-plan/docs/superpowers/specs/2026-12-07-host-connect-design.md) in [#207](https://github.com/ChadFarrow/MSP-2.0/pull/207) (closed on 2026-12-28: [#254](https://github.com/ChadFarrow/MSP-2.0/pull/254) covers it better, for Cloudflare only; the branch stays). Songs and art on nostr.build means the feed stays on MSP hosting (Chad, 2026-12-08). Parked by Chad on 2026-12-08 to come back to later; nothing approved yet.
- Feed-building API for partner sites (Chad's draft, 2026-12-19): a partner site that hosts the files itself sends the artist and album info with links to them, and MSP answers with the XML of two linked feeds, the album and the artist (publisher) feed, or with a list of errors by field. One call, `POST /api/v1/build-feed`, with a key for each partner; MSP stores nothing. It shares its core with the one-page setup for new artists: a tested helper that makes the two linked feeds. To settle first: how a second album joins the artist feed, GUIDs and dates for each track that stay the same at a rebuild, the album description, and the support splits. Plan only, nothing approved.
- Sign in with Cloudflare (idea, Chad, 2026-12-24): the sign-in that lets MSP put an artist's songs in the artist's own Cloudflare storage can also be the way back in. In this order: first one or two people try the connection; then "come back and sign in" opens their albums from that storage, with no ZIP file; then the same in the Desktop App, where a folder on the computer is sent to Cloudflare. Built on [#254](https://github.com/ChadFarrow/MSP-2.0/pull/254) (draft). Not started.

## Done
- [#198](https://github.com/ChadFarrow/MSP-2.0/pull/198) nsite gateway plan (design doc only); merged 2026-11-30. The gateway itself is not deployed: see To plan.
