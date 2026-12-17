- [ ] In development: Finish the gossip setup from PR #8. It is live and tested: MSP podpings reach Hive and the podping gossip network, and a deploy keeps the same key.
  - [ ] Ask the musicindex.org gossip-watcher operator whether their watcher saw the test podping: 2026-11-05 23:59 UTC, `TFT-music-playlist.xml`, sender `0f9516b8`. If their watcher filters on trusted publishers, ask them to add the pubkey `0f9516b8034bf448ec1f15e705fcd072e05ca5c405357d5e4a92b171c1af5d24`. Then tell Claude the answer.
  - [ ] When the podping.cloud team answers your question, tell Claude. Their answer decides between trusting MSP's gossip key, a podping.cloud token for MSP, or no change.

- [ ] Before merge: #18 Wavlake relay listener (stablekraft refresh + one podping per changed album). The review gate escalated it: the PR is a draft with the label `hold`. The gate comment on #18 lists the points.
  - [ ] Decide whether the consumer may take the new runtime package `@noble/curves` 2.5.0 (with `@noble/hashes` 2.5.0). It checks the signatures of the Wavlake album events.
  - [ ] Confirm the two points in the gate comment: automatic Hive podpings by the MSP account from Wavlake relay events (guards: 1 per album an hour, 30 an hour, none below 50 % Resource Credits, switch `CONSUMER_WAVLAKE_PODPING=false`), and no Wavlake key to pin (each artist signs with an own key).
  - [ ] If yes: remove the `hold` label, mark the PR ready and merge it, or tell Claude to do it. The merge deploys both Railway services.
