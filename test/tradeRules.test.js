const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {
  calculateCryptoMargin,
  calculateFifoNettingSettlement,
  getTriggeredExitPrice,
  mergeTradeUpdateValues,
  planFifoNetting,
  resolveStopTargetPrices,
  summarizeOpenPositions
} = require('../tradeRules');
const serverJs = fs.readFileSync('server.js', 'utf8');
const appHtml = fs.readFileSync('public/app.html', 'utf8');
const appJs = fs.readFileSync('public/js/app.js', 'utf8');
const appCss = fs.readFileSync('public/css/app.css', 'utf8');

test('dollar SL/TP amounts resolve to execution-price triggers for long positions', () => {
  const levels = resolveStopTargetPrices({
    executionPrice: 100,
    units: 20,
    side: 'BUY',
    mode: 'amount',
    slAmount: 500,
    tpAmount: 1000
  });

  assert.deepEqual(levels, { sl: 75, tp: 150 });
});

test('dollar SL/TP amounts resolve to execution-price triggers for short positions', () => {
  const levels = resolveStopTargetPrices({
    executionPrice: 100,
    units: 20,
    side: 'SELL',
    mode: 'amount',
    slAmount: 500,
    tpAmount: 1000
  });

  assert.deepEqual(levels, { sl: 125, tp: 50 });
});

test('screenshot short trade levels represent equal $500 exits and the shown live P&L', () => {
  const entry = 61231.99;
  const stop = 61280.8941;
  const target = 61183.0859;
  const current = 61227.09;
  const units = 500 / (stop - entry);
  const levels = resolveStopTargetPrices({
    executionPrice: entry,
    units,
    side: 'SELL',
    mode: 'amount',
    slAmount: 500,
    tpAmount: 500
  });

  assert.ok(Math.abs(levels.sl - stop) < 1e-8);
  assert.ok(Math.abs(levels.tp - target) < 1e-8);
  assert.equal(Number(((entry - current) * units).toFixed(2)), 50.1);
  assert.equal(getTriggeredExitPrice({ price: current, side: 'SELL', ...levels }), null);
  assert.equal(getTriggeredExitPrice({ price: target - 0.01, side: 'SELL', ...levels }), levels.tp);
});

test('amount-based exits use their trigger price instead of a later overshooting quote', () => {
  assert.equal(getTriggeredExitPrice({ price: 140, side: 'BUY', sl: 75, tp: 150 }), null);
  assert.equal(getTriggeredExitPrice({ price: 190, side: 'BUY', sl: 75, tp: 150 }), 150);
  assert.equal(getTriggeredExitPrice({ price: 60, side: 'BUY', sl: 75, tp: 150 }), 75);
  assert.equal(getTriggeredExitPrice({ price: 60, side: 'SELL', sl: 125, tp: 50 }), null);
  assert.equal(getTriggeredExitPrice({ price: 20, side: 'SELL', sl: 125, tp: 50 }), 50);
  assert.equal(getTriggeredExitPrice({ price: 140, side: 'SELL', sl: 125, tp: 50 }), 125);
  assert.match(serverJs, /SELECT t\.id, t\.symbol, t\.side, t\.sl, t\.tp, t\.sl_tp_mode, a\.wallet_address/);
  assert.match(serverJs, /trade\.sl_tp_mode === 'amount' \? exitPrice : null/);
  assert.match(serverJs, /const overridePrice = Number\(options\.exitPrice\)/);
  assert.match(serverJs, /Number\.isFinite\(overridePrice\) && overridePrice > 0\s+\? Promise\.resolve\(\{ value: overridePrice \}\)/);
  assert.match(serverJs, /\}, \{ exitPrice: trade\.exitPrice \}\);/);
});

test('amount mode supports optional individual stop and target values', () => {
  assert.deepEqual(resolveStopTargetPrices({
    executionPrice: 100,
    units: 20,
    side: 'BUY',
    mode: 'amount',
    tpAmount: 1000
  }), { sl: null, tp: 150 });
});

