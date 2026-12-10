const DEMO_ACCOUNT_TYPE = 'DEMO';
const DEMO_ACCOUNT_DEFAULT_BALANCE = 100000;
const DEMO_ACCOUNT_DEFAULT_EXPIRY_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;

function normalizeXHandle(value) {
  if (typeof value !== 'string') throw new TypeError('X handle must be a string.');
  const handle = value.trim().replace(/^@/, '').toLowerCase();
  if (!handle) return null;
  if (!/^[a-z0-9_]{1,15}$/.test(handle)) {
    throw new RangeError('X handles must be 1-15 letters, numbers, or underscores.');
  }
  return handle;
}

function getDemoExpiryTimestamp(now, expiryDays) {
  if (!Number.isFinite(now) || !Number.isInteger(expiryDays) || expiryDays < 1 || expiryDays > 365) {
    throw new RangeError('A valid timestamp and expiry period from 1 to 365 days are required.');
  }
  return now + expiryDays * DAY_MS;
}

function isDemoAccountExpired(account, now = Date.now()) {
  return account?.account_type === DEMO_ACCOUNT_TYPE &&
    Number.isFinite(Number(account.expires_at)) &&
    Number(account.expires_at) <= now;
}

module.exports = {
  DEMO_ACCOUNT_TYPE,
  DEMO_ACCOUNT_DEFAULT_BALANCE,
  DEMO_ACCOUNT_DEFAULT_EXPIRY_DAYS,
  getDemoExpiryTimestamp,
  isDemoAccountExpired,
  normalizeXHandle
};
