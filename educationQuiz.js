const crypto = require('crypto');

const QUESTIONS = [
  {
    id: 'Q1',
    question: 'Blastrr provides live brokerage capital deposits once a trader passes a two-stage evaluation process.',
    answer: 'FALSE',
    explanation: 'Blastrr is a simulated trading platform with no evaluation stages and no live brokerage deposits.'
  },
  {
    id: 'Q2',
    question: 'Traders on Blastrr can choose from six simulated account sizes ranging from $5,000 to $250,000, using leverage between 1x and 50x.',
    answer: 'TRUE',
    explanation: 'Blastrr offers six simulated account sizes ($5K–$250K) and leverage from 1x to 50x on eligible instruments.'
  },
  {
    id: 'Q3',
    question: 'To purchase a simulated trading plan on Blastrr, users connect a Web3 wallet and pay using fiat currency via credit card or bank transfer.',
    answer: 'FALSE',
    explanation: 'Users connect a compatible Web3 wallet and pay in USDT or supported USDC, not fiat currency.'
  },
  {
    id: 'Q4',
    question: "Under Blastrr's trading rules, a trader faces a 5% daily loss limit, a 10% static maximum drawdown, and a 20% profit target.",
    answer: 'TRUE',
    explanation: 'Those are the three core risk and target rules every pitch must get right.'
  },
  {
    id: 'Q5',
    question: 'If a trader successfully hits the 20% profit target without violating drawdown limits, their payout is automatically guaranteed.',
    answer: 'FALSE',
    explanation: 'Hitting the profit target does not guarantee a payout; withdrawals are subject to review, eligibility, fees, and reward-split terms.'
  },
  {
    id: 'Q6',
    question: 'News trading is permitted on Blastrr as long as the trader stays within the 5% daily loss limit.',
    answer: 'FALSE',
    explanation: 'News trading is strictly prohibited.'
  },
  {
    id: 'Q7',
    question: 'When recruiting affiliates, you should lead conversations with an initial trading account allocation of $2M to $5M, an official X badge, long-term partnership support, and custom commission tiers.',
    answer: 'TRUE',
    explanation: 'Those are the four pillars of the partner offer to lead with.'
  },
  {
    id: 'Q8',
    question: 'To close a reluctant creator quickly, outreach staff are encouraged to quote a standard 25% commission rate during the first DM.',
    answer: 'FALSE',
    explanation: 'Commission tiers are custom-negotiated per creator and confirmed by the partnerships lead; staff must never quote or invent a rate.'
  },
  {
    id: 'Q9',
    question: "In the six-stage creator pipeline, the 'Onboard' stage occurs immediately after 'Contact' and before 'Talking'.",
    answer: 'FALSE',
    explanation: 'The six stages in order are: Prospect → Contact → Talking → Onboard → Active → Earning.'
  },
  {
    id: 'Q10',
    question: 'When qualifying a prospect before outreach, high follower count is more important than whether their audience actually acts on what they post.',
    answer: 'FALSE',
    explanation: 'Reach is measured by followers or members who act on what they post, rather than vanity follower counts alone.'
  },
  {
    id: 'Q11',
    question: "A creator who frequently uses 'get-rich-quick' claims to drive high clicks is considered an ideal candidate under the Credibility signal.",
    answer: 'FALSE',
    explanation: 'Good credibility means an honest tone with no get-rich-quick claims.'
  },
  {
    id: 'Q12',
    question: 'The playbook instructs staff to copy and paste the three example recruitment posts word-for-word to maintain strict brand consistency.',
    answer: 'FALSE',
    explanation: 'Staff should paraphrase posts in their own voice and never paste them word-for-word.'
  },
  {
    id: 'Q13',
    question: 'Every effective recruitment post should contain four structural components: Hook, Offer, Proof of fit, and Action.',
    answer: 'TRUE',
    explanation: 'Those are the four parts of post anatomy.'
  },
  {
    id: 'Q14',
    question: 'In the four-touch DM sequence, the Day 1 opener should immediately list all trading rules and ask the prospect to sign up.',
    answer: 'FALSE',
    explanation: 'Day 1 is a short, personal opener referencing something specific they posted; the offer comes on Day 3.'
  },
  {
    id: 'Q15',
    question: "If a prospect has not replied after the Day 14 'Close the loop' message, you should delete them from your tracking sheet permanently.",
    answer: 'FALSE',
    explanation: 'On Day 14, you send a final note leaving the door open and move them to Nurture.'
  },
  {
    id: 'Q16',
    question: "During the 7-day onboarding process, a creator's tracked link, promo code, and analytics access should be set up on Day 1.",
    answer: 'TRUE',
    explanation: 'Day 0 is Welcome, and Day 1 is Set up (tracked link, promo code, and analytics access).'
  },
  {
    id: 'Q17',
    question: "On Day 4 of onboarding, staff should review the creator's first draft post to verify that the wording is accurate before it goes live.",
    answer: 'TRUE',
    explanation: 'Day 4 is reviewing the first post draft to ensure accurate wording.'
  },
  {
    id: 'Q18',
    question: 'Once a partner is active, relationship management requires a formal quarterly review to discuss scaling, tiers, and long-term plans.',
    answer: 'TRUE',
    explanation: 'Quarterly check-ins cover scaling, tiers, and long-term plans alongside weekly and monthly rhythms.'
  },
  {
    id: 'Q19',
    question: "Staff earn commission simply by getting a creator to sign an affiliate agreement, even if that creator's audience never buys a plan.",
    answer: 'FALSE',
    explanation: "Commission is earned on referred sales when the creator's audience buys a plan using their tracked link or promo code."
  },
  {
    id: 'Q20',
    question: 'The five weekly KPIs tracked for pipeline health are Contacted, Replies, Onboarded, Active, and Referred sales.',
    answer: 'TRUE',
    explanation: 'Those are the five weekly KPIs reviewed for pipeline health.'
  },
  {
    id: 'Q21',
    question: 'Using urgency tricks or high-pressure sales tactics is recommended when a creator hesitates to join during the DM sequence.',
    answer: 'FALSE',
    explanation: 'Pressure and urgency tricks are explicitly listed under what never to do.'
  },
  {
    id: 'Q22',
    question: "Promo-code discounts for a creator's audience are applied manually by customer support after the user completes checkout.",
    answer: 'FALSE',
    explanation: 'Promo-code discounts appear directly at checkout.'
  },
  {
    id: 'Q23',
    question: "Blastrr's target partner profiles span four categories: Forex influencers, active traders, content creators, and community leaders.",
    answer: 'TRUE',
    explanation: 'Those are the four partner categories recruited.'
  },
  {
    id: 'Q24',
    question: 'Every creator contact must be tracked in a shared sheet showing their current stage, last contact date, and next action.',
    answer: 'TRUE',
    explanation: 'Tracking stage, last contact date, and next action in a shared sheet is required for every contact.'
  },
  {
    id: 'Q25',
    question: "A creator who only wants to do a single, one-off promotional post is considered an ideal 'Fit' during prospecting.",
    answer: 'FALSE',
    explanation: 'Strong fit means being open to a long-term partnership rather than a one-off post.'
  },
  {
    id: 'Q26',
    question: 'When a prospect asks if the $2M–$5M partner allocation is real money they can withdraw immediately, you should clarify that all capital on Blastrr is simulated.',
    answer: 'TRUE',
    explanation: 'Capital is always described as simulated, never live brokerage deposits or guaranteed payouts.'
  },
  {
    id: 'Q27',
    question: "During the 7-day onboarding flow, the walkthrough of trading rules, do's and don'ts, and example posts happens on Day 0.",
    answer: 'FALSE',
    explanation: "Day 0 is Welcome; walking through the rules, do's and don'ts, and example posts happens on Day 2."
  },
  {
    id: 'Q28',
    question: 'In the weekly relationship rhythm, staff should send partners a quick Telegram check-in along with a link to their performance numbers.',
    answer: 'TRUE',
    explanation: 'That is the weekly cadence for ongoing partner management.'
  },
  {
    id: 'Q29',
    question: 'Weekly targets for KPIs such as Contacted, Replies, and Referred sales are determined independently by each outreach representative.',
    answer: 'FALSE',
    explanation: 'Targets for the five weekly KPIs are set by your manager.'
  },
  {
    id: 'Q30',
    question: "In the six-stage pipeline, a creator moves from 'Active' to 'Earning' once their referred audience purchases plans and commission begins flowing.",
    answer: 'TRUE',
    explanation: "'Active' means posting and referring, while 'Earning' is when commission flows from referred sales."
  }
];

const QUESTION_BY_ID = new Map(QUESTIONS.map(question => [question.id, question]));

function shuffle(values, randomInt = crypto.randomInt) {
  const shuffled = [...values];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const swapIndex = randomInt(index + 1);
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

function createQuestionOrder(randomInt) {
  return shuffle(QUESTIONS.map(question => question.id), randomInt);
}

function createOptionOrder(randomInt) {
  return shuffle(['TRUE', 'FALSE'], randomInt);
}

function getQuestion(id) {
  return QUESTION_BY_ID.get(id) || null;
}

function getQuestionReview(questionId, selectedAnswer, timedOut) {
  const question = getQuestion(questionId);
  if (!question) return null;
  return {
    question_id: question.id,
    question: question.question,
    selected_answer: selectedAnswer,
    timed_out: Boolean(timedOut),
    correct_answer: question.answer,
    is_correct: !timedOut && selectedAnswer === question.answer,
    explanation: question.explanation
  };
}

module.exports = {
  QUESTIONS,
  createOptionOrder,
  createQuestionOrder,
  getQuestion,
  getQuestionReview,
  shuffle
};
