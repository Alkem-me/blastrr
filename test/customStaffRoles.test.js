const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const databaseJs = fs.readFileSync('database.js', 'utf8');
const serverJs = fs.readFileSync('server.js', 'utf8');
const appHtml = fs.readFileSync('public/app.html', 'utf8');
const appJs = fs.readFileSync('public/js/app.js', 'utf8');
const appCss = fs.readFileSync('public/css/app.css', 'utf8');

test('admins can define audited custom roles and assign existing or custom roles', () => {
  assert.match(databaseJs, /CREATE TABLE IF NOT EXISTS custom_staff_roles/);
  assert.match(databaseJs, /CREATE TABLE IF NOT EXISTS custom_staff_role_views/);
  assert.match(databaseJs, /CREATE TABLE IF NOT EXISTS custom_staff_assignments/);
  assert.match(databaseJs, /CREATE TABLE IF NOT EXISTS custom_staff_role_events/);
  assert.match(serverJs, /app\.get\('\/api\/admin\/staff-roles', requireWalletSession, requireAdminSession/);
  assert.match(serverJs, /app\.post\('\/api\/admin\/staff-roles\/action', sensitiveLimiter, requireTradeSignature, requireAdminWallet/);
  assert.match(serverJs, /action === 'SAVE_ROLE'/);
  assert.match(serverJs, /action === 'DELETE_ROLE'/);
  assert.match(serverJs, /action === 'ASSIGN'/);
  assert.match(serverJs, /action === 'REMOVE_ASSIGNMENT'/);
  assert.match(serverJs, /custom_staff_role_events/);
  assert.match(serverJs, /Remove the wallet’s current staff role before assigning another one/);
  assert.match(appHtml, /id="admin-staff-role-select"/);
  assert.match(appHtml, /name="staff_view_keys" value="support_tickets"/);
  assert.match(appHtml, /name="staff_view_keys" value="support_reviews"/);
  assert.match(appHtml, /name="staff_view_keys" value="business_development"/);
  assert.match(appJs, /walletFetch\('\/api\/admin\/staff-roles'\)/);
});

test('custom staff views are enforced by the server and isolated in the interface', () => {
  assert.match(serverJs, /function getCustomStaffRole\(wallet, callback\)/);
  assert.match(serverJs, /function getCustomStaffViewForRoute\(method, routePath\)/);
  assert.match(serverJs, /customRole && routeView && customRole\.views\.includes\(routeView\)/);
  assert.match(serverJs, /isCustomStaff: !isAdmin && !!customStaffRole/);
  assert.match(serverJs, /JOIN custom_staff_role_views v ON v\.role_id = r\.id AND v\.view_key = 'business_development'/);
  assert.match(appJs, /function setCustomStaffWorkspace\(role\)/);
  assert.match(appJs, /body\.classList\.toggle\('custom-staff-mode', enabled\)/);
  assert.match(appCss, /body\.custom-staff-mode main > \.view-panel:not\(#supportStaffView\):not\(#businessDevelopmentView\):not\(#staffActivityView\)/);
  assert.match(appHtml, /name="staff_view_keys" value="staff_activity"/);
  assert.match(serverJs, /'staff_activity'/);
});
