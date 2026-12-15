- [ ] After merge: Computer: publish the Android app v1.6.0 (#362, merged 2026-12-15): app data no longer goes into a backup or a device transfer. Use the APK that the agent built, do not rebuild it (the PR names its SHA-256).
  - [ ] Computer: `gh release create v1.6.0 ~/Vibe/agent-dispatcher/handoffs/stablekraft-v1.6.0-vc7-app-release.apk --target 123dd11d3b276ad7d0dcb60713dd2ecb02946775 --repo ChadFarrow/stablekraft-app --title "StableKraft v1.6.0"`
  - [ ] Computer: in Terminal, in `~/Vibe/stablekraft-app`, run `zsp publish --skip-certificate-linking`

- [ ] In development: decide how StableKraft moves past Next 15.5.28 (#318). Next 15.5.29 strips `Content-Encoding` from route responses, so route-level gzip stops working. Options: a new way to compress the catalog JSON (agent work), or raw JSON (about 10 times the egress on the catalog routes). Either path also needs a Safari audio check, because 15.5.29 sends audio range responses without `Content-Length`
- [ ] In development: decide if you want the older gap closed inside `BitcoinConnectProvider`. #348 (live since 2026-12-10) stops the LNURL fallback and any invoice payment for a split row after its timer fires, but a wallet call that started before the timer is not stopped: the provider can still wait for the wallet to connect or unlock. A fix changes that file, so it is a UI job.

- [ ] After merge: one real test of #338 and #339 with bob (live since 2026-12-09; Chad asked to keep this line). The agent memory holds the expected numbers.
  - [ ] Phone: a 100 sat chapter AutoBoost on Homegrown Hits 160 across the song "Stoned" (10:56). Expect each Alby payment to carry its own account, two entries that name one account to get two payments, a Fountain payment, and no 2 sat StableKraft fee.
  - [ ] Computer: a Boost button boost of 103 sats on "Silk road" (Protologic music, Daniel Aragay). Expect two payments, 100 and 3, plus the 2 sat StableKraft fee.

- [ ] After merge: one real test of #340, #341, #342, #343 and #348 with bob (all live since 2026-12-10): one small Boost button boost (about 10 sats) to an album whose split has a Lightning Address row and a node row, all on live nodes (not the retired getalby.com node `030a58b8…`, which has no channels). Expect each row paid once, and no `invoice-mismatch` or `outcome-unknown` in the /admin diagnostics.
