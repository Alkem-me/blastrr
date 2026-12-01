function calculateCryptoMargin(units, price, leverage) {
  const positionUnits = Number(units);
  const executionPrice = Number(price);
  const leverageValue = Number(leverage);
  if (![positionUnits, executionPrice, leverageValue].every(Number.isFinite) ||
      positionUnits <= 0 || executionPrice <= 0 || leverageValue <= 0) {
    throw new Error('Trade units, fill price, or leverage is invalid.');
  }
  const margin = positionUnits * executionPrice / leverageValue;
  if (!Number.isFinite(margin) || margin <= 0) {
    throw new Error('Unable to calculate required trade margin.');
  }
  return margin;
}

function summarizeOpenPositions(trades) {
  const positions = new Map();
  for (const trade of trades || []) {
    if (trade.status !== 'OPEN') continue;
    const units = Number(trade.remaining_units ?? trade.units);
    const entryPrice = Number(trade.entry_price);
    const margin = Number(trade.remaining_size_usd ?? trade.size_usd);
    if (!Number.isFinite(units) || units <= 0 ||
        !Number.isFinite(entryPrice) || entryPrice <= 0 ||
        !Number.isFinite(margin) || margin < 0 ||
        !['BUY', 'SELL'].includes(trade.side)) continue;
    const key = `${trade.account_id}:${trade.symbol}:${trade.side}`;
    let position = positions.get(key);
    if (!position) {
      position = {
        account_id: trade.account_id,
        symbol: trade.symbol,
        market_type: trade.market_type,
        side: trade.side,
        units: 0,
        margin_used: 0,
        entry_value: 0,
        live_pnl: 0,
        trade_ids: []
      };
      positions.set(key, position);
    }
    position.units += units;
    position.margin_used += margin;
    position.entry_value += units * entryPrice;
    position.live_pnl += Number(trade.live_pnl) || 0;
    position.trade_ids.push(trade.id);
  }
  return [...positions.values()].map(position => ({
    ...position,
    entry_price: position.entry_value / position.units
  }));
}

function mergeTradeUpdateValues(trade, changes = {}) {
  const isPending = trade.status === 'PENDING';
  return {
    mode: changes.sl_tp_mode ?? trade.sl_tp_mode ?? (trade.market_type === 'FOREX' ? 'pips' : 'price'),
    trigger_price: isPending ? Number(changes.trigger_price ?? trade.trigger_price) : null,
    sl: Object.hasOwn(changes, 'sl') ? changes.sl : trade.sl,
    tp: Object.hasOwn(changes, 'tp') ? changes.tp : trade.tp,
    sl_amount: Object.hasOwn(changes, 'sl_amount') ? changes.sl_amount : trade.sl_amount,
    tp_amount: Object.hasOwn(changes, 'tp_amount') ? changes.tp_amount : trade.tp_amount
  };
}

function planFifoNetting(incomingUnits, opposingFills) {
  const requestedUnits = Number(incomingUnits);
  if (!Number.isFinite(requestedUnits) || requestedUnits <= 0) {
    throw new Error('Incoming trade units must be positive.');
  }
  const fills = [...(opposingFills || [])]
    .filter(fill => fill.status === 'OPEN')
    .sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)) ||
      String(a.id).localeCompare(String(b.id)));
  let remainingUnits = requestedUnits;
  const allocations = [];
  for (const fill of fills) {
    if (remainingUnits <= 0) break;
    const openUnits = Number(fill.remaining_units ?? fill.units);
    if (!Number.isFinite(openUnits) || openUnits <= 0) continue;
    const unitsToClose = Math.min(remainingUnits, openUnits);
    allocations.push({ trade_id: fill.id, units: unitsToClose, open_units: openUnits });
    remainingUnits -= unitsToClose;
  }
  const matchedUnits = requestedUnits - remainingUnits;
  return { requested_units: requestedUnits, matched_units: matchedUnits, remaining_units: remainingUnits, allocations };
}

