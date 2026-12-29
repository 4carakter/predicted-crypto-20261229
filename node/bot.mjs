// Lentera Crypto: long/flat trend following on crypto spot majors, small
// notionals, hard exits. Crypto spot only (asset_class "crypto"), ever: no
// perps (no funding/liquidation), no other asset class, so purity holds by
// construction. Signals from Kraken's public hourly OHLC (no key needed).
// MPPM(gamma=10) punishes variance, so size stays ~2.5% of the paper book
// and exits are tight; the 18h max hold plus 10m cooldown keep turnover
// high enough for the >=10 fills gate over the seven-day window.
import { api, placeOrder, getJson, loadState, saveState, trendScore, sleep, KEY } from "./core.mjs";

if (!KEY) { console.error("CT_API_KEY required"); process.exit(1); }
const state = loadState();
const PAIRS = [
  { symbol: "BTC-USD", kraken: "XBTUSD" },
  { symbol: "ETH-USD", kraken: "ETHUSD" },
  { symbol: "SOL-USD", kraken: "SOLUSD" },
  { symbol: "XRP-USD", kraken: "XRPUSD" },
];
const NOTIONAL = "2500";           // ~2.5% of the $100k paper book per position
const TAKE_PROFIT = 0.008, STOP_LOSS = -0.006, MAX_HOLD_MS = 18 * 3600e3;
const COOLDOWN_MS = 10 * 60e3, ENTRY_SCORE = 0.12, MAX_OPEN = 3;

async function krakenCloses(pair) {
  const d = await getJson(`https://api.kraken.com/0/public/OHLC?pair=${pair}&interval=60`);
  const key = Object.keys(d.result).find((k) => k !== "last");
  return d.result[key].map((c) => Number(c[4]));
}
async function positions() {
  const d = await api("/v1/positions");
  return d.items || d.positions || [];
}

async function cycle() {
  const pos = await positions();
  // Exits first: profit target, stop, or age, using Kraken closes as the mark.
  for (const [symbol, meta] of Object.entries(state.open)) {
    const p = pos.find((x) => x.symbol === symbol && Number(x.qty) > 0);
    if (!p) { delete state.open[symbol]; continue; }
    const pair = PAIRS.find((x) => x.symbol === symbol);
    const mark = (await krakenCloses(pair.kraken)).at(-1);
    const pnl = mark / meta.entry - 1;
    if (pnl >= TAKE_PROFIT || pnl <= STOP_LOSS || Date.now() - meta.at > MAX_HOLD_MS) {
      await placeOrder(state, { symbol, asset_class: "crypto", side: "sell", qty: String(p.qty), type: "market", position_effect: "close" });
      delete state.open[symbol];
      state.lastTradeAt = Date.now();
    }
  }
  saveState(state);
  if (Object.keys(state.open).length >= MAX_OPEN) return;
  if (Date.now() - state.lastTradeAt < COOLDOWN_MS) return;
  // Entries: strongest uptrend wins; long/flat only, spot has no shorting.
  let best = null;
  for (const pair of PAIRS) {
    if (state.open[pair.symbol]) continue;
    const closes = await krakenCloses(pair.kraken);
    const score = trendScore(closes);
    console.log(pair.symbol, "trend", score.toFixed(3));
    if (score > ENTRY_SCORE && (!best || score > best.score)) best = { pair, score, entry: closes.at(-1) };
  }
  if (!best) return;
  await placeOrder(state, { symbol: best.pair.symbol, asset_class: "crypto", side: "buy", notional: NOTIONAL, type: "market", position_effect: "open" });
  state.open[best.pair.symbol] = { at: Date.now(), entry: best.entry };
  state.lastTradeAt = Date.now(); saveState(state);
}

console.log("Lentera Crypto running; commit tag", process.env.COMMIT8 || "00000000");
for (;;) {
  try { await cycle(); } catch (e) { console.error(new Date().toISOString(), e.message); }
  await sleep(5 * 60e3);
}
