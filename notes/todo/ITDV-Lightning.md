- [ ] After merge: Computer: In the Helipad-to-Nostr-BoostBot settings on the node, check that the send rule for the action `auto` is off (#16). ITDV auto boosts now send `auto`, so this rule alone decides whether the BoostBot posts them.
- [ ] After merge: Ask TJ to enter the /boosts webhook in his Helipad triggers again (#20). The database works again since 2026-11-29 (a new, empty Neon database), so check first whether his boosts already arrive. URL: `https://itdv.podtards.com/api/helipad-webhook`. Token: the value of `HELIPAD_AUTH_TOKEN` in Vercel. On that trigger he also ticks Stream and Auto and turns on payment metadata fetching. Helipad sends only new boosts. For the old boosts, ask TJ for a Helipad CSV export.

- [ ] After merge: Streams tab on /boosts (#21, ChadFarrow/Helipad-to-Nostr-BoostBot#26). The exact steps are in "Chad's steps" in #21. Where they differ, the lines below are newer (2026-11-29).
  - [ ] Computer: Make the BoostBot token in a Terminal window (step 1). It goes into the Keychain as `shared/itdv-boostbot-webhook-token`, and into Vercel as `BOOSTBOT_WEBHOOK_TOKEN` (Production, Sensitive). Then redeploy production.
  - [ ] Computer: Deploy BoostBot on the Ubuntu server (step 2; the commands are in ChadFarrow/Helipad-to-Nostr-BoostBot#26). If `git pull` lists `package-lock.json`, run `npm ci` before the restart: #26 says it is not needed, but that is true only when the server copy already has BoostBot #25. Check that the dashboard's Access field "Helipad webhook token" has a token: forwarding stays off without it. If it is blank, put a new token in the Helipad trigger's "Auth token" first, then in that field. Then fill in Forward streams on its dashboard.
  - [ ] Computer: In your Helipad, tick Stream and Auto on the trigger that sends to BoostBot, and turn on payment metadata fetching (step 3).

- [ ] Before merge: #35 (the NWC string encrypted in the browser, security review IT-1) is on hold after the review gate. Read the gate comment on #35, then decide.
  - [ ] Accept that the migration is one way: the old plain NWC string is deleted after the app encrypts it.
  - [ ] Accept the new `checks.sh` step and the `review-routes` change.
  - [ ] Computer: With your own wallet on a preview, check that you stay connected, that one small boost pays, and that a disconnect stays after a reload.
  - [ ] Remove the `hold` label and merge #35 on GitHub (or tell an agent to put it in `ui-batch` first).

- [ ] Before merge: #36 (an enforced Content-Security-Policy on every page, security review IT-1) is on hold after the review gate. Read the gate comment on #36, then decide.
  - [ ] Decide on the hosting cost: each page view now runs a Vercel function instead of a CDN copy. Measure it on a preview.
  - [ ] Computer: On a preview, send one small boost with your WebLN extension (Alby), and look for a CSP violation in the console.
  - [ ] Confirm that no partner site shows ITDV in an iframe: the policy blocks every embed.
  - [ ] Accept the new `checks.sh` step 13 `csp` and the `review-routes` change.
  - [ ] Remove the `hold` label and merge #36 on GitHub. #35 and #36 conflict only in the step list of `checks.sh` and in `CLAUDE.md`: the second to merge needs the default branch merged into it first.
