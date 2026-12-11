const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {
  buildTradeLevelRemovalPayload,
  buildTradeUpdatePayload,
  createTradeOverlayCloseState,
  findOpenTradeForOverlay,
  formatTradeOverlayPriceLabel,
  mirrorTradeProtectionPrices
} = require('../public/js/tradeOverlayRules');
const appHtml = fs.readFileSync('public/app.html', 'utf8');
const appJs = fs.readFileSync('public/js/app.js', 'utf8');
const appCss = fs.readFileSync('public/css/app.css', 'utf8');
const cryptoMarkets = JSON.parse(fs.readFileSync('public/config/markets.json', 'utf8'));

test('trade overlay edit rules load before the terminal application', () => {
  assert.ok(appHtml.indexOf('/js/tradeOverlayRules.js') < appHtml.indexOf('/js/app.js'));
});

test('dragging a pending entry updates only its trigger price', () => {
  assert.deepEqual(buildTradeUpdatePayload('trade-1', 'trigger_price', 102.5), {
    trade_id: 'trade-1',
    trigger_price: 102.5
  });
});

test('dragging a protection level switches to explicit price mode', () => {
  assert.deepEqual(buildTradeUpdatePayload('trade-2', 'sl', 98.25), {
    trade_id: 'trade-2',
    sl_tp_mode: 'price',
    sl: 98.25
  });
  assert.deepEqual(buildTradeUpdatePayload('trade-2', 'tp', 106), {
    trade_id: 'trade-2',
    sl_tp_mode: 'price',
    tp: 106
  });
});

test('removing a chart protection level clears only the selected SL or TP', () => {
  assert.deepEqual(buildTradeLevelRemovalPayload('trade-3', 'sl'), {
    trade_id: 'trade-3',
    sl_tp_mode: 'price',
    sl: null
  });
  assert.deepEqual(buildTradeLevelRemovalPayload('trade-3', 'tp'), {
    trade_id: 'trade-3',
    sl_tp_mode: 'price',
    tp: null
  });
  assert.throws(() => buildTradeLevelRemovalPayload('', 'sl'), /invalid/i);
  assert.throws(() => buildTradeLevelRemovalPayload('trade-3', 'entry'), /invalid/i);
});

test('switching a price-based limit side mirrors SL and TP around the entry', () => {
  assert.deepEqual(mirrorTradeProtectionPrices(100, 95, 110), { sl: 105, tp: 90 });
  assert.deepEqual(mirrorTradeProtectionPrices(1.25, null, 1.3), { sl: null, tp: 1.2 });
  assert.throws(() => mirrorTradeProtectionPrices(100, 250, null), /cannot be mirrored/i);
});

test('trade chart edits reject invalid identities, fields, and prices', () => {
  for (const [tradeId, field, price] of [
    ['', 'sl', 100],
    ['trade-1', 'entry', 100],
    ['trade-1', 'tp', 0],
    ['trade-1', 'sl', Number.NaN],
    ['trade-1', 'tp', Infinity]
  ]) {
    assert.throws(() => buildTradeUpdatePayload(tradeId, field, price), /invalid/i);
  }
});

test('crypto overlay prices stay neat when config omits asset class, while Forex respects pip precision', () => {
  const btcMarket = cryptoMarkets.find(market => market.pair === 'BTCUSDT');
  assert.ok(btcMarket);
  assert.equal(formatTradeOverlayPriceLabel(61532.95621825, btcMarket, 'en-US'), '61,532.96');
  assert.equal(formatTradeOverlayPriceLabel(60512.96378176, btcMarket, 'en-US'), '60,512.96');
  assert.equal(formatTradeOverlayPriceLabel(0.00012345678, { type: 'SPOT' }, 'en-US'), '0.0001234568');
  assert.equal(formatTradeOverlayPriceLabel(1.23456789, { asset_class: 'FOREX', pip_size: 0.0001 }, 'en-US'), '1.23457');
});

