const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const TradeOverlayRules = require('../public/js/tradeOverlayRules');

const appJs = fs.readFileSync('public/js/app.js', 'utf8');

test('compressed buy trade labels remain ordered TP, entry, then SL', () => {
  const positions = TradeOverlayRules.layoutTradeOverlayLabelPositions([
    { field: 'entry', y: 120 },
    { field: 'sl', y: 121 },
    { field: 'tp', y: 119 }
  ], 'BUY', 300);

  assert.ok(positions.tp < positions.entry);
  assert.ok(positions.entry < positions.sl);
  assert.equal(positions.entry - positions.tp, 21);
  assert.equal(positions.sl - positions.entry, 21);
});

test('compressed sell trade labels remain ordered SL, entry, then TP', () => {
  const positions = TradeOverlayRules.layoutTradeOverlayLabelPositions([
    { field: 'entry', y: 120 },
    { field: 'sl', y: 119 },
    { field: 'tp', y: 121 }
  ], 'SELL', 300);

  assert.ok(positions.sl < positions.entry);
  assert.ok(positions.entry < positions.tp);
  assert.equal(positions.entry - positions.sl, 21);
  assert.equal(positions.tp - positions.entry, 21);
});

test('trade label groups avoid existing labels without breaking side ordering', () => {
  const occupied = [150, 171, 192];
  const positions = TradeOverlayRules.layoutTradeOverlayLabelPositions([
    { field: 'entry', y: 160 },
    { field: 'sl', y: 161 },
    { field: 'tp', y: 159 }
  ], 'BUY', 400, occupied);

  assert.ok(positions.tp < positions.entry);
  assert.ok(positions.entry < positions.sl);
  for (const position of Object.values(positions)) {
    assert.ok(occupied.every(previous => Math.abs(position - previous) >= 21));
  }
});

test('chart trade overlays use side-aware layout for open and draft trades', () => {
  const render = appJs.slice(
    appJs.indexOf('function renderChartTradeOverlays(trades)'),
    appJs.indexOf('function onSymbolChanged')
  );
  assert.equal((render.match(/TradeOverlayRules\.layoutTradeOverlayLabelPositions\(/g) || []).length, 2);
  assert.match(render, /labelPositions\[entryField\]/);
  assert.equal((render.match(/\['sl', LIVE_CHART_THEME\.down, 'SL'\]/g) || []).length, 2);
  assert.equal((render.match(/\['tp', LIVE_CHART_THEME\.up, 'TP'\]/g) || []).length, 2);
  assert.match(render, /draftLabelPositions\[field\]/);
});
