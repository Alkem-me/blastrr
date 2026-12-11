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
                if (!normalizedId || ![
                    'entry',
                    'close',
                    'level-sl',
                    'level-tp',
                    'remove-sl',
                    'remove-tp'
                ].includes(target)) return;
                if (focusedTarget?.tradeId === normalizedId && focusedTarget.target === target) return false;
                focusedTarget = { tradeId: normalizedId, target };
                return true;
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

    function layoutTradeOverlayLabelPositions(levels, side, plotHeight, occupiedLabels = []) {
        const order = String(side).toUpperCase() === 'BUY'
            ? { tp: 0, entry: 1, trigger_price: 1, sl: 2 }
            : { sl: 0, entry: 1, trigger_price: 1, tp: 2 };
        const visibleLevels = (Array.isArray(levels) ? levels : [])
            .filter(level => level && level.y != null &&
                Number.isFinite(Number(level.y)) &&
                Object.prototype.hasOwnProperty.call(order, level.field))
            .sort((left, right) => order[left.field] - order[right.field]);
        if (!visibleLevels.length) return {};

        const minY = 12;
        const maxY = Math.max(minY, Number(plotHeight) - 12);
        const spacing = 21;
        const positions = visibleLevels.map(level => Math.max(minY, Math.min(maxY, Number(level.y))));
        for (let index = 1; index < positions.length; index += 1) {
            positions[index] = Math.max(positions[index], positions[index - 1] + spacing);
        }
        const overflow = positions[positions.length - 1] - maxY;
        if (overflow > 0) {
            for (let index = 0; index < positions.length; index += 1) positions[index] -= overflow;
        }
        for (let index = positions.length - 2; index >= 0; index -= 1) {
            positions[index] = Math.min(positions[index], positions[index + 1] - spacing);
        }

        const offsets = [0];
        for (let distance = spacing; distance <= maxY - minY; distance += spacing) {
            offsets.push(-distance, distance);
        }
        const offset = offsets.find(candidate =>
            positions.every(position => position + candidate >= minY && position + candidate <= maxY) &&
            positions.every(position => !occupiedLabels.some(occupied =>
                Math.abs(position + candidate - occupied) < spacing
            ))
        ) || 0;
        return Object.fromEntries(visibleLevels.map((level, index) => [
            level.field,
            positions[index] + offset
        ]));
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

    function buildTradeLevelRemovalPayload(tradeId, field) {
        if (typeof tradeId !== 'string' || !tradeId || !['sl', 'tp'].includes(field)) {
            throw new Error('Trade ID or protection level is invalid.');
        }
        return { trade_id: tradeId, sl_tp_mode: 'price', [field]: null };
    }

    function mirrorTradeProtectionPrices(entryPrice, sl, tp) {
        const entry = Number(entryPrice);
        if (!Number.isFinite(entry) || entry <= 0) {
            throw new Error('Trade entry price is invalid.');
        }
        const mirror = value => {
            if (value == null || value === '') return null;
            const price = Number(value);
            if (!Number.isFinite(price) || price <= 0) {
                throw new Error('Trade protection price is invalid.');
            }
            const mirroredPrice = 2 * entry - price;
            if (!Number.isFinite(mirroredPrice) || mirroredPrice <= 0) {
                throw new Error('Trade protection price cannot be mirrored to a positive trigger.');
            }
            return mirroredPrice;
        };
        return { sl: mirror(sl), tp: mirror(tp) };
    }

    return {
        buildTradeUpdatePayload,
        buildTradeLevelRemovalPayload,
        createTradeOverlayCloseState,
        findOpenTradeForOverlay,
        formatTradeOverlayPriceLabel,
        layoutTradeOverlayLabelPositions,
        mirrorTradeProtectionPrices
    };
});
