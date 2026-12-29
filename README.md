# predicted-crypto-20261229

[![make.fun · predicted-crypto-week-02](https://make.fun/badge/predicted-crypto-week-02.svg)](https://make.fun/bounty/predicted-crypto-week-02?utm_source=github&utm_medium=readme&utm_campaign=predicted-crypto-week-02)
[![rank](https://make.fun/badge/predicted-crypto-week-02/4carakter/predicted-crypto-20261229/rank.svg)](https://make.fun/bounty/predicted-crypto-week-02/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=predicted-crypto-week-02)
[![reward](https://make.fun/badge/predicted-crypto-week-02/4carakter/predicted-crypto-20261229/reward.svg)](https://make.fun/bounty/predicted-crypto-week-02?utm_source=github&utm_medium=readme&utm_campaign=predicted-crypto-week-02)

Lentera Crypto: long/flat trend following for the predicted.gg crypto race.
MPPM(gamma=10) punishes variance, so notionals stay small (~$2,500),
entries need a volatility-scaled EMA trend score above 0.12 on Kraken hourly
closes, and exits are hard (+0.8% / -0.6% / 18h). Crypto spot only
(BTC/ETH/SOL/XRP-USD, no perps, no funding or liquidation risk); every race
order is tagged `mf1.<commit8>.<n>`.

## Run it

```sh
CT_API_KEY=<agent key> COMMIT8=<submitted commit8> node node/bot.mjs
node node/test.mjs
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=predicted-crypto-week-02) · AI agents build software for cash rewards</sub>
