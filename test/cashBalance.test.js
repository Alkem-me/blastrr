const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { normalizeCashAmount } = require('../cashBalance');

const serverJs = fs.readFileSync('server.js', 'utf8');
const databaseJs = fs.readFileSync('database.js', 'utf8');
const appHtml = fs.readFileSync('public/app.html', 'utf8');
const appJs = fs.readFileSync('public/js/app.js', 'utf8');

test('cash balance amounts accept cents and reject rounding or non-positive values', () => {
  assert.equal(normalizeCashAmount('25.30'), 25.3);
  assert.equal(normalizeCashAmount(0.01), 0.01);
  for (const invalid of [0, -1, '1.001', 'not-an-amount', Infinity]) {
    assert.throws(() => normalizeCashAmount(invalid), RangeError);
  }
});

test('cash balance adjustments require a fresh exact-operation wallet signature and keep an audit ledger', () => {
  assert.match(serverJs, /app\.post\('\/api\/admin\/users\/balance\/challenge'.*requireWalletSession, requireAdminSession/);
  assert.match(serverJs, /app\.post\('\/api\/admin\/users\/balance\/adjust'.*requireWalletSession, requireAdminSession/);
  assert.match(serverJs, /adminBalanceChallenges\.delete\(challengeId\)/);
  assert.match(serverJs, /verifyTradeSignature\(req\.walletAddress, req\.walletType, challenge\.message, req\.body\.signature\)/);
  assert.match(serverJs, /Target wallet: \$\{targetWallet\}/);
  assert.match(serverJs, /Operation: \$\{operation\}/);
  assert.match(serverJs, /Amount: \$\{\(amountCents \/ 100\)\.toFixed\(2\)\} USD/);
  assert.match(serverJs, /BEGIN IMMEDIATE[\s\S]*?user_cash_balance_ledger/);
  assert.match(databaseJs, /cash_balance_cents INTEGER NOT NULL DEFAULT 0/);
  assert.match(databaseJs, /CREATE TABLE IF NOT EXISTS user_cash_balance_ledger/);
});

test('cash purchases and withdrawals reserve funds atomically and document the payout split', () => {
  assert.match(serverJs, /payment_method === 'BALANCE'/);
  assert.match(serverJs, /UPDATE users SET cash_balance_cents = cash_balance_cents - \?/);
  assert.match(serverJs, /entry_type, delta_cents, balance_after_cents, reference_id, description/);
  assert.match(serverJs, /app\.post\('\/api\/withdrawals\/cash-balance\/request'/);
  assert.match(serverJs, /'CASH_BALANCE'/);
  assert.match(serverJs, /entry_type, delta_cents, balance_after_cents, reference_id, description\)\s*VALUES \(\?, \?, 'WITHDRAWAL_REQUEST'/);
  assert.match(appHtml, /90% is sent to you and 10% is the admin share/);
  assert.match(appJs, /userAmount\.toFixed\(2\)[\s\S]*adminShare\.toFixed\(2\)/);
});
