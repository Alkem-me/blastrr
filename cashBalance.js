function normalizeCashAmount(value) {
  const amount = Number(value);
  const cents = Math.round(amount * 100);
  if (!Number.isFinite(amount) || amount <= 0 || cents <= 0 || Math.abs(amount - cents / 100) > 0.000001) {
    throw new RangeError('Cash balance amounts must be positive values with at most two decimal places.');
  }
  return cents / 100;
}

module.exports = { normalizeCashAmount };
