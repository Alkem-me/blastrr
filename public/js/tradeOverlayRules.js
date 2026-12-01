(function(root, factory) {
    const rules = factory();
    if (typeof module === 'object' && module.exports) module.exports = rules;
    else root.TradeOverlayRules = rules;
})(globalThis, function() {
    function normalizeTradeId(tradeId) {
        return tradeId == null || tradeId === '' ? null : String(tradeId);
    }

    function createTradeOverlayCloseState() {
        let pointerTradeId = null;
        let focusedTarget = null;

        return {
            pointerEnter(tradeId) {
                const normalizedId = normalizeTradeId(tradeId);
                if (!normalizedId || pointerTradeId === normalizedId) return false;
                pointerTradeId = normalizedId;
                return true;
            },
            pointerLeave() {
                const hadPointerTarget = pointerTradeId != null;
                pointerTradeId = null;
                return hadPointerTarget;
            },
            focus(tradeId, target) {
                const normalizedId = normalizeTradeId(tradeId);
                if (!normalizedId || !['entry', 'close'].includes(target)) return;
                focusedTarget = { tradeId: normalizedId, target };
            },
            clearFocus() {
                focusedTarget = null;
            },
            getFocusedTarget() {
                return focusedTarget ? { ...focusedTarget } : null;
            },
            shouldShow(tradeId) {
                const normalizedId = normalizeTradeId(tradeId);
                return normalizedId != null &&
                    (pointerTradeId === normalizedId || focusedTarget?.tradeId === normalizedId);
            },
            reconcileOpenTrades(trades) {
                const openTradeIds = new Set((Array.isArray(trades) ? trades : [])
                    .filter(trade => trade?.status === 'OPEN' && trade.id != null)
                    .map(trade => String(trade.id)));
                if (pointerTradeId && !openTradeIds.has(pointerTradeId)) pointerTradeId = null;
                if (focusedTarget && !openTradeIds.has(focusedTarget.tradeId)) focusedTarget = null;
            }
        };
    }

    function findOpenTradeForOverlay(trades, tradeId) {
        if (tradeId == null) return null;
        return (Array.isArray(trades) ? trades : []).find(trade =>
            trade?.status === 'OPEN' && String(trade.id) === String(tradeId)
        ) || null;
    }

    function formatTradeOverlayPriceLabel(price, market, locale) {
        const pipSize = Number(market?.pip_size);
        const isForex = market?.asset_class === 'FOREX';
        const options = isForex && Number.isFinite(pipSize) && pipSize > 0
            ? { maximumFractionDigits: Math.min(8, Math.ceil(-Math.log10(pipSize)) + 1) }
            : { maximumSignificantDigits: 7 };
        return Number(price).toLocaleString(locale, options);
    }

    function buildTradeUpdatePayload(tradeId, field, price) {
        const value = Number(price);
        if (typeof tradeId !== 'string' || !tradeId ||
            !Number.isFinite(value) || value <= 0 ||
            !['trigger_price', 'sl', 'tp'].includes(field)) {
            throw new Error('Trade ID, edit field, or price is invalid.');
        }
        if (field === 'trigger_price') return { trade_id: tradeId, trigger_price: value };
        return { trade_id: tradeId, sl_tp_mode: 'price', [field]: value };
    }

    return {
        buildTradeUpdatePayload,
        createTradeOverlayCloseState,
        findOpenTradeForOverlay,
        formatTradeOverlayPriceLabel
    };
});