test('price mode preserves explicit positive trigger prices on either side of entry', () => {
  assert.deepEqual(resolveStopTargetPrices({
    executionPrice: 100,
    units: 20,
    side: 'BUY',
    mode: 'price',
    sl: 90,
    tp: 120
  }), { sl: 90, tp: 120 });
  assert.deepEqual(resolveStopTargetPrices({
    executionPrice: 100,
    units: 20,
    side: 'BUY',
    mode: 'price',
    sl: 110
  }), { sl: 110, tp: null });
});

test('a dollar stop that implies a non-positive trigger price is rejected', () => {
  assert.throws(() => resolveStopTargetPrices({
    executionPrice: 100,
    units: 10,
    side: 'BUY',
    mode: 'amount',
    slAmount: 1000
  }), /positive, finite trigger prices/);
});

test('limit-fill dollar exits are recalculated using the actual fill and fixed units', () => {
  const fillPrice = 105;
  const units = 20;
  const levels = resolveStopTargetPrices({
    executionPrice: fillPrice,
    units,
    side: 'BUY',
    mode: 'amount',
    slAmount: 500,
    tpAmount: 1000
  });

  assert.equal((levels.sl - fillPrice) * units, -500);
  assert.equal((levels.tp - fillPrice) * units, 1000);
  const insert = serverJs.slice(serverJs.indexOf('INSERT INTO trades'), serverJs.indexOf('insertErr =>', serverJs.indexOf('INSERT INTO trades')));
  assert.match(insert, /sl_tp_mode, sl_amount, tp_amount/);
  assert.match(insert, /order\.sl_tp_mode === 'amount' \? order\.sl_amount : null/);
  const fill = serverJs.slice(serverJs.indexOf('function settlePendingLimitOrder'), serverJs.indexOf('function checkPendingLimitOrders'));
  assert.match(fill, /mode: 'amount'/);
  assert.match(fill, /UPDATE trades SET status = 'OPEN', entry_price = \?, size_usd = \?, units = \?, sl = \?, tp = \?/);
});

test('crypto limit fills keep units and adjust margin to preserve configured leverage', () => {
  const units = 20;
  assert.equal(calculateCryptoMargin(units, 100, 5), 400);
  assert.equal(calculateCryptoMargin(units, 105, 5), 420);
  assert.throws(() => calculateCryptoMargin(units, 0, 5), /fill price/);
});

test('open fill rows aggregate to a unit-weighted position summary', () => {
  const [position] = summarizeOpenPositions([
    { id: 'one', account_id: 'a', symbol: 'BTC/USDT', market_type: 'CRYPTO', side: 'BUY', status: 'OPEN', units: 2, entry_price: 100, size_usd: 20 },
    { id: 'two', account_id: 'a', symbol: 'BTC/USDT', market_type: 'CRYPTO', side: 'BUY', status: 'OPEN', units: 6, entry_price: 120, size_usd: 60 },
    { id: 'pending', account_id: 'a', symbol: 'BTC/USDT', market_type: 'CRYPTO', side: 'BUY', status: 'PENDING', units: 100, entry_price: 80, size_usd: 100 }
  ]);
  assert.equal(position.units, 8);
  assert.equal(position.margin_used, 80);
  assert.equal(position.entry_price, 115);
  assert.deepEqual(position.trade_ids, ['one', 'two']);
});

test('opposing fills consume open lots FIFO and leave any reversal remainder', () => {
  const plan = planFifoNetting(7, [
    { id: 'newer', status: 'OPEN', created_at: '2026-01-02', units: 4 },
    { id: 'oldest', status: 'OPEN', created_at: '2026-01-01', units: 3 },
    { id: 'closed', status: 'CLOSED', created_at: '2025-12-31', units: 99 }
  ]);
  assert.deepEqual(plan, {
    requested_units: 7,
    matched_units: 7,
    remaining_units: 0,
    allocations: [
      { trade_id: 'oldest', units: 3, open_units: 3 },
      { trade_id: 'newer', units: 4, open_units: 4 }
    ]
  });
  assert.deepEqual(planFifoNetting(9, [{ id: 'oldest', status: 'OPEN', created_at: '2026-01-01', units: 3 }]), {
    requested_units: 9,
    matched_units: 3,
    remaining_units: 6,
    allocations: [{ trade_id: 'oldest', units: 3, open_units: 3 }]
  });
});

