- [ ] In development: #583 check which v4vmusic.com tags mark spam (it already hides feeds like The Board Game Design Lab), so /demu can use those tags to hide feeds as well as its own hide list in `lib/demu-hide-list.ts`

- [ ] After merge: #540 the boost note for a song from a playlist, now in the shared wording (#588) with the stamp (#590). It shipped to main in #633 (2026-11-20). The playlists are on both live sites since 2026-12-02
  - [ ] Computer: decide the words of a note for a playlist song. Now it is the shared wording (#588): "… to <song> by <artist> from <playlist> via <app>", and the links name the song's own album. Tell Claude: keep it, or give the words you want
  - [ ] Computer: decide the app name in a note for a playlist song. On beta the note says "via BoostMeBuddy", because the playlist feeds are on boostmebuddy.com, while the payment says BoostMeBitch. Tell Claude: keep it, or name BoostMeBitch as the payment does
  - [ ] Phone: decide if the "Heard on" line stays. The sentence names the playlist too now, so the line says it twice. The line also gives the maker. Its playlist link was removed on 2026-11-19
  - [ ] Computer: decide who signs an Anonymous note for a song on a Buddy playlist. Now Buddy's site takes the stamp and signs the note, and a one-time key posts it when Buddy's site does not answer. Tell Claude: keep it, or let the site you boosted on sign it
  - [ ] Computer: decide if a note may quote a receipt from this site's own server with no check of its key. Now it may; only a receipt from the other brand's site must have that brand's key. Tell Claude: keep it, or check this site's key too (Claude then changes the stamp test, which uses a test key)

- [ ] After merge: #590 the note stamp in production
  - [ ] Computer: when you have the Lightning address for the stamps only, put it in `SITE_STAMP_LNADDRESS` on both Vercel projects (Production and Preview), then redeploy both. It is your main Alby address for now (2026-11-17). The new address must have the LUD-21 `verify` link on its own domain

- [ ] In development: Phone: on iOS, the music does not continue after an interruption (dictation, a call, a Bluetooth speaker turned off) until BMB is in front again. The lock-screen ▶ then goes to Apple Music. Seen on beta, 2026-11-15, with a community playlist and with dictation in another app. An iOS limit for web apps: iOS stops the JavaScript of a background page that plays nothing, so no web code can answer the lock screen. Only a native wrapper can fix it fully. A possible partial try: `navigator.audioSession` `statechange`, for an interruption that ends while the page still runs

- [ ] After merge: #605 each publish copies the feed to GitHub and sends it to Podcast Index, test playlists too. It shipped to main in #633 (2026-11-20), and it is on beta
  - [ ] Computer: decide how playlists get into Podcast Index on their own (your words, 2026-11-22: "leave all of that like it is for now, until I come up with a solution"). Ideas: ask the Podcast Index team, a key with write permission, or musicindex (InTheMorning/musicindex-studio). Two keyless `hub/pubnotify` calls for a new playlist answered 200 and added nothing in 34 minutes (2026-11-23); the add form added it at once. Until then you add each playlist by hand from /admin, "Not in Podcast Index" (#667). docs/feeds.md has the details
  - [ ] Computer: the playlist maker is on the live sites since 2026-12-02: put `GITHUB_ARCHIVE_TOKEN` on Production of both Vercel projects (`boostmebitch` and `boostmebuddy`) and redeploy both. Beta has it since 2026-11-22. Your token is named "Boost Me Buddy playlist copy"; only you have its value, so use it again or make a new one

- [ ] In development: check the Goal draft and answer the questions under "To plan" in the boostmebitch roadmap (`roadmaps/boostmebitch.md`, in the `roadmaps` folder of the vault). Write the answers in the roadmap, or tell Claude



- [ ] After merge: #691 the read index (`services/nostr-index`) retries a failed event write, and caps the `p`-tags that one note adds to its tracked set. It merged to main on 2026-11-27 (ca2a90b2). Railway does not follow main, so the index runs the code of its last upload until you deploy it.
  - [ ] Computer: deploy it. Export the merged commit with `git archive` to a folder outside every repo, run `railway up` from its `services/nostr-index`, and check that the DEPLOY log names `boostmebitch-nostr-index` (`docs/ops.md`).

- [ ] Before merge: #743 BMB writes the Spark backup's "retired" tag (#736, part 2): Disconnect, or a switch from a connected Spark to NWC or WebLN, marks the backup turned off; Restore from Nostr turns it back on. The review gate found no defect and escalated, because it signs and rewrites the backup event that holds the seed. Draft with `hold`, so only you release it. The approver's questions are in the PR comment
  - [ ] Computer: decide the cross-app effect. After #743, a Disconnect in BMB turns the Spark wallet off in OnlyBoosts and on your other devices too, and Restore turns it back on everywhere. Tell Claude: keep it, or change it
  - [ ] Computer: decide the signer prompt. On Amber or Clave, Disconnect and a switch away from Spark now ask for a signature; with no answer in 120 s, the wallet window says "Spark is turned off on this device only". Tell Claude: keep it, or change it
  - [ ] Computer: accept or refuse the limits in `docs/wallets.md`, "Known limits, accepted" (a relay the read never reached, clock skew, NWC's restore counts as the press). Then merge #743 into `ui-batch`, or tell Claude to

- [ ] Before merge: #776 the UI batch. It holds #775 (add a whole album to a playlist at once) and #779 (/demu puts what is new on top). It is a draft with `hold`, so only you release it
  - [ ] Computer: merge #776. Both are on beta since 2026-12-03, and the test list is in the PR. #764, #776 and #777 merge in any order

- [ ] Before merge: #764 the DeMu explainer page. The review said yes (2026-12-03, head f841ff0f), and it is on beta. It is a draft with `hold`, so only you release it
  - [ ] Computer: merge #764: remove `hold`, press Ready for review, then Squash and merge. Take "(HOLD)" out of the title and empty the message box

- [ ] Before merge: Computer: #777 sends each change to `lib/demu-copy.ts` and `lib/vercel-runtime.ts` to the security reviewer. The review found no problem, and there is nothing to test. Remove the label `hold`, mark it ready, and merge it on GitHub

## Already works

- Playlists to GitHub and Podcast Index (2026-11-22): `GITHUB_ARCHIVE_TOKEN` is on beta, and your SAVE of "Test playlist from my phone" at 14:55:54Z started the GitHub copy at 14:55:55Z (commit `c3f4b227` on the `playlists` branch, equal to the live feed). You added "WrathfulTs Top Tracks" by Sir TJ The Wrathful to Podcast Index by hand: id 8125553, parsed as `musicL` one minute later. Docs: #654, #655, #656

- #605 and #622 on beta (2026-11-22, as you approved): `COMMUNITY_PI_NOTIFY=on`, `PODPING_ENDPOINT_URL` and `PODPING_BEARER_TOKEN` (sensitive, piped from Railway) are on the `boostmebitch` Preview environment, branch `beta`, and beta is redeployed. Your SAVE of "Test playlist from my phone." sent a podping that is on Hive (10:54:36Z, `musicL`, `update`); the Podcast Index add gets 401 because the key is read-only, so #650 (merged 2026-11-22, on beta) links Podcast Index's add form on the screen after PUBLISH or SAVE. #649 makes the playlist e2e scripts refuse any server or database off this machine

- #646 (2026-11-21): the gateway answers at `wss://irc-ws.candr.space/webirc/websocket/`, and `NEXT_PUBLIC_IRC_GATEWAY_URL` is set on Preview for `beta`. On https://beta.boostmebitch.com the chat joined `#OffTopic` on Accidentally Interesting through the real gateway, with the visitor's own host (headless Chrome)

- The playlist stack shipped in #633 (2026-11-20): its nine PRs (#538, #540, #572, #573, #574, #576, #607, #622, #625) are closed and their branches deleted, beta is rebuilt as main plus #608 (0ace72d), and #575 is closed. On beta, /playlists shows both test playlists with ChadF under each title, and your npub page lists both (headless Chrome)
- #625 (2026-11-20): both test feeds on www.boostmebuddy.com answer `cache-control: no-cache` and `x-vercel-cache: MISS` on two reads in a row (curl). The feed the old line named (d59b546e) is deleted and answers 410
- `home-playlists-section` is deleted on GitHub and on the Mac mini (2026-11-20, as you approved on 2026-11-17): its one commit, dd59dcd, is in #633
- #630 (2026-11-20, computer, beta): a deleted test playlist is not in the ♫ BROWSE PLAYLISTS list. Chad: "that playlist is gone"
- #632 and #631 (2026-11-20, phone): an old boost note's link to an album passed Chad's test. Chad: "the links are fixed"
- #540 merges main (#628, #630, #631), and beta is rebuilt with its 8 branches (2026-11-20, beta 257781b; #630 left the list as merged). The conflicts were #631's `showShareUrl` lines; a receipt's own-brand hints stay `?podcast=`. `e2e:communitynote` 41/41 (test origin) and 90/90 (Buddy), `e2e:notewording` 38/38, the beta tree's typecheck and 57 checks. On beta, an old `?podcast=` link to It's A Mood opens it and the bar says `?playlist=`
- #617 merged 2026-11-19 (86378af): `e2e:history` passes 159/159 against both production sites, so the origin links, the modal entries and the tab keys are live. The branch and its worktree are deleted
- #540 on beta (2026-11-19, phone, "My feed"): the note reads "… boosted 100 sats to Dusty Old Man by $2 Holla from Test playlist from my phone. via BoostMeBuddy", then "🎧 Heard on … by" the maker and the playlist link; its links name the song's own album. It quotes a summary receipt that Buddy's site key signed from your signed request: 99 of 100 sats settled (the 1-sat leg to ThunderRoad's node did not; StevenB 4 and Malachi 95 did)
- Beta rebuilt with 7 branches (2026-11-19, beta e623bc7): main (#579, #584, #606) is merged into #538, then carried #572 → #574 → #576; #540's Heard-on line is now one line with no playlist link; #608 is added. Each step passed typecheck, the checks and the build; `e2e:communitynote` 90/90 and 40/40, `e2e:notewording` 44/44
- Beta rebuilt with 6 branches, without `beta-demu-page` (2026-11-19, beta feca7d8; the branch is deleted, its commits are in #580 and #583). #538 (main through #604) is merged into #572 and #540, #572 into #574, #574 into #576, and #540 moves three lines so it merges with #576. Checks and builds pass on each branch: `e2e:deadtrack` 63/63 on #572, `e2e:boostnote` 47/47 and `e2e:communitynote` 88/88 and 39/39 on #540
- #604 merged 2026-11-19 (7c5fa78): the copy job, run by hand, put both playlists and `index.json` on the branch `playlists` (9c81301). The copies are the same bytes as the live feeds, and Vercel made no deployment for that branch
- #592 merged 2026-11-17 (96b0cf9): your beta phone test passed, and on both production sites `muton` finds the Mutton, Mead & Music playlist and `homegrown hitz` finds the ChadF Homegrown Hits playlist
- #585 merged 2026-11-17 (bacfe81): on the Pixel 6 over adb (Vanadium, Chromium 157, 5 runs, the back key and the edge swipe), the first back closes the full-screen player and stays on /favorites, and each later back goes to the page before. `e2e:history` passes on both production sites (94 checks). Not tested on the phone: /live/<npub> and /stream/<naddr>
- #584 merges main with #585 (2026-11-17): the one `components/player.tsx` line keeps #585's `closePlayer` and #584's `openBoost`, and `e2e:boosttrack` (90 checks) and `e2e:history` (94 checks) pass on it
- #591 the old test address is gone everywhere (2026-11-17): production on both brands answers 404, and the DNS record `pay` of boostmebitch.com is deleted (Namecheap's own name servers give no answer since about 16:45 EST)
- #590 stamp, real signed-out 1000-sat boost on both sites (2026-11-17, computer): each note is signed by its own site key, ends "via BoostMeBitch" or "via BoostMeBuddy", and quotes the site's 1000-sat receipt; both sites refuse a note with no stamp (402)
- #540, #572, #573, #574 and #576 merge main again (#588 wording, #590 stamp), and beta is rebuilt with its 7 branches (2026-11-17): beta answers 404 for `/.well-known/lnurlp/chadf` and asks a note stamp (402). #573's RSS tile copies the playlist's feed URL (computer, phone size).
- #583 cover overlay (2026-11-17, iPhone, beta): no cover shows a ▶ or a round badge; a tap plays the album and shows ❚❚ on a dark layer with a yellow border; a second tap shows ▶ and keeps the border; a tap on another cover returns the first to plain art.
- #580 and #583 (2026-11-16, computer, preview): /demu loads with week headings and a date on each row; the DEMU search for Longy shows 14 albums, none from Wavlake, and "browse all DeMu →" opens /demu with Longy in the box. (iPhone, beta): a press on a cover plays the album, and a press on the rest of the row opens it.
- #538 and #540 (community playlists) merge with main again and are on beta.boostmebitch.com (2026-11-16). #540's boost modals keep main's signer check and RETRY NOTE plus the note's brand and sender name: `e2e:boostnote` 47/47 with a stub signer and wallet.
- The stack #538, clever-clarke, #574 and #576 merges main's #578 (`PlaylistDraft.ownerName`): #538 builds again with #576's own name lines, without the MADE BY box (2026-11-16).
- #567 GIF picker (2026-11-14, iPhone, Safari, beta): the GIFs play after Play anyway (Reduce Motion is on); ten searches in a row with scrolling, no freeze; the lock-screen ⏮/⏭ stay with the picker open over a playing track; search and scroll feel faster.
- #567 GIPHY grid on the boostmebuddy preview plays (2026-11-14).
- #564 and #567 are merged and live (2026-11-14).
