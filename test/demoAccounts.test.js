const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {
  DEMO_ACCOUNT_DEFAULT_BALANCE,
  DEMO_ACCOUNT_DEFAULT_EXPIRY_DAYS,
  getDemoExpiryTimestamp,
  isDemoAccountExpired,
  normalizeXHandle
} = require('../demoAccounts');

const databaseJs = fs.readFileSync('database.js', 'utf8');
const serverJs = fs.readFileSync('server.js', 'utf8');
const appJs = fs.readFileSync('public/js/app.js', 'utf8');

test('demo account defaults and expiry boundaries are explicit', () => {
  assert.equal(DEMO_ACCOUNT_DEFAULT_BALANCE, 100000);
  assert.equal(DEMO_ACCOUNT_DEFAULT_EXPIRY_DAYS, 7);
  assert.equal(getDemoExpiryTimestamp(1000, 7), 1000 + 7 * 24 * 60 * 60 * 1000);
  assert.equal(isDemoAccountExpired({ account_type: 'DEMO', expires_at: 2000 }, 2000), true);
  assert.equal(isDemoAccountExpired({ account_type: 'DEMO', expires_at: 2001 }, 2000), false);
  assert.equal(isDemoAccountExpired({ account_type: 'STANDARD', expires_at: 1000 }, 2000), false);
  assert.throws(() => getDemoExpiryTimestamp(1000, 0), RangeError);
});

test('X handles normalize consistently and reject invalid or overlong values', () => {
  assert.equal(normalizeXHandle(' @Example_User '), 'example_user');
  assert.equal(normalizeXHandle(''), null);
  assert.throws(() => normalizeXHandle('@toolonghandle123456'), RangeError);
  assert.throws(() => normalizeXHandle('bad.handle'), RangeError);
});

test('demo accounts and handles retain database uniqueness and user/admin controls', () => {
  assert.match(databaseJs, /CREATE UNIQUE INDEX IF NOT EXISTS idx_users_x_handle_unique/);
  assert.match(databaseJs, /CREATE UNIQUE INDEX IF NOT EXISTS idx_accounts_one_demo_per_wallet/);
  assert.match(serverJs, /app\.post\('\/api\/admin\/demo-accounts\/settings'/);
  assert.match(serverJs, /account_type = 'DEMO'/);
  assert.match(serverJs, /expires_at/);
  assert.match(appJs, /data-demo-reset/);
  assert.match(appJs, /x_handle/);
});