test('entry overlay close action only resolves an open trade with the selected identity', () => {
  const trades = [
    { id: 'open-1', status: 'OPEN' },
    { id: 'pending-1', status: 'PENDING' }
  ];
  assert.equal(findOpenTradeForOverlay(trades, 'open-1'), trades[0]);
  assert.equal(findOpenTradeForOverlay(trades, 'pending-1'), null);
  assert.equal(findOpenTradeForOverlay(trades, 'other'), null);
  assert.match(appJs, /data-close-trade-id/);
  assert.match(appJs, /closeTradeFromOverlay\(closeTarget\.dataset\.closeTradeId\)/);
  assert.match(appJs, /closeTrade\(String\(trade\.id\), currentPrice\)/);
  assert.match(appJs, /live-market-trade-line\$\{showCloseControl \? ' is-closeable-entry'/);
  assert.match(appCss, /\.live-market-trade-line\.is-closeable-entry:hover \+ \.live-market-trade-label\.is-entry/);
  assert.match(appJs, /liveMarketTradeSvg\.addEventListener\('pointerover'/);
  assert.match(appJs, /host\.addEventListener\('pointerleave'/);
  assert.match(appJs, /liveMarketTradeSvg\.addEventListener\('focusin'/);
  assert.match(appJs, /tradeOverlayCloseState\.shouldShow\(tradeId\)/);
  assert.match(appJs, /target\.focus\(\{ preventScroll: true \}\)/);
  assert.match(appCss, /\.live-market-trade-label\.is-close-control-active \.live-market-trade-close-control/);
  assert.match(appCss, /\.live-market-trade-label:hover \.live-market-trade-close-control/);
});

test('open SL and TP labels expose accessible remove actions and refresh the trade', () => {
  assert.match(appJs, /function removeTradeProtectionFromOverlay\(tradeId, field\)/);
  assert.match(appJs, /buildTradeLevelRemovalPayload\(String\(trade\.id\), field\)/);
  assert.match(appJs, /data-remove-trade-level/);
  assert.match(appJs, /removeTradeProtectionFromOverlay\(\s*removeLevelTarget\.dataset\.tradeId,\s*removeLevelTarget\.dataset\.removeTradeLevel/);
  assert.match(appJs, /Remove \$\{field\.toUpperCase\(\)\}/);
  assert.match(appJs, /data-trade-overlay-focus/);
  assert.match(appJs, /liveMarketTradeSvg\.addEventListener\('keydown'/);
  assert.match(appCss, /\.live-market-trade-line\.is-actionable-level:hover \+ \.live-market-trade-label/);
  assert.match(appCss, /\.live-market-trade-label:focus-within \.live-market-trade-close-control/);
});

test('open trade entry labels show only live PnL with color on the value text', () => {
  assert.match(appJs, /const entryCaption = isPending\s*\?[\s\S]*?: activePnl == null \? '—' : formatTradeOverlayPnl\(activePnl\)/);
  assert.match(appJs, /const showPnlOnly = field === 'entry' && showCloseControl/);
  assert.match(appJs, /text\.classList\.add\('live-market-trade-pnl'\)/);
  assert.match(appJs, /labelPnl > 0\) text\.classList\.add\('is-positive'\)/);
  assert.match(appJs, /labelPnl < 0\) text\.classList\.add\('is-negative'\)/);
  assert.match(appCss, /\.live-market-trade-label \.live-market-trade-pnl \{ font-size: 11px; font-weight: 800; \}/);
  assert.match(appCss, /\.live-market-trade-label \.live-market-trade-pnl\.is-positive \{ fill: #34d399; \}/);
  assert.match(appCss, /\.live-market-trade-label \.live-market-trade-pnl\.is-negative \{ fill: #ef4444; \}/);
});

test('close control hover and keyboard focus persist across overlay refreshes', () => {
  const state = createTradeOverlayCloseState();
  const openTrade = { id: 'open-1', status: 'OPEN' };

  assert.equal(state.pointerEnter(openTrade.id), true);
  for (let quoteUpdate = 0; quoteUpdate < 5; quoteUpdate += 1) {
    state.reconcileOpenTrades([openTrade]);
    assert.equal(state.shouldShow(openTrade.id), true);
  }
  assert.equal(state.pointerEnter(openTrade.id), false);
  assert.equal(state.shouldShow(openTrade.id), true);
  assert.equal(state.pointerLeave(), true);
  assert.equal(state.shouldShow(openTrade.id), false);

  state.focus(openTrade.id, 'close');
  state.reconcileOpenTrades([openTrade]);
  assert.deepEqual(state.getFocusedTarget(), { tradeId: openTrade.id, target: 'close' });
  assert.equal(state.shouldShow(openTrade.id), true);
  assert.equal(state.focus(openTrade.id, 'remove-sl'), true);
  assert.deepEqual(state.getFocusedTarget(), { tradeId: openTrade.id, target: 'remove-sl' });
  state.reconcileOpenTrades([{ id: openTrade.id, status: 'CLOSED' }]);
  assert.equal(state.getFocusedTarget(), null);
  assert.equal(state.shouldShow(openTrade.id), false);
});
