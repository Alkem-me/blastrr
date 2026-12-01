(function(root, factory) {
    const rules = factory();
    if (typeof module === 'object' && module.exports) module.exports = rules;
    else root.TradeOverlayRules = rules;
})(globalThis, function() {
    function findOpenTradeForOverlay(trades, tradeId) {
        if (tradeId == null) return null;
        return (Array.isArray(trades) ? trades : []).find(trade =>
            trade?.status === 'OPEN' && String(trade.id) === String(tradeId)
        ) || null;
    }

    function formatTradeOverlayPriceLabel(price, market, locale) {
        const pipSize = Number(market?.pip_size);
        const options = market?.asset_class === 'FOREX' && Number.isFinite(pipSize) && pipSize > 0
            ? { maximumFractionDigits: Math.min(8, Math.ceil(-Math.log10(pipSize)) + 1) }
            : market?.asset_class === 'CRYPTO'
                ? { maximumSignificantDigits: 7 }
                : { maximumFractionDigits: 8 };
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
        findOpenTradeForOverlay,
        formatTradeOverlayPriceLabel
    };
});
