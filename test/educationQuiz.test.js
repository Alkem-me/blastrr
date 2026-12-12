const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {
  QUESTIONS,
  createOptionOrder,
  createQuestionOrder,
  getQuestionReview
} = require('../educationQuiz');

const serverJs = fs.readFileSync('server.js', 'utf8');
const databaseJs = fs.readFileSync('database.js', 'utf8');
const appJs = fs.readFileSync('public/js/app.js', 'utf8');
const appHtml = fs.readFileSync('public/app.html', 'utf8');

test('education quiz retains all 30 source questions and their answer keys', () => {
  assert.equal(QUESTIONS.length, 30);
  assert.equal(new Set(QUESTIONS.map(question => question.id)).size, 30);
  assert.ok(QUESTIONS.every(question =>
    ['TRUE', 'FALSE'].includes(question.answer) &&
    question.question.length > 0 &&
    question.explanation.length > 0
  ));
  assert.equal(QUESTIONS[0].answer, 'FALSE');
  assert.equal(QUESTIONS[29].answer, 'TRUE');
  assert.match(QUESTIONS[0].question, /live brokerage capital deposits once a trader passes a two-stage evaluation process/);
  assert.match(QUESTIONS[29].explanation, /commission flows from referred sales/);
});

test('question and option ordering are shuffled without changing the source arrays', () => {
  const source = QUESTIONS.map(question => question.id);
  const reverseBySwapping = max => max - 1;
  const reverseByZero = () => 0;
  const questionOrder = createQuestionOrder(reverseByZero);
  assert.equal(questionOrder.length, 30);
  assert.deepEqual(new Set(questionOrder), new Set(source));
  assert.deepEqual(QUESTIONS.map(question => question.id), source);
  assert.deepEqual(createOptionOrder(reverseByZero), ['FALSE', 'TRUE']);
  assert.deepEqual(createOptionOrder(reverseBySwapping), ['TRUE', 'FALSE']);
});

test('review distinguishes timeouts from incorrect answers and includes explanations', () => {
  const timeout = getQuestionReview('Q1', null, true);
  assert.equal(timeout.timed_out, true);
  assert.equal(timeout.is_correct, false);
  assert.equal(timeout.selected_answer, null);
  assert.match(timeout.explanation, /simulated trading platform/);

  const incorrect = getQuestionReview('Q1', 'TRUE', false);
  assert.equal(incorrect.timed_out, false);
  assert.equal(incorrect.is_correct, false);
  assert.equal(incorrect.selected_answer, 'TRUE');

  const correct = getQuestionReview('Q1', 'FALSE', false);
  assert.equal(correct.is_correct, true);
  assert.equal(correct.correct_answer, 'FALSE');
  assert.ok(correct.explanation);
});

test('quiz persistence and attempt progression are wallet-bound and server-enforced', () => {
  assert.match(databaseJs, /CREATE TABLE IF NOT EXISTS education_quiz_attempts/);
  assert.match(databaseJs, /idx_education_quiz_one_active_attempt[\s\S]*?WHERE status = 'IN_PROGRESS'/);
  assert.match(databaseJs, /CREATE TABLE IF NOT EXISTS education_quiz_answers/);
  assert.match(serverJs, /createHmac\('sha256', settings\.ip_hash_key\)[\s\S]*?update\(observedIp\)/);
  assert.match(serverJs, /submittedAnswer === null && !expired/);
  assert.match(serverJs, /WHERE attempt_id = \? AND question_position = \? AND selected_answer IS NULL AND timed_out = 0/);
  assert.match(serverJs, /position !== expectedPosition[\s\S]*?questionOrder\[position\] !== expectedQuestionId/);
  assert.match(serverJs, /app\.get\('\/api\/admin\/education\/attempts', requireWalletSession, requireAdminSession/);
  assert.match(serverJs, /Number\(settings\.enabled\) !== 1/);
});

test('quiz and admin navigation disclose the timer and antifraud fingerprint', () => {
  assert.match(appHtml, /id="educationQuizView"/);
  assert.match(appHtml, /45-second question timer/);
  assert.match(appHtml, /one-way fingerprint of the IP address it observes for this quiz attempt/);
  assert.match(appHtml, /data-admin-destination="admin-education-panel"/);
  assert.match(appHtml, /id="admin-education-quiz-enabled"/);
  assert.match(appHtml, /id="console-admin-education-nav-item"/);
  assert.match(appHtml, /id="console-admin-maintenance-nav-item"/);
  assert.match(appJs, /setInterval\(updateTimer, 250\)/);
  assert.match(appJs, /function switchAdminSection\(panelId, destinationId = panelId\)[\s\S]*?'admin-education-panel'/);
});

test('new quiz attempts show the training presentation and require exam readiness confirmation', () => {
  assert.match(appJs, /src="https:\/\/www\.canva\.com\/design\/DAHdgWB7yCc\/qE983uMioQPbKU_iwJ28zg\/view\?embed"/);
  assert.match(appJs, /Blastrr Affiliate Sales Training<\/a> by Lunul Foundation/);
  assert.match(appJs, /45 seconds per question/);
  assert.match(appJs, /recorded as unanswered and its result is shown/);
  assert.match(appJs, /After each answer, you will see whether it was correct, the correct answer, and an explanation/);
  assert.match(appJs, /You cannot go back or change an answer/);
  assert.match(appJs, /id="education-quiz-ready-confirmation" type="checkbox"/);
  assert.match(appJs, /id="education-quiz-start-button" class="btn-wallet" type="button" disabled/);
  assert.match(appJs, /startButton\.disabled = !confirmation\.checked/);
  assert.match(appJs, /startButton\?\.addEventListener\('click', startEducationQuiz\)/);
  assert.match(appJs, /onclick="renderEducationQuizIntro\(\)">Start another attempt/);
});

test('submitted answers show the original explanation before the next timer starts', () => {
  const answerRouteStart = serverJs.indexOf("app.post('/api/education/quiz/answer'");
  const continueRouteStart = serverJs.indexOf("app.post('/api/education/quiz/continue'");
  assert.ok(answerRouteStart >= 0 && continueRouteStart > answerRouteStart);
  const answerRoute = serverJs.slice(answerRouteStart, continueRouteStart);
  assert.doesNotMatch(answerRoute, /INSERT INTO education_quiz_answers/);
  assert.match(serverJs, /feedback: getQuestionReview\(question\.id, answer\.selected_answer, Number\(answer\.timed_out\) === 1\)/);
  assert.match(appJs, /function renderEducationQuizFeedback\(attempt\)/);
  assert.match(appJs, /Correct! \$\{correctAnswer\} is the right answer/);
  assert.match(appJs, /Not quite\. The correct answer is \$\{correctAnswer\}/);
  assert.match(appJs, /escapeHTML\(feedback\.explanation\)/);
  assert.match(appJs, /continueEducationQuiz\(attempt\.id, attempt\.question_position\)/);
  assert.match(appJs, /walletFetch\('\/api\/education\/quiz\/continue'/);
  assert.match(serverJs, /app\.post\('\/api\/education\/quiz\/continue', requireWalletSession/);
});
