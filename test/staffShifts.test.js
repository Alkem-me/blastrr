const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const databaseJs = fs.readFileSync('database.js', 'utf8');
const serverJs = fs.readFileSync('server.js', 'utf8');
const appHtml = fs.readFileSync('public/app.html', 'utf8');
const appJs = fs.readFileSync('public/js/app.js', 'utf8');

test('staff shifts require a versioned agreement and retain hourly activity with mandatory explanations', () => {
  assert.match(databaseJs, /CREATE TABLE IF NOT EXISTS staff_shifts/);
  assert.match(databaseJs, /CREATE TABLE IF NOT EXISTS staff_shift_hourly_activity/);
  assert.match(databaseJs, /target_active_percent INTEGER NOT NULL/);
  assert.match(serverJs, /STAFF_CULTURE_AGREEMENT_VERSION/);
  assert.match(serverJs, /req\.body\?\.accepted !== true/);
  assert.match(serverJs, /agreement_version: STAFF_CULTURE_AGREEMENT_VERSION/);
  assert.match(serverJs, /function requireActiveStaffShift/);
  assert.match(serverJs, /staff_shift_justification_required: true/);
  assert.match(serverJs, /An explanation is only required for a completed hour below target/);
  assert.match(serverJs, /requireActiveStaffShift\(req, res, next\)/);
  assert.match(serverJs, /function requireShiftEligibleStaff\(req, res, next\)/);
  assert.match(serverJs, /Business Development Intern roles do not use scheduled shifts/);
  assert.match(appHtml, /id="staff-shift-agreement-checkbox"/);
  assert.match(appHtml, /id="staff-shift-pending-notes"/);
  assert.match(appJs, /Activity rating · this shift/);
});

test('activity sensing stays in-app, shows period metrics, and produces encouragement and break reminders', () => {
  assert.match(databaseJs, /CREATE TABLE IF NOT EXISTS staff_activity_events/);
  assert.match(serverJs, /function recordStaffActivityRequest/);
  assert.match(serverJs, /`\$\{req\.method\} \$\{actionRoute\}`/);
  assert.doesNotMatch(serverJs, /recordStaffActivityEvent\([\s\S]{0,180}req\.body/);
  assert.match(serverJs, /last_7_days/);
  assert.match(serverJs, /last_30_days/);
  assert.match(appJs, /document\.visibilityState === 'visible'/);
  assert.match(appJs, /Date\.now\(\) - lastStaffInAppInteractionAt <= 5 \* 60 \* 1000/);
  assert.match(appJs, /Your in-app activity time is ahead of target/);
  assert.match(appJs, /inactive in Blastrr for over 5 minutes/);
  assert.match(appHtml, /id="staff-shift-presence"/);
});

test('staff can keep daily notes and future follow-up tasks on an employee/admin calendar', () => {
  assert.match(databaseJs, /CREATE TABLE IF NOT EXISTS staff_daily_entries/);
  assert.match(databaseJs, /entry_type IN \('NOTE', 'ACTION', 'TASK'\)/);
  assert.match(serverJs, /app\.get\('\/api\/staff\/shift\/calendar', requireWalletSession, requireAnyStaff/);
  assert.match(serverJs, /app\.post\('\/api\/staff\/shift\/daily-entry', requireWalletSession, requireAnyStaff/);
  assert.match(serverJs, /entryType !== 'TASK'/);
  assert.match(serverJs, /app\.get\('\/api\/admin\/staff-shifts\/calendar', requireWalletSession, requireStaffShiftReviewer/);
  assert.match(appHtml, /staff-daily-calendar/);
  assert.match(appHtml, /Task \/ follow-up/);
  assert.match(appJs, /function renderStaffCalendar/);
  assert.match(appJs, /Upcoming follow-ups/);
});

test('only admins can change the hourly activity target while admins and assigned reviewers can read reports', () => {
  assert.match(serverJs, /app\.get\('\/api\/admin\/staff-shifts', requireWalletSession, requireStaffShiftReviewer/);
  assert.match(serverJs, /app\.post\('\/api\/admin\/staff-shifts\/settings', requireWalletSession, requireAdminSession/);
  assert.match(serverJs, /function requireStaffShiftReviewer/);
  assert.match(appHtml, /staff_view_keys" value="staff_activity"/);
  assert.match(appHtml, /Save admin target/);
  assert.match(appHtml, /Employee wallet/);
});

test('Business Development employees see confirmed assigned-network sales by period without a fabricated sales quota', () => {
  assert.match(serverJs, /function getBusinessDevelopmentSalesSummary/);
  assert.match(serverJs, /confirmed_sales AS/);
  assert.match(serverJs, /p\.chain_id > 0 AND p\.amount_usdt > 0/);
  assert.match(serverJs, /'USDT', 'USDC'/);
  assert.match(serverJs, /created_ms >= \? AND created_ms < \? THEN 1 ELSE 0 END\) AS prior_week_count/);
  assert.match(serverJs, /created_ms >= \? AND created_ms < \? THEN 1 ELSE 0 END\) AS prior_month_count/);
  assert.match(serverJs, /daily: metric/);
  assert.match(serverJs, /weekly: metric/);
  assert.match(serverJs, /monthly: metric/);
  assert.match(serverJs, /all_time: metric/);
  assert.match(serverJs, /prior_7_day_daily_average_usdt/);
  assert.match(appJs, /Confirmed sales · today/);
  assert.match(appJs, /Confirmed sales · all time/);
  assert.match(appJs, /ahead of the previous period/);
});
