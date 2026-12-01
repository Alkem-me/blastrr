(function(root, factory) {
    const rules = factory();
    if (typeof module === 'object' && module.exports) module.exports = rules;
    else root.TradeOverlayRules = rules;
})(globalThis, function() {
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

    return { buildTradeUpdatePayload };
});
