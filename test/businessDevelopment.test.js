const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const databaseJs = fs.readFileSync('database.js', 'utf8');
const serverJs = fs.readFileSync('server.js', 'utf8');
const appHtml = fs.readFileSync('public/app.html', 'utf8');
const appJs = fs.readFileSync('public/js/app.js', 'utf8');
const appCss = fs.readFileSync('public/css/app.css', 'utf8');

test('Business Development keeps assigned-creator data scoped while retaining normal user access', () => {
  assert.match(databaseJs, /CREATE TABLE IF NOT EXISTS business_development_staff/);
  assert.doesNotMatch(serverJs, /BUSINESS_DEVELOPMENT_ALLOWED_ROUTES/);
  assert.match(serverJs, /roles\?\.is_custom && !roles\?\.is_support && !roles\?\.is_direct_bd/);
  assert.match(serverJs, /function requireBusinessDevelopmentStaff/);
  assert.match(serverJs, /app\.get\('\/api\/bd\/creators', requireWalletSession, requireBusinessDevelopmentStaff/);
  assert.match(serverJs, /getBusinessDevelopmentAssignment\(req\.walletAddress, creatorWallet/);
  assert.match(serverJs, /Creator is not assigned to this Business Development officer/);
  assert.match(serverJs, /app\.get\('\/api\/auth\/role'/);
  assert.match(serverJs, /isBusinessDevelopment: !isAdmin && \([\s\S]*customStaffRole\?\.views\.includes\('business_development'\)/);
  assert.match(appHtml, /id="businessDevelopmentView"/);
  assert.match(appJs, /currentWalletIsBusinessDevelopment = Boolean\(data\.isBusinessDevelopment\)/);
  assert.match(appJs, /data\.isDirectBusinessDevelopmentStaff/);
  assert.doesNotMatch(appCss, /business-development-mode/);
  assert.doesNotMatch(appJs, /currentWalletIsBusinessDevelopment && !currentWalletIsAdmin\) viewId = 'businessDevelopmentView'/);
});

test('Business Development Intern has the full CRM without scheduled shifts or hour targets', () => {
  assert.match(databaseJs, /is_intern INTEGER NOT NULL DEFAULT 0 CHECK\(is_intern IN \(0, 1\)\)/);
  assert.match(serverJs, /BUSINESS_DEVELOPMENT_INTERN/);
  assert.match(serverJs, /isBusinessDevelopmentIntern: !isAdmin && Number\(businessDevelopment\?\.is_intern\) === 1/);
  assert.match(serverJs, /if \(Number\(staff\.requires_shift\) === 0\) return next\(\)/);
  assert.match(serverJs, /req\.staffRoleLabel = roles\.is_support[\s\S]*?roles\.is_bd_intern \? 'BUSINESS_DEVELOPMENT_INTERN'/);
  assert.match(serverJs, /function requireShiftEligibleStaff\(req, res, next\)/);
  assert.match(serverJs, /app\.post\('\/api\/staff\/shift\/start', requireWalletSession, requireAnyStaff, requireShiftEligibleStaff/);
  assert.match(serverJs, /app\.post\('\/api\/admin\/staff-roles\/action'/);
  assert.match(appHtml, /Business Development Intern/);
  assert.match(appHtml, /id="bd-intern-activity-note"/);
  assert.match(appJs, /currentWalletIsBusinessDevelopmentIntern = Boolean\(data\.isBusinessDevelopmentIntern\)/);
  assert.match(appJs, /shiftAvailability\.hidden = currentWalletIsBusinessDevelopmentIntern/);
  assert.match(serverJs, /recordStaffActivityRequest\(req, res, next\)/);
});

test('direct staff accounts continue normal profile onboarding and dashboard initialization', () => {
  const continuation = appJs.slice(
    appJs.indexOf('async function continueAfterDisclaimer()'),
    appJs.indexOf('function setProfileOnboardingPending(')
  );
  assert.match(continuation, /if \(profileOnboardingPending\) \{\s*switchView\('profileView'\)/);
  assert.match(continuation, /await initializeDashboard\(\)/);
  assert.match(continuation, /await loadUserProfile\(connectedWallet\)/);
  assert.doesNotMatch(continuation, /if \(roles\?\.isSupportStaff && !roles\.isAdmin\)[\s\S]*?return;/);
  assert.doesNotMatch(continuation, /if \(roles\?\.isBusinessDevelopment && !roles\.isAdmin\)[\s\S]*?return;/);
});

test('admin-managed monthly targets and privacy-safe staff activity are connected', () => {
  assert.match(databaseJs, /CREATE TABLE IF NOT EXISTS business_development_sales_targets/);
  assert.match(serverJs, /app\.post\('\/api\/admin\/business-development\/sales-target'.*requireAdminWallet/);
  assert.match(appJs, /\/api\/admin\/business-development\/sales-target/);
  assert.match(appJs, /data-bd-target-form/);
  assert.match(serverJs, /actionRoute\.startsWith\('\/api\/'\)[\s\S]*\['POST', 'PUT', 'PATCH', 'DELETE'\]/);
  assert.doesNotMatch(serverJs, /recordStaffActivityEvent\([\s\S]{0,180}req\.body/);
});

test('BD officers see effective referral rates without commission write access', () => {
  assert.match(serverJs, /COALESCE\(u\.level_one_pct_override, rs\.level_one_pct, 2\) AS referral_pct/);
  assert.match(serverJs, /app\.post\('\/api\/admin\/referrals\/commission', sensitiveLimiter, requireTradeSignature, requireAdminWallet/);
  assert.match(appJs, /Current referral rate · read-only/);
  assert.match(appHtml, /Referral percentages are read-only here\. Only admins can change commission rates\./);
  assert.doesNotMatch(appHtml, /id="bd-referral-pct-input"/);
});

test('staff wallets are not IP-restricted and shared staff/trader IPs only alert admins', () => {
  assert.match(databaseJs, /CREATE TABLE IF NOT EXISTS staff_ip_security_settings/);
  assert.match(databaseJs, /alerts_enabled INTEGER NOT NULL DEFAULT 1/);
  assert.match(databaseJs, /CREATE TABLE IF NOT EXISTS staff_work_ips/);
  assert.doesNotMatch(serverJs, /function enforceStaffWorkIp\(/);
  assert.doesNotMatch(serverJs, /enforceStaffWorkIpAtLogin/);
  assert.doesNotMatch(serverJs, /staff-work-ips\/action/);
  assert.match(serverJs, /guardSupportStaffAccess\(req\.walletAddress, req, res, next\)/);
  assert.match(serverJs, /function getWalletActivityClassification/);
  assert.match(serverJs, /function recordStaffTraderIpOverlap/);
  assert.match(serverJs, /is_trader/);
  assert.match(serverJs, /STAFF_TRADER_IP_OVERLAP/);
  assert.match(serverJs, /No automatic action was taken/);
  assert.match(serverJs, /app\.get\('\/api\/admin\/staff-ip-alerts', requireWalletSession, requireAdminSession/);
  assert.match(serverJs, /app\.post\('\/api\/admin\/staff-ip-alerts\/settings', requireWalletSession, requireAdminSession/);
  assert.match(serverJs, /if \(Number\(settings\?\.alerts_enabled\) !== 1\) return callback\(null\)/);
  assert.match(appHtml, /id="admin-staff-ip-security-enabled"/);
  assert.match(appJs, /\/api\/admin\/staff-ip-alerts\/settings/);
  assert.match(appHtml, /This setting never blocks sign-ins or takes other automatic action/);
  assert.match(appJs, /loadAdminStaffIpAlerts\(\)/);
  assert.match(appJs, /adminStaffIpAlertsLoaded = false/);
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
