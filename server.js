const express = require('express');
const path = require('path');
const crypto = require('crypto');
const net = require('node:net');
const https = require('https');
const { ethers } = require('ethers');
const db = require('./database');
const {
  QUESTIONS: EDUCATION_QUIZ_QUESTIONS,
  createOptionOrder,
  createQuestionOrder,
  getQuestion,
  getQuestionReview
} = require('./educationQuiz');
const defaultPlans = require('./config/plans.json');
const markets = require('./public/config/markets.json');
const forexMarkets = require('./public/config/forexMarkets.json');
const {
  USD_CONVERSION_SYMBOLS,
  calculateForexMargin,
  getQuoteToUsdRate,
  parseForexChartHistory,
  resolveForexStopTargetPrices
} = require('./forexRules');
const supportedMarkets = [...markets, ...forexMarkets];
const { CHAT_COOLDOWN_MS, moderateChatMessage } = require('./chatRules');
const {
  advanceRiskBaselines,
  calculateUnrealizedPnl,
  getActiveLock,
  getLiveRiskBalance,
  getMllFloor,
  getRiskBalance,
  getRiskBreach,
  getTradeMargin
} = require('./riskRules');
const { getProtectedPayoutBalance, getAvailableGrossWithdrawal, splitWithdrawal } = require('./payoutRules');
const { normalizeCashAmount } = require('./cashBalance');
const {
  calculateCryptoMargin,
  calculateFifoNettingSettlement,
  getTriggeredExitPrice,
  mergeTradeUpdateValues,
  planFifoNetting,
  resolveStopTargetPrices,
  summarizeOpenPositions
} = require('./tradeRules');
const { isLimitOrderTriggered } = require('./limitOrderRules');
const { calculateTradePerformance } = require('./performanceRules');
const { normalizeCrmRecord, normalizeCrmTask } = require('./businessDevelopmentCrm');
const { MarketDataService } = require('./marketDataService');
const { createMarketDataProviders } = require('./marketDataProviders');
const { selectWeightedReward, validatePackRewardPool } = require('./battlePassRewards');
const { completeBattlePassPackOpening } = require('./battlePassPackCompletion');
const {
  DEMO_ACCOUNT_TYPE,
  DEMO_ACCOUNT_DEFAULT_BALANCE,
  DEMO_ACCOUNT_DEFAULT_EXPIRY_DAYS,
  getDemoExpiryTimestamp,
  isDemoAccountExpired,
  normalizeXHandle
} = require('./demoAccounts');
const {
  SESSION_LIMIT_PER_IP,
  SESSION_IDLE_TIMEOUT_MS,
  hashSessionToken,
  createRateLimiter,
  registerWalletSession,
  getWalletSecurityStatus,
  markWalletSessionReauthenticated,
  clearWalletSecurityLock,
  cleanupExpiredWalletSessions
} = require('./ipSecurity');

const app = express();
const PORT = process.env.PORT || 4480;

const TREASURY_WALLET = '0x9c19edeba86b214db5b3d21da9416d5e5568365b';
const SOLANA_TREASURY_WALLET = 'A3AVrbzCYzqKEkBR7pDQGYgnAbmBF9qNMQDX84QpuRZx';
const SOLANA_TOKEN_ADDRESSES = {
  USDT: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB',
  USDC: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'
};
const SOLANA_TOKEN_PROGRAM_ID = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA';
const DISCLAIMER_VERSION = '2026-11-17-v2';
const MAINTENANCE_PAGE_IDS = ['home', 'trade', 'accounts', 'copytrading', 'leaderboard', 'blastrrpass', 'profile', 'plans', 'faq', 'docs'];

// --- SUPPORTED EVM CHAINS CONFIGURATION ---
const SUPPORTED_EVM_CHAINS = {
    1: {
        name: "Ethereum Mainnet",
        chainIdHex: "0x1",
        rpcUrl: process.env.ETHEREUM_RPC_URL || "https://ethereum-rpc.publicnode.com",
        tokens: {
            USDT: { address: "0xdac17f958d2ee523a2206206994597c13d831ec7", decimals: 6 },
            USDC: { address: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48", decimals: 6 }
        }
    },
    8453: {
        name: "Base",
        chainIdHex: "0x2105",
        rpcUrl: process.env.BASE_RPC_URL || "https://mainnet.base.org",
        tokens: {
            USDT: { address: "0xfde4c96c8593536e31f229ea8f37b2ada2699bb2", decimals: 6 },
            USDC: { address: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", decimals: 6 }
        }
    },
    137: {
        name: "Polygon PoS",
        chainIdHex: "0x89",
        rpcUrl: process.env.POLYGON_RPC_URL || "https://polygon-bor-rpc.publicnode.com",
        tokens: {
            USDT: { address: "0xc2132d05d31c914a87c6611c10748aeb04b58e8f", decimals: 6 },
            USDC: { address: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359", decimals: 6 }
        }
    },
    43114: {
        name: "Avalanche C-Chain",
        chainIdHex: "0xa86a",
        rpcUrl: process.env.AVALANCHE_RPC_URL || "https://avalanche-c-chain-rpc.publicnode.com",
        tokens: {
            USDT: { address: "0x9702230a8ea53601f5cd2dc00fdbc13d4df4a8c7", decimals: 6 },
            USDC: { address: "0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E", decimals: 6 }
        }
    },
    56: {
        name: "BNB Smart Chain",
        chainIdHex: "0x38",
        rpcUrl: process.env.BSC_RPC_URL || "https://bsc-dataseed.binance.org",
        tokens: {
            USDT: { address: "0x55d398326f99059fF775485246999027B3197955", decimals: 18 }
        }
    },
    448000: {
        name: "NullNet Private EVM",
        chainIdHex: "0x6d600",
        rpcUrl: "https://rpc.lunul.org",
        tokens: {
            USDT: { address: "0x7ec3659A8225ED474D7c662126616aE08545C29b", decimals: 18 }
        }
    }
};

function isValidPayoutSelection(walletType, chainId, assetSymbol) {
    if (walletType === 'SOLANA') {
        return chainId === 101 && Boolean(SOLANA_TOKEN_ADDRESSES[assetSymbol]);
    }
    return walletType === 'EVM' &&
        chainId !== 101 &&
        Boolean(SUPPORTED_EVM_CHAINS[chainId]?.tokens?.[assetSymbol]);
}

// --- 1. PROXY TRUST CONFIGURATION ---
app.set('trust proxy', 'loopback');

app.use(express.json({ limit: '32kb' }));
app.use(express.static(path.join(__dirname, 'public')));

// --- 2. IP-BASED RATE LIMITER & BINANCE CACHE ---
const copyFlatteningWallets = new Set();
const inFlightTradeExecutions = new Map();
const tradeExecutionWaiters = new Map();
const inFlightAccountTradeRequests = new Set();

function trackTradeExecution(walletAddress, response) {
  inFlightTradeExecutions.set(walletAddress, (inFlightTradeExecutions.get(walletAddress) || 0) + 1);
  let completed = false;
  const release = () => {
    if (completed) return;
    completed = true;
    const remaining = Math.max(0, (inFlightTradeExecutions.get(walletAddress) || 1) - 1);
    if (remaining > 0) {
      inFlightTradeExecutions.set(walletAddress, remaining);
      return;
    }
    inFlightTradeExecutions.delete(walletAddress);
    const waiters = tradeExecutionWaiters.get(walletAddress) || [];
    tradeExecutionWaiters.delete(walletAddress);
    waiters.forEach(resolve => resolve());
  };
  response.once('finish', release);
  return release;
}

function waitForTradeExecutions(walletAddress, callback) {
  if (!inFlightTradeExecutions.has(walletAddress)) return callback();
  const waiters = tradeExecutionWaiters.get(walletAddress) || [];
  waiters.push(callback);
  tradeExecutionWaiters.set(walletAddress, waiters);
}

const sensitiveLimiter = createRateLimiter(30, 60000);
const educationQuizLimiter = createRateLimiter(90, 60000, req => req.walletAddress || req.ip || 'unknown');
const challengeLimiter = createRateLimiter(10, 60000);
const walletSessionLimiter = createRateLimiter(10, 60000, req => `${req.ip || 'unknown'}:${req.walletAddress || 'unknown'}`);
const walletActionLimiter = createRateLimiter(30, 60000, req => req.walletAddress || 'unknown');
const chartLimiter = createRateLimiter(120, 60000, req => `${req.ip || 'unknown'}:${req.walletAddress || 'unknown'}`);
const publicActivityLimiter = createRateLimiter(60, 60000);

function initializeBattlePassPacks(callback = () => {}) {
  const dbGet = (sql, params = []) => new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => err ? reject(err) : resolve(row));
  });
  const dbAll = (sql, params = []) => new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => err ? reject(err) : resolve(rows));
  });
  const dbRun = (sql, params = []) => new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) return reject(err);
      resolve(this);
    });
  });
  const tiers = [
    { name: 'Paper', points: 100, xp: 500, rewardPoints: 100, discount: 91 },
    { name: 'Wood', points: 200, xp: 1000, rewardPoints: 200, discount: 92 },
    { name: 'Copper', points: 350, xp: 1500, rewardPoints: 300, discount: 93 },
    { name: 'Bronze', points: 550, xp: 2500, rewardPoints: 400, discount: 94 },
    { name: 'Iron', points: 800, xp: 3500, rewardPoints: 500, discount: 95 },
    { name: 'Steel', points: 1100, xp: 5000, rewardPoints: 650, discount: 96 },
    { name: 'Titanium', points: 1500, xp: 7000, rewardPoints: 800, discount: 97 },
    { name: 'Silver', points: 2000, xp: 10000, rewardPoints: 1000, discount: 97 },
    { name: 'Gold', points: 2600, xp: 15000, rewardPoints: 1500, discount: 98 }
  ];
  (async () => {
    const plans = await dbAll('SELECT id, name FROM plans WHERE active = 1 ORDER BY id');
    const accountOdds = 1;
    const pointsOdds = 56 - plans.length;
    if (pointsOdds <= 0) throw new Error('The active plan catalog is too large to seed balanced pack odds.');
    const accountRewards = [];
    for (const plan of plans) {
      const name = `Account reward: ${plan.name}`;
      await dbRun(
        `INSERT OR IGNORE INTO battlepass_rewards
         (name, description, reward_type, plan_id, quantity, active)
         VALUES (?, ?, 'ACCOUNT', ?, 1, 1)`,
        [name, `One ${plan.name} trading account, automatically allocated when this pack is opened.`, plan.id]
      );
      accountRewards.push(await dbGet('SELECT id FROM battlepass_rewards WHERE name = ?', [name]));
    }
    for (const tier of tiers) {
      const rewards = [
        {
          name: `${tier.discount}% account discount`,
          description: `${tier.discount}% off one account at checkout. The certificate is single-use and bound to the winning wallet.`,
          reward_type: 'DISCOUNT',
          discount_pct: tier.discount,
          xp_amount: 0,
          points_amount: 0,
          quantity: 1
        },
        {
          name: `${tier.name} XP bonus`,
          description: `Instantly add ${tier.xp.toLocaleString()} XP to your Battle Pass balance.`,
          reward_type: 'XP',
          discount_pct: null,
          xp_amount: tier.xp,
          points_amount: 0,
          quantity: 1
        },
        {
          name: `${tier.name} points bonus`,
          description: `Instantly add ${tier.rewardPoints.toLocaleString()} Battle Pass points to your balance.`,
          reward_type: 'POINTS',
          discount_pct: null,
          xp_amount: 0,
          points_amount: tier.rewardPoints,
          quantity: 1
        }
      ];
      for (const reward of rewards) {
        await dbRun(
          `INSERT OR IGNORE INTO battlepass_rewards
           (name, description, reward_type, discount_pct, xp_amount, points_amount, quantity, active)
           VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
          [
            reward.name, reward.description, reward.reward_type, reward.discount_pct,
            reward.xp_amount, reward.points_amount, reward.quantity
          ]
        );
      }
      await dbRun(
        'INSERT OR IGNORE INTO battlepass_packs (name, points_cost, active) VALUES (?, ?, 1)',
        [tier.name, tier.points]
      );
      const pack = await dbGet('SELECT id FROM battlepass_packs WHERE name = ?', [tier.name]);
      const existingEntries = await dbGet('SELECT COUNT(*) AS count FROM battlepass_pack_rewards WHERE pack_id = ?', [pack.id]);
      if (Number(existingEntries?.count) > 0) continue;
      const discountReward = await dbGet('SELECT id FROM battlepass_rewards WHERE name = ?', [`${tier.discount}% account discount`]);
      const xpReward = await dbGet('SELECT id FROM battlepass_rewards WHERE name = ?', [`${tier.name} XP bonus`]);
      const pointsReward = await dbGet('SELECT id FROM battlepass_rewards WHERE name = ?', [`${tier.name} points bonus`]);
      for (const accountReward of accountRewards) {
        if (!accountReward) continue;
        await dbRun(
          'INSERT INTO battlepass_pack_rewards (pack_id, reward_id, odds, max_drops) VALUES (?, ?, ?, 0)',
          [pack.id, accountReward.id, accountOdds]
        );
      }
      await dbRun(
        'INSERT INTO battlepass_pack_rewards (pack_id, reward_id, odds, max_drops) VALUES (?, ?, 8, 100)',
        [pack.id, discountReward.id]
      );
      await dbRun(
        'INSERT INTO battlepass_pack_rewards (pack_id, reward_id, odds, max_drops) VALUES (?, ?, 36, 0)',
        [pack.id, xpReward.id]
      );
      await dbRun(
        'INSERT INTO battlepass_pack_rewards (pack_id, reward_id, odds, max_drops) VALUES (?, ?, ?, 0)',
        [pack.id, pointsReward.id, pointsOdds]
      );
    }
  })().then(() => callback(null)).catch(error => {
    console.error('Unable to initialize Battle Pass reward packs:', error.message);
    callback(error);
  });
}

function seedPlans() {
  db.run('UPDATE plans SET price_usdt = base_price_usdt', priceErr => {
    if (priceErr) console.error('Unable to reset plan prices to full price:', priceErr.message);
  });
  const initializeRewards = () => db.run(
    `INSERT OR IGNORE INTO battlepass_plan_rewards (plan_id, xp_reward, points_reward)
     SELECT id, 1000, 100 FROM plans WHERE active = 1`,
    rewardErr => {
      if (rewardErr) return console.error('Unable to initialize battle pass plan rewards:', rewardErr.message);
      syncBattlePassPlanTasks(taskErr => {
        if (taskErr) return console.error('Unable to initialize plan purchase tasks:', taskErr.message);
        initializeBattlePassPacks(packErr => {
          if (packErr) return;
          issueDemoAccountsForAllKnownWallets(demoErr => {
            if (demoErr) {
              console.error('Unable to issue demo accounts to existing wallets:', demoErr.message);
              return;
            }
            console.log(`Initialized missing plans and Battle Pass reward packs from config/plans.json.`);
          });
        });
      }, true);
    }
  );
  const correctUntouchedWhaleAccounts = () => {
    const defaultWhalePlan = defaultPlans.find(plan => plan.name === 'Whale $250k');
    if (!defaultWhalePlan || defaultWhalePlan.simulated_capital !== 250000) {
      console.error('Unable to correct untouched Whale accounts because the configured capital is unexpected.');
      return initializeRewards();
    }
    db.get('SELECT id, simulated_capital FROM plans WHERE name = ? ORDER BY id LIMIT 1', [defaultWhalePlan.name], (lookupErr, whalePlan) => {
      if (lookupErr) {
        console.error('Unable to look up the Whale plan:', lookupErr.message);
        return;
      }
      if (!whalePlan || Number(whalePlan.simulated_capital) !== defaultWhalePlan.simulated_capital) {
        return initializeRewards();
      }
      db.run(
        `UPDATE accounts
         SET initial_balance = ?, current_balance = ?, current_equity = ?,
             high_water_mark = ?, daily_starting_balance = ?
         WHERE plan_id = ?
           AND status = 'ACTIVE' AND COALESCE(permanent_lock, 0) = 0
           AND lock_reason IS NULL AND COALESCE(admin_frozen, 0) = 0
           AND initial_balance = 250050 AND current_balance = 250050
           AND current_equity = 250050 AND high_water_mark = 250050
           AND daily_starting_balance = 250050
           AND NOT EXISTS (SELECT 1 FROM trades WHERE trades.account_id = accounts.id)
           AND NOT EXISTS (SELECT 1 FROM withdrawals WHERE withdrawals.account_id = accounts.id)`,
        [
          defaultWhalePlan.simulated_capital,
          defaultWhalePlan.simulated_capital,
          defaultWhalePlan.simulated_capital,
          defaultWhalePlan.simulated_capital,
          defaultWhalePlan.simulated_capital,
          whalePlan.id
        ],
        function(migrationErr) {
          if (migrationErr) return console.error('Unable to correct untouched Whale account balances:', migrationErr.message);
          if (this.changes) console.log(`Corrected ${this.changes} untouched Whale account balance(s) to $${defaultWhalePlan.simulated_capital}.`);
          initializeRewards();
        }
      );
    });
  };
  const finishPlanSeed = () => db.run(
    'UPDATE plan_seed_state SET seeded = 1 WHERE id = 1',
    seedErr => {
      if (seedErr) return console.error('Unable to mark the initial plan seed complete:', seedErr.message);
      correctUntouchedWhaleAccounts();
    }
  );
  const addMissingPlan = index => {
    if (index >= defaultPlans.length) return finishPlanSeed();
    const plan = defaultPlans[index];
    db.get('SELECT id FROM plans WHERE name = ? COLLATE NOCASE ORDER BY id LIMIT 1', [plan.name], (lookupErr, existing) => {
      if (lookupErr) return console.error('Unable to look up configured plan', lookupErr.message);
      if (existing) return addMissingPlan(index + 1);
      db.run(
        `INSERT INTO plans (name, base_price_usdt, price_usdt, simulated_capital, profit_target,
         max_drawdown_pct, daily_loss_pct, max_single_day_profit_pct, active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [
          plan.name,
          plan.base_price_usdt,
          plan.price_usdt,
          plan.simulated_capital,
          plan.profit_target,
          plan.max_drawdown_pct,
          plan.daily_loss_pct,
          plan.max_single_day_profit_pct
        ],
        insertErr => {
          if (insertErr) return console.error(`Unable to seed plan ${plan.name}`, insertErr.message);
          addMissingPlan(index + 1);
        }
      );
    });
  };
  db.get('SELECT seeded FROM plan_seed_state WHERE id = 1', [], (stateErr, state) => {
    if (stateErr || !state) {
      console.error('Unable to load initial plan seed state:', stateErr?.message || 'Seed state is unavailable.');
      return;
    }
    if (Number(state.seeded) === 1) return correctUntouchedWhaleAccounts();
    addMissingPlan(0);
  });
}

function ensureDemoAccount(walletAddress, callback) {
  db.get('SELECT enabled, expiry_days, initial_balance FROM demo_account_settings WHERE id = 1', [], (settingsErr, settings) => {
    if (settingsErr) return callback(settingsErr);
    if (!settings || Number(settings.enabled) !== 1) return callback(null, false);
    db.get(
      `SELECT 1 FROM accounts WHERE LOWER(wallet_address) = LOWER(?) AND account_type = 'DEMO'`,
      [walletAddress],
      (existingErr, existing) => {
        if (existingErr) return callback(existingErr);
        if (existing) return callback(null, false);
        const balance = Number(settings.initial_balance);
        const expiryDays = Number(settings.expiry_days);
        let expiresAt;
        try {
          expiresAt = getDemoExpiryTimestamp(Date.now(), expiryDays);
        } catch (validationErr) {
          return callback(validationErr);
        }
        const accountId = `demo_${crypto.randomBytes(12).toString('hex')}`;
        db.run(
          `INSERT INTO accounts
           (id, wallet_address, plan_id, account_type, expires_at, initial_balance,
            current_balance, current_equity, high_water_mark, daily_starting_balance, risk_day, status)
           VALUES (?, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE')`,
          [
            accountId, walletAddress, DEMO_ACCOUNT_TYPE, expiresAt,
            balance, balance, balance, balance, balance, new Date().toISOString().slice(0, 10)
          ],
          function(insertErr) {
            if (insertErr?.code === 'SQLITE_CONSTRAINT') return callback(null, false);
            callback(insertErr, !insertErr);
          }
        );
      }
    );
  });
}

function issueDemoAccountsForAllKnownWallets(callback) {
  db.all(
    `SELECT wallet_address FROM users WHERE wallet_address IS NOT NULL
     UNION
     SELECT wallet_address FROM accounts WHERE wallet_address IS NOT NULL
     ORDER BY wallet_address`,
    [],
    (walletsErr, wallets) => {
      if (walletsErr) return callback(walletsErr);
      let issued = 0;
      const issueNext = index => {
        if (index >= wallets.length) return callback(null, issued);
        ensureDemoAccount(wallets[index].wallet_address, (issueErr, created) => {
          if (issueErr) return callback(issueErr);
          if (created) issued += 1;
          issueNext(index + 1);
        });
      };
      issueNext(0);
    }
  );
}

function deleteAllDemoAccounts(callback) {
  db.serialize(() => {
    db.run('BEGIN IMMEDIATE', beginErr => {
      if (beginErr) return callback(beginErr);
      const demoIds = `SELECT id FROM accounts WHERE account_type = 'DEMO'`;
      const demoTrades = `SELECT id FROM trades WHERE account_id IN (${demoIds})`;
      const statements = [
        `DELETE FROM support_ticket_messages WHERE ticket_id IN
         (SELECT id FROM support_tickets WHERE account_id IN (${demoIds}))`,
        `DELETE FROM support_ticket_admin_reads WHERE ticket_id IN
         (SELECT id FROM support_tickets WHERE account_id IN (${demoIds}))`,
        `DELETE FROM support_tickets WHERE account_id IN (${demoIds})`,
        `DELETE FROM review_moderation_actions WHERE account_id IN (${demoIds})`,
        `DELETE FROM user_reviews WHERE account_id IN (${demoIds})`,
        `DELETE FROM account_trade_journals WHERE account_id IN (${demoIds})`,
        `DELETE FROM daily_account_summaries WHERE account_id IN (${demoIds})`,
        `DELETE FROM trade_copy_links WHERE leader_trade_id IN (${demoTrades}) OR follower_trade_id IN (${demoTrades})`,
        `DELETE FROM trade_copy_leader_trades WHERE leader_trade_id IN (${demoTrades})`,
        `DELETE FROM trade_copy_actions WHERE follower_account_id IN (${demoIds}) OR leader_trade_id IN (${demoTrades}) OR follower_trade_id IN (${demoTrades})`,
        `DELETE FROM trade_copy_group_members WHERE account_id IN (${demoIds})`,
        `DELETE FROM hedging_alert_accounts WHERE account_id IN (${demoIds}) OR trade_id IN (${demoTrades})`,
        `DELETE FROM withdrawals WHERE account_id IN (${demoIds})`,
        `DELETE FROM trades WHERE account_id IN (${demoIds})`,
        `DELETE FROM accounts WHERE account_type = 'DEMO'`
      ];
      const rollback = error => db.run('ROLLBACK', () => callback(error));
      const runNext = index => {
        if (index >= statements.length) {
          return db.run('COMMIT', commitErr => commitErr ? rollback(commitErr) : callback(null));
        }
        db.run(statements[index], err => err ? rollback(err) : runNext(index + 1));
      };
      db.run(
        'UPDATE demo_account_settings SET enabled = 0, updated_at = CURRENT_TIMESTAMP WHERE id = 1',
        settingsErr => settingsErr ? rollback(settingsErr) : runNext(0)
      );
    });
  });
}

setTimeout(seedPlans, 1000);

const tradeChallenges = new Map();
const adminBalanceChallenges = new Map();
const WALLET_SESSION_DURATION_MS = 12 * 60 * 60 * 1000;
const LOGIN_IP_RETENTION_DAYS = 180;
setTimeout(cleanupExpiredLoginIpEvents, 5000);
setInterval(cleanupExpiredLoginIpEvents, 24 * 60 * 60 * 1000);
setTimeout(() => cleanupExpiredWalletSessions(db, err => {
  if (err) console.error('Unable to expire wallet sessions:', err.message);
}), 5000);
setInterval(() => cleanupExpiredWalletSessions(db, err => {
  if (err) console.error('Unable to expire wallet sessions:', err.message);
}), 60 * 1000);
const forexChartHistoryCache = new Map();
const marketPriceStreamClients = new Set();
const forexChartTimeframes = Object.freeze({
  '1m': { interval: '1m', range: '5d', barSeconds: 60 },
  '5m': { interval: '5m', range: '5d', barSeconds: 300 },
  '15m': { interval: '15m', range: '1mo', barSeconds: 900 },
  '1h': { interval: '1h', range: '1mo', barSeconds: 3600 },
  '4h': { interval: '1h', range: '3mo', barSeconds: 14400 },
  '1d': { interval: '1h', range: '1y', barSeconds: 86400 }
});
// Resolve retired symbols only for existing open trades; new orders use markets from markets.json.
const legacyTradeMarkets = new Map([
  ['BINANCE:BTCUSDT', { source: 'BINANCE_SPOT', pair: 'BTCUSDT' }],
  ['BINANCE:ETHUSDT', { source: 'BINANCE_SPOT', pair: 'ETHUSDT' }],
  ['BINANCE:SOLUSDT', { source: 'BINANCE_SPOT', pair: 'SOLUSDT' }],
  ['BINANCE:BTCUSDT.P', { source: 'BINANCE_PERP', pair: 'BTCUSDT' }],
  ['BINANCE:ETHUSDT.P', { source: 'BINANCE_PERP', pair: 'ETHUSDT' }],
  ['BINANCE:SOLUSDT.P', { source: 'BINANCE_PERP', pair: 'SOLUSDT' }],
  ['BYBIT:XAUUSDT.P', { source: 'BITGET_PERP', pair: 'XAUUSDT' }],
  ['BYBIT:XAGUSDT.P', { source: 'BITGET_PERP', pair: 'XAGUSDT' }],
  ['CAPITALCOM:US100', { source: 'BITGET_PERP', pair: 'NDX100USDT' }],
  ['TVC:USOIL', { source: 'SIMULATED', pair: 'CL', base: 72, amplitude: 0.8 }]
]);

const marketDataMarkets = [
  ...Array.from(legacyTradeMarkets, ([symbol, market]) => ({
    ...market,
    symbol,
    type: market.source === 'SIMULATED' ? 'CFD' : 'FUTURE'
  })),
  ...supportedMarkets
];
const marketDataService = new MarketDataService({
  markets: marketDataMarkets,
  providers: createMarketDataProviders(),
  onProviderError: ({ source, symbol, error }) => {
    console.warn(`Market data provider ${source}${symbol ? ` (${symbol})` : ''}:`, error.message);
  }
});

function broadcastMarketDataQuote(quote) {
  const message = `data: ${JSON.stringify(quote)}\n\n`;
  for (const client of marketPriceStreamClients) {
    if (client.res.destroyed || client.res.writableEnded) {
      clearInterval(client.heartbeat);
      marketPriceStreamClients.delete(client);
    } else if (client.filter(quote)) {
      client.res.write(message);
    }
  }
}

marketDataService.on('quote', broadcastMarketDataQuote);
marketDataService.start();

function getTradeMarket(symbol) {
  return supportedMarkets.find(item => item.symbol === symbol) || legacyTradeMarkets.get(symbol);
}

function getForexChartHistory(market, timeframe) {
  const config = forexChartTimeframes[timeframe];
  if (!config) return Promise.reject(new Error('Choose a supported Forex chart timeframe.'));
  const cacheKey = `${market.symbol}:${timeframe}`;
  const cached = forexChartHistoryCache.get(cacheKey);
  if (cached?.data && cached.expiresAt > Date.now()) return Promise.resolve(cached.data);
  if (cached?.promise) return cached.promise;

  const yahooSymbol = market.history_symbol || `${market.base_currency}${market.quote_currency}=X`;
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahooSymbol)}?range=${config.range}&interval=${config.interval}`;
  const historyPromise = new Promise((resolve, reject) => {
    const request = https.get(url, {
      timeout: 8000,
      headers: { 'User-Agent': 'Mozilla/5.0' }
    }, response => {
      let body = '';
      response.setEncoding('utf8');
      response.on('data', chunk => { body += chunk; });
      response.on('end', () => {
        if (response.statusCode !== 200) return reject(new Error(`Yahoo Finance returned HTTP ${response.statusCode}.`));
        try {
          const payload = JSON.parse(body);
          if (payload.chart?.error) {
            return reject(new Error(payload.chart.error.description || 'Yahoo Finance returned a chart error.'));
          }
          const history = parseForexChartHistory(payload, config.barSeconds);
          if (!market.history_symbol) return resolve(history);
          getAuthoritativeQuote(market, 72 * 60 * 60 * 1000).then(quote => {
            const latestClose = history.candles[history.candles.length - 1].close;
            const offset = quote.price - latestClose;
            const shiftPrice = value => value == null ? null : value + offset;
            resolve({
              candles: history.candles.map(candle => ({
                ...candle,
                open: shiftPrice(candle.open),
                high: shiftPrice(candle.high),
                low: shiftPrice(candle.low),
                close: shiftPrice(candle.close)
              })),
              stats: {
                ...history.stats,
                referencePrice: shiftPrice(history.stats.referencePrice),
                highPrice: shiftPrice(history.stats.highPrice),
                lowPrice: shiftPrice(history.stats.lowPrice)
              }
            });
          }).catch(reject);
        } catch (error) {
          reject(new Error(`Unable to parse Yahoo Finance Forex history: ${error.message}`));
        }
      });
    });
    request.on('timeout', () => request.destroy(new Error('Yahoo Finance chart request timed out.')));
    request.on('error', reject);
  });
  forexChartHistoryCache.set(cacheKey, { promise: historyPromise });
  historyPromise.then(data => {
    forexChartHistoryCache.set(cacheKey, { data, expiresAt: Date.now() + 60000 });
  }).catch(() => forexChartHistoryCache.delete(cacheKey));
  return historyPromise;
}

const FOREX_MAX_QUOTE_AGE_MS = 30000;
const CRYPTO_MAX_QUOTE_AGE_MS = 5000;

function getMarketQuoteMaxAgeMs(market) {
  return market?.asset_class === 'FOREX' ? FOREX_MAX_QUOTE_AGE_MS : CRYPTO_MAX_QUOTE_AGE_MS;
}

function getAuthoritativeQuote(market, maxAgeMs = getMarketQuoteMaxAgeMs(market)) {
  return Promise.resolve().then(() => marketDataService.getQuote(market.symbol, maxAgeMs));
}

function getAuthoritativePrice(market, maxAgeMs = getMarketQuoteMaxAgeMs(market)) {
  return getAuthoritativeQuote(market, maxAgeMs).then(quote => quote.price);
}

function getForexQuoteToUsdRate(market, pricesBySymbol) {
  if (market.asset_class !== 'FOREX') return 1;
  return getQuoteToUsdRate(market.quote_currency, pricesBySymbol);
}

function getLiveForexQuoteToUsdRate(market, maxAgeMs = getMarketQuoteMaxAgeMs(market)) {
  if (market.asset_class !== 'FOREX' || market.quote_currency === 'USD') return Promise.resolve(1);
  const symbol = USD_CONVERSION_SYMBOLS[market.quote_currency];
  const conversionMarket = getTradeMarket(symbol);
  if (!conversionMarket) return Promise.reject(new Error(`Forex conversion market is not configured for ${market.quote_currency}.`));
  return getAuthoritativePrice(conversionMarket, maxAgeMs)
    .then(price => getQuoteToUsdRate(market.quote_currency, new Map([[symbol, price]])));
}

function loadTradePrices(trades) {
  const requiredMarkets = new Map();
  for (const trade of trades) {
    const market = getTradeMarket(trade.symbol);
    if (!market) throw new Error(`Trade market is not configured: ${trade.symbol}`);
    requiredMarkets.set(market.symbol, market);
    if (market.asset_class === 'FOREX') {
      const conversionSymbol = USD_CONVERSION_SYMBOLS[market.quote_currency];
      if (conversionSymbol) {
        const conversionMarket = getTradeMarket(conversionSymbol);
        if (!conversionMarket) throw new Error(`Forex conversion market is not configured: ${conversionSymbol}`);
        requiredMarkets.set(conversionSymbol, conversionMarket);
      }
    }
  }
  return Promise.all([...requiredMarkets].map(async ([symbol, market]) => [symbol, await getAuthoritativePrice(market)]))
    .then(prices => new Map(prices));
}

function loadAccountWithLiveRisk(accountId, callback) {
  db.get(
    `SELECT a.*, p.name AS plan_name, p.profit_target, p.simulated_capital,
     p.max_drawdown_pct, p.daily_loss_pct,
     COALESCE((SELECT SUM(w.amount) FROM withdrawals w
       WHERE w.account_id = a.id AND w.status = 'PENDING'), 0) AS pending_withdrawal_amount
     FROM accounts a JOIN plans p ON a.plan_id = p.id WHERE a.id = ?`,
    [accountId],
    (accountErr, account) => {
      if (accountErr) return callback(accountErr);
      if (!account) return callback(new Error('Account not found.'));
      db.all(
        `SELECT * FROM trades WHERE account_id = ? AND status IN ('OPEN', 'PENDING')`,
        [accountId],
        (tradesErr, trades) => {
          if (tradesErr) return callback(tradesErr);
          const allTrades = trades || [];
          const openTrades = allTrades.filter(trade => trade.status === 'OPEN');
          const pendingOrders = allTrades.filter(trade => trade.status === 'PENDING');
          let pricesPromise;
          try {
            pricesPromise = loadTradePrices(allTrades);
          } catch (priceError) {
            return callback(priceError);
          }
          pricesPromise.then(pricesBySymbol => {
              const quoteRatesBySymbol = new Map();
              for (const trade of allTrades) {
                const market = getTradeMarket(trade.symbol);
                if (market.asset_class === 'FOREX') {
                  quoteRatesBySymbol.set(trade.symbol, getForexQuoteToUsdRate(market, pricesBySymbol));
                }
              }
              account.risk_balance = getLiveRiskBalance(account, allTrades, pricesBySymbol, quoteRatesBySymbol);
              account.open_trades = [...openTrades, ...pendingOrders].map(trade => {
                const currentPrice = pricesBySymbol.get(trade.symbol);
                const unrealizedPnl = trade.status === 'PENDING'
                  ? 0
                  : calculateUnrealizedPnl(trade, currentPrice, quoteRatesBySymbol.get(trade.symbol) ?? 1);
                return {
                  ...trade,
                  current_price: currentPrice,
                  unrealized_pnl: unrealizedPnl,
                  live_pnl: Number(trade.pnl || 0) + unrealizedPnl
                };
              });
              account.open_positions = summarizeOpenPositions(account.open_trades).map(position => ({
                ...position,
                current_price: pricesBySymbol.get(position.symbol)
              }));
              callback(null, account);
            })
            .catch(callback);
        }
      );
    }
  );
}

const BASE58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';

function decodeBase58(value) {
  if (typeof value !== 'string' || !value || !/^[1-9A-HJ-NP-Za-km-z]+$/.test(value)) return null;
  let decoded = 0n;
  for (const character of value) {
    const digit = BASE58_ALPHABET.indexOf(character);
    if (digit < 0) return null;
    decoded = decoded * 58n + BigInt(digit);
  }
  const bytes = [];
  while (decoded > 0n) {
    bytes.unshift(Number(decoded & 255n));
    decoded >>= 8n;
  }
  const leadingZeroes = value.match(/^1*/)[0].length;
  return Buffer.concat([Buffer.alloc(leadingZeroes), Buffer.from(bytes)]);
}

function getWalletType(wallet) {
  if (typeof wallet !== 'string') return null;
  if (ethers.isAddress(wallet)) return 'EVM';
  return decodeBase58(wallet)?.length === 32 ? 'SOLANA' : null;
}

function normalizeWalletAddress(wallet, walletType = getWalletType(wallet)) {
  if (walletType === 'EVM' && ethers.isAddress(wallet)) return wallet.toLowerCase();
  if (walletType === 'SOLANA' && decodeBase58(wallet)?.length === 32) return wallet;
  return null;
}

function walletSqlPredicate(column, walletType) {
  return walletType === 'SOLANA' ? `${column} = ?` : `LOWER(${column}) = LOWER(?)`;
}

function verifyTradeSignature(wallet, walletType, message, signature) {
  if (walletType === 'EVM') return ethers.verifyMessage(message, signature).toLowerCase() === wallet;
  const publicKeyBytes = decodeBase58(wallet);
  const signatureBytes = Buffer.from(signature, 'base64');
  if (!publicKeyBytes || publicKeyBytes.length !== 32 || signatureBytes.length !== 64 ||
      signatureBytes.toString('base64') !== signature) return false;
  const publicKey = crypto.createPublicKey({
    key: Buffer.concat([Buffer.from('302a300506032b6570032100', 'hex'), publicKeyBytes]),
    format: 'der',
    type: 'spki'
  });
  return crypto.verify(null, Buffer.from(message, 'utf8'), publicKey, signatureBytes);
}

function requireTradeSignature(req, res, next) {
  const { wallet_address: wallet, signature, challenge } = req.body;
  const walletType = req.body?.wallet_type || getWalletType(wallet);
  const normalizedWallet = normalizeWalletAddress(wallet, walletType);
  if (!normalizedWallet || typeof signature !== 'string' || typeof challenge !== 'string') {
    return res.status(401).json({ error: 'A signed wallet challenge is required.' });
  }

  const stored = tradeChallenges.get(challenge);
  tradeChallenges.delete(challenge);
  if (!stored || stored.walletAddress !== normalizedWallet || stored.walletType !== walletType || stored.expiresAt <= Date.now()) {
    return res.status(401).json({ error: 'Wallet challenge expired or already used.' });
  }

  try {
    if (!verifyTradeSignature(normalizedWallet, walletType, stored.message, signature)) {
      return res.status(401).json({ error: 'Wallet signature does not match.' });
    }
  } catch {
    return res.status(401).json({ error: 'Wallet signature is invalid.' });
  }
  req.walletAddress = normalizedWallet;
  req.walletType = walletType;
  guardSupportStaffAccess(normalizedWallet, req, res, next);
}

const CUSTOM_STAFF_SHARED_ROUTES = new Set([
  'POST /api/auth/wallet-session',
  'POST /api/auth/wallet-session/reauthorize',
  'GET /api/auth/role',
  'GET /api/user/security-status',
  'GET /api/user/disclaimer-consent',
  'POST /api/user/disclaimer-consent',
  'GET /api/staff/shift/current',
  'POST /api/staff/shift/start',
  'POST /api/staff/shift/heartbeat',
  'POST /api/staff/shift/presence',
  'POST /api/staff/shift/justify',
  'GET /api/staff/shift/calendar',
  'POST /api/staff/shift/daily-entry',
  'POST /api/staff/shift/end'
]);
const STAFF_CULTURE_AGREEMENT_VERSION = 'blastrr-life-culture-2026-12-01-v1';
const STAFF_SHIFT_HOUR_MS = 60 * 60 * 1000;
const CUSTOM_STAFF_VIEW_KEYS = new Set([
  'support_tickets',
  'support_reviews',
  'business_development',
  'staff_activity'
]);

function getCustomStaffRole(wallet, callback) {
  const walletPredicate = getWalletType(wallet) === 'SOLANA'
    ? 'a.wallet_address = ?'
    : 'LOWER(a.wallet_address) = LOWER(?)';
  db.all(
    `SELECT r.id, r.name, v.view_key
     FROM custom_staff_assignments a
     JOIN custom_staff_roles r ON r.id = a.role_id AND r.active = 1
     LEFT JOIN custom_staff_role_views v ON v.role_id = r.id
     WHERE ${walletPredicate} AND a.active = 1
     ORDER BY v.view_key`,
    [wallet],
    (err, rows) => {
      if (err) return callback(err);
      if (!rows?.length) return callback(null, null);
      callback(null, {
        id: rows[0].id,
        name: rows[0].name,
        views: [...new Set(rows.map(row => row.view_key).filter(Boolean))]
      });
    }
  );
}

function getCustomStaffViewForRoute(method, routePath) {
  if (method === 'GET' && routePath === '/api/staff/tickets') return 'support_tickets';
  if (method === 'POST' && ['/api/staff/tickets/action', '/api/staff/tickets/accept'].includes(routePath)) return 'support_tickets';
  if (method === 'GET' && routePath === '/api/staff/reviews') return 'support_reviews';
  if (method === 'POST' && routePath === '/api/staff/reviews/action') return 'support_reviews';
  if (method === 'GET' && routePath === '/api/admin/staff-shifts') return 'staff_activity';
  if (method === 'GET' && routePath === '/api/admin/staff-shifts/calendar') return 'staff_activity';
  if (method === 'POST' && routePath === '/api/admin/staff-shifts/settings') return 'staff_activity';
  if (routePath.startsWith('/api/bd/')) return 'business_development';
  return null;
}

function guardSupportStaffAccess(wallet, req, res, next) {
  const walletPredicate = getWalletType(wallet) === 'SOLANA'
    ? 'wallet_address = ?'
    : 'LOWER(wallet_address) = LOWER(?)';
  db.get(
    `SELECT
       EXISTS (SELECT 1 FROM admins WHERE ${walletPredicate.replaceAll('wallet_address', 'admins.wallet_address')}) AS is_admin,
       EXISTS (SELECT 1 FROM support_staff WHERE ${walletPredicate.replaceAll('wallet_address', 'support_staff.wallet_address')} AND active = 1) AS is_support,
       (EXISTS (SELECT 1 FROM business_development_staff WHERE ${walletPredicate.replaceAll('wallet_address', 'business_development_staff.wallet_address')} AND active = 1)
         OR EXISTS (SELECT 1 FROM custom_staff_assignments a
           JOIN custom_staff_roles r ON r.id = a.role_id AND r.active = 1
           JOIN custom_staff_role_views v ON v.role_id = r.id AND v.view_key = 'business_development'
           WHERE ${walletPredicate.replaceAll('wallet_address', 'a.wallet_address')} AND a.active = 1)) AS is_bd,
       EXISTS (SELECT 1 FROM business_development_staff
         WHERE ${walletPredicate.replaceAll('wallet_address', 'business_development_staff.wallet_address')} AND active = 1) AS is_direct_bd,
       EXISTS (SELECT 1 FROM business_development_staff
         WHERE ${walletPredicate.replaceAll('wallet_address', 'business_development_staff.wallet_address')} AND active = 1 AND is_intern = 1) AS is_bd_intern,
       EXISTS (SELECT 1 FROM custom_staff_assignments a
         JOIN custom_staff_roles r ON r.id = a.role_id AND r.active = 1
         WHERE ${walletPredicate.replaceAll('wallet_address', 'a.wallet_address')} AND a.active = 1) AS is_custom`,
    [wallet, wallet, wallet, wallet, wallet, wallet, wallet],
    (err, roles) => {
      if (err) return res.status(500).json({ error: 'Unable to verify staff access.' });
      if (roles?.is_admin) return next();
      const requestRoute = `${req.method} ${req.path}`;
      const continueToRoute = () => {
        if (roles?.is_support || roles?.is_bd || roles?.is_custom) {
          req.staffRoleLabel = roles.is_support
            ? 'SUPPORT'
            : roles.is_bd
              ? roles.is_bd_intern ? 'BUSINESS_DEVELOPMENT_INTERN' : 'BUSINESS_DEVELOPMENT'
              : 'CUSTOM_STAFF';
          return recordStaffActivityRequest(req, res, next);
        }
        next();
      };
      if (roles?.is_custom && !roles?.is_support && !roles?.is_direct_bd) {
        if (CUSTOM_STAFF_SHARED_ROUTES.has(requestRoute)) return continueToRoute();
        return getCustomStaffRole(wallet, (roleErr, customRole) => {
          if (roleErr) return res.status(500).json({ error: 'Unable to verify custom staff role access.' });
          const routeView = getCustomStaffViewForRoute(req.method, req.path);
          if (customRole && routeView && customRole.views.includes(routeView)) return continueToRoute();
          return res.status(403).json({ error: 'This staff role does not have access to that workspace.' });
        });
      }
      continueToRoute();
    }
  );
}

function requireWalletSession(req, res, next) {
  const authorization = req.get('authorization') || '';
  const match = /^Bearer ([a-f0-9]{64})$/.exec(authorization);
  if (!match) {
    return res.status(401).json({ error: 'A valid wallet session is required.' });
  }
  const tokenHash = hashSessionToken(match[1]);
  db.get(
    `SELECT wallet_address, ip_address, reauthenticated_at, last_seen_at FROM wallet_sessions
     WHERE token_hash = ? AND expires_at > ? AND last_seen_at > ? AND revoked_at IS NULL`,
    [tokenHash, Date.now(), Date.now() - SESSION_IDLE_TIMEOUT_MS],
    (err, session) => {
      if (err) return res.status(500).json({ error: 'Unable to verify wallet session.' });
      if (!session) return res.status(401).json({ error: 'A valid wallet session is required.' });
      const requestedWallet = req.body?.wallet_address || req.query.wallet;
      const sessionWalletType = getWalletType(session.wallet_address);
      if (requestedWallet && normalizeWalletAddress(requestedWallet) !==
          normalizeWalletAddress(session.wallet_address, sessionWalletType)) {
        return res.status(403).json({ error: 'Wallet session does not match the requested wallet.' });
      }
      db.run('UPDATE wallet_sessions SET last_seen_at = ? WHERE token_hash = ?', [Date.now(), tokenHash], touchErr => {
        if (touchErr) return res.status(500).json({ error: 'Unable to refresh wallet session.' });
        req.walletAddress = normalizeWalletAddress(session.wallet_address, sessionWalletType);
        req.walletType = sessionWalletType;
        req.walletSessionIp = session.ip_address;
        req.walletSessionTokenHash = tokenHash;
        req.walletSessionReauthenticatedAt = session.reauthenticated_at;
        req.walletSessionIdleMs = Math.max(0, Date.now() - Number(session.last_seen_at));
        guardSupportStaffAccess(req.walletAddress, req, res, next);
      });
    }
  );
}

function requireSupportStaff(req, res, next) {
  const walletPredicate = req.walletType === 'SOLANA'
    ? 'wallet_address = ?'
    : 'LOWER(wallet_address) = LOWER(?)';
  const customView = req.path === '/api/staff/tickets' ||
    req.path === '/api/staff/tickets/action' ||
    req.path === '/api/staff/tickets/accept'
    ? 'support_tickets'
    : 'support_reviews';
  db.get(
    `SELECT role FROM support_staff
     WHERE ${walletPredicate} AND active = 1
     UNION ALL
     SELECT 'CUSTOM_SUPPORT' AS role FROM custom_staff_assignments a
     JOIN custom_staff_roles r ON r.id = a.role_id AND r.active = 1
     JOIN custom_staff_role_views v ON v.role_id = r.id AND v.view_key = ?
     WHERE ${walletPredicate.replaceAll('wallet_address', 'a.wallet_address')} AND a.active = 1
     LIMIT 1`,
    [req.walletAddress, customView, req.walletAddress],
    (err, staff) => {
      if (err) return res.status(500).json({ error: 'Unable to verify support staff role.' });
      if (!staff || !['SUPPORT', 'CUSTOM_SUPPORT'].includes(staff.role)) {
        return res.status(403).json({ error: 'Support staff access required.' });
      }
      requireActiveStaffShift(req, res, next);
    }
  );
}

function requireBusinessDevelopmentStaff(req, res, next) {
  const walletPredicate = req.walletType === 'SOLANA'
    ? 'wallet_address = ?'
    : 'LOWER(wallet_address) = LOWER(?)';
  db.get(
    `SELECT CASE WHEN is_intern = 1 THEN 0 ELSE 1 END AS requires_shift
     FROM business_development_staff
     WHERE ${walletPredicate} AND active = 1
     UNION ALL
     SELECT 1 AS requires_shift FROM custom_staff_assignments a
     JOIN custom_staff_roles r ON r.id = a.role_id AND r.active = 1
     JOIN custom_staff_role_views v ON v.role_id = r.id AND v.view_key = 'business_development'
     WHERE ${walletPredicate.replaceAll('wallet_address', 'a.wallet_address')} AND a.active = 1
     LIMIT 1`,
    [req.walletAddress, req.walletAddress],
    (err, staff) => {
      if (err) return res.status(500).json({ error: 'Unable to verify Business Development role.' });
      if (!staff) return res.status(403).json({ error: 'Business Development staff access required.' });
      if (Number(staff.requires_shift) === 0) return next();
      requireActiveStaffShift(req, res, next);
    }
  );
}

function requireAdminSession(req, res, next) {
  const walletPredicate = req.walletType === 'SOLANA'
    ? 'wallet_address = ?'
    : 'LOWER(wallet_address) = LOWER(?)';
  db.get(
    `SELECT role FROM admins WHERE ${walletPredicate}`,
    [req.walletAddress],
    (err, admin) => {
      if (err) return res.status(500).json({ error: 'Unable to verify administrator role.' });
      if (!admin || !['SUPER_ADMIN', 'ADMIN'].includes(admin.role)) {
        return res.status(403).json({ error: 'Administrator access required.' });
      }
      req.adminWalletAddress = req.walletAddress;
      next();
    }
  );
}

function requireAnyStaff(req, res, next) {
  const walletPredicate = req.walletType === 'SOLANA'
    ? 'wallet_address = ?'
    : 'LOWER(wallet_address) = LOWER(?)';
  db.get(
    `SELECT
       EXISTS (SELECT 1 FROM support_staff WHERE ${walletPredicate.replaceAll('wallet_address', 'support_staff.wallet_address')} AND active = 1)
       OR EXISTS (SELECT 1 FROM business_development_staff WHERE ${walletPredicate.replaceAll('wallet_address', 'business_development_staff.wallet_address')} AND active = 1)
       OR EXISTS (SELECT 1 FROM custom_staff_assignments a
         JOIN custom_staff_roles r ON r.id = a.role_id AND r.active = 1
         WHERE ${walletPredicate.replaceAll('wallet_address', 'a.wallet_address')} AND a.active = 1) AS is_staff,
       EXISTS (SELECT 1 FROM business_development_staff
         WHERE ${walletPredicate.replaceAll('wallet_address', 'business_development_staff.wallet_address')} AND active = 1 AND is_intern = 1) AS is_bd_intern`,
    [req.walletAddress, req.walletAddress, req.walletAddress, req.walletAddress],
    (err, row) => {
      if (err) return res.status(500).json({ error: 'Unable to verify staff access.' });
      if (!row?.is_staff) return res.status(403).json({ error: 'Staff access required.' });
      req.isBusinessDevelopmentIntern = Boolean(row.is_bd_intern);
      next();
    }
  );
}

function requireShiftEligibleStaff(req, res, next) {
  if (req.isBusinessDevelopmentIntern) {
    return res.status(403).json({ error: 'Business Development Intern roles do not use scheduled shifts.' });
  }
  next();
}

function getStaffShiftHours(shift, now, callback) {
  db.all(
    `SELECT hour_index, active_seconds, inactive_seconds, justification, justification_submitted_at
     FROM staff_shift_hourly_activity WHERE shift_id = ? ORDER BY hour_index`,
    [shift.id],
    (err, rows) => {
      if (err) return callback(err);
      const durationMs = Math.max(0, Number(shift.ended_at || now) - Number(shift.started_at));
      const completedHours = Math.floor(durationMs / STAFF_SHIFT_HOUR_MS);
      const hours = (rows || []).map(row => {
        const activeSeconds = Number(row.active_seconds) || 0;
        const inactiveSeconds = Number(row.inactive_seconds) || 0;
        const totalSeconds = activeSeconds + inactiveSeconds;
        return {
          ...row,
          active_seconds: activeSeconds,
          inactive_seconds: inactiveSeconds,
          total_seconds: totalSeconds,
          active_percent: totalSeconds ? Math.round((activeSeconds / totalSeconds) * 1000) / 10 : null,
          below_target: totalSeconds > 0 &&
            (activeSeconds / totalSeconds) * 100 < Number(shift.target_active_percent)
        };
      });
      const pendingHourNotes = hours.filter(hour =>
        Number(hour.hour_index) < completedHours &&
        hour.below_target &&
        !String(hour.justification || '').trim()
      );
      callback(null, { hours, pending_hour_notes: pendingHourNotes });
    }
  );
}

function getStaffShiftSnapshot(wallet, callback) {
  const walletPredicate = getWalletType(wallet) === 'SOLANA'
    ? 'wallet_address = ?'
    : 'LOWER(wallet_address) = LOWER(?)';
  db.get(
    `SELECT * FROM staff_shifts WHERE ${walletPredicate} AND ended_at IS NULL ORDER BY started_at DESC LIMIT 1`,
    [wallet],
    (err, shift) => {
      if (err) return callback(err);
      if (!shift) return callback(null, null);
      getStaffShiftHours(shift, Date.now(), (hoursErr, result) => {
        if (hoursErr) return callback(hoursErr);
        const safeShift = Object.fromEntries(
          Object.entries(shift).filter(([key]) => key !== 'session_token_hash')
        );
        const activeSeconds = Number(shift.active_seconds) || 0;
        const inactiveSeconds = Number(shift.inactive_seconds) || 0;
        const totalSeconds = activeSeconds + inactiveSeconds;
        callback(null, {
          ...safeShift,
          active_seconds: activeSeconds,
          inactive_seconds: inactiveSeconds,
          total_seconds: totalSeconds,
          active_percent: totalSeconds ? Math.round((activeSeconds / totalSeconds) * 1000) / 10 : null,
          hours: result.hours,
          pending_hour_notes: result.pending_hour_notes
        });
      });
    }
  );
}

function getStaffShiftPeriodSummaries(wallet, callback) {
  const walletPredicate = getWalletType(wallet) === 'SOLANA'
    ? 'wallet_address = ?'
    : 'LOWER(wallet_address) = LOWER(?)';
  const now = Date.now();
  const weekStart = now - 7 * 24 * STAFF_SHIFT_HOUR_MS;
  const monthStart = now - 30 * 24 * STAFF_SHIFT_HOUR_MS;
  db.get(
    `SELECT
       SUM(CASE WHEN started_at >= ? THEN active_seconds ELSE 0 END) AS week_active,
       SUM(CASE WHEN started_at >= ? THEN inactive_seconds ELSE 0 END) AS week_inactive,
       SUM(active_seconds) AS month_active,
       SUM(inactive_seconds) AS month_inactive
     FROM staff_shifts
     WHERE ${walletPredicate} AND started_at >= ?`,
    [weekStart, weekStart, wallet, monthStart],
    (err, row) => {
      if (err) return callback(err);
      const summarize = (active, inactive) => {
        const activeSeconds = Number(active) || 0;
        const inactiveSeconds = Number(inactive) || 0;
        const totalSeconds = activeSeconds + inactiveSeconds;
        return {
          active_seconds: activeSeconds,
          inactive_seconds: inactiveSeconds,
          total_seconds: totalSeconds,
          active_percent: totalSeconds ? Math.round((activeSeconds / totalSeconds) * 1000) / 10 : null
        };
      };
      callback(null, {
        last_7_days: summarize(row?.week_active, row?.week_inactive),
        last_30_days: summarize(row?.month_active, row?.month_inactive)
      });
    }
  );
}

function getBusinessDevelopmentSalesSummary(wallet, callback) {
  const walletPredicate = getWalletType(wallet) === 'SOLANA'
    ? 'officer_wallet = ?'
    : 'LOWER(officer_wallet) = LOWER(?)';
  db.get(
    `SELECT 1 FROM business_development_creator_assignments
     WHERE ${walletPredicate} LIMIT 1`,
    [wallet],
    (assignmentErr, assignment) => {
      if (assignmentErr) return callback(assignmentErr);
      if (!assignment) return callback(null, null);
      const now = Date.now();
      const todayStart = new Date();
      todayStart.setUTCHours(0, 0, 0, 0);
      const dayStart = todayStart.getTime();
      const priorSevenDayStart = dayStart - 7 * 24 * STAFF_SHIFT_HOUR_MS;
      const weekStart = now - 7 * 24 * STAFF_SHIFT_HOUR_MS;
      const priorWeekStart = weekStart - 7 * 24 * STAFF_SHIFT_HOUR_MS;
      const utcMonthStart = new Date();
      utcMonthStart.setUTCHours(0, 0, 0, 0);
      utcMonthStart.setUTCDate(1);
      const monthStart = utcMonthStart.getTime();
      const priorMonthStart = Date.UTC(utcMonthStart.getUTCFullYear(), utcMonthStart.getUTCMonth() - 1, 1);
      db.get(
        `WITH RECURSIVE network(root_wallet, wallet_address, depth, path) AS (
           SELECT a.creator_wallet, a.creator_wallet, 0, ',' || LOWER(a.creator_wallet) || ','
           FROM business_development_creator_assignments a
           WHERE LOWER(a.officer_wallet) = LOWER(?)
           UNION ALL
           SELECT network.root_wallet, child.wallet_address, network.depth + 1,
                  network.path || LOWER(child.wallet_address) || ','
           FROM network
           JOIN users child ON LOWER(child.referred_by) = LOWER(network.wallet_address)
           WHERE network.depth < 32
             AND instr(network.path, ',' || LOWER(child.wallet_address) || ',') = 0
             AND NOT EXISTS (
               SELECT 1 FROM business_development_creator_assignments other
               WHERE LOWER(other.creator_wallet) = LOWER(child.wallet_address)
                 AND LOWER(other.officer_wallet) != LOWER(?)
             )
         ),
         confirmed_sales AS (
           SELECT DISTINCT p.tx_hash, p.amount_usdt,
                  CAST(strftime('%s', p.created_at) AS INTEGER) * 1000 AS created_ms
           FROM network
           JOIN purchases p ON LOWER(p.wallet_address) = LOWER(network.wallet_address)
           WHERE network.depth > 0 AND p.chain_id > 0 AND p.amount_usdt > 0
             AND UPPER(COALESCE(p.payment_asset, 'USDT')) IN ('USDT', 'USDC')
             AND SUBSTR(LOWER(p.tx_hash), 1, 5) NOT IN ('free_', 'pass_')
             AND EXISTS (
               SELECT 1 FROM referrals r
               WHERE r.purchase_tx_hash = p.tx_hash
                 AND LOWER(r.referrer_wallet) = LOWER(network.root_wallet)
             )
         )
         SELECT
           SUM(CASE WHEN created_ms >= ? THEN 1 ELSE 0 END) AS daily_count,
           SUM(CASE WHEN created_ms >= ? THEN amount_usdt ELSE 0 END) AS daily_value,
           SUM(CASE WHEN created_ms >= ? THEN 1 ELSE 0 END) AS weekly_count,
           SUM(CASE WHEN created_ms >= ? THEN amount_usdt ELSE 0 END) AS weekly_value,
           SUM(CASE WHEN created_ms >= ? AND created_ms < ? THEN 1 ELSE 0 END) AS prior_week_count,
           SUM(CASE WHEN created_ms >= ? AND created_ms < ? THEN amount_usdt ELSE 0 END) AS prior_week_value,
           SUM(CASE WHEN created_ms >= ? THEN 1 ELSE 0 END) AS monthly_count,
           SUM(CASE WHEN created_ms >= ? THEN amount_usdt ELSE 0 END) AS monthly_value,
           SUM(CASE WHEN created_ms >= ? AND created_ms < ? THEN 1 ELSE 0 END) AS prior_month_count,
           SUM(CASE WHEN created_ms >= ? AND created_ms < ? THEN amount_usdt ELSE 0 END) AS prior_month_value,
           COUNT(*) AS all_time_count, COALESCE(SUM(amount_usdt), 0) AS all_time_value,
           SUM(CASE WHEN created_ms >= ? AND created_ms < ? THEN amount_usdt ELSE 0 END) AS prior_7_day_value
         FROM confirmed_sales`,
        [
          wallet, wallet,
          dayStart, dayStart,
          weekStart, weekStart,
          priorWeekStart, priorWeekStart, weekStart, weekStart,
          monthStart, monthStart,
          priorMonthStart, priorMonthStart, monthStart, monthStart,
          priorSevenDayStart, dayStart
        ],
        (salesErr, row) => {
          if (salesErr) return callback(salesErr);
          const metric = (count, value) => ({
            count: Number(count) || 0,
            value_usdt: Number(value) || 0
          });
          callback(null, {
            daily: metric(row?.daily_count, row?.daily_value),
            weekly: metric(row?.weekly_count, row?.weekly_value),
            monthly: metric(row?.monthly_count, row?.monthly_value),
            all_time: metric(row?.all_time_count, row?.all_time_value),
            prior_week: metric(row?.prior_week_count, row?.prior_week_value),
            prior_month: metric(row?.prior_month_count, row?.prior_month_value),
            prior_7_day_daily_average_usdt: (Number(row?.prior_7_day_value) || 0) / 7
          });
        }
      );
    }
  );
}

function getStaffCalendarData(wallet, month, startAt, endAt, callback) {
  const walletPredicate = getWalletType(wallet) === 'SOLANA'
    ? 's.wallet_address = ?'
    : 'LOWER(s.wallet_address) = LOWER(?)';
  const entryPredicate = getWalletType(wallet) === 'SOLANA'
    ? 'wallet_address = ?'
    : 'LOWER(wallet_address) = LOWER(?)';
  const [year, monthNumber] = month.split('-').map(Number);
  const firstDay = `${month}-01`;
  const lastDay = new Date(Date.UTC(year, monthNumber, 0)).toISOString().slice(0, 10);
  db.all(
    `SELECT s.id, s.started_at, s.ended_at, s.target_active_percent,
            h.hour_index, h.active_seconds, h.inactive_seconds
     FROM staff_shifts s
     LEFT JOIN staff_shift_hourly_activity h ON h.shift_id = s.id
     WHERE ${walletPredicate} AND s.started_at < ?
       AND COALESCE(s.ended_at, s.last_heartbeat_at) >= ?
     ORDER BY s.started_at, h.hour_index`,
    [wallet, endAt, startAt],
    (shiftErr, rows) => {
      if (shiftErr) return callback(shiftErr);
      const shifts = new Map();
      for (const row of rows || []) {
        if (!shifts.has(row.id)) {
          shifts.set(row.id, {
            id: row.id,
            started_at: row.started_at,
            ended_at: row.ended_at,
            target_active_percent: Number(row.target_active_percent),
            hours: []
          });
        }
        if (row.hour_index !== null) {
          shifts.get(row.id).hours.push({
            hour_index: Number(row.hour_index),
            active_seconds: Number(row.active_seconds) || 0,
            inactive_seconds: Number(row.inactive_seconds) || 0
          });
        }
      }
      db.all(
        `SELECT id, day, entry_type, body, created_at
         FROM staff_daily_entries WHERE ${entryPredicate} AND day BETWEEN ? AND ?
         ORDER BY day DESC, created_at DESC`,
        [wallet, firstDay, lastDay],
        (entriesErr, entries) => {
          if (entriesErr) return callback(entriesErr);
          callback(null, { month, shifts: [...shifts.values()], entries: entries || [] });
        }
      );
    }
  );
}

function requireActiveStaffShift(req, res, next) {
  getStaffShiftSnapshot(req.walletAddress, (err, shift) => {
    if (err) return res.status(500).json({ error: 'Unable to load the active staff shift.' });
    if (!shift) {
      return res.status(409).json({
        error: 'Start a shift and accept the current staff agreement before opening this workspace.',
        staff_shift_required: true
      });
    }
    recordStaffShiftHeartbeat(shift, Date.now(), true, heartbeatErr => {
      if (heartbeatErr) {
        if (heartbeatErr.message === 'STAFF_SHIFT_HEARTBEAT_CONFLICT') {
          return res.status(409).json({ error: 'A newer activity update was already recorded. Retry this workspace action.' });
        }
        return res.status(500).json({ error: 'Unable to update staff shift activity.' });
      }
      getStaffShiftSnapshot(req.walletAddress, (updatedErr, updatedShift) => {
        if (updatedErr) return res.status(500).json({ error: 'Unable to verify completed hourly activity.' });
        if (updatedShift.pending_hour_notes.length) {
          return res.status(409).json({
            error: 'Add a note for each completed hour below the activity target before continuing.',
            staff_shift_justification_required: true,
            pending_hour_notes: updatedShift.pending_hour_notes
          });
        }
        req.staffShift = updatedShift;
        next();
      });
    });
  });
}

function requireStaffShiftReviewer(req, res, next) {
  const walletPredicate = req.walletType === 'SOLANA'
    ? 'a.wallet_address = ?'
    : 'LOWER(a.wallet_address) = LOWER(?)';
  const adminPredicate = req.walletType === 'SOLANA'
    ? 'wallet_address = ?'
    : 'LOWER(wallet_address) = LOWER(?)';
  db.get(`SELECT 1 FROM admins WHERE ${adminPredicate}`, [req.walletAddress], (adminErr, admin) => {
    if (adminErr) return res.status(500).json({ error: 'Unable to verify administrator access.' });
    if (admin) return next();
    db.get(
      `SELECT 1 FROM custom_staff_assignments a
       JOIN custom_staff_roles r ON r.id = a.role_id AND r.active = 1
       JOIN custom_staff_role_views v ON v.role_id = r.id AND v.view_key = 'staff_activity'
       WHERE ${walletPredicate} AND a.active = 1 LIMIT 1`,
      [req.walletAddress],
      (roleErr, reviewer) => {
        if (roleErr) return res.status(500).json({ error: 'Unable to verify staff activity review access.' });
        if (!reviewer) return res.status(403).json({ error: 'Administrator or staff activity reviewer access required.' });
        next();
      }
    );
  });
}

function recordStaffActivityEvent(wallet, staffRole, shiftId, action, responseStatus, callback) {
  db.run(
    `INSERT INTO staff_activity_events
       (shift_id, wallet_address, staff_role, action, response_status, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [shiftId || null, wallet, staffRole, action, responseStatus ?? null, Date.now()],
    function(err) {
      callback(err, this?.lastID);
    }
  );
}

function recordStaffActivityRequest(req, res, next) {
  const actionRoute = req.path;
  const shouldRecord =
    (actionRoute.startsWith('/api/staff/') && !actionRoute.startsWith('/api/staff/shift/')) ||
    (actionRoute.startsWith('/api/bd/') && actionRoute !== '/api/bd/activity') ||
    actionRoute === '/api/admin/staff-shifts' ||
    (actionRoute.startsWith('/api/') &&
      ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) &&
      !['/api/auth/wallet-session', '/api/auth/wallet-session/reauthorize'].includes(actionRoute) &&
      actionRoute !== '/api/staff/shift/heartbeat');
  if (!shouldRecord) return next();
  const walletPredicate = req.walletType === 'SOLANA'
    ? 'wallet_address = ?'
    : 'LOWER(wallet_address) = LOWER(?)';
  db.get(
    `SELECT id FROM staff_shifts
     WHERE ${walletPredicate} AND ended_at IS NULL ORDER BY started_at DESC LIMIT 1`,
    [req.walletAddress],
    (shiftErr, shift) => {
      if (shiftErr) return res.status(500).json({ error: 'Unable to record the staff activity event.' });
      recordStaffActivityEvent(
        req.walletAddress,
        req.staffRoleLabel,
        shift?.id || null,
        `${req.method} ${actionRoute}`,
        null,
        (insertErr, eventId) => {
          if (insertErr) return res.status(500).json({ error: 'Unable to record the staff activity event.' });
          res.once('finish', () => {
            db.run(
              'UPDATE staff_activity_events SET response_status = ? WHERE id = ?',
              [res.statusCode, eventId],
              updateErr => {
                if (updateErr) console.error('Unable to record staff activity response status:', updateErr.message);
              }
            );
          });
          next();
        }
      );
    }
  );
}

function recordStaffShiftHeartbeat(shift, now, isActive, callback) {
  const lastHeartbeat = Number(shift.last_heartbeat_at);
  const end = Math.max(lastHeartbeat, now);
  const elapsedMs = end - lastHeartbeat;
  const activeSignal = isActive && elapsedMs <= 60_000;
  const buckets = new Map();
  let cursor = Math.max(lastHeartbeat, Number(shift.started_at));
  while (cursor < end) {
    const hourIndex = Math.floor((cursor - Number(shift.started_at)) / STAFF_SHIFT_HOUR_MS);
    const nextBoundary = Number(shift.started_at) + (hourIndex + 1) * STAFF_SHIFT_HOUR_MS;
    const segmentEnd = Math.min(end, nextBoundary);
    const seconds = Math.floor((segmentEnd - cursor) / 1000);
    if (seconds > 0) {
      const bucket = buckets.get(hourIndex) || { active: 0, inactive: 0 };
      bucket[activeSignal ? 'active' : 'inactive'] += seconds;
      buckets.set(hourIndex, bucket);
    }
    cursor = segmentEnd;
  }
  const totalSeconds = Math.floor(elapsedMs / 1000);
  db.serialize(() => {
    db.run('BEGIN IMMEDIATE', beginErr => {
      if (beginErr) return callback(beginErr);
      const rollback = err => db.run('ROLLBACK', () => callback(err));
      db.run(
        `UPDATE staff_shifts SET active_seconds = active_seconds + ?,
           inactive_seconds = inactive_seconds + ?, last_heartbeat_at = ?
         WHERE id = ? AND last_heartbeat_at = ? AND ended_at IS NULL`,
        [
          activeSignal ? totalSeconds : 0,
          activeSignal ? 0 : totalSeconds,
          now,
          shift.id,
          lastHeartbeat
        ],
        function(updateErr) {
          if (updateErr) return rollback(updateErr);
          if (this.changes !== 1) return rollback(new Error('STAFF_SHIFT_HEARTBEAT_CONFLICT'));
          const entries = [...buckets.entries()];
          let index = 0;
          const writeNext = () => {
            if (index >= entries.length) {
              return db.run('COMMIT', commitErr => commitErr ? rollback(commitErr) : callback(null));
            }
            const [hourIndex, bucket] = entries[index++];
            db.run(
              `INSERT INTO staff_shift_hourly_activity (shift_id, hour_index, active_seconds, inactive_seconds)
               VALUES (?, ?, ?, ?)
               ON CONFLICT(shift_id, hour_index) DO UPDATE SET
                 active_seconds = active_seconds + excluded.active_seconds,
                 inactive_seconds = inactive_seconds + excluded.inactive_seconds`,
              [shift.id, hourIndex, bucket.active, bucket.inactive],
              writeErr => writeErr ? rollback(writeErr) : writeNext()
            );
          };
          writeNext();
        }
      );
    });
  });
}

function requireWalletNotSoftLocked(req, res, next) {
  getWalletSecurityStatus(db, req.walletAddress, req.walletSessionTokenHash, (err, status) => {
    if (err) return res.status(500).json({ error: 'Unable to verify wallet security status.' });
    if (!status.softLocked) return next();
    req.walletSecurityLock = status.lock;
    res.set('X-Wallet-Soft-Locked', 'true');
    if (status.reauthenticationRequired) res.set('X-Wallet-Reauthentication-Required', 'true');
    res.status(423).json({
      error: 'Trading and chart access are temporarily disabled for this wallet. Create a support ticket for review.',
      wallet_soft_locked: true,
      locked_at: status.lock.locked_at,
      reauthentication_required: status.reauthenticationRequired
    });
  });
}

function requireWalletNotSoftLockedForNewCopyActions(req, res, next) {
  if (req.body?.active !== true) return next();
  requireWalletNotSoftLocked(req, res, next);
}

function requireSameWalletReauthentication(req, res, next) {
  const sessionWallet = req.walletAddress;
  const sessionWalletType = req.walletType;
  requireTradeSignature(req, res, () => {
    const signedWallet = req.walletAddress;
    const signedWalletType = req.walletType;
    req.walletAddress = sessionWallet;
    req.walletType = sessionWalletType;
    if (signedWallet !== sessionWallet || signedWalletType !== sessionWalletType) {
      return res.status(403).json({ error: 'The signed wallet does not match this wallet session.' });
    }
    next();
  });
}

function requireUserNotSuspended(req, res, next) {
  const wallet = req.walletAddress || req.body?.wallet_address;
  if (!normalizeWalletAddress(wallet, req.walletType || getWalletType(wallet))) {
    return res.status(401).json({ error: 'A valid wallet session is required.' });
  }
  db.get(
    'SELECT admin_suspended, admin_suspend_reason FROM users WHERE LOWER(wallet_address) = LOWER(?)',
    [wallet],
    (err, user) => {
      if (err) return res.status(500).json({ error: 'Unable to verify user account access.' });
      if (Number(user?.admin_suspended) === 1) {
        return res.status(403).json({
          error: `This user account is suspended by an administrator${user.admin_suspend_reason ? `: ${user.admin_suspend_reason}` : '.'}`,
          user_suspended: true
        });
      }
      next();
    }
  );
}

function recordWalletLogin(wallet, ipAddress, callback) {
  db.serialize(() => {
    db.run('BEGIN IMMEDIATE', beginErr => {
      if (beginErr) return callback(beginErr);
      const rollback = err => db.run('ROLLBACK', () => callback(err));
      db.run(
        `DELETE FROM user_login_ip_events
         WHERE created_at < datetime('now', ?)`,
        [`-${LOGIN_IP_RETENTION_DAYS} days`],
        cleanupErr => {
          if (cleanupErr) return rollback(cleanupErr);
          db.get(
            `SELECT 1 FROM user_login_ip_events
             WHERE LOWER(wallet_address) = LOWER(?) AND ip_address = ? LIMIT 1`,
            [wallet, ipAddress],
            (lookupErr, previousLogin) => {
              if (lookupErr) return rollback(lookupErr);
              const isNewIp = previousLogin ? 0 : 1;
              db.get(
                `SELECT wallet_address, onboarding_complete FROM users WHERE LOWER(wallet_address) = LOWER(?) LIMIT 1`,
                [wallet],
                (identityErr, existingWallet) => {
                  if (identityErr) return rollback(identityErr);
                  if (existingWallet &&
                      normalizeWalletAddress(existingWallet.wallet_address) !== normalizeWalletAddress(wallet)) {
                    return rollback(Object.assign(
                      new Error('This Solana address conflicts with an existing wallet identity and cannot be registered.'),
                      { code: 'WALLET_IDENTITY_CONFLICT' }
                    ));
                  }
                  db.run(
                    'INSERT OR IGNORE INTO users (wallet_address, onboarding_complete) VALUES (?, 0)',
                    [wallet],
                    userErr => {
                      if (userErr) return rollback(userErr);
                      db.run(
                        `INSERT INTO user_login_ip_events (wallet_address, ip_address, is_new_ip)
                         VALUES (?, ?, ?)`,
                        [wallet, ipAddress, isNewIp],
                        insertErr => {
                          if (insertErr) return rollback(insertErr);
                          db.run('COMMIT', commitErr => {
                            if (commitErr) return rollback(commitErr);
                            recordStaffTraderIpOverlap(wallet, ipAddress, alertErr => {
                              if (alertErr) console.error('Unable to check for shared staff/trader login IP:', alertErr.message);
                              callback(null, {
                                isNewIp,
                                onboardingRequired: !existingWallet || Number(existingWallet.onboarding_complete) === 0
                              });
                            });
                          });
                        }
                      );
                    }
                  );
                }
              );
            }
          );
        }
      );
    });
  });
}

function getWalletActivityClassification(wallet, callback) {
  const walletPredicate = getWalletAddressPredicate('wallet_address', wallet);
  const qualifyWallet = table => walletPredicate.replaceAll('wallet_address', `${table}.wallet_address`);
  db.get(
    `SELECT
       EXISTS (SELECT 1 FROM admins WHERE ${qualifyWallet('admins')}) AS is_admin,
       (EXISTS (SELECT 1 FROM support_staff WHERE ${qualifyWallet('support_staff')} AND active = 1)
         OR EXISTS (SELECT 1 FROM business_development_staff WHERE ${qualifyWallet('business_development_staff')} AND active = 1)
         OR EXISTS (SELECT 1 FROM custom_staff_assignments a
           JOIN custom_staff_roles r ON r.id = a.role_id AND r.active = 1
           WHERE ${qualifyWallet('a')} AND a.active = 1)) AS is_staff,
       (EXISTS (SELECT 1 FROM accounts WHERE ${qualifyWallet('accounts')})
         OR EXISTS (SELECT 1 FROM purchases WHERE ${qualifyWallet('purchases')})) AS is_trader`,
    [wallet, wallet, wallet, wallet, wallet, wallet],
    callback
  );
}

function areWalletAddressesEqual(first, second) {
  if (getWalletType(first) === 'SOLANA' || getWalletType(second) === 'SOLANA') return first === second;
  return String(first || '').toLowerCase() === String(second || '').toLowerCase();
}

function recordStaffTraderIpOverlap(wallet, ipAddress, callback) {
  if (!ipAddress || ipAddress === 'unknown') return callback(null);
  db.get(
    'SELECT alerts_enabled FROM staff_ip_security_settings WHERE id = 1',
    [],
    (settingsErr, settings) => {
      if (settingsErr) return callback(settingsErr);
      if (Number(settings?.alerts_enabled) !== 1) return callback(null);
      getWalletActivityClassification(wallet, (classificationErr, classification) => {
        if (classificationErr) return callback(classificationErr);
        if (classification?.is_admin || (!classification?.is_staff && !classification?.is_trader)) return callback(null);
        db.all(
            `SELECT wallet_address FROM user_login_ip_events
             WHERE ip_address = ?
             GROUP BY wallet_address
             ORDER BY MAX(id) DESC LIMIT 100`,
            [ipAddress],
            (walletsErr, rows) => {
              if (walletsErr) return callback(walletsErr);
              const peers = (rows || []).map(row => row.wallet_address)
                .filter(peerWallet => !areWalletAddressesEqual(peerWallet, wallet));
              const overlaps = [];
              let index = 0;
              const inspectNext = () => {
                if (index >= peers.length) return saveNext();
                const peerWallet = peers[index++];
                getWalletActivityClassification(peerWallet, (peerErr, peer) => {
                  if (peerErr) return callback(peerErr);
                  if (peer?.is_admin) return inspectNext();
                  if (classification.is_staff && peer?.is_trader && !peer?.is_staff) {
                    overlaps.push({ staffWallet: wallet, traderWallet: peerWallet });
                  } else if (!classification.is_staff && classification.is_trader && peer?.is_staff) {
                    overlaps.push({ staffWallet: peerWallet, traderWallet: wallet });
                  }
                  inspectNext();
                });
              };
              let saved = 0;
              const saveNext = () => {
                if (saved >= overlaps.length) return callback(null);
                const overlap = overlaps[saved++];
                const day = new Date().toISOString().slice(0, 10);
                const staffWalletKey = getWalletType(overlap.staffWallet) === 'SOLANA'
                  ? overlap.staffWallet
                  : overlap.staffWallet.toLowerCase();
                const traderWalletKey = getWalletType(overlap.traderWallet) === 'SOLANA'
                  ? overlap.traderWallet
                  : overlap.traderWallet.toLowerCase();
                const ipHash = crypto.createHash('sha256').update(ipAddress).digest('hex');
                const eventKey = `staff-trader-ip-overlap:${day}:${crypto.createHash('sha256')
                  .update(`${staffWalletKey}\0${traderWalletKey}\0${ipHash}`).digest('hex')}`;
                const message = `Shared IP alert: staff wallet ${overlap.staffWallet} and trader wallet ${overlap.traderWallet} signed in from ${ipAddress}. No automatic action was taken.`;
                db.run(
                  `INSERT OR IGNORE INTO admin_notifications (event_key, event_type, message, metadata_json)
                   VALUES (?, 'STAFF_TRADER_IP_OVERLAP', ?, ?)`,
                  [eventKey, message, JSON.stringify({
                    staff_wallet: overlap.staffWallet,
                    trader_wallet: overlap.traderWallet,
                    ip_address: ipAddress
                  })],
                  insertErr => insertErr ? callback(insertErr) : saveNext()
                );
              };
              inspectNext();
            }
        );
      });
    }
  );
}

function cleanupExpiredLoginIpEvents() {
  db.run(
    `DELETE FROM user_login_ip_events WHERE created_at < datetime('now', ?)`,
    [`-${LOGIN_IP_RETENTION_DAYS} days`],
    err => {
      if (err) console.error('Unable to expire old login IP records:', err.message);
    }
  );
}

function lockAccount(accountId, breach, callback) {
  const status = breach.permanent ? 'PERMANENTLY_LOCKED' : 'LOCKED';
  const finish = lock => {
    if (!lock.permanent) return callback(null, lock);
    db.run(
      `UPDATE trade_copy_groups SET active = 0, updated_at = CURRENT_TIMESTAMP
       WHERE id IN (
         SELECT group_id FROM trade_copy_group_members
         WHERE account_id = ? AND role = 'LEADER'
       )`,
      [accountId],
      deactivateErr => {
        if (deactivateErr) return callback(deactivateErr);
        db.run(
          'DELETE FROM trade_copy_group_members WHERE account_id = ?',
          [accountId],
          removeErr => removeErr ? callback(removeErr) : callback(null, lock)
        );
      }
    );
  };
  db.run(
    `UPDATE accounts SET status = ?, lock_reason = ?, locked_until = ?, permanent_lock = ?
     WHERE id = ? AND NOT (COALESCE(permanent_lock, 0) = 1 AND ? = 0)`,
    [status, breach.reason, breach.lockedUntil, breach.permanent ? 1 : 0, accountId, breach.permanent ? 1 : 0],
    function(updateErr) {
      if (updateErr) return callback(updateErr);
      if (this.changes > 0) return finish(breach);
      db.get(
        `SELECT lock_reason, locked_until, permanent_lock FROM accounts WHERE id = ?`,
        [accountId],
        (selectErr, row) => {
          if (selectErr) return callback(selectErr);
          if (!row) return callback(new Error('Account not found while applying risk lock.'));
          finish(getActiveLock(row) || breach);
        }
      );
    }
  );
}

function settleBreachWithinTransaction(account, breach, callback) {
  const openTrades = account.open_trades || [];
  const settleNext = (index) => {
    if (index >= openTrades.length) {
      return lockAccount(account.id, breach, (lockErr, appliedLock) => {
        if (lockErr) return callback(lockErr);
        account.status = appliedLock.permanent ? 'PERMANENTLY_LOCKED' : 'LOCKED';
        account.lock_reason = appliedLock.reason;
        account.locked_until = appliedLock.lockedUntil;
        account.permanent_lock = appliedLock.permanent ? 1 : 0;
        callback(null, appliedLock);
      });
    }

    const trade = openTrades[index];
    const isPending = trade.status === 'PENDING';
    if ((!isPending && (trade.current_price == null || !Number.isFinite(Number(trade.current_price)) ||
        Number(trade.current_price) <= 0)) || trade.live_pnl == null ||
        !Number.isFinite(Number(trade.live_pnl))) {
      return callback(new Error(`Cannot close breached account trade ${trade.id} without its live price.`));
    }
    const tradePnl = isPending ? 0 : Number(trade.live_pnl);
    const returnedMargin = getTradeMargin(trade) + tradePnl;
    db.run(
      `UPDATE trades SET status = 'CLOSED', pnl = COALESCE(pnl, 0) + ?, closed_at = CURRENT_TIMESTAMP,
       close_reason = 'RISK',
       remaining_units = 0, remaining_size_usd = 0
       WHERE id = ? AND status = ?`,
      [tradePnl, trade.id, trade.status],
      function(updateErr) {
        if (updateErr) return callback(updateErr);
        if (this.changes === 0) return settleNext(index + 1);
        db.run(
          `UPDATE accounts
           SET current_balance = COALESCE(current_balance, 0) + ?,
               current_equity = COALESCE(current_equity, 0) + ?
           WHERE id = ?`,
          [returnedMargin, tradePnl, account.id],
          (balanceErr) => {
            if (balanceErr) return callback(balanceErr);
            settleNext(index + 1);
          }
        );
      }
    );
  };
  settleNext(0);
}

function applyRiskBreach(account, breach, callback) {
  db.serialize(() => {
    db.run('BEGIN IMMEDIATE', (beginErr) => {
      if (beginErr) return callback(beginErr);
      settleBreachWithinTransaction(account, breach, (settleErr) => {
        if (settleErr) return db.run('ROLLBACK', () => callback(settleErr));
        db.run('COMMIT', (commitErr) => {
          if (commitErr) return db.run('ROLLBACK', () => callback(commitErr));
          const appliedLock = account.lock_reason === 'MLL'
            ? { reason: 'MLL', permanent: true, lockedUntil: null }
            : breach;
          closeOutstandingCopyTrades(account.wallet_address, (copyErr, copyResults) => {
            if (copyErr) console.error('Unable to close copied positions after a risk lock:', copyErr.message);
            else {
              const failures = copyResults.filter(result => !result.success);
              if (failures.length) console.error('Some copied positions remained open after a leader risk lock:', failures);
            }
            callback(null, appliedLock);
          });
        });
      });
    });
  });
}

function refreshRiskBaselines(accountId, callback) {
  const today = new Date().toISOString().slice(0, 10);
  const selectAccount = (done) => loadAccountWithLiveRisk(accountId, done);
  selectAccount((initialErr, initialAccount) => {
    if (initialErr) return callback(initialErr);
    if (!initialAccount) return callback(new Error('Account not found.'));
    if (initialAccount.risk_day === today) return callback(null, initialAccount);

    db.serialize(() => {
      db.run('BEGIN IMMEDIATE', (beginErr) => {
        if (beginErr) return callback(beginErr);
        const rollback = (err) => db.run('ROLLBACK', () => callback(err));
        selectAccount((accountErr, account) => {
          if (accountErr) return rollback(accountErr);
          if (!account) return rollback(new Error('Account not found.'));
          if (account.risk_day === today) {
            return db.run('COMMIT', (commitErr) => commitErr ? callback(commitErr) : callback(null, account));
          }

          const baselines = advanceRiskBaselines(account, account, today);
          const updateAccount = () => db.run(
            `UPDATE accounts SET risk_day = ?, daily_starting_balance = ?, high_water_mark = ?
             WHERE id = ?`,
            [baselines.risk_day, baselines.daily_starting_balance, baselines.high_water_mark, accountId],
            function(updateErr) {
              if (updateErr) return rollback(updateErr);
              Object.assign(account, baselines);
              const breach = getRiskBreach(account, account);
              const commit = () => db.run('COMMIT', (commitErr) => {
                if (commitErr) return callback(commitErr);
                if (!breach) return callback(null, account);
                closeOutstandingCopyTrades(account.wallet_address, (copyErr, copyResults) => {
                  if (copyErr) console.error('Unable to close copied positions after risk rollover:', copyErr.message);
                  else {
                    const failures = copyResults.filter(result => !result.success);
                    if (failures.length) console.error('Some copied positions remained open after risk rollover:', failures);
                  }
                  callback(null, account);
                });
              });
              if (!breach) return commit();
              settleBreachWithinTransaction(account, breach, (lockErr) => {
                if (lockErr) return rollback(lockErr);
                commit();
              });
            }
          );

          if (!account.risk_day) return updateAccount();
          db.run(
            `INSERT OR REPLACE INTO daily_account_summaries
             (account_id, day, opening_balance, closing_balance, profit)
             VALUES (?, ?, ?, ?, ?)`,
            [
              accountId,
              account.risk_day,
              account.daily_starting_balance,
              getRiskBalance(account),
              getRiskBalance(account) - account.daily_starting_balance
            ],
            (summaryErr) => {
              if (summaryErr) return rollback(summaryErr);
              updateAccount();
            }
          );
        });
      });
    });
  });
}

let riskRolloverInProgress = false;
function rolloverAccountsAtUtcDay() {
  if (riskRolloverInProgress) return;
  riskRolloverInProgress = true;
  const today = new Date().toISOString().slice(0, 10);
  db.all(
    'SELECT id FROM accounts WHERE risk_day IS NULL OR risk_day < ? ORDER BY id',
    [today],
    (err, accounts) => {
      if (err) {
        riskRolloverInProgress = false;
        return console.error('Unable to find accounts for daily risk rollover:', err.message);
      }
      const processNext = (index) => {
        if (index >= accounts.length) {
          riskRolloverInProgress = false;
          return;
        }
        refreshRiskBaselines(accounts[index].id, (rolloverErr) => {
          if (rolloverErr) console.error(`Unable to roll risk baselines for account ${accounts[index].id}:`, rolloverErr.message);
          processNext(index + 1);
        });
      };
      processNext(0);
    }
  );
}

setTimeout(rolloverAccountsAtUtcDay, 5000);
setInterval(rolloverAccountsAtUtcDay, 60 * 1000);

let liveRiskCheckInProgress = false;
function checkLiveRiskLimits() {
  if (liveRiskCheckInProgress) return;
  liveRiskCheckInProgress = true;
  db.all(
    `SELECT DISTINCT a.id FROM accounts a
     JOIN trades t ON t.account_id = a.id AND t.status = 'OPEN'
     WHERE (a.status = 'ACTIVE' AND a.permanent_lock = 0)
        OR a.lock_reason IN ('DLL', 'MLL')
     ORDER BY a.id`,
    [],
    (err, accounts) => {
      if (err) {
        liveRiskCheckInProgress = false;
        return console.error('Unable to find accounts with open trades for live risk checks:', err.message);
      }
      const processNext = (index) => {
        if (index >= accounts.length) {
          liveRiskCheckInProgress = false;
          return;
        }
        const accountId = accounts[index].id;
        refreshRiskBaselines(accountId, (baselineErr, account) => {
          if (baselineErr) {
            console.error(`Unable to calculate live risk for account ${accountId}:`, baselineErr.message);
            return processNext(index + 1);
          }
          refreshAccountLock(account, (lockErr) => {
            if (lockErr) console.error(`Unable to apply live risk lock for account ${accountId}:`, lockErr.message);
            processNext(index + 1);
          });
        });
      };
      processNext(0);
    }
  );
}

setTimeout(checkLiveRiskLimits, 2000);
setInterval(checkLiveRiskLimits, 5000);

let pendingLimitOrdersCheckInProgress = false;
function settlePendingLimitOrder(tradeId, marketPrice, quoteToUsdRate, callback) {
  db.serialize(() => {
    db.run('BEGIN IMMEDIATE', beginErr => {
      if (beginErr) return callback(beginErr);
      const rollback = error => db.run('ROLLBACK', () => callback(error));
      db.get(
        `SELECT t.*, a.wallet_address, a.current_balance, a.status AS account_status,
         a.admin_frozen, a.account_type, a.expires_at,
         EXISTS(SELECT 1 FROM demo_account_settings WHERE id = 1 AND enabled = 1) AS demo_enabled,
         COALESCE((SELECT SUM(w.amount) FROM withdrawals w
           WHERE w.account_id = a.id AND w.status = 'PENDING'), 0) AS pending_withdrawal_amount,
         COALESCE((SELECT u.admin_suspended FROM users u
           WHERE LOWER(u.wallet_address) = LOWER(a.wallet_address)), 0) AS admin_suspended
         FROM trades t JOIN accounts a ON a.id = t.account_id
         WHERE t.id = ? AND t.status = 'PENDING'`,
        [tradeId],
        (lookupErr, trade) => {
          if (lookupErr) return rollback(lookupErr);
          if (!trade) return db.run('COMMIT', callback);

          let reservedMargin;
          try {
            reservedMargin = getTradeMargin(trade);
          } catch (marginError) {
            return rollback(marginError);
          }
          const cancel = reason => {
            console.warn(`Canceling pending limit order ${trade.id}: ${reason}`);
            db.run(
              `UPDATE trades SET status = 'CLOSED', pnl = 0, cancel_reason = ?, closed_at = CURRENT_TIMESTAMP,
               close_reason = 'CANCELLED', remaining_units = 0, remaining_size_usd = 0
               WHERE id = ? AND status = 'PENDING'`,
              [reason, trade.id],
              function(cancelErr) {
                if (cancelErr) return rollback(cancelErr);
                if (this.changes !== 1) return db.run('COMMIT', callback);
                db.run(
                  `UPDATE accounts SET current_balance = COALESCE(current_balance, 0) + ?
                   WHERE id = ?`,
                  [reservedMargin, trade.account_id],
                  refundErr => {
                    if (refundErr) return rollback(refundErr);
                    if (!trade.copy_action_id) return db.run('COMMIT', callback);
                    db.run(
                      `UPDATE trade_copy_actions SET status = 'FAILED', error = ?, updated_at = CURRENT_TIMESTAMP
                       WHERE id = ? AND status IN ('PENDING', 'SUCCEEDED')`,
                      [`Follower limit order was cancelled: ${reason}`, trade.copy_action_id],
                      actionErr => {
                        if (actionErr) return rollback(actionErr);
                        db.run('COMMIT', callback);
                      }
                    );
                  }
                );
              }
            );
          };

          const market = getTradeMarket(trade.symbol);
          if (!market || market.enabled === false) return cancel('market is unavailable');
          if (trade.account_type === DEMO_ACCOUNT_TYPE &&
              (Number(trade.demo_enabled) !== 1 || isDemoAccountExpired(trade))) {
            return cancel('the demo account has expired or the feature is disabled');
          }
          if (!isLimitOrderTriggered(trade.side, trade.trigger_price, marketPrice)) {
            return db.run('COMMIT', callback);
          }
          if (trade.account_status !== 'ACTIVE' || Number(trade.admin_frozen) === 1 ||
              Number(trade.pending_withdrawal_amount) > 0 || Number(trade.admin_suspended) === 1) {
            return cancel('the account is not eligible to open new positions');
          }

          const executionPrice = Number(marketPrice);
          const leverage = Number(trade.leverage) || 1;
          let margin = reservedMargin;
          let units = Number(trade.units);
          try {
            if (market.asset_class === 'FOREX') {
              const forexSize = calculateForexMargin(
                Number(trade.lot_size),
                executionPrice,
                leverage,
                quoteToUsdRate,
                market.lot_units
              );
              margin = forexSize.marginUsd;
              units = forexSize.units;
            } else {
              margin = calculateCryptoMargin(units, executionPrice, leverage);
            }
          } catch (fillError) {
            return cancel(`the filled position size could not be calculated (${fillError.message})`);
          }
          if (!Number.isFinite(margin) || margin <= 0 ||
              !Number.isFinite(units) || units <= 0) {
            return cancel('the filled position size is invalid');
          }

          let levels = { sl: trade.sl, tp: trade.tp };
          if (trade.sl_tp_mode === 'amount') {
            try {
              levels = market.asset_class === 'FOREX'
                ? resolveForexStopTargetPrices({
                    executionPrice,
                    units,
                    quoteToUsdRate,
                    pipSize: market.pip_size,
                    side: trade.side,
                    mode: 'amount',
                    slAmount: trade.sl_amount,
                    tpAmount: trade.tp_amount
                  })
                : resolveStopTargetPrices({
                    executionPrice,
                    units,
                    side: trade.side,
                    mode: 'amount',
                    slAmount: trade.sl_amount,
                    tpAmount: trade.tp_amount
                  });
            } catch (fillError) {
              return cancel(`the dollar SL/TP could not be recalculated at the fill price (${fillError.message})`);
            }
          }

          const marginDelta = margin - reservedMargin;
          db.run(
            `UPDATE accounts SET current_balance = current_balance - ?
             WHERE id = ? AND current_balance >= ? AND status = 'ACTIVE' AND admin_frozen = 0
               AND (account_type != 'DEMO' OR (expires_at > ? AND EXISTS (
                 SELECT 1 FROM demo_account_settings WHERE id = 1 AND enabled = 1
               )))
               AND NOT EXISTS (SELECT 1 FROM withdrawals WHERE account_id = ? AND status = 'PENDING')
               AND NOT EXISTS (SELECT 1 FROM users u WHERE LOWER(u.wallet_address) = LOWER(accounts.wallet_address)
                               AND COALESCE(u.admin_suspended, 0) = 1)`,
            [marginDelta, trade.account_id, Math.max(0, marginDelta), Date.now(), trade.account_id],
            function(balanceErr) {
              if (balanceErr) return rollback(balanceErr);
              if (this.changes !== 1) return cancel('the account cannot cover the required margin at the fill price');
              db.run(
                `UPDATE trades SET status = 'OPEN', entry_price = ?, size_usd = ?, units = ?, sl = ?, tp = ?,
                 remaining_units = ?, remaining_size_usd = ?
                 WHERE id = ? AND status = 'PENDING'`,
                [executionPrice, margin, units, levels.sl, levels.tp, units, margin, trade.id],
                function(fillErr) {
                  if (fillErr) return rollback(fillErr);
                  if (this.changes !== 1) return rollback(new Error('Pending order changed before activation.'));
                  applyFifoNettingWithinTransaction(trade.id, quoteToUsdRate, true, (netErr) => {
                    if (netErr) return rollback(netErr);
                    db.run('COMMIT', callback);
                  });
                }
              );
            }
          );
        }
      );
    });
  });
}

function checkPendingLimitOrders() {
  if (pendingLimitOrdersCheckInProgress) return;
  pendingLimitOrdersCheckInProgress = true;
  db.all(
    `SELECT id, symbol, side, trigger_price FROM trades
     WHERE status = 'PENDING' AND order_type = 'LIMIT'
     ORDER BY created_at, id`,
    [],
    (err, orders) => {
      if (err) {
        pendingLimitOrdersCheckInProgress = false;
        return console.error('Unable to load pending limit orders:', err.message);
      }
      const marketsBySymbol = new Map();
      for (const order of orders || []) {
        const market = getTradeMarket(order.symbol);
        if (market) marketsBySymbol.set(order.symbol, market);
      }
      Promise.all([...marketsBySymbol].map(async ([symbol, market]) => {
        try {
          const maxQuoteAgeMs = getMarketQuoteMaxAgeMs(market);
          return [symbol, await getAuthoritativePrice(market, maxQuoteAgeMs)];
        } catch (priceError) {
          console.warn(`Unable to check pending ${symbol} limit orders:`, priceError.message);
          return [symbol, null];
        }
      })).then(async priceEntries => {
        const pricesBySymbol = new Map(priceEntries);
        for (const order of orders || []) {
          const market = marketsBySymbol.get(order.symbol);
          const marketPrice = pricesBySymbol.get(order.symbol);
          if (!market || !Number.isFinite(marketPrice) ||
              !isLimitOrderTriggered(order.side, order.trigger_price, marketPrice)) continue;
          try {
            const quoteToUsdRate = await getLiveForexQuoteToUsdRate(
              market,
              market.asset_class === 'FOREX' ? 30000 : 72 * 60 * 60 * 1000
            );
            await new Promise((resolve, reject) => {
              settlePendingLimitOrder(order.id, marketPrice, quoteToUsdRate, error => error ? reject(error) : resolve());
            });
          } catch (activationError) {
            console.error(`Unable to activate pending limit order ${order.id}:`, activationError.message);
          }
        }
      }).catch(processingError => {
        console.error('Unable to process pending limit orders:', processingError.message);
      }).finally(() => {
        pendingLimitOrdersCheckInProgress = false;
      });
    }
  );
}

setTimeout(checkPendingLimitOrders, 2000);
setInterval(checkPendingLimitOrders, 1000);

let dllUnlockSweepInProgress = false;
function unlockExpiredDllAccounts() {
  if (dllUnlockSweepInProgress) return;
  dllUnlockSweepInProgress = true;
  const now = new Date().toISOString();
  const today = now.slice(0, 10);
  db.all(
    `SELECT id FROM accounts
     WHERE lock_reason = 'DLL' AND permanent_lock = 0
       AND (locked_until <= ? OR risk_day < ? OR risk_day IS NULL)
     ORDER BY id`,
    [now, today],
    (err, accounts) => {
      if (err) {
        dllUnlockSweepInProgress = false;
        return console.error('Unable to find expired DLL account locks:', err.message);
      }
      const processNext = (index) => {
        if (index >= accounts.length) {
          dllUnlockSweepInProgress = false;
          return;
        }
        const accountId = accounts[index].id;
        refreshRiskBaselines(accountId, (baselineErr, account) => {
          if (baselineErr) {
            console.error(`Unable to refresh expired DLL account ${accountId}:`, baselineErr.message);
            return processNext(index + 1);
          }
          unlockExpiredAccount(account, (unlockErr, activeLock) => {
            if (unlockErr) console.error(`Unable to unlock expired DLL account ${accountId}:`, unlockErr.message);
            if (activeLock) {
              if (account.open_trades?.length) {
                return applyRiskBreach(account, activeLock, (closeErr) => {
                  if (closeErr) console.error(`Unable to close trades for locked account ${accountId}:`, closeErr.message);
                  processNext(index + 1);
                });
              }
              return processNext(index + 1);
            }
            refreshAccountLock(account, (riskErr) => {
              if (riskErr) console.error(`Unable to recheck account ${accountId} after DLL unlock:`, riskErr.message);
              processNext(index + 1);
            });
          });
        });
      };
      processNext(0);
    }
  );
}

setTimeout(unlockExpiredDllAccounts, 2000);
setInterval(unlockExpiredDllAccounts, 5000);

function unlockExpiredAccount(account, callback) {
  const lock = getActiveLock(account);
  if (lock) return callback(null, lock);
  if (account.lock_reason === 'DLL') {
    return db.run(
      `UPDATE accounts SET status = 'ACTIVE', daily_starting_balance = ?,
       lock_reason = NULL, locked_until = NULL
       WHERE id = ? AND permanent_lock = 0`,
      [getRiskBalance(account), account.id],
      (err) => {
        if (!err) {
          account.status = 'ACTIVE';
          account.daily_starting_balance = getRiskBalance(account);
          account.lock_reason = null;
          account.locked_until = null;
        }
        callback(err, null);
      }
    );
  }
  callback(null, null);
}

function refreshAccountLock(account, callback) {
  unlockExpiredAccount(account, (unlockErr, activeLock) => {
    if (unlockErr) return callback(unlockErr);
    if (activeLock) {
      if (!account.open_trades?.length) return callback(null, activeLock);
      return applyRiskBreach(account, activeLock, callback);
    }
    const breach = getRiskBreach(account, account);
    if (!breach) return callback(null, null);
    applyRiskBreach(account, breach, callback);
  });
}

function requireAdminWallet(req, res, next) {
  const wallet = req.walletAddress;
  if (!normalizeWalletAddress(wallet, req.walletType)) {
    return res.status(401).json({ error: 'A signed administrator wallet is required.' });
  }
  const walletPredicate = req.walletType === 'SOLANA'
    ? 'wallet_address = ?'
    : 'LOWER(wallet_address) = LOWER(?)';
  db.get(
    `SELECT role FROM admins WHERE ${walletPredicate}`,
    [wallet],
    (err, admin) => {
      if (err) return res.status(500).json({ error: 'Unable to verify administrator role.' });
      if (!admin || !['SUPER_ADMIN', 'ADMIN'].includes(admin.role)) {
        return res.status(403).json({ error: 'Administrator access required.' });
      }
      next();
    }
  );
}

function loadAdminUserSecurity(wallet, callback) {
  db.get(
    `SELECT wallet_address, username, admin_suspended, admin_suspend_reason,
            admin_suspended_by, admin_suspended_at
     FROM users WHERE LOWER(wallet_address) = LOWER(?)`,
    [wallet],
    (userErr, user) => {
      if (userErr) return callback(userErr);
      if (!user) return callback(new Error('User not found.'));
      db.all(
        `SELECT ip_address, is_new_ip, created_at
         FROM user_login_ip_events
         WHERE LOWER(wallet_address) = LOWER(?) AND created_at >= datetime('now', '-180 days')
         ORDER BY created_at DESC LIMIT 20`,
        [wallet],
        (loginErr, loginIps) => {
          if (loginErr) return callback(loginErr);
          db.all(
            `SELECT admin_wallet, action, reason, created_at
             FROM user_admin_actions WHERE LOWER(wallet_address) = LOWER(?)
             ORDER BY created_at DESC LIMIT 20`,
            [wallet],
            (actionErr, adminActions) => {
              if (actionErr) return callback(actionErr);
              callback(null, { user, login_ips: loginIps || [], admin_actions: adminActions || [] });
            }
          );
        }
      );
    }
  );
}

let battlePassPlanTasksReady = false;
function syncBattlePassPlanTasks(callback, force = false) {
  if (force) battlePassPlanTasksReady = false;
  if (battlePassPlanTasksReady) return callback(null);
  db.run(
    `INSERT INTO battlepass_tasks
     (title, description, task_type, cadence, plan_id, xp_reward, points_reward, active, is_builtin)
     SELECT 'Buy ' || p.name,
            'Complete a verified paid purchase of this plan. Claim a reward for each account bought.',
            'PURCHASE_PLAN', 'ONCE', p.id, 500, 50, 1, 1
     FROM plans p
     WHERE NOT EXISTS (
       SELECT 1 FROM battlepass_tasks t
       WHERE t.task_type = 'PURCHASE_PLAN' AND t.plan_id = p.id
     )`,
    insertErr => {
      if (insertErr) return callback(insertErr);
      db.run(
        `UPDATE battlepass_tasks
         SET title = 'Buy ' || (SELECT p.name FROM plans p WHERE p.id = battlepass_tasks.plan_id),
             description = 'Complete a verified paid purchase of this plan. Claim a reward for each account bought.'
         WHERE task_type = 'PURCHASE_PLAN' AND plan_id IS NOT NULL
           AND EXISTS (SELECT 1 FROM plans p WHERE p.id = battlepass_tasks.plan_id)`,
        updateErr => {
          if (!updateErr) battlePassPlanTasksReady = true;
          callback(updateErr);
        }
      );
    }
  );
}

function getBattlePassLevel(xp) {
  return Math.min(12, Math.floor(Math.max(0, Number(xp) || 0) / 10000));
}

function getBattlePassPeriodKey(cadence, date = new Date()) {
  if (cadence === 'ONCE') return 'ONCE';
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  if (cadence === 'DAILY') return `${year}-${month}-${day}`;
  if (cadence === 'MONTHLY') return `${year}-${month}`;
  const monday = new Date(Date.UTC(year, date.getUTCMonth(), date.getUTCDate()));
  monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7));
  return `${monday.getUTCFullYear()}-${String(monday.getUTCMonth() + 1).padStart(2, '0')}-${String(monday.getUTCDate()).padStart(2, '0')}`;
}

function getBattlePassPeriodEnd(cadence, periodKey) {
  const [year, month, day] = periodKey.split('-').map(Number);
  const end = cadence === 'MONTHLY'
    ? new Date(Date.UTC(year, month, 1))
    : new Date(Date.UTC(year, month - 1, day + (cadence === 'WEEKLY' ? 7 : 1)));
  return end.toISOString().slice(0, 10);
}

function getBattlePassTaskPeriod(task, date = new Date()) {
  const claimPeriodKey = getBattlePassPeriodKey(task.cadence, date);
  if (task.task_type !== 'GREEN_DAY' && task.task_type !== 'GREEN_WEEK') {
    return { claimPeriodKey, activityPeriodKey: claimPeriodKey };
  }
  const activityStart = new Date(`${claimPeriodKey}T00:00:00.000Z`);
  activityStart.setUTCDate(activityStart.getUTCDate() - (task.task_type === 'GREEN_DAY' ? 1 : 7));
  const activityPeriodKey = activityStart.toISOString().slice(0, 10);
  return { claimPeriodKey, activityPeriodKey };
}

function getBattlePassPurchaseUnitQuery(task) {
  const planFilter = task.task_type === 'PURCHASE_PLAN' ? 'AND a.plan_id = ?' : '';
  return {
    sql: `WITH RECURSIVE purchase_units(tx_hash, unit_index, quantity, created_at) AS (
            SELECT p.tx_hash, 1, p.quantity, p.created_at
            FROM purchases p
            JOIN accounts a ON a.id = p.account_id AND a.wallet_address = p.wallet_address
            WHERE p.wallet_address = ?
              AND p.chain_id > 0 AND p.amount_usdt > 0
              AND p.created_at >= ?
              ${planFilter}
            UNION ALL
            SELECT tx_hash, unit_index + 1, quantity, created_at
            FROM purchase_units
            WHERE unit_index < quantity
          )`,
    params: task.task_type === 'PURCHASE_PLAN'
      ? [task.wallet_address, task.created_at, Number(task.plan_id)]
      : [task.wallet_address, task.created_at]
  };
}

function getBattlePassPurchaseTaskProgress(task, wallet, callback) {
  const purchaseQuery = getBattlePassPurchaseUnitQuery({ ...task, wallet_address: wallet });
  db.get(
    `${purchaseQuery.sql}
     SELECT COUNT(*) AS purchase_count,
            COALESCE(SUM(CASE WHEN c.id IS NULL THEN 1 ELSE 0 END), 0) AS eligible_count
     FROM purchase_units u
     LEFT JOIN battlepass_task_claims c
       ON c.task_id = ? AND c.wallet_address = ?
        AND c.cadence = 'ONCE'
        AND c.period_key = u.tx_hash || ':' || u.unit_index`,
    [...purchaseQuery.params, task.id, wallet],
    (err, row) => {
      if (err) return callback(new Error('Unable to verify purchase activity for this task.'));
      const purchaseCount = Number(row?.purchase_count || 0);
      const eligibleCount = Number(row?.eligible_count || 0);
      task.purchase_count = purchaseCount;
      task.eligible_purchase_count = eligibleCount;
      task.progress = purchaseCount - eligibleCount;
      task.progress_target = purchaseCount;
      task.claimed = purchaseCount > 0 && eligibleCount === 0;
      callback(null, eligibleCount > 0);
    }
  );
}

function getBattlePassPurchaseTaskReferences(task, wallet, callback) {
  const purchaseQuery = getBattlePassPurchaseUnitQuery({ ...task, wallet_address: wallet });
  db.all(
    `${purchaseQuery.sql}
     SELECT u.tx_hash || ':' || u.unit_index AS reference_id
     FROM purchase_units u
     WHERE NOT EXISTS (
       SELECT 1 FROM battlepass_task_claims c
       WHERE c.task_id = ? AND c.wallet_address = ?
         AND c.cadence = 'ONCE'
         AND c.period_key = u.tx_hash || ':' || u.unit_index
     )
     ORDER BY u.created_at, u.tx_hash, u.unit_index
     LIMIT 100`,
    [...purchaseQuery.params, task.id, wallet],
    callback
  );
}

function getBattlePassTaskEligibility(task, wallet, periodKey, callback) {
  if (task.task_type === 'SOCIAL_CLICK') return callback(null, true);
  if (task.task_type === 'PURCHASE_ANY' || task.task_type === 'PURCHASE_PLAN') {
    if (task.cadence !== 'ONCE' || (task.task_type === 'PURCHASE_PLAN' && !Number(task.plan_id))) {
      return callback(new Error('This purchase task has an invalid completion schedule.'));
    }
    return getBattlePassPurchaseTaskProgress(task, wallet, callback);
  }
  const periodEnd = getBattlePassPeriodEnd(task.cadence, periodKey);
  if (task.task_type === 'JOURNAL_DAY' || task.task_type === 'JOURNAL_WEEK' || task.task_type === 'JOURNAL_MONTH') {
    if ((task.task_type === 'JOURNAL_DAY' && task.cadence !== 'DAILY') ||
        (task.task_type === 'JOURNAL_WEEK' && task.cadence !== 'WEEKLY') ||
        (task.task_type === 'JOURNAL_MONTH' && task.cadence !== 'MONTHLY')) {
      return callback(new Error('This journal task has an invalid completion schedule.'));
    }
    const [year, month] = periodKey.split('-').map(Number);
    const target = task.task_type === 'JOURNAL_DAY' ? 1
      : task.task_type === 'JOURNAL_WEEK' ? 5
        : new Date(Date.UTC(year, month, 0)).getUTCDate();
    const activityStart = task.task_type === 'JOURNAL_MONTH' ? `${periodKey}-01` : periodKey;
    return db.get(
      `SELECT COUNT(DISTINCT j.day) AS completed
       FROM account_trade_journals j
       JOIN accounts a ON a.id = j.account_id
       WHERE LOWER(a.wallet_address) = LOWER(?)
         AND j.day >= ? AND j.day < ?`,
      [wallet, activityStart, periodEnd],
      (err, row) => {
        if (err) return callback(new Error('Unable to verify journal activity for this task.'));
        const completed = Math.min(target, Number(row?.completed || 0));
        task.progress = completed;
        task.progress_target = target;
        callback(null, completed >= target);
      }
    );
  }
  if (task.task_type === 'GREEN_DAY' || task.task_type === 'GREEN_WEEK') {
    const startComparison = task.task_type === 'GREEN_DAY' ? '= ?' : '>= ? AND d.day < ?';
    const params = task.task_type === 'GREEN_DAY'
      ? [wallet, periodKey]
      : [wallet, periodKey, periodEnd];
    return db.get(
      `SELECT COALESCE(SUM(d.profit), 0) AS profit
       FROM daily_account_summaries d
       JOIN accounts a ON a.id = d.account_id
       WHERE LOWER(a.wallet_address) = LOWER(?) AND d.day ${startComparison}`,
      params,
      (err, row) => err
        ? callback(new Error('Unable to verify trading activity for this task.'))
        : callback(null, Number(row?.profit || 0) > 0)
    );
  }
  if (task.task_type === 'WITHDRAWAL') {
    return db.get(
      `SELECT EXISTS(
         SELECT 1 FROM withdrawals w
         WHERE LOWER(w.wallet_address) = LOWER(?) AND w.status = 'PAID'
           AND date(COALESCE(w.paid_at, w.created_at)) >= date(?) AND date(COALESCE(w.paid_at, w.created_at)) < date(?)
         UNION ALL
         SELECT 1 FROM referral_withdrawals rw
         WHERE LOWER(rw.wallet_address) = LOWER(?) AND rw.status = 'PAID'
           AND date(COALESCE(rw.paid_at, rw.created_at)) >= date(?) AND date(COALESCE(rw.paid_at, rw.created_at)) < date(?)
       ) AS eligible`,
      [wallet, periodKey, periodEnd, wallet, periodKey, periodEnd],
      (err, row) => err
        ? callback(new Error('Unable to verify withdrawal activity for this task.'))
        : callback(null, Number(row?.eligible) === 1)
    );
  }
  if (task.task_type === 'TRADE_DAY') {
    return db.get(
      `SELECT EXISTS(
         SELECT 1 FROM trades t
         JOIN accounts a ON a.id = t.account_id
         WHERE LOWER(a.wallet_address) = LOWER(?) AND t.status = 'CLOSED'
           AND date(t.closed_at) >= date(?) AND date(t.closed_at) < date(?)
       ) AS eligible`,
      [wallet, periodKey, periodEnd],
      (err, row) => err
        ? callback(new Error('Unable to verify trading activity for this task.'))
        : callback(null, Number(row?.eligible) === 1)
    );
  }
  callback(new Error('This battle pass task has an unsupported task type.'));
}

// --- ON-CHAIN SECURE VERIFICATION FUNCTION ---
async function verifyMultiChainPurchase(txHash, chainId, expectedBuyerWallet, expectedAmount, treasuryWallet, assetSymbol) {
    const chainConfig = SUPPORTED_EVM_CHAINS[chainId];
    const tokenConfig = chainConfig?.tokens?.[assetSymbol];
    if (!tokenConfig) {
        return { success: false, error: "Unsupported blockchain network." };
    }

    try {
        const provider = new ethers.JsonRpcProvider(chainConfig.rpcUrl);
        const tx = await provider.getTransaction(txHash);
        const receipt = await provider.getTransactionReceipt(txHash);

        if (!tx || !receipt || receipt.status !== 1) {
            return { success: false, error: "Transaction not found or failed on-chain." };
        }

        // SECURITY CHECK: Mempool Snipe Protection (tx.from must match buyer)
        if (tx.from.toLowerCase() !== expectedBuyerWallet.toLowerCase()) {
            return { success: false, error: "Security Alert: Transaction sender does not match connected wallet." };
        }

        // Verify ERC-20 Transfer Event logs
        const transferTopic = ethers.id("Transfer(address,address,uint256)");
        let validTransfer = false;

        for (const log of receipt.logs) {
            if (log.address.toLowerCase() === tokenConfig.address.toLowerCase() && log.topics[0] === transferTopic) {
                const recipient = ethers.getAddress('0x' + log.topics[2].slice(26));
                const rawValue = BigInt(log.data);
                const expectedRawValue = ethers.parseUnits(Number(expectedAmount).toFixed(2), tokenConfig.decimals);

                if (recipient.toLowerCase() === treasuryWallet.toLowerCase() && rawValue >= expectedRawValue) {
                    validTransfer = true;
                    break;
                }
            }
        }

        if (!validTransfer) {
            return { success: false, error: `Transaction logs do not show a valid ${assetSymbol} transfer to the treasury.` };
        }

        return { success: true };
    } catch (err) {
        console.error("Multi-chain verification error:", err);
        return { success: false, error: "On-chain verification lookup failed." };
    }
}

function solanaRpc(method, params) {
    const endpoint = process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com';
    const payload = JSON.stringify({ jsonrpc: '2.0', id: 1, method, params });
    return new Promise((resolve, reject) => {
        const request = https.request(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(payload)
            }
        }, response => {
            let body = '';
            response.setEncoding('utf8');
            response.on('data', chunk => {
                body += chunk;
                if (body.length > 2 * 1024 * 1024) request.destroy(new Error('Solana RPC response exceeded the size limit.'));
            });
            response.on('end', () => {
                if (response.statusCode < 200 || response.statusCode >= 300) {
                    return reject(new Error(`Solana RPC returned HTTP ${response.statusCode}.`));
                }
                try {
                    const result = JSON.parse(body);
                    if (result.error) return reject(new Error(result.error.message || 'Solana RPC request failed.'));
                    resolve(result.result);
                } catch (error) {
                    reject(error);
                }
            });
        });
        request.setTimeout(15000, () => request.destroy(new Error('Solana RPC request timed out.')));
        request.on('error', reject);
        request.end(payload);
    });
}

async function verifySolanaPurchase(signature, paymentWallet, assetSymbol, expectedAmount) {
    const mint = SOLANA_TOKEN_ADDRESSES[assetSymbol];
    if (!mint || typeof paymentWallet !== 'string' || !/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(paymentWallet)) {
        return { success: false, error: 'A supported Solana payment wallet and token are required.' };
    }

    try {
        const transaction = await solanaRpc('getTransaction', [
            signature,
            { commitment: 'finalized', encoding: 'jsonParsed', maxSupportedTransactionVersion: 0 }
        ]);
        if (!transaction || transaction.meta?.err || !transaction.slot) {
            return { success: false, error: 'Solana transaction is not finalized or it failed.' };
        }

        const accountKeys = transaction.transaction?.message?.accountKeys || [];
        const payerSigned = accountKeys.some(key =>
            key.pubkey === paymentWallet && key.signer === true
        );
        if (!payerSigned) {
            return { success: false, error: 'The Solana transaction was not signed by the selected payment wallet.' };
        }

        const expectedRawAmount = BigInt(`${Number(expectedAmount).toFixed(2).replace('.', '')}${'0'.repeat(4)}`);
        const transfers = transaction.transaction.message.instructions || [];
        for (const instruction of transfers) {
            const info = instruction.parsed?.info;
            if (instruction.programId !== SOLANA_TOKEN_PROGRAM_ID ||
                instruction.parsed?.type !== 'transferChecked' ||
                info?.authority !== paymentWallet ||
                info?.mint !== mint ||
                Number(info.tokenAmount?.decimals) !== 6 ||
                BigInt(info.tokenAmount?.amount || '0') < expectedRawAmount) {
                continue;
            }

            const destinationKeyIndex = accountKeys.findIndex(key => key.pubkey === info.destination);
            const destinationBalance = (transaction.meta.postTokenBalances || []).find(balance =>
                balance.accountIndex === destinationKeyIndex && balance.mint === mint
            );
            let destinationOwner = destinationBalance?.owner;
            if (!destinationOwner) {
                const destinationAccount = await solanaRpc('getAccountInfo', [
                    info.destination,
                    { encoding: 'jsonParsed', commitment: 'finalized' }
                ]);
                const parsedAccount = destinationAccount?.value?.data?.parsed?.info;
                if (parsedAccount?.mint === mint) destinationOwner = parsedAccount.owner;
            }
            if (destinationOwner === SOLANA_TREASURY_WALLET) return { success: true };
        }

        return { success: false, error: `Solana transaction does not show a valid ${assetSymbol} transfer to the treasury.` };
    } catch (error) {
        console.error('Solana purchase verification error:', error);
        return { success: false, error: 'Solana transaction verification lookup failed.' };
    }
}

// --- API ROUTES ---

app.post('/api/auth/trade-challenge', sensitiveLimiter, challengeLimiter, (req, res) => {
  const wallet = req.body?.wallet_address;
  const walletType = String(req.body?.wallet_type || getWalletType(wallet) || '').toUpperCase();
  const key = normalizeWalletAddress(wallet, walletType);
  if (!key) {
    return res.status(400).json({ error: 'A valid EVM or Solana wallet address is required.' });
  }

  const now = Date.now();
  for (const [challengeWallet, challenge] of tradeChallenges) {
    if (challenge.expiresAt <= now) tradeChallenges.delete(challengeWallet);
  }
  if (tradeChallenges.size >= 5000) {
    return res.status(503).json({ error: 'Wallet authorization is temporarily unavailable.' });
  }

  db.get(
    'SELECT wallet_address FROM users WHERE LOWER(wallet_address) = LOWER(?) LIMIT 1',
    [key],
    (lookupErr, existingWallet) => {
      if (lookupErr) return res.status(500).json({ error: 'Unable to verify wallet identity.' });
      if (existingWallet &&
          normalizeWalletAddress(existingWallet.wallet_address) !== key) {
        return res.status(409).json({ error: 'This Solana address conflicts with an existing wallet identity and cannot be registered.' });
      }

      const nonce = crypto.randomBytes(24).toString('hex');
      const expiresAt = Date.now() + 2 * 60 * 1000;
      const message = `Blastrr trade authorization\nWallet type: ${walletType}\nWallet: ${key}\nNonce: ${nonce}\nExpires: ${expiresAt}`;
      tradeChallenges.set(message, { message, walletAddress: key, walletType, expiresAt });
      res.json({ challenge: message });
    }
  );
});

app.post('/api/auth/wallet-session', sensitiveLimiter, requireTradeSignature, walletSessionLimiter, (req, res) => {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = Date.now() + WALLET_SESSION_DURATION_MS;
  const wallet = req.walletAddress;
  const walletType = req.walletType;
  const ipAddress = req.ip || 'unknown';
  recordWalletLogin(wallet, ipAddress, (loginErr, login) => {
    if (loginErr) {
      if (loginErr.code === 'WALLET_IDENTITY_CONFLICT') {
        return res.status(409).json({ error: loginErr.message });
      }
      console.error('Unable to record wallet login IP:', loginErr.message);
      return res.status(500).json({ error: 'Unable to record login security details.' });
    }
    ensureDemoAccount(wallet, (demoErr, demoAccountIssued) => {
      if (demoErr) {
        console.error('Unable to issue a demo account during wallet sign-in:', demoErr.message);
        return res.status(500).json({ error: 'Unable to prepare your demo account. Please try signing in again.' });
      }
      registerWalletSession(db, { token, walletAddress: wallet, ipAddress, expiresAt }, (sessionErr, session) => {
        if (sessionErr) {
          if (sessionErr.code === 'SESSION_CAPACITY') {
            return res.status(503).json({ error: 'Wallet sessions are temporarily unavailable.' });
          }
          console.error('Unable to persist wallet session:', sessionErr.message);
          return res.status(500).json({ error: 'Unable to establish a wallet session.' });
        }
        if (session.softLocked) disconnectMarketDataStreams(wallet);
        res.json({
          token,
          expires_at: expiresAt,
          new_ip: login.isNewIp,
          wallet_soft_locked: session.softLocked,
          demo_account_issued: Boolean(demoAccountIssued),
          onboarding_required: login.onboardingRequired
        });
      });
    });
  });
});

app.post('/api/auth/wallet-session/reauthorize', sensitiveLimiter, requireWalletSession, requireSameWalletReauthentication, walletSessionLimiter, (req, res) => {
  markWalletSessionReauthenticated(db, req.walletSessionTokenHash, req.walletAddress, (err, status) => {
    if (err?.code === 'SESSION_INVALID') return res.status(401).json({ error: 'A valid wallet session is required.' });
    if (err) {
      console.error('Unable to reauthorize wallet session:', err.message);
      return res.status(500).json({ error: 'Unable to reauthorize wallet session.' });
    }
    if (status.softLocked) disconnectMarketDataStreams(req.walletAddress);
    res.json({
      wallet_soft_locked: status.softLocked,
      reauthentication_required: status.reauthenticationRequired,
      active_session_count: status.activeSessionCount || 0,
      reauthenticated_session_count: status.reauthenticatedSessionCount || 0
    });
  });
});

app.get('/api/user/security-status', requireWalletSession, (req, res) => {
  getWalletSecurityStatus(db, req.walletAddress, req.walletSessionTokenHash, (err, status) => {
    if (err) return res.status(500).json({ error: 'Unable to load wallet security status.' });
    if (status.softLocked) res.set('X-Wallet-Soft-Locked', 'true');
    res.json({
      wallet_soft_locked: status.softLocked,
      locked_at: status.lock?.locked_at || null,
      reauthentication_required: status.reauthenticationRequired,
      active_session_count: status.activeSessionCount || 0,
      reauthenticated_session_count: status.reauthenticatedSessionCount || 0
    });
  });
});

app.get('/api/user/disclaimer-consent', requireWalletSession, (req, res) => {
  db.get(
    'SELECT version FROM wallet_disclaimer_acceptances WHERE LOWER(wallet_address) = LOWER(?) AND version = ?',
    [req.walletAddress, DISCLAIMER_VERSION],
    (err, acceptance) => {
      if (err) return res.status(500).json({ error: 'Unable to load disclaimer acceptance.' });
      res.json({ accepted: Boolean(acceptance), version: DISCLAIMER_VERSION });
    }
  );
});

app.post('/api/user/disclaimer-consent', sensitiveLimiter, requireWalletSession, (req, res) => {
  if (req.body?.version !== DISCLAIMER_VERSION ||
      req.body?.accepted_terms !== true ||
      req.body?.simulated_funds !== true) {
    return res.status(400).json({ error: 'Confirm both required acknowledgements to continue.' });
  }
  db.run(
    `INSERT INTO wallet_disclaimer_acceptances (wallet_address, version)
     VALUES (?, ?)
     ON CONFLICT(wallet_address, version) DO UPDATE SET accepted_at = CURRENT_TIMESTAMP`,
    [req.walletAddress, DISCLAIMER_VERSION],
    (err) => {
      if (err) return res.status(500).json({ error: 'Unable to remember disclaimer acceptance.' });
      res.json({ success: true, version: DISCLAIMER_VERSION });
    }
  );
});

app.get('/api/plans', (req, res) => {
  db.get('SELECT standard_discount_pct FROM battlepass_settings WHERE id = 1', [], (settingsErr, settings) => {
    if (settingsErr) return res.status(500).json({ error: 'Unable to load current purchase discounts.' });
    const discountPct = Number(settings?.standard_discount_pct ?? 90);
    db.all("SELECT * FROM plans WHERE active = 1 ORDER BY id", [], (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({
        plans: rows,
        standard_discount_pct: discountPct
      });
    });
  });
});

app.post('/api/admin/plans/list', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  db.get('SELECT standard_discount_pct FROM battlepass_settings WHERE id = 1', [], (settingsErr, settings) => {
    if (settingsErr) return res.status(500).json({ error: 'Unable to load the standard discount.' });
    const discountPct = Number(settings?.standard_discount_pct ?? 90);
    db.all('SELECT * FROM plans ORDER BY active DESC, id', [], (err, plans) => {
      if (err) return res.status(500).json({ error: 'Unable to load account plans.' });
      res.json({ plans: plans || [], standard_discount_pct: discountPct });
    });
  });
});

app.post('/api/admin/plans/save', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  const body = req.body || {};
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const planId = body.plan_id == null ? null : Number(body.plan_id);
  const active = body.active === true || body.active === 1 ? 1
    : body.active === false || body.active === 0 ? 0 : null;
  const fields = {
    base_price_usdt: Number(body.base_price_usdt),
    simulated_capital: Number(body.simulated_capital),
    profit_target: Number(body.profit_target),
    max_drawdown_pct: Number(body.max_drawdown_pct),
    daily_loss_pct: Number(body.daily_loss_pct),
    max_single_day_profit_pct: Number(body.max_single_day_profit_pct)
  };
  const values = Object.values(fields);
  if (name.length < 3 || name.length > 100 ||
      (planId !== null && (!Number.isInteger(planId) || planId < 1)) ||
      active === null ||
      values.some(value => !Number.isFinite(value)) ||
      fields.base_price_usdt <= 0 ||
      fields.simulated_capital <= 0 ||
      fields.profit_target < 0 ||
      fields.max_drawdown_pct < 0 || fields.max_drawdown_pct > 100 ||
      fields.daily_loss_pct < 0 || fields.daily_loss_pct > 100 ||
      fields.max_single_day_profit_pct < 0 || fields.max_single_day_profit_pct > 100) {
    return res.status(400).json({ error: 'Enter a plan name, valid prices and capital, and valid risk percentages from 0 to 100.' });
  }
  {
    const salePrice = fields.base_price_usdt;
    db.get(
      `SELECT id FROM plans WHERE name = ? COLLATE NOCASE AND (? IS NULL OR id != ?) LIMIT 1`,
      [name, planId, planId],
      (duplicateErr, duplicate) => {
        if (duplicateErr) return res.status(500).json({ error: 'Unable to check for duplicate plan names.' });
        if (duplicate) return res.status(409).json({ error: 'A plan with that name already exists.' });
        const valuesWithSalePrice = [
          fields.base_price_usdt,
          salePrice,
          fields.simulated_capital,
          fields.profit_target,
          fields.max_drawdown_pct,
          fields.daily_loss_pct,
          fields.max_single_day_profit_pct
        ];
        if (planId === null) {
          return db.run(
            `INSERT INTO plans (name, base_price_usdt, price_usdt, simulated_capital, profit_target,
             max_drawdown_pct, daily_loss_pct, max_single_day_profit_pct, active)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [name, ...valuesWithSalePrice, active],
            function(insertErr) {
              if (insertErr) return res.status(500).json({ error: 'Unable to create the account plan.' });
              const insertedPlanId = this.lastID;
              db.run(
                'INSERT OR IGNORE INTO battlepass_plan_rewards (plan_id, xp_reward, points_reward) VALUES (?, 1000, 100)',
                [insertedPlanId],
                rewardErr => {
                  if (rewardErr) return res.status(500).json({ error: 'Plan was created but its battle pass rewards could not be initialized.' });
                  syncBattlePassPlanTasks(taskErr => {
                    if (taskErr) return res.status(500).json({ error: 'Plan was created but its battle pass purchase task could not be initialized.' });
                    res.status(201).json({ success: true, plan_id: insertedPlanId });
                  }, true);
                }
              );
            }
          );
        }
        db.run(
          `UPDATE plans SET name = ?, base_price_usdt = ?, price_usdt = ?, simulated_capital = ?,
           profit_target = ?, max_drawdown_pct = ?, daily_loss_pct = ?, max_single_day_profit_pct = ?, active = ?
           WHERE id = ?`,
          [name, ...valuesWithSalePrice, active, planId],
          function(updateErr) {
            if (updateErr) return res.status(500).json({ error: 'Unable to update the account plan.' });
            if (this.changes !== 1) return res.status(404).json({ error: 'Account plan not found.' });
            syncBattlePassPlanTasks(taskErr => {
              if (taskErr) return res.status(500).json({ error: 'Plan was updated but its battle pass purchase task could not be synchronized.' });
              res.json({ success: true, plan_id: planId });
            }, true);
          }
        );
      }
    );
  }
});

app.post('/api/admin/battlepass/load', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  db.get('SELECT standard_discount_pct FROM battlepass_settings WHERE id = 1', [], (settingsErr, settings) => {
    if (settingsErr || !settings) return res.status(500).json({ error: 'Unable to load battle pass settings.' });
    db.all(
      `SELECT l.level, l.xp_required, d.title FROM battlepass_levels l
       JOIN battlepass_level_definitions d ON d.level = l.level ORDER BY l.level`,
      [],
      (levelsErr, levels) => {
      if (levelsErr) return res.status(500).json({ error: 'Unable to load battle pass levels.' });
      db.all(
        `SELECT p.id AS plan_id, p.name, p.simulated_capital,
                COALESCE(r.xp_reward, 1000) AS xp_reward,
                COALESCE(r.points_reward, 100) AS points_reward
         FROM plans p LEFT JOIN battlepass_plan_rewards r ON r.plan_id = p.id
         WHERE p.active = 1 ORDER BY p.id`,
        [],
        (plansErr, plans) => {
          if (plansErr) return res.status(500).json({ error: 'Unable to load plan battle pass rewards.' });
          db.all('SELECT * FROM battlepass_tasks ORDER BY active DESC, cadence, id', [], (tasksErr, tasks) => {
            if (tasksErr) return res.status(500).json({ error: 'Unable to load battle pass tasks.' });
            res.json({ settings, levels: levels || [], plans: plans || [], tasks: tasks || [] });
          });
        }
      );
    });
  });
});

function insertBattlePassPackCapNotification(pack, reward, callback) {
  const maxDrops = Number(reward.max_drops);
  const eventKey = `reward-pack-cap:${pack.id}:${reward.id}:${maxDrops}`;
  const message = `${pack.name} pack is out of stock: ${reward.name} reached its global cap of ${maxDrops} drops.`;
  db.run(
    `INSERT OR IGNORE INTO admin_notifications (event_key, event_type, message, metadata_json)
     VALUES (?, 'REWARD_PACK_OUT_OF_STOCK', ?, ?)`,
    [eventKey, message, JSON.stringify({
      pack_id: Number(pack.id),
      reward_id: Number(reward.id),
      max_drops: maxDrops
    })],
    callback
  );
}

function disableCappedBattlePassPacks(callback) {
  db.serialize(() => {
    db.run('BEGIN IMMEDIATE', beginErr => {
      if (beginErr) return callback(beginErr);
      db.all(
        `SELECT p.id AS pack_id, p.name AS pack_name, r.id AS reward_id, r.name AS reward_name,
                pr.max_drops,
                (SELECT COUNT(*) FROM battlepass_pack_openings o
                 WHERE o.pack_id = p.id AND o.reward_id = r.id) +
                (SELECT COUNT(*) FROM battlepass_pack_grants g
                 WHERE g.pack_id = p.id AND g.reward_id = r.id AND g.opened_at IS NULL) AS drops
         FROM battlepass_packs p
         JOIN battlepass_pack_rewards pr ON pr.pack_id = p.id
         JOIN battlepass_rewards r ON r.id = pr.reward_id
         WHERE p.active = 1 AND pr.max_drops > 0
           AND ((SELECT COUNT(*) FROM battlepass_pack_openings o
                 WHERE o.pack_id = p.id AND o.reward_id = r.id) +
                (SELECT COUNT(*) FROM battlepass_pack_grants g
                 WHERE g.pack_id = p.id AND g.reward_id = r.id AND g.opened_at IS NULL)) >= pr.max_drops`,
        [],
        (lookupErr, cappedRows) => {
          if (lookupErr) return db.run('ROLLBACK', () => callback(lookupErr));
          const packIds = [...new Set((cappedRows || []).map(row => Number(row.pack_id)))];
          const disableNext = index => {
            if (index >= packIds.length) {
              return db.run('COMMIT', commitErr => {
                if (commitErr) return db.run('ROLLBACK', () => callback(commitErr));
                callback(null);
              });
            }
            const packId = packIds[index];
            const pack = { id: packId, name: cappedRows.find(row => Number(row.pack_id) === packId)?.pack_name || 'Pack' };
            const rewards = cappedRows.filter(row => Number(row.pack_id) === packId);
            db.run('UPDATE battlepass_packs SET active = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [packId], updateErr => {
              if (updateErr) return db.run('ROLLBACK', () => callback(updateErr));
              const notifyNext = rewardIndex => {
                if (rewardIndex >= rewards.length) return disableNext(index + 1);
                const row = rewards[rewardIndex];
                insertBattlePassPackCapNotification(pack, {
                  id: Number(row.reward_id),
                  name: row.reward_name,
                  max_drops: Number(row.max_drops)
                }, notifyErr => notifyErr
                  ? db.run('ROLLBACK', () => callback(notifyErr))
                  : notifyNext(rewardIndex + 1));
              };
              notifyNext(0);
            });
          };
          disableNext(0);
        }
      );
    });
  });
}

app.post('/api/admin/battlepass/shop/load', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  disableCappedBattlePassPacks(capErr => {
    if (capErr) return res.status(500).json({ error: 'Unable to refresh capped reward packs.' });
    db.all(
      'SELECT id, name, active FROM plans ORDER BY active DESC, id',
      [],
      (plansErr, plans) => {
        if (plansErr) return res.status(500).json({ error: 'Unable to load account types for Battle Pass rewards.' });
        db.all(
          `SELECT r.*, p.name AS plan_name,
                  (SELECT COUNT(*) FROM battlepass_pack_openings o
                   WHERE o.reward_id = r.id) +
                  (SELECT COUNT(*) FROM battlepass_pack_grants g
                   WHERE g.reward_id = r.id AND g.opened_at IS NULL) AS total_drops
           FROM battlepass_rewards r LEFT JOIN plans p ON p.id = r.plan_id
           ORDER BY r.active DESC, r.reward_type, r.name`,
          [],
          (rewardsErr, rewards) => {
            if (rewardsErr) return res.status(500).json({ error: 'Unable to load Battle Pass reward definitions.' });
            db.all(
              `SELECT p.id AS pack_id, p.name AS pack_name, p.points_cost, p.active AS pack_active,
                      pr.reward_id, pr.odds, pr.max_drops, r.name AS reward_name,
                      r.description AS reward_description, r.reward_type, r.plan_id,
                      r.discount_pct, r.xp_amount, r.points_amount, r.quantity, r.active AS reward_active,
                      pl.name AS plan_name,
                      (SELECT COUNT(*) FROM battlepass_pack_openings o
                       WHERE o.pack_id = p.id AND o.reward_id = r.id) +
                      (SELECT COUNT(*) FROM battlepass_pack_grants g
                       WHERE g.pack_id = p.id AND g.reward_id = r.id AND g.opened_at IS NULL) AS drops
               FROM battlepass_packs p
               LEFT JOIN battlepass_pack_rewards pr ON pr.pack_id = p.id
               LEFT JOIN battlepass_rewards r ON r.id = pr.reward_id
               LEFT JOIN plans pl ON pl.id = r.plan_id
               ORDER BY p.id, r.reward_type, r.name`,
              [],
              (packsErr, rows) => {
                if (packsErr) return res.status(500).json({ error: 'Unable to load Battle Pass pack reward pools.' });
                const packsById = new Map();
                for (const row of rows || []) {
                  let pack = packsById.get(Number(row.pack_id));
                  if (!pack) {
                    pack = {
                      id: Number(row.pack_id),
                      name: row.pack_name,
                      points_cost: Number(row.points_cost),
                      active: Number(row.pack_active) === 1,
                      rewards: []
                    };
                    packsById.set(pack.id, pack);
                  }
                  if (row.reward_id == null) continue;
                  pack.rewards.push({
                    reward_id: Number(row.reward_id),
                    odds: Number(row.odds),
                    max_drops: Number(row.max_drops),
                    drops: Number(row.drops),
                    cap_reached: Number(row.max_drops) > 0 && Number(row.drops) >= Number(row.max_drops),
                    name: row.reward_name,
                    description: row.reward_description,
                    reward_type: row.reward_type,
                    plan_id: row.plan_id == null ? null : Number(row.plan_id),
                    plan_name: row.plan_name,
                    discount_pct: row.discount_pct == null ? null : Number(row.discount_pct),
                    xp_amount: Number(row.xp_amount),
                    points_amount: Number(row.points_amount),
                    quantity: Number(row.quantity),
                    active: Number(row.reward_active) === 1
                  });
                }
                res.json({ packs: [...packsById.values()], rewards: rewards || [], plans: plans || [] });
              }
            );
          }
        );
      }
    );
  });
});

app.post('/api/admin/battlepass/rewards/save', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  const body = req.body || {};
  const rewardId = body.reward_id == null ? null : Number(body.reward_id);
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const rewardType = typeof body.reward_type === 'string' ? body.reward_type.toUpperCase() : '';
  const planId = body.plan_id == null || body.plan_id === '' ? null : Number(body.plan_id);
  const discountPct = body.discount_pct == null || body.discount_pct === '' ? null : Number(body.discount_pct);
  const xpAmount = Number(body.xp_amount ?? 0);
  const pointsAmount = Number(body.points_amount ?? 0);
  const quantity = Number(body.quantity ?? 1);
  const active = body.active === true || body.active === 1 ? 1
    : body.active === false || body.active === 0 ? 0 : null;
  const validTypes = ['ACCOUNT', 'DISCOUNT', 'XP', 'POINTS'];
  if ((rewardId !== null && (!Number.isInteger(rewardId) || rewardId < 1)) ||
      name.length < 2 || name.length > 100 || description.length < 3 || description.length > 500 ||
      !validTypes.includes(rewardType) || active === null ||
      !Number.isInteger(quantity) || quantity < 1 || quantity > 1000 ||
      !Number.isInteger(xpAmount) || xpAmount < 0 ||
      !Number.isInteger(pointsAmount) || pointsAmount < 0 ||
      (planId !== null && (!Number.isInteger(planId) || planId < 1)) ||
      (rewardType === 'ACCOUNT' && (!Number.isInteger(planId) || planId < 1)) ||
      (rewardType === 'DISCOUNT' && (!Number.isFinite(discountPct) || discountPct < 91 || discountPct > 98)) ||
      (rewardType === 'XP' && xpAmount < 1) ||
      (rewardType === 'POINTS' && pointsAmount < 1)) {
    return res.status(400).json({ error: 'Enter a reward name and description, a valid reward type, quantity, and its required account type, 91–98% discount, XP, or points amount.' });
  }
  const normalizedPlanId = rewardType === 'ACCOUNT' ? planId : rewardType === 'DISCOUNT' ? planId : null;
  const normalizedDiscount = rewardType === 'DISCOUNT' ? discountPct : null;
  db.get('SELECT id FROM plans WHERE id = ? AND active = 1', [normalizedPlanId], (planErr, plan) => {
    if (planErr) return res.status(500).json({ error: 'Unable to verify the reward account type.' });
    if (rewardType === 'ACCOUNT' && !plan) return res.status(400).json({ error: 'Choose an existing account type for the account reward.' });
    if (rewardType === 'DISCOUNT' && normalizedPlanId !== null && !plan) return res.status(400).json({ error: 'Choose an existing account type or leave it unrestricted.' });
    const values = [name, description, rewardType, normalizedPlanId, normalizedDiscount, xpAmount, pointsAmount, quantity, active];
    const sql = rewardId === null
      ? `INSERT INTO battlepass_rewards
         (name, description, reward_type, plan_id, discount_pct, xp_amount, points_amount, quantity, active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      : `UPDATE battlepass_rewards SET name = ?, description = ?, reward_type = ?, plan_id = ?,
         discount_pct = ?, xp_amount = ?, points_amount = ?, quantity = ?, active = ?,
         updated_at = CURRENT_TIMESTAMP WHERE id = ?`;
    if (rewardId !== null) values.push(rewardId);
    db.run(sql, values, function(saveErr) {
      if (saveErr?.code === 'SQLITE_CONSTRAINT') return res.status(409).json({ error: 'A reward with that name already exists, or the selected account type is invalid.' });
      if (saveErr) return res.status(500).json({ error: 'Unable to save the Battle Pass reward.' });
      if (rewardId !== null && this.changes !== 1) return res.status(404).json({ error: 'Battle Pass reward not found.' });
      res.json({ success: true, reward_id: rewardId || this.lastID });
    });
  });
});

app.post('/api/admin/battlepass/packs/save', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  const body = req.body || {};
  const packId = body.pack_id == null ? null : Number(body.pack_id);
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const pointsCost = Number(body.points_cost);
  const active = body.active === true || body.active === 1 ? 1
    : body.active === false || body.active === 0 ? 0 : null;
  const entries = Array.isArray(body.rewards) ? body.rewards : [];
  const oddsValidation = validatePackRewardPool(entries);
  if ((packId !== null && (!Number.isInteger(packId) || packId < 1)) ||
      name.length < 2 || name.length > 60 || !Number.isInteger(pointsCost) || pointsCost < 0 ||
      active === null || !oddsValidation.valid) {
    return res.status(400).json({ error: oddsValidation.error || 'Enter a pack name, a nonnegative points cost, and its active state.' });
  }
  db.all(
    `SELECT id FROM battlepass_rewards
     WHERE active = 1 AND id IN (${entries.map(() => '?').join(',')})`,
    entries.map(entry => Number(entry.reward_id)),
    (rewardsErr, rewards) => {
      if (rewardsErr) return res.status(500).json({ error: 'Unable to verify the selected pack rewards.' });
      if ((rewards || []).length !== entries.length) {
        return res.status(400).json({ error: 'Every pack pool reward must be active. Update the reward catalog before saving this pack.' });
      }
      const savePack = () => db.serialize(() => {
        db.run('BEGIN IMMEDIATE', beginErr => {
          if (beginErr) return res.status(500).json({ error: 'Unable to start the pack update.' });
          const rollback = (status, error) => db.run('ROLLBACK', () => res.status(status).json({ error }));
          const writeEntries = (id, index) => {
            if (index >= entries.length) {
              return db.run('COMMIT', commitErr => {
                if (commitErr) return rollback(500, 'Unable to commit the pack reward pool.');
                disableCappedBattlePassPacks(capErr => {
                  if (capErr) return res.status(500).json({ error: 'Pack saved, but capped packs could not be refreshed.' });
                  res.json({ success: true, pack_id: id });
                });
              });
            }
            const entry = entries[index];
            db.run(
              'INSERT INTO battlepass_pack_rewards (pack_id, reward_id, odds, max_drops) VALUES (?, ?, ?, ?)',
              [id, Number(entry.reward_id), Number(entry.odds), Number(entry.max_drops)],
              insertErr => insertErr
                ? rollback(500, 'Unable to save the pack reward pool.')
                : writeEntries(id, index + 1)
            );
          };
          const saveEntries = id => db.run(
            'DELETE FROM battlepass_pack_rewards WHERE pack_id = ?',
            [id],
            deleteErr => deleteErr ? rollback(500, 'Unable to replace the pack reward pool.') : writeEntries(id, 0)
          );
          if (packId === null) {
            db.run(
              'INSERT INTO battlepass_packs (name, points_cost, active) VALUES (?, ?, ?)',
              [name, pointsCost, active],
              function(insertErr) {
                if (insertErr?.code === 'SQLITE_CONSTRAINT') return rollback(409, 'A pack with that name already exists.');
                if (insertErr) return rollback(500, 'Unable to create the Battle Pass pack.');
                saveEntries(this.lastID);
              }
            );
          } else {
            db.run(
              `UPDATE battlepass_packs SET name = ?, points_cost = ?, active = ?, updated_at = CURRENT_TIMESTAMP
               WHERE id = ?`,
              [name, pointsCost, active, packId],
              function(updateErr) {
                if (updateErr?.code === 'SQLITE_CONSTRAINT') return rollback(409, 'A pack with that name already exists.');
                if (updateErr) return rollback(500, 'Unable to update the Battle Pass pack.');
                if (this.changes !== 1) return rollback(404, 'Battle Pass pack not found.');
                saveEntries(packId);
              }
            );
          }
        });
      });
      if (packId === null) return savePack();
      db.get(
        'SELECT id, name FROM battlepass_packs WHERE id = ?',
        [packId],
        (packErr, existingPack) => {
          if (packErr) return res.status(500).json({ error: 'Unable to verify the Battle Pass pack.' });
          if (!existingPack) return res.status(404).json({ error: 'Battle Pass pack not found.' });
          const checkCappedReward = (index, callback) => {
            if (index >= entries.length) return callback(null);
            const entry = entries[index];
            if (Number(entry.max_drops) === 0) return checkCappedReward(index + 1, callback);
            db.get(
              `SELECT
                 (SELECT COUNT(*) FROM battlepass_pack_openings o
                  WHERE o.pack_id = ? AND o.reward_id = ?) +
                 (SELECT COUNT(*) FROM battlepass_pack_grants g
                  WHERE g.pack_id = ? AND g.reward_id = ? AND g.opened_at IS NULL) AS drops,
                 r.name
               FROM battlepass_rewards r WHERE r.id = ?`,
              [packId, Number(entry.reward_id), packId, Number(entry.reward_id), Number(entry.reward_id)],
              (countErr, count) => {
                if (countErr) return callback(countErr);
                if (Number(count?.drops) >= Number(entry.max_drops) && active === 1) {
                  return callback(new Error(`${count.name} has already reached its global drop cap. Increase the cap or leave this pack inactive.`));
                }
                checkCappedReward(index + 1, callback);
              }
            );
          };
          checkCappedReward(0, capErr => capErr
            ? res.status(capErr.message.includes('global drop cap') ? 400 : 500).json({ error: capErr.message })
            : savePack());
        }
      );
    }
  );
});

app.get('/api/battlepass', requireWalletSession, (req, res) => {
  const wallet = req.query.wallet;
  if (typeof wallet !== 'string' || normalizeWalletAddress(wallet) !== req.walletAddress) {
    return res.status(403).json({ error: 'Wallet session does not match the requested battle pass.' });
  }
  syncBattlePassPlanTasks(syncErr => {
    if (syncErr) return res.status(500).json({ error: 'Unable to prepare plan purchase tasks.' });
  db.run(
    'INSERT OR IGNORE INTO battlepass_users (wallet_address) VALUES (?)',
    [req.walletAddress],
    (insertErr) => {
      if (insertErr) return res.status(500).json({ error: 'Unable to prepare your battle pass profile.' });
      db.get(
        `SELECT b.wallet_address, b.xp, b.points, b.profile_image_url, u.username,
                (SELECT d.title FROM battlepass_level_titles t
                 JOIN battlepass_level_definitions d ON d.level = t.level
                 WHERE LOWER(t.wallet_address) = LOWER(b.wallet_address)
                 ORDER BY t.level DESC LIMIT 1) AS title
         FROM battlepass_users b LEFT JOIN users u ON LOWER(u.wallet_address) = LOWER(b.wallet_address)
         WHERE LOWER(b.wallet_address) = LOWER(?)`,
        [req.walletAddress],
        (profileErr, profile) => {
          if (profileErr || !profile) return res.status(500).json({ error: 'Unable to load your battle pass profile.' });
          const currentLevel = getBattlePassLevel(profile.xp);
          db.all(
            `SELECT l.*, d.title FROM battlepass_levels l
             JOIN battlepass_level_definitions d ON d.level = l.level ORDER BY l.level`,
            [],
            (levelsErr, levels) => {
            if (levelsErr) return res.status(500).json({ error: 'Unable to load battle pass levels.' });
            db.all(
              `SELECT t.level, d.title FROM battlepass_level_titles t
               JOIN battlepass_level_definitions d ON d.level = t.level
               WHERE LOWER(t.wallet_address) = LOWER(?)`,
              [req.walletAddress],
              (titleClaimsErr, titleClaims) => {
              if (titleClaimsErr) return res.status(500).json({ error: 'Unable to load your battle pass titles.' });
              const titleByLevel = new Map((titleClaims || []).map(claim => [Number(claim.level), claim.title]));
              db.all(
                `SELECT t.*,
                        (SELECT c.period_key FROM battlepass_task_claims c
                         WHERE c.task_id = t.id AND LOWER(c.wallet_address) = LOWER(?)
                           AND c.cadence = t.cadence
                         ORDER BY c.created_at DESC LIMIT 1) AS last_period_key,
                        EXISTS (SELECT 1 FROM battlepass_events e
                                WHERE e.event_type = 'PLATFORM_REVIEW'
                                  AND LOWER(e.wallet_address) = LOWER(?)) AS review_completed
                         FROM battlepass_tasks t
                         LEFT JOIN plans task_plan ON task_plan.id = t.plan_id
                         WHERE t.active = 1
                           AND (t.task_type != 'PURCHASE_PLAN' OR task_plan.active = 1
                             OR EXISTS (
                               SELECT 1 FROM purchases p
                               JOIN accounts a ON a.id = p.account_id AND a.wallet_address = p.wallet_address
                               WHERE p.wallet_address = ?
                                 AND a.plan_id = t.plan_id
                                 AND p.chain_id > 0 AND p.amount_usdt > 0
                                 AND p.created_at >= t.created_at
                             ))
                 ORDER BY CASE t.cadence WHEN 'DAILY' THEN 1 WHEN 'WEEKLY' THEN 2 WHEN 'MONTHLY' THEN 3 ELSE 4 END, t.id`,
                [req.walletAddress, req.walletAddress, req.walletAddress],
                (tasksErr, tasks) => {
                  if (tasksErr) return res.status(500).json({ error: 'Unable to load battle pass tasks.' });
                  for (const task of tasks || []) {
                    const taskPeriod = getBattlePassTaskPeriod(task);
                    task.claimed = ['PURCHASE_ANY', 'PURCHASE_PLAN'].includes(task.task_type)
                      ? false
                      : task.task_type === 'PLATFORM_REVIEW'
                        ? Number(task.review_completed) === 1
                        : task.last_period_key === taskPeriod.claimPeriodKey;
                    delete task.last_period_key;
                    delete task.review_completed;
                  }
                  const eligibleTasks = tasks || [];
                  let taskIndex = 0;
                  const checkTaskEligibility = () => {
                    if (taskIndex >= eligibleTasks.length) {
                      return res.json({
                        profile: {
                          ...profile,
                          xp: Number(profile.xp),
                          points: Number(profile.points),
                          title: profile.title || null,
                          level: currentLevel
                        },
                        levels: (levels || []).map(level => ({
                          ...level,
                          title_claimed: titleByLevel.has(Number(level.level)),
                          unlocked: currentLevel >= Number(level.level)
                        })),
                        tasks: eligibleTasks
                      });
                    }
                    const task = eligibleTasks[taskIndex++];
                    const period = getBattlePassTaskPeriod(task);
                    if (task.claimed) {
                      task.eligible = false;
                      if (['JOURNAL_DAY', 'JOURNAL_WEEK', 'JOURNAL_MONTH'].includes(task.task_type)) {
                        const period = getBattlePassTaskPeriod(task);
                        return getBattlePassTaskEligibility(task, req.walletAddress, period.activityPeriodKey, (eligibilityErr) => {
                          if (eligibilityErr) return res.status(500).json({ error: eligibilityErr.message });
                          checkTaskEligibility();
                        });
                      }
                      return checkTaskEligibility();
                    }
                    if (task.task_type === 'PURCHASE_ANY' || task.task_type === 'PURCHASE_PLAN') {
                      return getBattlePassTaskEligibility(task, req.walletAddress, period.activityPeriodKey, (eligibilityErr, eligible) => {
                        if (eligibilityErr) return res.status(500).json({ error: eligibilityErr.message });
                        task.eligible = eligible;
                        checkTaskEligibility();
                      });
                    }
                    if (task.task_type === 'PLATFORM_REVIEW') {
                      task.eligible = false;
                      return checkTaskEligibility();
                    }
                    getBattlePassTaskEligibility(task, req.walletAddress, period.activityPeriodKey, (eligibilityErr, eligible) => {
                      if (eligibilityErr) return res.status(500).json({ error: eligibilityErr.message });
                      task.eligible = eligible;
                      checkTaskEligibility();
                    });
                  };
                  checkTaskEligibility();
                }
              );
            });
          });
        }
      );
    }
  );
  });
});

app.get('/api/battlepass/packs', requireWalletSession, (req, res) => {
  disableCappedBattlePassPacks(capErr => {
    if (capErr) return res.status(500).json({ error: 'Unable to refresh reward pack availability.' });
    db.all(
      `SELECT p.id AS pack_id, p.name AS pack_name, p.points_cost, p.active AS pack_active,
              pr.reward_id, pr.odds, pr.max_drops, r.name AS reward_name,
              r.description AS reward_description, r.reward_type, r.plan_id,
              r.discount_pct, r.xp_amount, r.points_amount, r.quantity, r.active AS reward_active,
              pl.name AS plan_name, pl.active AS plan_active,
              (SELECT COUNT(*) FROM battlepass_pack_openings o
               WHERE o.pack_id = p.id AND o.reward_id = r.id) +
              (SELECT COUNT(*) FROM battlepass_pack_grants g
               WHERE g.pack_id = p.id AND g.reward_id = r.id AND g.opened_at IS NULL) AS drops
       FROM battlepass_packs p
       LEFT JOIN battlepass_pack_rewards pr ON pr.pack_id = p.id
       LEFT JOIN battlepass_rewards r ON r.id = pr.reward_id
       LEFT JOIN plans pl ON pl.id = r.plan_id
       ORDER BY p.id, r.reward_type, r.name`,
      [],
      (err, rows) => {
        if (err) return res.status(500).json({ error: 'Unable to load Battle Pass packs.' });
        const packsById = new Map();
        for (const row of rows || []) {
          let pack = packsById.get(Number(row.pack_id));
          if (!pack) {
            pack = {
              id: Number(row.pack_id),
              name: row.pack_name,
              points_cost: Number(row.points_cost),
              active: Number(row.pack_active) === 1,
              rewards: []
            };
            packsById.set(pack.id, pack);
          }
          if (row.reward_id == null) continue;
          pack.rewards.push({
            id: Number(row.reward_id),
            name: row.reward_name,
            description: row.reward_description,
            reward_type: row.reward_type,
            plan_id: row.plan_id == null ? null : Number(row.plan_id),
            plan_name: row.plan_name,
            plan_active: Number(row.plan_active) === 1,
            discount_pct: row.discount_pct == null ? null : Number(row.discount_pct),
            xp_amount: Number(row.xp_amount),
            points_amount: Number(row.points_amount),
            quantity: Number(row.quantity),
            odds: Number(row.odds),
            max_drops: Number(row.max_drops),
            drops: Number(row.drops),
            cap_reached: Number(row.max_drops) > 0 && Number(row.drops) >= Number(row.max_drops),
            active: Number(row.reward_active) === 1
          });
        }
        const packs = [...packsById.values()].map(pack => {
          const validation = validatePackRewardPool(pack.rewards.map(reward => ({
            reward_id: reward.id,
            odds: reward.odds,
            max_drops: reward.max_drops
          })));
          const cappedReward = pack.rewards.find(reward => reward.cap_reached);
          const unavailableReward = pack.rewards.find(reward =>
            !reward.active || (reward.reward_type === 'ACCOUNT' && !reward.plan_active));
          pack.odds_total = validation.total;
          pack.out_of_stock = !pack.active || !validation.valid || Boolean(cappedReward) || Boolean(unavailableReward);
          pack.unavailable_reason = cappedReward
            ? `${cappedReward.name} has reached its drop cap.`
            : unavailableReward
              ? `${unavailableReward.name} is unavailable.`
              : !validation.valid ? validation.error : pack.active ? null : 'Out of stock.';
          return pack;
        });
        db.get(
          'SELECT points FROM battlepass_users WHERE LOWER(wallet_address) = LOWER(?)',
          [req.walletAddress],
          (balanceErr, profile) => {
            if (balanceErr) return res.status(500).json({ error: 'Unable to load your Battle Pass points.' });
            res.json({ packs, points: Number(profile?.points || 0) });
          }
        );
      }
    );
  });
});

app.post('/api/admin/battlepass/promotions/issue', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  const packId = Number(req.body?.pack_id);
  const audienceType = req.body?.audience_type;
  const requestKey = typeof req.body?.request_key === 'string' ? req.body.request_key : '';
  const wallets = req.body?.wallets;
  if (!Number.isInteger(packId) || packId < 1 ||
      !['ALL_ACTIVE', 'SELECTED'].includes(audienceType) ||
      !/^[a-zA-Z0-9_-]{16,80}$/.test(requestKey) ||
      (audienceType === 'SELECTED' && (!Array.isArray(wallets) || wallets.length < 1 || wallets.length > 100)) ||
      (audienceType === 'ALL_ACTIVE' && wallets != null)) {
    const error = audienceType === 'SELECTED' && Array.isArray(wallets) && wallets.length > 100
      ? 'Select no more than 100 users per promotion.'
      : 'Choose a pack, audience, and valid promotion request.';
    return res.status(400).json({ error });
  }
  const adminWallet = normalizeWalletAddress(req.walletAddress, req.walletType);
  db.serialize(() => {
    db.run('BEGIN IMMEDIATE', beginErr => {
      if (beginErr) return res.status(500).json({ error: 'Unable to start the pack promotion.' });
      const rollback = (status, error) => db.run('ROLLBACK', () => res.status(status).json({ error }));
      db.get(
        'SELECT id, pack_id, audience_type, recipient_count, created_at FROM battlepass_promotions WHERE created_by = ? AND request_key = ?',
        [adminWallet, requestKey],
        (existingErr, existingPromotion) => {
          if (existingErr) return rollback(500, 'Unable to check whether this promotion was already issued.');
          if (existingPromotion) {
            return db.run('COMMIT', commitErr => {
              if (commitErr) return res.status(500).json({ error: 'Unable to return the previous promotion result.' });
              disableCappedBattlePassPacks(capErr => {
                if (capErr) return res.status(500).json({ error: 'Unable to refresh reward pack stock.' });
                res.json({ success: true, already_issued: true, promotion: existingPromotion });
              });
            });
          }
          db.get('SELECT * FROM battlepass_packs WHERE id = ?', [packId], (packErr, pack) => {
            if (packErr) return rollback(500, 'Unable to load the selected pack.');
            if (!pack || Number(pack.active) !== 1) return rollback(409, 'Choose an active reward pack.');
            db.all(
              `SELECT pr.reward_id, pr.odds, pr.max_drops, r.*, pl.active AS plan_active,
                      pl.simulated_capital AS plan_simulated_capital,
                      (SELECT COUNT(*) FROM battlepass_pack_openings o
                       WHERE o.pack_id = pr.pack_id AND o.reward_id = pr.reward_id) +
                      (SELECT COUNT(*) FROM battlepass_pack_grants g
                       WHERE g.pack_id = pr.pack_id AND g.reward_id = pr.reward_id AND g.opened_at IS NULL) AS drops
               FROM battlepass_pack_rewards pr
               JOIN battlepass_rewards r ON r.id = pr.reward_id
               LEFT JOIN plans pl ON pl.id = r.plan_id
               WHERE pr.pack_id = ? ORDER BY pr.reward_id`,
              [packId],
              (poolErr, pool) => {
                if (poolErr) return rollback(500, 'Unable to verify the selected pack reward pool.');
                const capped = (pool || []).some(entry =>
                  Number(entry.max_drops) > 0 && Number(entry.drops) >= Number(entry.max_drops));
                const unavailable = (pool || []).some(entry =>
                  Number(entry.active) !== 1 || (entry.reward_type === 'ACCOUNT' && Number(entry.plan_active) !== 1));
                if (capped || unavailable || !validatePackRewardPool(pool || []).valid) {
                  return rollback(409, 'This pack is unavailable because its reward pool is capped or invalid.');
                }
                const dedupeRecipients = recipients => {
                  const seen = new Set();
                  return recipients.filter(wallet => {
                    const key = /^0x[0-9a-f]{40}$/i.test(wallet) ? wallet.toLowerCase() : wallet;
                    if (seen.has(key)) return false;
                    seen.add(key);
                    return true;
                  });
                };
                const resolveBroadcastRecipients = callback => db.all(
                  `SELECT u.wallet_address
                   FROM users u
                   WHERE COALESCE(u.admin_suspended, 0) = 0
                     AND EXISTS (
                       SELECT 1 FROM accounts a
                       WHERE a.wallet_address = u.wallet_address
                         AND a.status = 'ACTIVE'
                         AND COALESCE(a.lock_reason, '') = ''
                         AND COALESCE(a.permanent_lock, 0) = 0
                         AND COALESCE(a.admin_frozen, 0) = 0
                         AND NOT EXISTS (
                           SELECT 1 FROM withdrawals w
                           WHERE w.account_id = a.id AND w.status = 'PENDING'
                         )
                     )
                   ORDER BY u.wallet_address`,
                  [],
                  (recipientErr, rows) => recipientErr
                    ? callback(recipientErr)
                    : callback(null, dedupeRecipients((rows || []).map(row => row.wallet_address)))
                );
                const resolveSelectedRecipients = callback => {
                  const normalized = [];
                  for (const wallet of wallets) {
                    const canonical = normalizeWalletAddress(wallet);
                    if (!canonical) return callback(new Error('Every selected recipient must be a valid wallet address.'));
                    normalized.push(canonical);
                  }
                  const distinctWallets = dedupeRecipients(normalized);
                  const found = [];
                  const checkNext = index => {
                    if (index >= distinctWallets.length) return callback(null, found);
                    const wallet = distinctWallets[index];
                    const walletType = getWalletType(wallet);
                    const walletPredicate = walletType === 'EVM'
                      ? 'LOWER(u.wallet_address) = LOWER(?)'
                      : 'u.wallet_address = ?';
                    db.get(
                      `SELECT u.wallet_address
                       FROM users u
                       WHERE ${walletPredicate} AND COALESCE(u.admin_suspended, 0) = 0
                         AND EXISTS (
                           SELECT 1 FROM accounts a
                           WHERE a.wallet_address = u.wallet_address
                             AND a.status = 'ACTIVE'
                             AND COALESCE(a.lock_reason, '') = ''
                             AND COALESCE(a.permanent_lock, 0) = 0
                             AND COALESCE(a.admin_frozen, 0) = 0
                             AND NOT EXISTS (
                               SELECT 1 FROM withdrawals w
                               WHERE w.account_id = a.id AND w.status = 'PENDING'
                             )
                         )`,
                      [wallet],
                      (userErr, user) => {
                        if (userErr) return callback(userErr);
                        if (!user) return callback(new Error('A selected user is missing or does not have an active eligible trading account.'));
                        found.push(user.wallet_address);
                        checkNext(index + 1);
                      }
                    );
                  };
                  checkNext(0);
                };
                const resolveRecipients = audienceType === 'ALL_ACTIVE'
                  ? resolveBroadcastRecipients
                  : resolveSelectedRecipients;
                resolveRecipients((recipientErr, recipients) => {
                  if (recipientErr) return rollback(
                    recipientErr.message.includes('selected') || recipientErr.message.includes('Every selected') ? 400 : 500,
                    recipientErr.message.includes('selected') || recipientErr.message.includes('Every selected')
                      ? recipientErr.message
                      : 'Unable to resolve promotion recipients.'
                  );
                  if (!recipients.length) return rollback(409, 'No eligible recipients were found.');
                  const promotionId = `bpp_${crypto.randomBytes(12).toString('hex')}`;
                  db.run(
                    `INSERT INTO battlepass_promotions
                     (id, request_key, created_by, pack_id, audience_type, recipient_count)
                     VALUES (?, ?, ?, ?, ?, ?)`,
                    [promotionId, requestKey, adminWallet, packId, audienceType, recipients.length],
                    insertPromotionErr => {
                      if (insertPromotionErr) return rollback(500, 'Unable to record the pack promotion.');
                      const promotionAssignments = new Map((pool || []).map(entry => [Number(entry.reward_id), 0]));
                      const grantNext = index => {
                        if (index >= recipients.length) {
                          return db.run('COMMIT', commitErr => {
                            if (commitErr) return res.status(500).json({ error: 'Unable to complete the pack promotion.' });
                            disableCappedBattlePassPacks(capErr => {
                              if (capErr) {
                                return res.status(500).json({
                                  error: 'Promotion was issued, but pack stock could not be refreshed.'
                                });
                              }
                              res.status(201).json({
                                success: true,
                                promotion: {
                                  id: promotionId,
                                  pack_id: packId,
                                  pack_name: pack.name,
                                  audience_type: audienceType,
                                  recipient_count: recipients.length
                                }
                              });
                            });
                          });
                        }
                        const wallet = recipients[index];
                        const grantId = `bpg_${crypto.randomBytes(12).toString('hex')}`;
                        const assignmentPool = (pool || []).map(entry => ({ ...entry }));
                        for (const entry of assignmentPool) {
                          entry.drops = Number(entry.drops) + Number(promotionAssignments.get(Number(entry.reward_id)) || 0);
                        }
                        let selectedReward;
                        try {
                          selectedReward = selectWeightedRewardWithCapacity(assignmentPool);
                        } catch (selectionErr) {
                          return rollback(
                            selectionErr.message.includes('capacity') ? 409 : 500,
                            selectionErr.message.includes('capacity')
                              ? 'There is not enough remaining reward stock to issue this promotion.'
                              : 'Unable to select a reward for this promotional pack.'
                          );
                        }
                        promotionAssignments.set(
                          Number(selectedReward.reward_id),
                          Number(promotionAssignments.get(Number(selectedReward.reward_id)) || 0) + 1
                        );
                        const rewardSnapshot = {
                          reward_id: Number(selectedReward.reward_id),
                          name: selectedReward.name,
                          description: selectedReward.description,
                          reward_type: selectedReward.reward_type,
                          plan_id: selectedReward.plan_id == null ? null : Number(selectedReward.plan_id),
                          simulated_capital: Number(selectedReward.plan_simulated_capital || 0),
                          discount_pct: selectedReward.discount_pct == null ? null : Number(selectedReward.discount_pct),
                          xp_amount: Number(selectedReward.xp_amount),
                          points_amount: Number(selectedReward.points_amount),
                          quantity: Number(selectedReward.quantity),
                          max_drops: Number(selectedReward.max_drops)
                        };
                        db.run(
                          `INSERT INTO battlepass_pack_grants
                           (id, promotion_id, wallet_address, pack_id, reward_id, reward_snapshot_json)
                           VALUES (?, ?, ?, ?, ?, ?)`,
                          [grantId, promotionId, wallet, packId, rewardSnapshot.reward_id, JSON.stringify(rewardSnapshot)],
                          insertGrantErr => {
                            if (insertGrantErr) return rollback(500, 'Unable to create every recipient pack grant.');
                            db.run('INSERT OR IGNORE INTO battlepass_users (wallet_address) VALUES (?)', [wallet], userErr => {
                              if (userErr) return rollback(500, 'Unable to prepare a recipient Battle Pass profile.');
                              grantNext(index + 1);
                            });
                          }
                        );
                      };
                      grantNext(0);
                    }
                  );
                });
              }
            );
          });
        }
      );
    });
  });
});

app.get('/api/battlepass/vault', requireWalletSession, (req, res) => {
  const grantWalletPredicate = req.walletType === 'SOLANA'
    ? 'g.wallet_address = ?'
    : 'LOWER(g.wallet_address) = LOWER(?)';
  db.all(
    `SELECT o.*, p.name AS pack_name, r.plan_id AS reward_plan_id,
            rp.name AS reward_plan_name,
            (SELECT COUNT(*) FROM battlepass_discount_certificates c WHERE c.opening_id = o.id) AS certificate_count
     FROM battlepass_pack_openings o
     JOIN battlepass_packs p ON p.id = o.pack_id
     JOIN battlepass_rewards r ON r.id = o.reward_id
     LEFT JOIN plans rp ON rp.id = r.plan_id
     WHERE LOWER(o.wallet_address) = LOWER(?)
     ORDER BY o.created_at DESC`,
    [req.walletAddress],
    (openingsErr, openings) => {
      if (openingsErr) return res.status(500).json({ error: 'Unable to load your reward vault.' });
      db.all(
        `SELECT c.code, c.opening_id, c.discount_pct, c.eligible_plan_id, c.redeemed_at,
                c.created_at, p.name AS eligible_plan_name, o.reward_name, o.reward_description
         FROM battlepass_discount_certificates c
         JOIN battlepass_pack_openings o ON o.id = c.opening_id
         LEFT JOIN plans p ON p.id = c.eligible_plan_id
         WHERE LOWER(c.wallet_address) = LOWER(?)
         ORDER BY c.created_at DESC`,
        [req.walletAddress],
        (certificatesErr, certificates) => {
          if (certificatesErr) return res.status(500).json({ error: 'Unable to load your discount certificates.' });
          const vault = (openings || []).map(opening => {
            let accountIds;
            try {
              accountIds = JSON.parse(opening.account_ids_json);
            } catch (parseErr) {
              console.error('Unable to decode Battle Pass account reward history:', parseErr.message);
              return null;
            }
            return {
              id: opening.id,
              pack_name: opening.pack_name,
              reward_name: opening.reward_name,
              reward_description: opening.reward_description,
              reward_type: opening.reward_type,
              quantity: Number(opening.quantity),
              xp_awarded: Number(opening.xp_awarded),
              points_awarded: Number(opening.points_awarded),
              account_ids: accountIds,
              account_plan_name: opening.reward_plan_name,
              certificate_count: Number(opening.certificate_count),
              points_spent: Number(opening.points_spent),
              created_at: opening.created_at
            };
          });
          if (vault.some(item => item === null)) return res.status(500).json({ error: 'Reward vault data could not be decoded.' });
          db.all(
            `SELECT g.id, g.promotion_id, g.pack_id, g.created_at, p.name AS pack_name
             FROM battlepass_pack_grants g
             JOIN battlepass_packs p ON p.id = g.pack_id
             WHERE ${grantWalletPredicate} AND g.opened_at IS NULL
             ORDER BY g.created_at DESC`,
            [req.walletAddress],
            (grantsErr, grants) => {
              if (grantsErr) return res.status(500).json({ error: 'Unable to load your promotional packs.' });
              res.json({ rewards: vault, certificates: certificates || [], promotional_packs: grants || [] });
            }
          );
        }
      );
    }
  );
});

app.post('/api/battlepass/promotional-packs/open', sensitiveLimiter, requireWalletSession, requireUserNotSuspended, (req, res) => {
  const grantId = typeof req.body?.grant_id === 'string' ? req.body.grant_id : '';
  const grantWalletPredicate = req.walletType === 'SOLANA'
    ? 'g.wallet_address = ?'
    : 'LOWER(g.wallet_address) = LOWER(?)';
  if (!/^bpg_[a-f0-9]{24}$/.test(grantId)) {
    return res.status(400).json({ error: 'Choose a valid promotional pack.' });
  }
  db.serialize(() => {
    db.run('BEGIN IMMEDIATE', beginErr => {
      if (beginErr) return res.status(500).json({ error: 'Unable to start your promotional pack opening.' });
      const rollback = (status, error) => db.run('ROLLBACK', () => res.status(status).json({ error }));
      db.get(
        `SELECT g.*, p.name AS pack_name, p.points_cost, p.active AS pack_active
         FROM battlepass_pack_grants g
         JOIN battlepass_packs p ON p.id = g.pack_id
         WHERE g.id = ? AND ${grantWalletPredicate}`,
        [grantId, req.walletAddress],
        (grantErr, grant) => {
          if (grantErr) return rollback(500, 'Unable to load your promotional pack.');
          if (!grant) return rollback(404, 'Promotional pack not found.');
          const sendExistingOpening = openingId => db.get(
            'SELECT * FROM battlepass_pack_openings WHERE id = ?',
            [openingId],
            (openingErr, opening) => {
              if (openingErr) return rollback(500, 'Unable to load your previous pack result.');
              if (!opening) return rollback(500, 'Your previous pack result is unavailable.');
              let accountIds;
              try {
                accountIds = JSON.parse(opening.account_ids_json);
                if (!Array.isArray(accountIds)) throw new Error('Expected an account ID array.');
              } catch (parseErr) {
                console.error('Unable to decode a promotional Battle Pass opening:', parseErr.message);
                return rollback(500, 'Your previous pack result could not be decoded.');
              }
              db.all(
                'SELECT code, discount_pct, eligible_plan_id FROM battlepass_discount_certificates WHERE opening_id = ?',
                [openingId],
                (certErr, certificates) => {
                  if (certErr) return rollback(500, 'Unable to load your previous discount certificates.');
                  db.get(
                    'SELECT points FROM battlepass_users WHERE LOWER(wallet_address) = LOWER(?)',
                    [req.walletAddress],
                    (balanceErr, balance) => {
                      if (balanceErr) return rollback(500, 'Unable to load your points balance.');
                      db.run('COMMIT', commitErr => {
                        if (commitErr) return res.status(500).json({ error: 'Unable to return your previous pack result.' });
                        res.json({
                          success: true,
                          already_opened: true,
                          opening: {
                            id: opening.id,
                            pack_id: Number(opening.pack_id),
                            reward_name: opening.reward_name,
                            reward_description: opening.reward_description,
                            reward_type: opening.reward_type,
                            quantity: Number(opening.quantity),
                            xp_awarded: Number(opening.xp_awarded),
                            points_awarded: Number(opening.points_awarded),
                            account_ids: accountIds,
                            points_spent: 0
                          },
                          certificates: certificates || [],
                          points: Number(balance?.points || 0)
                        });
                      });
                    }
                  );
                }
              );
            }
          );
          if (grant.opened_at) {
            if (!grant.opening_id) return rollback(500, 'Your previous pack result is unavailable.');
            return sendExistingOpening(grant.opening_id);
          }
          const pack = {
            id: Number(grant.pack_id),
            name: grant.pack_name,
            points_cost: Number(grant.points_cost),
            active: Number(grant.pack_active)
          };
          db.all(
            `SELECT pr.reward_id, pr.odds, pr.max_drops, r.*, pl.active AS plan_active,
                    (SELECT COUNT(*) FROM battlepass_pack_openings o
                     WHERE o.pack_id = pr.pack_id AND o.reward_id = pr.reward_id) +
                    (SELECT COUNT(*) FROM battlepass_pack_grants g
                     WHERE g.pack_id = pr.pack_id AND g.reward_id = pr.reward_id AND g.opened_at IS NULL) AS drops
             FROM battlepass_pack_rewards pr
             JOIN battlepass_rewards r ON r.id = pr.reward_id
             LEFT JOIN plans pl ON pl.id = r.plan_id
             WHERE pr.pack_id = ? ORDER BY pr.reward_id`,
            [pack.id],
            (poolErr, pool) => {
              if (poolErr) return rollback(500, 'Unable to load this pack reward pool.');
              let selectedReward;
              const reservedReward = Boolean(grant.reward_snapshot_json);
              if (reservedReward) {
                try {
                  selectedReward = JSON.parse(grant.reward_snapshot_json);
                } catch (parseErr) {
                  console.error('Unable to decode a reserved promotional reward:', parseErr.message);
                  return rollback(500, 'The reward reserved for this pack could not be decoded.');
                }
                if (!selectedReward || Number(selectedReward.reward_id) !== Number(grant.reward_id) ||
                    !['ACCOUNT', 'DISCOUNT', 'XP', 'POINTS'].includes(selectedReward.reward_type) ||
                    !Number.isInteger(Number(selectedReward.quantity)) || Number(selectedReward.quantity) < 1 ||
                    typeof selectedReward.name !== 'string' || typeof selectedReward.description !== 'string') {
                  return rollback(500, 'The reward reserved for this pack is invalid.');
                }
              } else {
                const capped = (pool || []).filter(entry =>
                  Number(entry.max_drops) > 0 && Number(entry.drops) >= Number(entry.max_drops));
                if (capped.length) {
                  db.run('UPDATE battlepass_packs SET active = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [pack.id], updateErr => {
                    if (updateErr) return rollback(500, 'Unable to disable this capped reward pack.');
                    const notifyNext = index => {
                      if (index >= capped.length) {
                        return db.run('COMMIT', commitErr => commitErr
                          ? res.status(500).json({ error: 'Unable to record the pack stock update.' })
                          : res.status(409).json({ error: 'This pack is out of stock.' }));
                      }
                      insertBattlePassPackCapNotification(pack, capped[index], notifyErr => notifyErr
                        ? rollback(500, 'Unable to notify administrators about the capped pack.')
                        : notifyNext(index + 1));
                    };
                    notifyNext(0);
                  });
                  return;
                }
                const oddsValidation = validatePackRewardPool(pool || []);
                if (pack.active !== 1) return rollback(409, 'This pack is out of stock.');
                if (!oddsValidation.valid) return rollback(409, 'This pack is unavailable because its reward pool is invalid.');
                const unavailableReward = pool.find(entry =>
                  Number(entry.active) !== 1 || (entry.reward_type === 'ACCOUNT' && Number(entry.plan_active) !== 1));
                if (unavailableReward) return rollback(409, `${unavailableReward.name} is currently unavailable. This pack cannot be opened.`);
                try {
                  selectedReward = selectWeightedReward(pool, crypto.randomInt(10000) / 100);
                } catch (selectionErr) {
                  console.error('Unable to select a promotional Battle Pass reward:', selectionErr.message);
                  return rollback(500, 'Unable to select a reward from this pack.');
                }
              }
              const openingId = `bpo_${crypto.randomBytes(12).toString('hex')}`;
              const requestKey = `promo_${grantId}`;
              const quantity = Number(selectedReward.quantity);
              const accountIds = [];
              const saveOpening = () => {
                const xpAwarded = selectedReward.reward_type === 'XP'
                  ? Number(selectedReward.xp_amount) * quantity : 0;
                const pointsAwarded = selectedReward.reward_type === 'POINTS'
                  ? Number(selectedReward.points_amount) * quantity : 0;
                db.run(
                  `INSERT INTO battlepass_pack_openings
                   (id, request_key, wallet_address, pack_id, reward_id, points_spent, reward_type,
                    reward_name, reward_description, quantity, xp_awarded, points_awarded, account_ids_json)
                   VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?)`,
                  [
                    openingId, requestKey, req.walletAddress, pack.id, selectedReward.reward_id,
                    selectedReward.reward_type, selectedReward.name, selectedReward.description,
                    quantity, xpAwarded, pointsAwarded, JSON.stringify(accountIds)
                  ],
                  insertOpeningErr => {
                    if (insertOpeningErr) return rollback(500, 'Unable to save the promotional reward to your vault.');
                    db.run(
                      `UPDATE battlepass_pack_grants SET opening_id = ?, opened_at = CURRENT_TIMESTAMP
                       WHERE id = ? AND opened_at IS NULL`,
                      [openingId, grantId],
                      function(markGrantErr) {
                        if (markGrantErr) return rollback(500, 'Unable to record that your promotional pack was opened.');
                        if (this.changes !== 1) return rollback(409, 'This promotional pack has already been opened.');
                        completeBattlePassPackOpening({
                          db,
                          openingId,
                          walletAddress: req.walletAddress,
                          reward: reservedReward ? { ...selectedReward, max_drops: 0, drops: 0 } : selectedReward,
                          quantity,
                          xpAwarded,
                          pointsAwarded,
                          pack,
                          packId: pack.id,
                          accountIds,
                          pointsSpent: 0,
                          rollback,
                          response: res,
                          notifyPackCap: insertBattlePassPackCapNotification
                        });
                      }
                    );
                  }
                );
              };
              const allocateAccount = (index, callback) => {
                if (index >= quantity) return callback(null);
                const accountId = `acc_${crypto.randomBytes(8).toString('hex')}`;
                const initialBalance = Number(selectedReward.simulated_capital);
                db.run(
                  `INSERT INTO accounts
                   (id, wallet_address, plan_id, initial_balance, current_balance,
                    current_equity, high_water_mark, daily_starting_balance, risk_day, status)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE')`,
                  [
                    accountId, req.walletAddress, Number(selectedReward.plan_id), initialBalance,
                    initialBalance, initialBalance, initialBalance, initialBalance,
                    new Date().toISOString().slice(0, 10)
                  ],
                  accountErr => {
                    if (accountErr) return callback(accountErr);
                    accountIds.push(accountId);
                    allocateAccount(index + 1, callback);
                  }
                );
              };
              const prepareReward = callback => {
                if (selectedReward.reward_type !== 'ACCOUNT') return callback(null);
                if (reservedReward) return allocateAccount(0, callback);
                db.get(
                  'SELECT simulated_capital FROM plans WHERE id = ? AND active = 1',
                  [selectedReward.plan_id],
                  (planErr, plan) => {
                    if (planErr) return callback(planErr);
                    if (!plan) return callback(new Error('The reward account type is no longer active.'));
                    selectedReward.simulated_capital = Number(plan.simulated_capital);
                    allocateAccount(0, callback);
                  }
                );
              };
              db.run('INSERT OR IGNORE INTO battlepass_users (wallet_address) VALUES (?)', [req.walletAddress], userErr => {
                if (userErr) return rollback(500, 'Unable to prepare your Battle Pass profile.');
                prepareReward(rewardErr => {
                  if (rewardErr) return rollback(rewardErr.message.includes('no longer active') ? 409 : 500,
                    rewardErr.message.includes('no longer active') ? rewardErr.message : 'Unable to allocate the account reward.');
                  saveOpening();
                });
              });
            }
          );
        }
      );
    });
  });
});

app.post('/api/battlepass/packs/open', sensitiveLimiter, requireWalletSession, requireUserNotSuspended, (req, res) => {
  const packId = Number(req.body?.pack_id);
  const requestKey = typeof req.body?.request_key === 'string' ? req.body.request_key : '';
  if (!Number.isInteger(packId) || packId < 1 ||
      !/^[a-zA-Z0-9_-]{16,80}$/.test(requestKey)) {
    return res.status(400).json({ error: 'Choose a valid pack and opening request.' });
  }
  db.serialize(() => {
    db.run('BEGIN IMMEDIATE', beginErr => {
      if (beginErr) return res.status(500).json({ error: 'Unable to start your pack opening.' });
      const rollback = (status, error) => db.run('ROLLBACK', () => res.status(status).json({ error }));
      const commitError = (error, message) => {
        if (error) return rollback(500, message);
        res.status(409).json({ error: message });
      };
      db.get(
        `SELECT * FROM battlepass_pack_openings
         WHERE LOWER(wallet_address) = LOWER(?) AND request_key = ?`,
        [req.walletAddress, requestKey],
        (existingErr, existingOpening) => {
          if (existingErr) return rollback(500, 'Unable to check whether this pack was already opened.');
          if (existingOpening) {
            return db.all(
              'SELECT code, discount_pct, eligible_plan_id FROM battlepass_discount_certificates WHERE opening_id = ?',
              [existingOpening.id],
              (certErr, certificates) => {
                if (certErr) return rollback(500, 'Unable to load the previous pack result.');
                db.get(
                  'SELECT points FROM battlepass_users WHERE LOWER(wallet_address) = LOWER(?)',
                  [req.walletAddress],
                  (balanceErr, balance) => {
                    if (balanceErr) return rollback(500, 'Unable to load your points balance.');
                    let accountIds;
                    try {
                      accountIds = JSON.parse(existingOpening.account_ids_json);
                      if (!Array.isArray(accountIds)) throw new Error('Expected an account ID array.');
                    } catch (parseErr) {
                      console.error('Unable to decode a retried Battle Pass opening:', parseErr.message);
                      return rollback(500, 'The previous pack result could not be decoded.');
                    }
                    db.run('COMMIT', commitErr => {
                      if (commitErr) return res.status(500).json({ error: 'Unable to return the previous pack result.' });
                      res.json({
                        success: true,
                        already_opened: true,
                        opening: {
                          id: existingOpening.id,
                          pack_id: Number(existingOpening.pack_id),
                          reward_name: existingOpening.reward_name,
                          reward_description: existingOpening.reward_description,
                          reward_type: existingOpening.reward_type,
                          quantity: Number(existingOpening.quantity),
                          xp_awarded: Number(existingOpening.xp_awarded),
                          points_awarded: Number(existingOpening.points_awarded),
                          account_ids: accountIds,
                          points_spent: Number(existingOpening.points_spent)
                        },
                        certificates: certificates || [],
                        points: Number(balance?.points || 0)
                      });
                    });
                  }
                );
              }
            );
          }
          db.get(
            'SELECT * FROM battlepass_packs WHERE id = ?',
            [packId],
            (packErr, pack) => {
              if (packErr) return rollback(500, 'Unable to load this reward pack.');
              if (!pack) return rollback(404, 'Battle Pass pack not found.');
              db.all(
                `SELECT pr.reward_id, pr.odds, pr.max_drops, r.*, pl.active AS plan_active,
                        (SELECT COUNT(*) FROM battlepass_pack_openings o
                         WHERE o.pack_id = pr.pack_id AND o.reward_id = pr.reward_id) +
                        (SELECT COUNT(*) FROM battlepass_pack_grants g
                         WHERE g.pack_id = pr.pack_id AND g.reward_id = pr.reward_id AND g.opened_at IS NULL) AS drops
                 FROM battlepass_pack_rewards pr
                 JOIN battlepass_rewards r ON r.id = pr.reward_id
                 LEFT JOIN plans pl ON pl.id = r.plan_id
                 WHERE pr.pack_id = ? ORDER BY pr.reward_id`,
                [packId],
                (poolErr, pool) => {
                  if (poolErr) return rollback(500, 'Unable to load this pack reward pool.');
                  const capped = (pool || []).filter(entry =>
                    Number(entry.max_drops) > 0 && Number(entry.drops) >= Number(entry.max_drops));
                  if (capped.length) {
                    db.run('UPDATE battlepass_packs SET active = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [packId], updateErr => {
                      if (updateErr) return rollback(500, 'Unable to disable this capped reward pack.');
                      const notifyNext = index => {
                        if (index >= capped.length) {
                          return db.run('COMMIT', commitErr => commitError(commitErr, 'This pack is out of stock.'));
                        }
                        const entry = capped[index];
                        insertBattlePassPackCapNotification(pack, entry, notifyErr => notifyErr
                          ? rollback(500, 'Unable to notify administrators about the capped pack.')
                          : notifyNext(index + 1));
                      };
                      notifyNext(0);
                    });
                    return;
                  }
                  const oddsValidation = validatePackRewardPool(pool || []);
                  if (Number(pack.active) !== 1) return rollback(409, 'This pack is out of stock.');
                  if (!oddsValidation.valid) return rollback(409, 'This pack is unavailable because its reward pool is invalid.');
                  const unavailableReward = pool.find(entry =>
                    Number(entry.active) !== 1 || (entry.reward_type === 'ACCOUNT' && Number(entry.plan_active) !== 1));
                  if (unavailableReward) return rollback(409, `${unavailableReward.name} is currently unavailable. This pack cannot be opened.`);
                  db.get(
                    'SELECT points FROM battlepass_users WHERE LOWER(wallet_address) = LOWER(?)',
                    [req.walletAddress],
                    (balanceErr, balance) => {
                      if (balanceErr) return rollback(500, 'Unable to load your Battle Pass points.');
                      if (!balance || Number(balance.points) < Number(pack.points_cost)) {
                        return rollback(409, 'You do not have enough Battle Pass points for this pack.');
                      }
                      let selectedReward;
                      try {
                        selectedReward = selectWeightedReward(pool, crypto.randomInt(10000) / 100);
                      } catch (selectionErr) {
                        console.error('Unable to select a Battle Pass pack reward:', selectionErr.message);
                        return rollback(500, 'Unable to select a reward from this pack.');
                      }
                      db.run(
                        `UPDATE battlepass_users
                         SET points = points - ?, updated_at = CURRENT_TIMESTAMP
                         WHERE LOWER(wallet_address) = LOWER(?) AND points >= ?`,
                        [Number(pack.points_cost), req.walletAddress, Number(pack.points_cost)],
                        function(spendErr) {
                          if (spendErr) return rollback(500, 'Unable to spend your Battle Pass points.');
                          if (this.changes !== 1) return rollback(409, 'Your points balance changed. Refresh and try again.');
                          const openingId = `bpo_${crypto.randomBytes(12).toString('hex')}`;
                          const quantity = Number(selectedReward.quantity);
                          const accountIds = [];
                          const allocateAccount = (index, callback) => {
                            if (index >= quantity) return callback(null);
                            const accountId = `acc_${crypto.randomBytes(8).toString('hex')}`;
                            const initialBalance = Number(selectedReward.simulated_capital);
                            db.run(
                              `INSERT INTO accounts
                               (id, wallet_address, plan_id, initial_balance, current_balance,
                                current_equity, high_water_mark, daily_starting_balance, risk_day, status)
                               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE')`,
                              [
                                accountId, req.walletAddress, Number(selectedReward.plan_id), initialBalance,
                                initialBalance, initialBalance, initialBalance, initialBalance,
                                new Date().toISOString().slice(0, 10)
                              ],
                              accountErr => {
                                if (accountErr) return callback(accountErr);
                                accountIds.push(accountId);
                                allocateAccount(index + 1, callback);
                              }
                            );
                          };
                          const accountPlan = callback => {
                            if (selectedReward.reward_type !== 'ACCOUNT') return callback(null);
                            db.get(
                              'SELECT simulated_capital FROM plans WHERE id = ? AND active = 1',
                              [selectedReward.plan_id],
                              (planErr, plan) => {
                                if (planErr) return callback(planErr);
                                if (!plan) return callback(new Error('The reward account type is no longer active.'));
                                selectedReward.simulated_capital = Number(plan.simulated_capital);
                                allocateAccount(0, callback);
                              }
                            );
                          };
                          accountPlan(accountErr => {
                            if (accountErr) return rollback(accountErr.message.includes('no longer active') ? 409 : 500,
                              accountErr.message.includes('no longer active') ? accountErr.message : 'Unable to allocate the account reward.');
                            const xpAwarded = selectedReward.reward_type === 'XP'
                              ? Number(selectedReward.xp_amount) * quantity : 0;
                            const pointsAwarded = selectedReward.reward_type === 'POINTS'
                              ? Number(selectedReward.points_amount) * quantity : 0;
                            db.run(
                              `INSERT INTO battlepass_pack_openings
                               (id, request_key, wallet_address, pack_id, reward_id, points_spent, reward_type,
                                reward_name, reward_description, quantity, xp_awarded, points_awarded, account_ids_json)
                               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                              [
                                openingId, requestKey, req.walletAddress, packId, selectedReward.reward_id,
                                Number(pack.points_cost), selectedReward.reward_type, selectedReward.name,
                                selectedReward.description, quantity, xpAwarded, pointsAwarded,
                                JSON.stringify(accountIds)
                              ],
                              insertOpeningErr => {
                                if (insertOpeningErr) return rollback(500, 'Unable to save the pack reward to your vault.');
                                completeBattlePassPackOpening({
                                  db,
                                  openingId,
                                  walletAddress: req.walletAddress,
                                  reward: selectedReward,
                                  quantity,
                                  xpAwarded,
                                  pointsAwarded,
                                  pack,
                                  packId,
                                  accountIds,
                                  rollback,
                                  response: res,
                                  notifyPackCap: insertBattlePassPackCapNotification
                                });
                              }
                            );
                          });
                        }
                      );
                    }
                  );
                }
              );
            }
          );
        }
      );
  });
});
});

app.get('/api/battlepass/profile', (req, res) => {
  const username = typeof req.query.username === 'string' ? req.query.username.trim() : '';
  if (!/^[a-z0-9_]{3,24}$/i.test(username)) {
    return res.status(400).json({ error: 'A valid battle pass username is required.' });
  }
  db.get(
    `SELECT u.username, b.xp, b.profile_image_url,
            (SELECT d.title FROM battlepass_level_titles t
             JOIN battlepass_level_definitions d ON d.level = t.level
             WHERE LOWER(t.wallet_address) = LOWER(b.wallet_address)
             ORDER BY t.level DESC LIMIT 1) AS title
     FROM users u LEFT JOIN battlepass_users b ON LOWER(b.wallet_address) = LOWER(u.wallet_address)
     WHERE LOWER(u.username) = LOWER(?)`,
    [username],
    (err, profile) => {
      if (err) return res.status(500).json({ error: 'Unable to load this public battle pass profile.' });
      if (!profile) return res.status(404).json({ error: 'Battle pass profile not found.' });
      const xp = Number(profile.xp || 0);
      res.json({
        profile: {
          username: profile.username,
          xp,
            level: getBattlePassLevel(xp),
            profile_image_url: profile.profile_image_url,
            title: profile.title || null
          }
      });
    }
  );
});

app.post('/api/battlepass/profile', sensitiveLimiter, requireWalletSession, (req, res) => {
  const imageUrl = typeof req.body?.profile_image_url === 'string' ? req.body.profile_image_url.trim() : '';
  if (imageUrl.length > 2048) return res.status(400).json({ error: 'Profile image URL must be 2,048 characters or fewer.' });
  if (imageUrl) {
    try {
      const parsed = new URL(imageUrl);
      if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('Unsupported profile image URL scheme.');
    } catch {
      return res.status(400).json({ error: 'Enter a valid HTTP or HTTPS profile image URL.' });
    }
  }
  db.run(
    `INSERT INTO battlepass_users (wallet_address, profile_image_url)
     VALUES (?, ?)
     ON CONFLICT(wallet_address) DO UPDATE SET profile_image_url = excluded.profile_image_url,
       updated_at = CURRENT_TIMESTAMP`,
    [req.walletAddress, imageUrl || null],
    (err) => {
      if (err) return res.status(500).json({ error: 'Unable to update your battle pass profile.' });
      res.json({ success: true, profile_image_url: imageUrl || null });
    }
  );
});

function claimBattlePassPurchaseTask(task, wallet, res) {
  db.serialize(() => {
    db.run('BEGIN IMMEDIATE', beginErr => {
      if (beginErr) return res.status(500).json({ error: 'Unable to start purchase task reward.' });
      const rollback = (status, error) => db.run('ROLLBACK', () => res.status(status).json({ error }));
      getBattlePassPurchaseTaskReferences(task, wallet, (purchaseErr, purchases) => {
        if (purchaseErr) return rollback(500, 'Unable to verify unclaimed purchases.');
        if (!purchases?.length) return rollback(409, 'There are no new purchases to claim for this task.');
        const claimId = `bpt_${crypto.randomBytes(10).toString('hex')}`;
        let index = 0;
        const insertClaims = () => {
          if (index >= purchases.length) return applyRewards();
          const purchase = purchases[index++];
          db.run(
            `INSERT INTO battlepass_task_claims (id, wallet_address, task_id, cadence, period_key)
             VALUES (?, ?, ?, 'ONCE', ?)`,
            [`${claimId}_${index}`, wallet, task.id, purchase.reference_id],
            claimErr => {
              if (claimErr) {
                if (claimErr.code === 'SQLITE_CONSTRAINT') return rollback(409, 'A purchase reward was already claimed.');
                return rollback(500, 'Unable to record the purchase task reward.');
              }
              insertClaims();
            }
          );
        };
        const applyRewards = () => {
          const xpAwarded = Number(task.xp_reward) * purchases.length;
          const pointsAwarded = Number(task.points_reward) * purchases.length;
          db.run('INSERT OR IGNORE INTO battlepass_users (wallet_address) VALUES (?)', [wallet], userErr => {
            if (userErr) return rollback(500, 'Unable to load your battle pass balance.');
            db.run(
              `UPDATE battlepass_users SET xp = xp + ?, points = points + ?, updated_at = CURRENT_TIMESTAMP
               WHERE LOWER(wallet_address) = LOWER(?)`,
              [xpAwarded, pointsAwarded, wallet],
              balanceErr => {
                if (balanceErr) return rollback(500, 'Unable to add your purchase task reward.');
                db.run(
                  `INSERT INTO battlepass_events (id, wallet_address, event_type, reference_id, xp, points)
                   VALUES (?, ?, 'TASK', ?, ?, ?)`,
                  [`bpe_${crypto.randomBytes(10).toString('hex')}`, wallet, `${claimId}:${task.id}`, xpAwarded, pointsAwarded],
                  eventErr => {
                    if (eventErr) return rollback(500, 'Unable to record your purchase task reward history.');
                    db.run('COMMIT', commitErr => {
                      if (commitErr) return rollback(500, 'Unable to complete purchase task reward.');
                      res.json({
                        success: true,
                        xp_awarded: xpAwarded,
                        points_awarded: pointsAwarded,
                        purchase_units_claimed: purchases.length
                      });
                    });
                  }
                );
              }
            );
          });
        };
        insertClaims();
      });
    });
  });
}

app.post('/api/battlepass/tasks/claim', sensitiveLimiter, requireWalletSession, (req, res) => {
  const taskId = Number(req.body?.task_id);
  if (!Number.isInteger(taskId) || taskId <= 0) return res.status(400).json({ error: 'Choose a valid battle pass task.' });
  db.get('SELECT id, task_type, cadence, plan_id, created_at, xp_reward, points_reward FROM battlepass_tasks WHERE id = ? AND active = 1', [taskId], (taskErr, task) => {
    if (taskErr) return res.status(500).json({ error: 'Unable to load this battle pass task.' });
    if (!task) return res.status(404).json({ error: 'This battle pass task is no longer available.' });
    if ((task.task_type === 'GREEN_DAY' && task.cadence !== 'DAILY') ||
        (task.task_type === 'GREEN_WEEK' && task.cadence !== 'WEEKLY') ||
        (task.task_type === 'JOURNAL_DAY' && task.cadence !== 'DAILY') ||
        (task.task_type === 'JOURNAL_WEEK' && task.cadence !== 'WEEKLY') ||
        (task.task_type === 'JOURNAL_MONTH' && task.cadence !== 'MONTHLY') ||
        (['PURCHASE_ANY', 'PURCHASE_PLAN'].includes(task.task_type) && task.cadence !== 'ONCE')) {
      return res.status(409).json({ error: 'This task has an invalid completion schedule.' });
    }
    if (task.task_type === 'PURCHASE_ANY' || task.task_type === 'PURCHASE_PLAN') {
      return claimBattlePassPurchaseTask(task, req.walletAddress, res);
    }
    const taskPeriod = getBattlePassTaskPeriod(task);
    const periodKey = taskPeriod.claimPeriodKey;
    getBattlePassTaskEligibility(task, req.walletAddress, taskPeriod.activityPeriodKey, (eligibilityErr, eligible) => {
      if (eligibilityErr) return res.status(500).json({ error: eligibilityErr.message });
      if (!eligible) return res.status(409).json({ error: 'This task reward is not available yet.' });
    const claimId = `bpt_${crypto.randomBytes(10).toString('hex')}`;
    db.serialize(() => {
      db.run('BEGIN IMMEDIATE', (beginErr) => {
        if (beginErr) return res.status(500).json({ error: 'Unable to start task reward.' });
        const rollback = (status, error) => db.run('ROLLBACK', () => res.status(status).json({ error }));
        db.run(
          `INSERT INTO battlepass_task_claims (id, wallet_address, task_id, cadence, period_key)
           VALUES (?, ?, ?, ?, ?)`,
          [claimId, req.walletAddress, task.id, task.cadence, periodKey],
          (claimErr) => {
            if (claimErr) {
              if (claimErr.code === 'SQLITE_CONSTRAINT') return rollback(409, 'You have already earned this task reward for the current period.');
              return rollback(500, 'Unable to record this task reward.');
            }
            db.run('INSERT OR IGNORE INTO battlepass_users (wallet_address) VALUES (?)', [req.walletAddress], (userErr) => {
              if (userErr) return rollback(500, 'Unable to load your battle pass balance.');
              db.run(
                `UPDATE battlepass_users SET xp = xp + ?, points = points + ?, updated_at = CURRENT_TIMESTAMP
                 WHERE LOWER(wallet_address) = LOWER(?)`,
                [task.xp_reward, task.points_reward, req.walletAddress],
                (balanceErr) => {
                  if (balanceErr) return rollback(500, 'Unable to add your task reward.');
                  db.run(
                    `INSERT INTO battlepass_events (id, wallet_address, event_type, reference_id, xp, points)
                     VALUES (?, ?, 'TASK', ?, ?, ?)`,
                    [`bpe_${crypto.randomBytes(10).toString('hex')}`, req.walletAddress, `${req.walletAddress}:${task.id}:${periodKey}`, task.xp_reward, task.points_reward],
                    (eventErr) => {
                      if (eventErr) return rollback(500, 'Unable to record your task reward history.');
                      db.run('COMMIT', (commitErr) => {
                        if (commitErr) return rollback(500, 'Unable to complete task reward.');
                        res.json({
                          success: true,
                          xp_awarded: task.xp_reward,
                          points_awarded: task.points_reward,
                          period_key: periodKey
                        });
                      });
                    }
                  );
                }
              );
            });
          }
        );
      });
    });
    });
  });
});

app.post('/api/battlepass/titles/claim', sensitiveLimiter, requireWalletSession, (req, res) => {
  const level = Number(req.body?.level);
  if (!Number.isInteger(level) || level < 1 || level > 12) {
    return res.status(400).json({ error: 'Choose a valid battle pass level title.' });
  }
  db.get('SELECT xp FROM battlepass_users WHERE LOWER(wallet_address) = LOWER(?)', [req.walletAddress], (userErr, user) => {
    if (userErr) return res.status(500).json({ error: 'Unable to load your battle pass balance.' });
    if (!user) return res.status(404).json({ error: 'Battle pass profile not found.' });
    db.get(
      `SELECT l.level, l.xp_required, d.title FROM battlepass_levels l
       JOIN battlepass_level_definitions d ON d.level = l.level WHERE l.level = ?`,
      [level],
      (levelErr, reward) => {
      if (levelErr) return res.status(500).json({ error: 'Unable to load this level title.' });
      if (!reward) return res.status(404).json({ error: 'Battle pass level not found.' });
      if (Number(user.xp) < Number(reward.xp_required)) {
        return res.status(403).json({ error: 'Earn more XP to unlock this level title.' });
      }
      db.serialize(() => {
        db.run('BEGIN IMMEDIATE', (beginErr) => {
          if (beginErr) return res.status(500).json({ error: 'Unable to start level title claim.' });
          const rollback = (status, error) => db.run('ROLLBACK', () => res.status(status).json({ error }));
          db.run(
            `INSERT INTO battlepass_level_titles (wallet_address, level)
             VALUES (?, ?)`,
            [req.walletAddress, level],
            (insertErr) => {
              if (insertErr) {
                if (insertErr.code === 'SQLITE_CONSTRAINT') return rollback(409, 'This level title has already been claimed.');
                return rollback(500, 'Unable to save your level title.');
              }
              db.run(
                `INSERT INTO battlepass_events (id, wallet_address, event_type, reference_id, xp, points)
                 VALUES (?, ?, 'LEVEL_TITLE', ?, 0, 0)`,
                [`bpe_${crypto.randomBytes(10).toString('hex')}`, req.walletAddress, `${req.walletAddress}:level-title:${level}`],
                (eventErr) => {
                  if (eventErr) return rollback(500, 'Unable to record your level title claim.');
                  db.run('COMMIT', (commitErr) => {
                    if (commitErr) return rollback(500, 'Unable to complete level title claim.');
                    res.json({ success: true, level, title: reward.title });
                  });
                }
              );
            }
          );
        });
      });
    });
  });
});

app.get('/api/staff/shift/current', requireWalletSession, requireAnyStaff, requireShiftEligibleStaff, (req, res) => {
  db.get('SELECT minimum_active_percent FROM staff_shift_settings WHERE id = 1', [], (settingsErr, settings) => {
    if (settingsErr) return res.status(500).json({ error: 'Unable to load staff shift settings.' });
    getStaffShiftSnapshot(req.walletAddress, (shiftErr, shift) => {
      if (shiftErr) return res.status(500).json({ error: 'Unable to load the current staff shift.' });
      getStaffShiftPeriodSummaries(req.walletAddress, (periodErr, periods) => {
        if (periodErr) return res.status(500).json({ error: 'Unable to load recent staff activity.' });
        getBusinessDevelopmentSalesSummary(req.walletAddress, (salesErr, sales) => {
          if (salesErr) return res.status(500).json({ error: 'Unable to load confirmed sales performance.' });
          res.json({
            agreement_version: STAFF_CULTURE_AGREEMENT_VERSION,
            minimum_active_percent: Number(settings?.minimum_active_percent ?? 65),
            shift,
            periods,
            sales
          });
        });
      });
    });
  });
});

app.post('/api/staff/shift/start', requireWalletSession, requireAnyStaff, requireShiftEligibleStaff, (req, res) => {
  if (req.body?.accepted !== true || req.body?.agreement_version !== STAFF_CULTURE_AGREEMENT_VERSION) {
    return res.status(400).json({ error: 'Review and accept the current staff agreement to start your shift.' });
  }
  const walletPredicate = req.walletType === 'SOLANA'
    ? 'wallet_address = ?'
    : 'LOWER(wallet_address) = LOWER(?)';
  db.get(
    `SELECT role AS staff_role FROM support_staff WHERE ${walletPredicate} AND active = 1
     UNION ALL
     SELECT 'BUSINESS_DEVELOPMENT' AS staff_role FROM business_development_staff
       WHERE ${walletPredicate} AND active = 1
     UNION ALL
     SELECT 'CUSTOM:' || r.name AS staff_role FROM custom_staff_assignments a
       JOIN custom_staff_roles r ON r.id = a.role_id AND r.active = 1
       WHERE ${walletPredicate.replaceAll('wallet_address', 'a.wallet_address')} AND a.active = 1
     LIMIT 1`,
    [req.walletAddress, req.walletAddress, req.walletAddress],
    (roleErr, role) => {
      if (roleErr) return res.status(500).json({ error: 'Unable to load the staff role for this shift.' });
      if (!role) return res.status(403).json({ error: 'Staff access required.' });
      db.get('SELECT minimum_active_percent FROM staff_shift_settings WHERE id = 1', [], (settingsErr, settings) => {
        if (settingsErr) return res.status(500).json({ error: 'Unable to load staff shift settings.' });
        const now = Date.now();
        db.run(
          `INSERT INTO staff_shifts
             (wallet_address, staff_role, session_token_hash, agreement_version,
              agreement_accepted_at, started_at, last_heartbeat_at, target_active_percent)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            req.walletAddress,
            role.staff_role,
            req.walletSessionTokenHash,
            STAFF_CULTURE_AGREEMENT_VERSION,
            now,
            now,
            now,
            Number(settings?.minimum_active_percent ?? 65)
          ],
          function(insertErr) {
            if (insertErr) {
              if (insertErr.code === 'SQLITE_CONSTRAINT') {
                return res.status(409).json({ error: 'A staff shift is already active for this wallet.' });
              }
              return res.status(500).json({ error: 'Unable to start the staff shift.' });
            }
            const shiftId = this.lastID;
            recordStaffActivityEvent(
              req.walletAddress, role.staff_role, shiftId, 'SHIFT_STARTED_AND_AGREEMENT_ACCEPTED', 201,
              eventErr => {
                if (eventErr) return res.status(500).json({ error: 'Shift started, but its audit event could not be recorded.' });
                getStaffShiftSnapshot(req.walletAddress, (shiftErr, shift) => {
                  if (shiftErr) return res.status(500).json({ error: 'Shift started, but its status could not be loaded.' });
                  res.status(201).json({ success: true, shift });
                });
              }
            );
          }
        );
      });
    }
  );
});

app.post('/api/staff/shift/heartbeat', requireWalletSession, requireAnyStaff, requireShiftEligibleStaff, (req, res) => {
  if (typeof req.body?.active !== 'boolean') {
    return res.status(400).json({ error: 'Provide the current in-app activity state.' });
  }
  getStaffShiftSnapshot(req.walletAddress, (shiftErr, shift) => {
    if (shiftErr) return res.status(500).json({ error: 'Unable to load the active staff shift.' });
    if (!shift) return res.status(409).json({ error: 'No active staff shift.', staff_shift_required: true });
    recordStaffShiftHeartbeat(shift, Date.now(), req.body.active, heartbeatErr => {
      if (heartbeatErr) {
        if (heartbeatErr.message === 'STAFF_SHIFT_HEARTBEAT_CONFLICT') {
          return res.status(409).json({ error: 'A newer activity update was already recorded. Refresh the shift status.' });
        }
        return res.status(500).json({ error: 'Unable to record staff activity.' });
      }
      getStaffShiftSnapshot(req.walletAddress, (updatedErr, updatedShift) => {
        if (updatedErr) return res.status(500).json({ error: 'Activity was recorded, but the shift status could not be loaded.' });
        res.json({ shift: updatedShift });
      });
    });
  });
});

app.post('/api/staff/shift/presence', requireWalletSession, requireAnyStaff, requireShiftEligibleStaff, (req, res) => {
  const presence = req.body?.presence_status;
  if (!['WORKING', 'ON_BREAK'].includes(presence)) {
    return res.status(400).json({ error: 'Choose Working or On break.' });
  }
  const walletPredicate = req.walletType === 'SOLANA'
    ? 'wallet_address = ?'
    : 'LOWER(wallet_address) = LOWER(?)';
  db.get(
    `SELECT * FROM staff_shifts WHERE ${walletPredicate} AND ended_at IS NULL ORDER BY started_at DESC LIMIT 1`,
    [req.walletAddress],
    (shiftErr, shift) => {
      if (shiftErr) return res.status(500).json({ error: 'Unable to load the active staff shift.' });
      if (!shift) return res.status(409).json({ error: 'No active staff shift.', staff_shift_required: true });
      const now = Date.now();
      db.run(
        'UPDATE staff_shifts SET presence_status = ?, presence_updated_at = ? WHERE id = ? AND ended_at IS NULL',
        [presence, now, shift.id],
        function(updateErr) {
          if (updateErr) return res.status(500).json({ error: 'Unable to update staff work status.' });
          if (this.changes !== 1) return res.status(409).json({ error: 'The staff shift has ended.' });
          recordStaffActivityEvent(
            req.walletAddress, shift.staff_role, shift.id, `PRESENCE_STATUS:${presence}`, 200,
            eventErr => {
              if (eventErr) return res.status(500).json({ error: 'Work status updated, but its audit event could not be recorded.' });
              getStaffShiftSnapshot(req.walletAddress, (updatedErr, updatedShift) => {
                if (updatedErr) return res.status(500).json({ error: 'Work status updated, but shift status could not be loaded.' });
                res.json({ success: true, shift: updatedShift });
              });
            }
          );
        }
      );
    }
  );
});

app.post('/api/staff/shift/justify', requireWalletSession, requireAnyStaff, requireShiftEligibleStaff, (req, res) => {
  const hourIndex = Number(req.body?.hour_index);
  const justification = typeof req.body?.justification === 'string' ? req.body.justification.trim() : '';
  if (!Number.isInteger(hourIndex) || hourIndex < 0 || justification.length < 10 || justification.length > 1000) {
    return res.status(400).json({ error: 'Choose a completed hour and provide a 10–1000 character explanation.' });
  }
  const walletPredicate = req.walletType === 'SOLANA'
    ? 'wallet_address = ?'
    : 'LOWER(wallet_address) = LOWER(?)';
  db.get(
    `SELECT * FROM staff_shifts WHERE ${walletPredicate} AND ended_at IS NULL ORDER BY started_at DESC LIMIT 1`,
    [req.walletAddress],
    (shiftErr, shift) => {
      if (shiftErr) return res.status(500).json({ error: 'Unable to load the active staff shift.' });
      if (!shift) return res.status(409).json({ error: 'No active staff shift.', staff_shift_required: true });
      const now = Date.now();
      getStaffShiftHours(shift, now, (hoursErr, result) => {
        if (hoursErr) return res.status(500).json({ error: 'Unable to load hourly activity.' });
        const hour = result.hours.find(item => Number(item.hour_index) === hourIndex);
        const completedHours = Math.floor((now - Number(shift.started_at)) / STAFF_SHIFT_HOUR_MS);
        if (!hour || hourIndex >= completedHours || !hour.below_target) {
          return res.status(400).json({ error: 'An explanation is only required for a completed hour below target.' });
        }
        db.run(
          `UPDATE staff_shift_hourly_activity
           SET justification = ?, justification_submitted_at = ?
           WHERE shift_id = ? AND hour_index = ?
             AND (justification IS NULL OR TRIM(justification) = '')`,
          [justification, now, shift.id, hourIndex],
          function(updateErr) {
            if (updateErr) return res.status(500).json({ error: 'Unable to save the hourly explanation.' });
            if (this.changes !== 1) return res.status(409).json({ error: 'An explanation was already submitted for this hour.' });
            recordStaffActivityEvent(
              req.walletAddress, shift.staff_role, shift.id, `HOURLY_JUSTIFICATION_SUBMITTED:${hourIndex}`, 200,
              eventErr => {
                if (eventErr) return res.status(500).json({ error: 'Explanation saved, but its audit event could not be recorded.' });
                getStaffShiftSnapshot(req.walletAddress, (updatedErr, updatedShift) => {
                  if (updatedErr) return res.status(500).json({ error: 'Explanation saved, but shift status could not be loaded.' });
                  res.json({ success: true, shift: updatedShift });
                });
              }
            );
          }
        );
      });
    }
  );
});

app.post('/api/staff/shift/end', requireWalletSession, requireAnyStaff, requireShiftEligibleStaff, (req, res) => {
  getStaffShiftSnapshot(req.walletAddress, (shiftErr, shift) => {
    if (shiftErr) return res.status(500).json({ error: 'Unable to load the active staff shift.' });
    if (!shift) return res.status(409).json({ error: 'No active staff shift.', staff_shift_required: true });
    recordStaffShiftHeartbeat(shift, Date.now(), req.body?.active === true, heartbeatErr => {
      if (heartbeatErr) return res.status(500).json({ error: 'Unable to finalize shift activity.' });
      getStaffShiftSnapshot(req.walletAddress, (updatedErr, updatedShift) => {
        if (updatedErr) return res.status(500).json({ error: 'Unable to verify shift activity.' });
        if (updatedShift.pending_hour_notes.length) {
          return res.status(409).json({
            error: 'Add a note for each completed hour below the activity target before ending your shift.',
            staff_shift_justification_required: true,
            pending_hour_notes: updatedShift.pending_hour_notes,
            shift: updatedShift
          });
        }
        const endedAt = Date.now();
        db.run(
          'UPDATE staff_shifts SET ended_at = ? WHERE id = ? AND ended_at IS NULL',
          [endedAt, updatedShift.id],
          function(endErr) {
            if (endErr) return res.status(500).json({ error: 'Unable to end the staff shift.' });
            if (this.changes !== 1) return res.status(409).json({ error: 'The staff shift has already ended.' });
            recordStaffActivityEvent(
              req.walletAddress, updatedShift.staff_role, updatedShift.id, 'SHIFT_ENDED', 200,
              eventErr => {
                if (eventErr) return res.status(500).json({ error: 'Shift ended, but its audit event could not be recorded.' });
                res.json({ success: true, ended_at: endedAt, shift: updatedShift });
              }
            );
          }
        );
      });
    });
  });
});

function validateStaffCalendarQuery(req, res) {
  const month = typeof req.query.month === 'string' ? req.query.month : '';
  const startAt = Number(req.query.start_at);
  const endAt = Number(req.query.end_at);
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month) ||
      !Number.isSafeInteger(startAt) || !Number.isSafeInteger(endAt) ||
      endAt <= startAt || endAt - startAt < 27 * 24 * STAFF_SHIFT_HOUR_MS ||
      endAt - startAt > 32 * 24 * STAFF_SHIFT_HOUR_MS) {
    res.status(400).json({ error: 'Choose a calendar month and valid month boundaries.' });
    return null;
  }
  return { month, startAt, endAt };
}

app.get('/api/staff/shift/calendar', requireWalletSession, requireAnyStaff, requireShiftEligibleStaff, (req, res) => {
  const period = validateStaffCalendarQuery(req, res);
  if (!period) return;
  getStaffCalendarData(req.walletAddress, period.month, period.startAt, period.endAt, (err, data) => {
    if (err) return res.status(500).json({ error: 'Unable to load your daily work calendar.' });
    res.json(data);
  });
});

app.post('/api/staff/shift/daily-entry', requireWalletSession, requireAnyStaff, requireShiftEligibleStaff, (req, res) => {
  const day = typeof req.body?.day === 'string' ? req.body.day : '';
  const entryType = req.body?.entry_type;
  const body = typeof req.body?.body === 'string' ? req.body.body.trim() : '';
  const parsedDay = /^\d{4}-\d{2}-\d{2}$/.test(day) ? new Date(`${day}T00:00:00Z`) : null;
  const validDay = parsedDay && !Number.isNaN(parsedDay.getTime()) && parsedDay.toISOString().slice(0, 10) === day;
  if (!validDay || !['NOTE', 'ACTION', 'TASK'].includes(entryType) || body.length < 3 || body.length > 1200) {
    return res.status(400).json({ error: 'Choose a valid day, note or action, and provide 3–1200 characters.' });
  }
  const today = new Date();
  const todayKey = today.toISOString().slice(0, 10);
  const oldest = new Date(Date.UTC(today.getUTCFullYear() - 2, today.getUTCMonth(), today.getUTCDate()))
    .toISOString().slice(0, 10);
  const futureLimit = new Date(Date.UTC(today.getUTCFullYear() + 2, today.getUTCMonth(), today.getUTCDate()))
    .toISOString().slice(0, 10);
  if (day < oldest || (day > todayKey && (entryType !== 'TASK' || day > futureLimit))) {
    return res.status(400).json({ error: 'Past notes and actions are limited to two years; future entries must be tasks within two years.' });
  }
  const now = Date.now();
  db.run(
    `INSERT INTO staff_daily_entries (wallet_address, day, entry_type, body, created_at)
     VALUES (?, ?, ?, ?, ?)`,
    [req.walletAddress, day, entryType, body, now],
    function(insertErr) {
      if (insertErr) return res.status(500).json({ error: 'Unable to save the daily work entry.' });
      recordStaffActivityEvent(
        req.walletAddress,
        req.staffRoleLabel || 'STAFF',
        null,
        `DAILY_ENTRY_${entryType}_ADDED:${day}`,
        201,
        eventErr => {
          if (eventErr) return res.status(500).json({ error: 'Entry saved, but its audit event could not be recorded.' });
          res.status(201).json({
            success: true,
            entry: { id: this.lastID, day, entry_type: entryType, body, created_at: now }
          });
        }
      );
    }
  );
});

app.get('/api/admin/staff-shifts/calendar', requireWalletSession, requireStaffShiftReviewer, (req, res) => {
  const period = validateStaffCalendarQuery(req, res);
  if (!period) return;
  const wallet = typeof req.query.wallet === 'string' ? normalizeWalletAddress(req.query.wallet.trim()) : '';
  if (!wallet) return res.status(400).json({ error: 'Choose a valid employee wallet.' });
  getStaffCalendarData(wallet, period.month, period.startAt, period.endAt, (err, data) => {
    if (err) return res.status(500).json({ error: 'Unable to load the employee daily work calendar.' });
    res.json(data);
  });
});

app.get('/api/admin/staff-shifts', requireWalletSession, requireStaffShiftReviewer, (req, res) => {
  const days = Number(req.query.days) || 14;
  if (!Number.isInteger(days) || days < 1 || days > 90) {
    return res.status(400).json({ error: 'Choose a report period from 1 to 90 days.' });
  }
  const since = Date.now() - days * 24 * STAFF_SHIFT_HOUR_MS;
  const requestedWallet = typeof req.query.wallet === 'string' ? req.query.wallet.trim() : '';
  let walletPredicate = '';
  const params = [since];
  if (requestedWallet) {
    const normalized = normalizeWalletAddress(requestedWallet);
    if (!normalized) return res.status(400).json({ error: 'Choose a valid employee wallet.' });
    walletPredicate = getWalletType(normalized) === 'SOLANA'
      ? 'AND s.wallet_address = ?'
      : 'AND LOWER(s.wallet_address) = LOWER(?)';
    params.push(normalized);
  }
  db.get('SELECT minimum_active_percent FROM staff_shift_settings WHERE id = 1', [], (settingsErr, settings) => {
    if (settingsErr) return res.status(500).json({ error: 'Unable to load staff activity settings.' });
    db.all(
      `SELECT s.*, h.hour_index, h.active_seconds AS hour_active_seconds,
              h.inactive_seconds AS hour_inactive_seconds, h.justification,
              h.justification_submitted_at
       FROM staff_shifts s
       LEFT JOIN staff_shift_hourly_activity h ON h.shift_id = s.id
       WHERE s.started_at >= ? ${walletPredicate}
       ORDER BY s.started_at DESC, h.hour_index`,
      params,
      (shiftsErr, rows) => {
        if (shiftsErr) return res.status(500).json({ error: 'Unable to load staff shift reports.' });
        const shifts = new Map();
        for (const row of rows || []) {
          if (!shifts.has(row.id)) {
            const activeSeconds = Number(row.active_seconds) || 0;
            const inactiveSeconds = Number(row.inactive_seconds) || 0;
            const totalSeconds = activeSeconds + inactiveSeconds;
            shifts.set(row.id, {
              id: row.id,
              wallet_address: row.wallet_address,
              staff_role: row.staff_role,
              presence_status: row.presence_status,
              presence_updated_at: row.presence_updated_at,
              agreement_version: row.agreement_version,
              agreement_accepted_at: row.agreement_accepted_at,
              started_at: row.started_at,
              ended_at: row.ended_at,
              active_seconds: activeSeconds,
              inactive_seconds: inactiveSeconds,
              total_seconds: totalSeconds,
              active_percent: totalSeconds ? Math.round((activeSeconds / totalSeconds) * 1000) / 10 : null,
              target_active_percent: Number(row.target_active_percent),
              hours: []
            });
          }
          if (row.hour_index !== null) {
            const hourActive = Number(row.hour_active_seconds) || 0;
            const hourInactive = Number(row.hour_inactive_seconds) || 0;
            const hourTotal = hourActive + hourInactive;
            shifts.get(row.id).hours.push({
              hour_index: Number(row.hour_index),
              active_seconds: hourActive,
              inactive_seconds: hourInactive,
              active_percent: hourTotal ? Math.round((hourActive / hourTotal) * 1000) / 10 : null,
              below_target: hourTotal > 0 && hourActive / hourTotal * 100 < Number(row.target_active_percent),
              justification: row.justification,
              justification_submitted_at: row.justification_submitted_at
            });
          }
        }
        const eventParams = requestedWallet ? [since, normalizeWalletAddress(requestedWallet)] : [since];
        const eventWalletFilter = requestedWallet
          ? getWalletType(normalizeWalletAddress(requestedWallet)) === 'SOLANA'
            ? 'AND wallet_address = ?'
            : 'AND LOWER(wallet_address) = LOWER(?)'
          : '';
        db.all(
          `SELECT id, wallet_address, staff_role, action, response_status, created_at
           FROM staff_activity_events WHERE created_at >= ? ${eventWalletFilter}
           ORDER BY created_at DESC LIMIT 500`,
          eventParams,
          (eventsErr, events) => {
            if (eventsErr) return res.status(500).json({ error: 'Unable to load the staff activity stream.' });
            res.json({
              minimum_active_percent: Number(settings?.minimum_active_percent ?? 65),
              shifts: [...shifts.values()],
              events: events || []
            });
          }
        );
      }
    );
  });
});

app.post('/api/admin/staff-shifts/settings', requireWalletSession, requireAdminSession, (req, res) => {
  const minimumActivePercent = Number(req.body?.minimum_active_percent);
  if (!Number.isInteger(minimumActivePercent) || minimumActivePercent < 0 || minimumActivePercent > 100) {
    return res.status(400).json({ error: 'Activity target must be a whole-number percentage from 0 to 100.' });
  }
  db.run(
    `UPDATE staff_shift_settings SET minimum_active_percent = ?, updated_by = ?, updated_at = ?
     WHERE id = 1`,
    [minimumActivePercent, req.walletAddress, Date.now()],
    function(updateErr) {
      if (updateErr) return res.status(500).json({ error: 'Unable to update the staff activity target.' });
      if (this.changes !== 1) return res.status(500).json({ error: 'Staff activity settings are unavailable.' });
      res.json({ success: true, minimum_active_percent: minimumActivePercent });
    }
  );
});

app.get('/api/auth/role', requireWalletSession, (req, res) => {
  const wallet = req.walletAddress;
  const adminWalletPredicate = req.walletType === 'SOLANA'
    ? 'wallet_address = ?'
    : 'LOWER(wallet_address) = LOWER(?)';
  db.get(`SELECT role FROM admins WHERE ${adminWalletPredicate}`, [wallet], (err, admin) => {
    if (err) return res.status(500).json({ error: 'Unable to load wallet roles.' });
    const staffWalletPredicate = req.walletType === 'SOLANA'
      ? 'wallet_address = ?'
      : 'LOWER(wallet_address) = LOWER(?)';
    db.get(
      `SELECT role FROM support_staff WHERE ${staffWalletPredicate} AND active = 1`,
      [wallet],
      (staffErr, staff) => {
        if (staffErr) return res.status(500).json({ error: 'Unable to load wallet roles.' });
        const businessDevelopmentWalletPredicate = req.walletType === 'SOLANA'
          ? 'wallet_address = ?'
          : 'LOWER(wallet_address) = LOWER(?)';
        db.get(
          `SELECT is_intern FROM business_development_staff
           WHERE ${businessDevelopmentWalletPredicate} AND active = 1`,
          [wallet],
          (businessDevelopmentErr, businessDevelopment) => {
            if (businessDevelopmentErr) return res.status(500).json({ error: 'Unable to load wallet roles.' });
            getCustomStaffRole(wallet, (customRoleErr, customStaffRole) => {
              if (customRoleErr) return res.status(500).json({ error: 'Unable to load custom staff role.' });
              const isAdmin = !!admin;
              res.json({
                isAdmin,
                isSupportStaff: !isAdmin && (
                  staff?.role === 'SUPPORT' ||
                  customStaffRole?.views.some(view => ['support_tickets', 'support_reviews'].includes(view))
                ),
                isDirectSupportStaff: !isAdmin && staff?.role === 'SUPPORT',
                isBusinessDevelopment: !isAdmin && (
                  !!businessDevelopment ||
                  customStaffRole?.views.includes('business_development')
                ),
                isDirectBusinessDevelopmentStaff: !isAdmin && !!businessDevelopment,
                isBusinessDevelopmentIntern: !isAdmin && Number(businessDevelopment?.is_intern) === 1,
                isCustomStaff: !isAdmin && !!customStaffRole,
                customStaffRole: !isAdmin ? customStaffRole : null
              });
            });
          }
        );
      }
    );
  });
});

function getBusinessDevelopmentPresence(presence) {
  const defaults = presence || {
    status: 'AVAILABLE',
    office_start: '09:00',
    office_end: '17:00',
    timezone: 'UTC'
  };
  try {
    const now = new Date();
    const timeParts = new Intl.DateTimeFormat('en-GB', {
      timeZone: defaults.timezone,
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23'
    }).formatToParts(now);
    const weekday = new Intl.DateTimeFormat('en-US', {
      timeZone: defaults.timezone,
      weekday: 'short'
    }).format(now);
    const localTime = `${timeParts.find(part => part.type === 'hour')?.value}:${timeParts.find(part => part.type === 'minute')?.value}`;
    const withinOfficeHours = !['Sat', 'Sun'].includes(weekday) &&
      localTime >= defaults.office_start && localTime < defaults.office_end;
    return {
      status: defaults.status,
      office_start: defaults.office_start,
      office_end: defaults.office_end,
      timezone: defaults.timezone,
      office_hours_status: withinOfficeHours ? 'IN_OFFICE_HOURS' : 'OUTSIDE_OFFICE_HOURS'
    };
  } catch {
    return {
      status: defaults.status,
      office_start: defaults.office_start,
      office_end: defaults.office_end,
      timezone: defaults.timezone,
      office_hours_status: 'INVALID_TIMEZONE'
    };
  }
}

function getWalletAddressPredicate(column, wallet) {
  return getWalletType(wallet) === 'SOLANA' ? `${column} = ?` : `LOWER(${column}) = LOWER(?)`;
}

function getBusinessDevelopmentAssignment(officerWallet, creatorWallet, callback) {
  db.get(
    `SELECT creator_wallet FROM business_development_creator_assignments
     WHERE ${getWalletAddressPredicate('officer_wallet', officerWallet)}
       AND ${getWalletAddressPredicate('creator_wallet', creatorWallet)}`,
    [officerWallet, creatorWallet],
    callback
  );
}

function getBusinessDevelopmentInviteOfficer(inviteCode, creatorWallet, callback) {
  if (!inviteCode) return callback(null, null);
  if (!/^BD-[A-F0-9]{16}$/.test(inviteCode)) {
    const error = new Error('This Business Development invitation link is no longer valid.');
    return callback(error, null, 400);
  }

  db.get(
    'SELECT officer_wallet FROM business_development_invite_codes WHERE code = ?',
    [inviteCode],
    (inviteErr, invite) => {
      if (inviteErr) return callback(inviteErr, null, 500);
      if (!invite) {
        const error = new Error('This Business Development invitation link is no longer valid.');
        return callback(error, null, 400);
      }

      const officerWallet = invite.officer_wallet;
      const officerPredicate = getWalletAddressPredicate('wallet_address', officerWallet);
      db.get(
        `SELECT 1 FROM business_development_staff
         WHERE ${officerPredicate} AND active = 1
         UNION ALL
         SELECT 1 FROM custom_staff_assignments a
         JOIN custom_staff_roles r ON r.id = a.role_id AND r.active = 1
         JOIN custom_staff_role_views v ON v.role_id = r.id AND v.view_key = 'business_development'
         WHERE ${getWalletAddressPredicate('a.wallet_address', officerWallet)} AND a.active = 1
         LIMIT 1`,
        [officerWallet, officerWallet],
        (activeErr, activeOfficer) => {
          if (activeErr) return callback(activeErr, null, 500);
          if (!activeOfficer) {
            const error = new Error('This Business Development invitation link is no longer valid.');
            return callback(error, null, 400);
          }

          db.get(
            `SELECT officer_wallet FROM business_development_creator_assignments
             WHERE ${getWalletAddressPredicate('creator_wallet', creatorWallet)}`,
            [creatorWallet],
            (assignmentErr, assignment) => {
              if (assignmentErr) return callback(assignmentErr, null, 500);
              const isSameOfficer = assignment && (
                getWalletType(assignment.officer_wallet) === 'SOLANA'
                  ? assignment.officer_wallet === officerWallet
                  : assignment.officer_wallet.toLowerCase() === officerWallet.toLowerCase()
              );
              if (assignment && !isSameOfficer) {
                const error = new Error('This wallet already has a different Business Development contact.');
                return callback(error, null, 409);
              }
              callback(null, officerWallet);
            }
          );
        }
      );
    }
  );
}

function assignBusinessDevelopmentCreatorFromInvite(creatorWallet, officerWallet, callback) {
  db.run(
    `INSERT OR IGNORE INTO business_development_creator_assignments
     (creator_wallet, officer_wallet, assigned_by) VALUES (?, ?, ?)`,
    [creatorWallet, officerWallet, officerWallet],
    insertErr => {
      if (insertErr) return callback(insertErr, 500);
      db.get(
        `SELECT officer_wallet FROM business_development_creator_assignments
         WHERE ${getWalletAddressPredicate('creator_wallet', creatorWallet)}`,
        [creatorWallet],
        (findErr, assignment) => {
          if (findErr) return callback(findErr, 500);
          if (!assignment) return callback(new Error('Creator assignment could not be confirmed.'), 500);
          const isSameOfficer = getWalletType(assignment.officer_wallet) === 'SOLANA'
            ? assignment.officer_wallet === officerWallet
            : assignment.officer_wallet.toLowerCase() === officerWallet.toLowerCase();
          if (!isSameOfficer) {
            return callback(new Error('This wallet already has a different Business Development contact.'), 409);
          }
          callback(null);
        }
      );
    }
  );
}

function ensureBusinessDevelopmentConversation(creatorWallet, officerWallet, callback) {
  const creatorPredicate = getWalletAddressPredicate('creator_wallet', creatorWallet);
  const officerPredicate = getWalletAddressPredicate('officer_wallet', officerWallet);
  db.get(
    `SELECT id FROM business_development_conversations
     WHERE ${creatorPredicate} AND ${officerPredicate}`,
    [creatorWallet, officerWallet],
    (findErr, conversation) => {
      if (findErr) return callback(findErr);
      if (conversation) return callback(null, conversation.id);
      const conversationId = `bd_${crypto.randomBytes(10).toString('hex')}`;
      db.run(
        `INSERT OR IGNORE INTO business_development_conversations
         (id, creator_wallet, officer_wallet) VALUES (?, ?, ?)`,
        [conversationId, creatorWallet, officerWallet],
        insertErr => {
          if (insertErr) return callback(insertErr);
          db.get(
            `SELECT id FROM business_development_conversations
             WHERE ${creatorPredicate} AND ${officerPredicate}`,
            [creatorWallet, officerWallet],
            (reloadErr, row) => callback(reloadErr, row?.id)
          );
        }
      );
    }
  );
}

app.get('/api/bd/workspace', requireWalletSession, requireBusinessDevelopmentStaff, (req, res) => {
  db.run(
    `INSERT OR IGNORE INTO business_development_activity
     (wallet_address, session_token_hash, event_type) VALUES (?, ?, 'SIGN_IN')`,
    [req.walletAddress, req.walletSessionTokenHash],
    signInErr => {
      if (signInErr) return res.status(500).json({ error: 'Unable to record Business Development sign-in.' });
      db.run(
        `INSERT OR IGNORE INTO business_development_presence (wallet_address) VALUES (?)`,
        [req.walletAddress],
        presenceInitErr => {
          if (presenceInitErr) return res.status(500).json({ error: 'Unable to initialize your work status.' });
          db.get(
            `SELECT status, office_start, office_end, timezone, updated_at
             FROM business_development_presence WHERE ${getWalletAddressPredicate('wallet_address', req.walletAddress)}`,
            [req.walletAddress],
            (presenceErr, presence) => {
              if (presenceErr) return res.status(500).json({ error: 'Unable to load your work status.' });
              db.all(
                `SELECT event_type, created_at FROM (
                   SELECT event_type, created_at FROM business_development_activity
                   WHERE ${getWalletAddressPredicate('wallet_address', req.walletAddress)}
                   UNION ALL
                   SELECT action AS event_type, datetime(created_at / 1000, 'unixepoch') AS created_at
                   FROM staff_activity_events WHERE ${getWalletAddressPredicate('wallet_address', req.walletAddress)}
                 )
                 ORDER BY created_at DESC LIMIT 30`,
                [req.walletAddress, req.walletAddress],
                (activityErr, activity) => {
                  if (activityErr) return res.status(500).json({ error: 'Unable to load your activity history.' });
                  const inviteCode = `BD-${crypto.randomBytes(8).toString('hex').toUpperCase()}`;
                  db.run(
                    `INSERT OR IGNORE INTO business_development_invite_codes (officer_wallet, code)
                     VALUES (?, ?)`,
                    [req.walletAddress, inviteCode],
                    inviteErr => {
                      if (inviteErr) return res.status(500).json({ error: 'Unable to prepare your creator invitation link.' });
                      db.get(
                        `SELECT code,
                                COALESCE((SELECT target_usdt
                                          FROM business_development_sales_targets target
                                          WHERE LOWER(target.officer_wallet) = LOWER(business_development_invite_codes.officer_wallet)
                                            AND target.month = STRFTIME('%Y-%m', 'now')), 0) AS sales_target_usdt
                         FROM business_development_invite_codes
                         WHERE ${getWalletAddressPredicate('officer_wallet', req.walletAddress)}`,
                        [req.walletAddress],
                        (codeErr, row) => {
                          if (codeErr) return res.status(500).json({ error: 'Unable to load your creator invitation link.' });
                          if (!row?.code) return res.status(500).json({ error: 'Unable to create your creator invitation link.' });
                          res.json({
                            presence: getBusinessDevelopmentPresence(presence),
                            presence_updated_at: presence?.updated_at || null,
                            activity: activity || [],
                            invite_code: row.code,
                            sales_target_usdt: Number(row.sales_target_usdt) || 0
                          });
                        }
                      );
                    }
                  );
                }
              );
            }
          );
        }
      );
    }
  );
});

app.get('/api/bd/creators', requireWalletSession, requireBusinessDevelopmentStaff, (req, res) => {
  db.all(
    `WITH RECURSIVE network(root_wallet, wallet_address, depth, path) AS (
       SELECT a.creator_wallet, a.creator_wallet, 0, ',' || LOWER(a.creator_wallet) || ','
       FROM business_development_creator_assignments a
       WHERE LOWER(a.officer_wallet) = LOWER(?)
       UNION ALL
       SELECT network.root_wallet, child.wallet_address, network.depth + 1,
              network.path || LOWER(child.wallet_address) || ','
       FROM network
       JOIN users child ON LOWER(child.referred_by) = LOWER(network.wallet_address)
       WHERE network.depth < 32
         AND instr(network.path, ',' || LOWER(child.wallet_address) || ',') = 0
         AND NOT EXISTS (
           SELECT 1 FROM business_development_creator_assignments other
           WHERE LOWER(other.creator_wallet) = LOWER(child.wallet_address)
             AND LOWER(other.officer_wallet) != LOWER(?)
         )
     )
     SELECT a.creator_wallet, u.username, u.discount_code,
            COALESCE(u.level_one_pct_override, rs.level_one_pct, 2) AS referral_pct,
            ca.status AS creator_status, ca.community_size, ca.community_description,
            ca.x_url, ca.youtube_url, ca.tiktok_url, ca.instagram_url, ca.twitch_url,
            ca.discord_url, ca.website_url,
            COALESCE(crm.stage, CASE WHEN ca.status = 'APPROVED' THEN 'ACTIVE' ELSE 'NEW' END) AS crm_stage,
            COALESCE(crm.company_name, '') AS company_name,
            COALESCE(crm.contact_name, '') AS contact_name,
            COALESCE(crm.contact_email, '') AS contact_email,
            COALESCE(crm.contact_phone, '') AS contact_phone,
            assignment.created_at AS assigned_at,
            crm.updated_at AS crm_updated_at,
            COALESCE(tasks.open_task_count, 0) AS open_task_count,
            COALESCE(tasks.overdue_task_count, 0) AS overdue_task_count,
            tasks.next_follow_up,
            (SELECT task.title FROM business_development_tasks task
             WHERE LOWER(task.creator_wallet) = LOWER(a.creator_wallet)
               AND LOWER(task.officer_wallet) = LOWER(a.officer_wallet)
               AND task.completed_at IS NULL
             ORDER BY task.due_date, task.id LIMIT 1) AS next_follow_up_title,
            COUNT(DISTINCT CASE WHEN network.depth > 0 THEN LOWER(network.wallet_address) END) AS network_users,
            COUNT(DISTINCT p.tx_hash) AS confirmed_sales_count,
            COALESCE(SUM(p.amount_usdt), 0) AS network_value_usdt,
            COUNT(DISTINCT CASE WHEN DATE(p.created_at) >= DATE('now', 'start of month') THEN p.tx_hash END) AS monthly_sales_count,
            COALESCE(SUM(CASE WHEN DATE(p.created_at) >= DATE('now', 'start of month') THEN p.amount_usdt ELSE 0 END), 0) AS monthly_sales_value_usdt
     FROM business_development_creator_assignments a
     LEFT JOIN users u ON LOWER(u.wallet_address) = LOWER(a.creator_wallet)
     LEFT JOIN creator_applications ca ON LOWER(ca.wallet_address) = LOWER(a.creator_wallet)
     LEFT JOIN business_development_crm crm ON LOWER(crm.creator_wallet) = LOWER(a.creator_wallet)
     LEFT JOIN (
       SELECT creator_wallet, officer_wallet,
              SUM(CASE WHEN completed_at IS NULL THEN 1 ELSE 0 END) AS open_task_count,
              SUM(CASE WHEN completed_at IS NULL AND due_date < DATE('now') THEN 1 ELSE 0 END) AS overdue_task_count,
              MIN(CASE WHEN completed_at IS NULL THEN due_date END) AS next_follow_up
       FROM business_development_tasks
       GROUP BY LOWER(creator_wallet), LOWER(officer_wallet)
     ) tasks ON LOWER(tasks.creator_wallet) = LOWER(a.creator_wallet)
       AND LOWER(tasks.officer_wallet) = LOWER(a.officer_wallet)
     LEFT JOIN referral_settings rs ON rs.id = 1
     LEFT JOIN network ON LOWER(network.root_wallet) = LOWER(a.creator_wallet)
     LEFT JOIN purchases p ON LOWER(p.wallet_address) = LOWER(network.wallet_address)
       AND network.depth > 0 AND p.chain_id > 0 AND p.amount_usdt > 0
       AND UPPER(COALESCE(p.payment_asset, 'USDT')) IN ('USDT', 'USDC')
       AND SUBSTR(LOWER(p.tx_hash), 1, 5) NOT IN ('free_', 'pass_')
       AND EXISTS (
         SELECT 1 FROM referrals r
         WHERE r.purchase_tx_hash = p.tx_hash
           AND LOWER(r.referrer_wallet) = LOWER(network.root_wallet)
       )
     WHERE LOWER(a.officer_wallet) = LOWER(?)
     GROUP BY a.creator_wallet, u.username, u.discount_code, u.level_one_pct_override,
              u.referral_pct, rs.level_one_pct, ca.status, ca.community_size,
              ca.community_description, ca.x_url, ca.youtube_url, ca.tiktok_url,
              ca.instagram_url, ca.twitch_url, ca.discord_url, ca.website_url,
              crm.stage, crm.company_name, crm.contact_name, crm.contact_email, crm.contact_phone,
              tasks.open_task_count, tasks.overdue_task_count, tasks.next_follow_up
     ORDER BY ca.status = 'APPROVED' DESC, u.username COLLATE NOCASE, a.created_at DESC`,
    [req.walletAddress, req.walletAddress, req.walletAddress],
    (err, creators) => {
      if (err) return res.status(500).json({ error: 'Unable to load your assigned creators.' });
      res.json({ creators: creators || [] });
    }
  );
});

app.get('/api/bd/creator', requireWalletSession, requireBusinessDevelopmentStaff, (req, res) => {
  const creatorWallet = typeof req.query.wallet === 'string' ? normalizeWalletAddress(req.query.wallet) : '';
  if (!creatorWallet) return res.status(400).json({ error: 'A valid creator wallet is required.' });
  getBusinessDevelopmentAssignment(req.walletAddress, creatorWallet, (assignmentErr, assignment) => {
    if (assignmentErr) return res.status(500).json({ error: 'Unable to verify creator assignment.' });
    if (!assignment) return res.status(404).json({ error: 'Creator is not assigned to this Business Development officer.' });
    db.run(
      `INSERT INTO business_development_activity (wallet_address, session_token_hash, event_type)
       VALUES (?, ?, 'CREATOR_VIEWED')`,
      [req.walletAddress, req.walletSessionTokenHash],
      activityErr => {
        if (activityErr) return res.status(500).json({ error: 'Unable to record creator workspace activity.' });
        db.all(
          `WITH RECURSIVE network(wallet_address, depth, path) AS (
             SELECT ?, 0, ',' || LOWER(?) || ','
             UNION ALL
             SELECT child.wallet_address, network.depth + 1,
                    network.path || LOWER(child.wallet_address) || ','
             FROM network
             JOIN users child ON LOWER(child.referred_by) = LOWER(network.wallet_address)
             WHERE network.depth < 32
               AND instr(network.path, ',' || LOWER(child.wallet_address) || ',') = 0
               AND NOT EXISTS (
                 SELECT 1 FROM business_development_creator_assignments other
                 WHERE LOWER(other.creator_wallet) = LOWER(child.wallet_address)
                   AND LOWER(other.officer_wallet) != LOWER(?)
               )
           ),
           sales AS (
             SELECT LOWER(r.referrer_wallet) AS wallet_key,
                    COUNT(DISTINCT p.tx_hash) AS confirmed_sales_count,
                    COALESCE(SUM(p.amount_usdt), 0) AS sales_value_usdt
             FROM referrals r
             JOIN purchases p ON p.tx_hash = r.purchase_tx_hash
             WHERE p.chain_id > 0 AND p.amount_usdt > 0
               AND UPPER(COALESCE(p.payment_asset, 'USDT')) IN ('USDT', 'USDC')
               AND SUBSTR(LOWER(p.tx_hash), 1, 5) NOT IN ('free_', 'pass_')
             GROUP BY LOWER(r.referrer_wallet)
           ),
           active_accounts AS (
             SELECT LOWER(wallet_address) AS wallet_key, COUNT(*) AS active_accounts
             FROM accounts WHERE status = 'ACTIVE' GROUP BY LOWER(wallet_address)
           )
           SELECT network.wallet_address, network.depth, u.username, u.discount_code,
                  u.referred_by, u.created_at,
                  COALESCE(sales.confirmed_sales_count, 0) AS confirmed_sales_count,
                  COALESCE(sales.sales_value_usdt, 0) AS sales_value_usdt,
                  COALESCE(active_accounts.active_accounts, 0) AS active_accounts
           FROM network
           JOIN users u ON LOWER(u.wallet_address) = LOWER(network.wallet_address)
           LEFT JOIN sales ON sales.wallet_key = LOWER(network.wallet_address)
           LEFT JOIN active_accounts ON active_accounts.wallet_key = LOWER(network.wallet_address)
           ORDER BY network.depth, u.username COLLATE NOCASE, network.wallet_address`,
          [creatorWallet, creatorWallet, req.walletAddress],
          (networkErr, network) => {
            if (networkErr) return res.status(500).json({ error: 'Unable to load the creator referral network.' });
            db.all(
              `SELECT id, author_role, author_wallet, body, created_at FROM business_development_notes
               WHERE LOWER(creator_wallet) = LOWER(?) AND LOWER(officer_wallet) = LOWER(?)
               ORDER BY created_at DESC, id DESC LIMIT 100`,
              [creatorWallet, req.walletAddress],
              (notesErr, notes) => {
                if (notesErr) return res.status(500).json({ error: 'Unable to load private creator notes.' });
                db.get(
                  `SELECT u.username, u.discount_code,
                          COALESCE(u.level_one_pct_override, rs.level_one_pct, 2) AS referral_pct,
                          ca.status AS creator_status, ca.community_size, ca.community_description,
                          ca.x_url, ca.youtube_url, ca.tiktok_url, ca.instagram_url, ca.twitch_url,
                         ca.discord_url, ca.website_url,
                         COALESCE(crm.stage, CASE WHEN ca.status = 'APPROVED' THEN 'ACTIVE' ELSE 'NEW' END) AS crm_stage,
                         COALESCE(crm.company_name, '') AS company_name,
                         COALESCE(crm.contact_name, '') AS contact_name,
                         COALESCE(crm.contact_email, '') AS contact_email,
                         COALESCE(crm.contact_phone, '') AS contact_phone,
                         (SELECT COALESCE(SUM(p.amount_usdt), 0)
                          FROM (
                            SELECT DISTINCT r.purchase_tx_hash
                            FROM referrals r
                            WHERE LOWER(r.referrer_wallet) = LOWER(u.wallet_address)
                          ) credited
                          JOIN purchases p ON p.tx_hash = credited.purchase_tx_hash
                          WHERE p.chain_id > 0 AND p.amount_usdt > 0
                            AND UPPER(COALESCE(p.payment_asset, 'USDT')) IN ('USDT', 'USDC')
                            AND SUBSTR(LOWER(p.tx_hash), 1, 5) NOT IN ('free_', 'pass_')
                         ) AS sales_all_time_usdt,
                         (SELECT COALESCE(SUM(p.amount_usdt), 0)
                          FROM (
                            SELECT DISTINCT r.purchase_tx_hash
                            FROM referrals r
                            WHERE LOWER(r.referrer_wallet) = LOWER(u.wallet_address)
                          ) credited
                          JOIN purchases p ON p.tx_hash = credited.purchase_tx_hash
                          WHERE p.chain_id > 0 AND p.amount_usdt > 0
                            AND UPPER(COALESCE(p.payment_asset, 'USDT')) IN ('USDT', 'USDC')
                            AND SUBSTR(LOWER(p.tx_hash), 1, 5) NOT IN ('free_', 'pass_')
                            AND DATE(p.created_at) >= DATE('now', 'start of month')
                         ) AS sales_month_usdt
                   FROM users u LEFT JOIN referral_settings rs ON rs.id = 1
                   LEFT JOIN creator_applications ca ON LOWER(ca.wallet_address) = LOWER(u.wallet_address)
                  LEFT JOIN business_development_crm crm ON LOWER(crm.creator_wallet) = LOWER(u.wallet_address)
                   WHERE LOWER(u.wallet_address) = LOWER(?)`,
                  [creatorWallet],
                  (creatorErr, creator) => {
                    if (creatorErr) return res.status(500).json({ error: 'Unable to load creator details.' });
                   db.all(
                     `SELECT id, title, description, due_date, completed_at, created_at
                      FROM business_development_tasks
                      WHERE LOWER(creator_wallet) = LOWER(?) AND LOWER(officer_wallet) = LOWER(?)
                      ORDER BY completed_at IS NULL DESC, due_date ASC, id DESC LIMIT 100`,
                     [creatorWallet, req.walletAddress],
                     (tasksErr, tasks) => {
                       if (tasksErr) return res.status(500).json({ error: 'Unable to load creator follow-ups.' });
                       res.json({ creator: creator || {}, network: network || [], notes: notes || [], tasks: tasks || [] });
                     }
                   );
                  }
                );
              }
            );
          }
        );
      }
    );
  });
});

app.post('/api/bd/crm', sensitiveLimiter, requireWalletSession, requireBusinessDevelopmentStaff, (req, res) => {
  const creatorWallet = typeof req.body?.creator_wallet === 'string'
    ? normalizeWalletAddress(req.body.creator_wallet)
    : '';
  const crm = normalizeCrmRecord(req.body);
  if (!creatorWallet || !crm) {
    return res.status(400).json({ error: 'Choose a valid CRM stage and enter contact details within the allowed limits.' });
  }
  getBusinessDevelopmentAssignment(req.walletAddress, creatorWallet, (assignmentErr, assignment) => {
    if (assignmentErr) return res.status(500).json({ error: 'Unable to verify creator assignment.' });
    if (!assignment) return res.status(404).json({ error: 'Creator is not assigned to this Business Development officer.' });
    db.run(
      `INSERT INTO business_development_crm
       (creator_wallet, officer_wallet, stage, company_name, contact_name, contact_email, contact_phone, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
       ON CONFLICT(creator_wallet) DO UPDATE SET
         officer_wallet = excluded.officer_wallet, stage = excluded.stage,
         company_name = excluded.company_name, contact_name = excluded.contact_name,
         contact_email = excluded.contact_email, contact_phone = excluded.contact_phone,
         updated_at = CURRENT_TIMESTAMP`,
      [creatorWallet, req.walletAddress, crm.stage, crm.company_name, crm.contact_name, crm.contact_email, crm.contact_phone],
      err => {
        if (err) return res.status(500).json({ error: 'Unable to save CRM details.' });
        res.json({ success: true });
      }
    );
  });
});

app.post('/api/bd/tasks', sensitiveLimiter, requireWalletSession, requireBusinessDevelopmentStaff, (req, res) => {
  const creatorWallet = typeof req.body?.creator_wallet === 'string'
    ? normalizeWalletAddress(req.body.creator_wallet)
    : '';
  const task = normalizeCrmTask(req.body);
  if (!creatorWallet || !task) {
    return res.status(400).json({ error: 'Enter a follow-up title, valid due date, and description within the allowed limits.' });
  }
  getBusinessDevelopmentAssignment(req.walletAddress, creatorWallet, (assignmentErr, assignment) => {
    if (assignmentErr) return res.status(500).json({ error: 'Unable to verify creator assignment.' });
    if (!assignment) return res.status(404).json({ error: 'Creator is not assigned to this Business Development officer.' });
    db.run(
      `INSERT INTO business_development_tasks
       (creator_wallet, officer_wallet, title, description, due_date) VALUES (?, ?, ?, ?, ?)`,
      [creatorWallet, req.walletAddress, task.title, task.description, task.due_date],
      function(taskErr) {
        if (taskErr) return res.status(500).json({ error: 'Unable to save creator follow-up.' });
        res.status(201).json({ success: true, id: this.lastID });
      }
    );
  });
});

app.post('/api/bd/tasks/action', sensitiveLimiter, requireWalletSession, requireBusinessDevelopmentStaff, (req, res) => {
  const taskId = Number(req.body?.task_id);
  const action = req.body?.action;
  if (!Number.isSafeInteger(taskId) || taskId < 1 || !['COMPLETE', 'REOPEN'].includes(action)) {
    return res.status(400).json({ error: 'Choose a valid follow-up task action.' });
  }
  const completedAt = action === 'COMPLETE' ? new Date().toISOString() : null;
  db.run(
    `UPDATE business_development_tasks SET completed_at = ?
     WHERE id = ? AND LOWER(officer_wallet) = LOWER(?)
       AND EXISTS (
         SELECT 1 FROM business_development_creator_assignments assignment
         WHERE LOWER(assignment.creator_wallet) = LOWER(business_development_tasks.creator_wallet)
           AND LOWER(assignment.officer_wallet) = LOWER(?)
       )`,
    [completedAt, taskId, req.walletAddress, req.walletAddress],
    function(taskErr) {
      if (taskErr) return res.status(500).json({ error: 'Unable to update creator follow-up.' });
      if (!this.changes) return res.status(404).json({ error: 'Follow-up task was not found.' });
      res.json({ success: true });
    }
  );
});

app.post('/api/bd/notes', sensitiveLimiter, requireWalletSession, requireBusinessDevelopmentStaff, (req, res) => {
  const creatorWallet = typeof req.body?.creator_wallet === 'string'
    ? normalizeWalletAddress(req.body.creator_wallet)
    : '';
  const body = typeof req.body?.body === 'string' ? req.body.body.trim() : '';
  if (!creatorWallet || body.length < 1 || body.length > 2000) {
    return res.status(400).json({ error: 'Choose an assigned creator and enter a note of up to 2,000 characters.' });
  }
  getBusinessDevelopmentAssignment(req.walletAddress, creatorWallet, (assignmentErr, assignment) => {
    if (assignmentErr) return res.status(500).json({ error: 'Unable to verify creator assignment.' });
    if (!assignment) return res.status(404).json({ error: 'Creator is not assigned to this Business Development officer.' });
    db.run(
      `INSERT INTO business_development_notes (creator_wallet, officer_wallet, author_wallet, author_role, body)
       VALUES (?, ?, ?, 'BD', ?)`,
      [creatorWallet, req.walletAddress, req.walletAddress, body],
      function(noteErr) {
        if (noteErr) return res.status(500).json({ error: 'Unable to save private creator note.' });
        res.status(201).json({ success: true, id: this.lastID });
      }
    );
  });
});

app.post('/api/bd/presence', sensitiveLimiter, requireWalletSession, requireBusinessDevelopmentStaff, (req, res) => {
  const action = req.body?.action;
  const officeStart = typeof req.body?.office_start === 'string' ? req.body.office_start : '';
  const officeEnd = typeof req.body?.office_end === 'string' ? req.body.office_end : '';
  const timezone = typeof req.body?.timezone === 'string' ? req.body.timezone.trim() : '';
  const validTime = value => /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
  if (!['BREAK_START', 'BREAK_END', 'SET_OFFICE_HOURS'].includes(action) ||
      (action === 'SET_OFFICE_HOURS' && (!validTime(officeStart) || !validTime(officeEnd) || officeStart >= officeEnd || timezone.length > 100))) {
    return res.status(400).json({ error: 'Choose a valid work-status action and office-hours schedule.' });
  }
  if (action === 'SET_OFFICE_HOURS') {
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: timezone });
    } catch {
      return res.status(400).json({ error: 'Enter a valid IANA timezone.' });
    }
  }
  const eventType = action === 'SET_OFFICE_HOURS' ? 'OFFICE_HOURS_UPDATED' : action;
  const save = () => db.run(
    `INSERT INTO business_development_activity (wallet_address, session_token_hash, event_type)
     VALUES (?, ?, ?)`,
    [req.walletAddress, req.walletSessionTokenHash, eventType],
    eventErr => {
      if (eventErr) return res.status(500).json({ error: 'Unable to record your work-status change.' });
      db.get(
        `SELECT status, office_start, office_end, timezone, updated_at
         FROM business_development_presence WHERE LOWER(wallet_address) = LOWER(?)`,
        [req.walletAddress],
        (loadErr, presence) => {
          if (loadErr) return res.status(500).json({ error: 'Unable to load your updated work status.' });
          res.json({ success: true, presence: getBusinessDevelopmentPresence(presence), updated_at: presence?.updated_at });
        }
      );
    }
  );
  if (action === 'SET_OFFICE_HOURS') {
    return db.run(
      `INSERT INTO business_development_presence (wallet_address, office_start, office_end, timezone)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(wallet_address) DO UPDATE SET office_start = excluded.office_start,
         office_end = excluded.office_end, timezone = excluded.timezone, updated_at = CURRENT_TIMESTAMP`,
      [req.walletAddress, officeStart, officeEnd, timezone],
      saveErr => saveErr
        ? res.status(500).json({ error: 'Unable to save your office-hours schedule.' })
        : save()
    );
  }
  db.run(
    `INSERT INTO business_development_presence (wallet_address, status)
     VALUES (?, ?)
     ON CONFLICT(wallet_address) DO UPDATE SET status = excluded.status, updated_at = CURRENT_TIMESTAMP`,
    [req.walletAddress, action === 'BREAK_START' ? 'ON_BREAK' : 'AVAILABLE'],
    saveErr => saveErr
      ? res.status(500).json({ error: 'Unable to update your work status.' })
      : save()
  );
});

app.post('/api/bd/activity', sensitiveLimiter, requireWalletSession, requireBusinessDevelopmentStaff, (req, res) => {
  if (req.body?.event_type !== 'HEARTBEAT') {
    return res.status(400).json({ error: 'Only workspace activity heartbeats may be recorded here.' });
  }
  db.run(
    `INSERT INTO business_development_activity (wallet_address, session_token_hash, event_type)
     VALUES (?, ?, 'HEARTBEAT')`,
    [req.walletAddress, req.walletSessionTokenHash],
    err => {
      if (err) return res.status(500).json({ error: 'Unable to record workspace activity.' });
      res.json({ success: true });
    }
  );
});

app.get('/api/bd/messages', requireWalletSession, requireBusinessDevelopmentStaff, (req, res) => {
  const creatorWallet = typeof req.query.creator_wallet === 'string' ? normalizeWalletAddress(req.query.creator_wallet) : '';
  if (!creatorWallet) return res.status(400).json({ error: 'A valid creator wallet is required.' });
  getBusinessDevelopmentAssignment(req.walletAddress, creatorWallet, (assignmentErr, assignment) => {
    if (assignmentErr) return res.status(500).json({ error: 'Unable to verify creator assignment.' });
    if (!assignment) return res.status(404).json({ error: 'Creator is not assigned to this Business Development officer.' });
    ensureBusinessDevelopmentConversation(creatorWallet, req.walletAddress, (conversationErr, conversationId) => {
      if (conversationErr) return res.status(500).json({ error: 'Unable to open the private creator conversation.' });
      db.all(
        `SELECT id, author_wallet, author_role, body, created_at
         FROM business_development_messages WHERE conversation_id = ?
         ORDER BY created_at, id LIMIT 200`,
        [conversationId],
        (messagesErr, messages) => {
          if (messagesErr) return res.status(500).json({ error: 'Unable to load private creator messages.' });
          res.json({ conversation_id: conversationId, messages: messages || [] });
        }
      );
    });
  });
});

app.post('/api/bd/messages', sensitiveLimiter, requireWalletSession, requireBusinessDevelopmentStaff, (req, res) => {
  const creatorWallet = typeof req.body?.creator_wallet === 'string'
    ? normalizeWalletAddress(req.body.creator_wallet)
    : '';
  const body = typeof req.body?.body === 'string' ? req.body.body.trim() : '';
  if (!creatorWallet || body.length < 1 || body.length > 5000) {
    return res.status(400).json({ error: 'Choose an assigned creator and enter a message of up to 5,000 characters.' });
  }
  getBusinessDevelopmentAssignment(req.walletAddress, creatorWallet, (assignmentErr, assignment) => {
    if (assignmentErr) return res.status(500).json({ error: 'Unable to verify creator assignment.' });
    if (!assignment) return res.status(404).json({ error: 'Creator is not assigned to this Business Development officer.' });
    ensureBusinessDevelopmentConversation(creatorWallet, req.walletAddress, (conversationErr, conversationId) => {
      if (conversationErr) return res.status(500).json({ error: 'Unable to open the private creator conversation.' });
      db.run(
        `INSERT INTO business_development_messages (conversation_id, author_wallet, author_role, body)
         VALUES (?, ?, 'BD', ?)`,
        [conversationId, req.walletAddress, body],
        function(messageErr) {
          if (messageErr) return res.status(500).json({ error: 'Unable to send private creator message.' });
          db.run(
            `UPDATE business_development_conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
            [conversationId],
            updateErr => {
              if (updateErr) return res.status(500).json({ error: 'Message was saved, but the conversation timestamp could not be updated.' });
              res.status(201).json({ success: true, conversation_id: conversationId, id: this.lastID });
            }
          );
        }
      );
    });
  });
});

app.get('/api/creator/bd/messages', requireWalletSession, (req, res) => {
  db.get(
    `SELECT id FROM business_development_conversations
     WHERE LOWER(creator_wallet) = LOWER(?)`,
    [req.walletAddress],
    (conversationErr, conversation) => {
      if (conversationErr) return res.status(500).json({ error: 'Unable to load your Business Development conversation.' });
      if (!conversation) return res.json({ conversation_id: null, messages: [] });
      db.all(
        `SELECT id, author_role, body, created_at
         FROM business_development_messages WHERE conversation_id = ?
         ORDER BY created_at, id LIMIT 200`,
        [conversation.id],
        (messagesErr, messages) => {
          if (messagesErr) return res.status(500).json({ error: 'Unable to load your Business Development messages.' });
          res.json({ conversation_id: conversation.id, messages: messages || [] });
        }
      );
    }
  );
});

app.post('/api/creator/bd/messages', sensitiveLimiter, requireWalletSession, (req, res) => {
  const body = typeof req.body?.body === 'string' ? req.body.body.trim() : '';
  if (body.length < 1 || body.length > 5000) {
    return res.status(400).json({ error: 'Messages must be between 1 and 5,000 characters.' });
  }
  db.get(
    `SELECT officer_wallet FROM business_development_creator_assignments
     WHERE LOWER(creator_wallet) = LOWER(?)`,
    [req.walletAddress],
    (assignmentErr, assignment) => {
      if (assignmentErr) return res.status(500).json({ error: 'Unable to load your Business Development contact.' });
      if (!assignment) return res.status(404).json({ error: 'No Business Development contact is assigned to this creator.' });
      ensureBusinessDevelopmentConversation(req.walletAddress, assignment.officer_wallet, (conversationErr, conversationId) => {
        if (conversationErr) return res.status(500).json({ error: 'Unable to open your private Business Development conversation.' });
        db.run(
          `INSERT INTO business_development_messages (conversation_id, author_wallet, author_role, body)
           VALUES (?, ?, 'CREATOR', ?)`,
          [conversationId, req.walletAddress, body],
          function(messageErr) {
            if (messageErr) return res.status(500).json({ error: 'Unable to send your Business Development message.' });
            db.run(
              `UPDATE business_development_conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
              [conversationId],
              updateErr => {
                if (updateErr) return res.status(500).json({ error: 'Message was saved, but the conversation timestamp could not be updated.' });
                res.status(201).json({ success: true, conversation_id: conversationId, id: this.lastID });
              }
            );
          }
        );
      });
    }
  );
});

app.get('/api/admin/business-development/messages', requireWalletSession, requireAdminSession, (req, res) => {
  const conversationId = typeof req.query.conversation_id === 'string' ? req.query.conversation_id : '';
  if (!conversationId) {
    return db.all(
      `SELECT c.id, c.creator_wallet, creator.username AS creator_username,
              c.officer_wallet, c.updated_at,
              (SELECT body FROM business_development_messages m
               WHERE m.conversation_id = c.id ORDER BY m.id DESC LIMIT 1) AS last_message
       FROM business_development_conversations c
       LEFT JOIN users creator ON LOWER(creator.wallet_address) = LOWER(c.creator_wallet)
       ORDER BY c.updated_at DESC LIMIT 200`,
      [],
      (err, conversations) => {
        if (err) return res.status(500).json({ error: 'Unable to load Business Development conversations.' });
        return res.json({ conversations: conversations || [] });
      }
    );
  }
  db.get(
    `SELECT id, creator_wallet, officer_wallet
     FROM business_development_conversations WHERE id = ?`,
    [conversationId],
    (conversationErr, conversation) => {
      if (conversationErr) return res.status(500).json({ error: 'Unable to load Business Development conversation.' });
      if (!conversation) return res.status(404).json({ error: 'Business Development conversation not found.' });
      db.all(
        `SELECT id, author_wallet, author_role, body, created_at
         FROM business_development_messages WHERE conversation_id = ?
         ORDER BY created_at, id LIMIT 200`,
        [conversation.id],
        (messagesErr, messages) => {
          if (messagesErr) return res.status(500).json({ error: 'Unable to load Business Development messages.' });
          res.json({ conversation, messages: messages || [] });
        }
      );
    }
  );
});

app.post('/api/admin/business-development/messages', sensitiveLimiter, requireWalletSession, requireAdminSession, (req, res) => {
  const conversationId = typeof req.body?.conversation_id === 'string' ? req.body.conversation_id : '';
  const body = typeof req.body?.body === 'string' ? req.body.body.trim() : '';
  if (!conversationId || body.length < 1 || body.length > 5000) {
    return res.status(400).json({ error: 'Choose a conversation and enter a message of up to 5,000 characters.' });
  }
  db.run(
    `INSERT INTO business_development_messages (conversation_id, author_wallet, author_role, body)
     SELECT id, ?, 'ADMIN', ? FROM business_development_conversations WHERE id = ?`,
    [req.walletAddress, body, conversationId],
    function(messageErr) {
      if (messageErr) return res.status(500).json({ error: 'Unable to send administrator message.' });
      if (this.changes !== 1) return res.status(404).json({ error: 'Business Development conversation not found.' });
      db.run(
        `UPDATE business_development_conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
        [conversationId],
        updateErr => updateErr
          ? res.status(500).json({ error: 'Message was saved, but the conversation timestamp could not be updated.' })
          : res.status(201).json({ success: true })
      );
    }
  );
});

app.get('/api/admin/business-development/notes', requireWalletSession, requireAdminSession, (req, res) => {
  const creatorWallet = typeof req.query.creator_wallet === 'string'
    ? normalizeWalletAddress(req.query.creator_wallet)
    : '';
  const walletFilter = creatorWallet ? 'WHERE LOWER(n.creator_wallet) = LOWER(?)' : '';
  db.all(
    `SELECT n.id, n.creator_wallet, creator.username AS creator_username,
            n.officer_wallet, n.author_wallet, n.author_role, n.body, n.created_at
     FROM business_development_notes n
     LEFT JOIN users creator ON LOWER(creator.wallet_address) = LOWER(n.creator_wallet)
     ${walletFilter}
     ORDER BY n.created_at DESC, n.id DESC LIMIT 200`,
    creatorWallet ? [creatorWallet] : [],
    (err, notes) => {
      if (err) return res.status(500).json({ error: 'Unable to load private Business Development notes.' });
      res.json({ notes: notes || [] });
    }
  );
});

app.post('/api/admin/business-development/notes', sensitiveLimiter, requireWalletSession, requireAdminSession, (req, res) => {
  const creatorWallet = typeof req.body?.creator_wallet === 'string'
    ? normalizeWalletAddress(req.body.creator_wallet)
    : '';
  const body = typeof req.body?.body === 'string' ? req.body.body.trim() : '';
  if (!creatorWallet || body.length < 1 || body.length > 2000) {
    return res.status(400).json({ error: 'Choose a creator and enter a note of up to 2,000 characters.' });
  }
  db.get(
    `SELECT officer_wallet FROM business_development_creator_assignments
     WHERE LOWER(creator_wallet) = LOWER(?)`,
    [creatorWallet],
    (assignmentErr, assignment) => {
      if (assignmentErr) return res.status(500).json({ error: 'Unable to verify creator assignment.' });
      if (!assignment) return res.status(404).json({ error: 'Creator is not assigned to a Business Development officer.' });
      db.run(
        `INSERT INTO business_development_notes
         (creator_wallet, officer_wallet, author_wallet, author_role, body)
         VALUES (?, ?, ?, 'ADMIN', ?)`,
        [creatorWallet, assignment.officer_wallet, req.walletAddress, body],
        function(noteErr) {
          if (noteErr) return res.status(500).json({ error: 'Unable to save administrator note.' });
          res.status(201).json({ success: true, id: this.lastID });
        }
      );
    }
  );
});

function createBusinessDevelopmentPromoRequest(req, res, requesterRole) {
  const planId = Number(req.body?.plan_id);
  const quantity = Number(req.body?.quantity);
  const reason = typeof req.body?.reason === 'string' ? req.body.reason.trim() : '';
  const creatorWallet = requesterRole === 'BD'
    ? (typeof req.body?.creator_wallet === 'string' ? normalizeWalletAddress(req.body.creator_wallet) : '')
    : req.walletAddress;
  if (!Number.isInteger(planId) || planId <= 0 ||
      !Number.isInteger(quantity) || quantity < 1 || quantity > 10 ||
      reason.length < 10 || reason.length > 1000 ||
      (requesterRole === 'BD' && !creatorWallet)) {
    return res.status(400).json({ error: 'Choose a plan, request 1–10 accounts, and explain the intended promotion in 10–1,000 characters.' });
  }
  const insertRequest = () => db.run(
    `INSERT INTO business_development_promo_requests
     (requester_wallet, requester_role, creator_wallet, plan_id, quantity, reason)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [req.walletAddress, requesterRole, creatorWallet, planId, quantity, reason],
    function(insertErr) {
      if (insertErr) return res.status(500).json({ error: 'Unable to submit the free promo account request.' });
      res.status(201).json({ success: true, request_id: this.lastID, status: 'PENDING' });
    }
  );
  db.get('SELECT id FROM plans WHERE id = ? AND active = 1', [planId], (planErr, plan) => {
    if (planErr) return res.status(500).json({ error: 'Unable to verify the selected plan.' });
    if (!plan) return res.status(404).json({ error: 'The selected plan is not available.' });
    if (requesterRole === 'CREATOR') {
      return db.get(
        `SELECT 1 FROM creator_applications
         WHERE LOWER(wallet_address) = LOWER(?) AND status = 'APPROVED'`,
        [req.walletAddress],
        (creatorErr, creator) => {
          if (creatorErr) return res.status(500).json({ error: 'Unable to verify creator access.' });
          if (!creator) return res.status(403).json({ error: 'Only approved creators may request free promo accounts.' });
          insertRequest();
        }
      );
    }
    getBusinessDevelopmentAssignment(req.walletAddress, creatorWallet, (assignmentErr, assignment) => {
      if (assignmentErr) return res.status(500).json({ error: 'Unable to verify creator assignment.' });
      if (!assignment) return res.status(404).json({ error: 'The selected creator is not assigned to this officer.' });
      insertRequest();
    });
  });
}

app.post('/api/bd/promo-requests', sensitiveLimiter, requireWalletSession, requireBusinessDevelopmentStaff, (req, res) => {
  createBusinessDevelopmentPromoRequest(req, res, 'BD');
});

app.get('/api/bd/promo-requests', requireWalletSession, requireBusinessDevelopmentStaff, (req, res) => {
  db.all(
    `SELECT r.id, r.creator_wallet, u.username AS creator_username,
            p.name AS plan_name, r.quantity, r.reason, r.status, r.created_at,
            r.reviewed_at, r.issued_codes_json
     FROM business_development_promo_requests r
     JOIN plans p ON p.id = r.plan_id
     LEFT JOIN users u ON LOWER(u.wallet_address) = LOWER(r.creator_wallet)
     WHERE LOWER(r.requester_wallet) = LOWER(?)
     ORDER BY r.created_at DESC LIMIT 100`,
    [req.walletAddress],
    (err, requests) => {
      if (err) return res.status(500).json({ error: 'Unable to load your promo account requests.' });
      res.json({ requests: requests || [] });
    }
  );
});

app.post('/api/creator/bd/promo-requests', sensitiveLimiter, requireWalletSession, (req, res) => {
  createBusinessDevelopmentPromoRequest(req, res, 'CREATOR');
});

app.get('/api/creator/bd/promo-requests', requireWalletSession, (req, res) => {
  db.all(
    `SELECT r.id, p.name AS plan_name, r.quantity, r.reason, r.status, r.created_at,
            r.reviewed_at, r.issued_codes_json
     FROM business_development_promo_requests r
     JOIN plans p ON p.id = r.plan_id
     WHERE LOWER(r.requester_wallet) = LOWER(?) AND r.requester_role = 'CREATOR'
     ORDER BY r.created_at DESC LIMIT 100`,
    [req.walletAddress],
    (err, requests) => {
      if (err) return res.status(500).json({ error: 'Unable to load your promo account requests.' });
      res.json({ requests: requests || [] });
    }
  );
});

app.get('/api/admin/operations/dashboard', requireWalletSession, requireAdminSession, (req, res) => {
  const activeCutoff = Date.now() - SESSION_IDLE_TIMEOUT_MS;
  db.get(
    `SELECT
       (SELECT COUNT(DISTINCT LOWER(wallet_address)) FROM users) AS all_time_wallets,
       (SELECT COUNT(DISTINCT LOWER(wallet_address)) FROM wallet_sessions
        WHERE expires_at > ? AND last_seen_at > ? AND revoked_at IS NULL) AS active_wallets`,
    [Date.now(), activeCutoff],
    (walletErr, wallets) => {
      if (walletErr) return res.status(500).json({ error: 'Unable to load wallet activity totals.' });
      db.get(
        `SELECT COUNT(CASE WHEN amount_usdt > 0
                                AND UPPER(COALESCE(payment_asset, 'USDT')) IN ('USDT', 'USDC')
                                AND substr(LOWER(tx_hash), 1, 5) NOT IN ('free_', 'pass_') THEN 1 END) AS verified_purchases,
                COALESCE(SUM(CASE WHEN amount_usdt > 0
                                  AND UPPER(COALESCE(payment_asset, 'USDT')) IN ('USDT', 'USDC')
                                  AND substr(LOWER(tx_hash), 1, 5) NOT IN ('free_', 'pass_')
                                  THEN amount_usdt ELSE 0 END), 0) AS sales_stablecoins_usd,
                COALESCE(SUM(CASE WHEN amount_usdt > 0 AND UPPER(COALESCE(payment_asset, 'USDT')) = 'USDT'
                                  AND substr(LOWER(tx_hash), 1, 5) NOT IN ('free_', 'pass_')
                                  THEN amount_usdt ELSE 0 END), 0) AS sales_usdt,
                COALESCE(SUM(CASE WHEN amount_usdt > 0 AND UPPER(COALESCE(payment_asset, 'USDT')) = 'USDC'
                                  AND substr(LOWER(tx_hash), 1, 5) NOT IN ('free_', 'pass_')
                                  THEN amount_usdt ELSE 0 END), 0) AS sales_usdc,
                COALESCE(SUM(CASE WHEN amount_usdt IS NULL
                                  AND UPPER(COALESCE(payment_asset, '')) != 'FREE'
                                  AND substr(LOWER(tx_hash), 1, 5) NOT IN ('free_', 'pass_')
                                  THEN 1 ELSE 0 END), 0) AS unpriced_legacy_purchases
         FROM purchases WHERE chain_id > 0`,
        [],
        (salesErr, sales) => {
          if (salesErr) return res.status(500).json({ error: 'Unable to load purchase totals.' });
          db.get(
            `SELECT COUNT(*) AS total_requests,
                    SUM(CASE WHEN status = 'PENDING' THEN 1 ELSE 0 END) AS pending_count,
                    SUM(CASE WHEN status = 'APPROVED' THEN 1 ELSE 0 END) AS approved_count,
                    SUM(CASE WHEN status = 'PAID' THEN 1 ELSE 0 END) AS paid_count,
                    COALESCE(SUM(CASE WHEN status = 'PENDING' AND payout_asset = 'USDT' THEN payout_amount ELSE 0 END), 0) AS pending_usdt,
                    COALESCE(SUM(CASE WHEN status = 'PENDING' AND payout_asset = 'USDC' THEN payout_amount ELSE 0 END), 0) AS pending_usdc,
                    COALESCE(SUM(CASE WHEN status = 'APPROVED' AND payout_asset = 'USDT' THEN payout_amount ELSE 0 END), 0) AS approved_usdt,
                    COALESCE(SUM(CASE WHEN status = 'APPROVED' AND payout_asset = 'USDC' THEN payout_amount ELSE 0 END), 0) AS approved_usdc,
                    COALESCE(SUM(CASE WHEN status = 'PAID' AND payout_asset = 'USDT' THEN payout_amount ELSE 0 END), 0) AS paid_usdt,
                    COALESCE(SUM(CASE WHEN status = 'PAID' AND payout_asset = 'USDC' THEN payout_amount ELSE 0 END), 0) AS paid_usdc
             FROM (
                       SELECT status, COALESCE(user_amount, ROUND(amount * 0.9, 2)) AS payout_amount,
                              COALESCE(payout_asset, 'USDT') AS payout_asset
               FROM withdrawals
               UNION ALL
                       SELECT status, amount AS payout_amount, COALESCE(payout_asset, 'USDT') AS payout_asset
                       FROM referral_withdrawals
             ) payouts`,
            [],
            (withdrawalErr, withdrawals) => {
              if (withdrawalErr) return res.status(500).json({ error: 'Unable to load withdrawal totals.' });
              db.get(
                `SELECT COUNT(*) AS pending_tickets FROM support_tickets WHERE status != 'CLOSED'`,
                [],
                (ticketErr, tickets) => {
                  if (ticketErr) return res.status(500).json({ error: 'Unable to load ticket totals.' });
                  db.get(
                    `SELECT COUNT(*) AS pending_reviews FROM user_reviews WHERE moderation_status = 'PENDING'`,
                    [],
                    (reviewErr, reviews) => {
                      if (reviewErr) return res.status(500).json({ error: 'Unable to load review totals.' });
                      db.all(
                        `SELECT 'purchase:' || p.tx_hash AS event_id, 'ACCOUNT_PURCHASE' AS event_type,
                                p.created_at AS occurred_at, p.wallet_address, COALESCE(u.username, '') AS username,
                                p.tx_hash, p.chain_id, COALESCE(p.amount_usdt, 0) AS amount_usdt,
                                COALESCE(p.payment_asset, 'USDT') AS payment_asset,
                                p.quantity, COALESCE(pl.name, 'Trading account') AS plan_name,
                                a.id AS account_id, NULL AS status, NULL AS withdrawal_type
                         FROM purchases p
                         LEFT JOIN users u ON LOWER(u.wallet_address) = LOWER(p.wallet_address)
                         LEFT JOIN accounts a ON a.id = p.account_id
                         LEFT JOIN plans pl ON pl.id = a.plan_id
                         WHERE p.chain_id > 0
                         UNION ALL
                         SELECT 'withdrawal:' || w.id || ':' || w.status AS event_id,
                                CASE w.status WHEN 'PAID' THEN 'PERFORMANCE_PAYOUT_PAID'
                                  WHEN 'APPROVED' THEN 'PERFORMANCE_PAYOUT_APPROVED'
                                  WHEN 'REJECTED' THEN 'PERFORMANCE_PAYOUT_REJECTED'
                                  ELSE 'PERFORMANCE_PAYOUT_REQUESTED' END AS event_type,
                                CASE WHEN w.status = 'PAID' THEN COALESCE(w.paid_at, w.created_at)
                                  WHEN w.status = 'APPROVED' THEN COALESCE(w.approved_at, w.created_at)
                                  ELSE w.created_at END AS occurred_at,
                                w.wallet_address, COALESCE(u.username, '') AS username,
                                w.payout_tx_hash AS tx_hash, w.payout_chain_id AS chain_id,
                                COALESCE(w.user_amount, ROUND(w.amount * 0.9, 2)) AS amount_usdt,
                                COALESCE(w.payout_asset, 'USDT') AS payment_asset,
                                1 AS quantity, COALESCE(pl.name, w.plan_name, 'Trading account') AS plan_name,
                                w.account_id, w.status, 'ACCOUNT' AS withdrawal_type
                         FROM withdrawals w
                         LEFT JOIN users u ON LOWER(u.wallet_address) = LOWER(w.wallet_address)
                         LEFT JOIN accounts a ON a.id = w.account_id
                         LEFT JOIN plans pl ON pl.id = a.plan_id
                         UNION ALL
                         SELECT 'referral-withdrawal:' || rw.id || ':' || rw.status AS event_id,
                                CASE rw.status WHEN 'PAID' THEN 'REFERRAL_PAYOUT_PAID'
                                  WHEN 'REJECTED' THEN 'REFERRAL_PAYOUT_REJECTED'
                                  ELSE 'REFERRAL_PAYOUT_REQUESTED' END AS event_type,
                                CASE WHEN rw.status = 'PAID' THEN COALESCE(rw.paid_at, rw.created_at) ELSE rw.created_at END AS occurred_at,
                                rw.wallet_address, COALESCE(u.username, '') AS username,
                                rw.payout_tx_hash AS tx_hash, rw.payout_chain_id AS chain_id, rw.amount AS amount_usdt,
                                COALESCE(rw.payout_asset, 'USDT') AS payment_asset,
                                1 AS quantity, 'Referral commission' AS plan_name,
                                NULL AS account_id, rw.status, 'COMMISSION' AS withdrawal_type
                         FROM referral_withdrawals rw
                         LEFT JOIN users u ON LOWER(u.wallet_address) = LOWER(rw.wallet_address)
                         UNION ALL
                         SELECT 'ticket:' || t.id || ':created' AS event_id, 'TICKET_OPENED' AS event_type,
                                t.created_at AS occurred_at, t.wallet_address, COALESCE(u.username, '') AS username,
                                NULL AS tx_hash, NULL AS chain_id, 0 AS amount_usdt, NULL AS payment_asset, 1 AS quantity,
                                t.subject AS plan_name, t.account_id, t.status, NULL AS withdrawal_type
                         FROM support_tickets t
                         LEFT JOIN users u ON LOWER(u.wallet_address) = LOWER(t.wallet_address)
                         UNION ALL
                         SELECT 'review:' || r.account_id || ':' || r.updated_at AS event_id,
                                'REVIEW_PENDING' AS event_type, r.updated_at AS occurred_at,
                                r.wallet_address, r.username, NULL AS tx_hash, NULL AS chain_id,
                                0 AS amount_usdt, NULL AS payment_asset, 1 AS quantity, 'Review awaiting moderation' AS plan_name,
                                r.account_id, r.moderation_status AS status, NULL AS withdrawal_type
                         FROM user_reviews r WHERE r.moderation_status = 'PENDING'
                         UNION ALL
                         SELECT 'admin-notification:' || n.event_key AS event_id,
                                n.event_type, n.created_at AS occurred_at,
                                '' AS wallet_address, '' AS username, NULL AS tx_hash, NULL AS chain_id,
                                0 AS amount_usdt, NULL AS payment_asset, 1 AS quantity,
                                n.message AS plan_name, NULL AS account_id, NULL AS status, NULL AS withdrawal_type
                         FROM admin_notifications n WHERE n.event_type = 'REWARD_PACK_OUT_OF_STOCK'
                         ORDER BY occurred_at DESC LIMIT 50`,
                        [],
                        (eventErr, events) => {
                          if (eventErr) return res.status(500).json({ error: 'Unable to load recent operations activity.' });
                          res.json({
                            metrics: {
                              active_wallets: Number(wallets?.active_wallets || 0),
                              all_time_wallets: Number(wallets?.all_time_wallets || 0),
                              verified_purchases: Number(sales?.verified_purchases || 0),
                              sales_stablecoins_usd: Number(sales?.sales_stablecoins_usd || 0),
                              sales_usdt: Number(sales?.sales_usdt || 0),
                              sales_usdc: Number(sales?.sales_usdc || 0),
                              unpriced_legacy_purchases: Number(sales?.unpriced_legacy_purchases || 0),
                              withdrawal_requests: Number(withdrawals?.total_requests || 0),
                              paid_withdrawals: Number(withdrawals?.paid_count || 0),
                              pending_withdrawals: Number(withdrawals?.pending_count || 0),
                              pending_withdrawal_usdt: Number(withdrawals?.pending_usdt || 0),
                              pending_withdrawal_usdc: Number(withdrawals?.pending_usdc || 0),
                              approved_withdrawals: Number(withdrawals?.approved_count || 0),
                              approved_withdrawal_usdt: Number(withdrawals?.approved_usdt || 0),
                              approved_withdrawal_usdc: Number(withdrawals?.approved_usdc || 0),
                              paid_withdrawal_usdt: Number(withdrawals?.paid_usdt || 0),
                              paid_withdrawal_usdc: Number(withdrawals?.paid_usdc || 0),
                              pending_tickets: Number(tickets?.pending_tickets || 0),
                              pending_reviews: Number(reviews?.pending_reviews || 0)
                            },
                            events: events || []
                          });
                        }
                      );
                    }
                  );
                }
              );
            }
          );
        }
      );
    }
  );
});

app.get('/api/public/activity', publicActivityLimiter, (req, res) => {
  res.set('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
  db.all(
    `SELECT event_type, occurred_at, plan_name
     FROM (
       SELECT 'ACCOUNT_PURCHASE' AS event_type, p.created_at AS occurred_at,
              COALESCE(pl.name, 'Trading account') AS plan_name
       FROM purchases p
       LEFT JOIN accounts a ON a.id = p.account_id
       LEFT JOIN plans pl ON pl.id = a.plan_id
       WHERE p.chain_id > 0 AND COALESCE(p.amount_usdt, 0) > 0
       UNION ALL
       SELECT 'PERFORMANCE_PAYOUT_PAID' AS event_type, COALESCE(w.paid_at, w.created_at) AS occurred_at,
              'Trading performance payout' AS plan_name
       FROM withdrawals w WHERE w.status = 'PAID'
       UNION ALL
       SELECT 'REFERRAL_PAYOUT_PAID' AS event_type, COALESCE(rw.paid_at, rw.created_at) AS occurred_at,
              'Referral bonus payout' AS plan_name
       FROM referral_withdrawals rw WHERE rw.status = 'PAID'
     )
     ORDER BY occurred_at DESC LIMIT 12`,
    [],
    (err, events) => {
      if (err) return res.status(500).json({ error: 'Unable to load recent platform activity.' });
      res.json({ events: events || [] });
    }
  );
});

app.get('/api/leaderboard', (req, res) => {
  const mode = req.query.mode || 'DAILY';
  const requestedLimit = req.query.limit == null ? 100 : Number(req.query.limit);
  if (!Number.isInteger(requestedLimit) || requestedLimit < 1 || requestedLimit > 100) {
    return res.status(400).json({ error: 'Leaderboard limit must be an integer from 1 to 100.' });
  }
  const limit = requestedLimit;
  let query = '';

  if (mode === 'DAILY') {
    query = `
      SELECT u.username, u.discount_code, u.x_handle, u.wallet_address, b.profile_image_url, COALESCE(b.xp, 0) AS battlepass_xp,
        COALESCE((SELECT d.title FROM battlepass_level_titles t JOIN battlepass_level_definitions d ON d.level = t.level WHERE LOWER(t.wallet_address) = LOWER(u.wallet_address) ORDER BY t.level DESC LIMIT 1), '') AS battlepass_title,
        SUM(t.pnl) as metric_value
      FROM users u
      LEFT JOIN battlepass_users b ON LOWER(b.wallet_address) = LOWER(u.wallet_address)
      JOIN accounts a ON LOWER(u.wallet_address) = LOWER(a.wallet_address)
      JOIN trades t ON a.id = t.account_id
      WHERE t.status = 'CLOSED' AND u.username IS NOT NULL AND COALESCE(u.leaderboard_hidden, 0) = 0
        AND strftime('%Y-%m-%d', t.closed_at) = strftime('%Y-%m-%d', 'now')
        AND COALESCE((SELECT SUM(COALESCE(positive_account.current_balance, 0))
                      FROM accounts positive_account
                      WHERE LOWER(positive_account.wallet_address) = LOWER(u.wallet_address)
                        AND positive_account.status = 'ACTIVE'), 0) > 0
      GROUP BY u.wallet_address
      HAVING SUM(t.pnl) >= 0
      ORDER BY metric_value DESC
      LIMIT ${limit};
    `;
  } else if (mode === 'MONTHLY') {
    query = `
      SELECT u.username, u.discount_code, u.x_handle, u.wallet_address, b.profile_image_url, COALESCE(b.xp, 0) AS battlepass_xp,
        COALESCE((SELECT d.title FROM battlepass_level_titles t JOIN battlepass_level_definitions d ON d.level = t.level WHERE LOWER(t.wallet_address) = LOWER(u.wallet_address) ORDER BY t.level DESC LIMIT 1), '') AS battlepass_title,
        SUM(t.pnl) as metric_value
      FROM users u
      LEFT JOIN battlepass_users b ON LOWER(b.wallet_address) = LOWER(u.wallet_address)
      JOIN accounts a ON LOWER(u.wallet_address) = LOWER(a.wallet_address)
      JOIN trades t ON a.id = t.account_id
      WHERE t.status = 'CLOSED' AND u.username IS NOT NULL AND COALESCE(u.leaderboard_hidden, 0) = 0
        AND strftime('%Y-%m', t.closed_at) = strftime('%Y-%m', 'now')
        AND COALESCE((SELECT SUM(COALESCE(positive_account.current_balance, 0))
                      FROM accounts positive_account
                      WHERE LOWER(positive_account.wallet_address) = LOWER(u.wallet_address)
                        AND positive_account.status = 'ACTIVE'), 0) > 0
      GROUP BY u.wallet_address
      HAVING SUM(t.pnl) >= 0
      ORDER BY metric_value DESC
      LIMIT ${limit};
    `;
  } else if (mode === 'PAYOUTS') {
    query = `
      SELECT u.username, u.discount_code, u.x_handle, u.wallet_address, b.profile_image_url, COALESCE(b.xp, 0) AS battlepass_xp,
        COALESCE((SELECT d.title FROM battlepass_level_titles t JOIN battlepass_level_definitions d ON d.level = t.level WHERE LOWER(t.wallet_address) = LOWER(u.wallet_address) ORDER BY t.level DESC LIMIT 1), '') AS battlepass_title,
        SUM(w.amount) as metric_value
      FROM users u
      LEFT JOIN battlepass_users b ON LOWER(b.wallet_address) = LOWER(u.wallet_address)
      JOIN (
        SELECT wallet_address, amount FROM withdrawals WHERE status IN ('APPROVED', 'PAID')
        UNION ALL
        SELECT wallet_address, amount FROM referral_withdrawals WHERE status = 'PAID'
      ) w ON LOWER(u.wallet_address) = LOWER(w.wallet_address)
      WHERE u.username IS NOT NULL AND COALESCE(u.leaderboard_hidden, 0) = 0
      GROUP BY u.wallet_address
      HAVING SUM(w.amount) >= 0
      ORDER BY metric_value DESC
      LIMIT ${limit};
    `;
  } else {
    return res.status(400).json({ error: "Invalid leaderboard mode" });
  }

  db.all(query, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ leaderboard: rows || [], mode });
  });
});

app.post('/api/user/leaderboard-preference', sensitiveLimiter, requireWalletSession, (req, res) => {
  if (typeof req.body?.hidden !== 'boolean') {
    return res.status(400).json({ error: 'Choose whether your profile should be excluded from leaderboard rankings.' });
  }
  db.run(
    'UPDATE users SET leaderboard_hidden = ? WHERE LOWER(wallet_address) = LOWER(?)',
    [req.body.hidden ? 1 : 0, req.walletAddress],
    function (err) {
      if (err) return res.status(500).json({ error: 'Unable to save your leaderboard preference.' });
      if (this.changes !== 1) return res.status(404).json({ error: 'Set up your profile before changing this preference.' });
      res.json({ success: true, leaderboard_hidden: req.body.hidden });
    }
  );
});

app.get('/api/maintenance/status', (req, res) => {
  db.all(
    'SELECT page_id, is_offline, outage_message FROM site_maintenance ORDER BY page_id',
    [],
    (err, pages) => {
      if (err) return res.status(500).json({ error: 'Unable to load site maintenance status.' });
      db.get(
        `SELECT is_enabled FROM site_feature_settings WHERE feature_key = 'market_ticker'`,
        [],
        (settingsErr, setting) => {
          if (settingsErr) return res.status(500).json({ error: 'Unable to load market ticker status.' });
          res.json({
            pages: pages || [],
            outage_message: pages?.find(page => page.outage_message)?.outage_message || '',
            market_ticker_enabled: Number(setting?.is_enabled ?? 1) === 1
          });
        }
      );
    }
  );
});

app.post('/api/admin/maintenance/load', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  db.all(
    'SELECT page_id, is_offline, outage_message, updated_at FROM site_maintenance ORDER BY page_id',
    [],
    (err, pages) => {
      if (err) return res.status(500).json({ error: 'Unable to load maintenance settings.' });
      db.get(
        `SELECT is_enabled FROM site_feature_settings WHERE feature_key = 'market_ticker'`,
        [],
        (marketSettingsErr, marketSetting) => {
          if (marketSettingsErr) return res.status(500).json({ error: 'Unable to load market ticker settings.' });
          db.get('SELECT enabled FROM education_quiz_settings WHERE id = 1', [], (quizSettingsErr, quizSetting) => {
            if (quizSettingsErr) return res.status(500).json({ error: 'Unable to load education quiz settings.' });
            res.json({
              pages: pages || [],
              outage_message: pages?.find(page => page.outage_message)?.outage_message || '',
              market_ticker_enabled: Number(marketSetting?.is_enabled ?? 1) === 1,
              education_quiz_enabled: Number(quizSetting?.enabled ?? 0) === 1
            });
          });
        }
      );
    }
  );
});

app.post('/api/admin/maintenance/save', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  const offlinePages = req.body?.offline_pages;
  const outageMessage = typeof req.body?.outage_message === 'string' ? req.body.outage_message.trim() : '';
  const marketTickerEnabled = req.body?.market_ticker_enabled;
  const educationQuizEnabled = req.body?.education_quiz_enabled;
  if (Object.hasOwn(req.body || {}, 'education_quiz_enabled') && typeof educationQuizEnabled !== 'boolean') {
    return res.status(400).json({ error: 'Choose whether the education quiz is enabled.' });
  }
  if (!Array.isArray(offlinePages) ||
      offlinePages.some(pageId => typeof pageId !== 'string' || !MAINTENANCE_PAGE_IDS.includes(pageId)) ||
      new Set(offlinePages).size !== offlinePages.length) {
    return res.status(400).json({ error: 'Choose valid pages to place under maintenance.' });
  }
  if (marketTickerEnabled !== undefined && typeof marketTickerEnabled !== 'boolean') {
    return res.status(400).json({ error: 'Choose whether the market ticker is enabled.' });
  }
  if (outageMessage.length > 1000 || (offlinePages.length > 0 && !outageMessage)) {
    return res.status(400).json({ error: 'Enter an outage message of up to 1,000 characters for selected pages.' });
  }

  const offlineSet = new Set(offlinePages);
  const wallet = req.walletAddress;
  const rollback = error => db.run('ROLLBACK', () => res.status(500).json({ error }));
  db.serialize(() => {
    db.run('BEGIN IMMEDIATE', beginErr => {
      if (beginErr) return res.status(500).json({ error: 'Unable to start maintenance settings update.' });
      let index = 0;
      const commitSettings = () => db.run('COMMIT', commitErr => {
        if (commitErr) return rollback('Unable to save maintenance settings.');
        res.json({ success: true });
      });
      const saveNextPage = () => {
        if (index >= MAINTENANCE_PAGE_IDS.length) {
          const saveQuizSetting = () => {
            if (typeof educationQuizEnabled !== 'boolean') return commitSettings();
            db.run(
              'UPDATE education_quiz_settings SET enabled = ? WHERE id = 1',
              [educationQuizEnabled ? 1 : 0],
              quizErr => quizErr
                ? rollback('Unable to save education quiz settings.')
                : commitSettings()
            );
          };
          if (marketTickerEnabled === undefined) return saveQuizSetting();
          db.run(
            `INSERT INTO site_feature_settings (feature_key, is_enabled, updated_by, updated_at)
             VALUES ('market_ticker', ?, ?, CURRENT_TIMESTAMP)
             ON CONFLICT(feature_key) DO UPDATE SET
               is_enabled = excluded.is_enabled,
               updated_by = excluded.updated_by,
               updated_at = CURRENT_TIMESTAMP`,
            [marketTickerEnabled ? 1 : 0, wallet],
            featureErr => featureErr
              ? rollback('Unable to save market ticker setting.')
              : saveQuizSetting()
          );
          return undefined;
        }
        const pageId = MAINTENANCE_PAGE_IDS[index++];
        db.run(
          `INSERT INTO site_maintenance (page_id, is_offline, outage_message, updated_by, updated_at)
           VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
           ON CONFLICT(page_id) DO UPDATE SET
             is_offline = excluded.is_offline,
             outage_message = excluded.outage_message,
             updated_by = excluded.updated_by,
             updated_at = CURRENT_TIMESTAMP`,
          [pageId, offlineSet.has(pageId) ? 1 : 0, outageMessage, wallet],
          saveErr => saveErr
            ? rollback('Unable to save maintenance settings.')
            : saveNextPage()
        );
      };
      saveNextPage();
    });
  });
});

function registerEducationQuizRoutes() {
  function educationQuizError(message, status = 500) {
    return Object.assign(new Error(message), { status });
  }

  function getEducationQuizEnabled(callback) {
    db.get('SELECT enabled FROM education_quiz_settings WHERE id = 1', [], (err, settings) => {
      if (err) return callback(err);
      if (!settings) return callback(educationQuizError('Education quiz settings are unavailable.'));
      callback(null, Number(settings.enabled) === 1);
    });
  }

  function withEducationQuizTransaction(work, callback) {
    db.serialize(() => {
      db.run('BEGIN IMMEDIATE', beginErr => {
        if (beginErr) return callback(educationQuizError('Unable to start the quiz update.'));
        let completed = false;
        const finish = (err, result) => {
          if (completed) return;
          completed = true;
          if (err) {
            return db.run('ROLLBACK', () => callback(err));
          }
          db.run('COMMIT', commitErr => {
            if (commitErr) {
              return db.run('ROLLBACK', () => callback(educationQuizError('Unable to save the quiz update.')));
            }
            callback(null, result);
          });
        };
        try {
          work(finish);
        } catch (error) {
          finish(error);
        }
      });
    });
  }

  function parseQuizJson(value, label) {
    try {
      return JSON.parse(value);
    } catch {
      throw educationQuizError(`Saved quiz ${label} is invalid.`);
    }
  }

  function getEducationQuizReview(attemptId, callback) {
    db.get(
      'SELECT id, wallet_address, status, score, started_at, completed_at FROM education_quiz_attempts WHERE id = ?',
      [attemptId],
      (attemptErr, attempt) => {
        if (attemptErr) return callback(attemptErr);
        if (!attempt) return callback(educationQuizError('Quiz attempt not found.', 404));
        db.all(
          'SELECT question_position, question_id, selected_answer, timed_out, elapsed_ms FROM education_quiz_answers WHERE attempt_id = ? ORDER BY question_position',
          [attemptId],
          (answersErr, rows) => {
            if (answersErr) return callback(answersErr);
            const answers = (rows || []).map(row => ({
              position: Number(row.question_position) + 1,
              elapsed_ms: row.elapsed_ms === null ? null : Number(row.elapsed_ms),
              ...getQuestionReview(row.question_id, row.selected_answer, Number(row.timed_out) === 1)
            }));
            callback(null, {
              id: attempt.id,
              status: attempt.status,
              score: attempt.score === null ? null : Number(attempt.score),
              total_questions: EDUCATION_QUIZ_QUESTIONS.length,
              started_at: Number(attempt.started_at),
              completed_at: attempt.completed_at === null ? null : Number(attempt.completed_at),
              answers
            });
          }
        );
      }
    );
  }

  function getCurrentEducationQuiz(walletAddress, callback) {
    db.get(
      `SELECT id, question_order_json, current_position, status, started_at, score, completed_at
       FROM education_quiz_attempts
       WHERE wallet_address = ?
       ORDER BY CASE status WHEN 'IN_PROGRESS' THEN 0 ELSE 1 END, started_at DESC
       LIMIT 1`,
      [walletAddress],
      (attemptErr, attempt) => {
        if (attemptErr) return callback(attemptErr);
        if (!attempt) return callback(null, { attempt: null });
        if (attempt.status === 'COMPLETED') {
          return getEducationQuizReview(attempt.id, (reviewErr, review) => {
            if (reviewErr) return callback(reviewErr);
            callback(null, { attempt: review });
          });
        }
        let questionOrder;
        try {
          questionOrder = parseQuizJson(attempt.question_order_json, 'question order');
        } catch (error) {
          return callback(error);
        }
        const position = Number(attempt.current_position);
        const questionId = questionOrder[position];
        const question = getQuestion(questionId);
        if (!question) return callback(educationQuizError('The current quiz question is unavailable.'));
        db.get(
          `SELECT option_order_json, started_at, selected_answer, timed_out, submitted_at
           FROM education_quiz_answers
           WHERE attempt_id = ? AND question_position = ?`,
          [attempt.id, position],
          (answerErr, answer) => {
            if (answerErr) return callback(answerErr);
            if (!answer) return callback(educationQuizError('The current quiz question is unavailable.'));
            const commonAttempt = {
              id: attempt.id,
              status: 'IN_PROGRESS',
              question_position: position,
              current_position: position + 1,
              total_questions: EDUCATION_QUIZ_QUESTIONS.length,
              started_at: Number(attempt.started_at)
            };
            if (answer.submitted_at !== null) {
              return callback(null, {
                attempt: {
                  ...commonAttempt,
                  feedback: getQuestionReview(question.id, answer.selected_answer, Number(answer.timed_out) === 1)
                }
              });
            }
            let options;
            try {
              options = parseQuizJson(answer.option_order_json, 'answer order');
            } catch (error) {
              return callback(error);
            }
            callback(null, {
              attempt: {
                ...commonAttempt,
                question_started_at: Number(answer.started_at),
                question_expires_at: Number(answer.started_at) + 45000,
                question_remaining_ms: Math.max(0, Number(answer.started_at) + 45000 - Date.now()),
                question: {
                  id: question.id,
                  text: question.question,
                  options
                }
              }
            });
          }
        );
      }
    );
  }

  function sendEducationQuizError(res, error) {
    console.error('Education quiz request failed:', error.message);
    res.status(error.status || 500).json({ error: error.message || 'Unable to process the quiz request.' });
  }

  app.get('/api/education/quiz/status', requireWalletSession, (req, res) => {
    getEducationQuizEnabled((enabledErr, enabled) => {
      if (enabledErr) return sendEducationQuizError(res, enabledErr);
      db.get(
        `SELECT
           EXISTS (SELECT 1 FROM education_quiz_attempts WHERE wallet_address = ? AND status = 'IN_PROGRESS') AS has_in_progress,
           EXISTS (SELECT 1 FROM education_quiz_attempts WHERE wallet_address = ? AND status = 'COMPLETED') AS has_completed`,
        [req.walletAddress, req.walletAddress],
        (err, state) => {
          if (err) return sendEducationQuizError(res, err);
          res.json({
            enabled,
            has_in_progress: Number(state?.has_in_progress) === 1,
            has_completed: Number(state?.has_completed) === 1
          });
        }
      );
    });
  });

  app.get('/api/education/quiz/current', requireWalletSession, (req, res) => {
    getEducationQuizEnabled((enabledErr, enabled) => {
      if (enabledErr) return sendEducationQuizError(res, enabledErr);
      if (!enabled) return res.status(423).json({ error: 'The education quiz is currently disabled by an administrator.' });
      getCurrentEducationQuiz(req.walletAddress, (err, result) => {
        if (err) return sendEducationQuizError(res, err);
        res.json(result);
      });
    });
  });

  app.post('/api/education/quiz/start', requireWalletSession, educationQuizLimiter, (req, res) => {
    withEducationQuizTransaction(finish => {
      db.get('SELECT enabled, ip_hash_key FROM education_quiz_settings WHERE id = 1', [], (settingsErr, settings) => {
        if (settingsErr) return finish(settingsErr);
        if (!settings) return finish(educationQuizError('Education quiz settings are unavailable.'));
        if (Number(settings.enabled) !== 1) {
          return finish(educationQuizError('The education quiz is currently disabled by an administrator.', 423));
        }
        db.get(
          `SELECT id FROM education_quiz_attempts
           WHERE wallet_address = ? AND status = 'IN_PROGRESS'`,
          [req.walletAddress],
          (activeErr, activeAttempt) => {
            if (activeErr) return finish(activeErr);
            if (activeAttempt) return finish(null, { attemptId: activeAttempt.id });
            const observedIp = typeof req.ip === 'string' && req.ip ? req.ip : req.walletSessionIp;
            if (typeof observedIp !== 'string' || !observedIp) {
              return finish(educationQuizError('Unable to verify the server-observed IP address for this attempt.'));
            }
            const attemptId = crypto.randomUUID();
            const now = Date.now();
            const questionOrder = createQuestionOrder();
            const fingerprint = crypto.createHmac('sha256', settings.ip_hash_key)
              .update(observedIp)
              .digest('hex');
            db.run(
              `INSERT INTO education_quiz_attempts
               (id, wallet_address, ip_fingerprint, question_order_json, current_position, status, started_at)
               VALUES (?, ?, ?, ?, 0, 'IN_PROGRESS', ?)`,
              [attemptId, req.walletAddress, fingerprint, JSON.stringify(questionOrder), now],
              insertErr => {
                if (insertErr) return finish(insertErr.code === 'SQLITE_CONSTRAINT' ? educationQuizError('A quiz attempt is already in progress.', 409) : insertErr);
                db.run(
                  `INSERT INTO education_quiz_answers
                   (attempt_id, question_position, question_id, option_order_json, started_at)
                   VALUES (?, 0, ?, ?, ?)`,
                  [attemptId, questionOrder[0], JSON.stringify(createOptionOrder()), now],
                  answerErr => answerErr ? finish(answerErr) : finish(null, { attemptId })
                );
              }
            );
          }
        );
      });
    }, err => {
      if (err) return sendEducationQuizError(res, err);
      getCurrentEducationQuiz(req.walletAddress, (currentErr, current) => {
        if (currentErr) return sendEducationQuizError(res, currentErr);
        res.json(current);
      });
    });
  });

  app.post('/api/education/quiz/answer', requireWalletSession, educationQuizLimiter, (req, res) => {
    const submittedAnswer = req.body?.answer;
    const expectedAttemptId = req.body?.attempt_id;
    const expectedPosition = req.body?.question_position;
    const expectedQuestionId = req.body?.question_id;
    if (submittedAnswer !== null && submittedAnswer !== 'TRUE' && submittedAnswer !== 'FALSE') {
      return res.status(400).json({ error: 'Choose True or False, or submit a timeout after the timer expires.' });
    }
    if (typeof expectedAttemptId !== 'string' || !Number.isInteger(expectedPosition) || typeof expectedQuestionId !== 'string') {
      return res.status(400).json({ error: 'The current question details are required to submit an answer.' });
    }
    withEducationQuizTransaction(finish => {
      db.get('SELECT enabled FROM education_quiz_settings WHERE id = 1', [], (settingsErr, settings) => {
        if (settingsErr) return finish(settingsErr);
        if (!settings) return finish(educationQuizError('Education quiz settings are unavailable.'));
        if (Number(settings.enabled) !== 1) {
          return finish(educationQuizError('The education quiz is currently disabled by an administrator.', 423));
        }
        db.get(
          `SELECT id, question_order_json, current_position
           FROM education_quiz_attempts WHERE wallet_address = ? AND status = 'IN_PROGRESS'`,
          [req.walletAddress],
          (attemptErr, attempt) => {
            if (attemptErr) return finish(attemptErr);
            if (!attempt) return finish(educationQuizError('There is no quiz attempt in progress.', 404));
            let questionOrder;
            try {
              questionOrder = parseQuizJson(attempt.question_order_json, 'question order');
            } catch (error) {
              return finish(error);
            }
            const position = Number(attempt.current_position);
            if (attempt.id !== expectedAttemptId ||
                position !== expectedPosition ||
                questionOrder[position] !== expectedQuestionId) {
              return finish(educationQuizError('Quiz progress changed; reload the current question before answering.', 409));
            }
            const now = Date.now();
            db.get(
              `SELECT question_id, started_at
               FROM education_quiz_answers
               WHERE attempt_id = ? AND question_position = ? AND selected_answer IS NULL AND timed_out = 0`,
              [attempt.id, position],
              (answerErr, activeAnswer) => {
                if (answerErr) return finish(answerErr);
                if (!activeAnswer) return finish(educationQuizError('This question has already been submitted.', 409));
                const expired = now >= Number(activeAnswer.started_at) + 45000;
                if (submittedAnswer === null && !expired) {
                  return finish(educationQuizError('The question timer has not expired yet.', 409));
                }
                const timedOut = submittedAnswer === null || expired;
                const answer = timedOut ? null : submittedAnswer;
                const elapsedMs = Math.min(45000, Math.max(0, now - Number(activeAnswer.started_at)));
                db.run(
                  `UPDATE education_quiz_answers
                   SET selected_answer = ?, timed_out = ?, submitted_at = ?, elapsed_ms = ?
                   WHERE attempt_id = ? AND question_position = ? AND selected_answer IS NULL AND timed_out = 0`,
                  [answer, timedOut ? 1 : 0, now, elapsedMs, attempt.id, position],
                  function(recordErr) {
                    if (recordErr) return finish(recordErr);
                    if (this.changes !== 1) return finish(educationQuizError('This question has already been submitted.', 409));
                    finish(null, { attemptId: attempt.id });
                  }
                );
              }
            );
          }
        );
      });
    }, (err, result) => {
      if (err) return sendEducationQuizError(res, err);
      getCurrentEducationQuiz(req.walletAddress, (currentErr, current) => {
        if (currentErr) return sendEducationQuizError(res, currentErr);
        res.json(current);
      });
    });
  });

  app.post('/api/education/quiz/continue', requireWalletSession, educationQuizLimiter, (req, res) => {
    const expectedAttemptId = req.body?.attempt_id;
    const expectedPosition = req.body?.question_position;
    if (typeof expectedAttemptId !== 'string' || !Number.isInteger(expectedPosition)) {
      return res.status(400).json({ error: 'The current quiz question details are required to continue.' });
    }
    if (expectedPosition < 0 || expectedPosition >= EDUCATION_QUIZ_QUESTIONS.length) {
      return res.status(400).json({ error: 'The current quiz question position is invalid.' });
    }
    withEducationQuizTransaction(finish => {
      db.get('SELECT enabled FROM education_quiz_settings WHERE id = 1', [], (settingsErr, settings) => {
        if (settingsErr) return finish(settingsErr);
        if (!settings) return finish(educationQuizError('Education quiz settings are unavailable.'));
        if (Number(settings.enabled) !== 1) {
          return finish(educationQuizError('The education quiz is currently disabled by an administrator.', 423));
        }
        db.get(
          `SELECT id, question_order_json, current_position, status
           FROM education_quiz_attempts WHERE id = ? AND wallet_address = ?`,
          [expectedAttemptId, req.walletAddress],
          (attemptErr, attempt) => {
            if (attemptErr) return finish(attemptErr);
            if (!attempt) return finish(educationQuizError('Quiz attempt not found.', 404));
            let questionOrder;
            try {
              questionOrder = parseQuizJson(attempt.question_order_json, 'question order');
            } catch (error) {
              return finish(error);
            }
            const position = Number(attempt.current_position);
            if (attempt.status === 'COMPLETED' && position === expectedPosition + 1) {
              return finish(null, { completed: true, attemptId: attempt.id });
            }
            if (attempt.status !== 'IN_PROGRESS') {
              return finish(educationQuizError('This quiz attempt cannot be continued.', 409));
            }
            if (position === expectedPosition + 1) {
              return finish(null, { completed: false, attemptId: attempt.id });
            }
            if (position !== expectedPosition) {
              return finish(educationQuizError('Quiz progress changed; reload the current question before continuing.', 409));
            }
            db.get(
              `SELECT selected_answer, timed_out, submitted_at
               FROM education_quiz_answers
               WHERE attempt_id = ? AND question_position = ?`,
              [attempt.id, position],
              (answerErr, answer) => {
                if (answerErr) return finish(answerErr);
                if (!answer || answer.submitted_at === null) {
                  return finish(educationQuizError('Submit the current answer before continuing.', 409));
                }
                const nextPosition = position + 1;
                if (nextPosition >= questionOrder.length) {
                  return db.all(
                    'SELECT question_id, selected_answer, timed_out FROM education_quiz_answers WHERE attempt_id = ?',
                    [attempt.id],
                    (answersErr, rows) => {
                      if (answersErr) return finish(answersErr);
                      const score = (rows || []).reduce((total, row) =>
                        total + (!Number(row.timed_out) && row.selected_answer === getQuestion(row.question_id)?.answer ? 1 : 0), 0);
                      const completedAt = Date.now();
                      db.run(
                        `UPDATE education_quiz_attempts
                         SET current_position = ?, status = 'COMPLETED', score = ?, completed_at = ?
                         WHERE id = ? AND status = 'IN_PROGRESS' AND current_position = ?`,
                        [nextPosition, score, completedAt, attempt.id, position],
                        function(completeErr) {
                          if (completeErr) return finish(completeErr);
                          if (this.changes !== 1) return finish(educationQuizError('Quiz progress changed before this attempt was completed.', 409));
                          finish(null, { completed: true, attemptId: attempt.id });
                        }
                      );
                    }
                  );
                }
                const nextQuestion = getQuestion(questionOrder[nextPosition]);
                if (!nextQuestion) return finish(educationQuizError('The next quiz question is unavailable.'));
                const startedAt = Date.now();
                db.run(
                  `INSERT INTO education_quiz_answers
                   (attempt_id, question_position, question_id, option_order_json, started_at)
                   VALUES (?, ?, ?, ?, ?)`,
                  [attempt.id, nextPosition, nextQuestion.id, JSON.stringify(createOptionOrder()), startedAt],
                  insertErr => {
                    if (insertErr) return finish(insertErr);
                    db.run(
                      `UPDATE education_quiz_attempts SET current_position = ?
                       WHERE id = ? AND status = 'IN_PROGRESS' AND current_position = ?`,
                      [nextPosition, attempt.id, position],
                      function(updateErr) {
                        if (updateErr) return finish(updateErr);
                        if (this.changes !== 1) return finish(educationQuizError('Quiz progress changed before the next question was started.', 409));
                        finish(null, { completed: false, attemptId: attempt.id });
                      }
                    );
                  }
                );
              }
            );
          }
        );
      });
    }, (err, result) => {
      if (err) return sendEducationQuizError(res, err);
      if (result.completed) {
        return getEducationQuizReview(result.attemptId, (reviewErr, review) => {
          if (reviewErr) return sendEducationQuizError(res, reviewErr);
          res.json({ attempt: review });
        });
      }
      getCurrentEducationQuiz(req.walletAddress, (currentErr, current) => {
        if (currentErr) return sendEducationQuizError(res, currentErr);
        res.json(current);
      });
    });
  });

  app.get('/api/admin/education/attempts', requireWalletSession, requireAdminSession, (req, res) => {
    db.all(
      `SELECT a.id, a.wallet_address, u.username, a.status, a.score, a.started_at, a.completed_at,
              (SELECT COUNT(*) FROM education_quiz_answers answers
               WHERE answers.attempt_id = a.id AND (answers.selected_answer IS NOT NULL OR answers.timed_out = 1)) AS answered_count,
              (SELECT COUNT(DISTINCT duplicate.wallet_address)
               FROM education_quiz_attempts duplicate
               WHERE duplicate.ip_fingerprint = a.ip_fingerprint) AS ip_match_wallet_count
       FROM education_quiz_attempts a
       LEFT JOIN users u ON u.wallet_address = a.wallet_address
       ORDER BY a.started_at DESC`,
      [],
      (attemptsErr, attempts) => {
        if (attemptsErr) return sendEducationQuizError(res, attemptsErr);
        db.all(
          `SELECT attempt_id, question_position, question_id, selected_answer, timed_out, started_at, submitted_at, elapsed_ms
           FROM education_quiz_answers ORDER BY question_position`,
          [],
          (answersErr, answers) => {
            if (answersErr) return sendEducationQuizError(res, answersErr);
            const answersByAttempt = new Map();
            for (const row of answers || []) {
              const details = {
                position: Number(row.question_position) + 1,
                elapsed_ms: row.elapsed_ms === null ? null : Number(row.elapsed_ms),
                started_at: Number(row.started_at),
                submitted_at: row.submitted_at === null ? null : Number(row.submitted_at),
                ...getQuestionReview(row.question_id, row.selected_answer, Number(row.timed_out) === 1)
              };
              const group = answersByAttempt.get(row.attempt_id) || [];
              group.push(details);
              answersByAttempt.set(row.attempt_id, group);
            }
            res.json({
              attempts: (attempts || []).map(attempt => ({
                id: attempt.id,
                wallet_address: attempt.wallet_address,
                username: attempt.username,
                status: attempt.status,
                score: attempt.score === null ? null : Number(attempt.score),
                total_questions: EDUCATION_QUIZ_QUESTIONS.length,
                answered_count: Number(attempt.answered_count),
                ip_match_wallet_count: Number(attempt.ip_match_wallet_count),
                started_at: Number(attempt.started_at),
                completed_at: attempt.completed_at === null ? null : Number(attempt.completed_at),
                answers: answersByAttempt.get(attempt.id) || []
              }))
            });
          }
        );
      }
    );
  });
}

registerEducationQuizRoutes();

app.get('/api/user/profile', requireWalletSession, (req, res) => {
  const wallet = req.query.wallet;
  if (typeof wallet !== 'string' || normalizeWalletAddress(wallet) !== req.walletAddress) {
    return res.status(403).json({ error: 'Wallet session does not match the requested profile.' });
  }

  db.get(
    `SELECT u.*,
            COALESCE(u.level_one_pct_override, rs.level_one_pct, 2) AS effective_referral_pct,
            COALESCE(u.level_two_pct_override, rs.level_two_pct, 2) AS effective_level_two_pct
     FROM users u LEFT JOIN referral_settings rs ON rs.id = 1
     WHERE LOWER(u.wallet_address) = LOWER(?)`,
    [wallet],
    (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    
    db.all(
      `SELECT COUNT(DISTINCT CASE WHEN level = 1 THEN referee_wallet END) AS total_referrals,
              SUM(commission_earned) AS total_earned
       FROM referrals WHERE LOWER(referrer_wallet) = LOWER(?)`,
      [wallet], 
      (err2, stats) => {
        if (err2) return res.status(500).json({ error: 'Unable to load referral totals.' });
        db.all(
          `SELECT SUM(amount) as total_withdrawn FROM referral_withdrawals WHERE LOWER(wallet_address) = LOWER(?) AND status != 'REJECTED'`,
          [wallet],
          (err3, wdrStats) => {
            if (err3) return res.status(500).json({ error: 'Unable to load referral withdrawal totals.' });
            const totalEarned = stats[0]?.total_earned || 0;
            const totalWithdrawn = wdrStats[0]?.total_withdrawn || 0;
            db.get(
              'SELECT x_url, youtube_url, tiktok_url, instagram_url, twitch_url, discord_url, website_url, community_size, community_description, creator_motivation, status, created_at, updated_at, reviewed_at FROM creator_applications WHERE LOWER(wallet_address) = LOWER(?)',
              [wallet],
              (applicationErr, application) => {
                if (applicationErr) return res.status(500).json({ error: 'Unable to load creator application.' });
                res.json({
                  user: user || null,
                  application: application || null,
                  stats: {
                    total_referrals: stats[0]?.total_referrals || 0,
                    total_earned: totalEarned,
                    available_commission: Math.max(0, totalEarned - totalWithdrawn)
                  }
                });
              }
            );
          }
        );
      }
    );
    }
  );
});

app.get('/api/user/cash-balance', requireWalletSession, (req, res) => {
  db.get(
    `SELECT cash_balance_cents FROM users WHERE ${walletSqlPredicate('wallet_address', req.walletType)}`,
    [req.walletAddress],
    (balanceErr, balanceRow) => {
      if (balanceErr) return res.status(500).json({ error: 'Unable to load your cash balance.' });
      db.all(
        `SELECT entry_type, delta_cents / 100.0 AS delta_usd,
                balance_after_cents / 100.0 AS balance_after_usd, reference_id, description, created_at
         FROM user_cash_balance_ledger
         WHERE ${walletSqlPredicate('wallet_address', req.walletType)}
         ORDER BY created_at DESC LIMIT 20`,
        [req.walletAddress],
        (ledgerErr, entries) => {
          if (ledgerErr) return res.status(500).json({ error: 'Unable to load your cash balance history.' });
          res.json({
            balance_usd: Number(balanceRow?.cash_balance_cents || 0) / 100,
            entries: entries || []
          });
        }
      );
    }
  );
});

app.get('/api/user/withdrawal-certificates', requireWalletSession, (req, res) => {
  db.all(
    `SELECT id,
            CASE WHEN type = 'CASH_BALANCE' THEN 'Cash balance withdrawal' ELSE 'Performance bonus' END AS certificate_type,
            COALESCE(user_amount, ROUND(amount * 0.9, 2)) AS amount,
            COALESCE(payout_asset, 'USDT') AS payout_asset,
            COALESCE(approved_at, paid_at, created_at) AS issued_at, status
     FROM withdrawals
     WHERE ${walletSqlPredicate('wallet_address', req.walletType)} AND status IN ('APPROVED', 'PAID')
     UNION ALL
     SELECT id, 'Referral commission' AS certificate_type, amount,
            COALESCE(payout_asset, 'USDT') AS payout_asset,
            COALESCE(paid_at, created_at) AS issued_at, status
     FROM referral_withdrawals
     WHERE ${walletSqlPredicate('wallet_address', req.walletType)} AND status = 'PAID'
     ORDER BY issued_at DESC`,
    [req.walletAddress, req.walletAddress],
    (err, certificates) => {
      if (err) return res.status(500).json({ error: 'Unable to load your withdrawal certificates.' });
      db.get(
        `SELECT username FROM users WHERE ${walletSqlPredicate('wallet_address', req.walletType)}`,
        [req.walletAddress],
        (userErr, user) => {
          if (userErr) return res.status(500).json({ error: 'Unable to load your certificate profile.' });
          res.json({
            username: user?.username || 'Blastrr Trader',
            certificates: (certificates || []).map(certificate => ({
              ...certificate,
              amount: Number(certificate.amount || 0)
            }))
          });
        }
      );
    }
  );
});

app.post('/api/user/profile', sensitiveLimiter, requireTradeSignature, (req, res) => {
  const { username, discount_code } = req.body;
  const wallet = req.walletAddress;
  const xHandleWasProvided = Object.prototype.hasOwnProperty.call(req.body || {}, 'x_handle');
  let xHandle = null;
  if (xHandleWasProvided) {
    try {
      xHandle = normalizeXHandle(req.body.x_handle);
    } catch (handleErr) {
      return res.status(400).json({ error: handleErr.message });
    }
  }
  const bdInviteCode = typeof req.body?.bd_invite_code === 'string'
    ? req.body.bd_invite_code.trim().toUpperCase()
    : '';
  if (typeof username !== 'string' || typeof discount_code !== 'string') {
    return res.status(400).json({ error: "Username and promo code are required." });
  }

  const cleanUsername = username.trim().toLowerCase();
  const cleanCode = discount_code.trim().toUpperCase();
  if (!/^[a-z0-9_]{3,24}$/.test(cleanUsername) || !/^[A-Z0-9_-]{4,20}$/.test(cleanCode) ||
      (bdInviteCode && !/^BD-[A-F0-9]{16}$/.test(bdInviteCode))) {
    return res.status(400).json({ error: "Username must be 3-24 letters, numbers, or underscores; promo codes must be 4-20 letters, numbers, underscores, or hyphens." });
  }

  getBusinessDevelopmentInviteOfficer(bdInviteCode, wallet, (inviteErr, officerWallet, inviteStatus) => {
    if (inviteErr) {
      return res.status(inviteStatus || 500).json({
        error: inviteStatus === 500 ? 'Unable to verify the creator invitation code.' : inviteErr.message
      });
    }

    db.get(
      `SELECT * FROM users
       WHERE (LOWER(username) = ? OR UPPER(discount_code) = ?${xHandle ? ' OR LOWER(x_handle) = ?' : ''})
         AND LOWER(wallet_address) != LOWER(?)`,
      xHandle ? [cleanUsername, cleanCode, xHandle, wallet] : [cleanUsername, cleanCode, wallet],
      (err, existing) => {
        if (err) return res.status(500).json({ error: err.message });
        if (existing) {
          if (typeof existing.username === 'string' && existing.username.toLowerCase() === cleanUsername) {
            return res.status(400).json({ error: "Username is already taken by another user." });
          }
          if (typeof existing.discount_code === 'string' && existing.discount_code.toUpperCase() === cleanCode) {
            return res.status(400).json({ error: "Promo Code is already taken by another user." });
          }
          return res.status(400).json({ error: "X handle is already reserved by another user." });
        }

        db.run(
          `INSERT INTO users (wallet_address, username, discount_code, x_handle, onboarding_complete)
           VALUES (?, ?, ?, ?, 1)
           ON CONFLICT(wallet_address) DO UPDATE SET
           username = excluded.username,
           discount_code = excluded.discount_code,
           onboarding_complete = 1,
           x_handle = CASE WHEN ? = 1 THEN excluded.x_handle ELSE users.x_handle END`,
          [wallet, cleanUsername, cleanCode, xHandle, xHandleWasProvided ? 1 : 0],
          err2 => {
            if (err2) return res.status(err2.code === 'SQLITE_CONSTRAINT' ? 400 : 500).json({
              error: err2.code === 'SQLITE_CONSTRAINT' && xHandle
                ? 'X handle is already reserved by another user.'
                : 'Failed to update profile.'
            });
            const finishProfileUpdate = () => ensureDemoAccount(wallet, (demoErr, demoAccountIssued) => {
              if (demoErr) {
                console.error('Profile saved but demo-account issuance failed:', demoErr.message);
                return res.status(500).json({ error: 'Profile saved, but the demo account could not be issued. Contact support.' });
              }
              res.json({
                success: true,
                message: demoAccountIssued
                  ? 'Profile updated successfully. Your standard demo account is ready; its expiry date is shown in My Accounts.'
                  : 'Profile updated successfully.',
                demo_account_issued: Boolean(demoAccountIssued)
              });
            });
            if (!officerWallet) return finishProfileUpdate();
            assignBusinessDevelopmentCreatorFromInvite(wallet, officerWallet, (assignmentErr, assignmentStatus) => {
              if (assignmentErr) {
                return res.status(assignmentStatus || 500).json({
                  error: assignmentStatus === 409
                    ? 'Profile saved, but this wallet already has a different Business Development contact.'
                    : 'Profile saved, but the Business Development invitation could not be recorded.'
                });
              }
              finishProfileUpdate();
            });
          }
        );
      }
    );
  });
});

app.post('/api/user/creator-application', sensitiveLimiter, requireTradeSignature, (req, res) => {
  const wallet = req.walletAddress;
  const bdInviteCode = typeof req.body?.bd_invite_code === 'string'
    ? req.body.bd_invite_code.trim().toUpperCase()
    : '';
  if (bdInviteCode && !/^BD-[A-F0-9]{16}$/.test(bdInviteCode)) {
    return res.status(400).json({ error: 'This Business Development invitation link is no longer valid.' });
  }
  const linkFields = ['x_url', 'youtube_url', 'tiktok_url', 'instagram_url', 'twitch_url', 'discord_url', 'website_url'];
  const links = {};
  for (const field of linkFields) {
    const value = typeof req.body[field] === 'string' ? req.body[field].trim() : '';
    if (value.length > 300) return res.status(400).json({ error: 'Social profile links must be 300 characters or fewer.' });
    if (value) {
      try {
        const parsed = new URL(value);
        if (!['http:', 'https:'].includes(parsed.protocol) || !parsed.hostname) throw new Error('Invalid URL');
      } catch {
        return res.status(400).json({ error: 'Enter valid http or https links for social profiles.' });
      }
    }
    links[field] = value || null;
  }
  if (!linkFields.some(field => links[field])) {
    return res.status(400).json({ error: 'Add at least one social profile link.' });
  }

  const communitySize = typeof req.body.community_size === 'string' ? req.body.community_size.trim() : '';
  const communityDescription = typeof req.body.community_description === 'string' ? req.body.community_description.trim() : '';
  const creatorMotivation = typeof req.body.creator_motivation === 'string' ? req.body.creator_motivation.trim() : '';
  const allowedCommunitySizes = ['Just me', '1-100', '101-1,000', '1,001-10,000', '10,001-100,000', '100,000+'];
  if (!allowedCommunitySizes.includes(communitySize) ||
      communityDescription.length < 10 || communityDescription.length > 1000 ||
      creatorMotivation.length < 10 || creatorMotivation.length > 1000) {
    return res.status(400).json({ error: 'Choose a community size and answer both questions in 10 to 1,000 characters.' });
  }

  getBusinessDevelopmentInviteOfficer(bdInviteCode, wallet, (inviteErr, officerWallet, inviteStatus) => {
    if (inviteErr) {
      return res.status(inviteStatus || 500).json({
        error: inviteStatus === 500 ? 'Unable to verify the creator invitation code.' : inviteErr.message
      });
    }

    db.run(
      `INSERT INTO creator_applications
        (wallet_address, x_url, youtube_url, tiktok_url, instagram_url, twitch_url, discord_url, website_url,
         community_size, community_description, creator_motivation, status, updated_at, reviewed_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', CURRENT_TIMESTAMP, NULL)
       ON CONFLICT(wallet_address) DO UPDATE SET
         x_url = excluded.x_url,
         youtube_url = excluded.youtube_url,
         tiktok_url = excluded.tiktok_url,
         instagram_url = excluded.instagram_url,
         twitch_url = excluded.twitch_url,
         discord_url = excluded.discord_url,
         website_url = excluded.website_url,
         community_size = excluded.community_size,
         community_description = excluded.community_description,
         creator_motivation = excluded.creator_motivation,
         status = 'PENDING',
         updated_at = CURRENT_TIMESTAMP,
         reviewed_at = NULL`,
      [wallet, ...linkFields.map(field => links[field]), communitySize, communityDescription, creatorMotivation],
      err => {
        if (err) return res.status(500).json({ error: 'Unable to save creator application.' });
        if (!officerWallet) return res.json({ success: true, status: 'PENDING' });
        assignBusinessDevelopmentCreatorFromInvite(wallet, officerWallet, (assignmentErr, assignmentStatus) => {
          if (assignmentErr) {
            return res.status(assignmentStatus || 500).json({
              error: assignmentStatus === 409
                ? 'Application saved, but this wallet already has a different Business Development contact.'
                : 'Application saved, but the Business Development invitation could not be recorded.'
            });
          }
          res.json({ success: true, status: 'PENDING', business_development_contact_assigned: true });
        });
      }
    );
  });
});

app.post('/api/admin/creator-applications/list', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  db.all(
    `SELECT ca.*, u.username, COALESCE(u.level_one_pct_override, rs.level_one_pct, 2) AS referral_pct
     FROM creator_applications ca
     LEFT JOIN users u ON LOWER(u.wallet_address) = LOWER(ca.wallet_address)
     LEFT JOIN referral_settings rs ON rs.id = 1
     ORDER BY CASE ca.status WHEN 'PENDING' THEN 0 WHEN 'APPROVED' THEN 1 ELSE 2 END,
              ca.updated_at DESC
     LIMIT 200`,
    [],
    (err, applications) => {
      if (err) return res.status(500).json({ error: 'Unable to load creator applications.' });
      res.json({ applications: applications || [] });
    }
  );
});

app.post('/api/admin/creator-applications/action', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  const wallet = req.body?.user_wallet;
  const action = req.body?.action;
  const referralPct = Number(req.body?.referral_pct);
  if (typeof wallet !== 'string' || !normalizeWalletAddress(wallet) || !['APPROVE', 'REJECT'].includes(action)) {
    return res.status(400).json({ error: 'Choose a valid creator application and approval action.' });
  }
  if (action === 'APPROVE' && (!Number.isFinite(referralPct) || referralPct < 0 || referralPct > 100)) {
    return res.status(400).json({ error: 'Choose a referral bonus from 0% to 100%.' });
  }

  const normalizedPct = Math.round(referralPct * 100) / 100;
  const rollback = (status, error) => db.run('ROLLBACK', () => res.status(status).json({ error }));
  db.serialize(() => {
    db.run('BEGIN IMMEDIATE', beginErr => {
      if (beginErr) return res.status(500).json({ error: 'Unable to start creator application review.' });
      db.get(
        'SELECT wallet_address FROM creator_applications WHERE LOWER(wallet_address) = LOWER(?)',
        [wallet],
        (findErr, application) => {
          if (findErr) return rollback(500, 'Unable to load creator application.');
          if (!application) return rollback(404, 'Creator application not found.');
          const status = action === 'APPROVE' ? 'APPROVED' : 'REJECTED';
          db.run(
            'UPDATE creator_applications SET status = ?, updated_at = CURRENT_TIMESTAMP, reviewed_at = CURRENT_TIMESTAMP WHERE LOWER(wallet_address) = LOWER(?)',
            [status, wallet],
            updateErr => {
              if (updateErr) return rollback(500, 'Unable to update creator application status.');
              const finish = () => db.run('COMMIT', commitErr => {
                if (commitErr) return rollback(500, 'Unable to save creator application review.');
                res.json({ success: true, status, referral_pct: action === 'APPROVE' ? normalizedPct : 2 });
              });
              const rate = action === 'APPROVE' ? normalizedPct : 2;
              if (action === 'REJECT') {
                return db.run(
                  'UPDATE users SET referral_pct = 2, level_one_pct_override = NULL WHERE LOWER(wallet_address) = LOWER(?)',
                  [application.wallet_address],
                  rateErr => rateErr
                    ? rollback(500, 'Unable to reset creator referral bonus.')
                    : finish()
                );
              }
              db.run(
                `INSERT INTO users (wallet_address, referral_pct, level_one_pct_override)
                 SELECT ?, ?, ? WHERE NOT EXISTS (
                   SELECT 1 FROM users WHERE LOWER(wallet_address) = LOWER(?)
                 )`,
                [application.wallet_address, rate, rate, application.wallet_address],
                insertErr => {
                  if (insertErr) return rollback(500, 'Unable to assign creator referral bonus.');
                  db.run(
                    'UPDATE users SET referral_pct = ?, level_one_pct_override = ? WHERE LOWER(wallet_address) = LOWER(?)',
                    [rate, rate, application.wallet_address],
                    rateErr => rateErr
                      ? rollback(500, 'Unable to assign creator referral bonus.')
                      : finish()
                  );
                }
              );
            }
          );
        }
      );
    });
  });
});

app.post('/api/promo/claim', sensitiveLimiter, requireWalletSession, (req, res) => {
  const code = typeof req.body?.code === 'string' ? req.body.code.trim().toUpperCase() : '';
  if (!/^FREE-[A-F0-9]{20}$/.test(code)) {
    return res.status(400).json({ error: 'Enter a valid free account code.' });
  }

  const rollback = (status, error) => db.run('ROLLBACK', () => res.status(status).json({ error }));
  db.serialize(() => {
    db.run('BEGIN IMMEDIATE', (beginErr) => {
      if (beginErr) return res.status(500).json({ error: 'Unable to start code redemption.' });
      db.get(
        `SELECT c.plan_id, c.claimed_by, c.claimed_at, p.name AS plan_name,
                p.simulated_capital
         FROM promo_codes c JOIN plans p ON p.id = c.plan_id
         WHERE c.code = ?`,
        [code],
        (codeErr, promo) => {
          if (codeErr) return rollback(500, 'Unable to check this free account code.');
          if (!promo) return rollback(404, 'Free account code not found.');
          if (promo.claimed_at || promo.claimed_by) return rollback(409, 'This free account code has already been claimed.');

          db.get(
            'SELECT wallet_address FROM users WHERE LOWER(wallet_address) = LOWER(?)',
            [req.walletAddress],
            (userErr, user) => {
              if (userErr) return rollback(500, 'Unable to prepare your account.');
              const walletAddress = user?.wallet_address || req.walletAddress;
              const createAccount = () => {
                const accountId = `acc_${crypto.randomBytes(8).toString('hex')}`;
                db.run(
                  `UPDATE promo_codes SET claimed_by = ?, claimed_at = CURRENT_TIMESTAMP
                   WHERE code = ? AND claimed_at IS NULL AND claimed_by IS NULL`,
                  [walletAddress, code],
                  function(claimErr) {
                    if (claimErr) return rollback(500, 'Unable to claim this free account code.');
                    if (this.changes !== 1) return rollback(409, 'This free account code has already been claimed.');
                    db.run(
                      `INSERT INTO accounts (id, wallet_address, plan_id, initial_balance, current_balance,
                         current_equity, high_water_mark, daily_starting_balance, risk_day, status)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE')`,
                      [
                        accountId, walletAddress, promo.plan_id, promo.simulated_capital,
                        promo.simulated_capital, promo.simulated_capital, promo.simulated_capital,
                        promo.simulated_capital, new Date().toISOString().slice(0, 10)
                      ],
                      (accountErr) => {
                        if (accountErr) return rollback(500, 'Unable to provision the free account.');
                        db.run('COMMIT', (commitErr) => {
                          if (commitErr) return rollback(500, 'Unable to commit free account provisioning.');
                          res.json({
                            success: true,
                            account_id: accountId,
                            plan_name: promo.plan_name,
                            message: 'Free account provisioned successfully.'
                          });
                        });
                      }
                    );
                  }
                );
              };

              if (user) return createAccount();
              db.run(
                'INSERT INTO users (wallet_address) VALUES (?)',
                [walletAddress],
                (insertUserErr) => {
                  if (insertUserErr) return rollback(500, 'Unable to prepare your account.');
                  createAccount();
                }
              );
            }
          );
        }
      );
    });
  });
});

function attachTicketMessages(tickets, callback) {
  if (!tickets.length) return callback(null, tickets);
  const ids = tickets.map(ticket => ticket.id);
  const placeholders = ids.map(() => '?').join(',');
  db.all(
    `SELECT id, ticket_id, author_role, author_name, body, created_at
     FROM support_ticket_messages WHERE ticket_id IN (${placeholders})
     ORDER BY created_at, id`,
    ids,
    (err, messages) => {
      if (err) return callback(err);
      const grouped = new Map(tickets.map(ticket => [ticket.id, []]));
      for (const message of messages || []) grouped.get(message.ticket_id)?.push(message);
      for (const ticket of tickets) ticket.messages = grouped.get(ticket.id) || [];
      callback(null, tickets);
    }
  );
}

app.get('/api/user/tickets', requireWalletSession, (req, res) => {
  const wallet = req.query.wallet;
  if (typeof wallet !== 'string' || normalizeWalletAddress(wallet) !== req.walletAddress) {
    return res.status(403).json({ error: 'Wallet session does not match the requested support tickets.' });
  }
  db.all(
    `SELECT t.*, p.name AS plan_name
     FROM support_tickets t
     LEFT JOIN accounts a ON a.id = t.account_id
     LEFT JOIN plans p ON p.id = a.plan_id
     WHERE LOWER(t.wallet_address) = LOWER(?)
     ORDER BY t.updated_at DESC, t.created_at DESC LIMIT 100`,
    [wallet],
    (err, tickets) => {
      if (err) return res.status(500).json({ error: 'Unable to load support tickets.' });
      attachTicketMessages(tickets || [], (messagesErr, results) => {
        if (messagesErr) return res.status(500).json({ error: 'Unable to load ticket replies.' });
        res.json({ tickets: results });
      });
    }
  );
});

app.post('/api/user/tickets', sensitiveLimiter, requireWalletSession, (req, res) => {
  const accountId = typeof req.body?.account_id === 'string' && req.body.account_id ? req.body.account_id : null;
  const subject = typeof req.body?.subject === 'string' ? req.body.subject.trim() : '';
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  if (subject.length < 5 || subject.length > 120 || message.length < 10 || message.length > 5000) {
    return res.status(400).json({ error: 'Enter a subject (5–120 characters) and issue details (10–5,000 characters).' });
  }

  const createTicket = (username) => {
    const ticketId = `ticket_${crypto.randomBytes(8).toString('hex')}`;
    db.serialize(() => {
      db.run('BEGIN IMMEDIATE', (beginErr) => {
        if (beginErr) return res.status(500).json({ error: 'Unable to start support ticket.' });
        const rollback = (error) => db.run('ROLLBACK', () => res.status(500).json({ error }));
        db.run(
          `INSERT INTO support_tickets (id, wallet_address, account_id, subject, status)
           VALUES (?, ?, ?, ?, 'OPEN')`,
          [ticketId, req.walletAddress, accountId, subject],
          (ticketErr) => {
            if (ticketErr) return rollback('Unable to create support ticket.');
            db.run(
              `INSERT INTO support_ticket_messages (ticket_id, author_role, author_name, body)
               VALUES (?, 'USER', ?, ?)`,
              [ticketId, username || `${req.walletAddress.slice(0, 6)}…${req.walletAddress.slice(-4)}`, message],
              (messageErr) => {
                if (messageErr) return rollback('Unable to save the initial ticket message.');
                db.run('COMMIT', (commitErr) => {
                  if (commitErr) return rollback('Unable to commit support ticket.');
                  res.status(201).json({ success: true, ticket_id: ticketId });
                });
              }
            );
          }
        );
      });
    });
  };

  const verifyAccount = (done) => {
    if (!accountId) return done(null, null);
    db.get(
      `SELECT id FROM accounts WHERE id = ? AND LOWER(wallet_address) = LOWER(?)`,
      [accountId, req.walletAddress],
      (err, account) => {
        if (err) return res.status(500).json({ error: 'Unable to verify the selected account.' });
        if (!account) return res.status(403).json({ error: 'The selected account does not belong to this wallet.' });
        done(null, account);
      }
    );
  };
  verifyAccount(() => {
    db.get('SELECT username FROM users WHERE LOWER(wallet_address) = LOWER(?)', [req.walletAddress], (userErr, user) => {
      if (userErr) return res.status(500).json({ error: 'Unable to load profile for support ticket.' });
      createTicket(user?.username);
    });
  });
});

app.post('/api/user/tickets/:ticketId/reply', sensitiveLimiter, requireWalletSession, (req, res) => {
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  if (message.length < 1 || message.length > 5000) {
    return res.status(400).json({ error: 'Ticket replies must be between 1 and 5,000 characters.' });
  }
  db.get(
    `SELECT t.id, t.status, u.username FROM support_tickets t
     LEFT JOIN users u ON LOWER(u.wallet_address) = LOWER(t.wallet_address)
     WHERE t.id = ? AND LOWER(t.wallet_address) = LOWER(?)`,
    [req.params.ticketId, req.walletAddress],
    (err, ticket) => {
      if (err) return res.status(500).json({ error: 'Unable to load support ticket.' });
      if (!ticket) return res.status(404).json({ error: 'Support ticket not found.' });
      if (ticket.status === 'CLOSED') return res.status(409).json({ error: 'Closed tickets cannot be replied to.' });
      db.serialize(() => {
        db.run('BEGIN IMMEDIATE', (beginErr) => {
          if (beginErr) return res.status(500).json({ error: 'Unable to start ticket reply.' });
          const rollback = (error) => db.run('ROLLBACK', () => res.status(500).json({ error }));
          db.run(
            `INSERT INTO support_ticket_messages (ticket_id, author_role, author_name, body)
             VALUES (?, 'USER', ?, ?)`,
            [ticket.id, ticket.username || `${req.walletAddress.slice(0, 6)}…${req.walletAddress.slice(-4)}`, message],
            (insertErr) => {
              if (insertErr) return rollback('Unable to save ticket reply.');
              db.run(
                `UPDATE support_tickets SET status = 'OPEN', updated_at = CURRENT_TIMESTAMP
                 WHERE id = ? AND status != 'CLOSED'`,
                [ticket.id],
                function(updateErr) {
                  if (updateErr) return rollback('Unable to update ticket status.');
                  if (this.changes !== 1) {
                    return db.run('ROLLBACK', () => res.status(409).json({ error: 'Closed tickets cannot be replied to.' }));
                  }
                  db.run('COMMIT', (commitErr) => {
                    if (commitErr) return rollback('Unable to commit ticket reply.');
                    res.json({ success: true, status: 'OPEN' });
                  });
                }
              );
            }
          );
        });
      });
    }
  );
});

app.get('/api/user/review', requireWalletSession, (req, res) => {
  const wallet = req.query.wallet;
  if (typeof wallet !== 'string' || normalizeWalletAddress(wallet) !== req.walletAddress) {
    return res.status(403).json({ error: 'Wallet session does not match the requested review.' });
  }
  db.all(
    `SELECT a.id AS account_id, a.created_at AS account_created_at, p.name AS plan_name,
            r.username, r.rating, r.comment, r.published, r.created_at, r.updated_at
     FROM accounts a
    LEFT JOIN plans p ON p.id = a.plan_id
    LEFT JOIN user_reviews r ON r.account_id = a.id AND LOWER(r.wallet_address) = LOWER(a.wallet_address)
    WHERE LOWER(a.wallet_address) = LOWER(?)
    ORDER BY a.created_at, a.id`,
    [wallet],
    (err, accounts) => {
      if (err) return res.status(500).json({ error: 'Unable to load your eligible review accounts.' });
      res.json({ accounts: accounts || [] });
    }
  );
});

app.post('/api/user/reviews', sensitiveLimiter, requireWalletSession, (req, res) => {
  const accountId = typeof req.body?.account_id === 'string' ? req.body.account_id.trim() : '';
  const rating = Number(req.body?.rating);
  const comment = typeof req.body?.comment === 'string' ? req.body.comment.trim() : '';
  if (!accountId || !Number.isInteger(rating) || rating < 1 || rating > 5 || comment.length < 10 || comment.length > 1500) {
    return res.status(400).json({ error: 'Select an account assigned to your wallet, choose 1–5 stars, and enter a review between 10 and 1,500 characters.' });
  }
  db.get('SELECT username FROM users WHERE LOWER(wallet_address) = LOWER(?)', [req.walletAddress], (err, user) => {
    if (err) return res.status(500).json({ error: 'Unable to load your profile.' });
    if (!user?.username) return res.status(400).json({ error: 'Create a profile username before submitting a review.' });
    db.get(
      `SELECT a.id FROM accounts a
       WHERE a.id = ? AND LOWER(a.wallet_address) = LOWER(?)`,
      [accountId, req.walletAddress],
      (accountErr, account) => {
        if (accountErr) return res.status(500).json({ error: 'Unable to verify account ownership.' });
        if (!account) return res.status(403).json({ error: 'Reviews are available only for accounts assigned to this wallet.' });
        db.get(
          `SELECT xp_reward, points_reward FROM battlepass_tasks
           WHERE task_type = 'PLATFORM_REVIEW' AND is_builtin = 1 AND active = 1`,
          [],
          (taskErr, task) => {
            if (taskErr) return res.status(500).json({ error: 'Unable to load the BlastrrPass review reward.' });
            if (!task) return res.status(503).json({ error: 'The BlastrrPass review reward is temporarily unavailable.' });
            db.serialize(() => {
              db.run('BEGIN IMMEDIATE', beginErr => {
                if (beginErr) return res.status(500).json({ error: 'Unable to start review submission.' });
                const rollback = (status, error) => db.run('ROLLBACK', () => res.status(status).json({ error }));
                db.run(
                  `INSERT INTO user_reviews (account_id, wallet_address, username, rating, comment, published, moderation_status)
                   VALUES (?, ?, ?, ?, ?, 0, 'PENDING')
                   ON CONFLICT(account_id) DO UPDATE SET username = excluded.username,
                     rating = excluded.rating, comment = excluded.comment, published = 0,
                     moderation_status = 'PENDING', updated_at = CURRENT_TIMESTAMP
                   WHERE LOWER(user_reviews.wallet_address) = LOWER(excluded.wallet_address)`,
                  [accountId, req.walletAddress, user.username, rating, comment],
                  function(saveErr) {
                    if (saveErr) return rollback(500, 'Unable to save your review.');
                    if (this.changes !== 1) return rollback(403, 'This account review belongs to another wallet.');
                    db.run(
                      `INSERT OR IGNORE INTO battlepass_events
                       (id, wallet_address, event_type, reference_id, xp, points)
                       VALUES (?, ?, 'PLATFORM_REVIEW', ?, ?, ?)`,
                      [
                        `bpe_${crypto.randomBytes(10).toString('hex')}`,
                        req.walletAddress,
                        req.walletAddress,
                        task.xp_reward,
                        task.points_reward
                      ],
                      function(eventErr) {
                        if (eventErr) return rollback(500, 'Unable to record the BlastrrPass review reward.');
                        const rewardApplied = this.changes === 1;
                        const finish = () => db.run('COMMIT', commitErr => {
                          if (commitErr) return rollback(500, 'Unable to complete review submission.');
                          res.json({
                            success: true,
                            message: rewardApplied
                              ? `Review saved for admin review. Your one-time BlastrrPass reward of ${task.xp_reward} XP and ${task.points_reward} points was applied.`
                              : 'Review saved and sent to the admin team for review. Your one-time BlastrrPass reward was already earned.',
                            xp_awarded: rewardApplied ? Number(task.xp_reward) : 0,
                            points_awarded: rewardApplied ? Number(task.points_reward) : 0
                          });
                        });
                        if (!rewardApplied) return finish();
                        db.run(
                          `INSERT OR IGNORE INTO battlepass_users (wallet_address) VALUES (?)`,
                          [req.walletAddress],
                          insertErr => {
                            if (insertErr) return rollback(500, 'Unable to prepare your BlastrrPass balance.');
                            db.run(
                              `UPDATE battlepass_users
                               SET xp = xp + ?, points = points + ?, updated_at = CURRENT_TIMESTAMP
                               WHERE LOWER(wallet_address) = LOWER(?)`,
                              [task.xp_reward, task.points_reward, req.walletAddress],
                              balanceErr => {
                                if (balanceErr) return rollback(500, 'Unable to apply your BlastrrPass reward.');
                                finish();
                              }
                            );
                          }
                        );
                      }
                    );
                  }
                );
              });
            });
          }
        );
      }
    );
  });
});

app.get('/api/reviews', (req, res) => {
  db.all(
    `SELECT username, rating, comment, updated_at
     FROM user_reviews WHERE published = 1
     ORDER BY updated_at DESC LIMIT 12`,
    [],
    (err, reviews) => {
      if (err) return res.status(500).json({ error: 'Unable to load published reviews.' });
      res.json({ reviews: reviews || [] });
    }
  );
});

function loadAdminTickets(req, res) {
  const authorWalletMismatch = req.walletType === 'SOLANA'
    ? `COALESCE(last_message.author_wallet, '') != ?`
    : `COALESCE(last_message.author_wallet, '') != LOWER(?)`;
  const readWalletPredicate = req.walletType === 'SOLANA'
    ? 'read_state.admin_wallet = ?'
    : 'LOWER(read_state.admin_wallet) = LOWER(?)';
  db.all(
    `SELECT t.*, u.username, a.plan_id, p.name AS plan_name,
            last_message.id AS last_message_id,
            CASE WHEN COALESCE(last_message.id, 0) > COALESCE(read_state.last_read_message_id, 0)
              AND (last_message.author_role = 'USER'
                OR ${authorWalletMismatch})
              THEN 1 ELSE 0 END AS is_unread
     FROM support_tickets t
     LEFT JOIN users u ON LOWER(u.wallet_address) = LOWER(t.wallet_address)
     LEFT JOIN accounts a ON a.id = t.account_id
     LEFT JOIN plans p ON p.id = a.plan_id
     LEFT JOIN (
       SELECT ticket_id, MAX(id) AS latest_message_id
       FROM support_ticket_messages GROUP BY ticket_id
     ) latest ON latest.ticket_id = t.id
     LEFT JOIN support_ticket_messages last_message ON last_message.id = latest.latest_message_id
     LEFT JOIN support_ticket_admin_reads read_state
       ON read_state.ticket_id = t.id AND ${readWalletPredicate}
     ORDER BY is_unread DESC,
       CASE t.status WHEN 'OPEN' THEN 0 WHEN 'NEEDS_INFO' THEN 1 ELSE 2 END,
       t.updated_at DESC LIMIT 250`,
    [req.walletAddress, req.walletAddress],
    (err, tickets) => {
      if (err) return res.status(500).json({ error: 'Unable to load support tickets.' });
      attachTicketMessages(tickets || [], (messagesErr, results) => {
        if (messagesErr) return res.status(500).json({ error: 'Unable to load ticket replies.' });
        res.json({ tickets: results });
      });
    }
  );
}

app.get('/api/admin/tickets', requireWalletSession, requireAdminSession, loadAdminTickets);
app.post('/api/admin/tickets', sensitiveLimiter, requireTradeSignature, requireAdminWallet, loadAdminTickets);

app.post('/api/admin/tickets/read', requireWalletSession, requireAdminSession, (req, res) => {
  const ticketId = typeof req.body?.ticket_id === 'string' ? req.body.ticket_id : '';
  if (!ticketId) return res.status(400).json({ error: 'A support ticket is required.' });
  db.get('SELECT id FROM support_tickets WHERE id = ?', [ticketId], (ticketErr, ticket) => {
    if (ticketErr) return res.status(500).json({ error: 'Unable to load support ticket.' });
    if (!ticket) return res.status(404).json({ error: 'Support ticket not found.' });
    db.get(
      'SELECT COALESCE(MAX(id), 0) AS last_read_message_id FROM support_ticket_messages WHERE ticket_id = ?',
      [ticket.id],
      (messageErr, row) => {
        if (messageErr) return res.status(500).json({ error: 'Unable to update ticket read state.' });
        db.run(
          `INSERT INTO support_ticket_admin_reads
           (ticket_id, admin_wallet, last_read_message_id, updated_at)
           VALUES (?, ?, ?, CURRENT_TIMESTAMP)
           ON CONFLICT(ticket_id, admin_wallet) DO UPDATE SET
             last_read_message_id = excluded.last_read_message_id,
             updated_at = CURRENT_TIMESTAMP`,
          [ticket.id, req.walletType === 'SOLANA' ? req.walletAddress : req.walletAddress.toLowerCase(), row.last_read_message_id],
          saveErr => {
            if (saveErr) return res.status(500).json({ error: 'Unable to update ticket read state.' });
            res.json({ success: true, last_read_message_id: row.last_read_message_id });
          }
        );
      }
    );
  });
});

app.get('/api/staff/tickets', requireWalletSession, requireSupportStaff, (req, res) => {
  const staffWalletPredicate = req.walletType === 'SOLANA'
    ? 't.assigned_staff_wallet = ?'
    : 'LOWER(t.assigned_staff_wallet) = LOWER(?)';
  db.all(
    `SELECT t.*, u.username, a.plan_id, p.name AS plan_name
     FROM support_tickets t
     LEFT JOIN users u ON LOWER(u.wallet_address) = LOWER(t.wallet_address)
     LEFT JOIN accounts a ON a.id = t.account_id
     LEFT JOIN plans p ON p.id = a.plan_id
     WHERE t.status != 'CLOSED'
       AND (t.assigned_staff_wallet IS NULL OR ${staffWalletPredicate})
     ORDER BY CASE t.status WHEN 'OPEN' THEN 0 ELSE 1 END, t.updated_at DESC LIMIT 250`,
    [req.walletAddress],
    (err, tickets) => {
      if (err) return res.status(500).json({ error: 'Unable to load support tickets.' });
      attachTicketMessages(tickets || [], (messagesErr, results) => {
        if (messagesErr) return res.status(500).json({ error: 'Unable to load ticket replies.' });
        res.json({ tickets: results });
      });
    }
  );
});

app.post('/api/staff/tickets/accept', sensitiveLimiter, requireWalletSession, requireSupportStaff, (req, res) => {
  const ticketId = typeof req.body?.ticket_id === 'string' ? req.body.ticket_id : '';
  if (!ticketId) return res.status(400).json({ error: 'A support ticket is required.' });
  db.run(
    `UPDATE support_tickets
     SET assigned_staff_wallet = ?, assigned_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
     WHERE id = ? AND status != 'CLOSED' AND assigned_staff_wallet IS NULL`,
    [req.walletAddress, ticketId],
    function(acceptErr) {
      if (acceptErr) return res.status(500).json({ error: 'Unable to accept support ticket.' });
      if (this.changes === 1) return res.json({ success: true, assigned_staff_wallet: req.walletAddress });
      const staffWalletPredicate = req.walletType === 'SOLANA'
        ? 'assigned_staff_wallet = ?'
        : 'LOWER(assigned_staff_wallet) = LOWER(?)';
      db.get(
        `SELECT status, assigned_staff_wallet,
                CASE WHEN ${staffWalletPredicate} THEN 1 ELSE 0 END AS assigned_to_current_staff
         FROM support_tickets WHERE id = ?`,
        [req.walletAddress, ticketId],
        (ticketErr, ticket) => {
          if (ticketErr) return res.status(500).json({ error: 'Unable to verify ticket assignment.' });
          if (!ticket) return res.status(404).json({ error: 'Support ticket not found.' });
          if (ticket.status === 'CLOSED') return res.status(409).json({ error: 'This ticket is already closed.' });
          if (ticket.assigned_to_current_staff) {
            return res.json({ success: true, assigned_staff_wallet: ticket.assigned_staff_wallet });
          }
          res.status(409).json({ error: 'Another support agent has already accepted this ticket.' });
        }
      );
    }
  );
});

app.post('/api/staff/tickets/action', sensitiveLimiter, requireWalletSession, requireSupportStaff, (req, res) => {
  const ticketId = typeof req.body?.ticket_id === 'string' ? req.body.ticket_id : '';
  const action = req.body?.action;
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  if (!ticketId || !['REPLY', 'CLOSE'].includes(action) ||
      (action === 'REPLY' && (message.length < 1 || message.length > 5000)) ||
      (action === 'CLOSE' && message.length > 5000)) {
    return res.status(400).json({ error: 'A ticket, valid action, and reply within 5,000 characters are required.' });
  }
  db.get('SELECT id, status, assigned_staff_wallet FROM support_tickets WHERE id = ?', [ticketId], (err, ticket) => {
    if (err) return res.status(500).json({ error: 'Unable to load support ticket.' });
    if (!ticket) return res.status(404).json({ error: 'Support ticket not found.' });
    if (ticket.status === 'CLOSED') return res.status(409).json({ error: 'This ticket is already closed.' });
    const assignedToCurrentStaff = req.walletType === 'SOLANA'
      ? ticket.assigned_staff_wallet === req.walletAddress
      : String(ticket.assigned_staff_wallet || '').toLowerCase() === String(req.walletAddress || '').toLowerCase();
    if (!assignedToCurrentStaff) {
      return res.status(409).json({ error: 'Accept this ticket before replying or closing it.' });
    }
    db.serialize(() => {
      db.run('BEGIN IMMEDIATE', beginErr => {
        if (beginErr) return res.status(500).json({ error: 'Unable to start ticket update.' });
        const rollback = (status, error) => db.run('ROLLBACK', () => res.status(status).json({ error }));
        const updateStatus = () => db.run(
          `UPDATE support_tickets SET status = ?, updated_at = CURRENT_TIMESTAMP
           WHERE id = ? AND status != 'CLOSED'`,
          [action === 'CLOSE' ? 'CLOSED' : 'NEEDS_INFO', ticket.id],
          function(updateErr) {
            if (updateErr) return rollback(500, 'Unable to update ticket status.');
            if (this.changes !== 1) return rollback(409, 'This ticket is already closed.');
            db.run('COMMIT', commitErr => {
              if (commitErr) return rollback(500, 'Unable to commit ticket update.');
              res.json({ success: true, status: action === 'CLOSE' ? 'CLOSED' : 'NEEDS_INFO' });
            });
          }
        );
        if (action === 'CLOSE') return updateStatus();
        db.run(
          `INSERT INTO support_ticket_messages
           (ticket_id, author_role, author_name, body, author_wallet)
           VALUES (?, 'ADMIN', 'Support Staff', ?, ?)`,
          [ticket.id, message, req.walletAddress],
          insertErr => insertErr
            ? rollback(500, 'Unable to save support reply.')
            : updateStatus()
        );
      });
    });
  });
});

app.get('/api/admin/support-staff', requireWalletSession, requireAdminSession, (req, res) => {
  db.all(
    `SELECT wallet_address, role, created_by, created_at, updated_by, updated_at
     FROM support_staff WHERE active = 1 ORDER BY created_at DESC`,
    [],
    (err, staff) => {
      if (err) return res.status(500).json({ error: 'Unable to load support staff.' });
      res.json({ staff: staff || [] });
    }
  );
});

app.post('/api/admin/support-staff/action', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  const wallet = typeof req.body?.staff_wallet === 'string' ? req.body.staff_wallet.trim() : '';
  const normalizedWallet = normalizeWalletAddress(wallet);
  const action = req.body?.action;
  if (!normalizedWallet || !['ADD', 'REMOVE'].includes(action) ||
      (action === 'ADD' && req.body?.role !== 'SUPPORT')) {
    return res.status(400).json({ error: 'A valid wallet and the Support role are required.' });
  }
  db.serialize(() => {
    db.run('BEGIN IMMEDIATE', beginErr => {
      if (beginErr) return res.status(500).json({ error: 'Unable to start support staff update.' });
      const rollback = (status, error) => db.run('ROLLBACK', () => res.status(status).json({ error }));
      const persistAudit = () => db.run(
        'INSERT INTO support_staff_events (wallet_address, admin_wallet, action) VALUES (?, ?, ?)',
        [normalizedWallet, req.walletAddress, action],
        auditErr => {
          if (auditErr) return rollback(500, 'Unable to record support staff audit event.');
          db.run('COMMIT', commitErr => {
            if (commitErr) return rollback(500, 'Unable to finish support staff update.');
            res.json({ success: true, active: action === 'ADD' });
          });
        }
      );
      if (action === 'ADD') {
        return db.run(
          `INSERT INTO support_staff (wallet_address, role, active, created_by, created_at, updated_by, updated_at)
           VALUES (?, 'SUPPORT', 1, ?, CURRENT_TIMESTAMP, ?, CURRENT_TIMESTAMP)
           ON CONFLICT(wallet_address) DO UPDATE SET role = 'SUPPORT', active = 1,
             updated_by = excluded.updated_by, updated_at = CURRENT_TIMESTAMP`,
          [normalizedWallet, req.walletAddress, req.walletAddress],
          function(saveErr) {
            if (saveErr) return rollback(500, 'Unable to add support staff wallet.');
            persistAudit();
          }
        );
      }
      db.run(
        `UPDATE support_staff SET active = 0, updated_by = ?, updated_at = CURRENT_TIMESTAMP
         WHERE ${getWalletType(normalizedWallet) === 'SOLANA' ? 'wallet_address = ?' : 'LOWER(wallet_address) = LOWER(?)'}
           AND active = 1`,
        [req.walletAddress, normalizedWallet],
        function(removeErr) {
          if (removeErr) return rollback(500, 'Unable to remove support staff wallet.');
          if (this.changes !== 1) return rollback(404, 'Active support staff wallet not found.');
          db.run(
            `UPDATE support_tickets SET assigned_staff_wallet = NULL, assigned_at = NULL,
               updated_at = CURRENT_TIMESTAMP
             WHERE ${getWalletType(normalizedWallet) === 'SOLANA' ? 'assigned_staff_wallet = ?' : 'LOWER(assigned_staff_wallet) = LOWER(?)'}
               AND status != 'CLOSED'`,
            [normalizedWallet],
            releaseErr => releaseErr
              ? rollback(500, 'Unable to release tickets assigned to the removed support wallet.')
              : persistAudit()
          );
        }
      );
    });
  });
});

app.get('/api/admin/staff-roles', requireWalletSession, requireAdminSession, (req, res) => {
  db.all(
    `SELECT r.id, r.name, r.created_at, r.updated_at, v.view_key
     FROM custom_staff_roles r
     LEFT JOIN custom_staff_role_views v ON v.role_id = r.id
     WHERE r.active = 1 ORDER BY r.name COLLATE NOCASE, v.view_key`,
    [],
    (rolesErr, rows) => {
      if (rolesErr) return res.status(500).json({ error: 'Unable to load custom staff roles.' });
      const customRoles = new Map();
      for (const row of rows || []) {
        if (!customRoles.has(row.id)) {
          customRoles.set(row.id, {
            id: row.id,
            key: `CUSTOM:${row.id}`,
            name: row.name,
            built_in: false,
            views: []
          });
        }
        if (row.view_key) customRoles.get(row.id).views.push(row.view_key);
      }
      db.all(
        `SELECT wallet_address, 'SUPPORT' AS role_key, 'Support' AS role_name, created_at
         FROM support_staff WHERE active = 1
         UNION ALL
         SELECT wallet_address,
                CASE WHEN is_intern = 1 THEN 'BUSINESS_DEVELOPMENT_INTERN' ELSE 'BUSINESS_DEVELOPMENT' END AS role_key,
                CASE WHEN is_intern = 1 THEN 'Business Development Intern' ELSE 'Business Development' END AS role_name,
                created_at
         FROM business_development_staff WHERE active = 1
         UNION ALL
         SELECT a.wallet_address, 'CUSTOM:' || r.id AS role_key, r.name AS role_name, a.created_at
         FROM custom_staff_assignments a
         JOIN custom_staff_roles r ON r.id = a.role_id AND r.active = 1
         WHERE a.active = 1
         ORDER BY role_name COLLATE NOCASE, wallet_address`,
        [],
        (assignmentsErr, assignments) => {
          if (assignmentsErr) return res.status(500).json({ error: 'Unable to load staff role assignments.' });
          res.json({
            roles: [
              { key: 'SUPPORT', name: 'Support', built_in: true, views: ['support_tickets', 'support_reviews'] },
              { key: 'BUSINESS_DEVELOPMENT', name: 'Business Development', built_in: true, views: ['business_development'] },
              { key: 'BUSINESS_DEVELOPMENT_INTERN', name: 'Business Development Intern', built_in: true, views: ['business_development'] },
              ...customRoles.values()
            ],
            assignments: assignments || []
          });
        }
      );
    }
  );
});

app.post('/api/admin/staff-roles/action', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  const action = req.body?.action;
  const roleId = Number(req.body?.role_id);
  const hasRoleId = req.body?.role_id !== undefined && req.body?.role_id !== null && req.body?.role_id !== '';
  const wallet = typeof req.body?.staff_wallet === 'string'
    ? normalizeWalletAddress(req.body.staff_wallet.trim())
    : '';
  const roleKey = typeof req.body?.role_key === 'string' ? req.body.role_key : '';
  const finish = (status, error) => res.status(status).json({ error });
  const runTransaction = work => db.serialize(() => {
    db.run('BEGIN IMMEDIATE', beginErr => {
      if (beginErr) return finish(500, 'Unable to start staff role update.');
      const rollback = (status, error) => db.run('ROLLBACK', () => finish(status, error));
      work(rollback, () => db.run('COMMIT', commitErr => {
        if (commitErr) return rollback(500, 'Unable to finish staff role update.');
        res.json({ success: true });
      }));
    });
  });
  const saveRole = () => {
    if (hasRoleId && (!Number.isInteger(roleId) || roleId <= 0)) {
      return finish(400, 'Choose a valid custom role.');
    }
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const views = Array.isArray(req.body?.views)
      ? [...new Set(req.body.views.filter(view => typeof view === 'string'))]
      : [];
    if (!/^[A-Za-z][A-Za-z0-9 _-]{1,39}$/.test(name) ||
        ['support', 'business development', 'business development intern'].includes(name.toLowerCase()) ||
        views.length === 0 || views.some(view => !CUSTOM_STAFF_VIEW_KEYS.has(view))) {
      return finish(400, 'Enter a unique role name and select at least one supported workspace.');
    }
    runTransaction((rollback, commit) => {
      const saveViews = savedRoleId => db.run(
        'DELETE FROM custom_staff_role_views WHERE role_id = ?',
        [savedRoleId],
        deleteErr => {
          if (deleteErr) return rollback(500, 'Unable to update custom role workspaces.');
          let index = 0;
          const addNext = () => {
            if (index >= views.length) {
              return db.run(
                'INSERT INTO custom_staff_role_events (role_id, admin_wallet, action) VALUES (?, ?, ?)',
                [savedRoleId, req.walletAddress, roleId ? 'UPDATE_ROLE' : 'CREATE_ROLE'],
                auditErr => auditErr
                  ? rollback(500, 'Unable to record custom role changes.')
                  : commit()
              );
            }
            db.run(
              'INSERT INTO custom_staff_role_views (role_id, view_key) VALUES (?, ?)',
              [savedRoleId, views[index++]],
              insertErr => insertErr
                ? rollback(500, 'Unable to save custom role workspace.')
                : addNext()
            );
          };
          addNext();
        }
      );
      if (roleId) {
        return db.run(
          `UPDATE custom_staff_roles SET name = ?, updated_by = ?, updated_at = CURRENT_TIMESTAMP
           WHERE id = ? AND active = 1`,
          [name, req.walletAddress, roleId],
          function(updateErr) {
            if (updateErr) {
              return rollback(updateErr.code === 'SQLITE_CONSTRAINT' ? 409 : 500,
                updateErr.code === 'SQLITE_CONSTRAINT' ? 'A role with that name already exists.' : 'Unable to update custom role.');
            }
            if (this.changes !== 1) return rollback(404, 'Custom staff role not found.');
            saveViews(roleId);
          }
        );
      }
      db.run(
        'INSERT INTO custom_staff_roles (name, created_by, updated_by) VALUES (?, ?, ?)',
        [name, req.walletAddress, req.walletAddress],
        function(insertErr) {
          if (insertErr) {
            return rollback(insertErr.code === 'SQLITE_CONSTRAINT' ? 409 : 500,
              insertErr.code === 'SQLITE_CONSTRAINT' ? 'A role with that name already exists.' : 'Unable to create custom role.');
          }
          saveViews(this.lastID);
        }
      );
    });
  };
  const deleteRole = () => {
    if (!Number.isInteger(roleId) || roleId <= 0) return finish(400, 'Choose a valid custom role.');
    runTransaction((rollback, commit) => {
      db.get(
        'SELECT COUNT(*) AS assignment_count FROM custom_staff_assignments WHERE role_id = ? AND active = 1',
        [roleId],
        (countErr, row) => {
          if (countErr) return rollback(500, 'Unable to check custom role assignments.');
          if (Number(row?.assignment_count) > 0) return rollback(409, 'Remove all staff assignments before deleting this role.');
          db.run(
            `UPDATE custom_staff_roles SET active = 0, updated_by = ?, updated_at = CURRENT_TIMESTAMP
             WHERE id = ? AND active = 1`,
            [req.walletAddress, roleId],
            function(updateErr) {
              if (updateErr) return rollback(500, 'Unable to delete custom role.');
              if (this.changes !== 1) return rollback(404, 'Custom staff role not found.');
              db.run(
                'INSERT INTO custom_staff_role_events (role_id, admin_wallet, action) VALUES (?, ?, ?)',
                [roleId, req.walletAddress, 'REMOVE_ROLE'],
                auditErr => auditErr
                  ? rollback(500, 'Unable to record custom role removal.')
                  : commit()
              );
            }
          );
        }
      );
    });
  };
  const assignRole = () => {
    if (!wallet || !['SUPPORT', 'BUSINESS_DEVELOPMENT', 'BUSINESS_DEVELOPMENT_INTERN'].includes(roleKey) && !/^CUSTOM:[1-9]\d*$/.test(roleKey)) {
      return finish(400, 'Choose a valid staff wallet and role.');
    }
    const assignmentKey = roleKey;
    const customRoleId = roleKey.startsWith('CUSTOM:') ? Number(roleKey.slice(7)) : 0;
    runTransaction((rollback, commit) => {
      const checkExistingRoles = callback => db.all(
        `SELECT 'SUPPORT' AS role_key FROM support_staff
         WHERE LOWER(wallet_address) = LOWER(?) AND active = 1
         UNION ALL
         SELECT CASE WHEN is_intern = 1 THEN 'BUSINESS_DEVELOPMENT_INTERN' ELSE 'BUSINESS_DEVELOPMENT' END AS role_key
         FROM business_development_staff
         WHERE LOWER(wallet_address) = LOWER(?) AND active = 1
         UNION ALL
         SELECT 'CUSTOM:' || role_id AS role_key FROM custom_staff_assignments
         WHERE LOWER(wallet_address) = LOWER(?) AND active = 1`,
        [wallet, wallet, wallet],
        callback
      );
      const persist = () => {
        const saveAudit = () => db.run(
          'INSERT INTO custom_staff_role_events (role_id, wallet_address, admin_wallet, action) VALUES (?, ?, ?, ?)',
          [customRoleId || null, wallet, req.walletAddress, 'ASSIGN'],
          auditErr => auditErr
            ? rollback(500, 'Unable to record staff role assignment.')
            : commit()
        );
        if (roleKey === 'SUPPORT') {
          return db.run(
            `INSERT INTO support_staff (wallet_address, role, active, created_by, created_at, updated_by, updated_at)
             VALUES (?, 'SUPPORT', 1, ?, CURRENT_TIMESTAMP, ?, CURRENT_TIMESTAMP)
             ON CONFLICT(wallet_address) DO UPDATE SET active = 1, updated_by = excluded.updated_by, updated_at = CURRENT_TIMESTAMP`,
            [wallet, req.walletAddress, req.walletAddress],
            saveErr => saveErr
              ? rollback(500, 'Unable to assign Support access.')
              : db.run(
                'INSERT INTO support_staff_events (wallet_address, admin_wallet, action) VALUES (?, ?, ?)',
                [wallet, req.walletAddress, 'ADD'],
                auditErr => auditErr ? rollback(500, 'Unable to record Support role assignment.') : saveAudit()
              )
          );
        }
        if (roleKey === 'BUSINESS_DEVELOPMENT' || roleKey === 'BUSINESS_DEVELOPMENT_INTERN') {
          const isIntern = roleKey === 'BUSINESS_DEVELOPMENT_INTERN' ? 1 : 0;
          return db.run(
            `INSERT INTO business_development_staff (wallet_address, active, is_intern, created_by, created_at, updated_by, updated_at)
             VALUES (?, 1, ?, ?, CURRENT_TIMESTAMP, ?, CURRENT_TIMESTAMP)
             ON CONFLICT(wallet_address) DO UPDATE SET active = 1, is_intern = excluded.is_intern,
               updated_by = excluded.updated_by, updated_at = CURRENT_TIMESTAMP`,
            [wallet, isIntern, req.walletAddress, req.walletAddress],
            saveErr => saveErr
              ? rollback(500, 'Unable to assign Business Development access.')
              : db.run(
                'INSERT INTO business_development_staff_events (wallet_address, admin_wallet, action) VALUES (?, ?, ?)',
                [wallet, req.walletAddress, 'ADD'],
                auditErr => auditErr ? rollback(500, 'Unable to record Business Development role assignment.') : saveAudit()
              )
          );
        }
        db.run(
          `INSERT INTO custom_staff_assignments (wallet_address, role_id, active, assigned_by, created_at, updated_at)
           VALUES (?, ?, 1, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
           ON CONFLICT(wallet_address) DO UPDATE SET role_id = excluded.role_id, active = 1,
             assigned_by = excluded.assigned_by, updated_at = CURRENT_TIMESTAMP`,
          [wallet, customRoleId, req.walletAddress],
          saveErr => saveErr
            ? rollback(500, 'Unable to assign custom staff role.')
            : saveAudit()
        );
      };
      if (customRoleId) {
        return db.get(
          'SELECT id FROM custom_staff_roles WHERE id = ? AND active = 1',
          [customRoleId],
          (roleErr, role) => {
            if (roleErr) return rollback(500, 'Unable to verify custom staff role.');
            if (!role) return rollback(404, 'Custom staff role not found.');
            checkExistingRoles((existingErr, existing) => {
              if (existingErr) return rollback(500, 'Unable to check existing staff access.');
              if (existing?.some(item => item.role_key !== assignmentKey)) {
                return rollback(409, 'Remove the wallet’s current staff role before assigning another one.');
              }
              persist();
            });
          }
        );
      }
      checkExistingRoles((existingErr, existing) => {
        if (existingErr) return rollback(500, 'Unable to check existing staff access.');
        if (existing?.some(item => item.role_key !== assignmentKey)) {
          return rollback(409, 'Remove the wallet’s current staff role before assigning another one.');
        }
        persist();
      });
    });
  };
  const removeAssignment = () => {
    if (!wallet || !['SUPPORT', 'BUSINESS_DEVELOPMENT', 'BUSINESS_DEVELOPMENT_INTERN'].includes(roleKey) && !/^CUSTOM:[1-9]\d*$/.test(roleKey)) {
      return finish(400, 'Choose a valid staff wallet and role.');
    }
    const customRoleId = roleKey.startsWith('CUSTOM:') ? Number(roleKey.slice(7)) : 0;
    runTransaction((rollback, commit) => {
      const finishRemoval = () => db.run(
        'INSERT INTO custom_staff_role_events (role_id, wallet_address, admin_wallet, action) VALUES (?, ?, ?, ?)',
        [customRoleId || null, wallet, req.walletAddress, 'REMOVE_ASSIGNMENT'],
        auditErr => auditErr
          ? rollback(500, 'Unable to record staff role removal.')
          : commit()
      );
      const releaseTickets = callback => db.run(
        `UPDATE support_tickets SET assigned_staff_wallet = NULL, assigned_at = NULL, updated_at = CURRENT_TIMESTAMP
         WHERE LOWER(assigned_staff_wallet) = LOWER(?) AND status != 'CLOSED'`,
        [wallet],
        releaseErr => releaseErr
          ? rollback(500, 'Unable to release tickets assigned to this staff wallet.')
          : callback()
      );
      if (roleKey === 'SUPPORT') {
        return db.run(
          `UPDATE support_staff SET active = 0, updated_by = ?, updated_at = CURRENT_TIMESTAMP
           WHERE LOWER(wallet_address) = LOWER(?) AND active = 1`,
          [req.walletAddress, wallet],
          function(updateErr) {
            if (updateErr) return rollback(500, 'Unable to remove Support access.');
            if (this.changes !== 1) return rollback(404, 'Active Support assignment not found.');
            db.run(
              'INSERT INTO support_staff_events (wallet_address, admin_wallet, action) VALUES (?, ?, ?)',
              [wallet, req.walletAddress, 'REMOVE'],
              auditErr => auditErr
                ? rollback(500, 'Unable to record Support role removal.')
                : releaseTickets(finishRemoval)
            );
          }
        );
      }
      if (roleKey === 'BUSINESS_DEVELOPMENT' || roleKey === 'BUSINESS_DEVELOPMENT_INTERN') {
        const isIntern = roleKey === 'BUSINESS_DEVELOPMENT_INTERN' ? 1 : 0;
        return db.run(
          `UPDATE business_development_staff SET active = 0, updated_by = ?, updated_at = CURRENT_TIMESTAMP
           WHERE LOWER(wallet_address) = LOWER(?) AND active = 1 AND is_intern = ?`,
          [req.walletAddress, wallet, isIntern],
          function(updateErr) {
            if (updateErr) return rollback(500, 'Unable to remove Business Development access.');
            if (this.changes !== 1) return rollback(404, 'Active Business Development assignment not found.');
            db.run(
              'INSERT INTO business_development_staff_events (wallet_address, admin_wallet, action) VALUES (?, ?, ?)',
              [wallet, req.walletAddress, 'REMOVE'],
              auditErr => auditErr ? rollback(500, 'Unable to record Business Development role removal.') : finishRemoval()
            );
          }
        );
      }
      db.run(
        `UPDATE custom_staff_assignments SET active = 0, updated_at = CURRENT_TIMESTAMP
         WHERE LOWER(wallet_address) = LOWER(?) AND role_id = ? AND active = 1`,
        [wallet, customRoleId],
        function(updateErr) {
          if (updateErr) return rollback(500, 'Unable to remove custom staff access.');
          if (this.changes !== 1) return rollback(404, 'Active custom role assignment not found.');
          db.get(
            `SELECT 1 FROM custom_staff_role_views WHERE role_id = ? AND view_key = 'support_tickets'`,
            [customRoleId],
            (supportErr, supportAccess) => {
              if (supportErr) return rollback(500, 'Unable to check Support assignment cleanup.');
              return supportAccess ? releaseTickets(finishRemoval) : finishRemoval();
            }
          );
        }
      );
    });
  };

  if (action === 'SAVE_ROLE') return saveRole();
  if (action === 'DELETE_ROLE') return deleteRole();
  if (action === 'ASSIGN') return assignRole();
  if (action === 'REMOVE_ASSIGNMENT') return removeAssignment();
  return finish(400, 'Choose a valid staff role action.');
});

app.get('/api/admin/business-development/staff', requireWalletSession, requireAdminSession, (req, res) => {
  db.all(
    `WITH business_development_roles AS (
       SELECT wallet_address,
              CASE WHEN is_intern = 1 THEN 'Business Development Intern' ELSE 'Business Development' END AS role_name,
              created_at
       FROM business_development_staff WHERE active = 1
       UNION ALL
       SELECT a.wallet_address, r.name AS role_name, a.created_at
       FROM custom_staff_assignments a
       JOIN custom_staff_roles r ON r.id = a.role_id AND r.active = 1
       JOIN custom_staff_role_views v ON v.role_id = r.id AND v.view_key = 'business_development'
       WHERE a.active = 1
     ),
     business_development_officers AS (
       SELECT MIN(wallet_address) AS wallet_address,
              GROUP_CONCAT(DISTINCT role_name) AS role_name,
              MIN(created_at) AS created_at
       FROM business_development_roles
       GROUP BY LOWER(wallet_address)
     ),
     active_shifts AS (
       SELECT wallet_address, presence_status, started_at, active_seconds, inactive_seconds
       FROM staff_shifts WHERE ended_at IS NULL
     ),
     staff_activity_summary AS (
       SELECT wallet_address, MAX(created_at) AS last_staff_activity
       FROM staff_activity_events GROUP BY LOWER(wallet_address)
     ),
     crm_pipeline_counts AS (
       SELECT LOWER(assignment.officer_wallet) AS officer_key,
              SUM(CASE WHEN COALESCE(crm.stage, CASE WHEN application.status = 'APPROVED' THEN 'ACTIVE' ELSE 'NEW' END) = 'NEW' THEN 1 ELSE 0 END) AS crm_new_count,
              SUM(CASE WHEN crm.stage = 'CONTACTED' THEN 1 ELSE 0 END) AS crm_contacted_count,
              SUM(CASE WHEN crm.stage = 'QUALIFIED' THEN 1 ELSE 0 END) AS crm_qualified_count,
              SUM(CASE WHEN COALESCE(crm.stage, CASE WHEN application.status = 'APPROVED' THEN 'ACTIVE' ELSE 'NEW' END) = 'ACTIVE' THEN 1 ELSE 0 END) AS crm_active_count,
              SUM(CASE WHEN crm.stage = 'ON_HOLD' THEN 1 ELSE 0 END) AS crm_on_hold_count,
              SUM(CASE WHEN crm.stage = 'CLOSED' THEN 1 ELSE 0 END) AS crm_closed_count
       FROM business_development_creator_assignments assignment
       JOIN users creator ON LOWER(creator.wallet_address) = LOWER(assignment.creator_wallet)
       LEFT JOIN creator_applications application ON LOWER(application.wallet_address) = LOWER(creator.wallet_address)
       LEFT JOIN business_development_crm crm ON LOWER(crm.creator_wallet) = LOWER(creator.wallet_address)
       GROUP BY LOWER(assignment.officer_wallet)
     ),
     task_summary AS (
       SELECT LOWER(task.officer_wallet) AS officer_key,
              SUM(CASE WHEN task.completed_at IS NULL THEN 1 ELSE 0 END) AS open_followup_count,
              SUM(CASE WHEN task.completed_at IS NULL AND task.due_date < DATE('now') THEN 1 ELSE 0 END) AS overdue_followup_count
       FROM business_development_tasks task
       JOIN business_development_creator_assignments assignment
         ON LOWER(assignment.creator_wallet) = LOWER(task.creator_wallet)
         AND LOWER(assignment.officer_wallet) = LOWER(task.officer_wallet)
       GROUP BY LOWER(task.officer_wallet)
     )
     SELECT s.wallet_address, s.role_name, s.created_at,
            (SELECT COUNT(*) FROM business_development_creator_assignments a
             WHERE LOWER(a.officer_wallet) = LOWER(s.wallet_address)) AS assigned_creators,
            (SELECT MAX(activity.created_at) FROM business_development_activity activity
             WHERE LOWER(activity.wallet_address) = LOWER(s.wallet_address)) AS last_activity,
            active_shift.presence_status AS active_shift_status,
            active_shift.started_at AS active_shift_started_at,
            active_shift.active_seconds AS active_shift_active_seconds,
            active_shift.inactive_seconds AS active_shift_inactive_seconds,
            COALESCE(sales_target.target_usdt, 0) AS monthly_sales_target_usdt,
            staff_activity_summary.last_staff_activity,
            COALESCE(crm_pipeline_counts.crm_new_count, 0) AS crm_new_count,
            COALESCE(crm_pipeline_counts.crm_contacted_count, 0) AS crm_contacted_count,
            COALESCE(crm_pipeline_counts.crm_qualified_count, 0) AS crm_qualified_count,
            COALESCE(crm_pipeline_counts.crm_active_count, 0) AS crm_active_count,
            COALESCE(crm_pipeline_counts.crm_on_hold_count, 0) AS crm_on_hold_count,
            COALESCE(crm_pipeline_counts.crm_closed_count, 0) AS crm_closed_count,
            COALESCE(task_summary.open_followup_count, 0) AS open_followup_count,
            COALESCE(task_summary.overdue_followup_count, 0) AS overdue_followup_count,
            (SELECT activity.action FROM staff_activity_events activity
             WHERE LOWER(activity.wallet_address) = LOWER(s.wallet_address)
             ORDER BY activity.created_at DESC, activity.id DESC LIMIT 1) AS last_staff_action
     FROM business_development_officers s
     LEFT JOIN active_shifts active_shift ON LOWER(active_shift.wallet_address) = LOWER(s.wallet_address)
     LEFT JOIN staff_activity_summary ON LOWER(staff_activity_summary.wallet_address) = LOWER(s.wallet_address)
     LEFT JOIN crm_pipeline_counts ON crm_pipeline_counts.officer_key = LOWER(s.wallet_address)
     LEFT JOIN task_summary ON task_summary.officer_key = LOWER(s.wallet_address)
     LEFT JOIN business_development_sales_targets sales_target
       ON LOWER(sales_target.officer_wallet) = LOWER(s.wallet_address)
       AND sales_target.month = STRFTIME('%Y-%m', 'now')
     ORDER BY s.created_at DESC`,
    [],
    (err, staff) => {
      if (err) return res.status(500).json({ error: 'Unable to load Business Development staff.' });
      res.json({ staff: staff || [] });
    }
  );
});

app.post('/api/admin/business-development/sales-target', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  const officerWallet = typeof req.body?.officer_wallet === 'string'
    ? normalizeWalletAddress(req.body.officer_wallet.trim())
    : '';
  const targetUsdt = Number(req.body?.target_usdt);
  if (!officerWallet || !Number.isFinite(targetUsdt) || targetUsdt < 0 || targetUsdt > 1000000000) {
    return res.status(400).json({ error: 'Choose a Business Development employee and a target from 0 to 1,000,000,000 USDT.' });
  }
  db.get(
    `SELECT wallet_address FROM business_development_staff
     WHERE ${getWalletAddressPredicate('wallet_address', officerWallet)} AND active = 1
     UNION ALL
     SELECT a.wallet_address FROM custom_staff_assignments a
     JOIN custom_staff_roles r ON r.id = a.role_id AND r.active = 1
     JOIN custom_staff_role_views v ON v.role_id = r.id AND v.view_key = 'business_development'
     WHERE ${getWalletAddressPredicate('a.wallet_address', officerWallet)} AND a.active = 1
     LIMIT 1`,
    [officerWallet, officerWallet],
    (staffErr, staff) => {
      if (staffErr) return res.status(500).json({ error: 'Unable to verify the Business Development employee.' });
      if (!staff) return res.status(404).json({ error: 'Active Business Development employee not found.' });
      const month = new Date().toISOString().slice(0, 7);
      db.run(
        `INSERT INTO business_development_sales_targets
         (officer_wallet, month, target_usdt, set_by, updated_at)
         VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
         ON CONFLICT(officer_wallet, month) DO UPDATE SET
           target_usdt = excluded.target_usdt, set_by = excluded.set_by,
           updated_at = CURRENT_TIMESTAMP`,
        [staff.wallet_address, month, Math.round(targetUsdt * 100) / 100, req.walletAddress],
        err => {
          if (err) return res.status(500).json({ error: 'Unable to save the monthly Business Development sales target.' });
          res.json({ success: true, month, target_usdt: Math.round(targetUsdt * 100) / 100 });
        }
      );
    }
  );
});

app.post('/api/admin/business-development/staff/action', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  const wallet = typeof req.body?.staff_wallet === 'string' ? normalizeWalletAddress(req.body.staff_wallet.trim()) : '';
  const action = req.body?.action;
  if (!wallet || !['ADD', 'REMOVE'].includes(action)) {
    return res.status(400).json({ error: 'A valid wallet and Business Development staff action are required.' });
  }
  db.serialize(() => {
    db.run('BEGIN IMMEDIATE', beginErr => {
      if (beginErr) return res.status(500).json({ error: 'Unable to start Business Development staff update.' });
      const rollback = (status, error) => db.run('ROLLBACK', () => res.status(status).json({ error }));
      const audit = () => db.run(
        'INSERT INTO business_development_staff_events (wallet_address, admin_wallet, action) VALUES (?, ?, ?)',
        [wallet, req.walletAddress, action],
        auditErr => {
          if (auditErr) return rollback(500, 'Unable to record Business Development staff audit event.');
          db.run('COMMIT', commitErr => {
            if (commitErr) return rollback(500, 'Unable to complete Business Development staff update.');
            res.json({ success: true, active: action === 'ADD' });
          });
        }
      );
      if (action === 'ADD') {
        return db.run(
          `INSERT INTO business_development_staff (wallet_address, active, is_intern, created_by, created_at, updated_by, updated_at)
           VALUES (?, 1, 0, ?, CURRENT_TIMESTAMP, ?, CURRENT_TIMESTAMP)
           ON CONFLICT(wallet_address) DO UPDATE SET active = 1, is_intern = 0,
             updated_by = excluded.updated_by, updated_at = CURRENT_TIMESTAMP`,
          [wallet, req.walletAddress, req.walletAddress],
          saveErr => {
            if (saveErr) return rollback(500, 'Unable to add Business Development staff wallet.');
            const inviteCode = `BD-${crypto.randomBytes(8).toString('hex').toUpperCase()}`;
            db.run(
              `INSERT OR IGNORE INTO business_development_invite_codes (officer_wallet, code)
               VALUES (?, ?)`,
              [wallet, inviteCode],
              inviteErr => inviteErr
                ? rollback(500, 'Unable to prepare the new employee invitation link.')
                : audit()
            );
          }
        );
      }
      db.run(
        `UPDATE business_development_staff SET active = 0, updated_by = ?, updated_at = CURRENT_TIMESTAMP
         WHERE ${getWalletType(wallet) === 'SOLANA' ? 'wallet_address = ?' : 'LOWER(wallet_address) = LOWER(?)'}
           AND active = 1`,
        [req.walletAddress, wallet],
        function(removeErr) {
          if (removeErr) return rollback(500, 'Unable to remove Business Development staff access.');
          if (this.changes !== 1) return rollback(404, 'Active Business Development staff wallet not found.');
          audit();
        }
      );
    });
  });
});

app.get('/api/admin/business-development/creators', requireWalletSession, requireAdminSession, (req, res) => {
  db.all(
    `WITH RECURSIVE network(root_wallet, officer_wallet, wallet_address, depth, path) AS (
       SELECT assignment.creator_wallet, assignment.officer_wallet, assignment.creator_wallet,
              0, ',' || LOWER(assignment.creator_wallet) || ','
       FROM business_development_creator_assignments assignment
       UNION ALL
       SELECT network.root_wallet, network.officer_wallet, child.wallet_address,
              network.depth + 1, network.path || LOWER(child.wallet_address) || ','
       FROM network
       JOIN users child ON LOWER(child.referred_by) = LOWER(network.wallet_address)
       WHERE network.depth < 32
         AND instr(network.path, ',' || LOWER(child.wallet_address) || ',') = 0
         AND NOT EXISTS (
           SELECT 1 FROM business_development_creator_assignments other
           WHERE LOWER(other.creator_wallet) = LOWER(child.wallet_address)
             AND LOWER(other.officer_wallet) != LOWER(network.officer_wallet)
         )
     ),
     attributed_sales AS (
       SELECT DISTINCT network.root_wallet, network.officer_wallet,
              p.tx_hash, p.amount_usdt, DATE(p.created_at) AS purchase_day
       FROM network
       JOIN purchases p ON LOWER(p.wallet_address) = LOWER(network.wallet_address)
       WHERE network.depth > 0 AND p.chain_id > 0 AND p.amount_usdt > 0
         AND UPPER(COALESCE(p.payment_asset, 'USDT')) IN ('USDT', 'USDC')
         AND SUBSTR(LOWER(p.tx_hash), 1, 5) NOT IN ('free_', 'pass_')
         AND EXISTS (
           SELECT 1 FROM referrals r
           WHERE r.purchase_tx_hash = p.tx_hash
             AND LOWER(r.referrer_wallet) = LOWER(network.root_wallet)
         )
     ),
     creator_sales AS (
       SELECT root_wallet, officer_wallet,
              COUNT(DISTINCT tx_hash) AS all_time_sales_count,
              COALESCE(SUM(amount_usdt), 0) AS all_time_sales_usdt,
              COUNT(DISTINCT CASE WHEN purchase_day >= DATE('now', 'start of month') THEN tx_hash END) AS monthly_sales_count,
              COALESCE(SUM(CASE WHEN purchase_day >= DATE('now', 'start of month') THEN amount_usdt ELSE 0 END), 0) AS monthly_sales_usdt
       FROM attributed_sales
       GROUP BY LOWER(root_wallet), LOWER(officer_wallet)
     )
     SELECT u.wallet_address, u.username, u.discount_code,
            COALESCE(u.level_one_pct_override, rs.level_one_pct, 2) AS referral_pct,
            ca.status AS creator_status, assignment.officer_wallet,
            officer.username AS officer_username,
            COALESCE(crm.stage, CASE WHEN ca.status = 'APPROVED' THEN 'ACTIVE' ELSE 'NEW' END) AS crm_stage,
            COALESCE(crm.company_name, '') AS company_name,
            COALESCE(crm.contact_name, '') AS contact_name,
            COALESCE(crm.contact_email, '') AS contact_email,
            COALESCE(crm.contact_phone, '') AS contact_phone,
            COALESCE(tasks.open_task_count, 0) AS open_task_count,
            COALESCE(tasks.overdue_task_count, 0) AS overdue_task_count,
            tasks.next_follow_up,
            COALESCE(creator_sales.all_time_sales_count, 0) AS all_time_sales_count,
            COALESCE(creator_sales.all_time_sales_usdt, 0) AS all_time_sales_usdt,
            COALESCE(creator_sales.monthly_sales_count, 0) AS monthly_sales_count,
            COALESCE(creator_sales.monthly_sales_usdt, 0) AS monthly_sales_usdt,
            (SELECT task.title FROM business_development_tasks task
             WHERE LOWER(task.creator_wallet) = LOWER(u.wallet_address)
               AND LOWER(task.officer_wallet) = LOWER(assignment.officer_wallet)
               AND task.completed_at IS NULL
             ORDER BY task.due_date, task.id LIMIT 1) AS next_follow_up_title
     FROM users u
     LEFT JOIN referral_settings rs ON rs.id = 1
     LEFT JOIN creator_applications ca ON LOWER(ca.wallet_address) = LOWER(u.wallet_address)
     LEFT JOIN business_development_creator_assignments assignment
       ON LOWER(assignment.creator_wallet) = LOWER(u.wallet_address)
     LEFT JOIN users officer ON LOWER(officer.wallet_address) = LOWER(assignment.officer_wallet)
     LEFT JOIN business_development_crm crm ON LOWER(crm.creator_wallet) = LOWER(u.wallet_address)
     LEFT JOIN (
       SELECT creator_wallet, officer_wallet,
              SUM(CASE WHEN completed_at IS NULL THEN 1 ELSE 0 END) AS open_task_count,
              SUM(CASE WHEN completed_at IS NULL AND due_date < DATE('now') THEN 1 ELSE 0 END) AS overdue_task_count,
              MIN(CASE WHEN completed_at IS NULL THEN due_date END) AS next_follow_up
       FROM business_development_tasks
       GROUP BY LOWER(creator_wallet), LOWER(officer_wallet)
     ) tasks ON LOWER(tasks.creator_wallet) = LOWER(u.wallet_address)
       AND LOWER(tasks.officer_wallet) = LOWER(assignment.officer_wallet)
     LEFT JOIN creator_sales ON LOWER(creator_sales.root_wallet) = LOWER(u.wallet_address)
       AND LOWER(creator_sales.officer_wallet) = LOWER(assignment.officer_wallet)
     WHERE u.username IS NOT NULL
     ORDER BY overdue_task_count DESC, next_follow_up IS NULL, next_follow_up, u.username COLLATE NOCASE LIMIT 500`,
    [],
    (err, creators) => {
      if (err) return res.status(500).json({ error: 'Unable to load creators and their assignments.' });
      res.json({ creators: creators || [] });
    }
  );
});

app.get('/api/admin/business-development/sales', requireWalletSession, requireAdminSession, (req, res) => {
  const officerWallet = typeof req.query.officer_wallet === 'string'
    ? normalizeWalletAddress(req.query.officer_wallet.trim())
    : '';
  const limit = Number(req.query.limit ?? 50);
  const offset = Number(req.query.offset ?? 0);
  if (!officerWallet || !Number.isInteger(limit) || limit < 1 || limit > 100 ||
      !Number.isInteger(offset) || offset < 0 || offset > 1000000) {
    return res.status(400).json({ error: 'Choose a valid Business Development officer and sales page.' });
  }

  db.all(
    `WITH RECURSIVE network(root_wallet, officer_wallet, wallet_address, depth, path) AS (
       SELECT assignment.creator_wallet, assignment.officer_wallet, assignment.creator_wallet,
              0, ',' || LOWER(assignment.creator_wallet) || ','
       FROM business_development_creator_assignments assignment
       WHERE LOWER(assignment.officer_wallet) = LOWER(?)
       UNION ALL
       SELECT network.root_wallet, network.officer_wallet, child.wallet_address,
              network.depth + 1, network.path || LOWER(child.wallet_address) || ','
       FROM network
       JOIN users child ON LOWER(child.referred_by) = LOWER(network.wallet_address)
       WHERE network.depth < 32
         AND instr(network.path, ',' || LOWER(child.wallet_address) || ',') = 0
         AND NOT EXISTS (
           SELECT 1 FROM business_development_creator_assignments other
           WHERE LOWER(other.creator_wallet) = LOWER(child.wallet_address)
             AND LOWER(other.officer_wallet) != LOWER(network.officer_wallet)
         )
     ),
     attributed_sales AS (
       SELECT DISTINCT network.root_wallet, p.tx_hash, p.wallet_address AS buyer_wallet,
              p.account_id, p.quantity, p.amount_usdt, p.payment_asset, p.chain_id, p.created_at
       FROM network
       JOIN purchases p ON LOWER(p.wallet_address) = LOWER(network.wallet_address)
       WHERE network.depth > 0 AND p.chain_id > 0 AND p.amount_usdt > 0
         AND UPPER(COALESCE(p.payment_asset, 'USDT')) IN ('USDT', 'USDC')
         AND SUBSTR(LOWER(p.tx_hash), 1, 5) NOT IN ('free_', 'pass_')
         AND EXISTS (
           SELECT 1 FROM referrals r
           WHERE r.purchase_tx_hash = p.tx_hash
             AND LOWER(r.referrer_wallet) = LOWER(network.root_wallet)
         )
     ),
     sales_summary AS (
       SELECT COUNT(*) AS total_sales_count,
              COALESCE(SUM(amount_usdt), 0) AS total_sales_usdt,
              SUM(CASE WHEN DATE(created_at) >= DATE('now', 'start of month') THEN 1 ELSE 0 END) AS monthly_sales_count,
              COALESCE(SUM(CASE WHEN DATE(created_at) >= DATE('now', 'start of month') THEN amount_usdt ELSE 0 END), 0) AS monthly_sales_usdt
       FROM attributed_sales
     ),
     sales_page AS (
       SELECT attributed_sales.*, creator.username AS creator_username,
              buyer.username AS buyer_username, COALESCE(plan.name, 'Trading account') AS plan_name
       FROM attributed_sales
       LEFT JOIN users creator ON LOWER(creator.wallet_address) = LOWER(attributed_sales.root_wallet)
       LEFT JOIN users buyer ON LOWER(buyer.wallet_address) = LOWER(attributed_sales.buyer_wallet)
       LEFT JOIN accounts account ON account.id = attributed_sales.account_id
       LEFT JOIN plans plan ON plan.id = account.plan_id
       ORDER BY attributed_sales.created_at DESC, attributed_sales.tx_hash DESC
       LIMIT ? OFFSET ?
     )
     SELECT sales_summary.total_sales_count, sales_summary.total_sales_usdt,
            sales_summary.monthly_sales_count, sales_summary.monthly_sales_usdt,
            sales_page.root_wallet, sales_page.tx_hash, sales_page.buyer_wallet,
            sales_page.account_id, sales_page.quantity, sales_page.amount_usdt,
            sales_page.payment_asset, sales_page.chain_id, sales_page.created_at,
            sales_page.creator_username, sales_page.buyer_username, sales_page.plan_name
     FROM sales_summary LEFT JOIN sales_page ON 1 = 1`,
    [officerWallet, limit, offset],
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'Unable to load attributed Business Development sales.' });
      const summary = rows?.[0] || {};
      res.json({
        summary: {
          total_sales_count: Number(summary.total_sales_count) || 0,
          total_sales_usdt: Number(summary.total_sales_usdt) || 0,
          monthly_sales_count: Number(summary.monthly_sales_count) || 0,
          monthly_sales_usdt: Number(summary.monthly_sales_usdt) || 0
        },
        sales: (rows || []).filter(row => row.tx_hash).map(row => ({
          tx_hash: row.tx_hash,
          creator_username: row.creator_username,
          buyer_wallet: row.buyer_wallet,
          buyer_username: row.buyer_username,
          account_id: row.account_id,
          plan_name: row.plan_name,
          quantity: Number(row.quantity) || 1,
          amount_usdt: Number(row.amount_usdt) || 0,
          payment_asset: row.payment_asset,
          chain_id: Number(row.chain_id) || 0,
          created_at: row.created_at
        }))
      });
    }
  );
});

app.post('/api/admin/business-development/assignments', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  const creatorWallet = typeof req.body?.creator_wallet === 'string' ? normalizeWalletAddress(req.body.creator_wallet) : '';
  const officerWallet = typeof req.body?.officer_wallet === 'string' ? normalizeWalletAddress(req.body.officer_wallet) : '';
  const action = req.body?.action;
  if (!creatorWallet || !['ASSIGN', 'REMOVE'].includes(action) || (action === 'ASSIGN' && !officerWallet)) {
    return res.status(400).json({ error: 'Choose a creator and a valid assignment action.' });
  }
  const creatorPredicate = getWalletType(creatorWallet) === 'SOLANA'
    ? 'wallet_address = ?'
    : 'LOWER(wallet_address) = LOWER(?)';
  db.get(
    `SELECT wallet_address FROM users WHERE ${creatorPredicate} AND username IS NOT NULL`,
    [creatorWallet],
    (creatorErr, creator) => {
      if (creatorErr) return res.status(500).json({ error: 'Unable to verify creator profile.' });
      if (!creator) return res.status(404).json({ error: 'Creator profile not found.' });
      if (action === 'REMOVE') {
        return db.run(
          `DELETE FROM business_development_creator_assignments WHERE ${getWalletType(creatorWallet) === 'SOLANA' ? 'creator_wallet = ?' : 'LOWER(creator_wallet) = LOWER(?)'}`,
          [creatorWallet],
          function(removeErr) {
            if (removeErr) return res.status(500).json({ error: 'Unable to remove creator assignment.' });
            if (this.changes !== 1) return res.status(404).json({ error: 'Creator is not assigned to a Business Development officer.' });
            res.json({ success: true, assigned: false });
          }
        );
      }
      const officerPredicate = getWalletType(officerWallet) === 'SOLANA'
        ? 'wallet_address = ?'
        : 'LOWER(wallet_address) = LOWER(?)';
      db.get(
        `SELECT wallet_address FROM business_development_staff
         WHERE ${officerPredicate} AND active = 1`,
        [officerWallet],
        (officerErr, officer) => {
          if (officerErr) return res.status(500).json({ error: 'Unable to verify Business Development officer.' });
          const saveAssignment = verifiedOfficer => db.run(
            `INSERT INTO business_development_creator_assignments
             (creator_wallet, officer_wallet, assigned_by)
             VALUES (?, ?, ?)
             ON CONFLICT(creator_wallet) DO UPDATE SET officer_wallet = excluded.officer_wallet,
               assigned_by = excluded.assigned_by, updated_at = CURRENT_TIMESTAMP`,
            [creator.wallet_address, verifiedOfficer.wallet_address, req.walletAddress],
            saveErr => saveErr
              ? res.status(500).json({ error: 'Unable to assign creator to Business Development officer.' })
              : res.json({ success: true, assigned: true, officer_wallet: verifiedOfficer.wallet_address })
          );
          if (officer) return saveAssignment(officer);
          db.get(
            `SELECT a.wallet_address FROM custom_staff_assignments a
             JOIN custom_staff_roles r ON r.id = a.role_id AND r.active = 1
             JOIN custom_staff_role_views v ON v.role_id = r.id AND v.view_key = 'business_development'
             WHERE ${officerPredicate.replaceAll('wallet_address', 'a.wallet_address')} AND a.active = 1`,
            [officerWallet],
            (customOfficerErr, customOfficer) => {
              if (customOfficerErr) return res.status(500).json({ error: 'Unable to verify custom Business Development officer.' });
              if (!customOfficer) return res.status(404).json({ error: 'Active Business Development officer not found.' });
              saveAssignment(customOfficer);
            }
          );
        }
      );
    }
  );
});

app.get('/api/admin/staff-ip-alerts', requireWalletSession, requireAdminSession, (req, res) => {
  db.get(
    'SELECT alerts_enabled FROM staff_ip_security_settings WHERE id = 1',
    [],
    (settingsErr, settings) => {
      if (settingsErr) return res.status(500).json({ error: 'Unable to load staff IP security settings.' });
      if (!settings) return res.status(500).json({ error: 'Staff IP security settings are unavailable.' });
      db.all(
        `SELECT event_key, message, created_at
         FROM admin_notifications WHERE event_type = 'STAFF_TRADER_IP_OVERLAP'
         ORDER BY created_at DESC LIMIT 100`,
        [],
        (alertsErr, alerts) => {
          if (alertsErr) return res.status(500).json({ error: 'Unable to load shared staff/trader IP alerts.' });
          res.json({ enabled: Number(settings.alerts_enabled) === 1, alerts: alerts || [] });
        }
      );
    }
  );
});

app.post('/api/admin/staff-ip-alerts/settings', requireWalletSession, requireAdminSession, (req, res) => {
  if (typeof req.body?.enabled !== 'boolean') {
    return res.status(400).json({ error: 'Choose whether staff shared-IP alert monitoring is enabled.' });
  }
  const enabled = req.body.enabled ? 1 : 0;
  db.run(
    `UPDATE staff_ip_security_settings
     SET alerts_enabled = ?, updated_by = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = 1`,
    [enabled, req.walletAddress],
    function(updateErr) {
      if (updateErr) return res.status(500).json({ error: 'Unable to update staff IP security settings.' });
      if (this.changes !== 1) return res.status(500).json({ error: 'Staff IP security settings are unavailable.' });
      res.json({ success: true, enabled: Boolean(enabled) });
    }
  );
});

app.get('/api/admin/business-development/promo-requests', requireWalletSession, requireAdminSession, (req, res) => {
  db.all(
    `SELECT r.id, r.requester_wallet, requester.username AS requester_username,
            r.requester_role, r.creator_wallet, creator.username AS creator_username,
            p.name AS plan_name, r.quantity, r.reason, r.status, r.created_at,
            r.reviewed_by, r.reviewed_at, r.issued_codes_json
     FROM business_development_promo_requests r
     JOIN plans p ON p.id = r.plan_id
     LEFT JOIN users requester ON LOWER(requester.wallet_address) = LOWER(r.requester_wallet)
     LEFT JOIN users creator ON LOWER(creator.wallet_address) = LOWER(r.creator_wallet)
     ORDER BY CASE r.status WHEN 'PENDING' THEN 0 ELSE 1 END, r.created_at DESC LIMIT 200`,
    [],
    (err, requests) => {
      if (err) return res.status(500).json({ error: 'Unable to load free promo account requests.' });
      res.json({ requests: requests || [] });
    }
  );
});

app.post('/api/admin/business-development/promo-requests/action', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  const requestId = Number(req.body?.request_id);
  const action = req.body?.action;
  if (!Number.isInteger(requestId) || requestId <= 0 || !['APPROVE', 'REJECT'].includes(action)) {
    return res.status(400).json({ error: 'Choose a valid promo account request and review action.' });
  }
  db.serialize(() => {
    db.run('BEGIN IMMEDIATE', beginErr => {
      if (beginErr) return res.status(500).json({ error: 'Unable to start promo account request review.' });
      const rollback = (status, error) => db.run('ROLLBACK', () => res.status(status).json({ error }));
      db.get(
        `SELECT r.*, p.name AS plan_name FROM business_development_promo_requests r
         JOIN plans p ON p.id = r.plan_id WHERE r.id = ?`,
        [requestId],
        (requestErr, request) => {
          if (requestErr) return rollback(500, 'Unable to load promo account request.');
          if (!request) return rollback(404, 'Promo account request not found.');
          if (request.status !== 'PENDING') return rollback(409, 'This promo account request has already been reviewed.');
          if (action === 'REJECT') {
            return db.run(
              `UPDATE business_development_promo_requests
               SET status = 'REJECTED', reviewed_by = ?, reviewed_at = CURRENT_TIMESTAMP
               WHERE id = ? AND status = 'PENDING'`,
              [req.walletAddress, request.id],
              updateErr => {
                if (updateErr) return rollback(500, 'Unable to reject promo account request.');
                db.run('COMMIT', commitErr => commitErr
                  ? rollback(500, 'Unable to finish promo account request review.')
                  : res.json({ success: true, status: 'REJECTED' }));
              }
            );
          }
          db.get('SELECT id FROM plans WHERE id = ? AND active = 1', [request.plan_id], (planErr, plan) => {
            if (planErr) return rollback(500, 'Unable to verify the requested account plan.');
            if (!plan) return rollback(409, 'The requested account plan is no longer available.');
            const codes = [];
            const createCode = index => {
              if (index >= Number(request.quantity)) {
                return db.run(
                  `UPDATE business_development_promo_requests
                   SET status = 'APPROVED', reviewed_by = ?, reviewed_at = CURRENT_TIMESTAMP,
                       issued_codes_json = ?
                   WHERE id = ? AND status = 'PENDING'`,
                  [req.walletAddress, JSON.stringify(codes), request.id],
                  updateErr => {
                    if (updateErr) return rollback(500, 'Unable to approve promo account request.');
                    db.run('COMMIT', commitErr => commitErr
                      ? rollback(500, 'Unable to finish promo account request review.')
                      : res.json({ success: true, status: 'APPROVED', codes, plan_name: request.plan_name }));
                  }
                );
              }
              const code = `FREE-${crypto.randomBytes(10).toString('hex').toUpperCase()}`;
              db.run(
                `INSERT INTO promo_codes (code, plan_id, created_by) VALUES (?, ?, ?)`,
                [code, request.plan_id, req.walletAddress],
                insertErr => {
                  if (insertErr) return rollback(500, 'Unable to issue the requested promo account code.');
                  codes.push(code);
                  createCode(index + 1);
                }
              );
            };
            createCode(0);
          });
        }
      );
    });
  });
});

app.post('/api/admin/tickets/action', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  const ticketId = typeof req.body?.ticket_id === 'string' ? req.body.ticket_id : '';
  const action = req.body?.action;
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  if (!ticketId || !['REPLY', 'CLOSE'].includes(action) ||
      (action === 'REPLY' && (message.length < 1 || message.length > 5000)) ||
      (action === 'CLOSE' && message.length > 5000)) {
    return res.status(400).json({ error: 'A ticket, valid action, and reply within 5,000 characters are required.' });
  }
  db.get('SELECT id, status FROM support_tickets WHERE id = ?', [ticketId], (err, ticket) => {
    if (err) return res.status(500).json({ error: 'Unable to load support ticket.' });
    if (!ticket) return res.status(404).json({ error: 'Support ticket not found.' });
    if (ticket.status === 'CLOSED') return res.status(409).json({ error: 'This ticket is already closed.' });
    db.serialize(() => {
      db.run('BEGIN IMMEDIATE', (beginErr) => {
        if (beginErr) return res.status(500).json({ error: 'Unable to start ticket update.' });
        const rollback = (error) => db.run('ROLLBACK', () => res.status(500).json({ error }));
        const updateStatus = () => db.run(
          `UPDATE support_tickets SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND status != 'CLOSED'`,
          [action === 'CLOSE' ? 'CLOSED' : 'NEEDS_INFO', ticket.id],
          function(updateErr) {
            if (updateErr) return rollback('Unable to update ticket status.');
            if (this.changes !== 1) {
              return db.run('ROLLBACK', () => res.status(409).json({ error: 'This ticket is already closed.' }));
            }
            db.run('COMMIT', (commitErr) => {
              if (commitErr) return rollback('Unable to commit ticket update.');
              res.json({ success: true, status: action === 'CLOSE' ? 'CLOSED' : 'NEEDS_INFO' });
            });
          }
        );
        if (!message) return updateStatus();
        db.run(
          `INSERT INTO support_ticket_messages
           (ticket_id, author_role, author_name, body, author_wallet)
           VALUES (?, 'ADMIN', 'Blastrr Support', ?, ?)`,
          [ticket.id, message, req.walletAddress],
          (insertErr) => insertErr ? rollback('Unable to save admin reply.') : updateStatus()
        );
      });
    });
  });
});

function loadAdminReviews(req, res) {
  db.all(
    `SELECT r.account_id, r.wallet_address, r.username, r.rating, r.comment, r.published, r.created_at, r.updated_at,
            p.name AS plan_name
     FROM user_reviews r
     LEFT JOIN accounts a ON a.id = r.account_id
     LEFT JOIN plans p ON p.id = a.plan_id
     ORDER BY r.published ASC, r.updated_at DESC LIMIT 300`,
    [],
    (err, reviews) => {
      if (err) return res.status(500).json({ error: 'Unable to load user reviews.' });
      res.json({ reviews: reviews || [] });
    }
  );
}

app.get('/api/admin/reviews', requireWalletSession, requireAdminSession, loadAdminReviews);
app.post('/api/admin/reviews', sensitiveLimiter, requireTradeSignature, requireAdminWallet, loadAdminReviews);

app.get('/api/staff/reviews', requireWalletSession, requireSupportStaff, (req, res) => {
  db.all(
    `SELECT r.account_id, r.wallet_address, r.username, r.rating, r.comment, r.created_at, r.updated_at,
            p.name AS plan_name
     FROM user_reviews r
     LEFT JOIN accounts a ON a.id = r.account_id
     LEFT JOIN plans p ON p.id = a.plan_id
     WHERE r.moderation_status = 'PENDING'
     ORDER BY r.updated_at ASC LIMIT 300`,
    [],
    (err, reviews) => {
      if (err) return res.status(500).json({ error: 'Unable to load pending reviews.' });
      res.json({ reviews: reviews || [] });
    }
  );
});

app.post('/api/staff/reviews/action', sensitiveLimiter, requireWalletSession, requireSupportStaff, (req, res) => {
  const accountId = typeof req.body?.review_account_id === 'string' ? req.body.review_account_id.trim() : '';
  const action = req.body?.action;
  if (!accountId || !['APPROVE', 'REJECT'].includes(action)) {
    return res.status(400).json({ error: 'A review and approve or reject action are required.' });
  }
  const moderationStatus = action === 'APPROVE' ? 'APPROVED' : 'REJECTED';
  db.serialize(() => {
    db.run('BEGIN IMMEDIATE', beginErr => {
      if (beginErr) return res.status(500).json({ error: 'Unable to start review moderation.' });
      const rollback = (status, error) => db.run('ROLLBACK', () => res.status(status).json({ error }));
      db.run(
        `UPDATE user_reviews SET published = ?, moderation_status = ?, updated_at = CURRENT_TIMESTAMP
         WHERE account_id = ? AND moderation_status = 'PENDING'`,
        [action === 'APPROVE' ? 1 : 0, moderationStatus, accountId],
        function(updateErr) {
          if (updateErr) return rollback(500, 'Unable to update review moderation.');
          if (this.changes !== 1) return rollback(404, 'Pending review not found.');
          db.run(
            'INSERT INTO review_moderation_actions (account_id, reviewer_wallet, action) VALUES (?, ?, ?)',
            [accountId, req.walletAddress, action === 'APPROVE' ? 'APPROVE' : 'REJECT'],
            auditErr => {
              if (auditErr) return rollback(500, 'Unable to record review moderation audit event.');
              db.run('COMMIT', commitErr => {
                if (commitErr) return rollback(500, 'Unable to finish review moderation.');
                res.json({ success: true, moderation_status: moderationStatus });
              });
            }
          );
        }
      );
    });
  });
});

app.post('/api/admin/reviews/action', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  const accountId = req.body?.review_account_id;
  const action = req.body?.action;
  if (typeof accountId !== 'string' || !accountId.trim() || !['PUBLISH', 'HIDE'].includes(action)) {
    return res.status(400).json({ error: 'A valid review account and publish or hide action are required.' });
  }
  const moderationStatus = action === 'PUBLISH' ? 'APPROVED' : 'HIDDEN';
  db.serialize(() => {
    db.run('BEGIN IMMEDIATE', beginErr => {
      if (beginErr) return res.status(500).json({ error: 'Unable to start review moderation.' });
      const rollback = error => db.run('ROLLBACK', () => res.status(500).json({ error }));
      db.run(
        'UPDATE user_reviews SET published = ?, moderation_status = ?, updated_at = CURRENT_TIMESTAMP WHERE account_id = ?',
        [action === 'PUBLISH' ? 1 : 0, moderationStatus, accountId.trim()],
        function(updateErr) {
          if (updateErr) return rollback('Unable to update review publication.');
          if (this.changes !== 1) return db.run('ROLLBACK', () => res.status(404).json({ error: 'Review not found.' }));
          db.run(
            'INSERT INTO review_moderation_actions (account_id, reviewer_wallet, action) VALUES (?, ?, ?)',
            [accountId.trim(), req.walletAddress, action === 'PUBLISH' ? 'APPROVE' : 'HIDE'],
            auditErr => {
              if (auditErr) return rollback('Unable to record review moderation audit event.');
              db.run('COMMIT', commitErr => {
                if (commitErr) return rollback('Unable to finish review moderation.');
                res.json({ success: true, published: action === 'PUBLISH', moderation_status: moderationStatus });
              });
            }
          );
        }
      );
    });
  });
});

app.post('/api/admin/referrals/search', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
  if (username.length < 2 || username.length > 24) {
    return res.status(400).json({ error: 'Enter at least 2 characters of a username to search.' });
  }
  db.all(
    `SELECT u.wallet_address, u.username,
            COALESCE(u.level_one_pct_override, s.level_one_pct, 2) AS referral_pct,
            COALESCE(u.level_two_pct_override, s.level_two_pct, 2) AS level_two_pct
     FROM users u
     LEFT JOIN referral_settings s ON s.id = 1
     WHERE u.username IS NOT NULL AND u.username LIKE ? COLLATE NOCASE
     ORDER BY u.username COLLATE NOCASE LIMIT 50`,
    [`%${username}%`],
    (err, users) => {
      if (err) return res.status(500).json({ error: 'Unable to search users.' });
      res.json({ users: users || [] });
    }
  );
});

app.post('/api/admin/referrals/commission', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  const wallet = req.body?.user_wallet;
  const referralPct = Number(req.body?.referral_pct);
  const levelTwoPct = Number(req.body?.level_two_pct);
  if (typeof wallet !== 'string' || !normalizeWalletAddress(wallet) ||
      !Number.isFinite(referralPct) || referralPct < 0 || referralPct > 100 ||
      !Number.isFinite(levelTwoPct) || levelTwoPct < 0 || levelTwoPct > 100) {
    return res.status(400).json({ error: 'Choose a valid user wallet and level-1 and level-2 rates from 0 to 100%.' });
  }
  const normalizedPct = Math.round(referralPct * 100) / 100;
  const normalizedLevelTwoPct = Math.round(levelTwoPct * 100) / 100;
  db.run(
    `UPDATE users
     SET referral_pct = ?, level_one_pct_override = ?, level_two_pct_override = ?
     WHERE LOWER(wallet_address) = LOWER(?) AND username IS NOT NULL`,
    [normalizedPct, normalizedPct, normalizedLevelTwoPct, wallet],
    function(updateErr) {
      if (updateErr) return res.status(500).json({ error: 'Unable to update the creator commission rate.' });
      if (this.changes !== 1) return res.status(404).json({ error: 'User profile not found.' });
      res.json({ success: true, referral_pct: normalizedPct, level_two_pct: normalizedLevelTwoPct });
    }
  );
});

app.post('/api/admin/referrals/settings/load', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  db.get('SELECT level_one_pct, level_two_pct FROM referral_settings WHERE id = 1', [], (err, settings) => {
    if (err) return res.status(500).json({ error: 'Unable to load referral commission settings.' });
    res.json({
      level_one_pct: Number(settings?.level_one_pct ?? 2),
      level_two_pct: Number(settings?.level_two_pct ?? 2)
    });
  });
});

app.post('/api/admin/referrals/settings/save', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  const levelOnePct = Number(req.body?.level_one_pct);
  const levelTwoPct = Number(req.body?.level_two_pct);
  if (!Number.isFinite(levelOnePct) || levelOnePct < 0 || levelOnePct > 100 ||
      !Number.isFinite(levelTwoPct) || levelTwoPct < 0 || levelTwoPct > 100) {
    return res.status(400).json({ error: 'Enter level-1 and level-2 commission rates from 0 to 100%.' });
  }
  const normalizedLevelOnePct = Math.round(levelOnePct * 100) / 100;
  const normalizedLevelTwoPct = Math.round(levelTwoPct * 100) / 100;
  db.run(
    `INSERT INTO referral_settings (id, level_one_pct, level_two_pct) VALUES (1, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       level_one_pct = excluded.level_one_pct,
       level_two_pct = excluded.level_two_pct`,
    [normalizedLevelOnePct, normalizedLevelTwoPct],
    err => {
      if (err) return res.status(500).json({ error: 'Unable to save the referral commission rates.' });
      res.json({ success: true, level_one_pct: normalizedLevelOnePct, level_two_pct: normalizedLevelTwoPct });
    }
  );
});

app.post('/api/admin/promo-codes/list', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  db.all(
    `SELECT c.code, c.created_at, c.claimed_by, c.claimed_at, p.name AS plan_name
     FROM promo_codes c JOIN plans p ON p.id = c.plan_id
     ORDER BY c.created_at DESC LIMIT 100`,
    [],
    (err, codes) => {
      if (err) return res.status(500).json({ error: 'Unable to load free account codes.' });
      res.json({ codes: codes || [] });
    }
  );
});

app.post('/api/admin/promo-codes/create', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  const planId = Number(req.body?.plan_id);
  if (!Number.isInteger(planId) || planId <= 0) {
    return res.status(400).json({ error: 'Choose an account plan for this code.' });
  }
  db.get('SELECT id, name FROM plans WHERE id = ? AND active = 1', [planId], (planErr, plan) => {
    if (planErr) return res.status(500).json({ error: 'Unable to load the selected account plan.' });
    if (!plan) return res.status(404).json({ error: 'The selected account plan is not available.' });
    const code = `FREE-${crypto.randomBytes(10).toString('hex').toUpperCase()}`;
    db.run(
      'INSERT INTO promo_codes (code, plan_id, created_by) VALUES (?, ?, ?)',
      [code, plan.id, req.body.wallet_address.toLowerCase()],
      (insertErr) => {
        if (insertErr) return res.status(500).json({ error: 'Unable to generate a free account code.' });
        res.json({ success: true, code, plan_name: plan.name });
      }
    );
  });
});

app.post('/api/admin/battlepass/settings', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  const discountPct = Number(req.body?.standard_discount_pct);
  if (!Number.isFinite(discountPct) || discountPct < 0 || discountPct > 100) {
    return res.status(400).json({ error: 'The standard discount must be between 0 and 100%.' });
  }
  const normalizedDiscountPct = Math.round(discountPct * 100) / 100;
  db.serialize(() => {
    db.run('BEGIN IMMEDIATE', beginErr => {
      if (beginErr) return res.status(500).json({ error: 'Unable to start the standard discount update.' });
      const rollback = error => db.run('ROLLBACK', () => res.status(500).json({ error }));
      db.run(
        'UPDATE battlepass_settings SET standard_discount_pct = ? WHERE id = 1',
        [normalizedDiscountPct],
        function(updateErr) {
          if (updateErr) return rollback('Unable to update the standard discount.');
          if (this.changes !== 1) return rollback('Battle pass settings are unavailable.');
          db.run(
            'UPDATE plans SET price_usdt = base_price_usdt',
            [],
            priceErr => {
              if (priceErr) return rollback('Unable to synchronize plan sale prices.');
              db.run('COMMIT', commitErr => {
                if (commitErr) return rollback('Unable to commit the standard discount.');
                res.json({ success: true, standard_discount_pct: normalizedDiscountPct });
              });
            }
          );
        }
      );
    });
  });
});

app.post('/api/admin/battlepass/settings/get', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  db.get('SELECT standard_discount_pct FROM battlepass_settings WHERE id = 1', [], (err, settings) => {
    if (err || !settings) return res.status(500).json({ error: 'Unable to load battle pass settings.' });
    res.json({ settings });
  });
});

app.get('/api/admin/demo-accounts/settings', requireWalletSession, requireAdminSession, (req, res) => {
  db.get(
    `SELECT enabled, expiry_days, initial_balance, updated_at
     FROM demo_account_settings WHERE id = 1`,
    [],
    (err, settings) => {
      if (err) return res.status(500).json({ error: 'Unable to load demo-account settings.' });
      if (!settings) return res.status(500).json({ error: 'Demo-account settings are not initialized.' });
      res.json({
        settings: {
          ...settings,
          enabled: Number(settings.enabled) === 1,
          expiry_days: Number(settings.expiry_days),
          initial_balance: Number(settings.initial_balance)
        }
      });
    }
  );
});

app.post('/api/admin/demo-accounts/settings', sensitiveLimiter, requireWalletSession, requireAdminSession, (req, res) => {
  const { enabled } = req.body || {};
  const expiryDays = Number(req.body?.expiry_days);
  const initialBalance = Math.round(Number(req.body?.initial_balance) * 100) / 100;
  if (typeof enabled !== 'boolean' || !Number.isInteger(expiryDays) || expiryDays < 1 || expiryDays > 365 ||
      !Number.isFinite(initialBalance) || initialBalance < 1 || initialBalance > 100000000) {
    return res.status(400).json({ error: 'Set demo accounts on or off, an expiry from 1 to 365 days, and a balance from $1 to $100,000,000.' });
  }
  if (!enabled) {
    return deleteAllDemoAccounts(err => {
      if (err) {
        console.error('Unable to disable and delete demo accounts:', err.message);
        return res.status(500).json({ error: 'Unable to disable and delete demo accounts.' });
      }
      db.run(
        `UPDATE demo_account_settings SET expiry_days = ?, initial_balance = ?, updated_at = CURRENT_TIMESTAMP
         WHERE id = 1`,
        [expiryDays, initialBalance],
        function(updateErr) {
          if (updateErr) return res.status(500).json({ error: 'Demo accounts were deleted but settings could not be saved.' });
          res.json({ success: true, settings: { enabled: false, expiry_days: expiryDays, initial_balance: initialBalance }, deleted: true });
        }
      );
    });
  }

  db.run(
    `UPDATE demo_account_settings SET enabled = 1, expiry_days = ?, initial_balance = ?,
     updated_at = CURRENT_TIMESTAMP WHERE id = 1`,
    [expiryDays, initialBalance],
    updateErr => {
      if (updateErr) return res.status(500).json({ error: 'Unable to save demo-account settings.' });
      db.run(
        `UPDATE accounts
         SET expires_at = MIN(expires_at, (CAST(strftime('%s', created_at) AS INTEGER) + ? * 86400) * 1000)
         WHERE account_type = 'DEMO' AND expires_at IS NOT NULL`,
        [expiryDays],
        expiryErr => {
          if (expiryErr) return res.status(500).json({ error: 'Settings were saved, but existing demo expiry dates could not be updated.' });
          issueDemoAccountsForAllKnownWallets((issueErr, issued) => {
            if (issueErr) {
              console.error('Unable to issue a demo account after enabling the feature:', issueErr.message);
              return res.status(500).json({ error: 'Demo accounts are enabled, but issuing accounts to existing wallets did not complete.' });
            }
            res.json({
              success: true,
              settings: { enabled: true, expiry_days: expiryDays, initial_balance: initialBalance },
              issued
            });
          });
        }
      );
    }
  );
});

app.post('/api/admin/battlepass/levels/list', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  db.all(
    `SELECT l.level, l.xp_required, d.title FROM battlepass_levels l
     JOIN battlepass_level_definitions d ON d.level = l.level ORDER BY l.level`,
    [],
    (err, levels) => {
    if (err) return res.status(500).json({ error: 'Unable to load battle pass levels.' });
    res.json({ levels: levels || [] });
  });
});

app.post('/api/admin/battlepass/levels/save', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  const level = Number(req.body?.level);
  const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
  if (!Number.isInteger(level) || level < 1 || level > 12 || title.length < 2 || title.length > 40) {
    return res.status(400).json({ error: 'Set a level from 1 to 12 and a title between 2 and 40 characters.' });
  }
  db.run(
    'UPDATE battlepass_level_definitions SET title = ? WHERE level = ?',
    [title, level],
    function(updateErr) {
      if (updateErr) return res.status(500).json({ error: 'Unable to update the level title.' });
      if (this.changes !== 1) return res.status(404).json({ error: 'Battle pass level not found.' });
      res.json({ success: true });
    }
  );
});

app.post('/api/admin/battlepass/plan-rewards/list', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  db.all(
    `SELECT p.id AS plan_id, p.name, p.simulated_capital,
            COALESCE(r.xp_reward, 1000) AS xp_reward,
            COALESCE(r.points_reward, 100) AS points_reward
     FROM plans p LEFT JOIN battlepass_plan_rewards r ON r.plan_id = p.id
     WHERE p.active = 1 ORDER BY p.id`,
    [],
    (err, plans) => {
      if (err) return res.status(500).json({ error: 'Unable to load plan battle pass rewards.' });
      res.json({ plans: plans || [] });
    }
  );
});

app.post('/api/admin/battlepass/plan-rewards/save', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  const planId = Number(req.body?.plan_id);
  const xpReward = Number(req.body?.xp_reward);
  const pointsReward = Number(req.body?.points_reward);
  if (!Number.isInteger(planId) || planId <= 0 ||
      !Number.isSafeInteger(xpReward) || xpReward < 0 ||
      !Number.isSafeInteger(pointsReward) || pointsReward < 0) {
    return res.status(400).json({ error: 'Set a valid plan and non-negative XP and point rewards.' });
  }
  db.get('SELECT id FROM plans WHERE id = ? AND active = 1', [planId], (planErr, plan) => {
    if (planErr) return res.status(500).json({ error: 'Unable to load the selected plan.' });
    if (!plan) return res.status(404).json({ error: 'The selected plan is unavailable.' });
    db.run(
      `INSERT INTO battlepass_plan_rewards (plan_id, xp_reward, points_reward) VALUES (?, ?, ?)
       ON CONFLICT(plan_id) DO UPDATE SET xp_reward = excluded.xp_reward, points_reward = excluded.points_reward`,
      [planId, xpReward, pointsReward],
      (saveErr) => {
        if (saveErr) return res.status(500).json({ error: 'Unable to save plan battle pass rewards.' });
        res.json({ success: true });
      }
    );
  });
});

app.post('/api/admin/battlepass/tasks/list', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  db.all('SELECT * FROM battlepass_tasks ORDER BY active DESC, cadence, id', [], (err, tasks) => {
    if (err) return res.status(500).json({ error: 'Unable to load battle pass tasks.' });
    res.json({ tasks: tasks || [] });
  });
});

app.post('/api/admin/battlepass/tasks/rewards', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  const taskId = Number(req.body?.task_id);
  const xpReward = Number(req.body?.xp_reward);
  const pointsReward = Number(req.body?.points_reward);
  if (!Number.isInteger(taskId) || taskId <= 0 ||
      !Number.isSafeInteger(xpReward) || xpReward < 0 ||
      !Number.isSafeInteger(pointsReward) || pointsReward < 0) {
    return res.status(400).json({ error: 'Set valid non-negative XP and point rewards for a built-in task.' });
  }
  db.run(
    'UPDATE battlepass_tasks SET xp_reward = ?, points_reward = ? WHERE id = ? AND is_builtin = 1',
    [xpReward, pointsReward, taskId],
    function(updateErr) {
      if (updateErr) return res.status(500).json({ error: 'Unable to update built-in task rewards.' });
      if (this.changes !== 1) return res.status(404).json({ error: 'Built-in battle pass task not found.' });
      res.json({ success: true });
    }
  );
});

app.post('/api/admin/battlepass/tasks/save', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  const taskId = req.body?.task_id == null || req.body?.task_id === '' ? null : Number(req.body.task_id);
  const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
  const description = typeof req.body?.description === 'string' ? req.body.description.trim() : '';
  const actionUrl = typeof req.body?.action_url === 'string' ? req.body.action_url.trim() : '';
  const taskType = req.body?.task_type;
  const cadence = req.body?.cadence;
  const xpReward = Number(req.body?.xp_reward);
  const pointsReward = Number(req.body?.points_reward);
  const active = req.body?.active === false ? 0 : 1;
  const validTypes = ['SOCIAL_CLICK', 'WITHDRAWAL'];
  const urlValid = (() => {
    try { return actionUrl.length <= 2048 && new URL(actionUrl).protocol === 'https:'; } catch { return false; }
  })();
  if ((taskId != null && (!Number.isInteger(taskId) || taskId <= 0)) ||
      title.length < 3 || title.length > 100 ||
      description.length < 3 || description.length > 500 ||
      !validTypes.includes(taskType) || !['DAILY', 'WEEKLY', 'MONTHLY'].includes(cadence) ||
      (taskType === 'SOCIAL_CLICK' && !urlValid) ||
      !Number.isSafeInteger(xpReward) || xpReward < 0 ||
      !Number.isSafeInteger(pointsReward) || pointsReward < 0) {
    return res.status(400).json({ error: 'Provide a valid task, cadence, action link (for social tasks), and non-negative XP and point rewards.' });
  }
  const values = [title, description, actionUrl || 'https://x.com/', taskType, cadence, xpReward, pointsReward, active];
  if (taskId == null) {
    return db.run(
      `INSERT INTO battlepass_tasks (title, description, action_url, task_type, cadence, xp_reward, points_reward, active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      values,
      function(insertErr) {
        if (insertErr) return res.status(500).json({ error: 'Unable to create the battle pass task.' });
        res.json({ success: true, task_id: this.lastID });
      }
    );
  }
  db.get('SELECT is_builtin FROM battlepass_tasks WHERE id = ?', [taskId], (taskErr, task) => {
    if (taskErr) return res.status(500).json({ error: 'Unable to load the battle pass task.' });
    if (!task) return res.status(404).json({ error: 'Battle pass task not found.' });
    if (Number(task.is_builtin) === 1) {
      return res.status(400).json({ error: 'Built-in activity tasks only allow their XP and point rewards to be changed.' });
    }
    db.run(
      `UPDATE battlepass_tasks SET title = ?, description = ?, action_url = ?, task_type = ?,
         cadence = ?, xp_reward = ?, points_reward = ?, active = ? WHERE id = ? AND is_builtin = 0`,
      [...values, taskId],
      function(updateErr) {
        if (updateErr) return res.status(500).json({ error: 'Unable to update the battle pass task.' });
        if (this.changes !== 1) return res.status(404).json({ error: 'Battle pass task not found.' });
        res.json({ success: true, task_id: taskId });
      }
    );
  });
});

app.get('/api/user/referrals', requireWalletSession, (req, res) => {
  const wallet = req.query.wallet;
  if (normalizeWalletAddress(wallet, req.walletType) !== req.walletAddress) {
    return res.status(403).json({ error: 'Wallet session does not match the requested referrals.' });
  }

  db.all(
    `SELECT r.created_at, r.paid_amount, r.commission_earned, r.commission_pct, r.level AS referral_level,
            p.name AS plan_name, u.username AS buyer_username
     FROM referrals r
     JOIN plans p ON r.plan_id = p.id
     LEFT JOIN users u ON LOWER(r.referee_wallet) = LOWER(u.wallet_address)
     WHERE LOWER(r.referrer_wallet) = LOWER(?)
     ORDER BY r.created_at DESC`,
    [wallet],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      db.all(
        `SELECT wallet_address, username
         FROM users WHERE LOWER(referred_by) = LOWER(?)
         ORDER BY username COLLATE NOCASE, wallet_address`,
        [wallet],
        (refereesErr, referees) => {
          if (refereesErr) return res.status(500).json({ error: 'Unable to load your referees.' });
          db.get(
            `SELECT COALESCE(u.level_one_pct_override, s.level_one_pct, 2) AS level_one_pct,
                    COALESCE(u.level_two_pct_override, s.level_two_pct, 2) AS level_two_pct
             FROM referral_settings s
             LEFT JOIN users u ON LOWER(u.wallet_address) = LOWER(?)
             WHERE s.id = 1`,
            [wallet],
            (settingsErr, settings) => {
            if (settingsErr) return res.status(500).json({ error: 'Unable to load referral commission settings.' });
            res.json({
              referrals: rows || [],
              referees: referees || [],
              level_one_pct: Number(settings?.level_one_pct ?? 2),
              level_two_pct: Number(settings?.level_two_pct ?? 2)
            });
            }
          );
        }
      );
    }
  );
});

app.post('/api/referrals/withdraw', sensitiveLimiter, requireTradeSignature, (req, res) => {
  const { wallet_address, amount } = req.body;
  const amountValue = Math.round(Number(amount) * 100) / 100;
  const payoutChainId = Number(req.body?.payout_chain_id);
  const payoutAsset = typeof req.body?.payout_asset === 'string' ? req.body.payout_asset.toUpperCase() : '';
  if (normalizeWalletAddress(wallet_address, req.walletType) !== req.walletAddress ||
      !Number.isFinite(amountValue) || amountValue <= 0 ||
      !isValidPayoutSelection(req.walletType, payoutChainId, payoutAsset)) {
    return res.status(400).json({ error: "Invalid withdrawal parameters." });
  }

  const rollback = (status, error) => db.run('ROLLBACK', () => res.status(status).json({ error }));
  db.serialize(() => {
    db.run('BEGIN IMMEDIATE', (beginErr) => {
      if (beginErr) return res.status(500).json({ error: 'Unable to start commission withdrawal.' });
      db.get(
        `SELECT COALESCE(SUM(commission_earned), 0) AS total_earned
         FROM referrals WHERE LOWER(referrer_wallet) = LOWER(?)`,
        [wallet_address],
        (earnedErr, earnedRow) => {
          if (earnedErr) return rollback(500, 'Unable to calculate commission balance.');
          db.get(
            `SELECT COALESCE(SUM(amount), 0) AS total_withdrawn
             FROM referral_withdrawals WHERE LOWER(wallet_address) = LOWER(?) AND status != 'REJECTED'`,
            [wallet_address],
            (withdrawnErr, withdrawnRow) => {
              if (withdrawnErr) return rollback(500, 'Unable to check prior commission withdrawals.');
              const available = Number(earnedRow.total_earned) - Number(withdrawnRow.total_withdrawn);
              if (amountValue > available) {
                return rollback(400, `Requested amount ($${amountValue}) exceeds available commission balance ($${available.toFixed(2)}).`);
              }

              const withdrawalId = `refw_${crypto.randomBytes(7).toString('hex')}`;
              db.all(
                `SELECT id, commission_earned FROM referrals
                 WHERE LOWER(referrer_wallet) = LOWER(?) ORDER BY created_at, id`,
                [wallet_address],
                (referralErr, referrals) => {
                  if (referralErr) return rollback(500, 'Unable to allocate commission transactions.');
                  let previouslyConsumedCents = Math.max(0, Math.round(Number(withdrawnRow.total_withdrawn) * 100));
                  let remainingCents = Math.round(amountValue * 100);
                  const allocations = [];
                  for (const referral of referrals || []) {
                    const earnedCents = Math.max(0, Math.round(Number(referral.commission_earned || 0) * 100));
                    const consumedCents = Math.min(previouslyConsumedCents, earnedCents);
                    previouslyConsumedCents -= consumedCents;
                    const availableCents = earnedCents - consumedCents;
                    const allocatedCents = Math.min(availableCents, remainingCents);
                    if (allocatedCents > 0) {
                      allocations.push({ referralId: referral.id, amount: allocatedCents / 100 });
                      remainingCents -= allocatedCents;
                    }
                    if (remainingCents === 0) break;
                  }
                  if (remainingCents > 0) {
                    return rollback(409, 'Commission records no longer match the available withdrawal balance. Refresh and retry.');
                  }
                  db.run(
                    `INSERT INTO referral_withdrawals
                     (id, wallet_address, amount, status, payout_chain_id, payout_asset)
                     VALUES (?, ?, ?, 'PENDING', ?, ?)`,
                    [withdrawalId, wallet_address, amountValue, payoutChainId, payoutAsset],
                    insertErr => {
                      if (insertErr) return rollback(500, 'Unable to record commission withdrawal.');
                      const saveAllocation = index => {
                        if (index >= allocations.length) {
                          return db.run('COMMIT', commitErr => {
                            if (commitErr) return rollback(500, 'Unable to commit commission withdrawal.');
                            res.json({ success: true, message: 'Commission withdrawal requested successfully.' });
                          });
                        }
                        const allocation = allocations[index];
                        db.run(
                          `INSERT INTO referral_withdrawal_allocations (withdrawal_id, referral_id, amount)
                           VALUES (?, ?, ?)`,
                          [withdrawalId, allocation.referralId, allocation.amount],
                          allocationErr => allocationErr
                            ? rollback(500, 'Unable to record commission transaction allocation.')
                            : saveAllocation(index + 1)
                        );
                      };
                      saveAllocation(0);
                    }
                  );
                }
              );
            }
          );
        }
      );
    });
  });
});

app.post('/api/promo/validate', sensitiveLimiter, requireWalletSession, (req, res) => {
  const code = typeof req.body?.code === 'string' ? req.body.code.trim().toUpperCase() : '';
  if (!code) return res.json({ valid: false });
  db.get('SELECT standard_discount_pct FROM battlepass_settings WHERE id = 1', [], (settingsErr, settings) => {
    if (settingsErr) return res.status(500).json({ error: 'Unable to load current purchase discounts.' });
    const standardDiscountPct = Number(settings?.standard_discount_pct ?? 90);
    db.get(
      `SELECT code, wallet_address, discount_pct, eligible_plan_id, redeemed_at
       FROM battlepass_discount_certificates WHERE UPPER(code) = ?`,
      [code],
      (certificateErr, certificate) => {
        if (certificateErr) return res.status(500).json({ error: 'Unable to validate the discount certificate.' });
        if (certificate) {
          if (certificate.wallet_address.toLowerCase() !== req.walletAddress.toLowerCase()) {
            return res.json({ valid: false, error: 'This discount certificate belongs to another wallet.' });
          }
          if (certificate.redeemed_at) return res.json({ valid: false, error: 'This discount certificate has already been used.' });
          if (certificate.eligible_plan_id != null && req.body?.plan_id != null &&
              Number(req.body.plan_id) !== Number(certificate.eligible_plan_id)) {
            return res.json({ valid: false, error: 'This certificate can only be used for its eligible account type.' });
          }
          return db.get(
            'SELECT name FROM plans WHERE id = ? AND active = 1',
            [certificate.eligible_plan_id],
            (planErr, eligiblePlan) => {
              if (planErr) return res.status(500).json({ error: 'Unable to verify the eligible account type.' });
              if (certificate.eligible_plan_id != null && !eligiblePlan) {
                return res.json({ valid: false, error: 'This certificate’s eligible account type is currently unavailable.' });
              }
              res.json({
                valid: true,
                type: 'PACK_DISCOUNT',
                discount_pct: Number(certificate.discount_pct),
                eligible_plan_id: certificate.eligible_plan_id == null ? null : Number(certificate.eligible_plan_id),
                eligible_plan_name: eligiblePlan?.name || null
              });
            }
          );
        }
        db.get('SELECT wallet_address FROM users WHERE UPPER(discount_code) = ?', [code], (userErr, user) => {
      if (userErr) return res.status(500).json({ error: 'Unable to validate the promo code.' });
      if (user) {
        return res.json({ valid: true, type: 'CREATOR', discount_pct: standardDiscountPct });
      }
      db.get(
        `SELECT discount_bonus_pct FROM battlepass_reward_codes
         WHERE UPPER(code) = ? AND redeemed_at IS NULL`,
        [code],
        (rewardErr, reward) => {
          if (rewardErr) return res.status(500).json({ error: 'Unable to validate the reward code.' });
          if (!reward) return res.json({ valid: false, error: 'Invalid or already-used promo code.' });
          res.json({
            valid: true,
            type: 'BATTLEPASS',
            discount_pct: Math.min(100, standardDiscountPct + Number(reward.discount_bonus_pct)),
            bonus_discount_pct: Number(reward.discount_bonus_pct)
          });
        }
      );
        });
      }
    );
  });
});

app.get('/api/accounts', requireWalletSession, (req, res) => {
  const wallet = req.query.wallet;
  if (typeof wallet !== 'string' || normalizeWalletAddress(wallet) !== req.walletAddress) {
    return res.status(403).json({ error: 'Wallet session does not match the requested accounts.' });
  }

  db.all(
    `SELECT a.*, CASE WHEN a.account_type = 'DEMO' THEN 'Standard Demo' ELSE p.name END AS plan_name,
            CASE WHEN a.account_type = 'DEMO' THEN 0 ELSE p.profit_target END AS profit_target,
            CASE WHEN a.account_type = 'DEMO' THEN 0 ELSE p.max_drawdown_pct END AS max_drawdown_pct,
            CASE WHEN a.account_type = 'DEMO' THEN 0 ELSE p.daily_loss_pct END AS daily_loss_pct,
            CASE WHEN a.account_type = 'DEMO' THEN a.initial_balance ELSE p.simulated_capital END AS simulated_capital
     FROM accounts a 
     JOIN plans p ON a.plan_id = p.id 
     WHERE LOWER(a.wallet_address) = LOWER(?)
       AND (a.account_type != 'DEMO' OR EXISTS (
         SELECT 1 FROM demo_account_settings WHERE id = 1 AND enabled = 1
       ))`,
    [wallet],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({
        accounts: (rows || []).map(account => ({
          ...account,
          status: isDemoAccountExpired(account) ? 'EXPIRED' : account.status
        }))
      });
    }
  );
});

app.post('/api/accounts/demo/reset', sensitiveLimiter, requireWalletSession, requireUserNotSuspended, (req, res) => {
  const accountId = typeof req.body?.account_id === 'string' ? req.body.account_id.trim() : '';
  if (!accountId) return res.status(400).json({ error: 'Choose a demo account to reset.' });
  db.serialize(() => {
    db.run('BEGIN IMMEDIATE', beginErr => {
      if (beginErr) return res.status(500).json({ error: 'Unable to start the demo-account reset.' });
      const rollback = (status, error) => db.run('ROLLBACK', () => res.status(status).json({ error }));
      db.get(
        `SELECT a.* FROM accounts a
         JOIN demo_account_settings s ON s.id = 1 AND s.enabled = 1
         WHERE a.id = ? AND LOWER(a.wallet_address) = LOWER(?) AND a.account_type = 'DEMO'`,
        [accountId, req.walletAddress],
        (accountErr, account) => {
          if (accountErr) return rollback(500, 'Unable to load the demo account.');
          if (!account) return rollback(404, 'Demo account not found or the feature is disabled.');
          if (isDemoAccountExpired(account)) return rollback(410, 'This demo account has expired and cannot be reset.');
          if (Number(account.admin_frozen) === 1) return rollback(403, 'This demo account is frozen by an administrator.');
          const today = new Date().toISOString().slice(0, 10);
          db.run(
            `UPDATE trades SET status = 'CLOSED', pnl = CASE WHEN status = 'PENDING' THEN 0 ELSE COALESCE(pnl, 0) END,
             close_reason = 'DEMO_RESET', cancel_reason = CASE WHEN status = 'PENDING' THEN 'DEMO_RESET' ELSE cancel_reason END,
             closed_at = CURRENT_TIMESTAMP, remaining_units = 0, remaining_size_usd = 0
             WHERE account_id = ? AND status IN ('OPEN', 'PENDING')`,
            [accountId],
            tradeErr => {
              if (tradeErr) return rollback(500, 'Unable to close demo trades before resetting the balance.');
              db.run(
                `UPDATE accounts SET current_balance = initial_balance, current_equity = initial_balance,
                 high_water_mark = initial_balance, daily_starting_balance = initial_balance, risk_day = ?
                 WHERE id = ? AND account_type = 'DEMO' AND expires_at > ?`,
                [today, accountId, Date.now()],
                function(balanceErr) {
                  if (balanceErr) return rollback(500, 'Unable to reset the demo balance.');
                  if (this.changes !== 1) return rollback(410, 'This demo account has expired and cannot be reset.');
                  db.run('COMMIT', commitErr => {
                    if (commitErr) return rollback(500, 'Unable to commit the demo-account reset.');
                    res.json({
                      success: true,
                      balance: Number(account.initial_balance),
                      expires_at: Number(account.expires_at)
                    });
                  });
                }
              );
            }
          );
        }
      );
    });
  });
});

app.get('/api/withdrawals/availability', requireWalletSession, (req, res) => {
  const walletPredicate = req.walletType === 'SOLANA'
    ? 'a.wallet_address = ?'
    : 'LOWER(a.wallet_address) = LOWER(?)';
  const userWalletPredicate = req.walletType === 'SOLANA'
    ? 'u.wallet_address = a.wallet_address'
    : 'LOWER(u.wallet_address) = LOWER(a.wallet_address)';
  db.all(
    `SELECT a.id AS account_id, a.plan_id, a.initial_balance, a.current_balance,
            a.status, a.lock_reason, a.admin_frozen, a.permanent_lock,
            p.name AS plan_name, p.max_drawdown_pct,
            COALESCE(u.admin_suspended, 0) AS user_suspended,
            COALESCE(SUM(CASE WHEN w.status = 'PENDING' THEN w.amount ELSE 0 END), 0) AS pending_withdrawal_amount,
            COALESCE(SUM(CASE WHEN w.status = 'PENDING' THEN 1 ELSE 0 END), 0) AS pending_withdrawal_count
     FROM accounts a
     JOIN plans p ON p.id = a.plan_id
     LEFT JOIN users u ON ${userWalletPredicate}
     LEFT JOIN withdrawals w ON w.account_id = a.id
     WHERE ${walletPredicate} AND a.account_type != 'DEMO'
     GROUP BY a.id
     ORDER BY a.created_at DESC`,
    [req.walletAddress],
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'Unable to load withdrawal availability.' });
      let accounts;
      try {
        accounts = (rows || []).map(account => {
          const withdrawalFloor = getProtectedPayoutBalance(account.initial_balance, account.max_drawdown_pct);
          const pendingAmount = Number(account.pending_withdrawal_amount) || 0;
          const maxWithdrawable = getAvailableGrossWithdrawal(
            account.current_balance,
            withdrawalFloor,
            pendingAmount
          );
          const pending = Number(account.pending_withdrawal_count) > 0;
          let unavailableReason = '';
          if (Number(account.user_suspended) === 1) unavailableReason = 'User access is suspended.';
          else if (Number(account.admin_frozen) === 1) unavailableReason = 'This account is frozen by an administrator.';
          else if (account.status !== 'ACTIVE') unavailableReason = `Account status: ${account.status}.`;
          else if (pending) unavailableReason = 'A withdrawal is already awaiting review.';
          else if (maxWithdrawable <= 0) unavailableReason = 'No balance is currently available above the protected balance.';
          const balanceProgress = withdrawalFloor > 0
            ? Math.min(100, Math.max(0, (Number(account.current_balance || 0) / withdrawalFloor) * 100))
            : 100;
          return {
            account_id: account.account_id,
            plan_name: account.plan_name || 'Trading account',
            initial_balance: Number(account.initial_balance) || 0,
            current_balance: Number(account.current_balance) || 0,
            withdrawal_floor: withdrawalFloor,
            max_withdrawable: Math.max(0, maxWithdrawable),
            pending_withdrawal_amount: pendingAmount,
            pending_withdrawal: pending,
            status: account.status,
            lock_reason: account.lock_reason,
            balance_progress_pct: balanceProgress,
            can_withdraw: !unavailableReason,
            unavailable_reason: unavailableReason
          };
        });
      } catch (calculationError) {
        console.error('Unable to calculate account withdrawal availability:', calculationError.message);
        return res.status(500).json({ error: 'Unable to calculate account withdrawal availability.' });
      }
      res.json({ accounts });
    }
  );
});

app.get('/api/user/account-withdrawals', requireWalletSession, (req, res) => {
  const walletPredicate = req.walletType === 'SOLANA'
    ? 'w.wallet_address = ?'
    : 'LOWER(w.wallet_address) = LOWER(?)';
  const ownerPredicate = req.walletType === 'SOLANA'
    ? 'wallet_address = ?'
    : 'LOWER(wallet_address) = LOWER(?)';
  db.get(`SELECT username FROM users WHERE ${ownerPredicate}`, [req.walletAddress], (ownerErr, owner) => {
    if (ownerErr) return res.status(500).json({ error: 'Unable to load statement owner details.' });
    db.all(
      `SELECT w.id, w.account_id, COALESCE(w.plan_name, p.name, 'Trading account') AS plan_name,
              w.amount AS gross_amount, w.user_amount, w.admin_share, w.status,
              w.payout_chain_id, w.payout_asset, w.payout_tx_hash,
              w.created_at, w.approved_at, w.paid_at
       FROM withdrawals w
       LEFT JOIN accounts a ON a.id = w.account_id
       LEFT JOIN plans p ON p.id = a.plan_id
       WHERE ${walletPredicate} AND w.account_id IS NOT NULL
       ORDER BY w.created_at DESC`,
      [req.walletAddress],
      (err, rows) => {
        if (err) return res.status(500).json({ error: 'Unable to load withdrawal history.' });
        res.json({
          statement_owner: { name: owner?.username || '', wallet_address: req.walletAddress },
          withdrawals: rows || []
        });
      }
    );
  });
});

app.get('/api/user/account-purchases', requireWalletSession, (req, res) => {
  const walletPredicate = req.walletType === 'SOLANA'
    ? 'p.wallet_address = ?'
    : 'LOWER(p.wallet_address) = LOWER(?)';
  const ownerPredicate = req.walletType === 'SOLANA'
    ? 'wallet_address = ?'
    : 'LOWER(wallet_address) = LOWER(?)';
  db.get(`SELECT username FROM users WHERE ${ownerPredicate}`, [req.walletAddress], (ownerErr, owner) => {
    if (ownerErr) return res.status(500).json({ error: 'Unable to load statement owner details.' });
    db.all(
      `SELECT p.tx_hash, p.chain_id, p.account_id, p.quantity,
              COALESCE(p.amount_usdt, 0) AS amount_usdt, p.payment_asset, p.created_at,
              COALESCE(pl.name, 'Trading account') AS plan_name
       FROM purchases p
       LEFT JOIN accounts a ON a.id = p.account_id
       LEFT JOIN plans pl ON pl.id = a.plan_id
       WHERE ${walletPredicate} AND p.chain_id > 0
       ORDER BY p.created_at DESC`,
      [req.walletAddress],
      (err, rows) => {
        if (err) return res.status(500).json({ error: 'Unable to load account purchase history.' });
        res.json({
          statement_owner: { name: owner?.username || '', wallet_address: req.walletAddress },
          purchases: rows || []
        });
      }
    );
  });
});

app.get('/api/accounts/performance', requireWalletSession, (req, res) => {
  db.all(
    `SELECT a.id AS account_id, p.name AS plan_name, a.initial_balance, a.current_balance,
            a.status, a.lock_reason, a.permanent_lock, a.admin_frozen,
            t.id AS trade_id, t.status AS trade_status, t.pnl AS trade_pnl
     FROM accounts a
     JOIN plans p ON p.id = a.plan_id
     LEFT JOIN trades t ON t.account_id = a.id
     WHERE LOWER(a.wallet_address) = LOWER(?)
     ORDER BY a.created_at, t.created_at`,
    [req.walletAddress],
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'Unable to load account performance.' });
      const accounts = new Map();
      for (const row of rows || []) {
        let account = accounts.get(row.account_id);
        if (!account) {
          account = {
            accountId: row.account_id,
            planName: row.plan_name || 'Trading account',
            initialBalance: Number(row.initial_balance || 0),
            currentBalance: Number(row.current_balance || 0),
            status: row.status,
            lockReason: row.lock_reason,
            permanentLock: Number(row.permanent_lock) === 1,
            adminFrozen: Number(row.admin_frozen) === 1,
            trades: []
          };
          accounts.set(row.account_id, account);
        }
        if (row.trade_id) account.trades.push({ status: row.trade_status, pnl: row.trade_pnl });
      }

      const allAccounts = [...accounts.values()];
      const activeAccounts = allAccounts.filter(account =>
        account.status === 'ACTIVE' &&
        !account.lockReason &&
        !account.permanentLock &&
        !account.adminFrozen
      );
      const dllLockedAccounts = allAccounts.filter(account =>
        account.status === 'LOCKED' &&
        account.lockReason === 'DLL' &&
        !account.permanentLock &&
        !account.adminFrozen
      );
      const includedAccounts = [...activeAccounts, ...dllLockedAccounts];
      const accountSummaries = activeAccounts.map(account => ({
        accountId: account.accountId,
        planName: account.planName,
        initialBalance: account.initialBalance,
        currentBalance: account.currentBalance,
        metrics: calculateTradePerformance(account.trades)
      }));
      const allTrades = includedAccounts.flatMap(account => account.trades);
      const includedInitialBalance = includedAccounts.reduce((total, account) => total + account.initialBalance, 0);
      const includedCurrentBalance = includedAccounts.reduce((total, account) => total + account.currentBalance, 0);
      res.json({
        overall: {
          ...calculateTradePerformance(allTrades),
          accountCount: includedAccounts.length,
          activeAccountCount: activeAccounts.length,
          dllLockedAccountCount: dllLockedAccounts.length,
          initialBalance: includedInitialBalance,
          currentBalance: includedCurrentBalance
        },
        accounts: accountSummaries
      });
    }
  );
});

app.get('/api/accounts/details', requireWalletSession, (req, res) => {
  const accountId = req.query.account_id;
  const wallet = req.query.wallet;
  if (!accountId || typeof wallet !== 'string' || normalizeWalletAddress(wallet) !== req.walletAddress) {
    return res.status(403).json({ error: 'Wallet session does not match the requested account.' });
  }

  db.get(
    `SELECT wallet_address FROM accounts WHERE id = ?`,
    [accountId],
    (err, account) => {
      if (err) return res.status(500).json({ error: 'Unable to load account.' });
      if (!account) return res.status(404).json({ error: "Account not found" });
      if (account.wallet_address.toLowerCase() !== wallet.toLowerCase()) {
        return res.status(403).json({ error: 'Wallet does not own this account.' });
      }

      refreshRiskBaselines(accountId, (baselineErr, refreshedAccount) => {
        if (baselineErr) return res.status(500).json({ error: 'Unable to update daily account baselines.' });
        account = refreshedAccount;
        if (isDemoAccountExpired(account)) account.status = 'EXPIRED';
        refreshAccountLock(account, (unlockErr, activeLock) => {
        if (unlockErr) return res.status(500).json({ error: 'Unable to refresh account lock status.' });
        db.all(`SELECT * FROM trades WHERE account_id = ? ORDER BY created_at DESC`, [accountId], (err2, trades) => {
        if (err2) return res.status(500).json({ error: 'Unable to load account trades.' });
        const totalProfit = account.current_equity - account.initial_balance;
        const profitTarget = Number(account.profit_target) || 0;
        const initialBalance = Number(account.initial_balance) || 0;
        const profitProgress = profitTarget > 0
          ? Math.min(100, Math.max(0, (totalProfit / profitTarget) * 100))
          : 0;
        const profitTargetPercent = initialBalance > 0 && profitTarget > 0
          ? (profitTarget / initialBalance) * 100
          : 0;
        
        const isDemo = account.account_type === DEMO_ACCOUNT_TYPE;
        const maxAllowedDD = isDemo ? 0 : account.initial_balance * (account.max_drawdown_pct / 100);
        const mllFloor = getMllFloor(account, account);
        const riskBalance = getRiskBalance(account);
        const currentDD = Math.max(0, account.high_water_mark - riskBalance);
        const ddProgress = maxAllowedDD > 0 ? Math.min(100, Math.max(0, (currentDD / maxAllowedDD) * 100)) : 0;

        const maxAllowedDLL = isDemo ? 0 : account.daily_starting_balance * (account.daily_loss_pct / 100);
        const currentDLL = Math.max(0, account.daily_starting_balance - riskBalance);
        const dllProgress = maxAllowedDLL > 0 ? Math.min(100, Math.max(0, (currentDLL / maxAllowedDLL) * 100)) : 0;
        const withdrawalFloor = isDemo ? 0 : getProtectedPayoutBalance(account.initial_balance, account.max_drawdown_pct);
        const withdrawableAmount = isDemo ? 0 : getAvailableGrossWithdrawal(
          account.current_balance,
          withdrawalFloor,
          Number(account.pending_withdrawal_amount || 0)
        );

        let consistencyScore = 100;
        if (trades && trades.length > 0) {
          const closedTrades = trades.filter(t => t.status === 'CLOSED');
          if (closedTrades.length > 0) {
            const profits = closedTrades.map(t => t.pnl);
            const maxWin = Math.max(...profits, 0);
            const totalPnLSum = profits.reduce((a, b) => a + b, 0);
            if (totalPnLSum > 0) {
              consistencyScore = Math.max(20, Math.round(100 - ((maxWin / totalPnLSum) * 50)));
            }
          }
        }

        db.all(
          `SELECT day, opening_balance, closing_balance, profit
           FROM daily_account_summaries WHERE account_id = ? ORDER BY day`,
          [accountId],
          (summaryErr, dailySummaries) => {
            if (summaryErr) return res.status(500).json({ error: 'Unable to load daily profit history.' });
            db.all(
              'SELECT day, body, updated_at FROM account_trade_journals WHERE account_id = ? ORDER BY day',
              [accountId],
              (journalErr, journalEntries) => {
                if (journalErr) return res.status(500).json({ error: 'Unable to load account trade journal entries.' });
                res.json({
                  account,
                  lock: activeLock,
                  metrics: {
                    profitProgress: profitProgress.toFixed(1),
                    profitTargetPercent: profitTargetPercent.toFixed(1),
                    profitTarget: account.profit_target,
                    currentProfit: totalProfit,
                    ddProgress: ddProgress.toFixed(1),
                    maxAllowedDD,
                    currentDD,
                    mllFloor,
                    dllProgress: dllProgress.toFixed(1),
                    maxAllowedDLL,
                    currentDLL,
                    withdrawalFloor,
                    pendingWithdrawalAmount: Number(account.pending_withdrawal_amount || 0),
                    withdrawableAmount,
                    withdrawalPending: Number(account.pending_withdrawal_amount || 0) > 0,
                    riskBalance,
                    consistencyScore
                  },
                  dailySummaries: dailySummaries || [],
                  journalEntries: journalEntries || [],
                  trades: trades || []
                });
              }
            );
          }
        );
        });
      });
      });
    }
  );
});

app.put('/api/accounts/:accountId/journal', sensitiveLimiter, requireWalletSession, (req, res) => {
  const { accountId } = req.params;
  const { day, body } = req.body || {};
  if (typeof day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(day) ||
      !Number.isFinite(Date.parse(`${day}T00:00:00.000Z`)) ||
      new Date(`${day}T00:00:00.000Z`).toISOString().slice(0, 10) !== day ||
      day > new Date().toISOString().slice(0, 10)) {
    return res.status(400).json({ error: 'Choose a valid calendar day that is not in the future.' });
  }
  if (typeof body !== 'string' || body.length > 5000) {
    return res.status(400).json({ error: 'Journal entries must be text of 5,000 characters or fewer.' });
  }
  const journalText = body.trim();
  if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(journalText)) {
    return res.status(400).json({ error: 'Journal entries cannot contain control characters.' });
  }

  db.get(
    'SELECT wallet_address FROM accounts WHERE id = ?',
    [accountId],
    (accountErr, account) => {
      if (accountErr) return res.status(500).json({ error: 'Unable to verify account ownership.' });
      if (!account || account.wallet_address?.toLowerCase() !== req.walletAddress) {
        return res.status(403).json({ error: 'You do not own this account.' });
      }

      if (!journalText) {
        return db.run(
          'DELETE FROM account_trade_journals WHERE account_id = ? AND day = ?',
          [accountId, day],
          function(deleteErr) {
            if (deleteErr) return res.status(500).json({ error: 'Unable to delete the journal entry.' });
            res.json({ entry: null, deleted: this.changes > 0 });
          }
        );
      }

      db.run(
        `INSERT INTO account_trade_journals (account_id, day, body, updated_at)
         VALUES (?, ?, ?, CURRENT_TIMESTAMP)
         ON CONFLICT(account_id, day) DO UPDATE SET
           body = excluded.body,
           updated_at = CURRENT_TIMESTAMP`,
        [accountId, day, journalText],
        (saveErr) => {
          if (saveErr) return res.status(500).json({ error: 'Unable to save the journal entry.' });
          db.get(
            'SELECT day, body, updated_at FROM account_trade_journals WHERE account_id = ? AND day = ?',
            [accountId, day],
            (entryErr, entry) => {
              if (entryErr) return res.status(500).json({ error: 'Unable to confirm the saved journal entry.' });
              res.json({ entry });
            }
          );
        }
      );
    }
  );
});

// --- SECURE PURCHASE ENDPOINT (WITH MULTI-CHAIN ON-CHAIN VERIFICATION) ---
function findUsedFinancialTransactionId(transactionId, callback) {
  const isEvmTransaction = /^0x[0-9a-f]{64}$/i.test(transactionId);
  const comparisonFor = column => isEvmTransaction
    ? `LOWER(${column}) = LOWER(?)`
    : `${column} = ?`;
  db.get(
    `SELECT EXISTS(SELECT 1 FROM purchases WHERE chain_id > 0 AND ${comparisonFor('tx_hash')})
         OR EXISTS(SELECT 1 FROM withdrawals WHERE payout_tx_hash IS NOT NULL AND ${comparisonFor('payout_tx_hash')})
         OR EXISTS(SELECT 1 FROM referral_withdrawals WHERE payout_tx_hash IS NOT NULL AND ${comparisonFor('payout_tx_hash')}) AS used`,
    [transactionId, transactionId, transactionId],
    (err, row) => callback(err, Boolean(row?.used))
  );
}

app.post('/api/accounts/purchase', sensitiveLimiter, requireWalletSession, requireUserNotSuspended, async (req, res) => {
  const { wallet_address, plan_id, tx_hash, chain_id } = req.body;
  const paymentMethod = req.body?.payment_method === 'BALANCE' ? 'BALANCE' : 'CHAIN';
  const paymentAsset = typeof req.body?.payment_asset === 'string' ? req.body.payment_asset.toUpperCase() : 'USDT';
  const quantity = Number(req.body?.quantity ?? 1);
  const maxPurchaseQuantity = 10;
  const promoCode = typeof req.body?.promo_code === 'string' ? req.body.promo_code.trim().toUpperCase() : '';
  if (req.body?.disclaimer_version !== DISCLAIMER_VERSION ||
      req.body?.terms_accepted !== true ||
      req.body?.simulated_funds_acknowledged !== true) {
    return res.status(400).json({ error: 'Confirm the current disclaimers and simulated-funds acknowledgement before purchasing.' });
  }
  if (normalizeWalletAddress(wallet_address, req.walletType) !== req.walletAddress ||
      !Number.isInteger(Number(plan_id)) || Number(plan_id) <= 0 ||
      !Number.isInteger(quantity) || quantity < 1 || quantity > maxPurchaseQuantity ||
      (req.body?.promo_code != null && (typeof req.body.promo_code !== 'string' || req.body.promo_code.length > 32))) {
    return res.status(400).json({ error: `Provide a valid plan and a quantity from 1 to ${maxPurchaseQuantity}.` });
  }

  const dbGet = (sql, params = []) => new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => err ? reject(err) : resolve(row));
  });
  try {
    const [plan, settings, referralSettings] = await Promise.all([
      dbGet('SELECT * FROM plans WHERE id = ? AND active = 1', [Number(plan_id)]),
      dbGet('SELECT standard_discount_pct FROM battlepass_settings WHERE id = 1'),
      dbGet('SELECT level_one_pct, level_two_pct FROM referral_settings WHERE id = 1')
    ]);
    if (!plan) return res.status(404).json({ error: 'Plan not found.' });
    const standardDiscountPct = Math.max(0, Math.min(100, Number(settings?.standard_discount_pct ?? 90)));
    const levelOneCommissionPct = Math.max(0, Math.min(100, Number(referralSettings?.level_one_pct ?? 2)));
    const levelTwoCommissionPct = Math.max(0, Math.min(100, Number(referralSettings?.level_two_pct ?? 2)));
    let rewardCode = null;
    let packCertificate = null;
    let referrerWallet = null;
    let referralCommissionPct = 10;
    let bonusDiscountPct = 0;
    if (promoCode) {
      const [certificate, creator, coupon] = await Promise.all([
        dbGet(
          `SELECT code, wallet_address, discount_pct, eligible_plan_id, redeemed_at
           FROM battlepass_discount_certificates WHERE UPPER(code) = ?`,
          [promoCode]
        ),
        dbGet('SELECT wallet_address, level_one_pct_override FROM users WHERE UPPER(discount_code) = ?', [promoCode]),
        dbGet(
          `SELECT code, wallet_address, discount_bonus_pct FROM battlepass_reward_codes
           WHERE UPPER(code) = ? AND redeemed_at IS NULL`,
          [promoCode]
        )
      ]);
      if (certificate) {
        if (certificate.wallet_address.toLowerCase() !== wallet_address.toLowerCase()) {
          return res.status(403).json({ error: 'This discount certificate belongs to another wallet.' });
        }
        if (certificate.redeemed_at) return res.status(409).json({ error: 'This discount certificate has already been used.' });
        if (certificate.eligible_plan_id != null && Number(certificate.eligible_plan_id) !== Number(plan_id)) {
          return res.status(400).json({ error: 'This discount certificate can only be used for its eligible account type.' });
        }
        if (quantity !== 1) return res.status(400).json({ error: 'A discount certificate can only be used to buy one account.' });
        packCertificate = certificate;
      } else if (creator) {
        referrerWallet = creator.wallet_address;
        referralCommissionPct = Number(creator.level_one_pct_override ?? levelOneCommissionPct);
      } else if (coupon && coupon.wallet_address.toLowerCase() === wallet_address.toLowerCase()) {
        rewardCode = coupon;
        bonusDiscountPct = Number(coupon.discount_bonus_pct);
      } else {
        return res.status(400).json({ error: 'Invalid, used, or wallet-bound promo code.' });
      }
    }

    const totalDiscountPct = packCertificate
      ? Number(packCertificate.discount_pct)
      : promoCode ? Math.min(100, standardDiscountPct + bonusDiscountPct) : 0;
    const finalPrice = Math.round(Number(plan.base_price_usdt) * (100 - totalDiscountPct)) / 100;
    const totalPrice = Math.round(finalPrice * quantity * 100) / 100;
    const isFreeRedemption = finalPrice === 0;
    if (isFreeRedemption && quantity > 1) {
      return res.status(400).json({ error: 'Free or fully discounted purchases are limited to one account per checkout.' });
    }
    let normalizedTxHash;
    let purchaseChainId = 0;
    let payerAddress = null;
    if (!isFreeRedemption && paymentMethod === 'BALANCE') {
      normalizedTxHash = `balance_${crypto.randomBytes(16).toString('hex')}`;
    } else if (!isFreeRedemption) {
      if (typeof tx_hash !== 'string' || !Number.isInteger(Number(chain_id)) ||
          !['USDT', 'USDC'].includes(paymentAsset)) {
        return res.status(400).json({ error: 'A valid payment transaction and network are required.' });
      }
      purchaseChainId = Number(chain_id);
      let verification;
      if (purchaseChainId === 101) {
        const paymentWallet = req.body?.payment_wallet_address;
        if (req.walletType !== 'SOLANA' ||
            normalizeWalletAddress(paymentWallet, 'SOLANA') !== wallet_address) {
          return res.status(403).json({ error: 'Solana payments are available only to the active Solana wallet.' });
        }
        if (!/^[1-9A-HJ-NP-Za-km-z]{64,90}$/.test(tx_hash)) {
          return res.status(400).json({ error: 'A valid Solana transaction signature is required.' });
        }
        verification = await verifySolanaPurchase(tx_hash, paymentWallet, paymentAsset, totalPrice);
        payerAddress = paymentWallet;
      } else {
        if (req.walletType !== 'EVM') {
          return res.status(403).json({ error: 'EVM payments are available only to the active EVM wallet.' });
        }
        if (!/^0x[0-9a-fA-F]{64}$/.test(tx_hash)) {
          return res.status(400).json({ error: 'A valid EVM payment transaction is required.' });
        }
        verification = await verifyMultiChainPurchase(
          tx_hash, purchaseChainId, wallet_address, totalPrice, TREASURY_WALLET, paymentAsset
        );
        payerAddress = wallet_address;
      }
      if (!verification.success) return res.status(400).json({ error: verification.error });
      normalizedTxHash = purchaseChainId === 101 ? tx_hash : tx_hash.toLowerCase();
    } else {
      normalizedTxHash = rewardCode
        ? `pass_${rewardCode.code.toLowerCase()}`
        : `free_${crypto.randomBytes(16).toString('hex')}`;
    }
    const recordedPaymentAsset = isFreeRedemption ? 'FREE' : paymentMethod === 'BALANCE' ? 'USD' : paymentAsset;

    db.run('INSERT OR IGNORE INTO users (wallet_address) VALUES (?)', [wallet_address], (userErr) => {
      if (userErr) return res.status(500).json({ error: 'Unable to prepare the purchasing account.' });
      db.get(
        `SELECT COALESCE(xp_reward, 1000) AS xp_reward, COALESCE(points_reward, 100) AS points_reward
         FROM battlepass_plan_rewards WHERE plan_id = ?`,
        [Number(plan_id)],
        (rewardErr, planReward) => {
          if (rewardErr) return res.status(500).json({ error: 'Unable to load plan battle pass rewards.' });
          const xpAward = Number(planReward?.xp_reward ?? 1000) * quantity;
          const pointsAward = Number(planReward?.points_reward ?? 100) * quantity;
          const accountIds = Array.from({ length: quantity }, () => `acc_${crypto.randomBytes(8).toString('hex')}`);
          const accountId = accountIds[0];
          db.serialize(() => {
            db.run('BEGIN IMMEDIATE', (beginErr) => {
              if (beginErr) return res.status(500).json({ error: 'Unable to start account provisioning.' });
              const rollback = (status, error) => db.run('ROLLBACK', () => res.status(status).json({ error }));
              db.get(
                'SELECT admin_suspended, admin_suspend_reason FROM users WHERE LOWER(wallet_address) = LOWER(?)',
                [wallet_address],
                (userErr, user) => {
                  if (userErr) return rollback(500, 'Unable to verify user account access.');
                  if (Number(user?.admin_suspended) === 1) {
                    return rollback(403, `This user account is suspended by an administrator${user.admin_suspend_reason ? `: ${user.admin_suspend_reason}` : '.'}`);
                  }
                  db.run(
                    `INSERT INTO purchases (
                       tx_hash, chain_id, wallet_address, account_id, quantity, amount_usdt, payment_asset, payer_address
                     )
                     SELECT ?, ?, ?, ?, ?, ?, ?, ?
                     WHERE NOT EXISTS (
                       SELECT 1 FROM purchases
                       WHERE chain_id > 0
                         AND ${purchaseChainId === 101 ? 'tx_hash = ?' : 'LOWER(tx_hash) = LOWER(?)'}
                     )
                       AND NOT EXISTS (
                       SELECT 1 FROM withdrawals
                       WHERE payout_tx_hash IS NOT NULL
                         AND ${purchaseChainId === 101 ? 'payout_tx_hash = ?' : 'LOWER(payout_tx_hash) = LOWER(?)'}
                     )
                       AND NOT EXISTS (
                       SELECT 1 FROM referral_withdrawals
                       WHERE payout_tx_hash IS NOT NULL
                         AND ${purchaseChainId === 101 ? 'payout_tx_hash = ?' : 'LOWER(payout_tx_hash) = LOWER(?)'}
                     )`,
                    [
                      normalizedTxHash, purchaseChainId, wallet_address, accountId, quantity,
                      totalPrice, recordedPaymentAsset, payerAddress,
                      normalizedTxHash, normalizedTxHash, normalizedTxHash
                    ],
                    function(purchaseErr) {
                      if (purchaseErr) {
                        console.error('Unable to record verified purchase and payment amount:', purchaseErr.message);
                        const duplicatePurchase = /UNIQUE constraint failed: purchases\.tx_hash|PRIMARY KEY constraint failed/i
                          .test(purchaseErr.message || '');
                        return rollback(
                          duplicatePurchase ? 409 : 500,
                          duplicatePurchase
                            ? 'This transaction or discount code has already been used.'
                            : 'Unable to record the verified purchase amount.'
                        );
                      }
                      if (this.changes !== 1) return rollback(409, 'This transaction ID has already been used.');
                  const provisionAccounts = (index, onComplete) => {
                    if (index >= accountIds.length) return onComplete();
                    db.run(
                      `INSERT INTO accounts (id, wallet_address, plan_id, initial_balance, current_balance,
                         current_equity, high_water_mark, daily_starting_balance, risk_day, status)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE')`,
                      [
                        accountIds[index], wallet_address, Number(plan_id), plan.simulated_capital,
                        plan.simulated_capital, plan.simulated_capital, plan.simulated_capital,
                        plan.simulated_capital, new Date().toISOString().slice(0, 10)
                      ],
                      accountErr => accountErr
                        ? rollback(500, 'Unable to provision all purchased accounts.')
                        : provisionAccounts(index + 1, onComplete)
                    );
                  };
                  const provisionAndReward = () => provisionAccounts(0, () => {
                      const finishPurchase = () => db.run('COMMIT', (commitErr) => {
                        if (commitErr) return rollback(500, 'Unable to commit account provisioning.');
                        res.json({
                          success: true,
                          account_id: accountId,
                          account_ids: accountIds,
                          quantity,
                          xp_awarded: isFreeRedemption ? 0 : xpAward,
                          points_awarded: isFreeRedemption ? 0 : pointsAward,
                          message: isFreeRedemption
                            ? 'Free battle pass account provisioned successfully.'
                            : `${quantity} account${quantity === 1 ? '' : 's'} provisioned; payment verified successfully.`
                        });
                      });
                      const recordReferralCommissions = () => {
                        if (!referrerWallet || referrerWallet.toLowerCase() === wallet_address.toLowerCase()) {
                          return finishPurchase();
                        }
                        db.run(
                          `UPDATE users SET referred_by = ?
                           WHERE LOWER(wallet_address) = LOWER(?)
                             AND (referred_by IS NULL OR TRIM(referred_by) = '')`,
                          [referrerWallet, wallet_address],
                          attributionErr => {
                            if (attributionErr) return rollback(500, 'Unable to save referral attribution.');
                            db.run(
                              `INSERT INTO referrals
                               (referrer_wallet, referee_wallet, plan_id, paid_amount, commission_earned, commission_pct, level, purchase_tx_hash, purchase_chain_id)
                                VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)`,
                              [
                                referrerWallet,
                                wallet_address,
                                Number(plan_id),
                                totalPrice,
                                totalPrice * referralCommissionPct / 100,
                                referralCommissionPct,
                                normalizedTxHash,
                                purchaseChainId
                              ],
                              referralErr => {
                                if (referralErr) return rollback(500, 'Unable to record the direct referral commission.');
                                db.get(
                                  'SELECT referred_by, level_two_pct_override FROM users WHERE LOWER(wallet_address) = LOWER(?)',
                                  [referrerWallet],
                                  (parentErr, parent) => {
                                    if (parentErr) return rollback(500, 'Unable to load level-2 referral attribution.');
                                    const secondLevelWallet = parent?.referred_by;
                                    const secondLevelCommissionPct = Number(parent?.level_two_pct_override ?? levelTwoCommissionPct);
                                    if (!secondLevelWallet ||
                                        secondLevelWallet.toLowerCase() === wallet_address.toLowerCase() ||
                                        secondLevelWallet.toLowerCase() === referrerWallet.toLowerCase()) {
                                      return finishPurchase();
                                    }
                                    db.run(
                                      `INSERT INTO referrals
                                       (referrer_wallet, referee_wallet, plan_id, paid_amount, commission_earned, commission_pct, level, purchase_tx_hash, purchase_chain_id)
                                       VALUES (?, ?, ?, ?, ?, ?, 2, ?, ?)`,
                                      [
                                        secondLevelWallet,
                                        wallet_address,
                                        Number(plan_id),
                                        totalPrice,
                                        totalPrice * secondLevelCommissionPct / 100,
                                        secondLevelCommissionPct,
                                        normalizedTxHash,
                                        purchaseChainId
                                      ],
                                      levelTwoErr => levelTwoErr
                                        ? rollback(500, 'Unable to record the level-2 referral commission.')
                                        : finishPurchase()
                                    );
                                  }
                                );
                              }
                            );
                          }
                        );
                      };
                      if (isFreeRedemption) return recordReferralCommissions();
                      db.run('INSERT OR IGNORE INTO battlepass_users (wallet_address) VALUES (?)', [wallet_address], (battlePassErr) => {
                        if (battlePassErr) return rollback(500, 'Unable to prepare battle pass purchase rewards.');
                        db.run(
                          `UPDATE battlepass_users SET xp = xp + ?, points = points + ?, updated_at = CURRENT_TIMESTAMP
                           WHERE LOWER(wallet_address) = LOWER(?)`,
                          [xpAward, pointsAward, wallet_address],
                          (balanceErr) => {
                            if (balanceErr) return rollback(500, 'Unable to apply battle pass purchase rewards.');
                            db.run(
                              `INSERT INTO battlepass_events (id, wallet_address, event_type, reference_id, xp, points)
                               VALUES (?, ?, 'PURCHASE', ?, ?, ?)`,
                              [`bpe_${crypto.randomBytes(10).toString('hex')}`, wallet_address, normalizedTxHash, xpAward, pointsAward],
                              (eventErr) => eventErr
                                ? rollback(500, 'Unable to record battle pass purchase rewards.')
                                : recordReferralCommissions()
                            );
                          }
                        );
                      });
                    });
                  const completeProvisioning = () => {
                    if (isFreeRedemption || paymentMethod !== 'BALANCE') return provisionAndReward();
                    db.run(
                      `UPDATE users SET cash_balance_cents = cash_balance_cents - ?
                       WHERE ${walletSqlPredicate('wallet_address', req.walletType)} AND cash_balance_cents >= ?`,
                      [Math.round(totalPrice * 100), wallet_address, Math.round(totalPrice * 100)],
                      function(balanceErr) {
                        if (balanceErr) return rollback(500, 'Unable to debit the user cash balance for this purchase.');
                        if (this.changes !== 1) return rollback(409, 'Insufficient cash balance for this purchase.');
                        db.get(
                          `SELECT cash_balance_cents FROM users
                           WHERE ${walletSqlPredicate('wallet_address', req.walletType)}`,
                          [wallet_address],
                          (afterErr, balanceRow) => {
                            if (afterErr || !balanceRow) return rollback(500, 'Unable to verify the cash balance debit.');
                            db.run(
                              `INSERT INTO user_cash_balance_ledger
                               (id, wallet_address, entry_type, delta_cents, balance_after_cents, reference_id, description)
                               VALUES (?, ?, 'ACCOUNT_PURCHASE', ?, ?, ?, ?)`,
                              [
                                crypto.randomUUID(), wallet_address, -Math.round(totalPrice * 100), balanceRow.cash_balance_cents,
                                normalizedTxHash, `${quantity} account purchase${quantity === 1 ? '' : 's'}`
                              ],
                              ledgerErr => ledgerErr
                                ? rollback(500, 'Unable to record the cash balance purchase ledger entry.')
                                : provisionAndReward()
                            );
                          }
                        );
                      }
                    );
                  };
                  if (packCertificate) {
                    return db.run(
                      `UPDATE battlepass_discount_certificates
                       SET redeemed_at = CURRENT_TIMESTAMP, purchase_tx_hash = ?
                       WHERE code = ? AND LOWER(wallet_address) = LOWER(?) AND redeemed_at IS NULL
                         AND (eligible_plan_id IS NULL OR eligible_plan_id = ?)`,
                      [normalizedTxHash, packCertificate.code, wallet_address, Number(plan_id)],
                      function(redeemErr) {
                        if (redeemErr) return rollback(500, 'Unable to redeem the discount certificate.');
                        if (this.changes !== 1) return rollback(409, 'This discount certificate has already been used or is not eligible for this account type.');
                        completeProvisioning();
                      }
                    );
                  }
                  if (!rewardCode) return completeProvisioning();
                  db.run(
                    `UPDATE battlepass_reward_codes SET redeemed_at = CURRENT_TIMESTAMP
                     WHERE code = ? AND LOWER(wallet_address) = LOWER(?) AND redeemed_at IS NULL`,
                    [rewardCode.code, wallet_address],
                    function(redeemErr) {
                      if (redeemErr) return rollback(500, 'Unable to redeem the battle pass discount code.');
                      if (this.changes !== 1) return rollback(409, 'This battle pass discount code has already been used.');
                      completeProvisioning();
                    }
                  );
                    }
                  );
                }
              );
            });
          });
        }
      );
    });
  } catch (error) {
    console.error('Unable to calculate purchase price:', error.message);
    return res.status(500).json({ error: 'Unable to calculate the current purchase price.' });
  }
});

// --- SECURE WITHDRAWAL REQUEST ENDPOINT ---
app.post('/api/withdrawals/request', sensitiveLimiter, requireTradeSignature, requireUserNotSuspended, (req, res) => {
    const { account_id, wallet_address, amount } = req.body;
    const amountValue = Math.round(Number(amount) * 100) / 100;
    const payoutChainId = Number(req.body?.payout_chain_id);
    const payoutAsset = typeof req.body?.payout_asset === 'string' ? req.body.payout_asset.toUpperCase() : '';
    const userIp = req.ip;

    if (normalizeWalletAddress(wallet_address, req.walletType) !== req.walletAddress ||
        !account_id || !Number.isFinite(amountValue) || amountValue <= 0 ||
        !isValidPayoutSelection(req.walletType, payoutChainId, payoutAsset)) {
        return res.status(400).json({ success: false, error: "Invalid request parameters." });
    }

    const rollback = (status, error) => db.run('ROLLBACK', () => res.status(status).json({ success: false, error }));
    db.serialize(() => {
      db.run('BEGIN IMMEDIATE', (beginErr) => {
        if (beginErr) return res.status(500).json({ success: false, error: 'Unable to start withdrawal request.' });
        db.get(`
            SELECT a.*, p.name as plan_name, p.max_drawdown_pct,
                   COALESCE(u.admin_suspended, 0) AS user_suspended, u.admin_suspend_reason
            FROM accounts a 
            JOIN plans p ON a.plan_id = p.id 
            LEFT JOIN users u ON LOWER(u.wallet_address) = LOWER(a.wallet_address)
            WHERE a.id = ? AND LOWER(a.wallet_address) = LOWER(?)
        `, [account_id, wallet_address], (accountErr, account) => {
          if (accountErr) return rollback(500, 'Unable to load account.');
          if (!account) return rollback(404, 'Account not found or wallet mismatch.');
          if (Number(account.user_suspended) === 1) {
            return rollback(403, `This user account is suspended by an administrator${account.admin_suspend_reason ? `: ${account.admin_suspend_reason}` : '.'}`);
          }
          if (Number(account.admin_frozen) === 1) return rollback(403, 'This account is frozen by an administrator.');
          if (account.status !== 'ACTIVE') return rollback(400, 'Account is not active.');

          db.get(
            `SELECT COALESCE(SUM(amount), 0) AS pending_amount, COUNT(*) AS pending_count FROM withdrawals
             WHERE account_id = ? AND status = 'PENDING'`,
            [account_id],
            (sumErr, row) => {
              if (sumErr) return rollback(500, 'Unable to verify pending payouts.');
              if (Number(row.pending_count) > 0) {
                return rollback(409, 'A withdrawal is already awaiting admin review; trading remains frozen until it is resolved.');
              }
              const withdrawalFloor = getProtectedPayoutBalance(account.initial_balance, account.max_drawdown_pct);
              const pendingAmount = Number(row.pending_amount) || 0;
              const maxAllowableWithdrawal = getAvailableGrossWithdrawal(
                account.current_balance,
                withdrawalFloor,
                pendingAmount
              );
              if (amountValue > maxAllowableWithdrawal) {
                return rollback(400, `Withdrawal exceeds the amount above the protected account balance of $${withdrawalFloor.toLocaleString()}. Available to request: $${maxAllowableWithdrawal.toFixed(2)} USDT.`);
              }

              const withdrawalId = `WDR-${crypto.randomBytes(5).toString('hex').toUpperCase()}`;
              const { gross, userAmount, adminShare } = splitWithdrawal(amountValue);
              db.run(
                `INSERT INTO withdrawals
                 (id, account_id, wallet_address, type, plan_name, amount, user_amount, admin_share,
                  user_ip, payout_chain_id, payout_asset, status, funds_deducted, created_at)
                 VALUES (?, ?, ?, 'PROFIT_SPLIT', ?, ?, ?, ?, ?, ?, ?, 'PENDING', 0, datetime('now'))`,
                [
                  withdrawalId, account_id, wallet_address, account.plan_name, gross,
                  userAmount, adminShare, userIp, payoutChainId, payoutAsset
                ],
                (insertErr) => {
                  if (insertErr) return rollback(500, 'Unable to record withdrawal request.');
                  db.run('COMMIT', (commitErr) => {
                    if (commitErr) return rollback(500, 'Unable to complete withdrawal request.');
                    res.json({
                      success: true,
                      message: 'Withdrawal request submitted for admin review.',
                      gross_amount: gross,
                      user_amount: userAmount,
                      admin_share: adminShare,
                      protected_balance: withdrawalFloor
                    });
                  });
                }
              );
            }
          );
        });
      });
    });
});

app.post('/api/withdrawals/cash-balance/request', sensitiveLimiter, requireTradeSignature, requireUserNotSuspended, (req, res) => {
  const wallet = req.body?.wallet_address;
  let amount;
  try {
    amount = normalizeCashAmount(req.body?.amount);
  } catch {
    return res.status(400).json({ success: false, error: 'Withdrawal amounts must be positive values with at most two decimal places.' });
  }
  const payoutChainId = Number(req.body?.payout_chain_id);
  const payoutAsset = typeof req.body?.payout_asset === 'string' ? req.body.payout_asset.toUpperCase() : '';
  if (normalizeWalletAddress(wallet, req.walletType) !== req.walletAddress ||
      !isValidPayoutSelection(req.walletType, payoutChainId, payoutAsset)) {
    return res.status(400).json({ success: false, error: 'Enter a valid withdrawal amount and supported payout network and asset.' });
  }
  const withdrawalId = `CBW-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;
  const { gross, userAmount, adminShare } = splitWithdrawal(amount);
  const rollback = (status, error) => db.run('ROLLBACK', () => res.status(status).json({ success: false, error }));
  db.serialize(() => {
    db.run('BEGIN IMMEDIATE', beginErr => {
      if (beginErr) return res.status(500).json({ success: false, error: 'Unable to start the cash balance withdrawal.' });
      db.get(
        `SELECT cash_balance_cents, admin_suspended, admin_suspend_reason
         FROM users WHERE ${walletSqlPredicate('wallet_address', req.walletType)}`,
        [req.walletAddress],
        (userErr, user) => {
          if (userErr) return rollback(500, 'Unable to load your cash balance.');
          if (!user) return rollback(404, 'User profile not found.');
          if (Number(user.admin_suspended) === 1) {
            return rollback(403, `This user account is suspended by an administrator${user.admin_suspend_reason ? `: ${user.admin_suspend_reason}` : '.'}`);
          }
          if (Number(user.cash_balance_cents) < Math.round(gross * 100)) return rollback(409, 'Insufficient cash balance for this withdrawal.');
          db.run(
            `UPDATE users SET cash_balance_cents = cash_balance_cents - ?
             WHERE ${walletSqlPredicate('wallet_address', req.walletType)} AND cash_balance_cents >= ?`,
            [Math.round(gross * 100), req.walletAddress, Math.round(gross * 100)],
            function(debitErr) {
              if (debitErr) return rollback(500, 'Unable to reserve the cash balance for withdrawal.');
              if (this.changes !== 1) return rollback(409, 'Insufficient cash balance for this withdrawal.');
              db.get(
                `SELECT cash_balance_cents FROM users WHERE ${walletSqlPredicate('wallet_address', req.walletType)}`,
                [req.walletAddress],
                (balanceErr, balance) => {
                  if (balanceErr || !balance) return rollback(500, 'Unable to verify your cash balance after withdrawal.');
                  db.run(
                    `INSERT INTO withdrawals
                     (id, account_id, wallet_address, type, plan_name, amount, user_amount, admin_share,
                      user_ip, payout_chain_id, payout_asset, status, funds_deducted, created_at)
                     VALUES (?, NULL, ?, 'CASH_BALANCE', 'Cash balance', ?, ?, ?, ?, ?, ?, 'PENDING', 1, datetime('now'))`,
                    [
                      withdrawalId, req.walletAddress, gross, userAmount, adminShare,
                      req.ip, payoutChainId, payoutAsset
                    ],
                    insertErr => {
                      if (insertErr) return rollback(500, 'Unable to create the cash balance withdrawal request.');
                      db.run(
                        `INSERT INTO user_cash_balance_ledger
                         (id, wallet_address, entry_type, delta_cents, balance_after_cents, reference_id, description)
                         VALUES (?, ?, 'WITHDRAWAL_REQUEST', ?, ?, ?, ?)`,
                        [
                          crypto.randomUUID(), req.walletAddress, -Math.round(gross * 100), balance.cash_balance_cents,
                          withdrawalId, `Withdrawal requested: $${userAmount.toFixed(2)} ${payoutAsset} net; 10% admin share`
                        ],
                        ledgerErr => {
                          if (ledgerErr) return rollback(500, 'Unable to record the cash balance withdrawal ledger entry.');
                          db.run('COMMIT', commitErr => {
                            if (commitErr) return rollback(500, 'Unable to commit the withdrawal request.');
                            res.json({
                              success: true,
                              withdrawal_id: withdrawalId,
                              gross,
                              user_amount: userAmount,
                              admin_share: adminShare,
                              balance_usd: Number(balance.cash_balance_cents) / 100,
                              message: `Withdrawal submitted: $${gross.toFixed(2)} gross, $${userAmount.toFixed(2)} to you, and $${adminShare.toFixed(2)} admin share.`
                            });
                          });
                        }
                      );
                    }
                  );
                }
              );
            }
          );
        }
      );
    });
  });
});

function loadAdminWithdrawals(req, res) {
  db.all(
    `SELECT w.id, w.account_id, w.wallet_address, w.amount, w.status, w.created_at, w.approved_at,
     w.payout_tx_hash, w.funds_deducted,
     CASE WHEN w.type = 'CASH_BALANCE' THEN 'CASH_BALANCE' ELSE 'ACCOUNT' END as type,
     CASE WHEN w.type = 'CASH_BALANCE' THEN 'Cash balance' ELSE p.name END as plan_name,
     w.user_ip, a.current_balance AS account_balance,
     a.initial_balance, a.high_water_mark, a.admin_frozen, a.admin_freeze_reason,
     COALESCE(u.username, '') AS username,
     p.max_drawdown_pct,
     COALESCE(w.user_amount, ROUND(w.amount * 0.9, 2)) AS user_amount,
     COALESCE(w.admin_share, ROUND(w.amount - ROUND(w.amount * 0.9, 2), 2)) AS admin_share,
     w.payout_chain_id, COALESCE(w.payout_asset, 'USDT') AS payout_asset
     FROM withdrawals w
     LEFT JOIN accounts a ON w.account_id = a.id
     LEFT JOIN plans p ON a.plan_id = p.id
     LEFT JOIN users u ON LOWER(u.wallet_address) = LOWER(w.wallet_address)
     UNION ALL
     SELECT id as id, NULL as account_id, wallet_address, amount, status, created_at,
      NULL AS approved_at, payout_tx_hash, NULL AS funds_deducted,
      'COMMISSION' as type, 'Referral Commission' as plan_name, NULL AS user_ip, NULL as account_balance,
      NULL AS initial_balance, NULL AS high_water_mark, NULL AS admin_frozen,
      NULL AS admin_freeze_reason,
      COALESCE((SELECT username FROM users WHERE LOWER(wallet_address) = LOWER(referral_withdrawals.wallet_address)), '') AS username,
      NULL AS max_drawdown_pct, amount AS user_amount, 0 AS admin_share,
      payout_chain_id, COALESCE(payout_asset, 'USDT') AS payout_asset
     FROM referral_withdrawals
     ORDER BY created_at DESC`,
    [],
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'Unable to load withdrawal queue.' });
      const withdrawals = rows || [];
      const accountIds = [...new Set(withdrawals.filter(row => row.type === 'ACCOUNT').map(row => row.account_id))];
      db.all(
        `SELECT li.wallet_address, li.ip_address, MIN(li.created_at) AS first_seen, MAX(li.created_at) AS last_seen,
                COUNT(*) AS login_count
         FROM user_login_ip_events li
         WHERE li.created_at >= datetime('now', '-180 days')
           AND LOWER(li.wallet_address) IN (
             SELECT LOWER(wallet_address) FROM withdrawals WHERE wallet_address IS NOT NULL
             UNION SELECT LOWER(wallet_address) FROM referral_withdrawals WHERE wallet_address IS NOT NULL
           )
         GROUP BY LOWER(li.wallet_address), li.ip_address`,
        [],
        (ipErr, loginRows) => {
          if (ipErr) return res.status(500).json({ error: 'Unable to load payout login IP history.' });
          db.all(
            `SELECT a.id, a.wallet_address, a.plan_id, p.name AS plan_name, a.status, a.initial_balance,
                    a.current_balance, a.current_equity, a.created_at, a.admin_frozen
             FROM accounts a LEFT JOIN plans p ON p.id = a.plan_id
             WHERE LOWER(a.wallet_address) IN (
               SELECT LOWER(wallet_address) FROM withdrawals WHERE wallet_address IS NOT NULL
               UNION SELECT LOWER(wallet_address) FROM referral_withdrawals WHERE wallet_address IS NOT NULL
             )
             ORDER BY a.created_at DESC`,
            [],
            (accountErr, accountRows) => {
              if (accountErr) return res.status(500).json({ error: 'Unable to load payout account history.' });
              db.all(
                `SELECT t.id, t.account_id, t.symbol, t.side, t.entry_price, t.size_usd, t.pnl,
                        t.status, t.created_at, t.closed_at, t.order_type, t.trigger_price
                 FROM trades t
                 WHERE t.account_id IN (
                   SELECT a.id FROM accounts a
                   WHERE LOWER(a.wallet_address) IN (
                     SELECT LOWER(wallet_address) FROM withdrawals WHERE wallet_address IS NOT NULL
                     UNION SELECT LOWER(wallet_address) FROM referral_withdrawals WHERE wallet_address IS NOT NULL
                   )
                 )
                 ORDER BY t.created_at DESC`,
                [],
                (tradeErr, tradeRows) => {
                  if (tradeErr) return res.status(500).json({ error: 'Unable to load payout trade history.' });
                  db.all(
                    `WITH withdrawal_wallets AS (
                       SELECT LOWER(wallet_address) AS wallet_address FROM withdrawals WHERE wallet_address IS NOT NULL
                       UNION SELECT LOWER(wallet_address) FROM referral_withdrawals WHERE wallet_address IS NOT NULL
                     ),
                     target_ips AS (
                       SELECT DISTINCT ip_address FROM user_login_ip_events
                       WHERE created_at >= datetime('now', '-180 days')
                         AND LOWER(wallet_address) IN (SELECT wallet_address FROM withdrawal_wallets)
                     )
                     SELECT DISTINCT LOWER(li.wallet_address) AS wallet_address, li.ip_address,
                            COALESCE(u.username, '') AS username, a.id AS account_id,
                            p.name AS plan_name, a.status AS account_status
                     FROM user_login_ip_events li
                     JOIN target_ips ti ON ti.ip_address = li.ip_address
                     LEFT JOIN users u ON LOWER(u.wallet_address) = LOWER(li.wallet_address)
                     LEFT JOIN accounts a ON LOWER(a.wallet_address) = LOWER(li.wallet_address)
                     LEFT JOIN plans p ON p.id = a.plan_id
                     WHERE li.created_at >= datetime('now', '-180 days')
                     ORDER BY LOWER(li.wallet_address), li.ip_address, a.created_at DESC`,
                    [],
                    (relatedErr, relatedRows) => {
                      if (relatedErr) return res.status(500).json({ error: 'Unable to load wallets sharing payout login IPs.' });
                      db.all(
                        `SELECT r.referrer_wallet, r.referee_wallet, r.plan_id, r.paid_amount,
                                r.commission_earned, r.commission_pct, r.level, r.created_at,
                                r.purchase_tx_hash, r.purchase_chain_id, p.name AS plan_name,
                                purchase.account_id AS purchase_account_id,
                                purchase.amount_usdt AS purchase_amount_usdt,
                                purchase.quantity AS purchase_quantity
                         FROM referrals r LEFT JOIN plans p ON p.id = r.plan_id
                         LEFT JOIN purchases purchase ON purchase.tx_hash = r.purchase_tx_hash
                         WHERE LOWER(r.referrer_wallet) IN (
                           SELECT LOWER(wallet_address) FROM referral_withdrawals
                         )
                         ORDER BY r.created_at DESC`,
                        [],
                        (referralErr, referralRows) => {
                          if (referralErr) return res.status(500).json({ error: 'Unable to load referral payout provenance.' });
                          db.all(
                            `SELECT allocation.withdrawal_id, allocation.amount AS allocated_amount,
                                    r.referrer_wallet, r.referee_wallet, r.plan_id, r.paid_amount,
                                    r.commission_earned, r.commission_pct, r.level, r.created_at,
                                    r.purchase_tx_hash, r.purchase_chain_id, p.name AS plan_name,
                                    purchase.account_id AS purchase_account_id,
                                    purchase.amount_usdt AS purchase_amount_usdt,
                                    purchase.quantity AS purchase_quantity
                             FROM referral_withdrawal_allocations allocation
                             JOIN referrals r ON r.id = allocation.referral_id
                             LEFT JOIN plans p ON p.id = r.plan_id
                             LEFT JOIN purchases purchase ON purchase.tx_hash = r.purchase_tx_hash
                             ORDER BY allocation.withdrawal_id, r.created_at, r.id`,
                            [],
                            (allocationErr, allocationRows) => {
                              if (allocationErr) return res.status(500).json({ error: 'Unable to load referral payout allocations.' });
                              const keyWallet = value => String(value || '').toLowerCase();
                              const loginIps = new Map();
                              for (const row of loginRows || []) {
                                const key = keyWallet(row.wallet_address);
                                loginIps.set(key, [...(loginIps.get(key) || []), row]);
                              }
                              const accountsByWallet = new Map();
                              const accountsById = new Map();
                              for (const row of accountRows || []) {
                                const key = keyWallet(row.wallet_address);
                                accountsByWallet.set(key, [...(accountsByWallet.get(key) || []), { ...row, trades: [] }]);
                                accountsById.set(row.id, accountsByWallet.get(key)[accountsByWallet.get(key).length - 1]);
                              }
                              for (const trade of tradeRows || []) {
                                const account = accountsById.get(trade.account_id);
                                if (account) account.trades.push(trade);
                              }
                              const relatedByTarget = new Map();
                              for (const row of relatedRows || []) {
                                const relatedKey = `${keyWallet(row.wallet_address)}|${row.ip_address}`;
                                const related = relatedByTarget.get(relatedKey) || {
                                  wallet_address: row.wallet_address,
                                  username: row.username,
                                  ip_address: row.ip_address,
                                  accounts: []
                                };
                                if (row.account_id && !related.accounts.some(account => account.account_id === row.account_id)) {
                                  related.accounts.push({
                                    account_id: row.account_id,
                                    plan_name: row.plan_name,
                                    status: row.account_status
                                  });
                                }
                                relatedByTarget.set(relatedKey, related);
                              }
                              const referralsByWallet = new Map();
                              for (const row of referralRows || []) {
                                const key = keyWallet(row.referrer_wallet);
                                referralsByWallet.set(key, [...(referralsByWallet.get(key) || []), row]);
                              }
                              const referralsByWithdrawal = new Map();
                              for (const row of allocationRows || []) {
                                referralsByWithdrawal.set(
                                  row.withdrawal_id,
                                  [...(referralsByWithdrawal.get(row.withdrawal_id) || []), row]
                                );
                              }
                              const relatedWalletsByIp = new Map();
                              for (const related of relatedByTarget.values()) {
                                relatedWalletsByIp.set(
                                  related.ip_address,
                                  [...(relatedWalletsByIp.get(related.ip_address) || []), related]
                                );
                              }
                              res.json({
                                withdrawals: withdrawals.map(row => {
                                  const key = keyWallet(row.wallet_address);
                                  const ips = loginIps.get(key) || [];
                                  return {
                                    ...row,
                                    trades: row.type === 'ACCOUNT'
                                      ? (accountsById.get(row.account_id)?.trades || [])
                                      : [],
                                    login_ips: ips,
                                    accounts: accountsByWallet.get(key) || [],
                                    related_wallets: [...new Map(
                                      ips.flatMap(ip => relatedWalletsByIp.get(ip.ip_address) || [])
                                        .filter(related => keyWallet(related.wallet_address) !== key)
                                        .map(related => [`${keyWallet(related.wallet_address)}|${related.ip_address}`, related])
                                    ).values()],
                                    referral_transactions: row.type === 'COMMISSION'
                                      ? (referralsByWithdrawal.get(row.id) || referralsByWallet.get(key) || [])
                                      : [],
                                    referral_transactions_exact: row.type === 'COMMISSION' && referralsByWithdrawal.has(row.id)
                                  };
                                })
                              });
                            }
                          );
                        }
                      );
                    }
                  );
                }
              );
            }
          );
        }
      );
    }
  );
}

app.get('/api/admin/withdrawals', requireWalletSession, requireAdminSession, loadAdminWithdrawals);
app.post('/api/admin/withdrawals', sensitiveLimiter, requireTradeSignature, requireAdminWallet, loadAdminWithdrawals);

app.post('/api/admin/hedging-alerts', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  db.all(
    `SELECT h.id, h.wallet_address, COALESCE(u.username, '') AS username, h.symbol,
     h.attempted_account_id, h.attempted_side, h.conflicting_side, h.created_at,
     GROUP_CONCAT(DISTINCT CASE WHEN ha.account_id != h.attempted_account_id THEN ha.account_id END) AS conflicting_account_ids,
     COUNT(DISTINCT CASE WHEN a.admin_frozen = 1 THEN a.id END) AS frozen_account_count
     FROM hedging_alerts h
     LEFT JOIN users u ON LOWER(u.wallet_address) = LOWER(h.wallet_address)
     JOIN hedging_alert_accounts ha ON ha.alert_id = h.id
     JOIN accounts a ON a.id = ha.account_id
     GROUP BY h.id
     HAVING COUNT(DISTINCT CASE WHEN a.admin_frozen = 1 THEN a.id END) > 0
     ORDER BY h.created_at DESC LIMIT 100`,
    [],
    (err, alerts) => {
      if (err) return res.status(500).json({ error: 'Unable to load hedging alerts.' });
      res.json({ alerts: alerts || [] });
    }
  );
});

app.post('/api/admin/users/search', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
  if (query.length < 2 || query.length > 100 || !/^[a-z0-9_]+$/i.test(query)) {
    return res.status(400).json({ error: 'Enter at least 2 letters, numbers, or underscores to search by username or wallet.' });
  }
  db.all(
    `SELECT u.wallet_address, u.username, u.created_at,
            COALESCE(u.cash_balance_cents, 0) / 100.0 AS cash_balance_usd,
            COALESCE(u.admin_suspended, 0) AS admin_suspended, u.admin_suspend_reason,
            (SELECT l.locked_at FROM wallet_security_locks l
             WHERE LOWER(l.wallet_address) = LOWER(u.wallet_address) AND l.cleared_at IS NULL
             ORDER BY l.id DESC LIMIT 1) AS security_locked_at,
            (SELECT i.ip_address FROM wallet_security_locks l
             JOIN ip_security_incidents i ON i.id = l.incident_id
             WHERE LOWER(l.wallet_address) = LOWER(u.wallet_address) AND l.cleared_at IS NULL
             ORDER BY l.id DESC LIMIT 1) AS security_lock_ip,
            (SELECT COUNT(*) FROM user_login_ip_events li
             WHERE LOWER(li.wallet_address) = LOWER(u.wallet_address) AND li.is_new_ip = 1
               AND li.created_at >= datetime('now', '-180 days')) AS new_ip_count,
            (SELECT COUNT(*) FROM accounts a WHERE LOWER(a.wallet_address) = LOWER(u.wallet_address)) AS account_count,
            (SELECT COUNT(*) FROM accounts a
             WHERE a.wallet_address = u.wallet_address
               AND a.status = 'ACTIVE'
               AND COALESCE(a.lock_reason, '') = ''
               AND COALESCE(a.permanent_lock, 0) = 0
               AND COALESCE(a.admin_frozen, 0) = 0
               AND NOT EXISTS (
                 SELECT 1 FROM withdrawals w
                 WHERE w.account_id = a.id AND w.status = 'PENDING'
               )) AS eligible_trade_account_count
     FROM users u
     WHERE instr(LOWER(COALESCE(u.username, '')), LOWER(?)) > 0
        OR instr(LOWER(u.wallet_address), LOWER(?)) > 0
     ORDER BY CASE WHEN LOWER(u.username) = LOWER(?) THEN 0 ELSE 1 END,
              u.username COLLATE NOCASE, u.wallet_address
     LIMIT 25`,
    [query, query, query],
    (err, users) => {
      if (err) return res.status(500).json({ error: 'Unable to search user profiles.' });
      res.json({ users: users || [] });
    }
  );
});

app.post('/api/admin/users/balance/challenge', sensitiveLimiter, requireWalletSession, requireAdminSession, (req, res) => {
  const targetWallet = typeof req.body?.target_wallet === 'string'
    ? normalizeWalletAddress(req.body.target_wallet.trim())
    : null;
  const operation = req.body?.operation;
  let amount;
  try {
    amount = normalizeCashAmount(req.body?.amount);
  } catch {
    return res.status(400).json({ error: 'Balance adjustments must be positive values with at most two decimal places.' });
  }
  const amountCents = Math.round(amount * 100);
  const reason = typeof req.body?.reason === 'string' ? req.body.reason.trim() : '';
  if (!targetWallet || !['CREDIT', 'DEBIT'].includes(operation) ||
      reason.length < 3 || reason.length > 200) {
    return res.status(400).json({ error: 'Provide a valid user wallet, positive amount in cents, operation, and reason.' });
  }
  const now = Date.now();
  for (const [id, challenge] of adminBalanceChallenges) {
    if (challenge.expiresAt <= now) adminBalanceChallenges.delete(id);
  }
  if (adminBalanceChallenges.size >= 5000) {
    return res.status(503).json({ error: 'Administrator balance authorization is temporarily unavailable.' });
  }
  const challengeId = crypto.randomUUID();
  const expiresAt = now + 2 * 60 * 1000;
  const message = [
    'Blastrr administrator cash balance adjustment',
    `Admin wallet: ${req.walletAddress}`,
    `Target wallet: ${targetWallet}`,
    `Operation: ${operation}`,
    `Amount: ${(amountCents / 100).toFixed(2)} USD`,
    `Reason: ${reason}`,
    `Nonce: ${crypto.randomBytes(24).toString('hex')}`,
    `Expires: ${expiresAt}`
  ].join('\n');
  adminBalanceChallenges.set(challengeId, {
    adminWallet: req.walletAddress,
    walletType: req.walletType,
    targetWallet,
    targetWalletType: getWalletType(targetWallet),
    operation,
    amount: amountCents / 100,
    reason,
    message,
    expiresAt
  });
  res.json({ challenge_id: challengeId, challenge: message });
});

app.post('/api/admin/users/balance/adjust', sensitiveLimiter, requireWalletSession, requireAdminSession, (req, res) => {
  const challengeId = typeof req.body?.challenge_id === 'string' ? req.body.challenge_id : '';
  const challenge = adminBalanceChallenges.get(challengeId);
  adminBalanceChallenges.delete(challengeId);
  if (!challenge || challenge.expiresAt <= Date.now() ||
      challenge.adminWallet !== req.walletAddress || challenge.walletType !== req.walletType ||
      typeof req.body?.signature !== 'string') {
    return res.status(401).json({ error: 'Administrator balance challenge expired or already used.' });
  }
  try {
    if (!verifyTradeSignature(req.walletAddress, req.walletType, challenge.message, req.body.signature)) {
      return res.status(401).json({ error: 'Administrator wallet signature does not match this balance adjustment.' });
    }
  } catch {
    return res.status(401).json({ error: 'Administrator wallet signature could not be verified.' });
  }
  const rollback = (status, error) => db.run('ROLLBACK', () => res.status(status).json({ error }));
  db.serialize(() => {
    db.run('BEGIN IMMEDIATE', beginErr => {
      if (beginErr) return res.status(500).json({ error: 'Unable to start the balance adjustment.' });
      db.get(
        `SELECT wallet_address FROM users WHERE ${walletSqlPredicate('wallet_address', challenge.targetWalletType)}`,
        [challenge.targetWallet],
        (userErr, user) => {
          if (userErr) return rollback(500, 'Unable to find the target user.');
          if (!user) return rollback(404, 'Target user was not found.');
          const sign = challenge.operation === 'CREDIT' ? 1 : -1;
          db.run(
            `UPDATE users SET cash_balance_cents = cash_balance_cents + ?
             WHERE ${walletSqlPredicate('wallet_address', challenge.targetWalletType)} AND cash_balance_cents + ? >= 0`,
            [sign * Math.round(challenge.amount * 100), challenge.targetWallet, sign * Math.round(challenge.amount * 100)],
            function(updateErr) {
              if (updateErr) return rollback(500, 'Unable to update the user cash balance.');
              if (this.changes !== 1) return rollback(409, 'The debit exceeds the user cash balance.');
              db.get(
              `SELECT cash_balance_cents FROM users WHERE ${walletSqlPredicate('wallet_address', challenge.targetWalletType)}`,
                [challenge.targetWallet],
                (balanceErr, balance) => {
                  if (balanceErr || !balance) return rollback(500, 'Unable to verify the updated cash balance.');
                  db.run(
                    `INSERT INTO user_cash_balance_ledger
                     (id, wallet_address, entry_type, delta_cents, balance_after_cents, description, admin_wallet)
                     VALUES (?, ?, ?, ?, ?, ?, ?)`,
                    [
                      crypto.randomUUID(), challenge.targetWallet,
                      challenge.operation === 'CREDIT' ? 'ADMIN_CREDIT' : 'ADMIN_DEBIT',
                      sign * Math.round(challenge.amount * 100), balance.cash_balance_cents, challenge.reason, req.walletAddress
                    ],
                    ledgerErr => {
                      if (ledgerErr) return rollback(500, 'Unable to record the administrator balance adjustment.');
                      db.run('COMMIT', commitErr => {
                        if (commitErr) return rollback(500, 'Unable to commit the balance adjustment.');
                        res.json({ success: true, balance_usd: Number(balance.cash_balance_cents) / 100 });
                      });
                    }
                  );
                }
              );
            }
          );
        }
      );
    });
  });
});

app.post('/api/admin/users/action', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  const { user_wallet: wallet, action } = req.body;
  const normalizedWallet = normalizeWalletAddress(wallet);
  const reason = typeof req.body.reason === 'string' ? req.body.reason.trim() : '';
  if (!normalizedWallet ||
      !['SUSPEND', 'RESTORE', 'CLEAR_IP_SOFT_LOCK'].includes(action) ||
      (action === 'SUSPEND' && (!reason || reason.length > 500))) {
    return res.status(400).json({ error: 'Choose a valid user, action, and a suspension reason (up to 500 characters).' });
  }
  if (action === 'CLEAR_IP_SOFT_LOCK') {
    if (reason.length > 500) return res.status(400).json({ error: 'The review note must be 500 characters or fewer.' });
    return clearWalletSecurityLock(db, normalizedWallet, req.walletAddress, reason, (clearErr, result) => {
      if (clearErr) {
        console.error('Unable to clear wallet security lock:', clearErr.message);
        return res.status(500).json({ error: 'Unable to clear wallet security lock.' });
      }
      if (!result.cleared) return res.status(404).json({ error: 'No active IP security lock exists for this wallet.' });
      res.json({ success: true, message: 'Wallet security lock cleared after review.' });
    });
  }
  const suspended = action === 'SUSPEND' ? 1 : 0;
  db.serialize(() => {
    db.run('BEGIN IMMEDIATE', beginErr => {
      if (beginErr) return res.status(500).json({ error: 'Unable to start user suspension update.' });
      const rollback = (status, error) => db.run('ROLLBACK', () => res.status(status).json({ error }));
      db.run(
        `UPDATE users SET admin_suspended = ?, admin_suspend_reason = ?, admin_suspended_by = ?,
           admin_suspended_at = CASE WHEN ? = 1 THEN CURRENT_TIMESTAMP ELSE NULL END
         WHERE LOWER(wallet_address) = LOWER(?)`,
        [suspended, suspended ? reason : null, suspended ? req.body.wallet_address : null, suspended, normalizedWallet],
        function(updateErr) {
          if (updateErr) return rollback(500, 'Unable to update user suspension.');
          if (this.changes !== 1) return rollback(404, 'User not found.');
          db.run(
            `INSERT INTO user_admin_actions (wallet_address, admin_wallet, action, reason)
             VALUES (?, ?, ?, ?)`,
            [normalizedWallet, req.body.wallet_address.toLowerCase(), action, suspended ? reason : null],
            insertErr => {
              if (insertErr) return rollback(500, 'Unable to record the user suspension audit event.');
              db.run('COMMIT', commitErr => {
                if (commitErr) return rollback(500, 'Unable to commit user suspension update.');
                res.json({
                  success: true,
                  message: suspended
                    ? 'User suspended. Account purchases, new trades, and withdrawals are disabled; sign-in, viewing, and closing existing trades remain available.'
                    : 'User suspension removed. Per-account freezes and risk locks remain in effect.'
                });
              });
            }
          );
        }
      );
    });
  });
});

app.post('/api/admin/users/accounts', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  const wallet = req.body?.user_wallet;
  const normalizedWallet = normalizeWalletAddress(wallet);
  if (!normalizedWallet) {
    return res.status(400).json({ error: 'Choose a valid user wallet.' });
  }
  loadAdminUserSecurity(normalizedWallet, (securityErr, security) => {
    if (securityErr) return res.status(securityErr.message === 'User not found.' ? 404 : 500).json({ error: "Unable to load this user's security details." });
    db.all(
      `SELECT a.id, a.wallet_address, a.plan_id, a.initial_balance, a.current_balance, a.current_equity,
       a.high_water_mark, a.daily_starting_balance, a.status, a.lock_reason, a.locked_until,
       a.permanent_lock, a.admin_frozen, a.admin_freeze_reason, a.created_at, p.name AS plan_name,
       p.max_drawdown_pct, p.daily_loss_pct,
       EXISTS(SELECT 1 FROM withdrawals w WHERE w.account_id = a.id AND w.status = 'PENDING') AS withdrawal_pending
       FROM accounts a JOIN plans p ON a.plan_id = p.id
       WHERE LOWER(a.wallet_address) = LOWER(?)
       ORDER BY CASE WHEN a.status = 'ACTIVE' THEN 0 ELSE 1 END, a.created_at DESC`,
      [wallet],
      (err, accounts) => {
        if (err) return res.status(500).json({ error: "Unable to load this user's accounts." });
        const rows = accounts || [];
        const loadNext = index => {
          if (index >= rows.length) {
            return db.all(
              `SELECT 'PURCHASE' AS transaction_type, p.created_at, NULL AS paid_at,
                      p.amount_usdt AS amount, NULL AS gross_amount, NULL AS admin_share,
                      COALESCE(p.payment_asset, 'USDT') AS asset, p.chain_id,
                      p.tx_hash AS transaction_id, p.tx_hash,
                      p.quantity, COALESCE(pl.name, 'Trading account') AS description,
                      CASE WHEN p.chain_id > 0 THEN 'VERIFIED' ELSE 'FREE' END AS status,
                      p.account_id
               FROM purchases p
               LEFT JOIN accounts a ON a.id = p.account_id
               LEFT JOIN plans pl ON pl.id = a.plan_id
               WHERE LOWER(p.wallet_address) = LOWER(?)
               UNION ALL
               SELECT 'ACCOUNT_WITHDRAWAL' AS transaction_type, w.created_at, w.paid_at,
                      COALESCE(w.user_amount, ROUND(w.amount * 0.9, 2)) AS amount,
                      w.amount AS gross_amount, w.admin_share,
                      COALESCE(w.payout_asset, 'USDT') AS asset, w.payout_chain_id AS chain_id,
                      w.id AS transaction_id, w.payout_tx_hash AS tx_hash, 1 AS quantity,
                      COALESCE(pl.name, w.plan_name, 'Trading account') AS description,
                      w.status, w.account_id
               FROM withdrawals w
               LEFT JOIN accounts a ON a.id = w.account_id
               LEFT JOIN plans pl ON pl.id = a.plan_id
               WHERE LOWER(w.wallet_address) = LOWER(?)
               UNION ALL
               SELECT 'REFERRAL_WITHDRAWAL' AS transaction_type, rw.created_at, rw.paid_at,
                      rw.amount AS amount, rw.amount AS gross_amount, 0 AS admin_share,
                      COALESCE(rw.payout_asset, 'USDT') AS asset, rw.payout_chain_id AS chain_id,
                      rw.id AS transaction_id, rw.payout_tx_hash AS tx_hash, 1 AS quantity, 'Referral commission' AS description,
                      rw.status, NULL AS account_id
               FROM referral_withdrawals rw
               WHERE LOWER(rw.wallet_address) = LOWER(?)
               UNION ALL
               SELECT 'CASH_BALANCE_LEDGER' AS transaction_type, created_at, NULL AS paid_at,
                      delta_cents / 100.0 AS amount, NULL AS gross_amount, NULL AS admin_share,
                      'USD' AS asset, NULL AS chain_id, id AS transaction_id, NULL AS tx_hash,
                      1 AS quantity,
                      entry_type || ' · ' || COALESCE(description, '') ||
                        ' · balance after $' || printf('%.2f', balance_after_cents / 100.0) ||
                        CASE WHEN reference_id IS NULL THEN '' ELSE ' · reference ' || reference_id END AS description,
                      entry_type AS status, NULL AS account_id
               FROM user_cash_balance_ledger
               WHERE ${walletSqlPredicate('wallet_address', getWalletType(wallet))}
               ORDER BY created_at DESC`,
              [wallet, wallet, wallet, wallet],
              (transactionsErr, transactions) => {
                if (transactionsErr) return res.status(500).json({ error: "Unable to load this user's financial transactions." });
                res.json({ accounts: rows, financial_transactions: transactions || [], ...security });
              }
            );
          }
          const row = rows[index];
          loadAccountWithLiveRisk(row.id, (riskErr, liveAccount) => {
            if (riskErr) return res.status(503).json({ error: `Unable to calculate live risk for account ${row.id}.` });
            refreshAccountLock(liveAccount, (lockErr, lock) => {
              if (lockErr) return res.status(500).json({ error: `Unable to apply risk lock for account ${row.id}.` });
              Object.assign(row, {
                risk_balance: getRiskBalance(liveAccount),
                status: liveAccount.status,
                lock_reason: liveAccount.lock_reason,
                locked_until: liveAccount.locked_until,
                permanent_lock: liveAccount.permanent_lock,
                risk_lock: lock || getActiveLock(liveAccount),
                open_trades: liveAccount.open_trades
              });
              db.all(
                `SELECT id, symbol, side, entry_price, size_usd, pnl, status, created_at, closed_at
                 FROM trades WHERE account_id = ? ORDER BY created_at DESC`,
                [row.id],
                (tradeErr, trades) => {
                  if (tradeErr) return res.status(500).json({ error: 'Unable to load account trade review.' });
                  row.trades = trades || [];
                  loadNext(index + 1);
                }
              );
            });
          });
        };
        loadNext(0);
      }
      );
  });
});

app.post('/api/admin/accounts/action', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  const { account_id, action } = req.body;
  const reason = typeof req.body.reason === 'string' ? req.body.reason.trim() : '';
  if (typeof account_id !== 'string' || !account_id || !['FREEZE', 'UNFREEZE'].includes(action) ||
      (action === 'FREEZE' && (!reason || reason.length > 500))) {
    return res.status(400).json({ error: 'Account, action, and a freeze reason (up to 500 characters) are required.' });
  }
  if (action === 'FREEZE') {
    return db.run(
      `UPDATE accounts SET admin_frozen = 1, admin_freeze_reason = ? WHERE id = ?`,
      [reason, account_id],
      function(err) {
        if (err) return res.status(500).json({ error: 'Unable to freeze account.' });
        if (this.changes !== 1) return res.status(404).json({ error: 'Account not found.' });
        res.json({ success: true, message: 'Account frozen. New trades and withdrawals are disabled.' });
      }
    );
  }
  db.run(
    `UPDATE accounts SET admin_frozen = 0, admin_freeze_reason = NULL WHERE id = ? AND admin_frozen = 1`,
    [account_id],
    function(err) {
      if (err) return res.status(500).json({ error: 'Unable to unfreeze account.' });
      if (this.changes !== 1) return res.status(409).json({ error: 'Account is not currently frozen or was not found.' });
      res.json({ success: true, message: 'Administrator freeze removed. Any active risk lock remains in effect.' });
    }
  );
});

app.post('/api/admin/withdrawals/action', sensitiveLimiter, requireTradeSignature, requireAdminWallet, (req, res) => {
  const { withdrawal_id, action, type } = req.body;
  const requestedTxHash = typeof req.body?.payout_tx_hash === 'string' ? req.body.payout_tx_hash.trim() : '';
  const isCommission = type === 'COMMISSION';
  const isCashBalance = type === 'CASH_BALANCE';
  const validActions = isCommission ? ['REJECT', 'PAID'] : ['APPROVE', 'REJECT', 'PAID'];
  if (!withdrawal_id || !validActions.includes(action) || !['ACCOUNT', 'CASH_BALANCE', 'COMMISSION'].includes(type)) {
    return res.status(400).json({ error: "A valid withdrawal ID and action are required." });
  }
  if (action === 'PAID' && !requestedTxHash) {
    return res.status(400).json({ error: 'Enter the payout transaction ID before marking this withdrawal paid.' });
  }

  const tableName = isCommission ? 'referral_withdrawals' : 'withdrawals';
  db.serialize(() => {
    db.run('BEGIN IMMEDIATE', (beginErr) => {
      if (beginErr) return res.status(500).json({ error: 'Unable to start withdrawal update.' });
      db.get(`SELECT * FROM ${tableName} WHERE id = ?`, [withdrawal_id], (err, wdr) => {
        const rollback = (status, error) => db.run('ROLLBACK', () => res.status(status).json({ error }));
        if (err) return rollback(500, 'Unable to load withdrawal request.');
        if (!wdr) return rollback(404, 'Withdrawal request not found.');
        if (action === 'APPROVE' && !wdr.account_id && !isCashBalance) {
          return rollback(409, 'This withdrawal is not linked to an account and cannot be approved.');
        }
        const expectedStatus = action === 'APPROVE'
          ? 'PENDING'
          : action === 'PAID' && !isCommission
            ? 'APPROVED'
            : action === 'PAID'
              ? 'PENDING'
              : null;
        const allowedForRejection = !isCommission && ['PENDING', 'APPROVED'].includes(wdr.status);
        if (expectedStatus && wdr.status !== expectedStatus) {
          return rollback(409, action === 'PAID' && !isCommission
            ? 'Approve this withdrawal before marking it paid.'
            : 'Request already processed.');
        }
        if (action === 'REJECT' && !(isCommission ? wdr.status === 'PENDING' : allowedForRejection)) {
          return rollback(409, 'Request already processed.');
        }

        let payoutTxHash = null;
        const nextStatus = action === 'APPROVE' ? 'APPROVED' : action === 'REJECT' ? 'REJECTED' : 'PAID';
        const updateStatus = () => db.run(
          isCommission
            ? `UPDATE ${tableName} SET status = ?,
               paid_at = CASE WHEN ? = 'PAID' THEN CURRENT_TIMESTAMP ELSE paid_at END,
               payout_tx_hash = CASE WHEN ? = 'PAID' THEN ? ELSE payout_tx_hash END
               WHERE id = ? AND status = ?`
            : `UPDATE ${tableName} SET status = ?,
               approved_at = CASE WHEN ? = 'APPROVED' THEN CURRENT_TIMESTAMP ELSE approved_at END,
               paid_at = CASE WHEN ? = 'PAID' THEN CURRENT_TIMESTAMP ELSE paid_at END,
               payout_tx_hash = CASE WHEN ? = 'PAID' THEN ? ELSE payout_tx_hash END,
               funds_deducted = CASE WHEN ? = 'APPROVED' THEN 1 WHEN ? = 'REJECTED' THEN 0 ELSE funds_deducted END
               WHERE id = ? AND status = ?`,
          isCommission
            ? [nextStatus, nextStatus, nextStatus, payoutTxHash, withdrawal_id, wdr.status]
            : [nextStatus, nextStatus, nextStatus, nextStatus, payoutTxHash, nextStatus, nextStatus, withdrawal_id, wdr.status],
          function(updateErr) {
            if (updateErr) return rollback(updateErr.code === 'SQLITE_CONSTRAINT' ? 409 : 500,
              updateErr.code === 'SQLITE_CONSTRAINT' ? 'This transaction ID has already been used.' : 'Unable to update withdrawal status.');
            if (this.changes !== 1) return rollback(409, 'Request already processed.');
            db.run('COMMIT', (commitErr) => {
              if (commitErr) return rollback(500, 'Unable to commit withdrawal update.');
              const message = action === 'APPROVE'
                ? isCashBalance
                  ? 'Cash balance withdrawal approved. Funds remain reserved; record the payout transaction when it is sent.'
                  : 'Withdrawal approved. The account balance was deducted and trading is available again; record the payout transaction when it is sent.'
                : action === 'PAID'
                  ? 'Withdrawal marked as paid.'
                  : 'Withdrawal rejected.';
              res.json({ success: true, message });
            });
          }
        );

        const processWithdrawal = () => {
          if (isCashBalance) {
            if (action !== 'REJECT' || Number(wdr.funds_deducted) !== 1) return updateStatus();
            const withdrawalWalletType = getWalletType(wdr.wallet_address);
            db.run(
              `UPDATE users SET cash_balance_cents = cash_balance_cents + ?
               WHERE ${walletSqlPredicate('wallet_address', withdrawalWalletType)}`,
              [Math.round(Number(wdr.amount) * 100), wdr.wallet_address],
              function(refundErr) {
                if (refundErr) return rollback(500, 'Unable to return reserved cash balance funds.');
                if (this.changes !== 1) return rollback(404, 'User cash balance was not found for the refund.');
                db.get(
                  `SELECT cash_balance_cents FROM users
                   WHERE ${walletSqlPredicate('wallet_address', withdrawalWalletType)}`,
                  [wdr.wallet_address],
                  (balanceErr, balance) => {
                    if (balanceErr || !balance) return rollback(500, 'Unable to verify the refunded cash balance.');
                    db.run(
                      `INSERT INTO user_cash_balance_ledger
                       (id, wallet_address, entry_type, delta_cents, balance_after_cents, reference_id, description, admin_wallet)
                       VALUES (?, ?, 'WITHDRAWAL_REFUND', ?, ?, ?, ?, ?)`,
                      [
                        crypto.randomUUID(), wdr.wallet_address, Math.round(Number(wdr.amount) * 100), balance.cash_balance_cents,
                        withdrawal_id, 'Cash balance withdrawal rejected and refunded', req.walletAddress
                      ],
                      ledgerErr => ledgerErr
                        ? rollback(500, 'Unable to record the cash balance withdrawal refund.')
                        : updateStatus()
                    );
                  }
                );
              }
            );
            return;
          }
          if (isCommission || !wdr.account_id || action === 'PAID') return updateStatus();
          if (action === 'REJECT') {
            if (Number(wdr.funds_deducted) !== 1) return updateStatus();
            const refundSql = wdr.status === 'APPROVED'
              ? `UPDATE accounts
                 SET current_balance = current_balance + ?,
                     current_equity = current_equity + ?,
                     daily_starting_balance = daily_starting_balance + ?
                 WHERE id = ?`
              : `UPDATE accounts SET current_balance = current_balance + ? WHERE id = ?`;
            const refundParams = wdr.status === 'APPROVED'
              ? [wdr.amount, wdr.amount, wdr.amount, wdr.account_id]
              : [wdr.amount, wdr.account_id];
            return db.run(
              refundSql,
              refundParams,
              (refundErr) => {
                if (refundErr) return rollback(500, 'Unable to return previously reserved withdrawal funds.');
                updateStatus();
              }
            );
          }
          if (Number(wdr.funds_deducted) === 1) return updateStatus();
          db.get(
            `SELECT a.current_balance, a.current_equity, a.daily_starting_balance, a.admin_frozen,
             a.initial_balance, p.max_drawdown_pct
             FROM accounts a JOIN plans p ON a.plan_id = p.id WHERE a.id = ?`,
            [wdr.account_id],
            (accountErr, account) => {
              if (accountErr) return rollback(500, 'Unable to load account for withdrawal approval.');
              if (!account) return rollback(404, 'Withdrawal account not found.');
              if (Number(account.admin_frozen) === 1) return rollback(409, 'Unfreeze this account before approving the withdrawal.');
              const withdrawalFloor = getProtectedPayoutBalance(account.initial_balance, account.max_drawdown_pct);
              db.get(
                `SELECT COALESCE(SUM(amount), 0) AS other_pending FROM withdrawals
                 WHERE account_id = ? AND status = 'PENDING' AND id != ?`,
                [wdr.account_id, withdrawal_id],
                (pendingErr, pendingRow) => {
                  if (pendingErr) return rollback(500, 'Unable to check other pending withdrawals.');
                  if (account.current_balance - wdr.amount - Number(pendingRow.other_pending) < withdrawalFloor - 0.005) {
                    return rollback(409, `Approval would reduce account balance or remaining pending payouts below its protected $${withdrawalFloor.toFixed(2)} floor.`);
                  }
                  db.run(
                    `UPDATE accounts
                     SET current_balance = current_balance - ?,
                         current_equity = current_equity - ?,
                         daily_starting_balance = daily_starting_balance - ?
                     WHERE id = ? AND current_balance - ? >= ? AND admin_frozen = 0`,
                    [wdr.amount, wdr.amount, wdr.amount, wdr.account_id, wdr.amount, withdrawalFloor],
                    function(balanceErr) {
                      if (balanceErr) return rollback(500, 'Unable to deduct approved withdrawal.');
                      if (this.changes !== 1) return rollback(409, 'Account balance changed; refresh and retry.');
                      updateStatus();
                    }
                  );
                }
              );
            }
          );
        };

        if (action === 'REJECT' || action === 'APPROVE') return processWithdrawal();
        const payoutChainId = Number(wdr.payout_chain_id);
        const payoutAsset = String(wdr.payout_asset || 'USDT').toUpperCase();
        const isSolanaPayout = payoutChainId === 101;
        const isSupportedPayout = isSolanaPayout
          ? Boolean(SOLANA_TOKEN_ADDRESSES[payoutAsset])
          : Boolean(SUPPORTED_EVM_CHAINS[payoutChainId]?.tokens?.[payoutAsset]);
        const isValidSolanaHash = /^[1-9A-HJ-NP-Za-km-z]{64,90}$/.test(requestedTxHash);
        const isValidEvmHash = /^0x[0-9a-f]{64}$/i.test(requestedTxHash);
        if ((payoutChainId > 0 && !isSupportedPayout) ||
            (isSolanaPayout ? !isValidSolanaHash : payoutChainId > 0 ? !isValidEvmHash : !(isValidSolanaHash || isValidEvmHash))) {
          return rollback(400, 'Enter a valid transaction ID for the payout network and asset.');
        }
        payoutTxHash = isSolanaPayout || isValidSolanaHash ? requestedTxHash : requestedTxHash.toLowerCase();
        findUsedFinancialTransactionId(payoutTxHash, (transactionErr, alreadyUsed) => {
          if (transactionErr) return rollback(500, 'Unable to check whether this payout transaction was already recorded.');
          if (alreadyUsed) return rollback(409, 'This transaction ID has already been used.');
          processWithdrawal();
        });
      });
    });
  });
});

app.get('/api/trade-copy/groups', requireWalletSession, (req, res) => {
  db.all(
    `SELECT g.id, g.name, g.active, g.created_at, g.updated_at,
            m.account_id, m.role, m.size_pct, a.plan_id, a.initial_balance,
            a.current_balance, a.status, a.lock_reason, a.permanent_lock, a.admin_frozen,
            p.name AS plan_name
     FROM trade_copy_groups g
     JOIN trade_copy_group_members m ON m.group_id = g.id
     JOIN accounts a ON a.id = m.account_id
     LEFT JOIN plans p ON p.id = a.plan_id
     WHERE LOWER(g.wallet_address) = LOWER(?)
     ORDER BY g.created_at DESC, m.role, a.created_at`,
    [req.walletAddress],
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'Unable to load copy-trading groups.' });
      const groups = new Map();
      for (const row of rows || []) {
        let group = groups.get(row.id);
        if (!group) {
          group = {
            id: row.id,
            name: row.name,
            active: Number(row.active) === 1,
            created_at: row.created_at,
            updated_at: row.updated_at,
            leader: null,
            followers: []
          };
          groups.set(row.id, group);
        }
        const account = {
          id: row.account_id,
          plan_id: row.plan_id,
          plan_name: row.plan_name || 'Trading account',
          initial_balance: Number(row.initial_balance || 0),
          current_balance: Number(row.current_balance || 0),
          status: row.status,
          lock_reason: row.lock_reason,
          permanent_lock: Number(row.permanent_lock) === 1,
          admin_frozen: Number(row.admin_frozen) === 1,
          size_pct: Number(row.size_pct)
        };
        if (row.role === 'LEADER') group.leader = account;
        else group.followers.push(account);
      }
      res.json({ groups: [...groups.values()] });
    }
  );
});

app.post('/api/trade-copy/groups', sensitiveLimiter, requireWalletSession, walletActionLimiter, requireWalletNotSoftLockedForNewCopyActions, requireUserNotSuspended, (req, res) => {
  if (copyFlatteningWallets.has(req.walletAddress)) {
    return res.status(409).json({ error: 'Copy-trading emergency stop is in progress. Try again when it finishes.' });
  }
  const { group_id: groupId, name: rawName, leader_account_id: leaderAccountId, followers, active } = req.body || {};
  const name = typeof rawName === 'string' ? rawName.trim() : '';
  if ((groupId !== undefined && groupId !== null && typeof groupId !== 'string') ||
      (active !== undefined && typeof active !== 'boolean') ||
      !name || name.length > 60 || typeof leaderAccountId !== 'string' ||
      !Array.isArray(followers) || followers.length < 1) {
    return res.status(400).json({ error: 'Enter a group name, one leader, and at least one follower.' });
  }
  const followerIds = followers.map(follower => follower?.account_id);
  if (followerIds.some(id => typeof id !== 'string' || id === leaderAccountId) ||
      new Set(followerIds).size !== followerIds.length ||
      followers.some(follower => !Number.isFinite(Number(follower?.size_pct)) || Number(follower.size_pct) <= 0)) {
    return res.status(400).json({ error: 'Choose unique accounts and enter a positive copy size percentage for each follower.' });
  }

  const accountIds = [leaderAccountId, ...followerIds];
  const placeholders = accountIds.map(() => '?').join(', ');
  db.all(
    `SELECT id, status, lock_reason, permanent_lock FROM accounts
     WHERE LOWER(wallet_address) = LOWER(?) AND id IN (${placeholders})`,
    [req.walletAddress, ...accountIds],
    (accountsErr, accounts) => {
      if (accountsErr) return res.status(500).json({ error: 'Unable to verify selected accounts.' });
      if ((accounts || []).length !== accountIds.length) {
        return res.status(403).json({ error: 'Every selected account must belong to your connected wallet.' });
      }
      if (accounts.some(account =>
        account.status === 'PERMANENTLY_LOCKED' ||
        account.lock_reason === 'MLL' ||
        Number(account.permanent_lock) === 1
      )) {
        return res.status(403).json({ error: 'Permanently locked accounts cannot be added to copy-trading groups.' });
      }
      const persistGroup = (existingGroup) => {
        if (groupId && !existingGroup) return res.status(404).json({ error: 'Copy-trading group not found.' });
        const resolvedGroupId = groupId || `cpy_${crypto.randomBytes(10).toString('hex')}`;
        const isActive = active === undefined ? Number(existingGroup?.active || 0) : active === true;
        db.serialize(() => {
          db.run('BEGIN IMMEDIATE', beginErr => {
            if (beginErr) return res.status(500).json({ error: 'Unable to start group save.' });
            const fail = (status, message) => db.run('ROLLBACK', () => res.status(status).json({ error: message }));
            const saveGroup = groupErr => {
              if (groupErr) return fail(500, 'Unable to save copy-trading group.');
              db.run('DELETE FROM trade_copy_group_members WHERE group_id = ?', [resolvedGroupId], deleteErr => {
                if (deleteErr) return fail(500, 'Unable to update group accounts.');
                const members = [
                  { account_id: leaderAccountId, role: 'LEADER', size_pct: 100 },
                  ...followers.map(follower => ({
                    account_id: follower.account_id,
                    role: 'FOLLOWER',
                    size_pct: Number(follower.size_pct)
                  }))
                ];
                const addMember = index => {
                  if (index >= members.length) {
                    return db.run('COMMIT', commitErr => {
                      if (commitErr) return fail(500, 'Unable to finish saving the group.');
                      res.json({ success: true, group_id: resolvedGroupId });
                    });
                  }
                  const member = members[index];
                  db.run(
                    'INSERT INTO trade_copy_group_members (group_id, account_id, role, size_pct) VALUES (?, ?, ?, ?)',
                    [resolvedGroupId, member.account_id, member.role, member.size_pct],
                    insertErr => {
                      if (insertErr) {
                        const conflict = /UNIQUE constraint failed: trade_copy_group_members\.account_id/.test(insertErr.message);
                        return fail(conflict ? 409 : 500, conflict
                          ? 'An account is already assigned to another copy-trading group.'
                          : 'Unable to assign an account to the group.');
                      }
                      addMember(index + 1);
                    }
                  );
                };
                addMember(0);
              });
            };
            if (existingGroup) {
              return db.run(
                `UPDATE trade_copy_groups SET name = ?, active = ?, updated_at = CURRENT_TIMESTAMP
                 WHERE id = ? AND LOWER(wallet_address) = LOWER(?)`,
                [name, isActive ? 1 : 0, resolvedGroupId, req.walletAddress],
                saveGroup
              );
            }
            db.run(
              `INSERT INTO trade_copy_groups (id, wallet_address, name, active)
               VALUES (?, ?, ?, ?)`,
              [resolvedGroupId, req.walletAddress, name, isActive ? 1 : 0],
              saveGroup
            );
          });
        });
      };
      if (!groupId) return persistGroup(null);
      db.get(
        'SELECT id, active FROM trade_copy_groups WHERE id = ? AND LOWER(wallet_address) = LOWER(?)',
        [groupId, req.walletAddress],
        (groupErr, group) => {
          if (groupErr) return res.status(500).json({ error: 'Unable to verify copy-trading group.' });
          persistGroup(group);
        }
      );
    }
  );
});

app.post('/api/trade-copy/groups/:groupId/active', sensitiveLimiter, requireWalletSession, walletActionLimiter, requireWalletNotSoftLockedForNewCopyActions, requireUserNotSuspended, (req, res) => {
  if (copyFlatteningWallets.has(req.walletAddress)) {
    return res.status(409).json({ error: 'Copy-trading emergency stop is in progress. Try again when it finishes.' });
  }
  const active = req.body?.active;
  if (typeof active !== 'boolean') return res.status(400).json({ error: 'Choose whether this copy-trading group is active.' });
  if (active) {
    return db.get(
      `SELECT a.status, a.lock_reason, a.permanent_lock, a.admin_frozen
       FROM trade_copy_group_members m
       JOIN trade_copy_groups g ON g.id = m.group_id
       JOIN accounts a ON a.id = m.account_id
       WHERE m.group_id = ? AND m.role = 'LEADER'
         AND LOWER(g.wallet_address) = LOWER(?)`,
      [req.params.groupId, req.walletAddress],
      (leaderErr, leader) => {
        if (leaderErr) return res.status(500).json({ error: 'Unable to verify the copy-trading leader.' });
        if (!leader || leader.status !== 'ACTIVE' || leader.lock_reason === 'MLL' ||
            Number(leader.permanent_lock) === 1 || Number(leader.admin_frozen) === 1) {
          return res.status(409).json({ error: 'Choose an available leader before activating this group.' });
        }
        updateCopyGroupActive(req, res, active);
      }
    );
  }
  updateCopyGroupActive(req, res, active);
});

function updateCopyGroupActive(req, res, active) {
  db.run(
    `UPDATE trade_copy_groups SET active = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = ? AND LOWER(wallet_address) = LOWER(?)`,
    [active ? 1 : 0, req.params.groupId, req.walletAddress],
    function(err) {
      if (err) return res.status(500).json({ error: 'Unable to update group status.' });
      if (this.changes !== 1) return res.status(404).json({ error: 'Copy-trading group not found.' });
      res.json({ success: true, active });
    }
  );
}

app.delete('/api/trade-copy/groups/:groupId', sensitiveLimiter, requireWalletSession, requireUserNotSuspended, (req, res) => {
  db.get(
    'SELECT id FROM trade_copy_groups WHERE id = ? AND LOWER(wallet_address) = LOWER(?)',
    [req.params.groupId, req.walletAddress],
    (findErr, group) => {
      if (findErr) return res.status(500).json({ error: 'Unable to verify copy-trading group.' });
      if (!group) return res.status(404).json({ error: 'Copy-trading group not found.' });
      db.serialize(() => {
        db.run('BEGIN IMMEDIATE', beginErr => {
          if (beginErr) return res.status(500).json({ error: 'Unable to start group deletion.' });
          db.run('DELETE FROM trade_copy_group_members WHERE group_id = ?', [req.params.groupId], membersErr => {
            if (membersErr) return db.run('ROLLBACK', () => res.status(500).json({ error: 'Unable to clear group accounts.' }));
            db.run('DELETE FROM trade_copy_groups WHERE id = ?', [req.params.groupId], deleteErr => {
              if (deleteErr) return db.run('ROLLBACK', () => res.status(500).json({ error: 'Unable to delete copy-trading group.' }));
              db.run('COMMIT', commitErr => {
                if (commitErr) return db.run('ROLLBACK', () => res.status(500).json({ error: 'Unable to finish deleting the group.' }));
                res.json({ success: true });
              });
            });
          });
        });
      });
    }
  );
});

function applyFifoNettingWithinTransaction(tradeId, quoteToUsdRate, incomingMarginReserved, callback) {
  db.get(
    `SELECT * FROM trades WHERE id = ? AND status = 'OPEN'`,
    [tradeId],
    (tradeErr, incomingTrade) => {
      if (tradeErr) return callback(tradeErr);
      if (!incomingTrade) return callback(new Error('Opened trade is unavailable for position netting.'));
      db.all(
        `SELECT * FROM trades
         WHERE account_id = ? AND symbol = ? AND side = ? AND status = 'OPEN' AND id != ?
         ORDER BY created_at, id`,
        [incomingTrade.account_id, incomingTrade.symbol, incomingTrade.side === 'BUY' ? 'SELL' : 'BUY', tradeId],
        (fillsErr, opposingFills) => {
          if (fillsErr) return callback(fillsErr);
          let settlement;
          try {
            settlement = calculateFifoNettingSettlement({
              incomingUnits: incomingTrade.remaining_units ?? incomingTrade.units,
              incomingMargin: incomingTrade.remaining_size_usd ?? incomingTrade.size_usd,
              opposingFills,
              executionPrice: incomingTrade.entry_price,
              calculatePnl: (fill, price) => calculateUnrealizedPnl(fill, price, quoteToUsdRate)
            });
          } catch (settlementErr) {
            return callback(settlementErr);
          }
          if (settlement.matched_units <= 0) {
            return callback(null, {
              matched_units: 0,
              remaining_units: settlement.remaining_units,
              status: 'OPEN',
              allocations: []
            });
          }

          let balanceDelta = 0;
          let realizedPnl = 0;
          const allocationDetails = [];
          const updateNext = index => {
            if (index >= settlement.allocations.length) {
              const remainingUnits = settlement.remaining_units;
              const remainingMargin = settlement.remaining_margin;
              const isClosed = remainingUnits <= 1e-12;
              if (incomingMarginReserved) balanceDelta += settlement.incoming_margin_refund;
              db.run(
                `UPDATE trades SET remaining_units = ?, remaining_size_usd = ?,
                 status = ?, close_reason = CASE WHEN ? = 1 THEN 'NETTED' ELSE close_reason END,
                 closed_at = CASE WHEN ? = 1 THEN CURRENT_TIMESTAMP ELSE closed_at END
                 WHERE id = ? AND status = 'OPEN'`,
                [isClosed ? 0 : remainingUnits, isClosed ? 0 : remainingMargin, isClosed ? 'CLOSED' : 'OPEN', isClosed ? 1 : 0, isClosed ? 1 : 0, tradeId],
                function(incomingUpdateErr) {
                  if (incomingUpdateErr) return callback(incomingUpdateErr);
                  if (this.changes !== 1) return callback(new Error('Opened trade changed during position netting.'));
                  db.run(
                    `UPDATE accounts SET current_balance = COALESCE(current_balance, 0) + ?,
                     current_equity = COALESCE(current_equity, 0) + ? WHERE id = ?`,
                    [balanceDelta, realizedPnl, incomingTrade.account_id],
                    balanceErr => {
                      if (balanceErr) return callback(balanceErr);
                      callback(null, {
                        matched_units: settlement.matched_units,
                        remaining_units: isClosed ? 0 : remainingUnits,
                        status: isClosed ? 'CLOSED' : 'OPEN',
                        allocations: allocationDetails,
                        realized_pnl: realizedPnl
                      });
                    }
                  );
                }
              );
              return;
            }

            const allocation = settlement.allocations[index];
            const fill = opposingFills.find(item => String(item.id) === String(allocation.trade_id));
            if (!fill) return callback(new Error('An opposing fill changed during position netting.'));
            const fillUnitsAfter = allocation.remaining_units;
            const fillClosed = allocation.closed;
            const marginReleased = allocation.margin_released;
            const fillPnl = allocation.pnl;
            const fillMarginAfter = allocation.remaining_margin;
            db.run(
              `UPDATE trades SET remaining_units = ?, remaining_size_usd = ?,
               pnl = COALESCE(pnl, 0) + ?, status = ?,
               close_reason = CASE WHEN ? = 1 THEN 'NETTED' ELSE close_reason END,
               closed_at = CASE WHEN ? = 1 THEN CURRENT_TIMESTAMP ELSE closed_at END
               WHERE id = ? AND status = 'OPEN'`,
              [
                fillClosed ? 0 : fillUnitsAfter,
                fillClosed ? 0 : fillMarginAfter,
                fillPnl,
                fillClosed ? 'CLOSED' : 'OPEN',
                fillClosed ? 1 : 0,
                fillClosed ? 1 : 0,
                fill.id
              ],
              function(fillUpdateErr) {
                if (fillUpdateErr) return callback(fillUpdateErr);
                if (this.changes !== 1) return callback(new Error('An opposing fill changed during position netting.'));
                balanceDelta += marginReleased + fillPnl;
                realizedPnl += fillPnl;
                allocationDetails.push({
                  trade_id: fill.id,
                  units: allocation.units,
                  pnl: fillPnl,
                  closed: fillClosed
                });
                updateNext(index + 1);
              }
            );
          };
          updateNext(0);
        }
      );
    }
  );
}

function executeTradeForAccount(accountId, order, walletAddress, callback) {
  const { symbol, side, size_usd, margin_used, leverage, order_type, trigger_price } = order;
  const orderType = String(order_type || 'MARKET').toUpperCase();
  const limitTriggerPrice = trigger_price == null ? null : Number(trigger_price);
  const market = getTradeMarket(symbol);
  const isForex = market?.asset_class === 'FOREX';
  const lotSize = isForex ? Number(order.lot_size) : null;
  if (!market || market.enabled === false) {
    return callback({ status: 400, error: 'The selected market is unavailable.' });
  }
  if (orderType === 'LIMIT' && (!Number.isFinite(limitTriggerPrice) || limitTriggerPrice <= 0)) {
    return callback({ status: 400, error: 'A valid limit trigger price is required.' });
  }
  if (isForex && (!Number.isFinite(lotSize) || lotSize <= 0)) {
    return callback({ status: 400, error: 'A valid forex lot size is required.' });
  }
  db.get(
    `SELECT a.*, p.max_drawdown_pct, p.daily_loss_pct,
     EXISTS(SELECT 1 FROM demo_account_settings WHERE id = 1 AND enabled = 1) AS demo_enabled,
     COALESCE((SELECT SUM(w.amount) FROM withdrawals w
       WHERE w.account_id = a.id AND w.status = 'PENDING'), 0) AS pending_withdrawal_amount
     FROM accounts a JOIN plans p ON a.plan_id = p.id WHERE a.id = ?`,
    [accountId],
    (err, account) => {
      if (err) return callback({ status: 500, error: 'Unable to load account.' });
      if (!account) return callback({ status: 404, error: 'Account not found.' });
      if (account.wallet_address.toLowerCase() !== walletAddress) {
        return callback({ status: 403, error: 'Wallet does not own this account.' });
      }
      if (account.account_type === DEMO_ACCOUNT_TYPE && Number(account.demo_enabled) !== 1) {
        return callback({ status: 403, error: 'Demo accounts are currently disabled.' });
      }
      if (isDemoAccountExpired(account)) {
        return callback({ status: 410, error: 'This demo account has expired.' });
      }

      refreshRiskBaselines(accountId, (baselineErr, refreshedAccount) => {
        if (baselineErr) return callback({ status: 500, error: 'Unable to update daily account baselines.' });
        account = refreshedAccount;
        if (isDemoAccountExpired(account)) {
          return callback({ status: 410, error: 'This demo account has expired.' });
        }
        unlockExpiredAccount(account, (unlockErr, activeLock) => {
          if (unlockErr) return callback({ status: 500, error: 'Unable to refresh account lock status.' });
          if (Number(account.admin_frozen) === 1) {
            return callback({ status: 403, error: `Account is frozen by an administrator${account.admin_freeze_reason ? `: ${account.admin_freeze_reason}` : '.'}` });
          }
          if (activeLock) {
            const message = activeLock.permanent
              ? 'Account permanently locked after exceeding the maximum loss limit (MLL).'
              : `Account locked for DLL breach until ${activeLock.lockedUntil}.`;
            return callback({ status: 403, error: message, lock: activeLock });
          }
          if (account.status !== 'ACTIVE') return callback({ status: 403, error: `Account is not active (${account.status}).` });
          if (Number(account.pending_withdrawal_amount) > 0) {
            return callback({ status: 403, error: 'Trading is temporarily frozen while a withdrawal awaits admin review.' });
          }
          const existingBreach = getRiskBreach(account, account);
          if (existingBreach) {
            return applyRiskBreach(account, existingBreach, (lockErr, appliedLock) => {
              if (lockErr) return callback({ status: 500, error: 'Unable to apply account risk lock.' });
              callback({
                status: 403,
                error: appliedLock.permanent
                  ? 'Account permanently locked after exceeding the maximum loss limit (MLL).'
                  : `Account locked for DLL breach until ${appliedLock.lockedUntil}.`,
                lock: appliedLock
              });
            });
          }

          const requestedMargin = Number(margin_used);
          const maxQuoteAgeMs = getMarketQuoteMaxAgeMs(market);
          Promise.all([
            getAuthoritativePrice(market, maxQuoteAgeMs),
            getLiveForexQuoteToUsdRate(market, maxQuoteAgeMs)
          ]).then(([marketPrice, quoteToUsdRate]) => {
            const slippage = isForex ? 0 : market.source === 'BITGET_PERP' ? marketPrice * 0.0005 : 5;
            const executionPrice = orderType === 'LIMIT'
              ? limitTriggerPrice
              : marketPrice + (side === 'BUY' ? slippage : -slippage);
            const forexSize = isForex
              ? calculateForexMargin(lotSize, executionPrice, leverage, quoteToUsdRate, market.lot_units)
              : null;
            const margin = isForex ? forexSize.marginUsd : requestedMargin;
            const units = isForex ? forexSize.units : Number(size_usd) / executionPrice;
            let levels;
            try {
              levels = isForex
                ? resolveForexStopTargetPrices({
                    executionPrice,
                    units,
                    quoteToUsdRate,
                    pipSize: market.pip_size,
                    side,
                    mode: order.sl_tp_mode,
                    sl: order.sl,
                    tp: order.tp,
                    slAmount: order.sl_amount,
                    tpAmount: order.tp_amount
                  })
                : resolveStopTargetPrices({
                    executionPrice,
                    units,
                    side,
                    mode: order.sl_tp_mode,
                    sl: order.sl,
                    tp: order.tp,
                    slAmount: order.sl_amount,
                    tpAmount: order.tp_amount
                  });
            } catch (levelError) {
              return callback({ status: 400, error: levelError.message });
            }
            const { sl: stopLoss, tp: takeProfit } = levels;
            const tradeId = `trd_${crypto.randomBytes(8).toString('hex')}`;
            const tradeStatus = orderType === 'LIMIT' ? 'PENDING' : 'OPEN';
            db.serialize(() => {
              db.run('BEGIN IMMEDIATE', beginErr => {
                if (beginErr) return callback({ status: 500, error: 'Unable to reserve account balance.' });
                const rollback = (status, error) => db.run('ROLLBACK', () => callback({ status, error }));
                const freezeHedgingAccounts = conflictingTrades => {
                  const conflictingSide = side === 'BUY' ? 'SELL' : 'BUY';
                  const accountIds = [...new Set([accountId, ...conflictingTrades.map(trade => trade.account_id)])];
                  const reason = `Hedging detected on ${symbol}; review the admin alert and support ticket before unfreezing.`;
                  const freezeNext = index => {
                    if (index >= accountIds.length) {
                      return db.run(
                        `INSERT INTO hedging_alerts
                         (wallet_address, symbol, attempted_account_id, attempted_side, conflicting_side)
                         VALUES (?, ?, ?, ?, ?)`,
                        [walletAddress, symbol, accountId, side, conflictingSide],
                        function(alertErr) {
                          if (alertErr) return rollback(500, 'Unable to record the hedging alert.');
                          const alertId = this.lastID;
                          const alertAccounts = [
                            { account_id: accountId, trade_id: null, position_side: side },
                            ...conflictingTrades.map(trade => ({
                              account_id: trade.account_id,
                              trade_id: trade.trade_id,
                              position_side: trade.side
                            }))
                          ];
                          const insertNext = index => {
                            if (index >= alertAccounts.length) {
                              return db.run('COMMIT', commitErr => {
                                if (commitErr) return callback({ status: 500, error: 'Unable to commit hedging alert.' });
                                callback({
                                  status: 409,
                                  error: `Hedging is not allowed. An opposite ${conflictingSide} position in ${symbol} was found on another account. The involved accounts have been frozen and an admin alert was created.`,
                                  hedging_violation: true
                                });
                              });
                            }
                            const item = alertAccounts[index];
                            db.run(
                              `INSERT INTO hedging_alert_accounts (alert_id, account_id, trade_id, position_side)
                               VALUES (?, ?, ?, ?)`,
                              [alertId, item.account_id, item.trade_id, item.position_side],
                              insertErr => {
                                if (insertErr) return rollback(500, 'Unable to record hedging alert account details.');
                                insertNext(index + 1);
                              }
                            );
                          };
                          insertNext(0);
                        }
                      );
                    }
                    db.run(
                      `UPDATE accounts SET admin_frozen = 1,
                       admin_freeze_reason = CASE WHEN admin_frozen = 1 THEN admin_freeze_reason ELSE ? END
                       WHERE id = ? AND LOWER(wallet_address) = LOWER(?)`,
                      [reason, accountIds[index], walletAddress],
                      function(freezeErr) {
                        if (freezeErr) return rollback(500, 'Unable to freeze accounts involved in the hedge.');
                        if (this.changes !== 1) return rollback(409, 'An involved account changed during hedging review.');
                        freezeNext(index + 1);
                      }
                    );
                  };
                  freezeNext(0);
                };
                db.all(
                  `SELECT t.id AS trade_id, t.account_id, t.side
                   FROM trades t
                   JOIN accounts a ON a.id = t.account_id
                   WHERE LOWER(a.wallet_address) = LOWER(?) AND t.account_id != ?
                     AND t.symbol = ? AND t.side = ? AND t.status = 'OPEN'`,
                  [walletAddress, accountId, symbol, side === 'BUY' ? 'SELL' : 'BUY'],
                  (hedgeErr, conflictingTrades) => {
                    if (hedgeErr) return rollback(500, 'Unable to verify opposite open positions.');
                    if (conflictingTrades?.length) return freezeHedgingAccounts(conflictingTrades);
                    const reserveAndInsert = reserveMargin => {
                      db.run(
                      `UPDATE accounts SET current_balance = current_balance - ?
                       WHERE id = ? AND (current_balance >= ? OR ? = 0) AND status = 'ACTIVE' AND admin_frozen = 0
                       AND (account_type != 'DEMO' OR (expires_at > ? AND EXISTS (
                         SELECT 1 FROM demo_account_settings WHERE id = 1 AND enabled = 1
                       )))
                       AND NOT EXISTS (SELECT 1 FROM withdrawals WHERE account_id = ? AND status = 'PENDING')
                       AND NOT EXISTS (SELECT 1 FROM users u WHERE LOWER(u.wallet_address) = LOWER(accounts.wallet_address)
                                       AND COALESCE(u.admin_suspended, 0) = 1)`,
                      [reserveMargin, accountId, reserveMargin, reserveMargin, Date.now(), accountId],
                      function(updateErr) {
                        if (updateErr) {
                          return db.run('ROLLBACK', () => callback({ status: 500, error: 'Unable to reserve account balance.' }));
                        }
                        if (this.changes !== 1) {
                          return db.get(
                            'SELECT admin_suspend_reason FROM users WHERE LOWER(wallet_address) = LOWER(?) AND admin_suspended = 1',
                            [account.wallet_address],
                            (suspensionErr, suspendedUser) => db.run('ROLLBACK', () => {
                              if (suspensionErr) return callback({ status: 500, error: 'Unable to verify user account access.' });
                              if (suspendedUser) {
                                return callback({
                                  status: 403,
                                  error: `This user account is suspended by an administrator${suspendedUser.admin_suspend_reason ? `: ${suspendedUser.admin_suspend_reason}` : '.'}`,
                                  user_suspended: true
                                });
                              }
                              db.get('SELECT current_balance FROM accounts WHERE id = ?', [accountId], (balanceErr, balanceRow) => {
                                db.run('ROLLBACK', () => {
                                  if (balanceErr) return callback({ status: 500, error: 'Unable to verify account balance.' });
                                  if (Number(balanceRow?.current_balance) < reserveMargin) {
                                    return callback({
                                      status: 400,
                                      error: `Insufficient available balance ($${Number(balanceRow.current_balance).toFixed(2)} available).`
                                    });
                                  }
                                  callback({ status: 409, error: 'Account balance or status changed. Refresh and retry.' });
                                });
                              });
                            })
                          );
                        }
                        db.run(
                          `INSERT INTO trades
                           (id, account_id, symbol, market_type, side, entry_price, order_type, trigger_price,
                            size_usd, units, lot_size, pip_size, sl, tp, status, leverage,
                            sl_tp_mode, sl_amount, tp_amount, remaining_units, remaining_size_usd, copy_action_id)
                           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                          [tradeId, accountId, symbol, isForex ? 'FOREX' : 'CRYPTO', side, executionPrice, orderType, tradeStatus === 'PENDING' ? limitTriggerPrice : null, margin, units, lotSize, isForex ? market.pip_size : null, stopLoss, takeProfit, tradeStatus, leverage, order.sl_tp_mode, order.sl_tp_mode === 'amount' ? order.sl_amount : null, order.sl_tp_mode === 'amount' ? order.tp_amount : null, units, margin, order.copy_action_id || null],
                          insertErr => {
                            if (insertErr) return db.run('ROLLBACK', () => callback({ status: 500, error: 'Unable to create trade.' }));
                            const commitTrade = netting => db.run('COMMIT', commitErr => {
                              if (commitErr) return callback({ status: 500, error: 'Unable to commit trade.' });
                              callback(null, {
                                success: true,
                                trade_id: tradeId,
                                execution_price: executionPrice,
                                trigger_price: tradeStatus === 'PENDING' ? limitTriggerPrice : null,
                                sl: stopLoss,
                                tp: takeProfit,
                                order_type: orderType,
                                status: netting?.status || tradeStatus,
                                lot_size: lotSize,
                                margin_used: netting ? margin * netting.remaining_units / units : margin,
                                units: netting?.remaining_units ?? units,
                                ...(netting?.matched_units ? {
                                  netted_units: netting.matched_units,
                                  netted_pnl: netting.realized_pnl,
                                  netting_allocations: netting.allocations
                                } : {})
                              });
                            });
                            if (tradeStatus !== 'OPEN') return commitTrade(null);
                            applyFifoNettingWithinTransaction(tradeId, quoteToUsdRate, false, (nettingErr, netting) => {
                              if (nettingErr) return db.run('ROLLBACK', () => callback({ status: 500, error: 'Unable to net the filled position.' }));
                              const marginToReserve = margin * netting.remaining_units / units;
                              if (marginToReserve <= 0) return commitTrade(netting);
                              db.run(
                                `UPDATE accounts SET current_balance = current_balance - ?
                                 WHERE id = ? AND current_balance >= ? AND status = 'ACTIVE' AND admin_frozen = 0
                                   AND (account_type != 'DEMO' OR (expires_at > ? AND EXISTS (
                                     SELECT 1 FROM demo_account_settings WHERE id = 1 AND enabled = 1
                                   )))
                                   AND NOT EXISTS (SELECT 1 FROM withdrawals WHERE account_id = ? AND status = 'PENDING')
                                   AND NOT EXISTS (SELECT 1 FROM users u WHERE LOWER(u.wallet_address) = LOWER(accounts.wallet_address)
                                                   AND COALESCE(u.admin_suspended, 0) = 1)`,
                                [marginToReserve, accountId, marginToReserve, Date.now(), accountId],
                                function(reserveErr) {
                                  if (reserveErr) return db.run('ROLLBACK', () => callback({ status: 500, error: 'Unable to reserve account balance.' }));
                                  if (this.changes !== 1) {
                                    return db.get('SELECT current_balance FROM accounts WHERE id = ?', [accountId], (balanceErr, balanceRow) => {
                                      db.run('ROLLBACK', () => {
                                        if (balanceErr) return callback({ status: 500, error: 'Unable to verify account balance.' });
                                        callback({
                                          status: 400,
                                          error: `Insufficient available balance ($${Number(balanceRow?.current_balance || 0).toFixed(2)} available).`
                                        });
                                      });
                                    });
                                  }
                                  commitTrade(netting);
                                }
                              );
                            });
                          }
                        );
                        }
                      );
                      };
                      reserveAndInsert(tradeStatus === 'PENDING' ? margin : 0);
                  }
                );
              });
            });
          }).catch(priceError => {
            console.error('Unable to obtain trade execution price:', priceError.message);
            callback({ status: 503, error: 'Unable to obtain a fresh market price. Please retry.' });
          });
        });
      });
    }
  );
}

function createCopyAction({
  id,
  groupId,
  walletAddress,
  leaderTradeId,
  followerAccountId,
  actionType,
  payload
}, callback) {
  db.run(
    `INSERT INTO trade_copy_actions
     (id, group_id, wallet_address, leader_trade_id, follower_account_id, action_type, payload_json)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [id, groupId, walletAddress, leaderTradeId, followerAccountId, actionType, JSON.stringify(payload)],
    callback
  );
}

function finishCopyAction(id, { status, followerTradeId = null, error = null }, callback) {
  db.run(
    `UPDATE trade_copy_actions SET status = ?, follower_trade_id = COALESCE(?, follower_trade_id),
     error = ?, attempts = attempts + 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
    [status, followerTradeId, error, id],
    callback
  );
}

app.post('/api/trades/execute', sensitiveLimiter, requireWalletSession, walletActionLimiter, requireWalletNotSoftLocked, requireUserNotSuspended, (req, res) => {
  const { account_id: accountId, symbol, side, price, size_usd: sizeUsd, margin_used: marginUsed, leverage, sl, tp } = req.body || {};
  const slTpMode = req.body?.sl_tp_mode || 'price';
  const slAmount = req.body?.sl_amount == null ? null : Number(req.body.sl_amount);
  const tpAmount = req.body?.tp_amount == null ? null : Number(req.body.tp_amount);
  const orderType = String(req.body?.order_type || '').toUpperCase();
  const triggerPrice = req.body?.trigger_price == null ? null : Number(req.body.trigger_price);
  const lotSize = req.body?.lot_size == null ? null : Number(req.body.lot_size);
  const market = supportedMarkets.find(item => item.symbol === symbol);
  const isForex = market?.asset_class === 'FOREX';
  const numericFields = isForex
    ? [price, sizeUsd, marginUsed, leverage, lotSize]
    : [price, sizeUsd, marginUsed, leverage];
  if (!accountId || !market || market.enabled === false || !['BUY', 'SELL'].includes(side) ||
      !['MARKET', 'LIMIT'].includes(orderType) ||
      !(isForex ? ['pips', 'amount', 'price'] : ['price', 'amount']).includes(slTpMode) ||
      numericFields.some(value => !Number.isFinite(Number(value)) || Number(value) <= 0) ||
      !Number.isInteger(Number(leverage)) || Number(leverage) > 50 ||
      (!isForex && Math.abs(Number(sizeUsd) - Number(marginUsed) * Number(leverage)) > 0.01) ||
      (orderType === 'LIMIT' && (!Number.isFinite(triggerPrice) || Number(triggerPrice) <= 0)) ||
      (sl != null && (!Number.isFinite(Number(sl)) || Number(sl) <= 0)) ||
      (tp != null && (!Number.isFinite(Number(tp)) || Number(tp) <= 0)) ||
      (slTpMode === 'amount' && (
        (slAmount != null && (!Number.isFinite(slAmount) || slAmount <= 0)) ||
        (tpAmount != null && (!Number.isFinite(tpAmount) || tpAmount <= 0))
      ))) return res.status(400).json({ error: 'Invalid trade parameters.' });
  if (copyFlatteningWallets.has(req.walletAddress)) {
    return res.status(409).json({ error: 'Copy-trading emergency stop is in progress. Wait before opening another trade.' });
  }
  const accountTradeRequestKey = `${req.walletAddress.toLowerCase()}:${accountId}`;
  if (inFlightAccountTradeRequests.has(accountTradeRequestKey)) {
    return res.status(409).json({ error: 'A trade request for this account is already processing. Wait for it to finish before submitting another.' });
  }
  inFlightAccountTradeRequests.add(accountTradeRequestKey);
  let accountTradeRequestReleased = false;
  const releaseAccountTradeRequest = () => {
    if (accountTradeRequestReleased) return;
    accountTradeRequestReleased = true;
    inFlightAccountTradeRequests.delete(accountTradeRequestKey);
  };
  res.once('finish', releaseAccountTradeRequest);
  res.once('close', releaseAccountTradeRequest);
  const releaseExecution = trackTradeExecution(req.walletAddress, res);
  const respond = (status, body) => {
    releaseExecution();
    return res.status(status).json(body);
  };

  const order = {
    symbol, side, size_usd: Number(sizeUsd), margin_used: Number(marginUsed), leverage: Number(leverage),
    lot_size: lotSize,
    order_type: orderType, trigger_price: orderType === 'LIMIT' ? triggerPrice : null,
    sl_tp_mode: slTpMode, sl: sl == null ? null : Number(sl), tp: tp == null ? null : Number(tp),
    sl_amount: slAmount, tp_amount: tpAmount
  };
  db.get(
    `SELECT g.id FROM trade_copy_groups g
     JOIN trade_copy_group_members m ON m.group_id = g.id
     WHERE m.account_id = ? AND m.role = 'LEADER' AND g.active = 1
       AND LOWER(g.wallet_address) = LOWER(?)`,
    [accountId, req.walletAddress],
    (groupErr, activeGroup) => {
      if (groupErr) return respond(500, { error: 'Unable to check active copy-trading group.' });
      executeTradeForAccount(accountId, order, req.walletAddress, (leaderErr, leaderTrade) => {
        if (leaderErr) return respond(leaderErr.status, {
          error: leaderErr.error,
          lock: leaderErr.lock,
          user_suspended: leaderErr.user_suspended,
          hedging_violation: leaderErr.hedging_violation
        });
        if (!activeGroup) return respond(200, leaderTrade);
        db.run(
          'INSERT INTO trade_copy_leader_trades (leader_trade_id, group_id) VALUES (?, ?)',
          [leaderTrade.trade_id, activeGroup.id],
          leaderMarkErr => {
            if (leaderMarkErr) {
              console.error('Unable to mark copy-trading leader trade:', leaderMarkErr.message);
              return respond(200, { ...leaderTrade, copy_error: 'Leader trade opened, but copy tracking could not be saved.' });
            }
            db.all(
              `SELECT m.account_id, m.size_pct FROM trade_copy_group_members m
               WHERE m.group_id = ? AND m.role = 'FOLLOWER' ORDER BY m.rowid`,
              [activeGroup.id],
              (followersErr, followers) => {
                if (followersErr) {
                  console.error('Unable to load copy-trading followers:', followersErr.message);
                  return respond(200, { ...leaderTrade, copy_error: 'Leader trade opened, but follower accounts could not be loaded.' });
                }
                const results = [];
                const copyNext = index => {
                  if (index >= followers.length) {
                    return respond(200, { ...leaderTrade, copy_group_id: activeGroup.id, copy_results: results });
                  }
                  const follower = followers[index];
                  const ratio = Number(follower.size_pct) / 100;
                  const followerMargin = order.margin_used * ratio;
                  const followerOrder = {
                    ...order,
                    margin_used: followerMargin,
                    size_usd: followerMargin * order.leverage,
                    ...(isForex ? { lot_size: order.lot_size * ratio } : {})
                  };
                  if (order.sl_tp_mode === 'amount') {
                    followerOrder.sl_amount = order.sl_amount == null ? null : order.sl_amount * ratio;
                    followerOrder.tp_amount = order.tp_amount == null ? null : order.tp_amount * ratio;
                  }
                  const actionId = `cpa_${crypto.randomBytes(12).toString('hex')}`;
                  followerOrder.copy_action_id = actionId;
                  const invalidFollowerSize = !Number.isFinite(followerOrder.margin_used) ||
                    !Number.isFinite(followerOrder.size_usd) ||
                    followerOrder.margin_used <= 0 || followerOrder.size_usd <= 0;
                  const saveFailure = (message, hedgingViolation = false) => finishCopyAction(
                    actionId,
                    { status: 'FAILED', error: message },
                    actionErr => {
                      results.push({
                        account_id: follower.account_id,
                        success: false,
                        action_id: actionId,
                        action_type: 'OPEN',
                        error: actionErr ? 'Follower action failed and its retry record could not be updated.' : message,
                        ...(hedgingViolation ? { hedging_violation: true } : {})
                      });
                      copyNext(index + 1);
                    }
                  );
                  createCopyAction({
                    id: actionId,
                    groupId: activeGroup.id,
                    walletAddress: req.walletAddress,
                    leaderTradeId: leaderTrade.trade_id,
                    followerAccountId: follower.account_id,
                    actionType: 'OPEN',
                    payload: { order: followerOrder, size_pct: follower.size_pct }
                  }, actionInsertErr => {
                    if (actionInsertErr) {
                      console.error('Unable to record copy-trading action:', actionInsertErr.message);
                      results.push({
                        account_id: follower.account_id,
                        success: false,
                        error: 'Follower order was not submitted because its retry record could not be saved.'
                      });
                      return copyNext(index + 1);
                    }
                    if (invalidFollowerSize) return saveFailure('Follower size percentage results in an invalid order size.');
                    executeTradeForAccount(follower.account_id, followerOrder, req.walletAddress, (followerErr, followerTrade) => {
                      if (followerErr) return saveFailure(followerErr.error, followerErr.hedging_violation);
                      db.run(
                        `INSERT INTO trade_copy_links (leader_trade_id, follower_trade_id, group_id, size_pct)
                         VALUES (?, ?, ?, ?)`,
                        [leaderTrade.trade_id, followerTrade.trade_id, activeGroup.id, follower.size_pct],
                        linkErr => {
                          if (linkErr) {
                            console.error('Unable to link copied trade:', linkErr.message);
                            return saveFailure('Follower trade opened, but its copy link could not be saved.');
                          }
                          finishCopyAction(
                            actionId,
                            { status: 'SUCCEEDED', followerTradeId: followerTrade.trade_id },
                            actionUpdateErr => {
                              results.push({
                                account_id: follower.account_id,
                                success: !actionUpdateErr,
                                trade_id: followerTrade.trade_id,
                                execution_price: followerTrade.execution_price,
                                ...(actionUpdateErr ? {
                                  action_id: actionId,
                                  error: 'Follower trade opened, but its copy status could not be confirmed.'
                                } : {})
                              });
                              copyNext(index + 1);
                            }
                          );
                        }
                      );
                    });
                  });
                };
                copyNext(0);
              }
            );
          }
        );
      });
    }
  );
});

function updateTradeForWallet(tradeId, walletAddress, changes, callback) {
  db.get(
    `SELECT t.*, a.wallet_address, a.account_type, a.expires_at FROM trades t
     JOIN accounts a ON a.id = t.account_id
     WHERE t.id = ? AND t.status IN ('OPEN', 'PENDING')`,
    [tradeId],
    (lookupErr, trade) => {
      if (lookupErr) return callback({ status: 500, error: 'Unable to load trade for update.' });
      if (!trade) return callback({ status: 404, error: 'Open trade not found.' });
      if (trade.wallet_address.toLowerCase() !== walletAddress) {
        return callback({ status: 403, error: 'Wallet does not own this trade.' });
      }
      if (isDemoAccountExpired(trade)) {
        return callback({ status: 410, error: 'This demo account has expired.' });
      }
      const market = getTradeMarket(trade.symbol);
      if (!market || market.enabled === false) return callback({ status: 409, error: 'The trade market is no longer available.' });
      const isPending = trade.status === 'PENDING';
      const allowedModes = market.asset_class === 'FOREX' ? ['pips', 'amount', 'price'] : ['price', 'amount'];
      const updateValues = mergeTradeUpdateValues(trade, changes);
      const { mode, trigger_price: triggerPrice, sl, tp, sl_amount: slAmount, tp_amount: tpAmount } = updateValues;
      const currentEntryPrice = Number(isPending ? trade.trigger_price : trade.entry_price);
      const slValue = mode === 'pips' && !Object.hasOwn(changes, 'sl') && trade.sl != null
        ? Math.abs(currentEntryPrice - Number(trade.sl)) / Number(market.pip_size)
        : sl;
      const tpValue = mode === 'pips' && !Object.hasOwn(changes, 'tp') && trade.tp != null
        ? Math.abs(Number(trade.tp) - currentEntryPrice) / Number(market.pip_size)
        : tp;
      const numericValues = [slValue, tpValue, slAmount, tpAmount]
        .filter(value => value != null)
        .map(Number);
      if (!allowedModes.includes(mode) ||
          numericValues.some(value => !Number.isFinite(value) || value <= 0) ||
          (isPending && (trade.order_type !== 'LIMIT' || !Number.isFinite(triggerPrice) || triggerPrice <= 0)) ||
          (!isPending && changes.trigger_price != null)) {
        return callback({ status: 400, error: 'Invalid trade update parameters.' });
      }
      if (mode === 'amount' &&
          ((slAmount != null && (!Number.isFinite(Number(slAmount)) || Number(slAmount) <= 0)) ||
           (tpAmount != null && (!Number.isFinite(Number(tpAmount)) || Number(tpAmount) <= 0)))) {
        return callback({ status: 400, error: 'SL/TP dollar amounts must be positive.' });
      }
      const units = Number(trade.remaining_units ?? trade.units);
      const entryPrice = isPending ? triggerPrice : Number(trade.entry_price);
      const quotePromise = market.asset_class === 'FOREX'
        ? getLiveForexQuoteToUsdRate(market, getMarketQuoteMaxAgeMs(market))
        : Promise.resolve(1);
      quotePromise.then(quoteToUsdRate => {
        let levels;
        try {
          levels = market.asset_class === 'FOREX'
            ? resolveForexStopTargetPrices({
                executionPrice: entryPrice,
                units,
                quoteToUsdRate,
                pipSize: market.pip_size,
                side: trade.side,
                mode,
                sl: slValue,
                tp: tpValue,
                slAmount,
                tpAmount
              })
            : resolveStopTargetPrices({
                executionPrice: entryPrice,
                units,
                side: trade.side,
                mode,
                sl: slValue,
                tp: tpValue,
                slAmount,
                tpAmount
              });
        } catch (levelErr) {
          return callback({ status: 400, error: levelErr.message });
        }
        db.run(
          `UPDATE trades SET trigger_price = ?, entry_price = CASE WHEN status = 'PENDING' THEN ? ELSE entry_price END,
           sl = ?, tp = ?, sl_tp_mode = ?, sl_amount = ?, tp_amount = ?
           WHERE id = ? AND status = ?`,
          [
            isPending ? triggerPrice : trade.trigger_price,
            entryPrice,
            levels.sl,
            levels.tp,
            mode,
            mode === 'amount' ? slAmount : null,
            mode === 'amount' ? tpAmount : null,
            tradeId,
            trade.status
          ],
          function(updateErr) {
            if (updateErr) return callback({ status: 500, error: 'Unable to update trade protection or entry.' });
            if (this.changes !== 1) return callback({ status: 409, error: 'Trade changed before the update could be applied.' });
            callback(null, {
              trade_id: tradeId,
              status: trade.status,
              trigger_price: isPending ? triggerPrice : trade.trigger_price,
              sl: levels.sl,
              tp: levels.tp,
              sl_tp_mode: mode,
              sl_amount: mode === 'amount' ? slAmount : null,
              tp_amount: mode === 'amount' ? tpAmount : null,
              entry_price: entryPrice,
              market_type: trade.market_type,
              side: trade.side,
              pip_size: trade.pip_size
            });
          }
        );
      }).catch(quoteErr => callback({ status: 503, error: `Unable to load an updated market conversion rate: ${quoteErr.message}` }));
    }
  );
}

function getCopyTradeUpdateChanges(leaderTrade, sizePct) {
  const market = getTradeMarket(leaderTrade.symbol);
  const mode = leaderTrade.sl_tp_mode || (market?.asset_class === 'FOREX' ? 'pips' : 'price');
  const changes = { sl_tp_mode: mode };
  if (leaderTrade.status === 'PENDING') changes.trigger_price = Number(leaderTrade.trigger_price);
  if (mode === 'amount') {
    const ratio = Number(sizePct) / 100;
    changes.sl_amount = leaderTrade.sl_amount == null ? null : Number(leaderTrade.sl_amount) * ratio;
    changes.tp_amount = leaderTrade.tp_amount == null ? null : Number(leaderTrade.tp_amount) * ratio;
  } else if (mode === 'pips') {
    const entryPrice = Number(leaderTrade.status === 'PENDING' ? leaderTrade.trigger_price : leaderTrade.entry_price);
    const pipSize = Number(leaderTrade.pip_size || market?.pip_size);
    changes.sl = leaderTrade.sl == null ? null : Math.abs(entryPrice - Number(leaderTrade.sl)) / pipSize;
    changes.tp = leaderTrade.tp == null ? null : Math.abs(Number(leaderTrade.tp) - entryPrice) / pipSize;
  } else {
    changes.sl = leaderTrade.sl == null ? null : Number(leaderTrade.sl);
    changes.tp = leaderTrade.tp == null ? null : Number(leaderTrade.tp);
  }
  return changes;
}

app.post('/api/trades/update', sensitiveLimiter, requireWalletSession, walletActionLimiter, requireUserNotSuspended, (req, res) => {
  const body = req.body || {};
  const tradeId = body.trade_id;
  if (typeof tradeId !== 'string' || !tradeId) return res.status(400).json({ error: 'Trade ID is required.' });
  const changes = {};
  for (const field of ['trigger_price', 'sl', 'tp', 'sl_amount', 'tp_amount']) {
    if (Object.hasOwn(body, field)) {
      changes[field] = body[field] == null ? null : Number(body[field]);
    }
  }
  if (Object.hasOwn(body, 'sl_tp_mode')) changes.sl_tp_mode = body.sl_tp_mode;
  updateTradeForWallet(tradeId, req.walletAddress, changes, (updateErr, updatedTrade) => {
    if (updateErr) return res.status(updateErr.status).json({ error: updateErr.error });
    db.all(
      `SELECT l.group_id, l.leader_trade_id, l.follower_trade_id, fa.id AS follower_account_id,
       l.size_pct
       FROM trade_copy_links l
       JOIN trades ft ON ft.id = l.follower_trade_id AND ft.status IN ('OPEN', 'PENDING')
       JOIN accounts fa ON fa.id = ft.account_id
       WHERE l.leader_trade_id = ? ORDER BY l.created_at, l.follower_trade_id`,
      [tradeId],
      (linksErr, links) => {
        if (linksErr) {
          console.error('Unable to load follower trades for update:', linksErr.message);
          return res.json({
            success: true,
            trade: updatedTrade,
            copy_error: 'Leader trade updated, but follower updates could not be loaded.'
          });
        }
        const results = [];
        const updateNext = index => {
          if (index >= links.length) return res.json({ success: true, trade: updatedTrade, copy_results: results });
          const link = links[index];
          const followerChanges = getCopyTradeUpdateChanges(updatedTrade, link.size_pct);
          const actionId = `cpa_${crypto.randomBytes(12).toString('hex')}`;
          createCopyAction({
            id: actionId,
            groupId: link.group_id,
            walletAddress: req.walletAddress,
            leaderTradeId: tradeId,
            followerAccountId: link.follower_account_id,
            actionType: 'UPDATE',
            payload: { trade_id: link.follower_trade_id, changes: followerChanges, size_pct: link.size_pct }
          }, actionInsertErr => {
            if (actionInsertErr) {
              results.push({
                account_id: link.follower_account_id,
                success: false,
                error: 'Follower update was not attempted because its retry record could not be saved.'
              });
              return updateNext(index + 1);
            }
            updateTradeForWallet(link.follower_trade_id, req.walletAddress, followerChanges, (followerErr, followerTrade) => {
              if (followerErr) {
                return finishCopyAction(actionId, { status: 'FAILED', error: followerErr.error }, actionErr => {
                  results.push({
                    account_id: link.follower_account_id,
                    success: false,
                    action_id: actionId,
                    action_type: 'UPDATE',
                    error: actionErr ? 'Follower update failed and its retry record could not be updated.' : followerErr.error
                  });
                  updateNext(index + 1);
                });
              }
              finishCopyAction(actionId, { status: 'SUCCEEDED', followerTradeId: link.follower_trade_id }, actionErr => {
                results.push({
                  account_id: link.follower_account_id,
                  success: !actionErr,
                  trade_id: link.follower_trade_id,
                  ...(actionErr ? {
                    action_id: actionId,
                    error: 'Follower update applied, but its copy status could not be confirmed.'
                  } : {})
                });
                updateNext(index + 1);
              });
            });
          });
        };
        updateNext(0);
      }
    );
  });
});

function closeTradeForWallet(tradeId, walletAddress, callback, options = {}) {
  db.get(
    `SELECT t.*, a.wallet_address, a.current_equity, a.daily_starting_balance,
     a.status AS account_status, a.lock_reason, a.locked_until, a.permanent_lock
     FROM trades t JOIN accounts a ON a.id = t.account_id
     WHERE t.id = ? AND t.status IN ('OPEN', 'PENDING')`,
    [tradeId],
    (err, trade) => {
      if (err) return callback({ status: 500, error: 'Unable to load trade.' });
      if (!trade) return callback({ status: 404, error: 'Open trade not found.' });
      if (trade.wallet_address.toLowerCase() !== walletAddress) {
        return callback({ status: 403, error: 'Wallet does not own this trade.' });
      }

      refreshRiskBaselines(trade.account_id, (baselineErr, refreshedAccount) => {
      if (baselineErr) return callback({ status: 500, error: 'Unable to update daily account baselines.' });
      const account = {
        id: trade.account_id,
        current_equity: refreshedAccount.current_equity,
        risk_balance: refreshedAccount.risk_balance,
        daily_starting_balance: refreshedAccount.daily_starting_balance,
        status: refreshedAccount.status,
        lock_reason: refreshedAccount.lock_reason,
        locked_until: refreshedAccount.locked_until,
        permanent_lock: refreshedAccount.permanent_lock
      };
      unlockExpiredAccount(account, (unlockErr) => {
        if (unlockErr) return callback({ status: 500, error: 'Unable to refresh account lock status.' });
        const market = getTradeMarket(trade.symbol);
        if (!market) return callback({ status: 409, error: 'The trade market is no longer configured.' });
        const overridePrice = Number(options.exitPrice);
        const pricePromise = trade.status === 'PENDING'
          ? Promise.resolve({})
          : Number.isFinite(overridePrice) && overridePrice > 0
            ? Promise.resolve({ value: overridePrice })
            : getAuthoritativePrice(market).then(value => ({ value }), error => ({ error }));
        const conversionPromise = trade.status === 'PENDING'
          ? Promise.resolve({})
          : market.asset_class === 'FOREX'
          ? getLiveForexQuoteToUsdRate(market).then(value => ({ value }), error => ({ error }))
          : Promise.resolve({ value: 1 });
        Promise.all([pricePromise, conversionPromise]).then(([priceResult, conversionResult]) => {
        db.serialize(() => {
          db.run('BEGIN IMMEDIATE', beginErr => {
            if (beginErr) return callback({ status: 500, error: 'Unable to begin trade settlement.' });
            db.get(
              `SELECT * FROM trades WHERE id = ? AND status IN ('OPEN', 'PENDING')`,
              [tradeId],
              (currentErr, currentTrade) => {
                if (currentErr) return db.run('ROLLBACK', () => callback({ status: 500, error: 'Unable to reload trade for settlement.' }));
                if (!currentTrade) return db.run('ROLLBACK', () => callback({ status: 409, error: 'Trade was already closed.' }));
                const isPending = currentTrade.status === 'PENDING';
                if (!isPending && priceResult.error) {
                  return db.run('ROLLBACK', () => callback({ status: 503, error: 'Unable to obtain a fresh market price. Please retry.' }));
                }
                if (!isPending && priceResult.value == null) {
                  return db.run('ROLLBACK', () => callback({ status: 409, error: 'The limit order filled before cancellation completed. Refresh and retry.' }));
                }
                if (!isPending && market.asset_class === 'FOREX' && conversionResult.error) {
                  return db.run('ROLLBACK', () => callback({ status: 503, error: 'Unable to obtain a fresh currency conversion rate. Please retry.' }));
                }
                if (!isPending && market.asset_class === 'FOREX' && conversionResult.value == null) {
                  return db.run('ROLLBACK', () => callback({ status: 409, error: 'The limit order filled before cancellation completed. Refresh and retry.' }));
                }
                const price = isPending ? Number(currentTrade.entry_price) : priceResult.value;
                const quoteToUsdRate = isPending ? 1 : conversionResult.value;
                let pnl;
                try {
                  pnl = isPending ? 0 : calculateUnrealizedPnl(currentTrade, price, quoteToUsdRate);
                } catch (pnlErr) {
                  return db.run('ROLLBACK', () => callback({ status: 400, error: pnlErr.message }));
                }
                const returnedMargin = getTradeMargin(currentTrade) + pnl;
                const closeReason = isPending ? 'CANCELLED' : options.closeReason || 'USER';
                db.run(
                  `UPDATE trades SET status = 'CLOSED', pnl = COALESCE(pnl, 0) + ?, closed_at = CURRENT_TIMESTAMP,
                   close_reason = ?, remaining_units = 0, remaining_size_usd = 0
                   WHERE id = ? AND status = ?`,
                  [pnl, closeReason, tradeId, currentTrade.status],
                  function(updateErr) {
                    if (updateErr || this.changes !== 1) {
                      return db.run('ROLLBACK', () => callback({ status: 409, error: 'Trade was already closed.' }));
                    }
                    db.run(
                      `UPDATE accounts
                       SET current_balance = CASE WHEN account_type = 'DEMO' THEN MAX(0, current_balance + ?) ELSE current_balance + ? END,
                           current_equity = CASE WHEN account_type = 'DEMO' THEN MAX(0, current_equity + ?) ELSE current_equity + ? END
                       WHERE id = ?`,
                      [returnedMargin, returnedMargin, pnl, pnl, currentTrade.account_id],
                      (balanceErr) => {
                        if (balanceErr) return db.run('ROLLBACK', () => callback({ status: 500, error: 'Unable to settle trade.' }));
                        loadAccountWithLiveRisk(currentTrade.account_id, (accountErr, account) => {
                      if (accountErr || !account) return db.run('ROLLBACK', () => callback({ status: 500, error: 'Unable to verify account limits.' }));
                      const breach = getRiskBreach(account, account);
                      const activeLock = breach || getActiveLock(account);
                      const commit = (lock = null, riskBreachSettled = false) => db.run('COMMIT', (commitErr) => {
                        if (commitErr) return callback({ status: 500, error: 'Unable to commit trade settlement.' });
                        callback(null, {
                          success: true,
                          pnl,
                          lock,
                          trade_id: tradeId,
                          ...(riskBreachSettled ? { risk_breach_settled: true } : {})
                        });
                      });
                      if (!breach) return commit(activeLock);
                      settleBreachWithinTransaction(account, breach, (lockErr, appliedLock) => {
                        if (lockErr) return db.run('ROLLBACK', () => callback({ status: 500, error: 'Unable to apply account lock.' }));
                        commit({
                          reason: appliedLock.reason,
                          permanent: appliedLock.permanent,
                          lockedUntil: appliedLock.lockedUntil
                        }, true);
                      });
                    });
                      }
                    );
                  }
                );
              }
            );
          });
        });
        }).catch((priceError) => {
          console.error('Unable to prepare trade settlement:', priceError.message);
          callback({ status: 503, error: 'Unable to prepare trade settlement. Please retry.' });
        });
      });
      });
    }
  );
}

function closeOutstandingCopyTrades(walletAddress, callback, options = {}) {
  db.all(
    `SELECT l.group_id, l.leader_trade_id, l.follower_trade_id, fa.id AS account_id
     FROM trade_copy_links l
     JOIN trades lt ON lt.id = l.leader_trade_id AND lt.status = 'CLOSED'
       AND COALESCE(lt.close_reason, '') != 'NETTED'
     JOIN accounts la ON la.id = lt.account_id AND LOWER(la.wallet_address) = LOWER(?)
     JOIN trades ft ON ft.id = l.follower_trade_id AND ft.status IN ('OPEN', 'PENDING')
     JOIN accounts fa ON fa.id = ft.account_id AND LOWER(fa.wallet_address) = LOWER(?)
     ORDER BY lt.closed_at, ft.created_at`,
    [walletAddress, walletAddress],
    (linksErr, links) => {
      if (linksErr) return callback(linksErr);
      const results = [];
      const closeNext = index => {
        if (index >= links.length) return callback(null, results);
        const linked = links[index];
        const exitPrice = String(linked.leader_trade_id) === String(options.leaderTradeId)
          ? options.exitPrice
          : null;
        const actionId = `cpa_close_${linked.leader_trade_id}_${linked.follower_trade_id}`;
        const payload = {
          trade_id: linked.follower_trade_id,
          exit_price: exitPrice
        };
        db.run(
          `INSERT INTO trade_copy_actions
           (id, group_id, wallet_address, leader_trade_id, follower_account_id, action_type, payload_json)
           VALUES (?, ?, ?, ?, ?, 'CLOSE', ?)
           ON CONFLICT(id) DO UPDATE SET status = 'PENDING', error = NULL,
             payload_json = excluded.payload_json, updated_at = CURRENT_TIMESTAMP`,
          [
            actionId,
            linked.group_id,
            walletAddress,
            linked.leader_trade_id,
            linked.account_id,
            JSON.stringify(payload)
          ],
          actionInsertErr => {
            closeTradeForWallet(linked.follower_trade_id, walletAddress, (closeErr, closedTrade) => {
              const successful = !closeErr || closeErr.status === 404;
              const actionStatus = successful ? 'SUCCEEDED' : 'FAILED';
              const result = {
                leader_trade_id: linked.leader_trade_id,
                account_id: linked.account_id,
                trade_id: linked.follower_trade_id,
                action_type: 'CLOSE',
                success: successful && !actionInsertErr,
                ...(closeErr?.status === 404 ? { already_closed: true } : {}),
                ...(closedTrade ? { pnl: closedTrade.pnl } : {}),
                ...(actionInsertErr
                  ? { action_id: actionId, error: 'Follower close ran, but its retry record could not be saved.' }
                  : closeErr && closeErr.status !== 404
                    ? { action_id: actionId, error: closeErr.error }
                    : {})
              };
              if (actionInsertErr) {
                console.error('Unable to record copied trade close:', actionInsertErr.message);
                results.push(result);
                return closeNext(index + 1);
              }
              finishCopyAction(actionId, {
                status: actionStatus,
                followerTradeId: linked.follower_trade_id,
                error: successful ? null : closeErr.error
              }, actionUpdateErr => {
                if (actionUpdateErr) {
                  result.success = false;
                  result.action_id = actionId;
                  result.error = 'Follower close ran, but its copy status could not be confirmed.';
                }
                results.push(result);
                closeNext(index + 1);
              });
            }, { exitPrice, closeReason: 'COPY' });
          }
        );
      };
      closeNext(0);
    }
  );
}

app.post('/api/trade-copy/actions/:actionId/retry', sensitiveLimiter, requireWalletSession, walletActionLimiter, (req, res) => {
  const actionId = String(req.params.actionId || '');
  db.get(
    `SELECT * FROM trade_copy_actions
     WHERE id = ? AND LOWER(wallet_address) = LOWER(?)`,
    [actionId, req.walletAddress],
    (actionErr, action) => {
      if (actionErr) return res.status(500).json({ error: 'Unable to load the failed copy action.' });
      if (!action) return res.status(404).json({ error: 'Copy action not found.' });
      if (!['FAILED', 'PENDING', 'PROCESSING'].includes(action.status)) {
        return res.status(409).json({ error: 'This copy action is already being processed or has completed.' });
      }
      const startAction = next => db.run(
        `UPDATE trade_copy_actions SET status = 'PROCESSING', updated_at = CURRENT_TIMESTAMP
         WHERE id = ? AND (
           status IN ('FAILED', 'PENDING') OR
           (status = 'PROCESSING' AND updated_at < datetime('now', '-2 minutes'))
         )`,
        [actionId],
        function(startErr) {
          if (startErr) return res.status(500).json({ error: 'Unable to start the copy-action retry.' });
          if (this.changes !== 1) return res.status(409).json({ error: 'This copy action changed before retry.' });
          next();
        }
      );
      const markFailure = (error, status = 409) => finishCopyAction(
        actionId,
        { status: 'FAILED', error },
        finishErr => res.status(status).json({
          success: false,
          action_id: actionId,
          error: finishErr ? 'Copy action failed and its retry status could not be saved.' : error
        })
      );
      let payload;
      try {
        payload = JSON.parse(action.payload_json);
      } catch {
        return markFailure('The saved copy action is invalid.', 500);
      }
      const runAction = () => {
        if (action.action_type === 'OPEN') {
          const order = payload.order;
          if (!order) return markFailure('The saved follower order is missing.', 500);
          const attemptId = action.attempts === 0 ? action.id : `${action.id}_r${Number(action.attempts) + 1}`;
          db.get(
            `SELECT id, status, cancel_reason, entry_price, trigger_price
             FROM trades WHERE copy_action_id IN (?, ?) ORDER BY created_at DESC LIMIT 1`,
            [action.id, attemptId],
            (existingErr, existingTrade) => {
              if (existingErr) return markFailure('Unable to verify prior follower execution.', 500);
              const reusableTrade = existingTrade && !(existingTrade.status === 'CLOSED' && existingTrade.cancel_reason);
              const execute = tradeId => {
                db.run(
                  `INSERT OR IGNORE INTO trade_copy_links
                   (leader_trade_id, follower_trade_id, group_id, size_pct) VALUES (?, ?, ?, ?)`,
                  [action.leader_trade_id, tradeId, action.group_id, payload.size_pct || 100],
                  linkErr => {
                    if (linkErr) return markFailure('Follower order exists, but its copy link could not be restored.', 500);
                    finishCopyAction(actionId, {
                      status: 'SUCCEEDED',
                      followerTradeId: tradeId
                    }, finishErr => {
                      if (finishErr) return res.status(500).json({
                        success: false,
                        action_id: actionId,
                        error: 'Follower order was restored, but its copy status could not be confirmed.'
                      });
                      res.json({ success: true, action_id: actionId, trade_id: tradeId });
                    });
                  }
                );
              };
              if (reusableTrade) return execute(existingTrade.id);
              db.get(
                `SELECT * FROM trades WHERE id = ?`,
                [action.leader_trade_id],
                (leaderErr, leaderTrade) => {
                  if (leaderErr) return markFailure('Unable to verify the leader trade before retrying.', 500);
                  if (!leaderTrade || !['OPEN', 'PENDING'].includes(leaderTrade.status)) {
                    return markFailure('The leader trade is no longer open or pending; retrying this follower open would create a stale position.');
                  }
                  const latestOrderState = getCopyTradeUpdateChanges(leaderTrade, payload.size_pct || 100);
                  Object.assign(order, latestOrderState, {
                    order_type: leaderTrade.status === 'PENDING' ? 'LIMIT' : 'MARKET',
                    trigger_price: leaderTrade.status === 'PENDING' ? Number(leaderTrade.trigger_price) : null
                  });
                  order.copy_action_id = attemptId;
                  executeTradeForAccount(action.follower_account_id, order, req.walletAddress, (openErr, followerTrade) => {
                    if (openErr) return markFailure(openErr.error);
                    execute(followerTrade.trade_id);
                  });
                }
              );
            }
          );
          return;
        }
        if (action.action_type === 'CLOSE') {
          return closeTradeForWallet(
            payload.trade_id,
            req.walletAddress,
            (closeErr, closedTrade) => {
              if (closeErr && closeErr.status !== 404) return markFailure(closeErr.error);
              finishCopyAction(actionId, {
                status: 'SUCCEEDED',
                followerTradeId: payload.trade_id
              }, finishErr => finishErr
                ? res.status(500).json({ error: 'Follower close completed, but its copy status could not be confirmed.' })
                : res.json({ success: true, action_id: actionId, already_closed: closeErr?.status === 404, pnl: closedTrade?.pnl }));
            },
            { exitPrice: payload.exit_price, closeReason: 'COPY' }
          );
        }
        if (action.action_type === 'UPDATE') {
          return db.get(
            `SELECT t.* FROM trades t JOIN accounts a ON a.id = t.account_id
             WHERE t.id = ? AND LOWER(a.wallet_address) = LOWER(?)`,
            [action.leader_trade_id, req.walletAddress],
            (leaderErr, leaderTrade) => {
              if (leaderErr) return markFailure('Unable to verify the latest leader trade before retrying.', 500);
              if (!leaderTrade || !['OPEN', 'PENDING'].includes(leaderTrade.status)) {
                return markFailure('The leader trade is no longer open or pending; its update cannot be mirrored.');
              }
              const latestChanges = getCopyTradeUpdateChanges(leaderTrade, payload.size_pct || 100);
              updateTradeForWallet(payload.trade_id, req.walletAddress, latestChanges, (updateErr, updatedTrade) => {
                if (updateErr) return markFailure(updateErr.error);
                finishCopyAction(actionId, {
                  status: 'SUCCEEDED',
                  followerTradeId: payload.trade_id
                }, finishErr => finishErr
                  ? res.status(500).json({ error: 'Follower update completed, but its copy status could not be confirmed.' })
                  : res.json({ success: true, action_id: actionId, trade: updatedTrade }));
              });
            }
          );
        }
        return markFailure('Unsupported copy action type.', 400);
      };

      if (action.action_type !== 'OPEN') return startAction(runAction);
      db.get(
        `SELECT active FROM trade_copy_groups
         WHERE id = ? AND LOWER(wallet_address) = LOWER(?)`,
        [action.group_id, req.walletAddress],
        (groupErr, group) => {
          if (groupErr) return markFailure('Unable to verify the copy-trading group.', 500);
          if (!group || Number(group.active) !== 1) return res.status(409).json({
            error: 'This copy group is no longer active; the action cannot be retried.'
          });
          startAction(runAction);
        }
      );
    }
  );
});

const stopOrderChecksInProgress = new Set();
let stopOrderSweepInProgress = false;
function checkServerStopOrders() {
  if (stopOrderSweepInProgress) return;
  stopOrderSweepInProgress = true;
  db.all(
    `SELECT t.id, t.symbol, t.side, t.sl, t.tp, t.sl_tp_mode, a.wallet_address
     FROM trades t JOIN accounts a ON a.id = t.account_id
     WHERE t.status = 'OPEN' AND (t.sl IS NOT NULL OR t.tp IS NOT NULL)`,
    [],
    (err, trades) => {
      if (err) {
        stopOrderSweepInProgress = false;
        console.error('Unable to load open stop orders:', err.message);
        return;
      }
      const triggeredTrades = [];
      for (const trade of trades) {
        if (stopOrderChecksInProgress.has(trade.id)) continue;
        const market = getTradeMarket(trade.symbol);
        if (!market) continue;
        try {
          const price = marketDataService.getQuote(market.symbol, getMarketQuoteMaxAgeMs(market)).price;
          const exitPrice = getTriggeredExitPrice({ price, side: trade.side, sl: trade.sl, tp: trade.tp });
          if (exitPrice !== null) {
            triggeredTrades.push({
              ...trade,
              exitPrice: trade.sl_tp_mode === 'amount' ? exitPrice : null
            });
          }
        } catch {
          // A stale quote cannot safely trigger a stop; fresh execution prices are required to settle.
        }
      }

      const closeNext = index => {
        if (index >= triggeredTrades.length) {
          stopOrderSweepInProgress = false;
          return;
        }
        const trade = triggeredTrades[index];
        stopOrderChecksInProgress.add(trade.id);
        closeTradeForWallet(trade.id, trade.wallet_address.toLowerCase(), closeErr => {
          if (closeErr && closeErr.status !== 404) {
            console.error(`Unable to execute stop order for trade ${trade.id}:`, closeErr.error);
          }
          if (!closeErr) {
            closeOutstandingCopyTrades(trade.wallet_address, copyErr => {
              if (copyErr) console.error('Unable to close copied trades after stop execution:', copyErr.message);
              stopOrderChecksInProgress.delete(trade.id);
              closeNext(index + 1);
            }, { leaderTradeId: trade.id, exitPrice: trade.exitPrice, closeReason: 'STOP' });
          } else {
            stopOrderChecksInProgress.delete(trade.id);
            closeNext(index + 1);
          }
        }, { exitPrice: trade.exitPrice });
      };
      closeNext(0);
    }
  );
}

setTimeout(checkServerStopOrders, 2000);
setInterval(checkServerStopOrders, 1000);

app.post('/api/trades/close', sensitiveLimiter, requireWalletSession, (req, res) => {
  const tradeId = req.body?.trade_id;
  if (typeof tradeId !== 'string' || !tradeId) return res.status(400).json({ error: 'Trade ID is required.' });
  closeTradeForWallet(tradeId, req.walletAddress, (closeErr, closedTrade) => {
    if (closeErr) return res.status(closeErr.status).json({ error: closeErr.error });
    closeOutstandingCopyTrades(req.walletAddress, (linksErr, copyResults) => {
      if (linksErr) {
        console.error('Unable to close linked copy trades:', linksErr.message);
        return res.json({ ...closedTrade, copy_close_error: 'Trade closed, but copied follower positions could not be checked.' });
      }
      res.json({
        ...closedTrade,
        ...(copyResults.length ? { copy_close_results: copyResults } : {})
      });
    });
  });
});

app.post('/api/trade-copy/flatten', sensitiveLimiter, requireWalletSession, (req, res) => {
  const wallet = req.walletAddress;
  if (copyFlatteningWallets.has(wallet)) {
    return res.status(409).json({ error: 'A copy-trading emergency stop is already in progress.' });
  }
  copyFlatteningWallets.add(wallet);
  let flattenFinished = false;
  const releaseFlattening = () => {
    if (flattenFinished) return;
    flattenFinished = true;
    copyFlatteningWallets.delete(wallet);
  };
  res.once('finish', releaseFlattening);
  waitForTradeExecutions(wallet, () => {
    db.run(
      'UPDATE trade_copy_groups SET active = 0, updated_at = CURRENT_TIMESTAMP WHERE LOWER(wallet_address) = LOWER(?)',
      [wallet],
      disableErr => {
        if (disableErr) {
          releaseFlattening();
          return res.status(500).json({ error: 'Unable to pause copy groups before flattening.' });
        }
        db.all(
    `SELECT DISTINCT t.id AS trade_id, a.id AS account_id
     FROM trades t
     JOIN accounts a ON a.id = t.account_id
     WHERE t.status IN ('OPEN', 'PENDING') AND LOWER(a.wallet_address) = LOWER(?)
       AND (EXISTS (SELECT 1 FROM trade_copy_leader_trades l WHERE l.leader_trade_id = t.id)
            OR EXISTS (SELECT 1 FROM trade_copy_links c WHERE c.follower_trade_id = t.id))
     ORDER BY a.created_at, t.created_at`,
    [wallet],
    (tradesErr, trades) => {
      if (tradesErr) {
        releaseFlattening();
        return res.status(500).json({ error: 'Unable to load open copy trades.' });
      }
      const results = [];
      const closeNext = index => {
        if (index >= trades.length) {
          const failed = results.filter(result => !result.success);
          releaseFlattening();
          return res.json({
            success: failed.length === 0,
            groups_deactivated: true,
            closed: results.length - failed.length,
            failed,
            results
          });
        }
        const trade = trades[index];
        closeTradeForWallet(trade.trade_id, wallet, (closeErr, closedTrade) => {
          if (closeErr?.status === 404) {
            results.push({ account_id: trade.account_id, trade_id: trade.trade_id, success: true, already_closed: true });
            return closeNext(index + 1);
          }
          if (closeErr) {
            results.push({ account_id: trade.account_id, trade_id: trade.trade_id, success: false, error: closeErr.error });
            return closeNext(index + 1);
          }
          closeOutstandingCopyTrades(wallet, (linksErr, copyResults) => {
            const failedCopies = (copyResults || []).filter(result => !result.success);
            results.push({
              account_id: trade.account_id, trade_id: trade.trade_id, success: true, pnl: closedTrade.pnl,
              ...(linksErr ? { warning: 'Trade closed, but linked follower positions could not be checked.' } : {}),
              ...(failedCopies.length ? { warning: 'Some linked follower positions remain open.' } : {})
            });
            closeNext(index + 1);
          });
        });
      };
      closeNext(0);
    }
        );
      }
    );
  });
});

function findEligibleChatAccount(walletAddress, callback) {
  db.all(
    'SELECT id FROM accounts WHERE LOWER(wallet_address) = LOWER(?) ORDER BY created_at, id',
    [walletAddress],
    (accountsErr, accounts) => {
      if (accountsErr) return callback(accountsErr);
      const checkNext = (index) => {
        if (index >= accounts.length) return callback(null, false);
        const accountId = accounts[index].id;
        refreshRiskBaselines(accountId, (baselineErr, account) => {
          if (baselineErr) return callback(baselineErr);
          refreshAccountLock(account, (lockErr) => {
            if (lockErr) return callback(lockErr);
            const eligible = account.status === 'ACTIVE' &&
              !account.lock_reason &&
              Number(account.permanent_lock) !== 1 &&
              Number(account.admin_frozen) !== 1 &&
              Number(account.pending_withdrawal_amount || 0) <= 0;
            if (eligible) return callback(null, true);
            checkNext(index + 1);
          });
        });
      };
      checkNext(0);
    }
  );
}

app.get('/api/chat/messages', (req, res) => {
  const symbol = req.query.symbol;
  const market = supportedMarkets.find(item => item.symbol === symbol && item.enabled !== false);
  if (!market) return res.status(400).json({ error: 'Select a configured market to view its chat.' });

  db.all(
    `SELECT c.id,
       COALESCE(NULLIF(u.username, ''), 'Trader') AS username,
     COALESCE(NULLIF(u.discount_code, ''), '') AS referral_code,
     COALESCE(b.xp, 0) AS battlepass_xp, COALESCE(b.points, 0) AS battlepass_points, b.profile_image_url,
     COALESCE((SELECT d.title FROM battlepass_level_titles t JOIN battlepass_level_definitions d ON d.level = t.level WHERE LOWER(t.wallet_address) = LOWER(c.wallet_address) ORDER BY t.level DESC LIMIT 1), 'BlastrrPass player') AS battlepass_title,
     COALESCE((SELECT SUM(w.amount) FROM withdrawals w WHERE LOWER(w.wallet_address) = LOWER(c.wallet_address) AND w.status IN ('APPROVED', 'PAID')), 0)
       + COALESCE((SELECT SUM(rw.amount) FROM referral_withdrawals rw WHERE LOWER(rw.wallet_address) = LOWER(c.wallet_address) AND rw.status = 'PAID'), 0) AS total_payouts,
     c.body, c.created_at
     FROM public_chat_messages c
     LEFT JOIN users u ON LOWER(u.wallet_address) = LOWER(c.wallet_address)
     LEFT JOIN battlepass_users b ON LOWER(b.wallet_address) = LOWER(c.wallet_address)
     WHERE c.market_symbol = ?
     ORDER BY c.id DESC
     LIMIT 100`,
    [market.symbol],
    (err, messages) => {
      if (err) return res.status(500).json({ error: 'Unable to load public chat.' });
      res.json({
        messages: (messages || []).reverse().map(message => ({
          ...message,
          battlepass_level: getBattlePassLevel(message.battlepass_xp)
        }))
      });
    }
  );
});

app.post('/api/chat/messages', sensitiveLimiter, requireWalletSession, requireUserNotSuspended, (req, res) => {
  const { symbol, message: rawMessage } = req.body || {};
  const market = supportedMarkets.find(item => item.symbol === symbol && item.enabled !== false);
  if (!market) return res.status(400).json({ error: 'Select a configured market before posting.' });
  const moderated = moderateChatMessage(rawMessage);
  if (!moderated.valid) return res.status(400).json({ error: moderated.error });

  findEligibleChatAccount(req.walletAddress, (eligibilityErr, eligible) => {
    if (eligibilityErr) {
      console.error('Unable to verify public chat account eligibility:', eligibilityErr.message);
      return res.status(503).json({ error: 'Unable to verify account eligibility. Please retry.' });
    }
    if (!eligible) {
      return res.status(403).json({ error: 'Posting requires an active, unlocked trading account with no admin freeze or pending withdrawal.' });
    }

    db.run(
      `INSERT INTO public_chat_messages (market_symbol, wallet_address, body)
       SELECT ?, ?, ?
       WHERE NOT EXISTS (
         SELECT 1 FROM public_chat_messages
         WHERE wallet_address = ?
           AND datetime(created_at) > datetime('now', ?)
       )`,
      [market.symbol, req.walletAddress, moderated.message, req.walletAddress, `-${CHAT_COOLDOWN_MS / 1000} seconds`],
      function(insertErr) {
        if (insertErr) {
          console.error('Unable to save public chat message:', insertErr.message);
          return res.status(500).json({ error: 'Unable to send your chat message.' });
        }
        if (this.changes === 0) {
          return db.get(
            `SELECT created_at FROM public_chat_messages
             WHERE wallet_address = ?
             ORDER BY id DESC LIMIT 1`,
            [req.walletAddress],
            (recentErr, recentMessage) => {
              if (recentErr) return res.status(500).json({ error: 'Unable to check the chat posting limit.' });
              const lastSentAt = recentMessage
                ? Date.parse(`${recentMessage.created_at.replace(' ', 'T')}Z`)
                : Date.now();
              const retryAfter = Math.max(1, Math.ceil((lastSentAt + CHAT_COOLDOWN_MS - Date.now()) / 1000));
              res.set('Retry-After', String(retryAfter));
              res.status(429).json({
                error: 'Slow mode is on: you can send one message per minute.',
                retry_after_seconds: retryAfter
              });
            }
          );
        }
        db.get(
          `SELECT c.id,
             COALESCE(NULLIF(u.username, ''), 'Trader') AS username,
             COALESCE(NULLIF(u.discount_code, ''), '') AS referral_code,
             COALESCE(b.xp, 0) AS battlepass_xp, COALESCE(b.points, 0) AS battlepass_points, b.profile_image_url,
             COALESCE((SELECT d.title FROM battlepass_level_titles t JOIN battlepass_level_definitions d ON d.level = t.level WHERE LOWER(t.wallet_address) = LOWER(c.wallet_address) ORDER BY t.level DESC LIMIT 1), 'BlastrrPass player') AS battlepass_title,
             COALESCE((SELECT SUM(w.amount) FROM withdrawals w WHERE LOWER(w.wallet_address) = LOWER(c.wallet_address) AND w.status IN ('APPROVED', 'PAID')), 0)
               + COALESCE((SELECT SUM(rw.amount) FROM referral_withdrawals rw WHERE LOWER(rw.wallet_address) = LOWER(c.wallet_address) AND rw.status = 'PAID'), 0) AS total_payouts,
             c.body, c.created_at
           FROM public_chat_messages c
           LEFT JOIN users u ON LOWER(u.wallet_address) = LOWER(c.wallet_address)
           LEFT JOIN battlepass_users b ON LOWER(b.wallet_address) = LOWER(c.wallet_address)
           WHERE c.id = ?`,
          [this.lastID],
          (messageErr, savedMessage) => {
            if (messageErr) return res.status(500).json({ error: 'Your chat message could not be confirmed.' });
            res.status(201).json({
              message: savedMessage && {
                ...savedMessage,
                battlepass_level: getBattlePassLevel(savedMessage.battlepass_xp)
              }
            });
          }
        );
      }
    );
  });
});

app.get('/api/trades/active', requireWalletSession, (req, res) => {
  const accountId = req.query.account_id;
  const wallet = req.query.wallet;
  if (!accountId || typeof wallet !== 'string' || normalizeWalletAddress(wallet) !== req.walletAddress) {
    return res.status(403).json({ error: 'Wallet session does not match the requested trades.' });
  }

  db.get("SELECT wallet_address FROM accounts WHERE id = ?", [accountId], (accountErr, account) => {
    if (accountErr) return res.status(500).json({ error: 'Unable to load account.' });
    if (!account || account.wallet_address.toLowerCase() !== wallet.toLowerCase()) {
      return res.status(403).json({ error: 'Wallet does not own this account.' });
    }
    refreshRiskBaselines(accountId, (baselineErr, liveAccount) => {
      if (baselineErr) return res.status(503).json({ error: 'Unable to calculate live account risk.' });
      refreshAccountLock(liveAccount, (lockErr, lock) => {
        if (lockErr) return res.status(500).json({ error: 'Unable to apply account risk lock.' });
        const failedAccount = liveAccount.status === 'PERMANENTLY_LOCKED' ||
          liveAccount.status === 'FAILED' ||
          liveAccount.status === 'MLL_FAILED' ||
          liveAccount.status === 'CLOSED' ||
          liveAccount.lock_reason === 'MLL' ||
          Number(liveAccount.permanent_lock) === 1;
        db.all(
          `SELECT id, symbol, cancel_reason, closed_at
           FROM trades
           WHERE account_id = ? AND status = 'CLOSED' AND order_type = 'LIMIT'
             AND cancel_reason IS NOT NULL AND closed_at >= datetime('now', '-24 hours')
           ORDER BY closed_at DESC
           LIMIT 10`,
          [accountId],
          (cancelErr, cancelledOrders) => {
            if (cancelErr) return res.status(500).json({ error: 'Unable to load recent limit-order cancellation details.' });
            db.all(
              `SELECT ca.id AS action_id, ca.action_type, ca.leader_trade_id,
               ca.follower_account_id, ca.error, ca.updated_at
               FROM trade_copy_actions ca
               LEFT JOIN trades lt ON lt.id = ca.leader_trade_id
               WHERE LOWER(ca.wallet_address) = LOWER(?) AND ca.status = 'FAILED'
                 AND (ca.follower_account_id = ? OR lt.account_id = ?)
               ORDER BY ca.updated_at DESC LIMIT 10`,
              [req.walletAddress, accountId, accountId],
              (copyErr, copyActions) => {
                if (copyErr) return res.status(500).json({ error: 'Unable to load copy-trading action failures.' });
                res.json({
                  trades: failedAccount ? [] : (liveAccount.open_trades || []),
                  positions: failedAccount ? [] : (liveAccount.open_positions || []),
                  cancelled_orders: cancelledOrders || [],
                  copy_actions: copyActions || [],
                  risk_balance: getRiskBalance(liveAccount),
                  lock: lock || getActiveLock(liveAccount),
                  account_status: liveAccount.status,
                  lock_reason: liveAccount.lock_reason
                });
              }
            );
          }
        );
      });
    });
  });
});

app.get('/api/forex/candles', sensitiveLimiter, requireWalletSession, chartLimiter, requireWalletNotSoftLocked, (req, res) => {
  const market = getTradeMarket(String(req.query.symbol || ''));
  if (!market || market.asset_class !== 'FOREX') {
    return res.status(400).json({ error: 'Choose a supported Forex market.' });
  }
  const timeframe = String(req.query.timeframe || '1m');
  if (!forexChartTimeframes[timeframe]) {
    return res.status(400).json({ error: 'Choose a supported Forex chart timeframe.' });
  }
  getForexChartHistory(market, timeframe)
    .then(history => res.json(history))
    .catch(error => {
      console.warn(`Unable to load Yahoo Finance Forex history for ${market.pair}:`, error.message);
      res.status(502).json({ error: 'Unable to load Forex chart history. Live pricing is still available.' });
    });
});

function streamMarketData(res, filter = () => true, walletAddress) {
  res.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no'
  });
  res.flushHeaders?.();
  res.write('retry: 3000\n\n');
  const client = {
    res,
    filter,
    walletAddress,
    heartbeat: setInterval(() => {
      if (!res.destroyed && !res.writableEnded) res.write(': heartbeat\n\n');
    }, 20000)
  };
  marketPriceStreamClients.add(client);
  for (const quote of marketDataService.getLatestQuotes()) {
    if (filter(quote)) res.write(`data: ${JSON.stringify(quote)}\n\n`);
  }
  let removed = false;
  const removeClient = () => {
    if (removed) return;
    removed = true;
    clearInterval(client.heartbeat);
    marketPriceStreamClients.delete(client);
  };
  client.close = () => {
    removeClient();
    if (!res.destroyed && !res.writableEnded) res.end();
  };
  res.on('close', removeClient);
}

function disconnectMarketDataStreams(walletAddress) {
  for (const client of marketPriceStreamClients) {
    if (client.walletAddress === walletAddress) client.close();
  }
}

app.get('/api/market-data/stream', requireWalletSession, chartLimiter, requireWalletNotSoftLocked, (req, res) => {
  streamMarketData(res, () => true, req.walletAddress);
});

app.get('/api/forex/stream', requireWalletSession, chartLimiter, requireWalletNotSoftLocked, (req, res) => {
  streamMarketData(res, quote => quote.assetClass === 'FOREX', req.walletAddress);
});

app.use('/api', (err, req, res, next) => {
  console.error(`Unhandled API error for ${req.method} ${req.path}:`, err);
  if (res.headersSent) return next(err);
  res.status(500).json({ error: 'An unexpected API error occurred.' });
});

app.use('/api', (req, res) => {
  res.status(404).json({ error: `API endpoint not found: ${req.method} ${req.path}` });
});

app.listen(PORT, () => {
  console.log(`Blastrr server running on port ${PORT}`);
});
