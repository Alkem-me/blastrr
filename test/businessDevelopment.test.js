const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const databaseJs = fs.readFileSync('database.js', 'utf8');
const serverJs = fs.readFileSync('server.js', 'utf8');
const appHtml = fs.readFileSync('public/app.html', 'utf8');
const appJs = fs.readFileSync('public/js/app.js', 'utf8');
const appCss = fs.readFileSync('public/css/app.css', 'utf8');

test('Business Development is a separate, server-restricted role with assigned creator-only reads', () => {
  assert.match(databaseJs, /CREATE TABLE IF NOT EXISTS business_development_staff/);
  assert.match(serverJs, /const BUSINESS_DEVELOPMENT_ALLOWED_ROUTES = new Set/);
  assert.match(serverJs, /function requireBusinessDevelopmentStaff/);
  assert.match(serverJs, /Business Development staff may only access their assigned creator workspace/);
  assert.match(serverJs, /app\.get\('\/api\/bd\/creators', requireWalletSession, requireBusinessDevelopmentStaff/);
  assert.match(serverJs, /getBusinessDevelopmentAssignment\(req\.walletAddress, creatorWallet/);
  assert.match(serverJs, /Creator is not assigned to this Business Development officer/);
  assert.match(serverJs, /app\.get\('\/api\/auth\/role'/);
  assert.match(serverJs, /isBusinessDevelopment: !isAdmin && \([\s\S]*customStaffRole\?\.views\.includes\('business_development'\)/);
  assert.match(appHtml, /id="businessDevelopmentView"/);
  assert.match(appJs, /currentWalletIsBusinessDevelopment && !currentWalletIsAdmin/);
  assert.match(appCss, /body\.business-development-mode main > \.view-panel:not\(#businessDevelopmentView\)/);
});

test('BD officers see effective referral rates without commission write access', () => {
  assert.match(serverJs, /COALESCE\(u\.level_one_pct_override, rs\.level_one_pct, 2\) AS referral_pct/);
  assert.match(serverJs, /app\.post\('\/api\/admin\/referrals\/commission', sensitiveLimiter, requireTradeSignature, requireAdminWallet/);
  assert.match(appJs, /Current referral rate · read-only/);
  assert.match(appHtml, /Referral percentages are read-only here\. Only admins can change commission rates\./);
  assert.doesNotMatch(appHtml, /id="bd-referral-pct-input"/);
});

test('staff work locations cap Support and BD at two IP addresses and block unapproved locations', () => {
  assert.match(databaseJs, /CREATE TABLE IF NOT EXISTS staff_work_ips/);
  assert.match(databaseJs, /CREATE TRIGGER IF NOT EXISTS staff_work_ips_max_two/);
  assert.match(databaseJs, /COUNT\(\*\)[\s\S]*?\) >= 2/);
  assert.match(serverJs, /function enforceStaffWorkIp\(/);
  assert.match(serverJs, /enforceStaffWorkIpAtLogin/);
  assert.match(serverJs, /enforceStaffWorkIp\(req\.walletAddress, req\.ip \|\| 'unknown', false/);
  assert.match(serverJs, /staff_ip_access_attempts/);
  assert.match(serverJs, /no more than two approved work IP addresses/);
  assert.match(appHtml, /maximum of two locations per staff wallet/);
});

test('creator notes and messages are private, with admin oversight and read-only public creators', () => {
  assert.match(databaseJs, /CREATE TABLE IF NOT EXISTS business_development_notes/);
  assert.match(databaseJs, /CREATE TABLE IF NOT EXISTS business_development_conversations/);
  assert.match(databaseJs, /CREATE TABLE IF NOT EXISTS business_development_messages/);
  assert.match(serverJs, /app\.post\('\/api\/bd\/notes', sensitiveLimiter, requireWalletSession, requireBusinessDevelopmentStaff/);
  assert.match(serverJs, /app\.post\('\/api\/bd\/messages', sensitiveLimiter, requireWalletSession, requireBusinessDevelopmentStaff/);
  assert.match(serverJs, /app\.get\('\/api\/creator\/bd\/messages', requireWalletSession/);
  assert.match(serverJs, /app\.post\('\/api\/admin\/business-development\/messages', sensitiveLimiter, requireWalletSession, requireAdminSession/);
  assert.match(serverJs, /app\.post\('\/api\/admin\/business-development\/notes', sensitiveLimiter, requireWalletSession, requireAdminSession/);
  assert.match(appHtml, /Private creator messages/);
  assert.match(appHtml, /Private internal notes/);
});

test('BD and approved creators can request promo accounts for admin review', () => {
  assert.match(databaseJs, /CREATE TABLE IF NOT EXISTS business_development_promo_requests/);
  assert.match(serverJs, /app\.post\('\/api\/bd\/promo-requests', sensitiveLimiter, requireWalletSession, requireBusinessDevelopmentStaff/);
  assert.match(serverJs, /app\.post\('\/api\/creator\/bd\/promo-requests', sensitiveLimiter, requireWalletSession/);
  assert.match(serverJs, /Only approved creators may request free promo accounts/);
  assert.match(serverJs, /app\.post\('\/api\/admin\/business-development\/promo-requests\/action', sensitiveLimiter, requireTradeSignature, requireAdminWallet/);
  assert.match(serverJs, /issued_codes_json = \?/);
  assert.match(appHtml, /Request free promo accounts/);
  assert.match(appHtml, /id="admin-bd-promo-requests"/);
});

test('BD invite links open creator onboarding and assign the signed-in creator through a server-validated code', () => {
  assert.match(databaseJs, /business_development_invite_codes \([\s\S]*officer_wallet TEXT PRIMARY KEY,[\s\S]*code TEXT NOT NULL UNIQUE/);
  assert.match(serverJs, /function getBusinessDevelopmentInviteOfficer\(inviteCode, creatorWallet, callback\)/);
  assert.match(serverJs, /WHERE code = \?/);
  assert.match(serverJs, /business_development_staff[\s\S]*active = 1/);
  assert.match(serverJs, /custom_staff_role_views v[\s\S]*view_key = 'business_development'/);
  assert.match(serverJs, /already has a different Business Development contact/);
  assert.match(serverJs, /function assignBusinessDevelopmentCreatorFromInvite/);
  assert.match(serverJs, /getBusinessDevelopmentInviteOfficer\(bdInviteCode, wallet/);
  assert.match(serverJs, /assignBusinessDevelopmentCreatorFromInvite\(wallet, officerWallet/);
  assert.match(serverJs, /app\.post\('\/api\/user\/creator-application', sensitiveLimiter, requireTradeSignature/);
  assert.match(serverJs, /assignBusinessDevelopmentCreatorFromInvite\(wallet, officerWallet/);
  const creatorApplicationRoute = serverJs.slice(
    serverJs.indexOf("app.post('/api/user/creator-application'"),
    serverJs.indexOf("app.post('/api/admin/creator-applications/list'")
  );
  assert.match(creatorApplicationRoute, /getBusinessDevelopmentInviteOfficer\(bdInviteCode, wallet/);
  assert.doesNotMatch(creatorApplicationRoute, /req\.body\.officer_wallet/);
  assert.match(appJs, /searchParams\.set\('onboarding', 'creator'\)/);
  assert.match(appJs, /openCreatorOnboardingFromInvite/);
  assert.match(appJs, /bd_invite_code: getCreatorOnboardingInviteCode\(\)/);
  assert.match(appHtml, /creator-onboarding-invite-notice/);
  assert.match(appHtml, /submitting this form assigns your Business Development contact/);
});
