- [ ] Before merge: #396 (UI batch with #395 and #397). #395: a dead cover is asked for once and shows the orange placeholder. #397: a page is no longer drawn twice (React error #418). Take the label `hold` off, press Ready, and merge it into main. That merge deploys the live site.
- [ ] Before merge: wait with #398, #399, #400 and #401. After your merge of #396 an agent puts the four into one PR, so that you have one merge to the live site. The link of that PR comes here. Your merge of it accepts these points.
  - [ ] Boost and AutoBoost start to pay for songs that are started from /library, as from their album page. AutoBoost stays off for a person who did not turn it on (#399).
  - [ ] After a jump in an episode with time splits, the show gets the auto boost of the talk, not the artist of the part that was left (#401).
  - [ ] Three documentation lines in `.claude/skills/` are corrected (#398).

- [ ] In development: decide how StableKraft moves past Next 15.5.28 (#318). Next 15.5.29 strips `Content-Encoding` from route responses, so route-level gzip stops working. Options: a new way to compress the catalog JSON (agent work), or raw JSON (about 10 times the egress on the catalog routes). Either path also needs a Safari audio check, because 15.5.29 sends audio range responses without `Content-Length`
- [ ] In development: decide if you want the older gap closed inside `BitcoinConnectProvider`. #348 (live since 2026-12-10) stops the LNURL fallback and any invoice payment for a split row after its timer fires, but a wallet call that started before the timer is not stopped: the provider can still wait for the wallet to connect or unlock. A fix changes that file, so it is a UI job.

- [ ] After merge: one real test of #338 and #339 with bob (live since 2026-12-09; Chad asked to keep this line). The agent memory holds the expected numbers.
  - [ ] Phone: a 100 sat chapter AutoBoost on Homegrown Hits 160 across the song "Stoned" (10:56). Expect each Alby payment to carry its own account, two entries that name one account to get two payments, a Fountain payment, and no 2 sat StableKraft fee.
  - [ ] Computer: a Boost button boost of 103 sats on "Silk road" (Protologic music, Daniel Aragay). Expect two payments, 100 and 3, plus the 2 sat StableKraft fee.

- [ ] After merge: one real test of #340, #341, #342, #343 and #348 with bob (all live since 2026-12-10): one small Boost button boost (about 10 sats) to an album whose split has a Lightning Address row and a node row, all on live nodes (not the retired getalby.com node `030a58b8…`, which has no channels). Expect each row paid once, and no `invoice-mismatch` or `outcome-unknown` in the /admin diagnostics.
