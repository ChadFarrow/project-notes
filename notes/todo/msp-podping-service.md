- [ ] Before merge: Decide on the weekly Wavlake check, #21. It is tested and reviewed, and it waits on `hold`.
  - [ ] Computer: If yes, remove the label `hold` on GitHub, mark the PR ready and merge it before Monday 2026-12-28, 03:00 EST. The first run is then that Monday, with up to 30 podpings. No Railway setting is necessary. Then tell Claude to look at the deploy.

- [ ] In development: Finish the gossip setup from PR #8. It is live and tested: MSP podpings reach Hive and the podping gossip network, and a deploy keeps the same key.
  - [ ] Ask the musicindex.org gossip-watcher operator whether their watcher saw the test podping: 2026-11-05 23:59 UTC, `TFT-music-playlist.xml`, sender `0f9516b8`. If their watcher filters on trusted publishers, ask them to add the pubkey `0f9516b8034bf448ec1f15e705fcd072e05ca5c405357d5e4a92b171c1af5d24`. Then tell Claude the answer.
  - [ ] When the podping.cloud team answers your question, tell Claude. Their answer decides between trusting MSP's gossip key, a podping.cloud token for MSP, or no change.
