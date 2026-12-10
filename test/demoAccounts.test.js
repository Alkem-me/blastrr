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
const appHtml = fs.readFileSync('public/app.html', 'utf8');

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

test('demo accounts are issued to all known wallets and future sign-ins without profile completion', () => {
  const ensureStart = serverJs.indexOf('function ensureDemoAccount(');
  const knownWalletStart = serverJs.indexOf('function issueDemoAccountsForAllKnownWallets(', ensureStart);
  const ensureBody = serverJs.slice(ensureStart, knownWalletStart);

  assert.doesNotMatch(ensureBody, /username|discount_code/);
  assert.match(serverJs, /SELECT wallet_address FROM users WHERE wallet_address IS NOT NULL\s+UNION\s+SELECT wallet_address FROM accounts WHERE wallet_address IS NOT NULL/);
  assert.match(serverJs, /ensureDemoAccount\(wallet, \(demoErr, demoAccountIssued\)/);
  assert.match(serverJs, /issueDemoAccountsForAllKnownWallets\(\(issueErr, issued\)/);
  assert.match(serverJs, /issueDemoAccountsForAllKnownWallets\(demoErr/);
});

test('new wallets are guided from terms to required profile setup before trading', () => {
  assert.match(databaseJs, /onboarding_complete INTEGER NOT NULL DEFAULT 1/);
  assert.match(databaseJs, /\['onboarding_complete', 'INTEGER NOT NULL DEFAULT 1'\]/);
  assert.match(serverJs, /INSERT OR IGNORE INTO users \(wallet_address, onboarding_complete\) VALUES \(\?, 0\)/);
  assert.match(serverJs, /onboarding_complete = 1/);
  assert.match(serverJs, /onboardingRequired: !existingWallet \|\| Number\(existingWallet\.onboarding_complete\) === 0/);
  assert.match(serverJs, /onboarding_required: login\.onboardingRequired/);
  assert.match(appJs, /Number\(profileData\?\.user\?\.onboarding_complete\) === 0/);
  assert.match(appJs, /walletOnboardingRequired = data\.onboarding_required === true/);
  assert.match(appJs, /if \(profileOnboardingPending && viewId !== 'profileView'\)/);
  assert.match(appJs, /if \(profileOnboardingPending &&\s+Number\(profileData\?\.user\?\.onboarding_complete\) === 1\)/);
  assert.match(appHtml, /id="account-onboarding-notice"[^>]+hidden/);
  assert.match(appHtml, /Set a username and unique promo code below/);
});
