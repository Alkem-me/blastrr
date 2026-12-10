const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {
  CRM_STAGES,
  normalizeCrmRecord,
  normalizeCrmTask,
  buildBusinessDevelopmentInviteUrl
} = require('../businessDevelopmentCrm');

const databaseJs = fs.readFileSync('database.js', 'utf8');
const serverJs = fs.readFileSync('server.js', 'utf8');
const appHtml = fs.readFileSync('public/app.html', 'utf8');
const appJs = fs.readFileSync('public/js/app.js', 'utf8');

test('CRM relationship records accept supported stages and bounded contact details', () => {
  assert.deepEqual(CRM_STAGES, ['NEW', 'CONTACTED', 'QUALIFIED', 'ACTIVE', 'ON_HOLD', 'CLOSED']);
  assert.deepEqual(normalizeCrmRecord({
    stage: 'QUALIFIED',
    company_name: ' Acme ',
    contact_name: ' Alex ',
    contact_email: ' alex@example.com ',
    contact_phone: ' 555-0100 '
  }), {
    stage: 'QUALIFIED',
    company_name: 'Acme',
    contact_name: 'Alex',
    contact_email: 'alex@example.com',
    contact_phone: '555-0100'
  });
  assert.equal(normalizeCrmRecord({ stage: 'UNKNOWN' }), null);
  assert.equal(normalizeCrmRecord({ stage: 'NEW', contact_email: 'not-an-email' }), null);
  assert.equal(normalizeCrmRecord({ stage: 'NEW', company_name: 'x'.repeat(161) }), null);
});

test('CRM follow-up tasks require a title, bounded description, and real calendar date', () => {
  assert.deepEqual(normalizeCrmTask({
    title: '  Send proposal  ',
    description: '  Draft pricing and next steps  ',
    due_date: '2026-12-10'
  }), {
    title: 'Send proposal',
    description: 'Draft pricing and next steps',
    due_date: '2026-12-10'
  });
  assert.equal(normalizeCrmTask({ title: 'Call', due_date: '2026-02-30' }), null);
  assert.equal(normalizeCrmTask({ title: '', due_date: '2026-12-10' }), null);
  assert.equal(normalizeCrmTask({ title: 'Call', description: 'x'.repeat(1001), due_date: '2026-12-10' }), null);
});

test('Business Development invite links use the app onboarding route and reject invalid tokens or origins', () => {
  assert.equal(
    buildBusinessDevelopmentInviteUrl('https://blastrr.example', 'BD-0123456789ABCDEF'),
    'https://blastrr.example/app.html?bd=BD-0123456789ABCDEF&onboarding=creator'
  );
  assert.equal(buildBusinessDevelopmentInviteUrl('https://blastrr.example', 'invalid'), null);
  assert.equal(buildBusinessDevelopmentInviteUrl('javascript:alert(1)', 'BD-0123456789ABCDEF'), null);
});

test('Business Development and admin CRM views persist and expose employee-scoped pipeline workflows', () => {
  assert.match(databaseJs, /CREATE TABLE IF NOT EXISTS business_development_crm/);
  assert.match(databaseJs, /CREATE TABLE IF NOT EXISTS business_development_tasks/);
  assert.match(serverJs, /app\.post\('\/api\/bd\/crm', sensitiveLimiter, requireWalletSession, requireBusinessDevelopmentStaff/);
  assert.match(serverJs, /app\.post\('\/api\/bd\/tasks', sensitiveLimiter, requireWalletSession, requireBusinessDevelopmentStaff/);
  assert.match(serverJs, /app\.post\('\/api\/bd\/tasks\/action', sensitiveLimiter, requireWalletSession, requireBusinessDevelopmentStaff/);
  assert.match(serverJs, /getBusinessDevelopmentAssignment\(req\.walletAddress, creatorWallet/);
  assert.match(serverJs, /LOWER\(officer_wallet\) = LOWER\(\?\)/);
  assert.match(serverJs, /app\.get\('\/api\/admin\/business-development\/creators', requireWalletSession, requireAdminSession/);
  assert.match(appHtml, /id="bd-creator-search"/);
  assert.match(appHtml, /data-bd-segment="leads"/);
  assert.match(appHtml, /id="admin-bd-crm-pipeline"/);
  assert.match(appHtml, /id="bd-staff-shift-end"/);
  assert.match(serverJs, /SELECT action AS event_type, datetime\(created_at \/ 1000, 'unixepoch'\) AS created_at/);
  assert.match(serverJs, /active_shift\.presence_status AS active_shift_status/);
  assert.match(appJs, /function renderBusinessDevelopmentCreators\(\)/);
  assert.match(appJs, /function renderAdminBusinessDevelopmentCrm\(\)/);
  assert.match(appJs, /bdEndButton\?\.addEventListener\('click', \(\) => endButton\?\.click\(\)\)/);
  assert.match(appJs, /showStaffShiftToast\('Shift ended\. Your activity has been finalized\.'\)/);
});