test('FIFO settlement returns proportional margin and realizes PnL for matched fill units', () => {
  const settlement = calculateFifoNettingSettlement({
    incomingUnits: 3,
    incomingMargin: 60,
    executionPrice: 110,
    opposingFills: [{
      id: 'long-lot',
      status: 'OPEN',
      created_at: '2026-01-01',
      side: 'BUY',
      entry_price: 100,
      units: 2,
      size_usd: 40
    }],
    calculatePnl: (fill, price) => (price - fill.entry_price) * fill.units
  });
  assert.equal(settlement.matched_units, 2);
  assert.equal(settlement.remaining_units, 1);
  assert.equal(settlement.incoming_margin_refund, 40);
  assert.equal(settlement.remaining_margin, 20);
  assert.equal(settlement.realized_pnl, 20);
  assert.deepEqual(settlement.allocations[0], {
    trade_id: 'long-lot',
    units: 2,
    open_units: 2,
    pnl: 20,
    margin_released: 40,
    remaining_units: 0,
    remaining_margin: 0,
    closed: true
  });
});

test('partially netted fills keep realized PnL in the displayed position total', () => {
  assert.match(serverJs, /unrealized_pnl: unrealizedPnl,[\s\S]*?live_pnl: Number\(trade\.pnl \|\| 0\) \+ unrealizedPnl/);
  assert.match(appJs, /const pnl = Number\(trade\.pnl \|\| 0\)\s+\+ priceDiff \* Number\(trade\.remaining_units \?\? trade\.units\) \* quoteToUsdRate/);
});

test('partial trade updates preserve omitted values and explicit null clears one level', () => {
  const trade = {
    status: 'PENDING',
    market_type: 'CRYPTO',
    sl_tp_mode: 'price',
    trigger_price: 100,
    sl: 90,
    tp: 120,
    sl_amount: null,
    tp_amount: null
  };
  assert.deepEqual(mergeTradeUpdateValues(trade, { tp: 125 }), {
    mode: 'price',
    trigger_price: 100,
    sl: 90,
    tp: 125,
    sl_amount: null,
    tp_amount: null
  });
  assert.equal(mergeTradeUpdateValues(trade, { sl: null }).sl, null);
});

test('order terminal exposes and submits the dollar amount mode', () => {
  assert.match(appHtml, /id="order-sl-tp-amount-mode"/);
  assert.match(appHtml, /Use dollar P&amp;L for SL\/TP/);
  assert.match(appJs, /sl_tp_mode: amountMode \? 'amount' : isForex && !draftUsesPriceStops \? 'pips' : 'price'/);
  assert.match(appJs, /sl_amount: amountMode \? sl : null/);
  assert.match(appJs, /tp_amount: amountMode \? tp : null/);
  assert.match(serverJs, /resolveStopTargetPrices\(\{/);
  assert.match(serverJs, /mode: slTpMode/);
});

test('order entry keeps the protection toggle compact and hides liquidation details at spot leverage', () => {
  assert.match(appCss, /\.order-card \.form-group \.order-protection-toggle input \{[^}]*width: 16px[^}]*height: 16px/);
  assert.match(appHtml, /id="order-liquidation-metric" class="order-metric order-metric-risk" hidden/);
  assert.match(appJs, /liquidationMetric\.hidden = Number\(val\) <= 1/);
  assert.match(appJs, /orderMetrics\.classList\.toggle\('is-leveraged', Number\(val\) > 1\)/);
});
