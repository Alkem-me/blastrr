const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const appHtml = fs.readFileSync(path.join(__dirname, '../public/app.html'), 'utf8');
const appJs = fs.readFileSync(path.join(__dirname, '../public/js/app.js'), 'utf8');
const serverJs = fs.readFileSync(path.join(__dirname, '../server.js'), 'utf8');

test('wallet connections require the versioned safety notice before opening a provider', () => {
  assert.match(appHtml, /id="wallet-safety-gate"[^>]*aria-modal="true"[^>]*hidden/);
  assert.match(appHtml, /We strongly recommend creating a new wallet used only for Blastrr/);
  assert.match(appHtml, /Do not reuse it on other websites or services/);
  assert.match(appHtml, /Never share your recovery phrase or private keys with anyone/);
  assert.match(appHtml, /id="wallet-safety-acknowledge" type="checkbox"/);
  assert.match(appHtml, /id="wallet-safety-continue"[^>]*disabled/);
  assert.match(appHtml, /I have read, understood, and agree to the Platform Terms, Wallet Security Responsibilities, and Liability Disclaimer/);

  assert.match(appJs, /async function connectWallet\(\) \{\s*if \(requestWalletSafetyNotice\(connectWallet\)\) return;/);
  assert.match(appJs, /async function connectNewWallet\(\) \{\s*if \(requestWalletSafetyNotice\(connectNewWallet\)\) return;/);
  assert.match(appJs, /function acceptWalletSafetyNotice\(\)[\s\S]*?localStorage\.setItem\(WALLET_SAFETY_CONSENT_KEY, '2026-12-12-v1'\)[\s\S]*?action\(\)/);
});

test('wallet responsibility terms are included in the recorded per-wallet disclaimer', () => {
  assert.match(appHtml, /<h2>Wallet Security and Responsibility<\/h2>[\s\S]*?Blastrr is not liable for losses caused by a compromised wallet or device/);
  assert.match(appHtml, /applicable law does not allow to be excluded or limited/);
  assert.match(appJs, /const DISCLAIMER_VERSION = '2026-12-12-v3'/);
  assert.match(serverJs, /const DISCLAIMER_VERSION = '2026-12-12-v3'/);
});

test('wallet connection resumes only after acknowledging and persists the notice version', () => {
  const start = appJs.indexOf('function hasAcceptedWalletSafetyNotice()');
  const end = appJs.indexOf('\n        function setWalletLoginStatus', start);
  assert.notEqual(start, -1);
  assert.notEqual(end, -1);

  const elements = {
    'wallet-safety-gate': { hidden: true },
    'wallet-safety-acknowledge': { checked: false, focus() {} },
    'wallet-safety-continue': { disabled: true },
    'wallet-login-button': { focus() {} }
  };
  const stored = new Map();
  const context = {
    WALLET_SAFETY_CONSENT_KEY: 'blastrr-wallet-safety-consent-v1',
    walletSafetyPromptAccepted: false,
    pendingWalletConnectionAction: null,
    window: {
      localStorage: {
        getItem: key => stored.get(key) || null,
        setItem: (key, value) => stored.set(key, value)
      }
    },
    document: { getElementById: id => elements[id] || null },
    console: { warn() {}, error() {} },
    setWalletLoginStatus() {}
  };
  vm.runInNewContext(appJs.slice(start, end), context);

  let connectionStarted = false;
  assert.equal(context.requestWalletSafetyNotice(() => { connectionStarted = true; }), true);
  assert.equal(elements['wallet-safety-gate'].hidden, false);
  assert.equal(connectionStarted, false);
  elements['wallet-safety-acknowledge'].checked = true;
  context.updateWalletSafetyNoticeState();
  assert.equal(elements['wallet-safety-continue'].disabled, false);

  context.acceptWalletSafetyNotice();
  assert.equal(elements['wallet-safety-gate'].hidden, true);
  assert.equal(connectionStarted, true);
  assert.equal(stored.get('blastrr-wallet-safety-consent-v1'), '2026-12-12-v1');
  assert.equal(context.requestWalletSafetyNotice(() => {}), false);
});