function calculateFifoNettingSettlement({
  incomingUnits,
  incomingMargin,
  opposingFills,
  executionPrice,
  calculatePnl
}) {
  const plan = planFifoNetting(incomingUnits, opposingFills);
  const margin = Number(incomingMargin);
  const price = Number(executionPrice);
  if (!Number.isFinite(margin) || margin <= 0 ||
      !Number.isFinite(price) || price <= 0 ||
      typeof calculatePnl !== 'function') {
    throw new Error('Netting margin, execution price, or PnL calculator is invalid.');
  }
  const fillsById = new Map((opposingFills || []).map(fill => [String(fill.id), fill]));
  const allocations = plan.allocations.map(allocation => {
    const fill = fillsById.get(String(allocation.trade_id));
    if (!fill) throw new Error('An opposing fill is unavailable for netting.');
    const remainingMargin = Number(fill.remaining_size_usd ?? fill.size_usd);
    if (!Number.isFinite(remainingMargin) || remainingMargin < 0) {
      throw new Error('An opposing fill has invalid remaining margin.');
    }
    const marginReleased = remainingMargin * allocation.units / allocation.open_units;
    const remainingUnits = Math.max(0, allocation.open_units - allocation.units);
    const pnl = Number(calculatePnl({ ...fill, units: allocation.units, remaining_units: null }, price));
    if (!Number.isFinite(pnl)) throw new Error('Unable to calculate realized PnL for a netted fill.');
    return {
      ...allocation,
      pnl,
      margin_released: marginReleased,
      remaining_units: remainingUnits,
      remaining_margin: Math.max(0, remainingMargin - marginReleased),
      closed: remainingUnits <= 1e-12
    };
  });
  const incomingMarginRefund = margin * plan.matched_units / plan.requested_units;
  return {
    ...plan,
    incoming_margin_refund: incomingMarginRefund,
    remaining_margin: Math.max(0, margin - incomingMarginRefund),
    realized_pnl: allocations.reduce((total, allocation) => total + allocation.pnl, 0),
    allocations
  };
}

function resolveStopTargetPrices({
  executionPrice,
  units,
  side,
  mode = 'price',
  sl = null,
  tp = null,
  slAmount = null,
  tpAmount = null
}) {
  const entry = Number(executionPrice);
  const positionUnits = Number(units);
  if (!Number.isFinite(entry) || entry <= 0 ||
      !Number.isFinite(positionUnits) || positionUnits <= 0 ||
      !['BUY', 'SELL'].includes(side) ||
      !['price', 'amount'].includes(mode)) {
    throw new Error('Trade price, size, side, or stop mode is invalid.');
  }

  let stopLoss = sl == null ? null : Number(sl);
  let takeProfit = tp == null ? null : Number(tp);
  if (mode === 'amount') {
    const loss = slAmount == null ? null : Number(slAmount);
    const profit = tpAmount == null ? null : Number(tpAmount);
    if ((loss != null && (!Number.isFinite(loss) || loss <= 0)) ||
        (profit != null && (!Number.isFinite(profit) || profit <= 0))) {
      throw new Error('SL/TP dollar amounts must be positive.');
    }
    stopLoss = loss == null ? null : entry + (side === 'BUY' ? -1 : 1) * (loss / positionUnits);
    takeProfit = profit == null ? null : entry + (side === 'BUY' ? 1 : -1) * (profit / positionUnits);
  }

  if ((stopLoss != null && (!Number.isFinite(stopLoss) || stopLoss <= 0)) ||
      (takeProfit != null && (!Number.isFinite(takeProfit) || takeProfit <= 0))) {
    throw new Error('SL/TP amounts must resolve to positive, finite trigger prices.');
  }

  return { sl: stopLoss, tp: takeProfit };
}

function getTriggeredExitPrice({ price, side, sl = null, tp = null }) {
  const marketPrice = Number(price);
  if (!Number.isFinite(marketPrice) || marketPrice <= 0 || !['BUY', 'SELL'].includes(side)) return null;
  const stopLoss = sl == null ? null : Number(sl);
  const takeProfit = tp == null ? null : Number(tp);
  if ((stopLoss != null && (!Number.isFinite(stopLoss) || stopLoss <= 0)) ||
      (takeProfit != null && (!Number.isFinite(takeProfit) || takeProfit <= 0))) return null;

  if (side === 'BUY') {
    if (stopLoss != null && marketPrice <= stopLoss) return stopLoss;
    if (takeProfit != null && marketPrice >= takeProfit) return takeProfit;
  } else {
    if (stopLoss != null && marketPrice >= stopLoss) return stopLoss;
    if (takeProfit != null && marketPrice <= takeProfit) return takeProfit;
  }
  return null;
}

module.exports = {
  calculateCryptoMargin,
  calculateFifoNettingSettlement,
  getTriggeredExitPrice,
  mergeTradeUpdateValues,
  planFifoNetting,
  resolveStopTargetPrices,
  summarizeOpenPositions
};
