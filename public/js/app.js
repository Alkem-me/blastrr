const defaultPageTitle = document.title;
const LIVE_CHART_THEME = Object.freeze({
    background: '#090d13',
    text: '#9ca3af',
    grid: 'rgba(148, 163, 184, 0.08)',
    border: 'rgba(148, 163, 184, 0.16)',
    up: '#72f0c3',
    down: '#ff638e'
});
const CHART_AXIS_TIME_FORMATTERS = Object.freeze({
    year: new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric' }),
    month: new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', month: 'short', year: '2-digit' }),
    day: new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric' }),
    time: new Intl.DateTimeFormat('en-GB', {
        timeZone: 'America/New_York',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23'
    })
});
const CHART_INDICATOR_DEFINITIONS = Object.freeze({
    VOLUME: { label: 'Volume', parameters: [] },
    SMA: { label: 'Simple moving average', parameters: [['period', 'Period', 20, 2, 200, 1]] },
    EMA: { label: 'Exponential moving average', parameters: [['period', 'Period', 50, 2, 200, 1]] },
    BOLLINGER: { label: 'Bollinger Bands', parameters: [['period', 'Period', 20, 2, 200, 1], ['deviation', 'Std dev', 2, 0.5, 4, 0.1]] },
    VWAP: { label: 'Session VWAP', parameters: [] },
    RSI: { label: 'RSI', parameters: [['period', 'Period', 14, 2, 100, 1]] },
    MACD: { label: 'MACD', parameters: [['fast', 'Fast', 12, 2, 100, 1], ['slow', 'Slow', 26, 3, 200, 1], ['signal', 'Signal', 9, 2, 100, 1]] },
    STOCHASTIC: { label: 'Stochastic', parameters: [['k', '%K', 14, 2, 100, 1], ['d', '%D', 3, 2, 50, 1]] },
    ATR: { label: 'ATR', parameters: [['period', 'Period', 14, 2, 100, 1]] },
    ADX: { label: 'ADX', parameters: [['period', 'Period', 14, 2, 100, 1]] },
    CCI: { label: 'CCI', parameters: [['period', 'Period', 20, 2, 100, 1]] },
    OBV: { label: 'On-balance volume', parameters: [] }
});
let connectedWallet = null;
        let connectedWalletType = 'EVM';
        let connectedSolanaProviderName = null;
        let availableWallets = [];
        const solanaProviderListeners = new WeakSet();
        let userAccounts = [];
        const accountProgressMetrics = new Map();
        let showPermanentlyLockedPortfolioAccounts = false;
        let accountPerformanceData = { overall: null, accounts: [] };
        let accountPerformanceRequest = null;
        let accountPerformanceRequestWallet = null;
        let selectedAccountsPerformanceTab = 'overall';
        let accountHistoryWallet = null;
        let accountPurchases = [];
        let accountWithdrawals = [];
        let accountStatementOwner = null;
        let withdrawalAvailability = [];
        let selectedWithdrawalAccountId = null;
        let userReviewAccounts = [];
        let selectedAccountId = null;
        let activeAccount = null;
                let liveMarketChart = null;
                let liveMarketCandleSeries = null;
        let liveMarketResizeObserver = null;
        const liveMarketResizeTargets = new Map();
        let liveMarketPaneCharts = [];
        let liveMarketRangeSyncing = false;
        let liveMarketSyncedCharts = new WeakSet();
        let liveMarketChartPair = null;
        let liveMarketChartStatus = null;
        let liveMarketLastCandle = null;
        let liveMarketFirstCandleTime = null;
        let liveMarketCandles = [];
        let liveMarketIndicatorSeries = {};
        let activeChartIndicators = [];
        let nextChartIndicatorId = 1;
        let activeChartDrawingTool = null;
        let liveMarketDrawings = [];
        let liveMarketDrawingAnchor = null;
        let liveMarketDrawingSvg = null;
        let liveMarketDrawingHost = null;
        let liveMarketTradeSvg = null;
        let liveMarketTradeDrag = null;
        let liveMarketDrawingsStorageKey = null;
        let liveMarketTimeframeSeconds = 60;
        let liveMarketChartGeneration = 0;
        let liveMarketTradeLines = [];
        let liveMarketTradeMarkers = [];
        let activePromoCode = null;
        let battlePassDiscountBonusPct = 0;
        let activePromoDetails = null;
        let standardDiscountPct = 90;
        let plansData = [];
        let planLoadAttempts = 0;
        let marketDataStream = null;
        let marketDataReconnectTimer = null;
        let marketTickerItems = new Map();
        let marketChatSymbol = null;
        let marketChatGeneration = 0;
        let marketChatRefreshInterval = null;
        let marketChatFeedback = '';
        let marketChatFeedbackIsError = false;
        let marketChatSending = false;
        const marketChatWindows = new Map();
        let autoSyncInterval = null;
        let currentLivePrice = 0;
        let displayedOpenTrades = [];
        const notifiedCancelledLimitOrders = new Set();
        const notifiedCopyActionFailures = new Set();
        let tradeExecutionInProgress = false;
        let tradeUpdateInProgress = false;
        let pendingLimitDraftSide = null;
        let lastLimitDraftSide = 'BUY';
        let draftUsesPriceStops = false;
        const accountCalendarMonths = new Map();
        const accountJournalDays = new Map();
        const accountJournalDrafts = new Map();
        let userHasEditedPrice = false;
        let availableCommissionBalance = 0;
        let currentLeaderboardMode = 'DAILY';
        let currentUserProfile = null;
        let adminUserSearchQuery = '';
        let adminTickets = [];
        let adminTicketFilter = 'UNREAD';
        let adminSelectedTicketId = null;
        let tradeCopyGroups = [];
        let tradeCopyGroupsLoadedWallet = null;
        let tradeCopyGroupsPromise = null;
        let tradeCopyWizard = null;
        let hidePermanentlyLockedCopyAccounts = true;
        let walletSessionToken = null;
        let walletSessionOwner = null;
        let walletSessionExpiresAt = 0;
        let walletSessionPromise = null;
        let walletSessionGeneration = 0;
        let walletSoftLocked = false;
        let walletSecurityPollTimer = null;
        let adminOperationsPollTimer = null;
        let adminOperationsPollInFlight = false;
        let adminOperationsLoaded = false;
        let adminStaffIpAlertsPollInFlight = false;
        let adminStaffIpAlertsLoaded = false;
        let adminStaffIpSecuritySettingsDirty = false;
        let dashboardInitialized = false;
        let dashboardAuthenticated = false;
        let disclaimerGateMode = 'login';
        let walletSafetyPromptAccepted = false;
        let pendingWalletConnectionAction = null;
        let pendingPurchaseDisclaimer = null;
        let profileOnboardingPending = false;
        let walletOnboardingRequired = false;
        let battlePassProfile = null;
        let battlePassTasks = [];
        let battlePassLevels = [];
        let battlePassActiveTab = 'missions';
        let adminBattlePassTasks = [];
        let battlePassPacks = [];
        let battlePassVault = { rewards: [], certificates: [], promotional_packs: [] };
        let lastPackReveal = null;
        let battlePassSelectedPackId = null;
        let adminBattlePassPacks = [];
        let adminBattlePassRewards = [];
        let adminBattlePassPlans = [];
        let adminBattlePassPromotionRecipients = new Map();
        let adminBattlePassPromotionRequestKey = null;
                let marketsData = [];
                let cryptoMarketsData = [];
                let forexMarketsData = [];
                let tradingMarketMode = 'CRYPTO';
                let marketWatchlistFilter = 'ALL';
                const marketQuotesBySymbol = new Map();
                let forexChartStats = null;
                let forexChartStatsSymbol = null;
                let liveMarketChartHistoryFailed = false;
                let liveMarketChartUsesNewYorkTime = false;
                const closingTradeIds = new Set();
                const tradeOverlayCloseState = TradeOverlayRules.createTradeOverlayCloseState();
                let renderingTradeOverlays = false;
                let tradeOverlayPointerLeaveHost = null;
        let maintenanceStatuses = {};
        let maintenanceMessage = '';
        let marketTickerEnabled = true;
        let educationQuizTimer = null;
        let educationQuizSubmissionPending = false;
        let currentWalletIsAdmin = false;
        let currentWalletIsSupport = false;
        let currentWalletIsBusinessDevelopment = false;
        let currentWalletIsBusinessDevelopmentIntern = false;
        let currentWalletIsDirectSupport = false;
        let currentWalletIsDirectBusinessDevelopment = false;
        let currentCustomStaffRole = null;
        let currentWalletCanReviewStaffActivity = false;
        let staffShiftState = null;
        let staffShiftDashboardData = null;
        let staffShiftHeartbeatTimer = null;
        let staffShiftHeartbeatInProgress = false;
        let staffShiftInteractionHandlerRegistered = false;
        let lastStaffInAppInteractionAt = Date.now();
        let staffInactiveReminderShown = false;
        let staffCalendarMonth = (() => {
            const now = new Date();
            return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
        })();
        let staffCalendarSelectedDay = '';
        let staffCalendarData = null;
        let staffReviewCalendarMonth = (() => {
            const now = new Date();
            return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
        })();
        let staffReviewCalendarSelectedDay = '';
        let staffReviewCalendarData = null;
        let adminStaffRoles = [];
        let businessDevelopmentHeartbeatTimer = null;
        let businessDevelopmentCreators = [];
        let businessDevelopmentSelectedCreator = null;
        let businessDevelopmentSegment = 'leads';
        let businessDevelopmentSalesTargetUsdt = 0;
        let adminBusinessDevelopmentStaff = [];
        let adminBusinessDevelopmentCreators = [];
        let adminBusinessDevelopmentConversationId = null;
        let adminBusinessDevelopmentCreatorWallet = null;
        const maintenanceViewPages = {
            tradeView: 'trade',
            accountsView: 'accounts',
            copyTradingView: 'copytrading',
            leaderboardView: 'leaderboard',
            blastrrPassView: 'blastrrpass',
            profileView: 'profile',
            buyView: 'plans'
        };
        const maintenancePageLabels = {
            home: 'Homepage',
            trade: 'Trading Terminal',
            accounts: 'My Accounts',
            copytrading: 'Copy Trading',
            leaderboard: 'Leaderboard',
            blastrrpass: 'BlastrrPass',
            profile: 'Profile & Promos',
            plans: 'Buy Plans',
            faq: 'FAQ',
            docs: 'Docs'
        };
        
        const TREASURY_WALLET = "0x9c19edeba86b214db5b3d21da9416d5e5568365b";
        const SOLANA_TREASURY_WALLET = 'A3AVrbzCYzqKEkBR7pDQGYgnAbmBF9qNMQDX84QpuRZx';
        const SOLANA_TOKEN_PROGRAM_ID = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA';
        const SOLANA_ASSOCIATED_TOKEN_PROGRAM_ID = 'ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL';
        const SOLANA_TOKENS = {
            USDT: { address: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB', decimals: 6 },
            USDC: { address: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', decimals: 6 }
        };
        const SOLANA_RPC_URL = 'https://api.mainnet-beta.solana.com';
        const DISCLAIMER_VERSION = '2026-12-12-v3';
        const WALLET_SAFETY_CONSENT_KEY = 'blastrr-wallet-safety-consent-v1';

        function escapeHTML(value) {
            return String(value ?? '').replace(/[&<>"']/g, character => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;'
            })[character]);
        }

        async function readApiJson(response, endpoint) {
            const body = await response.text();
            try {
                return JSON.parse(body);
            } catch {
                const isHtml = body.trimStart().startsWith('<');
                const detail = isHtml && response.status === 502
                    ? 'The API server is unavailable; the hosting proxy could not reach the Blastrr backend. Check the backend process and deployment logs.'
                    : isHtml
                        ? 'The server returned an HTML page instead of API JSON. Check that this site routes /api requests to the running Blastrr API server.'
                        : 'The server returned an invalid API response.';
                throw new Error(`${endpoint} failed (HTTP ${response.status}). ${detail}`);
            }
        }

        function setTradeFeedback(message) {
            const feedback = document.getElementById('trade-feedback');
            if (feedback) feedback.textContent = message || '';
        }

        function setCopyActionFeedback(message, actions = []) {
            const feedback = document.getElementById('trade-feedback');
            if (!feedback) return;
            feedback.textContent = message || '';
            for (const action of actions.slice(0, 3)) {
                if (!action.action_id) continue;
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'copy-action-retry';
                button.textContent = `Retry ${String(action.action_type || 'copy').toLowerCase()} for ${action.account_id || action.follower_account_id || 'follower'}`;
                button.addEventListener('click', () => retryCopyAction(action.action_id));
                feedback.append(document.createTextNode(' '), button);
            }
        }

        function notifyCopyActionFailures(accountId, actions) {
            const newActions = (actions || []).filter(action => {
                const notificationKey = `${accountId}:${action.action_id}`;
                if (!action.action_id || notifiedCopyActionFailures.has(notificationKey)) return false;
                notifiedCopyActionFailures.add(notificationKey);
                return true;
            });
            if (!newActions.length) return;
            setCopyActionFeedback(newActions.slice(0, 3).map(action =>
                `${action.action_type} could not be mirrored to account ${action.follower_account_id}: ${action.error}`
            ).join(' '), newActions);
        }

        async function retryCopyAction(actionId) {
            try {
                const response = await walletFetch(`/api/trade-copy/actions/${encodeURIComponent(actionId)}/retry`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' }
                });
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to retry the follower action.');
                setTradeFeedback('Follower action retry completed.');
                if (selectedAccountId) await loadOpenTrades(selectedAccountId);
            } catch (error) {
                setCopyActionFeedback(`Follower action retry failed: ${error.message || 'Please retry.'}`, [{ action_id: actionId }]);
            }
        }

        function notifyCancelledLimitOrders(accountId, orders) {
            const newOrders = (orders || []).filter(order => {
                const notificationKey = `${accountId}:${order.id}`;
                if (notifiedCancelledLimitOrders.has(notificationKey)) return false;
                notifiedCancelledLimitOrders.add(notificationKey);
                return true;
            });
            if (!newOrders.length) return;
            setTradeFeedback(newOrders.slice(0, 3).map(order =>
                `${order.symbol} limit order cancelled: ${order.cancel_reason}`
            ).join(' '));
        }

        async function readAdminApiResponse(response, endpoint) {
            const body = await response.text();
            try {
                return JSON.parse(body);
            } catch {
                const detail = body.trimStart().startsWith('<')
                    ? 'The server returned an HTML page instead of API JSON. Restart/deploy the latest server code so the admin API routes are available.'
                    : 'The server returned an invalid API response.';
                throw new Error(`${endpoint} failed (HTTP ${response.status}). ${detail}`);
            }
        }

        function renderForexChartStats(market, quote) {
            const stats = forexChartStatsSymbol === market.symbol ? forexChartStats : null;
            const price = Number(quote.price);
            const referencePrice = Number(stats?.referencePrice);
            const highPrice = Number(stats?.highPrice);
            const lowPrice = Number(stats?.lowPrice);
            const priceChangePercent = Number.isFinite(referencePrice) && referencePrice > 0
                ? ((price / referencePrice) - 1) * 100
                : undefined;
            const watchlistQuote = {
                ...quote,
                priceChangePercent,
                highPrice: Number.isFinite(highPrice) && highPrice > 0 ? Math.max(highPrice, price) : price,
                lowPrice: Number.isFinite(lowPrice) && lowPrice > 0 ? Math.min(lowPrice, price) : price
            };
            marketQuotesBySymbol.set(market.symbol, watchlistQuote);
            updateMarketWatchlistQuote(market, watchlistQuote);
            renderChartMarketStats({
                bidPrice: quote.bid,
                askPrice: quote.ask,
                lastPrice: price,
                priceChangePercent,
                high24h: watchlistQuote.highPrice,
                low24h: watchlistQuote.lowPrice
            });
        }

        const SUPPORTED_EVM_CHAINS = {
            1: {
                name: "Ethereum Mainnet", chainIdHex: "0x1",
                tokens: {
                    USDT: { address: "0xdac17f958d2ee523a2206206994597c13d831ec7", decimals: 6 },
                    USDC: { address: "0xA0b86991c6218b36c1d19d4a2e9eb0ce3606eb48", decimals: 6 }
                }
            },
            8453: {
                name: "Base", chainIdHex: "0x2105",
                tokens: {
                    USDT: { address: "0xfde4c96c8593536e31f229ea8f37b2ada2699bb2", decimals: 6 },
                    USDC: { address: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", decimals: 6 }
                }
            },
            137: {
                name: "Polygon PoS", chainIdHex: "0x89",
                tokens: {
                    USDT: { address: "0xc2132d05d31c914a87c6611c10748aeb04b58e8f", decimals: 6 },
                    USDC: { address: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359", decimals: 6 }
                }
            },
            43114: {
                name: "Avalanche C-Chain", chainIdHex: "0xa86a",
                tokens: {
                    USDT: { address: "0x9702230a8ea53601f5cd2dc00fdbc13d4df4a8c7", decimals: 6 },
                    USDC: { address: "0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E", decimals: 6 }
                }
            },
            56: {
                name: "BNB Smart Chain",
                chainIdHex: "0x38",
                rpcUrl: "https://bsc-dataseed.binance.org",
                nativeCurrency: { name: "BNB", symbol: "BNB", decimals: 18 },
                tokens: {
                    USDT: { address: "0x55d398326f99059fF775485246999027B3197955", decimals: 18 }
                }
            },
            448000: {
                name: "NullNet Private EVM",
                chainIdHex: "0x6d600",
                rpcUrl: "https://rpc.lunul.org",
                nativeCurrency: { name: "LUN", symbol: "LUN", decimals: 18 },
                tokens: {
                    USDT: { address: "0x7ec3659A8225ED474D7c662126616aE08545C29b", decimals: 18 }
                }
            }
        };

        function updatePaymentAssetOptions() {
            const networkSelect = document.getElementById('payment-chain-select');
            const assetSelect = document.getElementById('payment-asset-select');
            const solanaWalletGroup = document.getElementById('solana-wallet-group');
            if (!networkSelect || !assetSelect) return;
            const isSolana = networkSelect.value === '101';
            const tokens = isSolana ? SOLANA_TOKENS : SUPPORTED_EVM_CHAINS[Number(networkSelect.value)]?.tokens || {};
            const selectedAsset = assetSelect.value;
            assetSelect.innerHTML = Object.keys(tokens)
                .map(symbol => `<option value="${symbol}">${symbol}</option>`)
                .join('');
            assetSelect.value = tokens[selectedAsset] ? selectedAsset : Object.keys(tokens)[0] || '';
            if (solanaWalletGroup) solanaWalletGroup.hidden = !isSolana;
        }

        function getSolanaWalletProvider(walletName) {
            if (walletName === 'solflare') {
                return window.solflare?.isSolflare ? window.solflare : null;
            }
            return window.phantom?.solana?.isPhantom
                ? window.phantom.solana
                : window.solana?.isPhantom
                    ? window.solana
                    : null;
        }

        function addAvailableWallet(wallet) {
            const key = wallet.type === 'EVM' ? wallet.address.toLowerCase() : wallet.address;
            const existingIndex = availableWallets.findIndex(item =>
                (item.type === 'EVM' ? item.address.toLowerCase() : item.address) === key
            );
            if (existingIndex >= 0) availableWallets[existingIndex] = wallet;
            else availableWallets.push(wallet);
            updateWalletDropdown();
        }

        function updateWalletConnectionControls() {
            const loginType = document.getElementById('wallet-login-type')?.value || 'EVM';
            const loginSolanaGroup = document.getElementById('wallet-login-solana-group');
            const addType = document.getElementById('wallet-add-type')?.value || 'EVM';
            const addSolanaGroup = document.getElementById('wallet-add-solana-group');
            if (loginSolanaGroup) loginSolanaGroup.hidden = loginType !== 'SOLANA';
            if (addSolanaGroup) addSolanaGroup.hidden = addType !== 'SOLANA';
        }

        function updatePayoutOptions(prefix) {
            const networkSelect = document.getElementById(`${prefix}-payout-network`);
            const assetSelect = document.getElementById(`${prefix}-payout-asset`);
            if (!networkSelect || !assetSelect) return;
            const isSolana = connectedWalletType === 'SOLANA';
            const networks = isSolana
                ? [{ id: 101, name: 'Solana Mainnet', tokens: SOLANA_TOKENS }]
                : Object.entries(SUPPORTED_EVM_CHAINS).map(([id, config]) => ({
                    id: Number(id),
                    name: config.name,
                    tokens: config.tokens
                }));
            const selectedNetwork = Number(networkSelect.value);
            networkSelect.replaceChildren(...networks.map(network =>
                new Option(network.name, String(network.id))
            ));
            networkSelect.value = networks.some(network => network.id === selectedNetwork)
                ? String(selectedNetwork)
                : String(networks[0]?.id || '');
            const activeNetwork = networks.find(network => String(network.id) === networkSelect.value);
            const selectedAsset = assetSelect.value;
            assetSelect.replaceChildren(...Object.keys(activeNetwork?.tokens || {}).map(symbol =>
                new Option(symbol, symbol)
            ));
            assetSelect.value = activeNetwork?.tokens?.[selectedAsset] ? selectedAsset : assetSelect.options[0]?.value || '';
            networkSelect.disabled = isSolana;
        }

        function updateWalletNetworkOptions() {
            const networkSelect = document.getElementById('payment-chain-select');
            if (!networkSelect) return;
            for (const option of networkSelect.options) {
                const isSolanaOption = option.value === '101';
                option.hidden = connectedWalletType === 'SOLANA' ? !isSolanaOption : isSolanaOption;
                option.disabled = option.hidden;
            }
            const expectedNetwork = connectedWalletType === 'SOLANA' ? '101' : '1';
            if (networkSelect.selectedOptions[0]?.disabled) networkSelect.value = expectedNetwork;
            updatePaymentAssetOptions();
        }

        function getSelectedPayoutOptions(prefix) {
            const payoutChainId = Number(document.getElementById(`${prefix}-payout-network`)?.value);
            const payoutAsset = document.getElementById(`${prefix}-payout-asset`)?.value || '';
            const supportedTokens = payoutChainId === 101
                ? (connectedWalletType === 'SOLANA' ? SOLANA_TOKENS : {})
                : (connectedWalletType === 'EVM' ? SUPPORTED_EVM_CHAINS[payoutChainId]?.tokens || {} : {});
            if (!supportedTokens[payoutAsset]) {
                throw new Error('Choose a supported payout network and asset for the active wallet.');
            }
            return { payout_chain_id: payoutChainId, payout_asset: payoutAsset };
        }

        function getConnectedWalletOwnerKey() {
            if (!connectedWallet) return null;
            return connectedWalletType === 'SOLANA'
                ? `solana:${connectedWallet}`
                : connectedWallet.toLowerCase();
        }

        function toTokenUnits(amount, decimals) {
            const match = String(amount).match(/^(\d+)(?:\.(\d+))?$/);
            if (!match || (match[2]?.length || 0) > decimals) {
                throw new Error('Invalid payment amount for token precision.');
            }
            const whole = BigInt(match[1]) * (10n ** BigInt(decimals));
            const fraction = BigInt((match[2] || '').padEnd(decimals, '0') || '0');
            return whole + fraction;
        }

        async function ensurePaymentNetwork(provider, chainConfig) {
            const targetChainId = BigInt(chainConfig.chainIdHex);
            const currentChainId = BigInt(await provider.request({ method: 'eth_chainId' }));

            if (currentChainId !== targetChainId) {
                try {
                    await provider.request({
                        method: 'wallet_switchEthereumChain',
                        params: [{ chainId: chainConfig.chainIdHex }]
                    });
                } catch (switchError) {
                    if (switchError.code !== 4902 || !chainConfig.rpcUrl || !chainConfig.nativeCurrency) {
                        throw switchError;
                    }
                    await provider.request({
                        method: 'wallet_addEthereumChain',
                        params: [{
                            chainId: chainConfig.chainIdHex,
                            chainName: chainConfig.name,
                            rpcUrls: [chainConfig.rpcUrl],
                            nativeCurrency: chainConfig.nativeCurrency
                        }]
                    });
                    await provider.request({
                        method: 'wallet_switchEthereumChain',
                        params: [{ chainId: chainConfig.chainIdHex }]
                    });
                }
            }

            const activeChainId = BigInt(await provider.request({ method: 'eth_chainId' }));
            if (activeChainId !== targetChainId) {
                throw new Error(`Wallet is connected to chain ${activeChainId.toString()}, not ${targetChainId.toString()}.`);
            }
        }

        window.addEventListener('DOMContentLoaded', async () => {
            document.body.classList.toggle('trading-console-active', document.getElementById('tradeView')?.classList.contains('active'));
            const creatorInviteNotice = document.getElementById('creator-onboarding-invite-notice');
            if (creatorInviteNotice) creatorInviteNotice.hidden = !getCreatorOnboardingInviteCode();
            setupStaffShiftControls();
            setupStaffActivityReviewControls();
            await loadMaintenanceStatus();
            setInterval(loadMaintenanceStatus, 30000);
            updatePaymentAssetOptions();
            document.getElementById('payment-chain-select')?.addEventListener('change', updatePaymentAssetOptions);
            updateWalletConnectionControls();
            updatePayoutOptions('account');
            updatePayoutOptions('referral');
            document.getElementById('wallet-login-type')?.addEventListener('change', updateWalletConnectionControls);
            document.getElementById('wallet-add-type')?.addEventListener('change', updateWalletConnectionControls);
            document.querySelector('.admin-tools-menu')?.addEventListener('click', handleAdminMenuClick);
            document.getElementById('account-payout-network')?.addEventListener('change', () => updatePayoutOptions('account'));
            document.getElementById('account-payout-network')?.addEventListener('change', updateWithdrawalPayoutSummary);
            document.getElementById('account-payout-asset')?.addEventListener('change', updateWithdrawalPayoutSummary);
            document.getElementById('referral-payout-network')?.addEventListener('change', () => updatePayoutOptions('referral'));
            document.querySelector('.account-main-tabs')?.addEventListener('click', event => {
                const tab = event.target.closest('[data-accounts-section-tab]');
                if (tab) switchAccountsSection(tab.dataset.accountsSectionTab);
            });
            document.getElementById('refresh-account-withdrawals')?.addEventListener('click', loadAccountWithdrawalHistory);
            document.getElementById('request-cash-balance-withdrawal')?.addEventListener('click', requestCashBalanceWithdrawal);
            document.getElementById('refresh-account-purchases')?.addEventListener('click', loadAccountPurchaseHistory);
            document.getElementById('download-account-purchase-statement')?.addEventListener('click', downloadAccountPurchaseStatement);
            document.getElementById('download-account-withdrawal-statement')?.addEventListener('click', downloadAccountWithdrawalStatement);
            document.getElementById('open-withdrawal-request')?.addEventListener('click', () => requestWithdrawal());
            document.getElementById('close-withdrawal-modal')?.addEventListener('click', closeWithdrawalRequest);
            document.getElementById('withdrawal-request-account-list')?.addEventListener('click', event => {
                const option = event.target.closest('[data-withdrawal-account]');
                if (option && !option.disabled) selectWithdrawalAccount(option.dataset.withdrawalAccount);
            });
            document.getElementById('withdrawal-request-form')?.addEventListener('submit', submitWithdrawalRequest);
            document.getElementById('withdrawal-request-amount')?.addEventListener('input', updateWithdrawalAmountSummary);
            document.getElementById('withdrawal-request-modal')?.addEventListener('click', event => {
                if (event.target === event.currentTarget) closeWithdrawalRequest();
            });
            const disclaimerScrollArea = document.getElementById('disclaimer-scroll-area');
            disclaimerScrollArea?.addEventListener('scroll', updateDisclaimerScrollState);
            document.getElementById('disclaimer-accept-terms')?.addEventListener('change', updateDisclaimerContinueState);
            document.getElementById('disclaimer-simulated-funds')?.addEventListener('change', updateDisclaimerContinueState);
            document.getElementById('disclaimer-continue-button')?.addEventListener('click', acceptDisclaimer);
            document.getElementById('disclaimer-cancel-purchase')?.addEventListener('click', () => resolvePurchaseDisclaimer(false));
            document.getElementById('market-chat-form')?.addEventListener('submit', postMarketChatMessage);
            document.getElementById('market-chat-popout')?.addEventListener('click', openMarketChatInNewTab);
            document.getElementById('withdrawal-certificates-list')?.addEventListener('click', downloadWithdrawalCertificate);
            document.getElementById('refresh-withdrawal-certificates')?.addEventListener('click', loadWithdrawalCertificates);
            document.getElementById('leaderboard-exclude-self')?.addEventListener('change', saveLeaderboardPreference);
            document.getElementById('accounts-performance-tabs')?.addEventListener('click', event => {
                const tab = event.target.closest('[data-performance-account]');
                if (tab) selectAccountsPerformanceTab(tab.dataset.performanceAccount);
            });
            document.getElementById('market-watchlist-list')?.addEventListener('click', event => {
                const row = event.target.closest('[data-market-symbol]');
                if (row) selectWatchlistMarket(row.dataset.marketSymbol);
            });
            document.getElementById('market-watchlist-toggle')?.addEventListener('click', toggleMarketWatchlist);
            document.getElementById('order-inputs-toggle')?.addEventListener('click', toggleOrderInputs);
            ['order-sl', 'order-tp'].forEach(id => {
                document.getElementById(id)?.addEventListener('input', () => renderChartTradeOverlays(displayedOpenTrades));
            });
            document.querySelector('.market-watchlist-filters')?.addEventListener('click', event => {
                const button = event.target.closest('[data-watchlist-filter]');
                if (!button) return;
                marketWatchlistFilter = button.dataset.watchlistFilter;
                renderMarketWatchlist();
            });
            document.querySelector('.console-navigation-menu')?.addEventListener('click', event => {
                if (event.target.closest('button, a')) {
                    document.querySelector('.console-navigation')?.removeAttribute('open');
                }
            });
            document.getElementById('chart-timeframe')?.addEventListener('change', reloadLiveMarketChart);
            document.getElementById('chart-drawing-toolbar')?.addEventListener('click', event => {
                const toolButton = event.target.closest('[data-chart-drawing-tool]');
                if (toolButton) {
                    selectChartDrawingTool(toolButton.dataset.chartDrawingTool);
                    return;
                }
                const actionButton = event.target.closest('[data-chart-drawing-action]');
                if (actionButton?.dataset.chartDrawingAction === 'undo') undoLastChartDrawing();
                if (actionButton?.dataset.chartDrawingAction === 'clear') clearLiveChartDrawings();
                if (actionButton?.dataset.chartDrawingAction === 'live') {
                    selectChartDrawingTool('select');
                    liveMarketChart?.timeScale().scrollToRealTime();
                    chartDrawingStatus('Showing the latest live data.');
                }
                if (actionButton?.dataset.chartDrawingAction === 'fullscreen') {
                    void toggleLiveChartFullscreen();
                }
            });
            document.addEventListener('fullscreenchange', () => {
                syncLiveChartFullscreenButton();
                const width = liveMarketDrawingHost?.clientWidth || 0;
                const height = liveMarketDrawingHost?.clientHeight || 0;
                if (liveMarketChart && width > 0 && height > 0) {
                    liveMarketChart.resize(width, height);
                    renderLiveChartDrawings();
                    renderChartTradeOverlays(displayedOpenTrades);
                }
            });
            document.addEventListener('keydown', event => {
                if (event.key === 'Escape' && activeChartDrawingTool) selectChartDrawingTool('select');
            });
            document.getElementById('chart-indicator-add')?.addEventListener('click', addChartIndicator);
            document.getElementById('chart-indicator-select')?.addEventListener('change', renderActiveChartIndicators);
            document.getElementById('chart-active-indicators')?.addEventListener('click', event => {
                const button = event.target.closest('[data-remove-chart-indicator]');
                if (!button) return;
                activeChartIndicators = activeChartIndicators.filter(indicator => indicator.id !== button.dataset.removeChartIndicator);
                renderActiveChartIndicators();
                refreshChartIndicators();
            });
            document.getElementById('chart-active-indicators')?.addEventListener('change', event => {
                const input = event.target.closest('[data-indicator-param]');
                if (!input) return;
                const indicator = activeChartIndicators.find(item => item.id === input.dataset.indicatorId);
                const definition = CHART_INDICATOR_DEFINITIONS[indicator?.type];
                const parameter = definition?.parameters.find(item => item[0] === input.dataset.indicatorParam);
                const value = Number(input.value);
                if (!indicator || !parameter || !Number.isFinite(value)) return;
                indicator.params[parameter[0]] = Math.min(parameter[4], Math.max(parameter[3], value));
                if (indicator.type === 'MACD' && indicator.params.fast >= indicator.params.slow) {
                    indicator.params.slow = Math.min(200, indicator.params.fast + 1);
                }
                renderActiveChartIndicators();
                refreshChartIndicators();
            });
            window.addEventListener('message', event => {
                if (event.origin !== window.location.origin || event.data?.type !== 'BLASTRR_CHAT_READY') return;
                const child = marketChatWindows.get(event.source);
                if (!child || child.closed) return;
                child.postMessage({
                    type: 'BLASTRR_CHAT_SESSION',
                    wallet: connectedWallet,
                    token: walletSessionToken,
                    expiresAt: walletSessionExpiresAt
                }, window.location.origin);
                marketChatWindows.delete(event.source);
            });
            marketChatRefreshInterval = setInterval(() => {
                if (!document.hidden && marketChatSymbol) loadMarketChat(marketChatSymbol);
            }, 10000);
            document.getElementById('wallet-menu-trigger')?.addEventListener('click', toggleWalletMenu);
            document.addEventListener('click', event => {
                if (!event.target.closest('#wallet-menu')) closeWalletMenu();
            });
            document.addEventListener('keydown', event => {
                if (event.key === 'Escape') closeWalletMenu();
            });

            const provider = getProvider();
            if (provider?.on) {
                provider.on('accountsChanged', (accounts) => {
                    if (connectedWalletType !== 'EVM') return;
                    if (accounts && accounts.length > 0) {
                        availableWallets = [
                            ...availableWallets.filter(item => item.type !== 'EVM'),
                            ...accounts.map(address => ({ address, type: 'EVM' }))
                        ];
                        updateWalletDropdown();
                        onWalletSwitched(accounts[0], 'EVM');
                    } else {
                        disconnectWallet();
                    }
                });
            }
        });

        async function loadMarketConfig() {
            const [cryptoResponse, forexResponse] = await Promise.all([
                fetch('/config/markets.json'),
                fetch('/config/forexMarkets.json')
            ]);
            if (!cryptoResponse.ok) throw new Error(`Crypto market configuration request failed (${cryptoResponse.status}).`);
            if (!forexResponse.ok) throw new Error(`Forex market configuration request failed (${forexResponse.status}).`);
            cryptoMarketsData = await cryptoResponse.json();
            forexMarketsData = await forexResponse.json();
            if (!Array.isArray(cryptoMarketsData) || cryptoMarketsData.length === 0 ||
                !Array.isArray(forexMarketsData) || forexMarketsData.length === 0) {
                throw new Error('Market configuration is empty or invalid.');
            }

            marketsData = cryptoMarketsData;
            initializeMarketPriceTicker();
            renderTradeMarkets('CRYPTO');
        }

        function renderTradeMarkets(mode, preferredSymbol = null) {
            tradingMarketMode = mode === 'FOREX' ? 'FOREX' : 'CRYPTO';
            marketsData = tradingMarketMode === 'FOREX' ? forexMarketsData : cryptoMarketsData;
            const select = document.getElementById('order-symbol');
            if (!select) return;
            select.replaceChildren();
            const groups = new Map();
            for (const market of marketsData) {
                if (market.enabled === false || !market.label || !market.symbol || !market.pair || !market.type) continue;
                const groupName = market.group || 'Markets';
                if (!groups.has(groupName)) {
                    const group = document.createElement('optgroup');
                    group.label = groupName;
                    groups.set(groupName, group);
                    select.append(group);
                }
                const option = document.createElement('option');
                option.value = market.symbol;
                option.textContent = market.label;
                option.dataset.pair = market.pair;
                option.dataset.type = market.type;
                option.dataset.source = market.source;
                option.dataset.assetClass = market.asset_class || 'CRYPTO';
                groups.get(groupName).append(option);
            }

            select.disabled = false;
            const defaultMarket = marketsData.find(market => market.symbol === preferredSymbol) ||
                (tradingMarketMode === 'CRYPTO'
                    ? marketsData.find(market => market.pair === 'NDX100USDT') || marketsData[0]
                    : marketsData[0]);
            select.value = defaultMarket.symbol;
            document.querySelectorAll('[data-trade-market-mode]').forEach(button => {
                const isActive = button.dataset.tradeMarketMode === tradingMarketMode;
                button.classList.toggle('active', isActive);
                button.classList.toggle('is-active', isActive);
            });
            updateForexTicketLabels();
            onSymbolChanged(defaultMarket.symbol);
            renderMarketWatchlist();
        }

        function findConfiguredMarket(symbol) {
            return [...cryptoMarketsData, ...forexMarketsData].find(market => market.symbol === symbol);
        }

        function formatWatchlistPrice(market, quote) {
            const price = Number(quote?.price);
            if (!Number.isFinite(price) || price <= 0) return '—';
            if (market.asset_class === 'FOREX') {
                const pipSize = Number(market.pip_size);
                const precision = Number.isFinite(pipSize) && pipSize > 0
                    ? Math.min(8, Math.ceil(-Math.log10(pipSize)) + 1)
                    : 5;
                return `${price.toLocaleString(undefined, {
                    minimumFractionDigits: precision,
                    maximumFractionDigits: precision
                })} ${market.quote_currency || ''}`.trim();
            }
            return price.toLocaleString(undefined, { maximumSignificantDigits: 8 });
        }

        function formatWatchlistChange(quote) {
            const change = Number(quote?.priceChangePercent ?? (
                Number.isFinite(Number(quote?.change24h)) ? Number(quote.change24h) * 100 : NaN
            ));
            return Number.isFinite(change) ? `${change >= 0 ? '+' : ''}${change.toFixed(2)}%` : '—';
        }

        function renderMarketWatchlist() {
            const list = document.getElementById('market-watchlist-list');
            if (!list) return;
            const selectedSymbol = document.getElementById('order-symbol')?.value;
            const markets = [...cryptoMarketsData, ...forexMarketsData].filter(market =>
                market.enabled !== false && market.symbol && market.pair &&
                (marketWatchlistFilter === 'ALL' || (market.asset_class || 'CRYPTO') === marketWatchlistFilter)
            );
            const groups = new Map();
            markets.forEach(market => {
                const group = market.group || 'Markets';
                if (!groups.has(group)) groups.set(group, []);
                groups.get(group).push(market);
            });

            list.replaceChildren();
            const count = document.getElementById('market-watchlist-count');
            if (count) count.textContent = String(markets.length);
            if (markets.length === 0) {
                const empty = document.createElement('p');
                empty.className = 'market-watchlist-empty';
                empty.textContent = 'No markets in this list.';
                list.append(empty);
                return;
            }

            groups.forEach((groupMarkets, groupName) => {
                const group = document.createElement('details');
                group.className = 'market-watchlist-group';
                group.open = true;
                const summary = document.createElement('summary');
                const title = document.createElement('span');
                title.textContent = groupName;
                const groupCount = document.createElement('small');
                groupCount.textContent = String(groupMarkets.length);
                summary.append(title, groupCount);
                group.append(summary);
                groupMarkets.forEach(market => {
                    const row = document.createElement('button');
                    row.type = 'button';
                    row.className = 'market-watchlist-row';
                    row.dataset.marketSymbol = market.symbol;
                    row.setAttribute('aria-pressed', String(market.symbol === selectedSymbol));
                    row.classList.toggle('is-selected', market.symbol === selectedSymbol);
                    const identity = document.createElement('span');
                    identity.className = 'market-watchlist-identity';
                    const icon = document.createElement('span');
                    icon.className = `market-watchlist-icon${market.asset_class === 'FOREX' ? ' is-forex' : ''}`;
                    icon.textContent = market.asset_class === 'FOREX'
                        ? market.pair.slice(0, 2)
                        : market.pair.slice(0, 1);
                    const name = document.createElement('span');
                    name.className = 'market-watchlist-name';
                    const symbol = document.createElement('strong');
                    symbol.textContent = market.pair;
                    const type = document.createElement('small');
                    type.textContent = market.asset_class === 'FOREX' ? 'FOREX' : market.type || 'CRYPTO';
                    name.append(symbol, type);
                    identity.append(icon, name);

                    const quote = marketQuotesBySymbol.get(market.symbol);
                    const values = document.createElement('span');
                    values.className = 'market-watchlist-values';
                    const price = document.createElement('strong');
                    price.className = 'market-watchlist-price';
                    price.textContent = formatWatchlistPrice(market, quote);
                    const change = document.createElement('small');
                    change.className = 'market-watchlist-change';
                    const changeValue = Number(quote?.priceChangePercent ?? (
                        Number.isFinite(Number(quote?.change24h)) ? Number(quote.change24h) * 100 : NaN
                    ));
                    change.textContent = formatWatchlistChange(quote);
                    change.classList.toggle('is-positive', Number.isFinite(changeValue) && changeValue > 0);
                    change.classList.toggle('is-negative', Number.isFinite(changeValue) && changeValue < 0);
                    values.append(price, change);
                    row.append(identity, values);
                    group.append(row);
                });
                list.append(group);
            });

            document.querySelectorAll('[data-watchlist-filter]').forEach(button => {
                const selected = button.dataset.watchlistFilter === marketWatchlistFilter;
                button.classList.toggle('is-active', selected);
                button.setAttribute('aria-pressed', String(selected));
            });
        }

        function toggleMarketWatchlist() {
            const tradeView = document.getElementById('tradeView');
            const toggle = document.getElementById('market-watchlist-toggle');
            const label = document.getElementById('market-watchlist-toggle-label');
            if (!tradeView || !toggle || !label) return;

            const expanded = tradeView.classList.contains('market-watchlist-collapsed');
            tradeView.classList.toggle('market-watchlist-collapsed', !expanded);
            toggle.setAttribute('aria-expanded', String(expanded));
            const action = expanded ? 'Hide' : 'Show';
            label.textContent = `${action} markets`;
            toggle.setAttribute('aria-label', `${action} markets sidebar`);
            toggle.title = `${action} markets sidebar`;
            resizeTradingChartsAfterLayoutChange();
        }

        function toggleOrderInputs() {
            const tradeView = document.getElementById('tradeView');
            const toggle = document.getElementById('order-inputs-toggle');
            const label = document.getElementById('order-inputs-toggle-label');
            if (!tradeView || !toggle || !label) return;

            const expanded = tradeView.classList.contains('order-inputs-collapsed');
            tradeView.classList.toggle('order-inputs-collapsed', !expanded);
            toggle.setAttribute('aria-expanded', String(expanded));
            const action = expanded ? 'Hide' : 'Show';
            label.textContent = `${action} inputs`;
            toggle.setAttribute('aria-label', `${action} trading inputs`);
            toggle.title = `${action} trading inputs`;
            resizeTradingChartsAfterLayoutChange();
        }

        function resizeTradingChartsAfterLayoutChange() {
            window.requestAnimationFrame(() => {
                liveMarketResizeTargets.forEach((chart, host) => {
                    const width = host.clientWidth;
                    const height = host.clientHeight;
                    if (width > 0 && height > 0) chart.resize(width, height);
                });
                renderLiveChartDrawings();
                renderChartTradeOverlays(displayedOpenTrades);
            });
        }

        function updateMarketWatchlistQuote(market, quote) {
            const row = Array.from(document.querySelectorAll('.market-watchlist-row'))
                .find(item => item.dataset.marketSymbol === market.symbol);
            if (!row) return;
            const price = row.querySelector('.market-watchlist-price');
            const change = row.querySelector('.market-watchlist-change');
            if (price) price.textContent = formatWatchlistPrice(market, quote);
            if (change) {
                const changeValue = Number(quote?.priceChangePercent ?? (
                    Number.isFinite(Number(quote?.change24h)) ? Number(quote.change24h) * 100 : NaN
                ));
                change.textContent = formatWatchlistChange(quote);
                change.classList.toggle('is-positive', Number.isFinite(changeValue) && changeValue > 0);
                change.classList.toggle('is-negative', Number.isFinite(changeValue) && changeValue < 0);
            }
        }

        function updateOrderQuoteDisplay(market, quote) {
            const bid = Number(quote?.bidPr ?? quote?.bidPrice ?? quote?.bid);
            const ask = Number(quote?.askPr ?? quote?.askPrice ?? quote?.ask);
            const last = Number(quote?.price);
            const sell = document.getElementById('order-sell-quote');
            const buy = document.getElementById('order-buy-quote');
            const spread = document.getElementById('order-quote-spread');
            const format = value => formatWatchlistPrice(market, { price: value });
            if (sell) sell.textContent = format(Number.isFinite(bid) && bid > 0 ? bid : last);
            if (buy) buy.textContent = format(Number.isFinite(ask) && ask > 0 ? ask : last);
            if (!spread) return;
            if (Number.isFinite(bid) && bid > 0 && Number.isFinite(ask) && ask > 0) {
                const spreadSize = ask - bid;
                const pipSize = Number(market.pip_size);
                spread.textContent = market.asset_class === 'FOREX' && Number.isFinite(pipSize) && pipSize > 0
                    ? `${(spreadSize / pipSize).toFixed(1)} pips`
                    : spreadSize.toLocaleString(undefined, { maximumSignificantDigits: 5 });
            } else {
                spread.textContent = '—';
            }
        }

        function selectWatchlistMarket(symbol) {
            const market = findConfiguredMarket(symbol);
            const select = document.getElementById('order-symbol');
            if (!market || !select) return;
            const mode = market.asset_class === 'FOREX' ? 'FOREX' : 'CRYPTO';
            if (mode !== tradingMarketMode) {
                switchTradingMarketMode(mode, symbol);
                return;
            }
            if (select.value !== symbol) {
                select.value = symbol;
                onSymbolChanged(symbol);
            }
            renderMarketWatchlist();
        }

        function switchTradingMarketMode(mode, preferredSymbol = null) {
            if (!dashboardAuthenticated || !walletSessionToken ||
                walletSessionOwner !== getConnectedWalletOwnerKey() ||
                walletSessionExpiresAt <= Date.now()) {
                lockDashboard();
                return;
            }
            if (mode === tradingMarketMode) {
                if (preferredSymbol) selectWatchlistMarket(preferredSymbol);
                switchView('tradeView');
                return;
            }
            renderTradeMarkets(mode, preferredSymbol);
            switchView('tradeView');
        }

        function toggleMobileMenu(forceClose = false) {
            const nav = document.getElementById('nav-menu');
            const hamburger = document.getElementById('hamburger-icon');
            if (!nav) return;
            if (forceClose === true) {
                nav.classList.remove('mobile-open');
                if (hamburger) {
                    hamburger.classList.remove('menu-open');
                    hamburger.setAttribute('aria-label', 'Open navigation menu');
                    hamburger.setAttribute('aria-expanded', 'false');
                }
                return;
            }
            nav.classList.toggle('mobile-open');
            if (hamburger) {
                const isOpen = nav.classList.contains('mobile-open');
                hamburger.classList.toggle('menu-open', isOpen);
                hamburger.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
                hamburger.setAttribute('aria-expanded', String(isOpen));
            }
        }

        function disposeLiveMarketChart() {
            liveMarketChartGeneration += 1;
            liveMarketResizeObserver?.disconnect();
            liveMarketResizeObserver = null;
            liveMarketResizeTargets.clear();
            liveMarketPaneCharts.forEach(pane => pane.chart.remove());
            liveMarketPaneCharts = [];
            liveMarketSyncedCharts = new WeakSet();
            liveMarketRangeSyncing = false;
            liveMarketChart?.remove();
            liveMarketChart = null;
            liveMarketCandleSeries = null;
            liveMarketChartPair = null;
            liveMarketChartUsesNewYorkTime = false;
            liveMarketChartStatus = null;
            liveMarketLastCandle = null;
            liveMarketFirstCandleTime = null;
            liveMarketCandles = [];
            liveMarketChartHistoryFailed = false;
            liveMarketIndicatorSeries = {};
            liveMarketTradeLines = [];
            liveMarketTradeMarkers = [];
            liveMarketDrawings = [];
            liveMarketDrawingAnchor = null;
            liveMarketDrawingSvg = null;
            liveMarketDrawingHost = null;
            liveMarketTradeSvg = null;
            liveMarketTradeDrag = null;
            liveMarketDrawingsStorageKey = null;
        }

        function defaultChartIndicatorParams(type) {
            const params = {};
            for (const [key, , value] of CHART_INDICATOR_DEFINITIONS[type]?.parameters || []) {
                params[key] = value;
            }
            return params;
        }

        function addChartIndicator() {
            const select = document.getElementById('chart-indicator-select');
            const type = select?.value;
            if (!type || !CHART_INDICATOR_DEFINITIONS[type]) return;
            activeChartIndicators.push({
                id: `${type}-${nextChartIndicatorId++}`,
                type,
                params: defaultChartIndicatorParams(type)
            });
            renderActiveChartIndicators();
            refreshChartIndicators();
        }

        function renderActiveChartIndicators() {
            const container = document.getElementById('chart-active-indicators');
            const select = document.getElementById('chart-indicator-select');
            const addButton = document.getElementById('chart-indicator-add');
            if (!container || !select || !addButton) return;
            const selectedType = select.value;
            addButton.disabled = !selectedType || !CHART_INDICATOR_DEFINITIONS[selectedType];
            container.replaceChildren();

            for (const indicator of activeChartIndicators) {
                const definition = CHART_INDICATOR_DEFINITIONS[indicator.type];
                if (!definition) continue;
                const item = document.createElement('div');
                item.className = 'chart-indicator-item';
                const name = document.createElement('strong');
                name.textContent = definition.label;
                item.append(name);

                for (const [key, label, defaultValue, min, max, step] of definition.parameters) {
                    const group = document.createElement('label');
                    group.className = 'chart-indicator-param-group';
                    group.textContent = label;
                    const input = document.createElement('input');
                    input.className = 'chart-indicator-param';
                    input.type = 'number';
                    input.min = String(min);
                    input.max = String(max);
                    input.step = String(step);
                    input.value = String(indicator.params[key] ?? defaultValue);
                    input.setAttribute('aria-label', `${definition.label} ${label}`);
                    input.dataset.indicatorId = indicator.id;
                    input.dataset.indicatorParam = key;
                    group.append(input);
                    item.append(group);
                }

                const remove = document.createElement('button');
                remove.className = 'chart-indicator-remove';
                remove.type = 'button';
                remove.textContent = '×';
                remove.title = `Remove ${definition.label}`;
                remove.setAttribute('aria-label', `Remove ${definition.label}`);
                remove.dataset.removeChartIndicator = indicator.id;
                item.append(remove);
                container.append(item);
            }
        }

        function chartDrawingStatus(message) {
            const status = document.getElementById('chart-drawing-status');
            if (status) status.textContent = message;
        }

        function syncLiveChartFullscreenButton() {
            const host = liveMarketDrawingHost;
            if (!host) return;
            let button = host.querySelector('.live-market-chart-fullscreen-toggle');
            if (!button) {
                button = document.createElement('button');
                button.type = 'button';
                button.className = 'live-market-chart-fullscreen-toggle';
                button.addEventListener('click', () => void toggleLiveChartFullscreen());
                host.append(button);
            }
            const isFullscreen = document.fullscreenElement === host;
            button.textContent = isFullscreen ? 'Exit full screen' : 'Full screen';
            button.setAttribute('aria-label', isFullscreen ? 'Exit fullscreen chart' : 'Open chart fullscreen');
            button.setAttribute('aria-pressed', String(isFullscreen));
        }

        async function toggleLiveChartFullscreen() {
            const host = liveMarketDrawingHost;
            if (!host) return;
            try {
                if (document.fullscreenElement === host) {
                    await document.exitFullscreen();
                } else if (typeof host.requestFullscreen === 'function') {
                    await host.requestFullscreen();
                } else {
                    chartDrawingStatus('Fullscreen is not supported by this browser.');
                }
            } catch (error) {
                chartDrawingStatus(error.message || 'Unable to open the fullscreen chart.');
            }
        }

        function selectChartDrawingTool(tool) {
            const supportedTools = ['trendline', 'horizontal', 'vertical', 'rectangle', 'measure', 'fib'];
            activeChartDrawingTool = supportedTools.includes(tool) ? tool : null;
            liveMarketDrawingAnchor = null;
            liveMarketDrawingHost?.classList.toggle('is-drawing', Boolean(activeChartDrawingTool));
            document.querySelectorAll('[data-chart-drawing-tool]').forEach(button => {
                const isActive = activeChartDrawingTool
                    ? button.dataset.chartDrawingTool === activeChartDrawingTool
                    : button.dataset.chartDrawingTool === 'select';
                button.classList.toggle('is-active', isActive);
                button.setAttribute('aria-pressed', String(isActive));
            });
            const instructions = {
                trendline: 'Click two points to draw a trendline.',
                horizontal: 'Click a price level to place a horizontal line.',
                vertical: 'Click a time to place a vertical line.',
                rectangle: 'Click two opposite corners to draw a rectangle.',
                measure: 'Click two points to measure price and percentage change.',
                fib: 'Click a swing high/low and an endpoint to draw Fibonacci retracements.'
            };
            chartDrawingStatus(activeChartDrawingTool
                ? instructions[activeChartDrawingTool]
                : 'Drag chart to pan; drag the price axis to scale. Drawings save in this browser.');
            renderLiveChartDrawings();
        }

        function undoLastChartDrawing() {
            if (liveMarketDrawingAnchor) {
                liveMarketDrawingAnchor = null;
                chartDrawingStatus('Pending drawing cancelled.');
                renderLiveChartDrawings();
                return;
            }
            if (!liveMarketDrawings.length) return;
            liveMarketDrawings.pop();
            saveLiveChartDrawings();
            renderLiveChartDrawings();
            chartDrawingStatus('Last drawing removed.');
        }

        function clearLiveChartDrawings() {
            if (!liveMarketDrawings.length && !liveMarketDrawingAnchor) return;
            if (!window.confirm('Clear drawings for this market and timeframe?')) return;
            liveMarketDrawings = [];
            liveMarketDrawingAnchor = null;
            saveLiveChartDrawings();
            renderLiveChartDrawings();
            chartDrawingStatus('Drawings cleared for this market and timeframe.');
        }

        function chartDrawingTimeToSeconds(time) {
            if (typeof time === 'number' && Number.isFinite(time)) return time;
            if (typeof time === 'string') {
                const parsed = Date.parse(time);
                return Number.isFinite(parsed) ? Math.floor(parsed / 1000) : null;
            }
            if (time && Number.isFinite(time.year) && Number.isFinite(time.month) && Number.isFinite(time.day)) {
                return Date.UTC(time.year, time.month - 1, time.day) / 1000;
            }
            return null;
        }

        function chartDrawingStorageKey(source, pair, timeframe) {
            const wallet = getConnectedWalletOwnerKey() || 'guest';
            return `blastrr.chart-drawings.v1:${wallet}:${source}:${pair}:${timeframe}`;
        }

        function loadLiveChartDrawings() {
            if (!liveMarketDrawingsStorageKey) return;
            try {
                const stored = JSON.parse(window.localStorage.getItem(liveMarketDrawingsStorageKey) || '[]');
                const types = new Set(['trendline', 'horizontal', 'vertical', 'rectangle', 'measure', 'fib']);
                liveMarketDrawings = Array.isArray(stored) ? stored.filter(drawing => {
                    if (!drawing || !types.has(drawing.type) || !Array.isArray(drawing.points)) return false;
                    const expectedPoints = ['horizontal', 'vertical'].includes(drawing.type) ? 1 : 2;
                    return drawing.points.length === expectedPoints &&
                        drawing.points.every(point => Number.isFinite(point?.time) && Number.isFinite(point?.price));
                }).slice(-500) : [];
            } catch (error) {
                liveMarketDrawings = [];
                console.error('Unable to load saved chart drawings:', error.message);
                chartDrawingStatus('Saved drawings could not be loaded in this browser.');
            }
        }

        function saveLiveChartDrawings() {
            if (!liveMarketDrawingsStorageKey) return;
            try {
                window.localStorage.setItem(liveMarketDrawingsStorageKey, JSON.stringify(liveMarketDrawings));
            } catch (error) {
                console.error('Unable to save chart drawings:', error.message);
                chartDrawingStatus('Drawings are visible now but could not be saved in this browser.');
            }
        }

        function chartDrawingPointFromEvent(event) {
            if (!liveMarketChart || !liveMarketCandleSeries || !liveMarketDrawingHost) return null;
            const bounds = liveMarketDrawingHost.getBoundingClientRect();
            const x = event.clientX - bounds.left;
            const y = event.clientY - bounds.top;
            const plotWidth = liveMarketChart.timeScale().width();
            if (x < 0 || x > plotWidth || y < 0 || y > liveMarketDrawingHost.clientHeight - 28) return null;
            const time = chartDrawingTimeToSeconds(liveMarketChart.timeScale().coordinateToTime(x));
            const price = liveMarketCandleSeries.coordinateToPrice(y);
            if (!Number.isFinite(time) || !Number.isFinite(price)) return null;
            return { time, price };
        }

        function createChartDrawingSvgElement(name, attributes = {}) {
            const element = document.createElementNS('http://www.w3.org/2000/svg', name);
            Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, String(value)));
            return element;
        }

        function chartDrawingCoordinates(point) {
            const x = liveMarketChart.timeScale().timeToCoordinate(point.time);
            const y = liveMarketCandleSeries.priceToCoordinate(point.price);
            return {
                x: Number.isFinite(x) ? x : null,
                y: Number.isFinite(y) ? y : null
            };
        }

        function renderLiveChartDrawing(drawing, preview = false) {
            const points = drawing.points.map(chartDrawingCoordinates);
            const svg = liveMarketDrawingSvg;
            const plotWidth = liveMarketChart.timeScale().width();
            const plotHeight = Math.max(0, liveMarketDrawingHost.clientHeight - 28);
            const colors = {
                trendline: '#38bdf8',
                horizontal: '#fbbf24',
                vertical: '#f472b6',
                rectangle: '#a78bfa',
                measure: '#34d399',
                fib: '#fbbf24'
            };
            const color = colors[drawing.type];
            const opacity = preview ? 0.65 : 0.95;
            const lineAttributes = {
                stroke: color,
                'stroke-width': 1.5,
                'stroke-opacity': opacity,
                'vector-effect': 'non-scaling-stroke',
                ...(preview ? { 'stroke-dasharray': '5 4' } : {})
            };
            const addLine = (x1, y1, x2, y2, extra = {}) => {
                svg.append(createChartDrawingSvgElement('line', { ...lineAttributes, x1, y1, x2, y2, ...extra }));
            };

            if (drawing.type === 'horizontal' && Number.isFinite(points[0].y)) {
                addLine(0, points[0].y, plotWidth, points[0].y);
            } else if (drawing.type === 'vertical' && Number.isFinite(points[0].x)) {
                addLine(points[0].x, 0, points[0].x, plotHeight);
            } else if (['trendline', 'measure'].includes(drawing.type) &&
                points.every(point => Number.isFinite(point.x) && Number.isFinite(point.y))) {
                addLine(points[0].x, points[0].y, points[1].x, points[1].y);
                if (drawing.type === 'measure') {
                    const delta = drawing.points[1].price - drawing.points[0].price;
                    const percent = drawing.points[0].price ? delta / drawing.points[0].price * 100 : 0;
                    const label = createChartDrawingSvgElement('text', {
                        x: Math.min(plotWidth - 8, Math.max(8, (points[0].x + points[1].x) / 2 + 8)),
                        y: Math.min(plotHeight - 8, Math.max(14, (points[0].y + points[1].y) / 2 - 8)),
                        class: 'live-market-chart-drawing-measure-label',
                        opacity
                    });
                    label.textContent = `${delta >= 0 ? '+' : ''}${delta.toPrecision(6)} (${percent.toFixed(2)}%)`;
                    svg.append(label);
                }
            } else if (drawing.type === 'rectangle' &&
                points.every(point => Number.isFinite(point.x) && Number.isFinite(point.y))) {
                const x = Math.min(points[0].x, points[1].x);
                const y = Math.min(points[0].y, points[1].y);
                svg.append(createChartDrawingSvgElement('rect', {
                    x,
                    y,
                    width: Math.abs(points[1].x - points[0].x),
                    height: Math.abs(points[1].y - points[0].y),
                    ...lineAttributes,
                    fill: color,
                    'fill-opacity': preview ? 0.08 : 0.12
                }));
            } else if (drawing.type === 'fib' &&
                points.every(point => Number.isFinite(point.x) && Number.isFinite(point.y))) {
                const levels = [
                    [0, '0%'], [0.236, '23.6%'], [0.382, '38.2%'], [0.5, '50%'],
                    [0.618, '61.8%'], [0.786, '78.6%'], [1, '100%']
                ];
                const startX = Math.min(points[0].x, points[1].x);
                levels.forEach(([ratio, label]) => {
                    const price = drawing.points[0].price +
                        (drawing.points[1].price - drawing.points[0].price) * ratio;
                    const y = liveMarketCandleSeries.priceToCoordinate(price);
                    if (!Number.isFinite(y)) return;
                    addLine(startX, y, plotWidth, y, { 'stroke-opacity': ratio === 0 || ratio === 1 ? opacity : opacity * 0.65 });
                    const levelLabel = createChartDrawingSvgElement('text', {
                        x: plotWidth - 5,
                        y: Math.max(10, y - 3),
                        fill: color,
                        opacity,
                        'font-size': 9,
                        'text-anchor': 'end'
                    });
                    levelLabel.textContent = label;
                    svg.append(levelLabel);
                });
            }
        }

        function renderLiveChartDrawings(previewPoint = null) {
            if (!liveMarketDrawingSvg || !liveMarketChart || !liveMarketCandleSeries || !liveMarketDrawingHost) return;
            const width = liveMarketDrawingHost.clientWidth;
            const height = liveMarketDrawingHost.clientHeight;
            liveMarketDrawingSvg.setAttribute('viewBox', `0 0 ${width} ${height}`);
            liveMarketDrawingSvg.replaceChildren();
            liveMarketDrawings.forEach(drawing => renderLiveChartDrawing(drawing));
            if (activeChartDrawingTool && liveMarketDrawingAnchor && previewPoint) {
                renderLiveChartDrawing({
                    type: activeChartDrawingTool,
                    points: [liveMarketDrawingAnchor, previewPoint]
                }, true);
            }
        }

        function setupLiveChartDrawings(host, source, pair, timeframe) {
            liveMarketDrawingHost = host;
            liveMarketDrawingSvg = createChartDrawingSvgElement('svg', {
                class: 'live-market-chart-drawings',
                'aria-hidden': 'true'
            });
            host.append(liveMarketDrawingSvg);
            syncLiveChartFullscreenButton();
            liveMarketDrawingsStorageKey = chartDrawingStorageKey(source, pair, timeframe);
            liveMarketDrawings = [];
            liveMarketDrawingAnchor = null;
            loadLiveChartDrawings();
            host.addEventListener('pointerdown', event => {
                if (!activeChartDrawingTool || event.button !== 0) return;
                const point = chartDrawingPointFromEvent(event);
                if (!point) return;
                event.preventDefault();
                event.stopPropagation();
                if (['horizontal', 'vertical'].includes(activeChartDrawingTool)) {
                    liveMarketDrawings.push({
                        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
                        type: activeChartDrawingTool,
                        points: [point]
                    });
                    saveLiveChartDrawings();
                    renderLiveChartDrawings();
                    chartDrawingStatus(`Click chart to place another ${activeChartDrawingTool === 'horizontal' ? 'horizontal line' : 'vertical line'}.`);
                    return;
                }
                if (!liveMarketDrawingAnchor) {
                    liveMarketDrawingAnchor = point;
                    chartDrawingStatus('Click the second point to complete the drawing. Press Undo to cancel.');
                    renderLiveChartDrawings(point);
                    return;
                }
                liveMarketDrawings.push({
                    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
                    type: activeChartDrawingTool,
                    points: [liveMarketDrawingAnchor, point]
                });
                liveMarketDrawingAnchor = null;
                saveLiveChartDrawings();
                renderLiveChartDrawings();
                chartDrawingStatus('Drawing saved. Click two points to add another.');
            }, true);
            host.addEventListener('pointermove', event => {
                if (!activeChartDrawingTool) {
                    renderLiveChartDrawings();
                    return;
                }
                const point = chartDrawingPointFromEvent(event);
                if (!point) return;
                event.preventDefault();
                event.stopPropagation();
                if (liveMarketDrawingAnchor) renderLiveChartDrawings(point);
            }, true);
            host.addEventListener('pointerup', () => window.requestAnimationFrame(() => renderLiveChartDrawings()), true);
            host.addEventListener('wheel', () => window.requestAnimationFrame(() => renderLiveChartDrawings()), { passive: true });
            liveMarketChart.timeScale().subscribeVisibleLogicalRangeChange(() => renderLiveChartDrawings());
            selectChartDrawingTool(activeChartDrawingTool || 'select');
        }

        function observeLiveMarketChart(chart, host) {
            liveMarketResizeTargets.set(host, chart);
            if (!window.ResizeObserver) return;
            if (!liveMarketResizeObserver) {
                liveMarketResizeObserver = new ResizeObserver(entries => {
                    for (const entry of entries) {
                        const targetChart = liveMarketResizeTargets.get(entry.target);
                        const { width, height } = entry.contentRect;
                        if (targetChart && width > 0 && height > 0) {
                            targetChart.resize(width, height);
                            if (targetChart === liveMarketChart) {
                                renderLiveChartDrawings();
                                renderChartTradeOverlays(displayedOpenTrades);
                            }
                        }
                    }
                });
            }
            liveMarketResizeObserver.observe(host);
        }

        function setupHorizontalTimeScaleDrag(chart, host) {
            const timeScale = chart.timeScale();
            let drag = null;
            const stopDrag = event => {
                if (!drag || drag.pointerId !== event.pointerId) return;
                drag = null;
                host.classList.remove('is-time-scale-dragging');
                if (host.hasPointerCapture?.(event.pointerId)) host.releasePointerCapture(event.pointerId);
            };
            host.addEventListener('pointerdown', event => {
                if (event.button !== 0 || event.target.closest?.('a, button, input, select, textarea')) return;
                const bounds = host.getBoundingClientRect();
                const x = event.clientX - bounds.left;
                const y = event.clientY - bounds.top;
                const axisHeight = timeScale.height();
                if (axisHeight <= 0 || y < host.clientHeight - axisHeight || x < 0 || x > timeScale.width()) return;
                const options = timeScale.options();
                drag = {
                    pointerId: event.pointerId,
                    startX: event.clientX,
                    startSpacing: Number(options.barSpacing) || 6,
                    minSpacing: Math.max(0.5, Number(options.minBarSpacing) || 0.5)
                };
                event.preventDefault();
                event.stopPropagation();
                host.classList.add('is-time-scale-dragging');
                host.setPointerCapture(event.pointerId);
            }, true);
            host.addEventListener('pointermove', event => {
                if (!drag || drag.pointerId !== event.pointerId) return;
                const barSpacing = Math.min(50, Math.max(
                    drag.minSpacing,
                    drag.startSpacing + (event.clientX - drag.startX) * 0.12
                ));
                timeScale.applyOptions({ barSpacing });
                event.preventDefault();
            }, true);
            host.addEventListener('pointerup', stopDrag, true);
            host.addEventListener('pointercancel', stopDrag, true);
            host.addEventListener('lostpointercapture', event => {
                if (drag?.pointerId === event.pointerId) {
                    drag = null;
                    host.classList.remove('is-time-scale-dragging');
                }
            });
        }

        function chartOptionsForHost(host, { showTimeScale = false } = {}) {
            return {
                width: host.clientWidth,
                height: host.clientHeight,
                layout: {
                    background: { color: LIVE_CHART_THEME.background },
                    textColor: LIVE_CHART_THEME.text
                },
                grid: {
                    vertLines: { color: LIVE_CHART_THEME.grid },
                    horzLines: { color: LIVE_CHART_THEME.grid }
                },
                rightPriceScale: { borderColor: LIVE_CHART_THEME.border },
                handleScroll: {
                    mouseWheel: true,
                    pressedMouseMove: true,
                    horzTouchDrag: true,
                    vertTouchDrag: true
                },
                handleScale: {
                    axisPressedMouseMove: { time: true, price: true },
                    mouseWheel: true,
                    pinch: true
                },
                timeScale: {
                    borderColor: LIVE_CHART_THEME.border,
                    shiftVisibleRangeOnNewBar: false,
                    timeVisible: showTimeScale,
                    visible: showTimeScale,
                    tickMarkFormatter: formatChartAxisTime
                },
                localization: {
                    locale: 'en-US',
                    timeFormatter: formatChartTimeInNewYork
                },
                crosshair: { mode: LightweightCharts.CrosshairMode?.Normal ?? 0 }
            };
        }

        function fitLiveMarketChartContent() {
            liveMarketChart.timeScale().fitContent();
            liveMarketChart.priceScale('right').applyOptions({ autoScale: false });
        }

        function formatChartTimeInNewYork(time) {
            return formatChartAxisTime(time);
        }

        function formatChartAxisTime(time, tickMarkType) {
            const date = typeof time === 'number'
                ? new Date(time * 1000)
                : new Date(Date.UTC(time.year, time.month - 1, time.day));
            if (tickMarkType === 0) return CHART_AXIS_TIME_FORMATTERS.year.format(date);
            if (tickMarkType === 1) return CHART_AXIS_TIME_FORMATTERS.month.format(date);
            if (tickMarkType === 2) return CHART_AXIS_TIME_FORMATTERS.day.format(date);
            return CHART_AXIS_TIME_FORMATTERS.time.format(date);
        }

        const newYorkChartTimeFormatter = new Intl.DateTimeFormat('en-US', {
            timeZone: 'America/New_York',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hourCycle: 'h23'
        });

        function floorChartTimeToNewYorkInterval(timestampSeconds, intervalSeconds) {
            if (intervalSeconds <= 60 * 60) {
                return Math.floor(timestampSeconds / intervalSeconds) * intervalSeconds;
            }
            const getWallClockTime = timestamp => {
                const parts = Object.fromEntries(newYorkChartTimeFormatter.formatToParts(new Date(timestamp * 1000))
                    .filter(part => part.type !== 'literal')
                    .map(part => [part.type, Number(part.value)]));
                return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second) / 1000;
            };
            const targetWallClockTime = Math.floor(getWallClockTime(timestampSeconds) / intervalSeconds) * intervalSeconds;
            let flooredTimestamp = targetWallClockTime - (getWallClockTime(timestampSeconds) - timestampSeconds);
            for (let attempt = 0; attempt < 3; attempt += 1) {
                const offsetSeconds = getWallClockTime(flooredTimestamp) - flooredTimestamp;
                const adjustedTimestamp = targetWallClockTime - offsetSeconds;
                if (adjustedTimestamp === flooredTimestamp) break;
                flooredTimestamp = adjustedTimestamp;
            }
            return flooredTimestamp;
        }

        function createChartIndicatorSeries(chart, indicatorSeries) {
            const options = {
                title: indicatorSeries.name,
                priceLineVisible: false,
                lastValueVisible: true
            };
            if (indicatorSeries.color) options.color = indicatorSeries.color;
            const series = indicatorSeries.type === 'histogram'
                ? chart.addHistogramSeries(options)
                : chart.addLineSeries({ ...options, lineWidth: 2 });
            series.setData(indicatorSeries.data);
            return series;
        }

        function syncLiveChartRanges(chart) {
            if (liveMarketSyncedCharts.has(chart)) return;
            liveMarketSyncedCharts.add(chart);
            chart.timeScale().subscribeVisibleLogicalRangeChange(range => {
                if (liveMarketRangeSyncing || !range) return;
                liveMarketRangeSyncing = true;
                try {
                    [liveMarketChart, ...liveMarketPaneCharts.map(pane => pane.chart)]
                        .filter(other => other && other !== chart)
                        .forEach(other => other.timeScale().setVisibleLogicalRange(range));
                } finally {
                    liveMarketRangeSyncing = false;
                }
            });
        }

        function indicatorDataForPane(data) {
            return data.map(item => item.type === 'histogram' ? {
                ...item,
                data: item.data.map(point => point.value === undefined ? point : {
                    time: point.time,
                    value: point.value,
                    color: point.color
                })
            } : item);
        }

        function renderChartIndicatorPane(indicator, calculated, paneIndex, paneCount) {
            const container = document.getElementById('tradingview-widget-container');
            const paneElement = document.createElement('section');
            paneElement.className = 'chart-indicator-pane';
            const title = document.createElement('div');
            title.className = 'chart-indicator-pane-title';
            title.textContent = calculated.series.map(series => series.name).join(' · ');
            const host = document.createElement('div');
            host.className = 'chart-indicator-pane-host';
            paneElement.append(title, host);
            container.append(paneElement);

            const chart = LightweightCharts.createChart(host, chartOptionsForHost(host, {
                showTimeScale: paneIndex === paneCount - 1
            }));
            setupHorizontalTimeScaleDrag(chart, host);
            const series = indicatorDataForPane(calculated.series)
                .map(item => createChartIndicatorSeries(chart, item));
            const pane = { id: indicator.id, chart, series, host };
            liveMarketPaneCharts.push(pane);
            observeLiveMarketChart(chart, host);
            syncLiveChartRanges(chart);
            const range = liveMarketChart.timeScale().getVisibleLogicalRange();
            if (range) chart.timeScale().setVisibleLogicalRange(range);
            return pane;
        }

        function indicatorSeriesData(indicator) {
            if (!window.ChartIndicatorCalculations) return { pane: false, series: [] };
            return window.ChartIndicatorCalculations.compute(indicator.type, liveMarketCandles, indicator.params);
        }

        function refreshChartIndicators() {
            if (!liveMarketChart || liveMarketCandles.length === 0) return;
            Object.values(liveMarketIndicatorSeries).flat().forEach(series => liveMarketChart.removeSeries(series));
            liveMarketIndicatorSeries = {};
            liveMarketPaneCharts.forEach(pane => {
                liveMarketResizeObserver?.unobserve(pane.host);
                liveMarketResizeTargets.delete(pane.host);
                pane.chart.remove();
            });
            liveMarketPaneCharts = [];
            document.querySelectorAll('#tradingview-widget-container .chart-indicator-pane').forEach(pane => pane.remove());

            const calculatedIndicators = activeChartIndicators.map(indicator => ({
                indicator,
                calculated: indicatorSeriesData(indicator)
            }));
            const paneIndicators = calculatedIndicators.filter(item => item.calculated.pane);
            calculatedIndicators.filter(item => !item.calculated.pane).forEach(({ indicator, calculated }) => {
                liveMarketIndicatorSeries[indicator.id] = calculated.series.map(series =>
                    createChartIndicatorSeries(liveMarketChart, series)
                );
            });
            paneIndicators.forEach(({ indicator, calculated }, index) =>
                renderChartIndicatorPane(indicator, calculated, index, paneIndicators.length)
            );
            syncLiveChartRanges(liveMarketChart);
        }

        function updateChartIndicatorData() {
            if (!liveMarketChart || liveMarketCandles.length === 0) return;
            for (const indicator of activeChartIndicators) {
                const calculated = indicatorSeriesData(indicator);
                const existing = calculated.pane
                    ? liveMarketPaneCharts.find(pane => pane.id === indicator.id)?.series
                    : liveMarketIndicatorSeries[indicator.id];
                if (!existing) continue;
                calculated.series.forEach((series, index) => existing[index]?.setData(series.data));
            }
        }

        async function initLiveMarketChart(pair, source) {
            disposeLiveMarketChart();
            const selectedMarketLabel = document.getElementById('order-symbol')?.selectedOptions?.[0]?.textContent?.trim();
            const pairLabel = selectedMarketLabel
                ? selectedMarketLabel.split(/\s+/)[0].replace(/\/USDT$/i, '/USD')
                : String(pair || '').replace(/\.P$/i, '').replace(/USDT$/i, '/USD');
            const chartPairLabel = document.getElementById('chart-pair-label');
            if (chartPairLabel) chartPairLabel.textContent = pairLabel || 'Selected market';
            const forexMarket = source === 'SWISSQUOTE' ? marketsData.find(item => item.pair === pair) : null;
            liveMarketChartUsesNewYorkTime = Boolean(forexMarket);
            forexChartStats = null;
            forexChartStatsSymbol = forexMarket?.symbol || null;
            const forexPipSize = Number(forexMarket?.pip_size);
            const forexPricePrecision = forexMarket && Number.isFinite(forexPipSize) && forexPipSize > 0
                ? Math.min(8, Math.ceil(-Math.log10(forexPipSize)) + 1)
                : null;
            const container = document.getElementById('tradingview-widget-container');
            if (!container) return;
            container.replaceChildren();

            if (!window.LightweightCharts?.createChart) {
                container.textContent = 'Live chart is unavailable. Check the chart library connection.';
                return;
            }

            const generation = liveMarketChartGeneration;
            const timeframe = document.getElementById('chart-timeframe')?.value || '1m';
            const timeframeConfig = {
                '1m': { seconds: 60, binance: '1m', bitget: '1m' },
                '5m': { seconds: 300, binance: '5m', bitget: '5m' },
                '15m': { seconds: 900, binance: '15m', bitget: '15m' },
                '1h': { seconds: 3600, binance: '1h', bitget: '1H' },
                '4h': { seconds: 14400, binance: '4h', bitget: '4H' },
                '1d': { seconds: 86400, binance: '1d', bitget: '1D' }
            }[timeframe] || { seconds: 60, binance: '1m', bitget: '1m' };
            liveMarketTimeframeSeconds = timeframeConfig.seconds;
            liveMarketChartPair = pair;
            const chartHost = document.createElement('div');
            chartHost.className = 'live-market-chart-host';
            liveMarketChartStatus = document.createElement('div');
            liveMarketChartStatus.className = 'live-market-chart-status';
            liveMarketChartStatus.textContent = 'Loading live candles…';
            const attribution = document.createElement('a');
            attribution.className = 'live-market-chart-attribution';
            attribution.href = 'https://www.tradingview.com/lightweight-charts/';
            attribution.target = '_blank';
            attribution.rel = 'noopener noreferrer';
            attribution.textContent = 'Charts by TradingView';
            attribution.title = source === 'SWISSQUOTE'
                ? (forexMarket?.history_symbol
                    ? 'Gold history: Yahoo Finance COMEX futures, rebased to Swissquote XAU/USD spot · Chart times: New York'
                    : 'Forex history: Yahoo Finance · Live quotes: Swissquote · Chart times: New York')
                : 'Charts by TradingView';
            chartHost.append(liveMarketChartStatus, attribution);
            const timezoneLabel = document.createElement('span');
            timezoneLabel.className = 'live-market-chart-timezone';
            timezoneLabel.textContent = 'ET';
            timezoneLabel.title = 'Chart times use Eastern Time (EST/EDT), New York';
            chartHost.append(timezoneLabel);
            container.replaceChildren(chartHost);

            liveMarketChart = LightweightCharts.createChart(chartHost, chartOptionsForHost(chartHost, { showTimeScale: true }));
            setupHorizontalTimeScaleDrag(liveMarketChart, chartHost);
            liveMarketCandleSeries = liveMarketChart.addCandlestickSeries({
                upColor: LIVE_CHART_THEME.up,
                downColor: LIVE_CHART_THEME.down,
                borderVisible: true,
                borderUpColor: LIVE_CHART_THEME.up,
                borderDownColor: LIVE_CHART_THEME.down,
                wickVisible: true,
                wickUpColor: LIVE_CHART_THEME.up,
                wickDownColor: LIVE_CHART_THEME.down,
                ...(forexPricePrecision ? {
                    priceFormat: {
                        type: 'price',
                        precision: forexPricePrecision,
                        minMove: 10 ** -forexPricePrecision
                    }
                } : {})
            });
            observeLiveMarketChart(liveMarketChart, chartHost);
            syncLiveChartRanges(liveMarketChart);
            setupLiveChartDrawings(chartHost, source, pair, timeframe);
            setupLiveChartTradeOverlays(chartHost);

            if (source === 'SWISSQUOTE') {
                liveMarketChartStatus.textContent = 'Loading Forex chart history…';
                liveMarketChartHistoryFailed = true;
                try {
                    if (!forexMarket) throw new Error('The selected Forex market is not configured.');
                    const response = await walletFetch(`/api/forex/candles?symbol=${encodeURIComponent(forexMarket.symbol)}&timeframe=${encodeURIComponent(timeframe)}`);
                    const data = await response.json();
                    if (!response.ok) throw new Error(data?.error || `Forex candle request failed (${response.status}).`);
                    if (generation !== liveMarketChartGeneration || liveMarketChartPair !== pair) return;
                    if (!Array.isArray(data.candles) || data.candles.length === 0) {
                        throw new Error('Forex history provider returned no candles.');
                    }
                    liveMarketCandleSeries.setData(data.candles);
                    liveMarketCandles = data.candles;
                    renderLiveChartDrawings();
                    liveMarketFirstCandleTime = data.candles[0].time;
                    liveMarketLastCandle = { ...data.candles[data.candles.length - 1] };
                    forexChartStats = data.stats;
                    refreshChartIndicators();
                    fitLiveMarketChartContent();
                    renderChartTradeOverlays(displayedOpenTrades);
                    liveMarketChartHistoryFailed = false;
                    liveMarketChartStatus.remove();
                    liveMarketChartStatus = null;
                    const lastTick = marketQuotesBySymbol.get(forexMarket.symbol);
                    if (lastTick) {
                        updateLiveMarketChart(pair, lastTick.price, lastTick.publishTime);
                        renderForexChartStats(forexMarket, lastTick);
                    }
                } catch (error) {
                    if (generation !== liveMarketChartGeneration) return;
                    liveMarketChartHistoryFailed = true;
                    console.error(`Unable to load Forex chart history for ${pair}:`, error.message);
                    liveMarketChartStatus.textContent = 'Forex history is unavailable; showing live candles only.';
                }
                return;
            }

            try {
                const endpoint = source === 'BITGET_PERP'
                    ? `https://api.bitget.com/api/v2/mix/market/candles?productType=USDT-FUTURES&symbol=${encodeURIComponent(pair)}&granularity=${timeframeConfig.bitget}&limit=1000`
                    : source === 'BINANCE_SPOT'
                        ? `https://api.binance.com/api/v3/klines?symbol=${encodeURIComponent(pair)}&interval=${timeframeConfig.binance}&limit=1000`
                        : source === 'BINANCE_PERP'
                            ? `https://fapi.binance.com/fapi/v1/klines?symbol=${encodeURIComponent(pair)}&interval=${timeframeConfig.binance}&limit=1000`
                            : null;
                if (!endpoint) throw new Error(`Candlestick charts are not configured for ${source}.`);
                const response = await fetch(endpoint);
                if (!response.ok) throw new Error(`Market candle request failed (${response.status}).`);
                const data = await response.json();
                if (source === 'BITGET_PERP' && data?.code !== '00000') {
                    throw new Error(`Bitget candle request failed (${data?.msg || data?.code}).`);
                }
                if (generation !== liveMarketChartGeneration || liveMarketChartPair !== pair) return;

                const candleRows = source === 'BITGET_PERP' ? data.data || [] : Array.isArray(data) ? data : [];
                const candles = candleRows.map(candle => ({
                    time: Math.floor(Number(candle[0]) / 1000),
                    open: Number(candle[1]),
                    high: Number(candle[2]),
                    low: Number(candle[3]),
                    close: Number(candle[4]),
                    volume: Number(candle[5]) || 0
                })).filter(candle => Number.isFinite(candle.time) &&
                    [candle.open, candle.high, candle.low, candle.close].every(value => Number.isFinite(value) && value > 0))
                    .sort((a, b) => a.time - b.time);
                if (candles.length === 0) throw new Error('Market provider returned no valid candles.');
                liveMarketCandleSeries.setData(candles);
                liveMarketCandles = candles;
                renderLiveChartDrawings();
                liveMarketFirstCandleTime = candles[0].time;
                liveMarketLastCandle = { ...candles[candles.length - 1] };
                refreshChartIndicators();
                fitLiveMarketChartContent();
                renderChartTradeOverlays(displayedOpenTrades);
                liveMarketChartStatus.remove();
                liveMarketChartStatus = null;
            } catch (error) {
                if (generation !== liveMarketChartGeneration) return;
                console.error(`Unable to load market candles for ${pair}:`, error.message);
                liveMarketChartStatus.textContent = 'Unable to load live candles. Change market or refresh to retry.';
            }
        }

        function updateLiveMarketChart(pair, priceValue, timestampValue) {
            if (!liveMarketCandleSeries || pair !== liveMarketChartPair) return;
            const price = Number(priceValue);
            const timestamp = Number(timestampValue);
            if (!Number.isFinite(price) || price <= 0) return;
            const timestampSeconds = (Number.isFinite(timestamp) ? timestamp : Date.now()) / 1000;
            const time = liveMarketChartUsesNewYorkTime
                ? floorChartTimeToNewYorkInterval(timestampSeconds, liveMarketTimeframeSeconds)
                : Math.floor(timestampSeconds / liveMarketTimeframeSeconds) * liveMarketTimeframeSeconds;
            const latest = liveMarketLastCandle;
            if (!latest) {
                liveMarketLastCandle = { time, open: price, high: price, low: price, close: price, volume: 0 };
                liveMarketCandles = [{ ...liveMarketLastCandle }];
                liveMarketFirstCandleTime = time;
                liveMarketCandleSeries.update({ ...liveMarketLastCandle });
                renderLiveChartDrawings();
                if (!liveMarketChartHistoryFailed) {
                    liveMarketChartStatus?.remove();
                    liveMarketChartStatus = null;
                }
                refreshChartIndicators();
                return;
            }
            if (time < latest.time) return;
            if (time === latest.time) {
                latest.high = Math.max(latest.high, price);
                latest.low = Math.min(latest.low, price);
                latest.close = price;
                liveMarketCandleSeries.update({ ...latest });
                liveMarketCandles[liveMarketCandles.length - 1] = { ...latest };
                renderLiveChartDrawings();
                updateChartIndicatorData();
                return;
            }
            liveMarketLastCandle = {
                time,
                open: latest.close,
                high: Math.max(latest.close, price),
                low: Math.min(latest.close, price),
                close: price,
                volume: 0
            };
            liveMarketCandleSeries.update({ ...liveMarketLastCandle });
            liveMarketCandles.push({ ...liveMarketLastCandle });
            if (liveMarketCandles.length > 500) liveMarketCandles.shift();
            renderLiveChartDrawings();
            updateChartIndicatorData();
        }

        function reloadLiveMarketChart() {
            const select = document.getElementById('order-symbol');
            const option = select?.selectedOptions?.[0];
            if (option) initLiveMarketChart(option.dataset.pair, option.dataset.source);
        }

        function tradeOverlayPnlAtPrice(trade, price) {
            const entry = Number(trade.status === 'PENDING'
                ? (trade.trigger_price ?? trade.entry_price)
                : trade.entry_price);
            const exit = Number(price);
            const units = Number(trade.remaining_units ?? trade.units);
            const market = findConfiguredMarket(trade.symbol);
            const quoteRate = market?.asset_class === 'FOREX'
                ? getClientForexQuoteToUsdRate(market.quote_currency)
                : 1;
            if (![entry, exit, units, quoteRate].every(Number.isFinite) ||
                entry <= 0 || exit <= 0 || units <= 0 || quoteRate <= 0) return null;
            const pnl = (trade.side === 'BUY' ? exit - entry : entry - exit) * units * quoteRate;
            return Number(trade.pnl || 0) + pnl;
        }

        function formatTradeOverlayPnl(value) {
            if (!Number.isFinite(value)) return 'P&L —';
            const amount = new Intl.NumberFormat(undefined, {
                style: 'currency',
                currency: 'USD',
                signDisplay: 'always',
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }).format(value);
            return amount;
        }

        function getDraftLimitPreview({ entryPriceOverride, field, price } = {}) {
            if (!pendingLimitDraftSide || document.getElementById('order-type')?.value !== 'LIMIT') return null;
            const symbol = document.getElementById('order-symbol')?.value;
            const market = findConfiguredMarket(symbol);
            const isForex = market?.asset_class === 'FOREX';
            const enteredSize = Number(document.getElementById('order-size-usd')?.value);
            const leverage = Number(document.getElementById('order-leverage')?.value) || 1;
            const entry = Number(entryPriceOverride ?? document.getElementById('order-price')?.value);
            if (!market || !Number.isFinite(entry) || entry <= 0 ||
                !Number.isFinite(enteredSize) || enteredSize <= 0 || leverage <= 0) return null;
            const quoteRate = isForex ? getClientForexQuoteToUsdRate(market.quote_currency) : 1;
            if (!Number.isFinite(quoteRate) || quoteRate <= 0) return null;
            const units = isForex
                ? enteredSize * leverage * Number(market.lot_units)
                : enteredSize * leverage / entry;
            if (!Number.isFinite(units) || units <= 0) return null;

            const amountMode = document.getElementById('order-sl-tp-amount-mode')?.checked === true;
            const mode = amountMode ? 'amount' : draftUsesPriceStops ? 'price' : isForex ? 'pips' : 'price';
            const slInput = document.getElementById('order-sl')?.value;
            const tpInput = document.getElementById('order-tp')?.value;
            const slValue = slInput === '' ? null : Number(slInput);
            const tpValue = tpInput === '' ? null : Number(tpInput);
            if ([slValue, tpValue].some(value => value != null && (!Number.isFinite(value) || value <= 0))) return null;
            const direction = pendingLimitDraftSide === 'BUY' ? 1 : -1;
            let sl = null;
            let tp = null;
            if (mode === 'amount') {
                sl = slValue == null ? null : entry - direction * slValue / (units * quoteRate);
                tp = tpValue == null ? null : entry + direction * tpValue / (units * quoteRate);
            } else if (mode === 'pips') {
                sl = slValue == null ? null : entry - direction * slValue * Number(market.pip_size);
                tp = tpValue == null ? null : entry + direction * tpValue * Number(market.pip_size);
            } else {
                sl = slValue;
                tp = tpValue;
            }
            if (field === 'sl') sl = price;
            if (field === 'tp') tp = price;
            if ([sl, tp].some(value => value != null && (!Number.isFinite(value) || value <= 0))) return null;
            const trade = {
                id: '__limit-preview__',
                symbol,
                side: pendingLimitDraftSide,
                status: 'PENDING',
                order_type: 'LIMIT',
                trigger_price: entry,
                entry_price: entry,
                units,
                remaining_units: units,
                sl: Number.isFinite(sl) && sl > 0 ? sl : null,
                tp: Number.isFinite(tp) && tp > 0 ? tp : null,
                sl_tp_mode: mode,
                isDraft: true
            };
            if (field === 'trigger_price') {
                trade.trigger_price = price;
                trade.entry_price = price;
                return getDraftLimitPreview({ entryPriceOverride: price });
            }
            return trade;
        }

        function chartTradeOverlayPriceLabel(price) {
            const market = findConfiguredMarket(document.getElementById('order-symbol')?.value);
            return TradeOverlayRules.formatTradeOverlayPriceLabel(price, market);
        }

        function getTradeOverlayCloseFocusTarget(element) {
            const overlayControl = element?.closest?.('[data-trade-overlay-focus]');
            if (overlayControl) {
                return {
                    tradeId: overlayControl.dataset.tradeId,
                    target: overlayControl.dataset.tradeOverlayFocus
                };
            }
            const closeTarget = element?.closest?.('[data-close-trade-id]');
            if (closeTarget) return { tradeId: closeTarget.dataset.closeTradeId, target: 'close' };
            const entryTarget = element?.closest?.('[data-close-trade-entry-id]');
            if (entryTarget) return { tradeId: entryTarget.dataset.closeTradeEntryId, target: 'entry' };
            const levelTarget = element?.closest?.('[data-trade-id][data-trade-field]');
            if (levelTarget && ['sl', 'tp'].includes(levelTarget.dataset.tradeField)) {
                return { tradeId: levelTarget.dataset.tradeId, target: `level-${levelTarget.dataset.tradeField}` };
            }
            return null;
        }

        function createTradeOverlayLine(trade, field, price, caption, color, plotWidth, plotHeight, occupiedLabels, draggable = false, labelYOverride = null, labelPnl = null) {
            const value = Number(price);
            if (!Number.isFinite(value) || value <= 0) return;
            let y = liveMarketCandleSeries.priceToCoordinate(value);
            if (!Number.isFinite(y) || y < 0 || y > plotHeight) return;
            const showTradeControl = trade.status === 'OPEN' && trade.id != null && !trade.isDraft &&
                ['entry', 'sl', 'tp'].includes(field);
            const showCloseControl = showTradeControl && field === 'entry';
            const showLevelRemovalControl = showTradeControl && ['sl', 'tp'].includes(field);
            const tradeId = showTradeControl ? String(trade.id) : null;
            const line = createChartDrawingSvgElement('line', {
                x1: 0,
                x2: plotWidth,
                y1: y,
                y2: y,
                class: `live-market-trade-line${showCloseControl ? ' is-closeable-entry' : ''}${showLevelRemovalControl ? ' is-actionable-level' : ''}`,
                stroke: color,
                'stroke-dasharray': trade.isDraft || trade.status === 'PENDING' ? '6 4' : '3 3'
            });
            if (showTradeControl) line.dataset.closeTradeHoverId = tradeId;
            liveMarketTradeSvg.append(line);
            let labelY = Number.isFinite(labelYOverride)
                ? labelYOverride
                : Math.max(12, Math.min(plotHeight - 12, y));
            if (!Number.isFinite(labelYOverride)) {
                for (let attempt = 0; attempt < 8 && occupiedLabels.some(previous => Math.abs(previous - labelY) < 21); attempt += 1) {
                    labelY = labelY > plotHeight / 2 ? labelY - 21 : labelY + 21;
                    labelY = Math.max(12, Math.min(plotHeight - 12, labelY));
                }
            }
            occupiedLabels.push(labelY);
            const labelX = Math.max(6, plotWidth - 184);
            const closeControlActive = showTradeControl && tradeOverlayCloseState.shouldShow(tradeId);
            const group = createChartDrawingSvgElement('g', {
                class: `live-market-trade-label${field === 'entry' ? ' is-entry' : ''}${showLevelRemovalControl ? ' is-actionable-level' : ''}${trade.isDraft ? ' is-draft' : ''}${closeControlActive ? ' is-close-control-active' : ''}`,
                transform: `translate(${labelX}, ${labelY - 10})`
            });
            if (draggable) {
                group.dataset.tradeId = String(trade.id);
                group.dataset.tradeField = field;
                group.setAttribute('role', showLevelRemovalControl ? 'group' : 'button');
                group.setAttribute('tabindex', '0');
                group.setAttribute('aria-label', `Drag to edit ${caption} price ${chartTradeOverlayPriceLabel(value)}`);
            } else if (showCloseControl) {
                group.setAttribute('role', 'group');
                group.setAttribute('tabindex', '0');
                group.setAttribute('aria-label', `${trade.side === 'BUY' ? 'Long' : 'Short'} trade entry; focus to reveal Close trade.`);
                group.dataset.closeTradeEntryId = tradeId;
                group.dataset.closeTradeHoverId = tradeId;
            }
            if (showTradeControl) {
                group.dataset.tradeId = tradeId;
                group.dataset.closeTradeHoverId = tradeId;
                if (field === 'entry') group.dataset.tradeOverlayFocus = 'entry';
                else group.dataset.tradeOverlayFocus = `level-${field}`;
            }
            const rect = createChartDrawingSvgElement('rect', {
                x: 0,
                y: 0,
                width: 178,
                height: 20,
                rx: 5,
                stroke: color
            });
            const handle = createChartDrawingSvgElement('circle', {
                cx: 8,
                cy: 10,
                r: 4,
                fill: color
            });
            const text = createChartDrawingSvgElement('text', { x: 17, y: 13.5 });
            const showPnlOnly = field === 'entry' && showCloseControl;
            if (showPnlOnly) {
                text.classList.add('live-market-trade-pnl');
                if (Number.isFinite(labelPnl) && labelPnl > 0) text.classList.add('is-positive');
                else if (Number.isFinite(labelPnl) && labelPnl < 0) text.classList.add('is-negative');
                text.textContent = caption;
            } else {
                text.textContent = `${caption} · ${chartTradeOverlayPriceLabel(value)}`;
            }
            group.append(rect, handle, text);
            const title = createChartDrawingSvgElement('title');
            title.textContent = draggable ? 'Drag to change this trade level' : caption;
            group.append(title);
            if (showTradeControl) {
                const controlLabel = showCloseControl ? 'Close trade' : `Remove ${field.toUpperCase()}`;
                const closeControl = createChartDrawingSvgElement('g', {
                    class: 'live-market-trade-close-control',
                    transform: labelX >= 94 ? 'translate(-88, 0)' : `translate(0, ${labelY > plotHeight - 42 ? -22 : 22})`,
                    role: 'button',
                    tabindex: '0',
                    'aria-label': showCloseControl
                        ? `Close ${trade.side === 'BUY' ? 'long' : 'short'} trade`
                        : `Remove ${field === 'sl' ? 'stop loss' : 'take profit'} from trade`,
                    'data-close-trade-hover-id': tradeId
                });
                if (showCloseControl) closeControl.dataset.closeTradeId = tradeId;
                else {
                    closeControl.dataset.removeTradeLevel = field;
                    closeControl.dataset.tradeId = tradeId;
                    closeControl.dataset.tradeOverlayFocus = `remove-${field}`;
                }
                closeControl.append(
                    createChartDrawingSvgElement('rect', {
                        x: 0,
                        y: 0,
                        width: 82,
                        height: 20,
                        rx: 5
                    }),
                    createChartDrawingSvgElement('text', {
                        x: 41,
                        y: 13.5,
                        'text-anchor': 'middle'
                    })
                );
                closeControl.lastChild.textContent = controlLabel;
                group.append(closeControl);
            }
            liveMarketTradeSvg.append(group);
        }

        function closeTradeFromOverlay(tradeId) {
            const trade = TradeOverlayRules.findOpenTradeForOverlay(displayedOpenTrades, tradeId);
            if (!trade) return;
            const currentPrice = marketQuotesBySymbol.get(trade.symbol)?.price ?? trade.current_price ?? trade.entry_price;
            void closeTrade(String(trade.id), currentPrice);
        }

        async function removeTradeProtectionFromOverlay(tradeId, field) {
            const trade = TradeOverlayRules.findOpenTradeForOverlay(displayedOpenTrades, tradeId);
            if (!trade || !['sl', 'tp'].includes(field) || trade[field] == null || tradeUpdateInProgress) return;
            const updates = TradeOverlayRules.buildTradeLevelRemovalPayload(String(trade.id), field);
            tradeUpdateInProgress = true;
            setTradeFeedback(`Removing ${field.toUpperCase()}…`);
            try {
                const response = await walletFetch('/api/trades/update', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(updates)
                });
                const data = await response.json();
                if (!response.ok) throw new Error(data?.error || `Unable to remove ${field.toUpperCase()} (HTTP ${response.status}).`);
                await loadOpenTrades(selectedAccountId);
                const failedCopies = (data.copy_results || []).filter(result => !result.success);
                if (failedCopies.length) {
                    failedCopies.forEach(result => {
                        if (result.action_id) notifiedCopyActionFailures.add(`${result.account_id}:${result.action_id}`);
                    });
                    setCopyActionFeedback(
                        `${field.toUpperCase()} removed; ${failedCopies.length} follower update(s) failed: ${failedCopies.map(result => `${result.account_id}: ${result.error}`).join(' ')}`,
                        failedCopies
                    );
                } else if (data.copy_error) {
                    setTradeFeedback(`${field.toUpperCase()} removed. ${data.copy_error}`);
                } else {
                    setTradeFeedback(`${field.toUpperCase()} removed.`);
                }
            } catch (error) {
                setTradeFeedback(error.message || `Unable to remove ${field.toUpperCase()}.`);
                await loadOpenTrades(selectedAccountId).catch(refreshError => {
                    console.warn('Unable to refresh trades after a failed protection update:', refreshError);
                });
            } finally {
                tradeUpdateInProgress = false;
            }
        }

        async function commitChartTradeDrag() {
            const drag = liveMarketTradeDrag;
            if (!drag) return;
            liveMarketTradeDrag = null;
            liveMarketTradeSvg?.classList.remove('is-dragging');
            if (!Number.isFinite(drag.previewPrice) || drag.previewPrice <= 0) {
                renderChartTradeOverlays(displayedOpenTrades);
                return;
            }
            if (drag.isDraft) {
                const input = document.getElementById(drag.field === 'trigger_price' ? 'order-price' : `order-${drag.field}`);
                if (!input) return;
                if (drag.field === 'trigger_price') {
                    input.value = String(drag.previewPrice);
                    userHasEditedPrice = true;
                    calculateMetrics();
                } else {
                    const preview = getDraftLimitPreview();
                    if (!preview) return;
                    const amountToggle = document.getElementById('order-sl-tp-amount-mode');
                    if (amountToggle?.checked || (!draftUsesPriceStops && findConfiguredMarket(preview.symbol)?.asset_class === 'FOREX')) {
                        amountToggle.checked = false;
                        draftUsesPriceStops = true;
                        document.getElementById('order-sl').value = preview.sl == null ? '' : String(preview.sl);
                        document.getElementById('order-tp').value = preview.tp == null ? '' : String(preview.tp);
                        toggleStopAmountMode(false);
                    }
                    input.value = String(drag.previewPrice);
                }
                renderChartTradeOverlays(displayedOpenTrades);
                return;
            }
            if (tradeUpdateInProgress) return;
            const trade = displayedOpenTrades.find(item => String(item.id) === drag.tradeId);
            if (!trade) return;
            const updates = TradeOverlayRules.buildTradeUpdatePayload(
                String(trade.id),
                drag.field,
                drag.previewPrice
            );
            tradeUpdateInProgress = true;
            setTradeFeedback(`Updating ${drag.field === 'trigger_price' ? 'limit entry' : drag.field.toUpperCase()}…`);
            try {
                const response = await walletFetch('/api/trades/update', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(updates)
                });
                const data = await response.json();
                if (!response.ok) throw new Error(data?.error || `Trade update failed (HTTP ${response.status}).`);
                await loadOpenTrades(selectedAccountId);
                const failedCopies = (data.copy_results || []).filter(result => !result.success);
                if (failedCopies.length) {
                    failedCopies.forEach(result => {
                        if (result.action_id) notifiedCopyActionFailures.add(`${result.account_id}:${result.action_id}`);
                    });
                    setCopyActionFeedback(
                        `Trade updated; ${failedCopies.length} follower update(s) failed: ${failedCopies.map(result => `${result.account_id}: ${result.error}`).join(' ')}`,
                        failedCopies
                    );
                } else if (data.copy_error) {
                    setTradeFeedback(data.copy_error);
                } else {
                    setTradeFeedback('Trade updated.');
                }
            } catch (error) {
                setTradeFeedback(error.message || 'Unable to update trade.');
                await loadOpenTrades(selectedAccountId).catch(refreshError => {
                    console.warn('Unable to refresh trades after a failed edit:', refreshError);
                });
            } finally {
                tradeUpdateInProgress = false;
            }
        }

        function setupLiveChartTradeOverlays(host) {
            liveMarketTradeSvg = createChartDrawingSvgElement('svg', {
                class: 'live-market-chart-trade-overlays',
                'aria-label': 'Trade levels. Hover or focus an open trade level to reveal trade actions. Drag stop loss, take profit, or pending limit entry to edit.'
            });
            host.append(liveMarketTradeSvg);
            liveMarketTradeSvg.addEventListener('pointerover', event => {
                if (renderingTradeOverlays) return;
                const target = event.target.closest?.('[data-close-trade-hover-id]');
                if (target && tradeOverlayCloseState.pointerEnter(target.dataset.closeTradeHoverId)) {
                    renderChartTradeOverlays(displayedOpenTrades);
                }
            });
            if (tradeOverlayPointerLeaveHost !== host) {
                tradeOverlayPointerLeaveHost = host;
                host.addEventListener('pointerleave', () => {
                    if (tradeOverlayCloseState.pointerLeave()) renderChartTradeOverlays(displayedOpenTrades);
                });
            }
            liveMarketTradeSvg.addEventListener('focusin', event => {
                const target = getTradeOverlayCloseFocusTarget(event.target);
                if (target && tradeOverlayCloseState.focus(target.tradeId, target.target)) {
                    renderChartTradeOverlays(displayedOpenTrades);
                }
            });
            liveMarketTradeSvg.addEventListener('focusout', event => {
                if (renderingTradeOverlays || !liveMarketTradeSvg.contains(event.target)) return;
                const target = getTradeOverlayCloseFocusTarget(event.relatedTarget);
                if (target) tradeOverlayCloseState.focus(target.tradeId, target.target);
                else tradeOverlayCloseState.clearFocus();
            });
            liveMarketTradeSvg.addEventListener('pointerdown', event => {
                const closeTarget = event.target.closest?.('[data-close-trade-id]');
                const removeLevelTarget = event.target.closest?.('[data-remove-trade-level]');
                if (closeTarget || removeLevelTarget) {
                    event.preventDefault();
                    event.stopPropagation();
                    return;
                }
                const target = event.target.closest?.('[data-trade-id][data-trade-field]');
                if (!target || event.button !== 0 || tradeUpdateInProgress) return;
                const tradeId = target.dataset.tradeId;
                const isDraft = tradeId === '__limit-preview__';
                const trade = isDraft
                    ? getDraftLimitPreview()
                    : displayedOpenTrades.find(item => String(item.id) === tradeId);
                if (!trade || (isDraft && !pendingLimitDraftSide)) return;
                event.preventDefault();
                event.stopPropagation();
                const field = target.dataset.tradeField;
                const inputPoint = event.clientY - host.getBoundingClientRect().top;
                const previewPrice = liveMarketCandleSeries.coordinateToPrice(inputPoint);
                liveMarketTradeDrag = {
                    tradeId,
                    field,
                    isDraft,
                    pointerId: event.pointerId,
                    previewPrice: Number.isFinite(previewPrice) ? previewPrice : Number(
                        field === 'trigger_price' ? trade.trigger_price : trade[field]
                    )
                };
                liveMarketTradeSvg.classList.add('is-dragging');
                liveMarketTradeSvg.setPointerCapture?.(event.pointerId);
            });
            liveMarketTradeSvg.addEventListener('click', event => {
                const closeTarget = event.target.closest?.('[data-close-trade-id]');
                const removeLevelTarget = event.target.closest?.('[data-remove-trade-level]');
                if (!closeTarget && !removeLevelTarget) return;
                event.preventDefault();
                event.stopPropagation();
                if (closeTarget) closeTradeFromOverlay(closeTarget.dataset.closeTradeId);
                else void removeTradeProtectionFromOverlay(
                    removeLevelTarget.dataset.tradeId,
                    removeLevelTarget.dataset.removeTradeLevel
                );
            });
            liveMarketTradeSvg.addEventListener('pointermove', event => {
                if (!liveMarketTradeDrag || liveMarketTradeDrag.pointerId !== event.pointerId) return;
                const y = event.clientY - host.getBoundingClientRect().top;
                const price = liveMarketCandleSeries.coordinateToPrice(y);
                if (!Number.isFinite(price) || price <= 0) return;
                liveMarketTradeDrag.previewPrice = price;
                renderChartTradeOverlays(displayedOpenTrades);
                event.preventDefault();
            });
            liveMarketTradeSvg.addEventListener('pointerup', event => {
                if (!liveMarketTradeDrag || liveMarketTradeDrag.pointerId !== event.pointerId) return;
                event.preventDefault();
                void commitChartTradeDrag();
            });
            liveMarketTradeSvg.addEventListener('pointercancel', () => {
                liveMarketTradeDrag = null;
                liveMarketTradeSvg?.classList.remove('is-dragging');
                renderChartTradeOverlays(displayedOpenTrades);
            });
            liveMarketTradeSvg.addEventListener('keydown', event => {
                const closeTarget = event.target.closest?.('[data-close-trade-id]');
                const removeLevelTarget = event.target.closest?.('[data-remove-trade-level]');
                if ((closeTarget || removeLevelTarget) && ['Enter', ' '].includes(event.key)) {
                    event.preventDefault();
                    event.stopPropagation();
                    if (closeTarget) closeTradeFromOverlay(closeTarget.dataset.closeTradeId);
                    else void removeTradeProtectionFromOverlay(
                        removeLevelTarget.dataset.tradeId,
                        removeLevelTarget.dataset.removeTradeLevel
                    );
                    return;
                }
                if (removeLevelTarget) return;
                const target = event.target.closest?.('[data-trade-id][data-trade-field]');
                if (!target || !['ArrowUp', 'ArrowDown'].includes(event.key) || tradeUpdateInProgress) return;
                const tradeId = target.dataset.tradeId;
                const isDraft = tradeId === '__limit-preview__';
                const trade = isDraft
                    ? getDraftLimitPreview()
                    : displayedOpenTrades.find(item => String(item.id) === tradeId);
                if (!trade) return;
                const field = target.dataset.tradeField;
                const currentPrice = Number(field === 'trigger_price'
                    ? (trade.trigger_price ?? trade.entry_price)
                    : trade[field]);
                const currentY = liveMarketCandleSeries.priceToCoordinate(currentPrice);
                if (!Number.isFinite(currentY)) return;
                const price = liveMarketCandleSeries.coordinateToPrice(currentY + (event.key === 'ArrowUp' ? -1 : 1));
                if (!Number.isFinite(price) || price <= 0) return;
                event.preventDefault();
                liveMarketTradeDrag = { tradeId, field, isDraft, previewPrice: price };
                void commitChartTradeDrag();
            });
            host.addEventListener('wheel', () => window.requestAnimationFrame(() => renderChartTradeOverlays(displayedOpenTrades)), { passive: true });
            host.addEventListener('pointerup', () => window.requestAnimationFrame(() => renderChartTradeOverlays(displayedOpenTrades)));
            liveMarketChart.timeScale().subscribeVisibleLogicalRangeChange(() => renderChartTradeOverlays(displayedOpenTrades));
        }

        function tradeOverlayWhileDragging(trade) {
            const drag = liveMarketTradeDrag;
            if (!drag || drag.isDraft || String(trade.id) !== drag.tradeId) return trade;
            const preview = { ...trade };
            const price = drag.previewPrice;
            if (drag.field === 'trigger_price' && trade.status === 'PENDING') {
                const oldEntry = Number(trade.trigger_price ?? trade.entry_price);
                const units = Number(trade.remaining_units ?? trade.units);
                const direction = trade.side === 'BUY' ? 1 : -1;
                const market = findConfiguredMarket(trade.symbol);
                const quoteRate = market?.asset_class === 'FOREX'
                    ? getClientForexQuoteToUsdRate(market.quote_currency)
                    : 1;
                preview.trigger_price = price;
                preview.entry_price = price;
                if (trade.sl_tp_mode === 'amount' && Number.isFinite(units * quoteRate) && units * quoteRate > 0) {
                    preview.sl = trade.sl_amount == null ? null : price - direction * Number(trade.sl_amount) / (units * quoteRate);
                    preview.tp = trade.tp_amount == null ? null : price + direction * Number(trade.tp_amount) / (units * quoteRate);
                } else if (trade.sl_tp_mode === 'pips' && Number(market?.pip_size) > 0) {
                    preview.sl = trade.sl == null ? null : price - direction * Math.abs(oldEntry - Number(trade.sl)) / Number(market.pip_size) * Number(market.pip_size);
                    preview.tp = trade.tp == null ? null : price + direction * Math.abs(Number(trade.tp) - oldEntry) / Number(market.pip_size) * Number(market.pip_size);
                }
            } else if (drag.field === 'sl' || drag.field === 'tp') {
                preview[drag.field] = price;
            }
            return preview;
        }

        function renderChartTradeOverlays(trades) {
            if (!liveMarketCandleSeries) return;
            const activeElement = document.activeElement;
            if (liveMarketTradeSvg?.contains(activeElement)) {
                const focusTarget = getTradeOverlayCloseFocusTarget(activeElement);
                if (focusTarget) tradeOverlayCloseState.focus(focusTarget.tradeId, focusTarget.target);
            }
            liveMarketTradeLines.forEach(line => liveMarketCandleSeries.removePriceLine(line));
            liveMarketTradeLines = [];
            liveMarketTradeMarkers = [];
            if (activeAccount && isPermanentlyLockedCopyAccount(activeAccount)) {
                tradeOverlayCloseState.reconcileOpenTrades([]);
                liveMarketCandleSeries.setMarkers([]);
                if (liveMarketTradeSvg) {
                    renderingTradeOverlays = true;
                    liveMarketTradeSvg.replaceChildren();
                    renderingTradeOverlays = false;
                }
                return;
            }
            if (liveMarketTradeSvg) {
                const width = liveMarketDrawingHost?.clientWidth || liveMarketTradeSvg.clientWidth;
                const height = liveMarketDrawingHost?.clientHeight || liveMarketTradeSvg.clientHeight;
                liveMarketTradeSvg.setAttribute('viewBox', `0 0 ${width} ${height}`);
                const selectedSymbol = document.getElementById('order-symbol')?.value;
                const validTrades = (trades || []).filter(trade =>
                    trade.symbol === selectedSymbol && ['OPEN', 'PENDING'].includes(trade.status)
                );
                tradeOverlayCloseState.reconcileOpenTrades(validTrades);
                renderingTradeOverlays = true;
                liveMarketTradeSvg.replaceChildren();
                renderingTradeOverlays = false;
                const plotWidth = liveMarketChart.timeScale().width();
                const plotHeight = Math.max(0, height - 28);
                const occupiedLabels = [];
                for (const trade of validTrades) {
                    const overlayTrade = tradeOverlayWhileDragging(trade);
                    const isLong = overlayTrade.side === 'BUY';
                    const isPending = overlayTrade.status === 'PENDING';
                    const entry = Number(isPending ? (overlayTrade.trigger_price ?? overlayTrade.entry_price) : overlayTrade.entry_price);
                    const marketPrice = Number(marketQuotesBySymbol.get(overlayTrade.symbol)?.price ?? overlayTrade.current_price ?? entry);
                    const activePnl = isPending ? null : tradeOverlayPnlAtPrice(overlayTrade, marketPrice);
                    const entryCaption = isPending
                        ? `${overlayTrade.isDraft ? 'PREVIEW' : 'LIMIT'} ${isLong ? 'BUY' : 'SELL'}`
                        : activePnl == null ? '—' : formatTradeOverlayPnl(activePnl);
                    const entryField = isPending ? 'trigger_price' : 'entry';
                    const tradeLevels = [
                        { field: entryField, price: entry },
                        { field: 'sl', price: Number(overlayTrade.sl) },
                        { field: 'tp', price: Number(overlayTrade.tp) }
                    ].map(level => ({
                        field: level.field,
                        y: liveMarketCandleSeries.priceToCoordinate(level.price)
                    })).filter(level => Number.isFinite(level.y) && level.y >= 0 && level.y <= plotHeight);
                    const labelPositions = TradeOverlayRules.layoutTradeOverlayLabelPositions(
                        tradeLevels,
                        overlayTrade.side,
                        plotHeight,
                        occupiedLabels
                    );
                    createTradeOverlayLine(
                        overlayTrade,
                        entryField,
                        entry,
                        entryCaption,
                        isPending ? '#60a5fa' : (isLong ? LIVE_CHART_THEME.up : LIVE_CHART_THEME.down),
                        plotWidth,
                        plotHeight,
                        occupiedLabels,
                        isPending,
                        labelPositions[entryField],
                        activePnl
                    );
                    for (const [field, color, caption] of [
                        ['sl', LIVE_CHART_THEME.down, 'SL'],
                        ['tp', LIVE_CHART_THEME.up, 'TP']
                    ]) {
                        const level = Number(overlayTrade[field]);
                        if (!Number.isFinite(level) || level <= 0) continue;
                        const pnl = tradeOverlayPnlAtPrice(overlayTrade, level);
                        createTradeOverlayLine(
                            overlayTrade,
                            field,
                            level,
                            `${caption} ${formatTradeOverlayPnl(pnl)}`,
                            color,
                            plotWidth,
                            plotHeight,
                            occupiedLabels,
                            true,
                            labelPositions[field]
                        );
                    }

                    if (!overlayTrade.isDraft) {
                        const entryTimestamp = new Date(overlayTrade.created_at).getTime();
                        const entryTime = Math.floor(entryTimestamp / (liveMarketTimeframeSeconds * 1000)) * liveMarketTimeframeSeconds;
                        if (Number.isFinite(entryTimestamp) && entryTime >= liveMarketFirstCandleTime && entryTime <= liveMarketLastCandle?.time) {
                            liveMarketTradeMarkers.push({
                                time: entryTime,
                                position: isLong ? 'belowBar' : 'aboveBar',
                                color: isPending ? '#60a5fa' : (isLong ? LIVE_CHART_THEME.up : LIVE_CHART_THEME.down),
                                shape: isLong ? 'arrowUp' : 'arrowDown',
                                text: isPending ? 'Limit' : `${isLong ? 'Long' : 'Short'} entry`
                            });
                        }
                    }
                }
                const draft = getDraftLimitPreview(
                    liveMarketTradeDrag?.isDraft
                        ? { field: liveMarketTradeDrag.field, price: liveMarketTradeDrag.previewPrice }
                        : {}
                );
                const limitSideButton = document.getElementById(
                    pendingLimitDraftSide === 'SELL' ? 'order-sell-button' : 'order-buy-button'
                );
                const previewStatus = document.getElementById('limit-order-preview-status');
                if (limitSideButton && pendingLimitDraftSide) limitSideButton.disabled = !draft;
                if (previewStatus && pendingLimitDraftSide) {
                    previewStatus.textContent = draft
                        ? `Review the ${pendingLimitDraftSide === 'BUY' ? 'Buy' : 'Sell'} Limit lines on the chart. Drag entry, SL, or TP before placing.`
                        : 'Enter a valid limit price and position size, and correct any invalid SL/TP values.';
                }
                if (draft) {
                    const draftMarketPrice = Number(marketQuotesBySymbol.get(draft.symbol)?.price ?? draft.trigger_price);
                    const entryPnl = tradeOverlayPnlAtPrice(draft, draftMarketPrice);
                    const draftLevels = [
                        { field: 'trigger_price', price: Number(draft.trigger_price) },
                        { field: 'sl', price: Number(draft.sl) },
                        { field: 'tp', price: Number(draft.tp) }
                    ].map(level => ({
                        field: level.field,
                        y: liveMarketCandleSeries.priceToCoordinate(level.price)
                    })).filter(level => Number.isFinite(level.y) && level.y >= 0 && level.y <= plotHeight);
                    const draftLabelPositions = TradeOverlayRules.layoutTradeOverlayLabelPositions(
                        draftLevels,
                        draft.side,
                        plotHeight,
                        occupiedLabels
                    );
                    createTradeOverlayLine(
                        draft,
                        'trigger_price',
                        draft.trigger_price,
                        `PREVIEW ${draft.side} · ${formatTradeOverlayPnl(entryPnl)}`,
                        '#60a5fa',
                        plotWidth,
                        plotHeight,
                        occupiedLabels,
                        true,
                        draftLabelPositions.trigger_price
                    );
                    for (const [field, color, caption] of [
                        ['sl', LIVE_CHART_THEME.down, 'SL'],
                        ['tp', LIVE_CHART_THEME.up, 'TP']
                    ]) {
                        if (draft[field] == null) continue;
                        createTradeOverlayLine(
                            draft,
                            field,
                            draft[field],
                            `${caption} ${formatTradeOverlayPnl(tradeOverlayPnlAtPrice(draft, draft[field]))}`,
                            color,
                            plotWidth,
                            plotHeight,
                            occupiedLabels,
                            true,
                            draftLabelPositions[field]
                        );
                    }
                }
                const focusTarget = tradeOverlayCloseState.getFocusedTarget();
                if (focusTarget) {
                    const selector = focusTarget.target === 'close'
                        ? '[data-close-trade-id]'
                        : '[data-trade-overlay-focus]';
                    const target = Array.from(liveMarketTradeSvg.querySelectorAll(selector)).find(element =>
                        (focusTarget.target === 'close' ? element.dataset.closeTradeId : element.dataset.tradeId) === focusTarget.tradeId &&
                        (focusTarget.target === 'close' || element.dataset.tradeOverlayFocus === focusTarget.target)
                    );
                    if (target) target.focus({ preventScroll: true });
                    else tradeOverlayCloseState.clearFocus();
                }
            }
            liveMarketTradeMarkers.sort((left, right) => left.time - right.time);
            liveMarketCandleSeries.setMarkers(liveMarketTradeMarkers);
        }

        function onSymbolChanged(tvSymbol) {
            userHasEditedPrice = false;
            document.title = defaultPageTitle;
            const select = document.getElementById('order-symbol');
            if (!select) return;
            const opt = select.querySelector(`option[value="${tvSymbol}"]`);
            if (!opt) return;
            const market = findConfiguredMarket(tvSymbol);
            const currentMarketLabel = document.getElementById('console-selected-market');
            if (currentMarketLabel) currentMarketLabel.textContent = market?.pair || opt.textContent;
            updateForexTicketLabels();
            renderMarketWatchlist();
            if (market) updateOrderQuoteDisplay(market, marketQuotesBySymbol.get(market.symbol));
            resetChartMarketStats(opt.textContent);
            initLiveMarketChart(opt.dataset.pair, opt.dataset.source);
            startPricePolling(opt.dataset.pair, opt.dataset.type, opt.dataset.source);
            startMarketChat(tvSymbol, opt.textContent);
        }

        function startMarketChat(symbol, label) {
            marketChatSymbol = symbol;
            marketChatGeneration++;
            const room = document.getElementById('market-chat-room');
            const messages = document.getElementById('market-chat-messages');
            if (room) room.textContent = `${label || symbol} · public room`;
            if (messages) messages.innerHTML = '<p class="market-chat-empty">Loading room messages…</p>';
            marketChatFeedback = '';
            marketChatFeedbackIsError = false;
            updateMarketChatControls();
            loadMarketChat(symbol);
        }

        async function openMarketChatInNewTab() {
            if (!marketChatSymbol) return;
            for (const chatWindow of marketChatWindows.keys()) {
                if (chatWindow.closed) marketChatWindows.delete(chatWindow);
            }
            const chatWindow = window.open(`/chat.html?symbol=${encodeURIComponent(marketChatSymbol)}`, '_blank');
            if (!chatWindow) {
                marketChatFeedback = 'Allow pop-ups to open chat in a new tab.';
                marketChatFeedbackIsError = true;
                updateMarketChatControls();
                return;
            }
            marketChatWindows.set(chatWindow, true);
            try {
                await ensureWalletSession();
                setTimeout(() => marketChatWindows.delete(chatWindow), 15000);
            } catch (error) {
                marketChatWindows.delete(chatWindow);
                chatWindow.close();
                marketChatFeedback = error.message || 'Unable to authorize the chat tab.';
                marketChatFeedbackIsError = true;
                updateMarketChatControls();
            }
        }

        function updateMarketChatControls() {
            const input = document.getElementById('market-chat-input');
            const send = document.getElementById('market-chat-send');
            const status = document.getElementById('market-chat-status');
            if (!input || !send || !status) return;
            const hasEligibleAccount = userAccounts.some(isSelectableTradingAccount);
            const canPost = dashboardAuthenticated && Boolean(connectedWallet) && hasEligibleAccount;
            input.disabled = !canPost;
            send.disabled = !canPost || marketChatSending;
            status.classList.toggle('is-error', marketChatFeedbackIsError);
            status.textContent = marketChatFeedback || (!dashboardAuthenticated
                ? 'Sign in to post. Anyone can read. Slow mode: one message per minute.'
                : !hasEligibleAccount
                    ? 'Posting requires an active, unlocked trading account. DLL/MLL-locked or admin-frozen accounts cannot post.'
                    : 'Text only. Slow mode: one message per minute. Links and moderated content are blocked.');
        }

        async function loadMarketChat(symbol) {
            const generation = marketChatGeneration;
            const messagesElement = document.getElementById('market-chat-messages');
            if (!symbol || !messagesElement) return;
            try {
                const response = await fetch(`/api/chat/messages?symbol=${encodeURIComponent(symbol)}`);
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to load public chat.');
                if (generation !== marketChatGeneration || symbol !== marketChatSymbol) return;
                if (marketChatFeedback === 'Public chat is temporarily unavailable.') {
                    marketChatFeedback = '';
                    marketChatFeedbackIsError = false;
                    updateMarketChatControls();
                }
                const wasNearBottom = messagesElement.scrollHeight - messagesElement.scrollTop - messagesElement.clientHeight < 48;
                const messages = Array.isArray(data.messages) ? data.messages : [];
                messagesElement.innerHTML = messages.length
                    ? messages.map(message => {
                        const timestamp = new Date(`${String(message.created_at || '').replace(' ', 'T')}Z`);
                        const time = Number.isNaN(timestamp.getTime()) ? '' : timestamp.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
                        const username = message.username || message.display_name || 'Trader';
                        const avatar = message.profile_image_url
                            ? `<img src="${escapeHTML(message.profile_image_url)}" alt="" loading="lazy" referrerpolicy="no-referrer">`
                            : `<span class="market-chat-player-avatar-fallback">${escapeHTML(username.slice(0, 1).toUpperCase())}</span>`;
                        return `<article class="market-chat-message">
                            <span class="market-chat-author-wrap">
                                <button class="market-chat-message-author" type="button" aria-label="View ${escapeHTML(username)} player card">
                                    ${escapeHTML(username)}
                                    <span class="market-chat-player-card" role="tooltip">
                                        ${avatar}
                                        <span class="market-chat-player-details">
                                            <strong>${escapeHTML(username)}</strong>
                                            <small>Rank: ${Number(message.battlepass_level) ? `Level ${Number(message.battlepass_level)}` : 'Unranked'} · ${Number(message.battlepass_xp || 0).toLocaleString()} XP · ${Number(message.battlepass_points || 0).toLocaleString()} points</small>
                                            <span class="market-chat-player-rank">Title: ${escapeHTML(message.battlepass_title || 'BlastrrPass player')}</span>
                                            <small>Total payouts: $${Number(message.total_payouts || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT</small>
                                            <small>Referral code: ${escapeHTML(message.referral_code || '—')}</small>
                                        </span>
                                    </span>
                                </button>
                            </span>
                            <time class="market-chat-message-time">${escapeHTML(time)}</time>
                            <span class="market-chat-message-body">${escapeHTML(message.body)}</span>
                        </article>`;
                    }).join('')
                    : '<p class="market-chat-empty">No messages yet. Start the conversation.</p>';
                if (wasNearBottom || messages.length <= 1) messagesElement.scrollTop = messagesElement.scrollHeight;
            } catch (error) {
                if (generation === marketChatGeneration) {
                    messagesElement.innerHTML = '<p class="market-chat-empty">Unable to load this market’s chat room.</p>';
                    marketChatFeedback = 'Public chat is temporarily unavailable.';
                    marketChatFeedbackIsError = true;
                    updateMarketChatControls();
                }
            }
        }

        async function postMarketChatMessage(event) {
            event.preventDefault();
            const input = document.getElementById('market-chat-input');
            if (!input || !marketChatSymbol || !dashboardAuthenticated || !connectedWallet) return;
            const message = input.value.trim();
            if (!message) return;
            const submittedSymbol = marketChatSymbol;
            marketChatSending = true;
            marketChatFeedback = 'Sending…';
            marketChatFeedbackIsError = false;
            updateMarketChatControls();
            try {
                const response = await walletFetch('/api/chat/messages', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ symbol: marketChatSymbol, message })
                });
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to send your message.');
                if (marketChatSymbol === submittedSymbol && input.value.trim() === message) {
                    input.value = '';
                    marketChatFeedback = 'Message sent.';
                    marketChatFeedbackIsError = false;
                    await loadMarketChat(submittedSymbol);
                }
            } catch (error) {
                marketChatFeedback = error.message || 'Unable to send your message.';
                marketChatFeedbackIsError = true;
            } finally {
                marketChatSending = false;
                updateMarketChatControls();
            }
        }

        function resetChartMarketStats(marketLabel) {
            const marketName = document.getElementById('chart-market-name');
            if (marketName) marketName.textContent = marketLabel || 'Selected market';
            const selectedMarket = marketsData.find(market => market.symbol === document.getElementById('order-symbol')?.value);
            const volumeCard = document.getElementById('chart-volume-24h')?.parentElement;
            if (volumeCard) volumeCard.hidden = selectedMarket?.asset_class === 'FOREX';
            for (const id of ['chart-mid-price', 'chart-bid-ask', 'chart-change-24h', 'chart-high-24h', 'chart-low-24h', 'chart-volume-24h']) {
                const element = document.getElementById(id);
                if (element) {
                    element.textContent = '—';
                    element.classList.remove('is-positive', 'is-negative');
                }
            }
        }

        function formatMarketStat(value, style = 'number', maximumFractionDigits = 2) {
            const number = Number(value);
            if (!Number.isFinite(number)) return '—';
            if (style === 'currency') {
                return `$${number.toLocaleString(undefined, { maximumFractionDigits })}`;
            }
            if (style === 'compactCurrency') {
                return new Intl.NumberFormat('en-US', {
                    style: 'currency',
                    currency: 'USD',
                    notation: 'compact',
                    maximumFractionDigits: 2
                }).format(number);
            }
            if (style === 'percent') {
                return `${number >= 0 ? '+' : ''}${number.toFixed(2)}%`;
            }
            return number.toLocaleString(undefined, { maximumFractionDigits });
        }

        function updateMarketTabTitle(price, pair) {
            const baseAsset = String(pair || '').replace(/USDT$/, '');
            if (!Number.isFinite(price) || price <= 0 || !baseAsset) {
                document.title = defaultPageTitle;
                return;
            }
            document.title = `$${price.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            })} | ${baseAsset}`;
        }

        function createMarketTickerItem(market, interactive) {
            const item = document.createElement(interactive ? 'button' : 'span');
            item.className = 'market-ticker-item';
            if (interactive) {
                item.type = 'button';
                item.dataset.tickerSymbol = market.symbol;
                item.setAttribute('aria-label', `Select ${market.label}`);
            }

            const pair = document.createElement('span');
            pair.className = 'market-ticker-pair';
            pair.textContent = market.pair.replace(/USDT$/, '/USDT');
            const price = document.createElement('strong');
            price.className = 'market-ticker-price';
            price.textContent = '—';
            const change = document.createElement('span');
            change.className = 'market-ticker-change';
            change.textContent = '—';
            item.append(pair, price, change);
            return { item, price, change };
        }

        function initializeMarketPriceTicker() {
            const track = document.getElementById('market-ticker-track');
            if (!track) return;
            const markets = marketsData.filter(market =>
                market.enabled !== false && market.source === 'BINANCE_SPOT' && market.pair && market.symbol
            );
            marketTickerItems = new Map();
            track.replaceChildren();

            const primaryGroup = document.createElement('div');
            primaryGroup.className = 'market-ticker-group';
            const repeatedGroup = document.createElement('div');
            repeatedGroup.className = 'market-ticker-group';
            repeatedGroup.setAttribute('aria-hidden', 'true');

            markets.forEach(market => {
                const primary = createMarketTickerItem(market, true);
                const repeated = createMarketTickerItem(market, false);
                marketTickerItems.set(market.pair, [primary, repeated]);
                primaryGroup.append(primary.item);
                repeatedGroup.append(repeated.item);
            });
            track.append(primaryGroup, repeatedGroup);
            track.addEventListener('click', event => {
                const button = event.target.closest('[data-ticker-symbol]');
                if (!button) return;
                if (tradingMarketMode !== 'CRYPTO') switchTradingMarketMode('CRYPTO');
                const select = document.getElementById('order-symbol');
                if (select && select.value !== button.dataset.tickerSymbol) {
                    select.value = button.dataset.tickerSymbol;
                    onSymbolChanged(select.value);
                }
            });
            connectMarketDataStream();
        }

        function updateMarketPriceTickerVisibility() {
            const ticker = document.querySelector('.market-price-ticker');
            if (!ticker) return;
            ticker.classList.toggle('is-disabled', !marketTickerEnabled);
            ticker.setAttribute('aria-hidden', String(!marketTickerEnabled));
        }

        function connectMarketDataStream() {
            if (marketDataStream || !dashboardAuthenticated || walletSoftLocked) return;
            const controller = new AbortController();
            marketDataStream = controller;
            const connect = async () => {
                try {
                    const response = await walletFetch('/api/market-data/stream', {
                        signal: controller.signal
                    });
                    if (response.status === 401) {
                        lockDashboard('Your wallet session expired. Sign in again to continue.');
                        return;
                    }
                    if (response.status === 423) {
                        setWalletSoftLockState(true);
                        return;
                    }
                    if (!response.ok) throw new Error(`Market data stream failed (${response.status}).`);
                    if (!response.body) throw new Error('Market data streaming is unavailable in this browser.');

                    const status = document.getElementById('market-ticker-status');
                    if (status) status.textContent = 'LIVE · SERVER MARKET DATA';
                    const forexStatus = document.getElementById('market-hours-status');
                    const selectedMarket = marketsData.find(market => market.symbol === document.getElementById('order-symbol')?.value);
                    if (forexStatus && selectedMarket?.asset_class === 'FOREX') forexStatus.lastChild.textContent = 'SWISSQUOTE · LIVE';

                    const reader = response.body.getReader();
                    const decoder = new TextDecoder();
                    let buffer = '';
                    while (!controller.signal.aborted) {
                        const { done, value } = await reader.read();
                        if (done) break;
                        buffer += decoder.decode(value, { stream: true });
                        const frames = buffer.split(/\r?\n\r?\n/);
                        buffer = frames.pop() || '';
                        for (const frame of frames) {
                            const data = frame.split(/\r?\n/)
                                .filter(line => line.startsWith('data:'))
                                .map(line => line.slice(5).trimStart())
                                .join('\n');
                            if (!data) continue;
                            try {
                                applyMarketDataQuote(JSON.parse(data));
                            } catch (error) {
                                console.warn('Invalid server market data update:', error);
                            }
                        }
                    }
                } catch (error) {
                    if (controller.signal.aborted) return;
                    const status = document.getElementById('market-ticker-status');
                    if (status) status.textContent = 'Reconnecting to server market data';
                    const forexStatus = document.getElementById('market-hours-status');
                    const selectedMarket = marketsData.find(market => market.symbol === document.getElementById('order-symbol')?.value);
                    if (forexStatus && selectedMarket?.asset_class === 'FOREX') forexStatus.lastChild.textContent = 'FOREX · RECONNECTING';
                    console.warn('Market data stream disconnected:', error);
                } finally {
                    if (marketDataStream === controller) marketDataStream = null;
                    if (!controller.signal.aborted && dashboardAuthenticated && !walletSoftLocked) {
                        marketDataReconnectTimer = setTimeout(connectMarketDataStream, 3000);
                    }
                }
            };
            connect();
        }

        function disconnectMarketDataStream() {
            if (marketDataReconnectTimer) {
                clearTimeout(marketDataReconnectTimer);
                marketDataReconnectTimer = null;
            }
            marketDataStream?.abort();
            marketDataStream = null;
        }

        function setWalletSoftLockState(locked) {
            walletSoftLocked = locked === true;
            document.body.classList.toggle('wallet-soft-locked', walletSoftLocked);
            const warning = document.getElementById('wallet-security-warning');
            if (warning) warning.hidden = !walletSoftLocked;
            if (walletSoftLocked) disconnectMarketDataStream();
            else connectMarketDataStream();
        }

        function applyMarketDataQuote(update) {
            const market = [...cryptoMarketsData, ...forexMarketsData].find(item => item.symbol === update?.symbol);
            const price = Number(update?.price);
            const publishTime = Number(update?.publishedAt ?? update?.publishTime);
            if (!market || !Number.isFinite(price) || price <= 0 || !Number.isFinite(publishTime)) return;
            const quote = {
                ...update,
                price,
                bid: Number(update.bid),
                ask: Number(update.ask),
                publishTime
            };
            marketQuotesBySymbol.set(market.symbol, quote);
            updateMarketWatchlistQuote(market, quote);

            const tickerItems = marketTickerItems.get(market.pair);
            if (tickerItems && Number.isFinite(Number(update.priceChangePercent))) {
                const formattedPrice = new Intl.NumberFormat(undefined, {
                    style: 'currency',
                    currency: 'USD',
                    maximumSignificantDigits: 8
                }).format(price);
                const change = Number(update.priceChangePercent);
                const formattedChange = `${change >= 0 ? '+' : ''}${change.toFixed(2)}%`;
                tickerItems.forEach(item => {
                    item.price.textContent = formattedPrice;
                    item.change.textContent = formattedChange;
                    item.change.classList.toggle('is-positive', change > 0);
                    item.change.classList.toggle('is-negative', change < 0);
                });
            }

            if (market.symbol !== document.getElementById('order-symbol')?.value) {
                calculateMetrics();
                updateDisplayedOpenTradePnls(currentLivePrice);
                return;
            }
            updateOrderQuoteDisplay(market, quote);
            const status = document.getElementById('market-hours-status');
            if (status && market.asset_class === 'FOREX') {
                status.lastChild.textContent = Date.now() - publishTime > 30000
                    ? 'MARKET CLOSED · LAST QUOTE'
                    : 'SWISSQUOTE · LIVE';
            }
            currentLivePrice = price;
            updateMarketTabTitle(price, market.pair);
            updateLiveMarketChart(market.pair, price, publishTime);
            renderChartTradeOverlays(displayedOpenTrades);
            if (market.asset_class === 'FOREX') renderForexChartStats(market, quote);
            else renderChartMarketStats(quote);
            const priceInput = document.getElementById('order-price');
            if (priceInput && !userHasEditedPrice) {
                priceInput.value = price;
                if (document.getElementById('order-type')?.value === 'LIMIT') userHasEditedPrice = true;
                calculateMetrics();
            }
            updateDisplayedOpenTradePnls(price);
            monitorClientStops();
        }

        function renderChartMarketStats(ticker) {
            if (!ticker) return;
            const selectedMarket = marketsData.find(market => market.symbol === document.getElementById('order-symbol')?.value);
            const isForex = selectedMarket?.asset_class === 'FOREX';
            const pipSize = Number(selectedMarket?.pip_size);
            const pricePrecision = isForex && Number.isFinite(pipSize) && pipSize > 0
                ? Math.min(8, Math.ceil(-Math.log10(pipSize)) + 1)
                : 2;
            const priceStyle = isForex ? 'number' : 'currency';
            const bidPrice = Number(ticker.bidPr ?? ticker.bidPrice ?? ticker.bid);
            const askPrice = Number(ticker.askPr ?? ticker.askPrice ?? ticker.ask);
            const lastPrice = Number(ticker.lastPr ?? ticker.lastPrice ?? ticker.price);
            const midPrice = Number.isFinite(bidPrice) && bidPrice > 0 && Number.isFinite(askPrice) && askPrice > 0
                ? (bidPrice + askPrice) / 2
                : lastPrice;
            const bidAsk = Number.isFinite(bidPrice) && bidPrice > 0 && Number.isFinite(askPrice) && askPrice > 0
                ? `${formatMarketStat(bidPrice, priceStyle, pricePrecision)} / ${formatMarketStat(askPrice, priceStyle, pricePrecision)}`
                : '—';
            const changePct = Number(ticker.priceChangePercent ?? (Number(ticker.change24h) * 100));
            const volumeUsd = Number(ticker.usdtVolume ?? ticker.quoteVolume);
            const highPrice = Number(ticker.highPrice ?? ticker.high24h);
            const lowPrice = Number(ticker.lowPrice ?? ticker.low24h);
            const volumeCard = document.getElementById('chart-volume-24h')?.parentElement;
            if (volumeCard) volumeCard.hidden = isForex;
            const stats = [
                ['chart-mid-price', formatMarketStat(midPrice, priceStyle, pricePrecision)],
                ['chart-bid-ask', bidAsk],
                ['chart-change-24h', formatMarketStat(changePct, 'percent')],
                ['chart-high-24h', formatMarketStat(highPrice, priceStyle, pricePrecision)],
                ['chart-low-24h', formatMarketStat(lowPrice, priceStyle, pricePrecision)],
                ['chart-volume-24h', formatMarketStat(volumeUsd, 'compactCurrency')]
            ];
            stats.forEach(([id, value]) => {
                const element = document.getElementById(id);
                if (element) element.textContent = value;
            });
            const change = document.getElementById('chart-change-24h');
            if (change && Number.isFinite(changePct)) {
                change.classList.toggle('is-positive', changePct > 0);
                change.classList.toggle('is-negative', changePct < 0);
            }
        }

        function startPricePolling() {
            connectMarketDataStream();
        }

        function limitUsesAbsoluteProtectionPrices() {
            const market = findConfiguredMarket(document.getElementById('order-symbol')?.value);
            return document.getElementById('order-sl-tp-amount-mode')?.checked !== true &&
                (draftUsesPriceStops || market?.asset_class !== 'FOREX');
        }

        function mirrorLimitProtectionPrices(entryPrice) {
            const stopInput = document.getElementById('order-sl');
            const targetInput = document.getElementById('order-tp');
            if (!stopInput || !targetInput) return;
            const mirrored = TradeOverlayRules.mirrorTradeProtectionPrices(
                entryPrice,
                stopInput.value,
                targetInput.value
            );
            stopInput.value = mirrored.sl == null ? '' : String(mirrored.sl);
            targetInput.value = mirrored.tp == null ? '' : String(mirrored.tp);
        }

        function syncLimitOrderControls() {
            const isLimit = document.getElementById('order-type')?.value === 'LIMIT';
            const sideTabs = document.getElementById('limit-order-side-tabs');
            const orderActions = document.querySelector('.order-actions');
            const buyButton = document.getElementById('order-buy-button');
            const sellButton = document.getElementById('order-sell-button');
            if (sideTabs) sideTabs.hidden = !isLimit;
            orderActions?.classList.toggle('is-limit-order', isLimit);
            if (buyButton) {
                buyButton.hidden = isLimit && pendingLimitDraftSide === 'SELL';
                buyButton.textContent = isLimit ? 'Place Buy Limit' : 'Execute Buy / Long';
            }
            if (sellButton) {
                sellButton.hidden = isLimit && pendingLimitDraftSide === 'BUY';
                sellButton.textContent = isLimit ? 'Place Sell Limit' : 'Execute Sell / Short';
            }
            document.querySelectorAll('[data-limit-order-side]').forEach(button => {
                const isSelected = isLimit && button.dataset.limitOrderSide === pendingLimitDraftSide;
                button.classList.toggle('is-active', isSelected);
                button.setAttribute('aria-pressed', String(isSelected));
            });
        }

        function selectLimitOrderSide(side) {
            if (!['BUY', 'SELL'].includes(side) ||
                document.getElementById('order-type')?.value !== 'LIMIT') return;
            const previousSide = pendingLimitDraftSide;
            if (previousSide && previousSide !== side && limitUsesAbsoluteProtectionPrices()) {
                try {
                    mirrorLimitProtectionPrices(document.getElementById('order-price')?.value);
                } catch (error) {
                    setTradeFeedback(error.message || 'Unable to reverse the SL/TP trigger prices for this side.');
                    return;
                }
            }
            pendingLimitDraftSide = side;
            lastLimitDraftSide = side;
            const previewActions = document.getElementById('limit-order-preview-actions');
            if (previewActions) previewActions.hidden = false;
            syncLimitOrderControls();
            renderChartTradeOverlays(displayedOpenTrades);
        }

        function updateOrderType(orderType) {
            const normalizedOrderType = String(orderType || 'MARKET').toUpperCase() === 'LIMIT' ? 'LIMIT' : 'MARKET';
            const isLimit = normalizedOrderType === 'LIMIT';
            const previousLimitSide = pendingLimitDraftSide || lastLimitDraftSide;
            const orderTypeInput = document.getElementById('order-type');
            if (orderTypeInput) orderTypeInput.value = normalizedOrderType;
            pendingLimitDraftSide = isLimit ? 'BUY' : null;
            document.querySelectorAll('[data-order-type]').forEach(button => {
                const isSelected = button.dataset.orderType === normalizedOrderType;
                button.classList.toggle('is-active', isSelected);
                button.setAttribute('aria-pressed', String(isSelected));
            });

            const tradeListTitle = document.getElementById('trade-list-title');
            const tradeListDescription = document.getElementById('trade-list-description');
            if (tradeListTitle) tradeListTitle.textContent = isLimit ? 'Pending Limit Orders' : 'Open Positions & PnL';
            if (tradeListDescription) {
                tradeListDescription.textContent = isLimit
                    ? 'Manage unfilled limit orders. Filled orders move to Market Positions.'
                    : 'Manage filled positions and their live PnL, including filled limit orders.';
            }
            const previewActions = document.getElementById('limit-order-preview-actions');
            if (previewActions) previewActions.hidden = !isLimit;

            const priceLabel = document.getElementById('order-price-label');
            const priceInput = document.getElementById('order-price');
            if (priceLabel) {
                priceLabel.textContent = isLimit
                    ? 'Limit price (Buy fills at/below; Sell fills at/above)'
                    : 'Live Reference Price (orders use a fresh quote)';
            }
            if (priceInput) {
                priceInput.placeholder = isLimit ? 'Set trigger price' : 'Current market price';
                if (isLimit) {
                    if (currentLivePrice > 0 && !userHasEditedPrice) priceInput.value = currentLivePrice;
                    userHasEditedPrice = true;
                } else {
                    userHasEditedPrice = false;
                    if (currentLivePrice > 0) priceInput.value = currentLivePrice;
                }
            }
            if (isLimit) {
                if (previousLimitSide === 'SELL' && limitUsesAbsoluteProtectionPrices()) {
                    try {
                        mirrorLimitProtectionPrices(priceInput?.value);
                    } catch (error) {
                        pendingLimitDraftSide = 'SELL';
                        setTradeFeedback(error.message || 'Unable to reverse the SL/TP trigger prices for the default Buy preview.');
                    }
                }
                lastLimitDraftSide = pendingLimitDraftSide;
                const previewStatus = document.getElementById('limit-order-preview-status');
                if (previewStatus) {
                    previewStatus.textContent = `Review the ${pendingLimitDraftSide === 'BUY' ? 'Buy' : 'Sell'} Limit lines on the chart. Drag entry, SL, or TP before placing the order.`;
                }
            }
            syncLimitOrderControls();
            calculateMetrics();
            renderChartTradeOverlays(displayedOpenTrades);
            if (selectedAccountId) {
                loadOpenTrades(selectedAccountId).catch(error => console.error('Failed to refresh trade terminal:', error));
            } else {
                const tbody = document.getElementById('open-trades-list');
                if (tbody) {
                    const emptyMessage = isLimit
                        ? 'Select an account to view pending limit orders.'
                        : 'Select an account to view open positions.';
                    tbody.innerHTML = `<tr><td colspan="9" style="text-align: center; color: #6b7280; padding: 24px;">${emptyMessage}</td></tr>`;
                }
            }
        }

        function clearLimitOrderPreview() {
            updateOrderType('MARKET');
            setTradeFeedback('');
        }

        function updateForexTicketLabels() {
            const isForex = tradingMarketMode === 'FOREX';
            const sizeLabel = document.getElementById('order-size-label');
            const sizeInput = document.getElementById('order-size-usd');
            const forexDetails = document.getElementById('forex-ticket-details');
            const marketHours = document.getElementById('market-hours-status');
            const selectedMarket = marketsData.find(market => market.symbol === document.getElementById('order-symbol')?.value);
            if (sizeLabel) sizeLabel.textContent = isForex ? 'Base position size (lots at 1x)' : 'Collateral Margin ($ USD)';
            if (sizeInput) {
                sizeInput.min = isForex ? '0.01' : '10';
                sizeInput.step = isForex ? '0.01' : 'any';
                sizeInput.placeholder = isForex ? '0.10' : '500';
            }
            if (forexDetails) forexDetails.hidden = !isForex;
            if (marketHours) {
                marketHours.setAttribute('aria-label', isForex ? 'Forex majors trade 24 hours a day, five days a week' : 'Crypto markets trade 24/7/365');
                marketHours.title = isForex
                    ? 'Forex prices are provided by Swissquote and may be stale while markets are closed.'
                    : 'Crypto markets trade continuously. Exchange or platform maintenance may temporarily affect access.';
                const text = marketHours.lastChild;
                if (text) text.textContent = isForex ? 'SWISSQUOTE · FOREX 24/5' : '24/7 TRADING LIVE';
            }
            const pipSize = Number(selectedMarket?.pip_size);
            const priceInput = document.getElementById('order-price');
            if (priceInput && isForex) {
                priceInput.step = pipSize === 0.01 ? '0.001' : '0.00001';
            } else if (priceInput) {
                priceInput.removeAttribute('step');
            }
            toggleStopAmountMode(document.getElementById('order-sl-tp-amount-mode')?.checked === true);
            calculateMetrics();
        }

        function onPriceInputChanged() {
            userHasEditedPrice = true;
            const orderTypeInput = document.getElementById('order-type');
            if (orderTypeInput?.value === 'MARKET') {
                orderTypeInput.value = 'LIMIT';
                updateOrderType('LIMIT');
                return;
            }
            calculateMetrics();
        }

        function updateLeverageDisplay(val) {
            const lbl = document.getElementById('leverage-label');
            if (lbl) lbl.innerText = val == "1" ? "1x Spot Mode" : `${val}x Leverage Mode`;
            const liquidationMetric = document.getElementById('order-liquidation-metric');
            const orderMetrics = document.getElementById('order-metrics');
            if (liquidationMetric) liquidationMetric.hidden = Number(val) <= 1;
            if (orderMetrics) orderMetrics.classList.toggle('is-leveraged', Number(val) > 1);
            calculateMetrics();
        }

        function toggleStopAmountMode(enabled) {
            if (enabled) draftUsesPriceStops = false;
            const stopLabel = document.getElementById('order-sl-label');
            const targetLabel = document.getElementById('order-tp-label');
            const help = document.getElementById('order-sl-tp-mode-help');
            const stopInput = document.getElementById('order-sl');
            const targetInput = document.getElementById('order-tp');
            const isForex = tradingMarketMode === 'FOREX';
            const explicitPriceMode = !enabled && draftUsesPriceStops;
            if (stopLabel) stopLabel.textContent = enabled ? 'Stop Loss amount ($ P&L)' : explicitPriceMode || !isForex ? 'Stop Loss trigger price (SL)' : 'Stop Loss distance (pips)';
            if (targetLabel) targetLabel.textContent = enabled ? 'Take Profit amount ($ P&L)' : explicitPriceMode || !isForex ? 'Take Profit trigger price (TP)' : 'Take Profit distance (pips)';
            if (help) {
                help.textContent = enabled
                    ? 'Enter loss and profit amounts'
                    : isForex && !explicitPriceMode ? 'Off: enter pip distances' : 'Off: enter trigger prices';
            }
            if (stopInput) stopInput.placeholder = enabled ? 'Loss amount ($)' : isForex && !explicitPriceMode ? 'Pips' : 'Trigger price';
            if (targetInput) targetInput.placeholder = enabled ? 'Profit amount ($)' : isForex && !explicitPriceMode ? 'Pips' : 'Trigger price';
            renderChartTradeOverlays(displayedOpenTrades);
        }

        function getClientForexQuoteToUsdRate(quoteCurrency) {
            const currency = String(quoteCurrency || '').toUpperCase();
            if (currency === 'USD') return 1;
            const conversion = {
                EUR: ['FX:EURUSD', false],
                GBP: ['FX:GBPUSD', false],
                AUD: ['FX:AUDUSD', false],
                NZD: ['FX:NZDUSD', false],
                JPY: ['FX:USDJPY', true],
                CHF: ['FX:USDCHF', true],
                CAD: ['FX:USDCAD', true]
            }[currency];
            const rate = marketQuotesBySymbol.get(conversion?.[0])?.price;
            if (!Number.isFinite(rate) || rate <= 0) return currency === 'USD' ? 1 : NaN;
            return conversion[1] ? 1 / rate : rate;
        }

        function calculateMetrics() {
            const sizeInput = parseFloat(document.getElementById('order-size-usd')?.value) || 0;
            const leverage = parseInt(document.getElementById('order-leverage')?.value) || 1;
            const priceInputVal = parseFloat(document.getElementById('order-price')?.value) || currentLivePrice || 0;
            const selectedMarket = marketsData.find(market => market.symbol === document.getElementById('order-symbol')?.value);
            const isForex = selectedMarket?.asset_class === 'FOREX';
            let marginInput = sizeInput;
            let notional = marginInput * leverage;
            if (isForex && selectedMarket) {
                const quoteToUsd = getClientForexQuoteToUsdRate(selectedMarket.quote_currency);
                const units = sizeInput * leverage * Number(selectedMarket.lot_units);
                notional = Number.isFinite(quoteToUsd) ? units * priceInputVal * quoteToUsd : 0;
                marginInput = notional / leverage;
            }
            const sizeRange = document.getElementById('order-size-range');
            const accountBalance = activeAccount ? Math.max(0, Number(activeAccount.current_balance) || 0) : 0;
            const forexConversionReady = !isForex || (
                selectedMarket &&
                priceInputVal > 0 &&
                Number.isFinite(getClientForexQuoteToUsdRate(selectedMarket.quote_currency))
            );
            if (sizeRange) {
                sizeRange.disabled = !activeAccount || accountBalance <= 0 || !forexConversionReady;
                sizeRange.value = accountBalance > 0
                    ? String(Math.round(Math.min(100, Math.max(0, marginInput / accountBalance * 100))))
                    : '0';
            }

            const notionalLabel = document.getElementById('notional-exposure-label');
            if (notionalLabel) notionalLabel.innerText = `$${notional.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
            const marginLabel = document.getElementById('position-margin-label');
            if (marginLabel) {
                const forexLots = sizeInput * leverage;
                const marginText = `Margin: $${marginInput.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
                marginLabel.innerText = isForex
                    ? `${forexLots.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} lots at ${leverage}x · ${marginText}`
                    : marginText;
            }
            const forexDetails = document.getElementById('forex-ticket-details');
            const unitsLabel = document.getElementById('forex-position-units');
            const pipValueLabel = document.getElementById('forex-pip-value');
            if (forexDetails) forexDetails.hidden = !isForex;
            if (isForex && selectedMarket) {
                const units = sizeInput * leverage * Number(selectedMarket.lot_units);
                const pipSize = Number(selectedMarket.pip_size);
                const quoteToUsd = getClientForexQuoteToUsdRate(selectedMarket.quote_currency);
                const pipValue = units * pipSize * quoteToUsd;
                if (unitsLabel) {
                    unitsLabel.textContent = `${units.toLocaleString(undefined, { maximumFractionDigits: 2 })} ${selectedMarket.base_currency || 'units'}`;
                }
                if (pipValueLabel) {
                    pipValueLabel.textContent = Number.isFinite(pipValue) && pipValue >= 0
                        ? `$${pipValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / pip`
                        : 'Waiting for FX conversion';
                }
            } else {
                if (unitsLabel) unitsLabel.textContent = '—';
                if (pipValueLabel) pipValueLabel.textContent = '—';
            }

            const liqLabel = document.getElementById('liquidation-price-label');
            if (liqLabel) {
                if (priceInputVal > 0 && marginInput > 0 && leverage > 1) {
                    const estLiqPriceLong = priceInputVal * (1 - (1 / leverage) * 0.9);
                    liqLabel.innerText = `$${estLiqPriceLong.toFixed(2)}`;
                } else {
                    liqLabel.innerText = '—';
                }
            }
            updateAvailableBalanceLabel(marginInput);
            renderChartTradeOverlays(displayedOpenTrades);
        }

        function setOrderSizeFromMarginPercent(value) {
            const percent = Number(value);
            if (!Number.isFinite(percent) || percent < 0 || percent > 100 || !activeAccount) return;
            const input = document.getElementById('order-size-usd');
            if (!input) return;
            if (percent === 0) {
                input.value = '';
                calculateMetrics();
                return;
            }
            const balance = Math.floor(Math.max(0, Number(activeAccount.current_balance) || 0));
            const selectedMarket = marketsData.find(market => market.symbol === document.getElementById('order-symbol')?.value);
            let size = balance * percent / 100;
            if (selectedMarket?.asset_class === 'FOREX') {
                const price = parseFloat(document.getElementById('order-price')?.value) || currentLivePrice;
                const quoteToUsd = getClientForexQuoteToUsdRate(selectedMarket.quote_currency);
                const marginPerLot = Number(selectedMarket.lot_units) * price * quoteToUsd;
                if (!Number.isFinite(marginPerLot) || marginPerLot <= 0) {
                    setTradeFeedback('Waiting for live Forex prices and conversion rates before sizing by margin.');
                    return;
                }
                size /= marginPerLot;
                size = Math.floor((size + Number.EPSILON) * 100) / 100;
                if (size < 0.01) {
                    setTradeFeedback('The selected balance is below the minimum 0.01 Forex lot at the current price.');
                    return;
                }
            } else {
                size = Math.floor(size);
            }
            input.value = size.toFixed(2);
            calculateMetrics();
        }

        function switchView(viewId) {
            if (!dashboardAuthenticated || !walletSessionToken ||
                walletSessionOwner !== getConnectedWalletOwnerKey() ||
                walletSessionExpiresAt <= Date.now()) {
                lockDashboard();
                return;
            }
            if (profileOnboardingPending && viewId !== 'profileView') viewId = 'profileView';
            if (currentCustomStaffRole && !currentWalletIsAdmin &&
                !currentWalletIsDirectSupport && !currentWalletIsDirectBusinessDevelopment) {
                const canOpenSupport = currentCustomStaffRole.views.some(view => ['support_tickets', 'support_reviews'].includes(view));
                const canOpenBusinessDevelopment = currentCustomStaffRole.views.includes('business_development');
                const canReviewStaffActivity = currentCustomStaffRole.views.includes('staff_activity');
                const allowedViews = [
                    canOpenSupport && 'supportStaffView',
                    canOpenBusinessDevelopment && 'businessDevelopmentView',
                    canReviewStaffActivity && 'staffActivityView'
                ].filter(Boolean);
                if (!allowedViews.includes(viewId)) {
                    viewId = canOpenSupport
                        ? 'supportStaffView'
                        : canOpenBusinessDevelopment
                            ? 'businessDevelopmentView'
                            : 'staffActivityView';
                }
            }
            const requestedViewId = viewId;
            const pageId = maintenanceViewPages[viewId];
            if (pageId && maintenanceStatuses[pageId] && !currentWalletIsAdmin) {
                renderMaintenanceView(pageId);
                viewId = 'maintenanceView';
            }
            document.querySelectorAll('.view-panel').forEach(panel => panel.classList.remove('active'));
            document.querySelectorAll('.nav-tab, .console-navigation-menu button').forEach(tab => tab.classList.remove('active'));
            
            const targetPanel = document.getElementById(viewId);
            if (targetPanel) targetPanel.classList.add('active');
            document.body.classList.toggle('trading-console-active', viewId === 'tradeView');

            document.querySelectorAll('#nav-menu .nav-tab, .console-navigation-menu button').forEach(tab => {
                if (tab.getAttribute('onclick')?.includes(requestedViewId)) tab.classList.add('active');
            });
            document.querySelectorAll('#nav-menu [data-dashboard-view], .console-navigation-menu [data-dashboard-view]').forEach(tab => {
                if (tab.dataset.dashboardView === requestedViewId) tab.classList.add('active');
            });
            if (requestedViewId === 'tradeView') {
                document.querySelectorAll(`[data-trade-market-mode="${tradingMarketMode}"]`).forEach(tab => tab.classList.add('active'));
            }
            document.querySelectorAll('#nav-menu .nav-dropdown').forEach(dropdown => {
                dropdown.classList.toggle('has-active', Boolean(dropdown.querySelector('.nav-tab.active')));
                dropdown.removeAttribute('open');
            });

            toggleMobileMenu(true);

            if (viewId === 'adminView') {
                loadAdminOperationsDashboard();
                loadAdminWithdrawals();
                loadAdminHedgingAlerts();
                loadAdminPlans();
                loadAdminTickets();
                loadAdminReviews();
                loadAdminStaffRoles();
                loadAdminCreatorApplications();
                if (document.getElementById('admin-creators-panel')?.hidden === false) {
                    loadAdminPromoManagement();
                    loadAdminBusinessDevelopment();
                } else {
                    loadAdminBusinessDevelopmentPromoRequests();
                }
                if (document.getElementById('admin-battlepass-panel')?.hidden === false) loadAdminBattlePass();
                if (document.getElementById('admin-education-panel')?.hidden === false) loadAdminEducationAttempts();
                if (document.getElementById('admin-maintenance-panel')?.hidden === false) loadAdminMaintenanceSettings();
            }
            else if (viewId === 'educationQuizView') {
                loadEducationQuiz();
            }
            else if (viewId === 'supportStaffView') {
                switchSupportStaffSection('tickets');
            }
            else if (viewId === 'businessDevelopmentView') {
                loadBusinessDevelopmentWorkspace();
            }
            else if (viewId === 'staffActivityView') {
                loadStaffActivityReview();
            }
            else if (viewId === 'leaderboardView') loadLeaderboard(currentLeaderboardMode);
            else if (viewId === 'accountsView' && connectedWallet) loadUserAccounts(connectedWallet);
            else if (viewId === 'copyTradingView' && connectedWallet) loadCopyTradingPage();
            else if (viewId === 'blastrrPassView' && connectedWallet) loadBattlePass();
        }

        async function loadMaintenanceStatus() {
            try {
                const response = await fetch('/api/maintenance/status');
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to load maintenance status.');
                maintenanceStatuses = Object.fromEntries(
                    (data.pages || []).map(page => [page.page_id, Number(page.is_offline) === 1])
                );
                maintenanceMessage = data.outage_message || '';
                marketTickerEnabled = data.market_ticker_enabled !== false;
                updateMarketPriceTickerVisibility();
                updateMaintenanceNavigation();
                const activeView = document.querySelector('.view-panel.active')?.id;
                const activePageId = maintenanceViewPages[activeView];
                if (activePageId && maintenanceStatuses[activePageId] && !currentWalletIsAdmin &&
                    dashboardAuthenticated && activeView !== 'maintenanceView') {
                    switchView(activeView);
                }
            } catch (error) {
                console.error('Unable to load maintenance status:', error);
            }
        }

        function updateMaintenanceNavigation() {
            document.querySelectorAll('[data-maintenance-page]').forEach(link => {
                const offline = maintenanceStatuses[link.dataset.maintenancePage];
                link.hidden = Boolean(offline && !currentWalletIsAdmin);
            });
        }

        function renderMaintenanceView(pageId) {
            const title = document.getElementById('maintenance-view-title');
            const message = document.getElementById('maintenance-view-message');
            if (title) title.textContent = `${maintenancePageLabels[pageId] || 'This service'} is temporarily unavailable`;
            if (message) message.textContent = maintenanceMessage || 'This service is temporarily unavailable while we make updates.';
        }

        function switchAdminSection(panelId, destinationId = panelId) {
            const sections = [
                'admin-operations-panel',
                'admin-support-inbox-panel',
                'admin-creators-panel',
                'admin-battlepass-panel',
                'admin-education-panel',
                'admin-maintenance-panel'
            ];
            if (!sections.includes(panelId)) return;
            sections.forEach(id => {
                const selected = id === panelId;
                const panel = document.getElementById(id);
                if (panel) panel.hidden = !selected;
            });
            document.querySelectorAll('[data-admin-destination]').forEach(button => {
                const selected = button.dataset.adminDestination === destinationId;
                button.classList.toggle('active', selected);
                if (selected) button.setAttribute('aria-current', 'page');
                else button.removeAttribute('aria-current');
            });
            document.querySelector(`[data-admin-destination="${destinationId}"]`)
                ?.closest('details')?.setAttribute('open', '');
            if (panelId === 'admin-creators-panel') {
                loadAdminCreatorApplications();
                loadAdminPromoManagement();
                loadAdminBusinessDevelopment();
            }
            if (panelId === 'admin-support-inbox-panel') loadAdminTickets();
            if (panelId === 'admin-battlepass-panel') loadAdminBattlePass();
            if (panelId === 'admin-education-panel') loadAdminEducationAttempts();
            if (panelId === 'admin-maintenance-panel') loadAdminMaintenanceSettings();
        }

        function switchAdminDestination(destinationId) {
            const target = document.getElementById(destinationId);
            if (!target) return;
            if (destinationId === 'staffActivityView') {
                switchView(destinationId);
                return;
            }
            const panel = target.classList.contains('admin-section-panel')
                ? target
                : target.closest('.admin-section-panel');
            if (!panel) return;
            switchAdminSection(panel.id, destinationId);
            if (target !== panel) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            } else {
                document.getElementById('adminView')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }

        function handleAdminMenuClick(event) {
            const button = event.target.closest('[data-admin-destination]');
            if (!button) return;
            button.closest('details')?.setAttribute('open', '');
            switchAdminDestination(button.dataset.adminDestination);
        }

        const adminMenuBadgeCounts = {};

        function setAdminMenuBadge(id, count) {
            const value = Number.isFinite(Number(count)) ? Math.max(0, Math.floor(Number(count))) : 0;
            adminMenuBadgeCounts[id] = value;
            const badge = document.getElementById(id);
            if (badge) {
                badge.textContent = value > 99 ? '99+' : String(value);
                badge.hidden = value === 0;
                badge.setAttribute('aria-hidden', 'true');
                const owner = badge.closest('button, summary');
                const label = owner?.querySelector('strong')?.textContent.trim() ||
                    owner?.firstChild?.textContent?.trim() || 'Admin menu';
                if (owner && value > 0) owner.setAttribute('aria-label', `${label}, ${value} item${value === 1 ? '' : 's'} need attention`);
                else owner?.removeAttribute('aria-label');
            }
            const groups = {
                'admin-menu-badge-money': ['admin-menu-badge-payouts', 'admin-menu-badge-hedging'],
                'admin-menu-badge-support': ['admin-menu-badge-inbox', 'admin-menu-badge-reviews'],
                'admin-menu-badge-growth': ['admin-menu-badge-applications', 'admin-menu-badge-promo-requests']
            };
            for (const [groupId, childIds] of Object.entries(groups)) {
                const groupCount = childIds.reduce((total, childId) => total + (adminMenuBadgeCounts[childId] || 0), 0);
                const groupBadge = document.getElementById(groupId);
                if (!groupBadge) continue;
                groupBadge.textContent = groupCount > 99 ? '99+' : String(groupCount);
                groupBadge.hidden = groupCount === 0;
                groupBadge.setAttribute('aria-hidden', 'true');
                const summary = groupBadge.closest('summary');
                const label = summary?.firstChild?.textContent?.trim() || 'Admin group';
                if (summary && groupCount > 0) summary.setAttribute('aria-label', `${label}, ${groupCount} item${groupCount === 1 ? '' : 's'} need attention`);
                else summary?.removeAttribute('aria-label');
            }
        }

        function setSupportStaffWorkspace(enabled) {
            const supportNav = document.getElementById('support-nav-item');
            const supportView = document.getElementById('supportStaffView');
            if (supportNav) supportNav.hidden = !enabled;
            if (supportView) supportView.hidden = !enabled;
            const adminNav = document.getElementById('admin-nav-item');
            if (adminNav) adminNav.style.display = currentWalletIsAdmin ? 'inline-block' : 'none';
            const consoleAdminNav = document.getElementById('console-admin-nav-item');
            const consoleSupportNav = document.getElementById('console-support-nav-item');
            if (consoleAdminNav) consoleAdminNav.hidden = !currentWalletIsAdmin;
            if (consoleSupportNav) consoleSupportNav.hidden = !enabled;
        }

        function setBusinessDevelopmentWorkspace(enabled) {
            const nav = document.getElementById('business-development-nav-item');
            const view = document.getElementById('businessDevelopmentView');
            if (nav) nav.hidden = !enabled;
            if (view) view.hidden = !enabled;
            const shiftAvailability = document.getElementById('bd-shift-availability-card');
            if (shiftAvailability) shiftAvailability.hidden = currentWalletIsBusinessDevelopmentIntern;
            const adminNav = document.getElementById('admin-nav-item');
            const supportNav = document.getElementById('support-nav-item');
            if (adminNav) adminNav.style.display = currentWalletIsAdmin ? 'inline-block' : 'none';
            if (supportNav) supportNav.hidden = !currentWalletIsSupport;
            const consoleAdminNav = document.getElementById('console-admin-nav-item');
            const consoleSupportNav = document.getElementById('console-support-nav-item');
            const consoleBusinessDevelopmentNav = document.getElementById('console-business-development-nav-item');
            if (consoleAdminNav) consoleAdminNav.hidden = !currentWalletIsAdmin;
            if (consoleSupportNav) consoleSupportNav.hidden = !currentWalletIsSupport;
            if (consoleBusinessDevelopmentNav) consoleBusinessDevelopmentNav.hidden = !enabled;
        }

        function setCustomStaffWorkspace(role) {
            currentCustomStaffRole = role && Array.isArray(role.views) ? role : null;
            const enabled = Boolean(currentCustomStaffRole);
            document.body.classList.toggle('custom-staff-mode', enabled);
            const views = new Set(currentCustomStaffRole?.views || []);
            const canOpenSupport = enabled
                ? views.has('support_tickets') || views.has('support_reviews')
                : currentWalletIsSupport;
            const canOpenBusinessDevelopment = enabled
                ? views.has('business_development')
                : currentWalletIsBusinessDevelopment;
            const supportNav = document.getElementById('support-nav-item');
            const supportView = document.getElementById('supportStaffView');
            const businessDevelopmentNav = document.getElementById('business-development-nav-item');
            const businessDevelopmentView = document.getElementById('businessDevelopmentView');
            const staffActivityNav = document.getElementById('staff-activity-nav-item');
            const staffActivityView = document.getElementById('staffActivityView');
            const consoleSupportNav = document.getElementById('console-support-nav-item');
            const consoleBusinessDevelopmentNav = document.getElementById('console-business-development-nav-item');
            const consoleStaffActivityNav = document.getElementById('console-staff-activity-nav-item');
            if (supportNav) supportNav.hidden = !canOpenSupport;
            if (supportView) supportView.hidden = !canOpenSupport;
            if (businessDevelopmentNav) businessDevelopmentNav.hidden = !canOpenBusinessDevelopment;
            if (businessDevelopmentView) businessDevelopmentView.hidden = !canOpenBusinessDevelopment;
            if (staffActivityNav) staffActivityNav.hidden = !(enabled && views.has('staff_activity')) && !currentWalletIsAdmin;
            if (staffActivityView) staffActivityView.hidden = !(enabled && views.has('staff_activity')) && !currentWalletIsAdmin;
            if (consoleSupportNav) consoleSupportNav.hidden = !canOpenSupport;
            if (consoleBusinessDevelopmentNav) consoleBusinessDevelopmentNav.hidden = !canOpenBusinessDevelopment;
            if (consoleStaffActivityNav) consoleStaffActivityNav.hidden = !(enabled && views.has('staff_activity')) && !currentWalletIsAdmin;
            const ticketsTab = document.getElementById('support-staff-tickets-tab');
            const reviewsTab = document.getElementById('support-staff-reviews-tab');
            const ticketsPanel = document.getElementById('support-staff-tickets-panel');
            const reviewsPanel = document.getElementById('support-staff-reviews-panel');
            if (ticketsTab) ticketsTab.hidden = enabled && !views.has('support_tickets');
            if (reviewsTab) reviewsTab.hidden = enabled && !views.has('support_reviews');
            if (ticketsPanel && (!enabled || views.has('support_tickets'))) ticketsPanel.hidden = false;
            if (reviewsPanel && (!enabled || views.has('support_reviews'))) reviewsPanel.hidden = false;
            const adminNav = document.getElementById('admin-nav-item');
            if (adminNav) adminNav.style.display = currentWalletIsAdmin ? 'inline-block' : 'none';
            const consoleAdminNav = document.getElementById('console-admin-nav-item');
            if (consoleAdminNav) consoleAdminNav.hidden = !currentWalletIsAdmin;
        }

        function setStaffShiftWorkspace(enabled, canReviewActivity) {
            const banner = document.getElementById('staff-shift-banner');
            const activityNav = document.getElementById('staff-activity-nav-item');
            const activityView = document.getElementById('staffActivityView');
            const consoleActivityNav = document.getElementById('console-staff-activity-nav-item');
            const showActivity = Boolean(currentWalletIsAdmin || canReviewActivity);
            if (banner) banner.hidden = !enabled;
            if (activityNav) activityNav.hidden = !showActivity;
            if (activityView) activityView.hidden = !showActivity;
            if (consoleActivityNav) consoleActivityNav.hidden = !showActivity;
            if (enabled) {
                loadCurrentStaffShift();
                loadStaffCalendar();
                if (!staffShiftHeartbeatTimer) {
                    registerStaffShiftInteractions();
                    staffShiftHeartbeatTimer = setInterval(() => {
                        checkStaffInactivityReminder();
                        sendStaffShiftHeartbeat();
                    }, 30000);
                }
            } else {
                clearInterval(staffShiftHeartbeatTimer);
                staffShiftHeartbeatTimer = null;
                staffShiftState = null;
            }
        }

        function setupStaffShiftControls() {
            const startButton = document.getElementById('staff-shift-start');
            const endButton = document.getElementById('staff-shift-end');
            const presenceButton = document.getElementById('staff-shift-presence');
            const bdStartButton = document.getElementById('bd-staff-shift-start');
            const bdEndButton = document.getElementById('bd-staff-shift-end');
            const bdPresenceButton = document.getElementById('bd-staff-shift-presence');
            const dialog = document.getElementById('staff-shift-start-dialog');
            const checkbox = document.getElementById('staff-shift-agreement-checkbox');
            const acceptButton = document.getElementById('staff-shift-agreement-submit');
            startButton?.addEventListener('click', () => {
                const feedback = document.getElementById('staff-shift-start-feedback');
                if (feedback) feedback.textContent = '';
                if (checkbox) checkbox.checked = false;
                if (acceptButton) acceptButton.disabled = true;
                dialog?.showModal();
            });
            bdStartButton?.addEventListener('click', () => startButton?.click());
            bdEndButton?.addEventListener('click', () => endButton?.click());
            bdPresenceButton?.addEventListener('click', () => presenceButton?.click());
            document.getElementById('bd-open-shift-calendar')?.addEventListener('click', () => {
                const calendar = document.getElementById('staff-daily-calendar');
                if (!calendar) return;
                calendar.open = true;
                calendar.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
            checkbox?.addEventListener('change', () => {
                if (acceptButton) acceptButton.disabled = !checkbox.checked;
            });
            acceptButton?.addEventListener('click', async () => {
                const feedback = document.getElementById('staff-shift-start-feedback');
                try {
                    acceptButton.disabled = true;
                    const response = await walletFetch('/api/staff/shift/start', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            accepted: checkbox?.checked === true,
                            agreement_version: staffShiftAgreementVersion
                        })
                    });
                    const data = await response.json();
                    if (!response.ok) throw new Error(data.error || 'Unable to start your shift.');
                    dialog?.close();
                    staffShiftState = data.shift;
                    renderStaffShiftBanner({ shift: data.shift, minimum_active_percent: data.shift?.target_active_percent });
                    await loadCurrentStaffShift();
                } catch (error) {
                    if (feedback) feedback.textContent = error.message;
                } finally {
                    if (acceptButton) acceptButton.disabled = !checkbox?.checked;
                }
            });
            endButton?.addEventListener('click', async () => {
                const feedback = document.getElementById('staff-shift-start-feedback');
                try {
                    const response = await walletFetch('/api/staff/shift/end', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ active: getStaffInAppActivityState() })
                    });
                    const data = await response.json();
                    if (!response.ok) {
                        if (data.shift) renderStaffShiftBanner({ shift: data.shift });
                        throw new Error(data.error || 'Unable to end your shift.');
                    }
                    await loadCurrentStaffShift();
                    if (feedback) feedback.textContent = 'Shift ended.';
                    showStaffShiftToast('Shift ended. Your activity has been finalized.');
                } catch (error) {
                    if (feedback) feedback.textContent = error.message;
                    showStaffShiftToast(error.message);
                }
            });
            presenceButton?.addEventListener('click', async () => {
                const nextPresence = staffShiftState?.presence_status === 'ON_BREAK' ? 'WORKING' : 'ON_BREAK';
                try {
                    const response = await walletFetch('/api/staff/shift/presence', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ presence_status: nextPresence })
                    });
                    const data = await response.json();
                    if (!response.ok) throw new Error(data.error || 'Unable to update work status.');
                    staffShiftState = data.shift;
                    renderStaffShiftBanner({ shift: data.shift });
                    showStaffShiftToast(nextPresence === 'ON_BREAK' ? 'Your status is now On break.' : 'Your status is now Working.');
                } catch (error) {
                    const feedback = document.getElementById('staff-shift-start-feedback');
                    if (feedback) feedback.textContent = error.message;
                }
            });
            document.getElementById('staff-shift-pending-notes')?.addEventListener('submit', async event => {
                const form = event.target.closest('[data-staff-hour-note]');
                if (!form) return;
                event.preventDefault();
                const feedback = document.getElementById('staff-shift-start-feedback');
                const submit = form.querySelector('button[type="submit"]');
                try {
                    submit.disabled = true;
                    const response = await walletFetch('/api/staff/shift/justify', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            hour_index: Number(form.dataset.hourIndex),
                            justification: form.querySelector('textarea')?.value || ''
                        })
                    });
                    const data = await response.json();
                    if (!response.ok) throw new Error(data.error || 'Unable to save the hourly note.');
                    staffShiftState = data.shift;
                    renderStaffShiftBanner({ shift: data.shift });
                    if (feedback) feedback.textContent = 'Hourly explanation saved.';
                } catch (error) {
                    if (feedback) feedback.textContent = error.message;
                } finally {
                    if (submit) submit.disabled = false;
                }
            });
            document.getElementById('staff-calendar-previous')?.addEventListener('click', () => changeStaffCalendarMonth(-1));
            document.getElementById('staff-calendar-next')?.addEventListener('click', () => changeStaffCalendarMonth(1));
            document.getElementById('staff-work-calendar-grid')?.addEventListener('click', event => {
                const dayButton = event.target.closest('[data-staff-calendar-day]');
                if (!dayButton) return;
                staffCalendarSelectedDay = dayButton.dataset.staffCalendarDay;
                renderStaffCalendar(staffCalendarData, 'staff');
            });
            document.getElementById('staff-daily-entry-form')?.addEventListener('submit', async event => {
                event.preventDefault();
                const feedback = document.getElementById('staff-daily-entry-feedback');
                const selectedDate = staffCalendarSelectedDay;
                const entryType = document.getElementById('staff-daily-entry-type')?.value;
                const body = document.getElementById('staff-daily-entry-body')?.value.trim();
                try {
                    const response = await walletFetch('/api/staff/shift/daily-entry', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ day: selectedDate, entry_type: entryType, body })
                    });
                    const data = await response.json();
                    if (!response.ok) throw new Error(data.error || 'Unable to add this work entry.');
                    document.getElementById('staff-daily-entry-body').value = '';
                    if (feedback) feedback.textContent = entryType === 'TASK' ? 'Follow-up task added to your calendar.' : 'Work entry added.';
                    await loadStaffCalendar();
                } catch (error) {
                    if (feedback) feedback.textContent = error.message;
                }
            });
        }

        let staffShiftAgreementVersion = '';
        let staffShiftLastEncouragementBand = '';
        let staffShiftLastEncouragementAt = 0;
        let staffShiftLastSalesEncouragement = '';
        let staffShiftLastSalesEncouragementAt = 0;

        function registerStaffShiftInteractions() {
            if (staffShiftInteractionHandlerRegistered) return;
            staffShiftInteractionHandlerRegistered = true;
            const markInteraction = () => {
                lastStaffInAppInteractionAt = Date.now();
                staffInactiveReminderShown = false;
            };
            ['pointerdown', 'keydown', 'click', 'scroll', 'touchstart'].forEach(eventName =>
                document.addEventListener(eventName, markInteraction, { passive: true, capture: true })
            );
            document.addEventListener('visibilitychange', () => {
                if (document.visibilityState !== 'visible') sendStaffShiftHeartbeat();
                else {
                    markInteraction();
                    sendStaffShiftHeartbeat();
                }
            });
        }

        function getStaffInAppActivityState() {
            return document.visibilityState === 'visible' &&
                Date.now() - lastStaffInAppInteractionAt <= 5 * 60 * 1000;
        }

        function showStaffShiftToast(message) {
            const toast = document.getElementById('staff-shift-toast');
            if (!toast) return;
            toast.textContent = message;
            toast.hidden = false;
            window.clearTimeout(toast.hideTimer);
            toast.hideTimer = window.setTimeout(() => { toast.hidden = true; }, 10000);
        }

        function checkStaffInactivityReminder() {
            if (!staffShiftState || staffShiftState.presence_status === 'ON_BREAK' ||
                staffInactiveReminderShown || Date.now() - lastStaffInAppInteractionAt <= 5 * 60 * 1000) return;
            staffInactiveReminderShown = true;
            showStaffShiftToast('You have been inactive in Blastrr for over 5 minutes. If you are away from work, please mark your status as On break.');
        }

        async function sendStaffShiftHeartbeat() {
            if (!staffShiftState || staffShiftHeartbeatInProgress || !walletSessionToken) return;
            staffShiftHeartbeatInProgress = true;
            try {
                const response = await walletFetch('/api/staff/shift/heartbeat', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ active: getStaffInAppActivityState() })
                });
                const data = await response.json();
                if (!response.ok) {
                    if (data.staff_shift_required) {
                        staffShiftState = null;
                        await loadCurrentStaffShift();
                        return;
                    }
                    if (response.status !== 409) throw new Error(data.error || 'Unable to record activity.');
                    return loadCurrentStaffShift();
                }
                staffShiftState = data.shift;
                renderStaffShiftBanner({ ...staffShiftDashboardData, shift: data.shift });
            } catch (error) {
                console.error('Unable to record staff shift activity:', error);
            } finally {
                staffShiftHeartbeatInProgress = false;
            }
        }

        async function loadCurrentStaffShift() {
            if (!walletSessionToken || !(currentWalletIsSupport || currentWalletIsBusinessDevelopment || currentCustomStaffRole)) return;
            try {
                const response = await walletFetch('/api/staff/shift/current');
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to load current shift.');
                staffShiftAgreementVersion = data.agreement_version;
                staffShiftState = data.shift;
                staffShiftDashboardData = data;
                renderStaffShiftBanner(data);
            } catch (error) {
                const status = document.getElementById('staff-shift-status');
                if (status) status.textContent = error.message;
                console.error('Unable to load staff shift:', error);
            }
        }

        function formatStaffDuration(seconds) {
            const total = Math.max(0, Math.floor(Number(seconds) || 0));
            const hours = Math.floor(total / 3600);
            const minutes = Math.floor((total % 3600) / 60);
            return hours ? `${hours}h ${minutes}m` : `${minutes}m`;
        }

        function maybeShowStaffEncouragement(shift) {
            if (shift?.presence_status === 'ON_BREAK') return;
            const percent = Number(shift?.active_percent);
            if (!Number.isFinite(percent)) return;
            const target = Number(shift.target_active_percent);
            const difference = percent - target;
            const band = difference <= 0 ? (difference >= -10 ? 'slightly-behind' : 'below-target') : difference >= 5 ? 'ahead' : 'on-target';
            const now = Date.now();
            if (band === 'on-target' || (band === staffShiftLastEncouragementBand && now - staffShiftLastEncouragementAt < 15 * 60 * 1000)) return;
            staffShiftLastEncouragementBand = band;
            staffShiftLastEncouragementAt = now;
            const message = band === 'ahead'
                ? 'Your in-app activity time is ahead of target—nice momentum. Remember this is a time indicator, not a measure of work quality.'
                : band === 'slightly-behind'
                    ? 'You are a little behind your activity-time target. Check the hourly meter; if a completed hour is below target, add context when prompted.'
                    : 'Your in-app activity time is below target. Take a look at the hourly meter and add context for any completed hour below target.';
            showStaffShiftToast(message);
        }

        function renderStaffShiftBanner(data) {
            const shift = data.shift;
            const status = document.getElementById('staff-shift-status');
            const bdStatus = document.getElementById('bd-staff-shift-status');
            const startButton = document.getElementById('staff-shift-start');
            const presenceButton = document.getElementById('staff-shift-presence');
            const endButton = document.getElementById('staff-shift-end');
            const bdStartButton = document.getElementById('bd-staff-shift-start');
            const bdPresenceButton = document.getElementById('bd-staff-shift-presence');
            const bdEndButton = document.getElementById('bd-staff-shift-end');
            const metrics = document.getElementById('staff-shift-metrics');
            const hourMeter = document.getElementById('staff-shift-hour-meter');
            const pendingNotes = document.getElementById('staff-shift-pending-notes');
            if (!metrics || !status || !startButton || !presenceButton || !endButton || !hourMeter || !pendingNotes) return;
            const periods = data.periods || {};
            const active = Boolean(shift);
            status.textContent = active
                ? `${shift.presence_status === 'ON_BREAK' ? 'On break' : 'Working'} · Shift started ${new Date(Number(shift.started_at)).toLocaleString()} · target ${Number(shift.target_active_percent)}%`
                : 'No active shift — start one before using your staff workspace.';
            if (bdStatus) bdStatus.textContent = status.textContent;
            startButton.hidden = active;
            presenceButton.hidden = !active;
            presenceButton.textContent = shift?.presence_status === 'ON_BREAK' ? 'Resume working' : 'Mark as on break';
            endButton.hidden = !active;
            if (bdStartButton) bdStartButton.hidden = active;
            if (bdPresenceButton) {
                bdPresenceButton.hidden = !active;
                bdPresenceButton.textContent = presenceButton.textContent;
            }
            if (bdEndButton) bdEndButton.hidden = !active;
            const shiftDurationSeconds = active
                ? Math.max(Number(shift.total_seconds) || 0, Math.floor((Date.now() - Number(shift.started_at)) / 1000))
                : 0;
            const metric = (label, value) => `<article class="staff-shift-metric"><span>${escapeHTML(label)}</span><strong>${escapeHTML(value)}</strong></article>`;
            const metricValues = [
                metric('Logged in this shift', active ? formatStaffDuration(shiftDurationSeconds) : 'Not started'),
                metric('Active time · this shift', active ? formatStaffDuration(shift.active_seconds) : '—'),
                metric('Inactive time · this shift', active ? formatStaffDuration(shift.inactive_seconds) : '—'),
                metric('Activity rating · this shift', active && shift.active_percent !== null ? `${shift.active_percent}%` : '—'),
                metric('Activity · last 7 days', periods.last_7_days?.active_percent === null || periods.last_7_days?.active_percent === undefined
                    ? '—'
                    : `${periods.last_7_days.active_percent}% · ${formatStaffDuration(periods.last_7_days.active_seconds)} active / ${formatStaffDuration(periods.last_7_days.inactive_seconds)} inactive`),
                metric('Activity · last 30 days', periods.last_30_days?.active_percent === null || periods.last_30_days?.active_percent === undefined
                    ? '—'
                    : `${periods.last_30_days.active_percent}% · ${formatStaffDuration(periods.last_30_days.active_seconds)} active / ${formatStaffDuration(periods.last_30_days.inactive_seconds)} inactive`)
            ];
            const sales = data.sales || staffShiftDashboardData?.sales;
            if (sales) {
                const salesValue = metric => `${Number(metric?.count) || 0} sales · ${Number(metric?.value_usdt || 0).toFixed(2)} USDT`;
                metricValues.push(
                    thisMetric('Confirmed sales · today', salesValue(sales.daily)),
                    thisMetric('Confirmed sales · 7 days', salesValue(sales.weekly)),
                    thisMetric('Confirmed sales · 30 days', salesValue(sales.monthly)),
                    thisMetric('Confirmed sales · all time', salesValue(sales.all_time)),
                    thisMetric('Weekly sales trend', getStaffSalesTrend(sales.weekly, sales.prior_week)),
                    thisMetric('30-day sales trend', getStaffSalesTrend(sales.monthly, sales.prior_month))
                );
            }
            metrics.innerHTML = metricValues.join('');
            if (active) {
                const elapsedMs = Math.max(0, Date.now() - Number(shift.started_at));
                const currentHourIndex = Math.floor(elapsedMs / (60 * 60 * 1000));
                const hour = (shift.hours || []).find(item => Number(item.hour_index) === currentHourIndex);
                const hourActive = Number(hour?.active_seconds) || 0;
                const hourInactive = Number(hour?.inactive_seconds) || 0;
                const hourTotal = hourActive + hourInactive;
                const hourPercent = hour?.active_percent;
                const width = Number.isFinite(Number(hourPercent)) ? Math.max(0, Math.min(100, Number(hourPercent))) : 0;
                hourMeter.hidden = false;
                hourMeter.innerHTML = `
                    <div class="staff-shift-heading"><strong>Current hour activity: ${hourPercent === null || hourPercent === undefined ? 'Collecting activity' : `${hourPercent}%`}</strong><span class="support-note">${formatStaffDuration(hourActive)} active · ${formatStaffDuration(hourInactive)} inactive · target ${Number(shift.target_active_percent)}%</span></div>
                    <div class="staff-shift-meter-track" role="meter" aria-label="Current hour active time" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${width}"><span class="staff-shift-meter-fill ${width < Number(shift.target_active_percent) ? 'below-target' : ''}" style="width:${width}%"></span></div>`;
                const pending = shift.pending_hour_notes || [];
                pendingNotes.innerHTML = pending.map(item => `
                    <form class="staff-hour-note-form" data-staff-hour-note data-hour-index="${Number(item.hour_index)}">
                        <strong>Hour ${Number(item.hour_index) + 1} was below the ${Number(shift.target_active_percent)}% activity-time target.</strong>
                        <label for="staff-hour-note-${Number(item.hour_index)}">Add a brief note explaining this hour (10–1000 characters).</label>
                        <textarea id="staff-hour-note-${Number(item.hour_index)}" minlength="10" maxlength="1000" required></textarea>
                        <button class="btn-wallet" type="submit">Save explanation</button>
                    </form>`).join('');
                maybeShowStaffEncouragement(shift);
                if (sales) maybeShowStaffSalesEncouragement(sales);
            } else {
                hourMeter.hidden = true;
                hourMeter.innerHTML = '';
                pendingNotes.innerHTML = '';
                staffShiftLastEncouragementBand = '';
            }

            function thisMetric(label, value) {
                return `<article class="staff-shift-metric"><span>${escapeHTML(label)}</span><strong>${escapeHTML(value)}</strong></article>`;
            }

            function maybeShowStaffSalesEncouragement(sales) {
                const dailyAhead = Number(sales.daily?.value_usdt) > Number(sales.prior_7_day_daily_average_usdt) &&
                    Number(sales.daily?.count) > 0;
                const weeklyAhead = Number(sales.weekly?.value_usdt) > Number(sales.prior_week?.value_usdt) &&
                    Number(sales.weekly?.count) > 0;
                const monthlyAhead = Number(sales.monthly?.value_usdt) > Number(sales.prior_month?.value_usdt) &&
                    Number(sales.monthly?.count) > 0;
                const weeklyBehind = Number(sales.prior_week?.count) > 0 &&
                    Number(sales.weekly?.value_usdt) < Number(sales.prior_week?.value_usdt);
                const monthlyBehind = Number(sales.prior_month?.count) > 0 &&
                    Number(sales.monthly?.value_usdt) < Number(sales.prior_month?.value_usdt);
                const band = monthlyAhead ? 'monthly-ahead'
                    : weeklyAhead ? 'weekly-ahead'
                        : dailyAhead ? 'daily-ahead'
                            : monthlyBehind ? 'monthly-behind'
                                : weeklyBehind ? 'weekly-behind'
                                    : '';
                if (!band) {
                    staffShiftLastSalesEncouragement = '';
                    return;
                }
                const now = Date.now();
                if (band === staffShiftLastSalesEncouragement && now - staffShiftLastSalesEncouragementAt < 30 * 60 * 1000) return;
                staffShiftLastSalesEncouragement = band;
                staffShiftLastSalesEncouragementAt = now;
                const [period, direction] = band.split('-');
                showStaffShiftToast(direction === 'ahead'
                    ? `Your ${period} confirmed sales are ahead of the previous period. Great work building your creator network—keep recording follow-ups and focusing on quality partnerships.`
                    : `Your ${period} confirmed sales are below the previous period. Review planned follow-ups and keep building creator relationships; this is a trend comparison, not a configured sales quota.`);
            }

            function getStaffSalesTrend(current, previous) {
                const currentValue = Number(current?.value_usdt) || 0;
                const previousValue = Number(previous?.value_usdt) || 0;
                if (!Number(previous?.count)) return currentValue ? 'First recorded sales' : 'No prior sales';
                if (currentValue > previousValue) return 'Ahead of previous period';
                if (currentValue < previousValue) return 'Behind previous period';
                return 'Even with previous period';
            }
        }

        function setupStaffActivityReviewControls() {
            const targetForm = document.getElementById('staff-activity-target-form');
            if (targetForm) targetForm.hidden = !currentWalletIsAdmin;
            document.getElementById('staff-activity-refresh')?.addEventListener('click', loadStaffActivityReview);
            document.getElementById('staff-activity-days')?.addEventListener('change', loadStaffActivityReview);
            document.getElementById('staff-activity-employee')?.addEventListener('change', loadStaffActivityReview);
            targetForm?.addEventListener('submit', async event => {
                event.preventDefault();
                const feedback = document.getElementById('staff-activity-feedback');
                const targetForm = document.getElementById('staff-activity-target-form');
                if (targetForm) targetForm.hidden = !currentWalletIsAdmin;
                try {
                    const response = await walletFetch('/api/admin/staff-shifts/settings', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            minimum_active_percent: Number(document.getElementById('staff-activity-target')?.value)
                        })
                    });
                    const result = await response.json();
                    if (!response.ok) throw new Error(result.error || 'Unable to save activity target.');
                    if (feedback) feedback.textContent = `Target saved at ${result.minimum_active_percent}%. New shifts will use this target.`;
                    await loadStaffActivityReview();
                } catch (error) {
                    if (feedback) feedback.textContent = error.message;
                }
            });
            document.getElementById('staff-review-calendar-previous')?.addEventListener('click', () => {
                staffReviewCalendarMonth = shiftStaffCalendarMonth(staffReviewCalendarMonth, -1);
                staffReviewCalendarSelectedDay = '';
                loadStaffReviewCalendar();
            });
            document.getElementById('staff-review-calendar-next')?.addEventListener('click', () => {
                staffReviewCalendarMonth = shiftStaffCalendarMonth(staffReviewCalendarMonth, 1);
                staffReviewCalendarSelectedDay = '';
                loadStaffReviewCalendar();
            });
            document.getElementById('staff-review-calendar-grid')?.addEventListener('click', event => {
                const dayButton = event.target.closest('[data-staff-calendar-day]');
                if (!dayButton) return;
                staffReviewCalendarSelectedDay = dayButton.dataset.staffCalendarDay;
                renderStaffCalendar(staffReviewCalendarData, 'review');
            });
        }

        async function loadStaffActivityReview() {
            if (!currentWalletCanReviewStaffActivity || !walletSessionToken) return;
            const shiftsContainer = document.getElementById('staff-activity-shifts');
            const eventsContainer = document.getElementById('staff-activity-events');
            const feedback = document.getElementById('staff-activity-feedback');
            const days = document.getElementById('staff-activity-days')?.value || '14';
            const wallet = document.getElementById('staff-activity-employee')?.value || '';
            try {
                const query = new URLSearchParams({ days });
                if (wallet) query.set('wallet', wallet);
                const response = await walletFetch(`/api/admin/staff-shifts?${query}`);
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to load staff activity.');
                const targetInput = document.getElementById('staff-activity-target');
                if (targetInput && currentWalletIsAdmin) targetInput.value = String(data.minimum_active_percent);
                const employeeSelect = document.getElementById('staff-activity-employee');
                if (employeeSelect) {
                    const selectedWallet = employeeSelect.value;
                    const employees = new Map();
                    [...(data.shifts || []).map(item => item.wallet_address), ...(data.events || []).map(item => item.wallet_address)]
                        .forEach(address => employees.set(address.toLowerCase(), address));
                    employeeSelect.innerHTML = '<option value="">All employees</option>' +
                        [...employees.values()].map(address =>
                            `<option value="${escapeHTML(address)}">${escapeHTML(address)}</option>`
                        ).join('');
                    if ([...employeeSelect.options].some(option => option.value.toLowerCase() === selectedWallet.toLowerCase())) {
                        employeeSelect.value = selectedWallet;
                    }
                }
                shiftsContainer.innerHTML = data.shifts?.length ? data.shifts.map(shift => `
                    <article class="staff-activity-shift-card">
                        <div class="staff-shift-heading">
                            <strong>${escapeHTML(shift.wallet_address)} · ${escapeHTML(shift.staff_role)}</strong>
                            <span class="support-note">${new Date(Number(shift.started_at)).toLocaleString()}${shift.ended_at ? ` – ${new Date(Number(shift.ended_at)).toLocaleString()}` : ' · Active now'}</span>
                        </div>
                        <div class="staff-shift-metrics">
                            <article class="staff-shift-metric"><span>Active / inactive</span><strong>${formatStaffDuration(shift.active_seconds)} / ${formatStaffDuration(shift.inactive_seconds)}</strong></article>
                            <article class="staff-shift-metric"><span>Shift activity / target</span><strong>${shift.active_percent === null ? '—' : `${shift.active_percent}%`} / ${Number(shift.target_active_percent)}%</strong></article>
                            <article class="staff-shift-metric"><span>Agreement acknowledged</span><strong>${new Date(Number(shift.agreement_accepted_at)).toLocaleString()}</strong></article>
                        </div>
                        ${(shift.hours || []).map(hour => `
                            <div class="support-ticket-card">
                                <div><strong>Hour ${Number(hour.hour_index) + 1}: ${hour.active_percent === null ? 'No recorded time' : `${hour.active_percent}% active`}</strong>
                                <p class="support-ticket-meta">${formatStaffDuration(hour.active_seconds)} active · ${formatStaffDuration(hour.inactive_seconds)} inactive</p>
                                ${hour.justification ? `<p class="support-ticket-meta">Employee note: ${escapeHTML(hour.justification)}</p>` : hour.below_target ? '<p class="support-ticket-meta">No explanation submitted.</p>' : ''}</div>
                            </div>`).join('')}
                    </article>`).join('') : '<p class="account-chart-empty">No staff shifts in this period.</p>';
                eventsContainer.innerHTML = data.events?.length ? data.events.map(item => `
                    <li class="admin-operations-event staff-activity-event">
                        <span>${new Date(Number(item.created_at)).toLocaleString()}</span>
                        <div><strong>${escapeHTML(item.wallet_address)} · ${escapeHTML(item.staff_role)}</strong><small>${escapeHTML(item.action)}</small></div>
                        <span>${item.response_status === null ? 'Recorded' : `HTTP ${Number(item.response_status)}`}</span>
                    </li>`).join('') : '<li class="account-chart-empty">No recorded staff actions in this period.</li>';
                if (feedback) feedback.textContent = '';
                await loadStaffReviewCalendar();
            } catch (error) {
                if (shiftsContainer) shiftsContainer.innerHTML = `<p class="support-feedback">${escapeHTML(error.message)}</p>`;
                if (feedback) feedback.textContent = error.message;
            }
        }

        async function loadStaffReviewCalendar() {
            const card = document.getElementById('staff-review-calendar-card');
            const wallet = document.getElementById('staff-activity-employee')?.value || '';
            if (!card || !currentWalletCanReviewStaffActivity || !wallet) {
                if (card) card.hidden = true;
                return;
            }
            card.hidden = false;
            const bounds = getStaffCalendarBounds(staffReviewCalendarMonth);
            const query = new URLSearchParams({
                wallet,
                month: staffCalendarMonthKey(staffReviewCalendarMonth),
                start_at: String(bounds.startAt),
                end_at: String(bounds.endAt)
            });
            try {
                const response = await walletFetch(`/api/admin/staff-shifts/calendar?${query}`);
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to load employee calendar.');
                staffReviewCalendarData = data;
                if (!staffReviewCalendarSelectedDay) staffReviewCalendarSelectedDay = staffCalendarDayKey(new Date());
                renderStaffCalendar(data, 'review');
            } catch (error) {
                const grid = document.getElementById('staff-review-calendar-grid');
                if (grid) grid.innerHTML = `<p class="support-feedback">${escapeHTML(error.message)}</p>`;
            }
        }

        function staffCalendarMonthKey(date) {
            return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
        }

        function staffCalendarDayKey(date) {
            return date.toISOString().slice(0, 10);
        }

        function getStaffCalendarBounds(date) {
            const startAt = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1);
            const endAt = Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1);
            return { startAt, endAt };
        }

        function shiftStaffCalendarMonth(date, amount) {
            return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + amount, 1));
        }

        async function loadStaffCalendar() {
            if (!walletSessionToken || !(currentWalletIsSupport || currentWalletIsBusinessDevelopment || currentCustomStaffRole)) return;
            const bounds = getStaffCalendarBounds(staffCalendarMonth);
            const query = new URLSearchParams({
                month: staffCalendarMonthKey(staffCalendarMonth),
                start_at: String(bounds.startAt),
                end_at: String(bounds.endAt)
            });
            try {
                const response = await walletFetch(`/api/staff/shift/calendar?${query}`);
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to load your work calendar.');
                staffCalendarData = data;
                if (!staffCalendarSelectedDay) staffCalendarSelectedDay = staffCalendarDayKey(new Date());
                renderStaffCalendar(data, 'staff');
            } catch (error) {
                const grid = document.getElementById('staff-work-calendar-grid');
                if (grid) grid.innerHTML = `<p class="account-chart-empty">${escapeHTML(error.message)}</p>`;
            }
        }

        function changeStaffCalendarMonth(amount) {
            staffCalendarMonth = shiftStaffCalendarMonth(staffCalendarMonth, amount);
            staffCalendarSelectedDay = '';
            loadStaffCalendar();
        }

        function getStaffCalendarDailyStats(data, month) {
            const daily = new Map();
            const ensureDay = key => {
                if (!daily.has(key)) daily.set(key, { active: 0, inactive: 0, target: 65, entries: [] });
                return daily.get(key);
            };
            for (const shift of data?.shifts || []) {
                for (const hour of shift.hours || []) {
                    const timestamp = Number(shift.started_at) + Number(hour.hour_index) * 60 * 60 * 1000;
                    const dayKey = staffCalendarDayKey(new Date(timestamp));
                    if (!dayKey.startsWith(month)) continue;
                    const day = ensureDay(dayKey);
                    day.active += Number(hour.active_seconds) || 0;
                    day.inactive += Number(hour.inactive_seconds) || 0;
                    day.target = Number(shift.target_active_percent) || day.target;
                }
            }
            for (const entry of data?.entries || []) ensureDay(entry.day).entries.push(entry);
            return daily;
        }

        function renderStaffCalendar(data, mode) {
            if (!data) return;
            const isReview = mode === 'review';
            const date = isReview ? staffReviewCalendarMonth : staffCalendarMonth;
            const selectedDay = isReview ? staffReviewCalendarSelectedDay : staffCalendarSelectedDay;
            const monthKey = staffCalendarMonthKey(date);
            const grid = document.getElementById(isReview ? 'staff-review-calendar-grid' : 'staff-work-calendar-grid');
            const monthLabel = document.getElementById(isReview ? 'staff-review-calendar-month' : 'staff-calendar-month');
            const summary = document.getElementById(isReview ? 'staff-review-calendar-summary' : 'staff-calendar-summary');
            if (!grid || !monthLabel) return;
            monthLabel.textContent = date.toLocaleDateString(undefined, { month: 'long', year: 'numeric', timeZone: 'UTC' });
            const daily = getStaffCalendarDailyStats(data, monthKey);
            const dayCount = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
            const offset = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1)).getUTCDay();
            const today = staffCalendarDayKey(new Date());
            const dayEntries = [...daily.values()];
            const trackedDays = dayEntries.filter(item => item.active + item.inactive > 0);
            const activeTotal = trackedDays.reduce((sum, item) => sum + item.active, 0);
            const inactiveTotal = trackedDays.reduce((sum, item) => sum + item.inactive, 0);
            const totalRecorded = activeTotal + inactiveTotal;
            const targetDays = trackedDays.filter(item =>
                item.active + item.inactive > 0 && item.active / (item.active + item.inactive) * 100 >= item.target
            ).length;
            const plannedTasks = (data.entries || []).filter(entry => entry.entry_type === 'TASK' && entry.day >= today).length;
            if (summary) {
                const makeMetric = (label, value) =>
                    `<article class="staff-shift-metric"><span>${escapeHTML(label)}</span><strong>${escapeHTML(value)}</strong></article>`;
                summary.innerHTML = [
                    makeMetric('Days with recorded activity', String(trackedDays.length)),
                    makeMetric('Active / inactive time', `${formatStaffDuration(activeTotal)} / ${formatStaffDuration(inactiveTotal)}`),
                    makeMetric('Average active time', totalRecorded ? `${Math.round(activeTotal / totalRecorded * 1000) / 10}%` : '—'),
                    makeMetric('Days meeting target', `${targetDays} / ${trackedDays.length}`),
                    makeMetric('Upcoming follow-ups', String(plannedTasks))
                ].join('');
            }
            const cells = [];
            for (let blank = 0; blank < offset; blank++) cells.push('<span class="account-calendar-blank"></span>');
            for (let dayNumber = 1; dayNumber <= dayCount; dayNumber++) {
                const dayKey = `${monthKey}-${String(dayNumber).padStart(2, '0')}`;
                const stats = daily.get(dayKey);
                const total = (stats?.active || 0) + (stats?.inactive || 0);
                const percent = total ? Math.round((stats.active / total) * 100) : null;
                const isFuture = dayKey > today;
                const isSelected = dayKey === selectedDay;
                const marker = stats?.entries?.length
                    ? `${stats.entries.length} ${stats.entries.length === 1 ? 'entry' : 'entries'}`
                    : isFuture ? 'Plan a task' : 'No entries';
                cells.push(`
                    <button class="account-calendar-day staff-work-calendar-day ${isFuture ? 'is-future' : ''} ${isSelected ? 'is-selected' : ''} ${stats?.entries?.length ? 'has-journal' : ''}" type="button"
                        data-staff-calendar-day="${dayKey}"
                        aria-label="${dayKey}: ${percent === null ? 'no activity time' : `${percent}% active`}, ${marker}">
                        <span class="account-calendar-day-number">${dayNumber}</span>
                        <strong class="account-calendar-profit">${percent === null ? (isFuture ? 'Future' : '—') : `${percent}%`}</strong>
                        <span class="account-calendar-trade-count">${total ? `${formatStaffDuration(stats.active)} active` : isFuture ? 'Upcoming' : 'No activity'}</span>
                        ${stats?.entries?.length ? `<span class="account-calendar-journal-indicator">${stats.entries.length} note/task</span>` : ''}
                    </button>`);
            }
            grid.innerHTML = cells.join('');
            const selected = selectedDay || (monthKey === today.slice(0, 7) ? today : `${monthKey}-01`);
            if (isReview) {
                staffReviewCalendarSelectedDay = selected;
                renderStaffReviewCalendarDay(daily.get(selected), selected);
            } else {
                staffCalendarSelectedDay = selected;
                renderStaffOwnCalendarDay(daily.get(selected), selected, isReview);
            }
        }

        function renderStaffOwnCalendarDay(stats, day) {
            const details = document.getElementById('staff-work-day-editor');
            const title = document.getElementById('staff-work-day-title');
            const statsText = document.getElementById('staff-work-day-stats');
            const entries = document.getElementById('staff-work-day-entries');
            const form = document.getElementById('staff-daily-entry-form');
            const typeSelect = document.getElementById('staff-daily-entry-type');
            const today = staffCalendarDayKey(new Date());
            const isFuture = day > today;
            if (title) title.textContent = `${new Date(`${day}T00:00:00Z`).toLocaleDateString(undefined, { dateStyle: 'full', timeZone: 'UTC' })} · ${isFuture ? 'Planned day' : 'Daily details'}`;
            if (statsText) {
                const active = Number(stats?.active) || 0;
                const inactive = Number(stats?.inactive) || 0;
                const total = active + inactive;
                statsText.textContent = total
                    ? `${Math.round(active / total * 1000) / 10}% active · ${formatStaffDuration(active)} active · ${formatStaffDuration(inactive)} inactive · target ${Number(stats.target)}%`
                    : isFuture ? 'No activity yet. Add a task or follow-up for this date.' : 'No shift activity recorded for this day.';
            }
            if (entries) entries.innerHTML = stats?.entries?.length ? stats.entries.map(entry => `
                <article class="support-ticket-card">
                    <div><strong>${entry.entry_type === 'TASK' ? 'Task / follow-up' : entry.entry_type === 'ACTION' ? 'Completed action' : 'Work note'}</strong>
                    <p class="support-ticket-meta">${new Date(Number(entry.created_at)).toLocaleString()}</p>
                    <p>${escapeHTML(entry.body)}</p></div>
                </article>`).join('') : '<p class="account-chart-empty">No notes or tasks for this day yet.</p>';
            if (typeSelect) {
                typeSelect.querySelectorAll('option').forEach(option => {
                    option.disabled = isFuture ? option.value !== 'TASK' : option.value === 'TASK';
                });
                if (isFuture) typeSelect.value = 'TASK';
                else if (typeSelect.value === 'TASK') typeSelect.value = 'NOTE';
            }
            if (form) form.dataset.selectedDay = day;
            if (details) details.open = true;
        }

        function renderStaffReviewCalendarDay(stats, day) {
            const container = document.getElementById('staff-review-calendar-day');
            if (!container) return;
            const active = Number(stats?.active) || 0;
            const inactive = Number(stats?.inactive) || 0;
            const total = active + inactive;
            const isFuture = day > staffCalendarDayKey(new Date());
            container.innerHTML = `
                <details open class="staff-work-day-editor">
                    <summary>${new Date(`${day}T00:00:00Z`).toLocaleDateString(undefined, { dateStyle: 'full', timeZone: 'UTC' })} · ${isFuture ? 'Planned day' : 'Daily details'}</summary>
                    <p class="account-journal-help">${total ? `${Math.round(active / total * 1000) / 10}% active · ${formatStaffDuration(active)} active · ${formatStaffDuration(inactive)} inactive · target ${Number(stats.target)}%` : 'No activity time recorded for this day.'}</p>
                    ${(stats?.entries || []).length ? stats.entries.map(entry => `
                        <article class="support-ticket-card"><div><strong>${entry.entry_type === 'TASK' ? 'Task / follow-up' : entry.entry_type === 'ACTION' ? 'Completed action' : 'Work note'}</strong>
                        <p class="support-ticket-meta">${new Date(Number(entry.created_at)).toLocaleString()}</p><p>${escapeHTML(entry.body)}</p></div></article>`).join('') : '<p class="account-chart-empty">No daily notes or tasks.</p>'}
                </details>`;
        }

        function switchSupportStaffSection(section) {
            if (!['tickets', 'reviews'].includes(section)) return;
            if (currentCustomStaffRole && !currentCustomStaffRole.views.includes(`support_${section}`)) {
                section = currentCustomStaffRole.views.includes('support_tickets') ? 'tickets' : 'reviews';
            }
            const ticketsSelected = section === 'tickets';
            const ticketsPanel = document.getElementById('support-staff-tickets-panel');
            const reviewsPanel = document.getElementById('support-staff-reviews-panel');
            const ticketsTab = document.getElementById('support-staff-tickets-tab');
            const reviewsTab = document.getElementById('support-staff-reviews-tab');
            if (ticketsPanel) ticketsPanel.hidden = !ticketsSelected;
            if (reviewsPanel) reviewsPanel.hidden = ticketsSelected;
            ticketsTab?.classList.toggle('active', ticketsSelected);
            reviewsTab?.classList.toggle('active', !ticketsSelected);
            ticketsTab?.setAttribute('aria-selected', String(ticketsSelected));
            reviewsTab?.setAttribute('aria-selected', String(!ticketsSelected));
            if (ticketsSelected) loadSupportStaffTickets();
            else loadSupportStaffReviews();
        }

        function switchProfileSection(panelId) {
            const sections = [
                ['profile-referrals-panel', 'profile-referrals-tab'],
                ['profile-promo-panel', 'profile-promo-tab'],
                ['profile-creator-panel', 'profile-creator-tab'],
                ['profile-business-development-panel', 'profile-business-development-tab'],
                ['profile-support-panel', 'profile-support-tab'],
                ['profile-reviews-panel', 'profile-reviews-tab'],
                ['profile-achievements-panel', 'profile-achievements-tab']
            ];
            if (profileOnboardingPending && panelId !== 'profile-referrals-panel') return;
            if (!sections.some(([id]) => id === panelId)) return;
            sections.forEach(([id, tabId]) => {
                const selected = id === panelId;
                const panel = document.getElementById(id);
                const tab = document.getElementById(tabId);
                if (panel) panel.hidden = !selected;
                tab?.classList.toggle('active', selected);
                tab?.setAttribute('aria-selected', String(selected));
            });
            if (panelId === 'profile-support-panel' && connectedWallet) loadUserTickets(connectedWallet);
            if (panelId === 'profile-business-development-panel' && connectedWallet) loadCreatorBusinessDevelopmentWorkspace();
            if (['profile-referrals-panel', 'profile-promo-panel'].includes(panelId) && connectedWallet) {
                loadReferralTransactions(connectedWallet);
            }
            if (panelId === 'profile-achievements-panel' && connectedWallet) loadWithdrawalCertificates();
        }

        function getCreatorOnboardingInviteCode() {
            const code = new URLSearchParams(window.location.search).get('bd')?.trim().toUpperCase() || '';
            return /^BD-[A-F0-9]{16}$/.test(code) ? code : '';
        }

        function openCreatorOnboardingFromInvite(navigate = false) {
            if (!getCreatorOnboardingInviteCode()) return false;
            if (navigate) {
                switchView('profileView');
                switchProfileSection('profile-creator-panel');
            }
            const intro = document.getElementById('creator-application-intro');
            const form = document.getElementById('creator-application-form');
            const startButton = document.getElementById('creator-application-start');
            if (intro) intro.hidden = true;
            if (startButton) startButton.hidden = true;
            if (form) form.hidden = false;
            return true;
        }

        function battlePassLevelForXp(xp) {
            return Math.min(12, Math.floor(Math.max(0, Number(xp) || 0) / 10000));
        }

        function compactBattlePassXp(xp) {
            const value = Math.max(0, Number(xp) || 0);
            return value >= 1000 ? `${Math.floor(value / 1000)}k` : String(value);
        }

        function setBattlePassAvatar(container, imageUrl, username) {
            if (!container) return;
            container.replaceChildren();
            const fallback = document.createElement('span');
            fallback.textContent = (username || 'B').charAt(0).toUpperCase();
            container.append(fallback);
            const defaultImageUrl = '/favicon.png';
            const image = document.createElement('img');
            image.src = imageUrl || defaultImageUrl;
            image.alt = imageUrl ? `${username || 'Trader'} profile` : 'Blastrr';
            image.addEventListener('error', () => {
                if (imageUrl) {
                    imageUrl = '';
                    image.src = defaultImageUrl;
                    image.alt = 'Blastrr';
                    const feedback = document.getElementById('battlepass-profile-feedback');
                    if (feedback) feedback.textContent = 'The saved image could not be loaded. Showing the Blastrr default image instead.';
                } else {
                    image.remove();
                }
            });
            container.append(image);
        }

        function validateBattlePassImageUrl(imageUrl) {
            return new Promise((resolve, reject) => {
                const image = new Image();
                const timeout = setTimeout(() => {
                    image.src = '';
                    reject(new Error('The image took too long to load. Check the direct image URL and try again.'));
                }, 15000);
                image.onload = () => {
                    clearTimeout(timeout);
                    if (image.naturalWidth > 0) resolve();
                    else reject(new Error('That URL did not load a usable image. Use the direct image address, not a Google Images results page.'));
                };
                image.onerror = () => {
                    clearTimeout(timeout);
                    reject(new Error('That URL did not load as an image. Open the image itself and copy its direct image address, not the Google Images page URL.'));
                };
                image.referrerPolicy = 'strict-origin-when-cross-origin';
                image.src = imageUrl;
            });
        }

        async function loadBattlePass() {
            const note = document.getElementById('battlepass-wallet-note');
            if (!connectedWallet) {
                if (note) note.textContent = 'Connect your wallet to view your XP, points, tasks, and level titles.';
                return;
            }
            if (note) note.textContent = 'Loading your BlastrrPass...';
            try {
                const response = await walletFetch(`/api/battlepass?wallet=${encodeURIComponent(connectedWallet)}`);
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to load your BlastrrPass.');
                battlePassProfile = data.profile;
                battlePassTasks = data.tasks || [];
                battlePassLevels = data.levels || [];
                const [packsResponse, vaultResponse] = await Promise.all([
                    walletFetch('/api/battlepass/packs'),
                    walletFetch('/api/battlepass/vault')
                ]);
                const [packsData, vaultData] = await Promise.all([packsResponse.json(), vaultResponse.json()]);
                if (!packsResponse.ok) throw new Error(packsData.error || 'Unable to load Battle Pass packs.');
                if (!vaultResponse.ok) throw new Error(vaultData.error || 'Unable to load your reward vault.');
                battlePassPacks = packsData.packs || [];
                battlePassProfile.points = Number(packsData.points ?? battlePassProfile.points);
                battlePassVault = {
                    rewards: vaultData.rewards || [],
                    certificates: vaultData.certificates || [],
                    promotional_packs: vaultData.promotional_packs || []
                };
                if (note) note.textContent = '';
                renderBattlePass();
            } catch (error) {
                console.error(error);
                if (note) note.textContent = error.message || 'Unable to load your BlastrrPass.';
            }
        }

        function renderBattlePass() {
            if (!battlePassProfile) return;
            const profileCard = document.getElementById('battlepass-profile-card');
            const profileForm = document.getElementById('battlepass-profile-form');
            const username = battlePassProfile.username || connectedWallet || 'Trader';
            const shareButton = document.getElementById('battlepass-share');
            const xp = Number(battlePassProfile.xp || 0);
            const points = Number(battlePassProfile.points || 0);
            const level = Number(battlePassProfile.level ?? battlePassLevelForXp(xp));
            const rank = level ? `Level ${level}` : 'Unranked';
            if (profileCard) profileCard.hidden = false;
            if (profileForm) profileForm.hidden = false;
            if (shareButton) {
                shareButton.disabled = !battlePassProfile.username;
                shareButton.title = battlePassProfile.username ? '' : 'Set up a profile username before sharing.';
            }
            document.getElementById('battlepass-username').textContent = `@${username}`;
            document.getElementById('battlepass-rank').textContent = rank;
            document.getElementById('battlepass-title').textContent = battlePassProfile.title || 'No title claimed';
            document.getElementById('battlepass-xp').textContent = xp.toLocaleString();
            document.getElementById('battlepass-points').textContent = points.toLocaleString();
            const progressLabel = document.getElementById('battlepass-progress-label');
            const withinLevel = Math.min(10000, Math.max(0, xp - level * 10000));
            if (progressLabel) {
                progressLabel.textContent = level >= 12
                    ? `${xp.toLocaleString()} XP · max level`
                    : `${withinLevel.toLocaleString()} / 10,000 XP to Level ${level + 1}`;
            }
            const segments = document.getElementById('battlepass-level-segments');
            if (segments) {
                segments.innerHTML = Array.from({ length: 12 }, (_, index) => {
                    const earnedFraction = index < level ? 1 : index === level && level < 12 ? withinLevel / 10000 : 0;
                    return `<span class="battlepass-level-segment"><i style="width:${earnedFraction * 100}%"></i></span>`;
                }).join('');
                segments.setAttribute('aria-label', `${level} levels completed, ${withinLevel.toLocaleString()} of 10,000 XP toward the next level`);
            }
            const imageInput = document.getElementById('battlepass-profile-image');
            if (imageInput && document.activeElement !== imageInput) imageInput.value = battlePassProfile.profile_image_url || '';
            setBattlePassAvatar(document.getElementById('battlepass-avatar-wrap'), battlePassProfile.profile_image_url, username);
            setBattlePassAvatar(document.getElementById('profile-battlepass-avatar'), battlePassProfile.profile_image_url, username);
            renderBattlePassTasks();
            renderBattlePassLevels();
            renderBattlePassShop();
            renderBattlePassVault();
            selectBattlePassTab(battlePassActiveTab);
        }

        const BATTLE_PASS_PACK_SPRITE = '/images/battlepass/packs/reward-pack-sprite.svg';
        const BATTLE_PASS_PACK_ARTWORK = Object.freeze({
            paper: { symbol: 'paper-pack', viewBox: '100 70 320 460', accent: '#cbd5e1' },
            wood: { symbol: 'wood-pack', viewBox: '590 70 320 460', accent: '#d7aa7d' },
            copper: { symbol: 'copper-pack', viewBox: '1080 70 320 460', accent: '#f0a36c' },
            bronze: { symbol: 'bronze-pack', viewBox: '100 670 320 460', accent: '#e4a17b' },
            iron: { symbol: 'iron-pack', viewBox: '590 670 320 460', accent: '#aeb8c6' },
            steel: { symbol: 'steel-pack', viewBox: '1080 670 320 460', accent: '#d5e0ed' },
            titanium: { symbol: 'titanium-pack', viewBox: '100 1270 320 460', accent: '#a9d8e8' },
            silver: { symbol: 'silver-pack', viewBox: '590 1270 320 460', accent: '#e3e7ed' },
            gold: { symbol: 'gold-pack', viewBox: '1080 1270 320 460', accent: '#ffe7a0' }
        });

        function getBattlePassPackArtwork(packName) {
            const tierName = String(packName || '').trim().replace(/\s+pack$/i, '').toLowerCase();
            return BATTLE_PASS_PACK_ARTWORK[tierName] || null;
        }

        function renderBattlePassPackArt(pack) {
            const artwork = getBattlePassPackArtwork(pack.name);
            return artwork
                ? `<svg class="battlepass-pack-art" viewBox="${artwork.viewBox}" aria-hidden="true" focusable="false"><use href="${BATTLE_PASS_PACK_SPRITE}#${artwork.symbol}"></use></svg>`
                : `<span class="battlepass-pack-fallback-mark" aria-hidden="true">✦</span><strong>${escapeHTML(pack.name)}</strong>`;
        }

        function renderBattlePassShop() {
            const container = document.getElementById('battlepass-pack-shop');
            const points = document.getElementById('battlepass-shop-points');
            const result = document.getElementById('battlepass-pack-reveal');
            if (!container) return;
            if (points) points.textContent = Number(battlePassProfile?.points || 0).toLocaleString();
            if (!battlePassPacks.length) {
                container.innerHTML = '<p class="account-chart-empty">No reward packs are available yet.</p>';
                battlePassSelectedPackId = null;
                return;
            }
            if (!battlePassPacks.some(pack => Number(pack.id) === Number(battlePassSelectedPackId))) {
                battlePassSelectedPackId = Number(battlePassPacks[0].id);
            }
            const selectedPack = battlePassPacks.find(pack => Number(pack.id) === Number(battlePassSelectedPackId)) || battlePassPacks[0];
            const selectedArtwork = getBattlePassPackArtwork(selectedPack.name);
            const pointBalance = Number(battlePassProfile?.points || 0);
            const selector = battlePassPacks.map(pack => {
                const selected = Number(pack.id) === Number(selectedPack.id);
                const outOfStock = Boolean(pack.out_of_stock);
                const artwork = getBattlePassPackArtwork(pack.name);
                return `<button class="battlepass-pack-selector-item${selected ? ' is-selected' : ''}${outOfStock ? ' is-out-of-stock' : ''}"
                    type="button" aria-pressed="${selected}" data-select-pack="${Number(pack.id)}" style="--pack-accent: ${artwork?.accent || '#a78bfa'}">
                    <span class="battlepass-pack-selector-art" aria-hidden="true">${renderBattlePassPackArt(pack)}</span>
                    <strong>${escapeHTML(pack.name)}</strong>
                    <small>${Number(pack.points_cost).toLocaleString()} points${outOfStock ? ' · sold out' : ''}</small>
                </button>`;
            }).join('');
            const selectedOutOfStock = Boolean(selectedPack.out_of_stock);
            const rewards = (selectedPack.rewards || []).map(reward => `
                <li><span class="battlepass-pack-reward-name">${escapeHTML(reward.name)}</span><strong>${Number(reward.odds).toLocaleString()}%</strong></li>
            `).join('');
            const detail = `
                <article class="battlepass-pack-detail${selectedOutOfStock ? ' is-out-of-stock' : ''}" data-pack-card="${Number(selectedPack.id)}" style="--pack-accent: ${selectedArtwork?.accent || '#a78bfa'}">
                    <div class="battlepass-pack-detail-art battlepass-pack-graphic" aria-hidden="true">${renderBattlePassPackArt(selectedPack)}</div>
                    <div class="battlepass-pack-copy">
                        <div class="battlepass-pack-heading">
                            <span class="battlepass-pack-eyebrow">Blastrr reward series · selected tier</span>
                            <h3>${escapeHTML(selectedPack.name)} Pack</h3>
                        </div>
                        <p class="battlepass-pack-description">A sealed reward, opened instantly. One item is drawn from this pack’s reward pool.</p>
                        <section class="battlepass-pack-odds" aria-label="Potential pulls">
                            <div class="battlepass-pack-odds-heading">
                                <div><h4>Potential pulls</h4><p>Rewards are awarded automatically</p></div>
                                <span>${Number(selectedPack.odds_total || 0).toLocaleString()}% total odds</span>
                            </div>
                            <ul>${rewards || '<li><span class="battlepass-pack-reward-name">Reward pool unavailable</span><strong>—</strong></li>'}</ul>
                        </section>
                        <div class="battlepass-pack-purchase">
                            <div class="battlepass-pack-price">
                                <span>Pack price</span>
                                <strong>${Number(selectedPack.points_cost).toLocaleString()} <small>points</small></strong>
                                <small>Balance: ${pointBalance.toLocaleString()} points</small>
                            </div>
                        ${selectedOutOfStock
                            ? `<span class="battlepass-out-of-stock" role="status">Out of stock</span>`
                            : `<button class="battlepass-pack-open" type="button" data-open-pack="${Number(selectedPack.id)}" ${pointBalance < Number(selectedPack.points_cost) ? 'disabled' : ''}>${pointBalance < Number(selectedPack.points_cost) ? 'Not enough points' : 'Buy & open pack'}</button>`}
                        </div>
                    </div>
                </article>`;
            container.innerHTML = `
                <div class="battlepass-pack-layout">
                    <div class="battlepass-pack-selector" role="group" aria-label="Choose a reward pack">${selector}</div>
                    ${detail}
                </div>`;
            container.onclick = event => {
                const selectorItem = event.target.closest('[data-select-pack]');
                if (selectorItem) {
                    const selectedPackId = Number(selectorItem.dataset.selectPack);
                    battlePassSelectedPackId = selectedPackId;
                    renderBattlePassShop();
                    container.querySelector(`[data-select-pack="${selectedPackId}"]`)?.focus({ preventScroll: true });
                    return;
                }
                const button = event.target.closest('[data-open-pack]');
                if (button && !button.disabled) openBattlePassPack(button);
            };
            if (result) {
                if (!lastPackReveal) {
                    result.replaceChildren();
                } else {
                    const reward = lastPackReveal.opening;
                    const copy = document.createElement('p');
                    copy.className = 'battlepass-pack-reveal-copy';
                    copy.textContent = `${lastPackReveal.pack_name}: ${reward.reward_name} — ${reward.reward_description}`;
                    result.replaceChildren(copy);
                    if (reward.reward_type === 'ACCOUNT') {
                        const detail = document.createElement('p');
                        detail.textContent = `${reward.quantity} account${reward.quantity === 1 ? '' : 's'} automatically allocated to your account.`;
                        result.append(detail);
                    } else if (reward.reward_type === 'DISCOUNT') {
                        const detail = document.createElement('p');
                        detail.textContent = `${lastPackReveal.certificates.length} single-use discount certificate${lastPackReveal.certificates.length === 1 ? '' : 's'} added to your vault.`;
                        result.append(detail);
                    } else if (reward.xp_awarded || reward.points_awarded) {
                        const detail = document.createElement('p');
                        detail.textContent = `Credited instantly: ${Number(reward.xp_awarded).toLocaleString()} XP and ${Number(reward.points_awarded).toLocaleString()} points.`;
                        result.append(detail);
                    }
                }
            }
        }

        function renderBattlePassVault() {
            const container = document.getElementById('battlepass-vault-rewards');
            const certificates = document.getElementById('battlepass-vault-certificates');
            const promotionalPacks = document.getElementById('battlepass-vault-promotional-packs');
            if (promotionalPacks) {
                promotionalPacks.innerHTML = battlePassVault.promotional_packs.length
                    ? battlePassVault.promotional_packs.map(pack => {
                        return `<article class="battlepass-vault-card battlepass-promotional-pack-card" data-promotional-pack-card="${escapeHTML(pack.id)}">
                            <div class="battlepass-pack-graphic" aria-hidden="true">${renderBattlePassPackArt({ name: pack.pack_name })}</div>
                            <div><strong>${escapeHTML(pack.pack_name)} Pack</strong><small>Promotional pack · received ${new Date(pack.created_at).toLocaleString()}</small></div>
                            <button class="battlepass-pack-open" type="button" data-open-promotional-pack="${escapeHTML(pack.id)}">Rip pack</button>
                        </article>`;
                    }).join('')
                    : '<p class="account-chart-empty">No unopened promotional packs.</p>';
                promotionalPacks.onclick = event => {
                    const button = event.target.closest('[data-open-promotional-pack]');
                    if (button && !button.disabled) openBattlePassPromotionalPack(button);
                };
            }
            if (container) {
                container.innerHTML = battlePassVault.rewards.length ? battlePassVault.rewards.map(reward => {
                    const details = reward.reward_type === 'ACCOUNT'
                        ? `${Number(reward.quantity)} account${Number(reward.quantity) === 1 ? '' : 's'} automatically allocated${reward.account_plan_name ? ` · ${escapeHTML(reward.account_plan_name)}` : ''}`
                        : reward.reward_type === 'DISCOUNT'
                            ? `${Number(reward.certificate_count)} discount certificate${Number(reward.certificate_count) === 1 ? '' : 's'} issued`
                            : `${Number(reward.xp_awarded).toLocaleString()} XP · ${Number(reward.points_awarded).toLocaleString()} points credited`;
                    return `<article class="battlepass-vault-card">
                        <div><strong>${escapeHTML(reward.reward_name)}</strong><small>${escapeHTML(reward.pack_name)} Pack · ${new Date(reward.created_at).toLocaleString()}</small></div>
                        <p>${escapeHTML(reward.reward_description)}</p>
                        <span>${details}</span>
                    </article>`;
                }).join('') : '<p class="account-chart-empty">Your reward history will appear here after you open a pack.</p>';
            }
            if (certificates) {
                certificates.innerHTML = battlePassVault.certificates.length ? battlePassVault.certificates.map(certificate => `
                    <article class="battlepass-certificate-card">
                        <div><strong>${Number(certificate.discount_pct)}% account discount</strong>
                            <small>${escapeHTML(certificate.eligible_plan_name || 'Any active account type')} · single use · wallet-bound</small></div>
                        <p>${escapeHTML(certificate.reward_description || '')}</p>
                        <code>${escapeHTML(certificate.code)}</code>
                        ${certificate.redeemed_at
                            ? '<span class="battlepass-certificate-used">Used</span>'
                            : `<button class="battlepass-task-action" type="button" data-use-certificate="${escapeHTML(certificate.code)}" data-certificate-plan="${certificate.eligible_plan_id == null ? '' : Number(certificate.eligible_plan_id)}">Use discount</button>`}
                    </article>
                `).join('') : '<p class="account-chart-empty">No unused discount certificates.</p>';
                certificates.onclick = event => {
                    const button = event.target.closest('[data-use-certificate]');
                    if (button) useBattlePassCertificate(button.dataset.useCertificate, button.dataset.certificatePlan);
                };
            }
        }

        async function openBattlePassPack(button) {
            const packCard = button.closest('[data-pack-card]');
            const pack = battlePassPacks.find(item => Number(item.id) === Number(button.dataset.openPack));
            if (!pack || !connectedWallet) return;
            button.disabled = true;
            button.textContent = 'Opening…';
            packCard?.querySelector('.battlepass-pack-graphic')?.classList.add('is-opening');
            if (packCard) packCard.setAttribute('aria-busy', 'true');
            const requestKey = window.crypto?.randomUUID
                ? window.crypto.randomUUID()
                : `${Date.now()}_${Math.random().toString(36).slice(2)}_${Math.random().toString(36).slice(2)}`;
            const requestStorageKey = `blastrr-pack-open:${getConnectedWalletOwnerKey()}:${pack.id}`;
            let stableRequestKey = requestKey;
            try {
                stableRequestKey = localStorage.getItem(requestStorageKey) || requestKey;
                localStorage.setItem(requestStorageKey, stableRequestKey);
            } catch (storageError) {
                console.warn('Unable to persist the pack-opening retry key:', storageError);
            }
            try {
                const [response] = await Promise.all([
                    walletFetch('/api/battlepass/packs/open', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ pack_id: Number(pack.id), request_key: stableRequestKey })
                    }),
                    window.matchMedia('(prefers-reduced-motion: reduce)').matches
                        ? Promise.resolve()
                        : new Promise(resolve => window.setTimeout(resolve, 900))
                ]);
                const data = await readApiJson(response, '/api/battlepass/packs/open');
                if (!response.ok) throw new Error(data.error || 'Unable to open this reward pack.');
                try {
                    localStorage.removeItem(requestStorageKey);
                } catch (storageError) {
                    console.warn('Unable to clear the completed pack-opening retry key:', storageError);
                }
                lastPackReveal = { ...data, pack_name: pack.name };
                battlePassActiveTab = 'shop';
                await loadBattlePass();
            } catch (error) {
                console.error(error);
                const feedback = document.getElementById('battlepass-shop-feedback');
                if (feedback) feedback.textContent = error.message || 'Unable to open this reward pack.';
                await loadBattlePass();
            } finally {
                if (packCard) packCard.removeAttribute('aria-busy');
            }
        }

        async function openBattlePassPromotionalPack(button) {
            const packCard = button.closest('[data-promotional-pack-card]');
            const feedback = document.getElementById('battlepass-vault-pack-feedback');
            const grantId = button.dataset.openPromotionalPack;
            if (!grantId || !connectedWallet) return;
            button.disabled = true;
            button.textContent = 'Opening…';
            packCard?.querySelector('.battlepass-pack-graphic')?.classList.add('is-opening');
            if (packCard) packCard.setAttribute('aria-busy', 'true');
            if (feedback) feedback.textContent = '';
            try {
                const [response] = await Promise.all([
                    walletFetch('/api/battlepass/promotional-packs/open', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ grant_id: grantId })
                    }),
                    window.matchMedia('(prefers-reduced-motion: reduce)').matches
                        ? Promise.resolve()
                        : new Promise(resolve => window.setTimeout(resolve, 900))
                ]);
                const data = await readApiJson(response, '/api/battlepass/promotional-packs/open');
                if (!response.ok) throw new Error(data.error || 'Unable to open this promotional pack.');
                await loadBattlePass();
                if (feedback) feedback.textContent = `${data.opening.reward_name}: ${data.opening.reward_description}`;
            } catch (error) {
                console.error(error);
                if (feedback) feedback.textContent = error.message || 'Unable to open this promotional pack.';
                await loadBattlePass();
            } finally {
                if (packCard) packCard.removeAttribute('aria-busy');
            }
        }

        async function useBattlePassCertificate(code, planId) {
            if (!connectedWallet) return;
            switchView('buyView');
            activePromoCode = code;
            activePromoDetails = null;
            const codeInput = document.getElementById('applied-promo');
            if (codeInput) codeInput.value = code;
            renderPlans();
            await applyPromo();
            const eligiblePlan = Number(planId);
            if (eligiblePlan) {
                document.getElementById(`plan-buy-${eligiblePlan}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }

        function renderBattlePassTasks() {
            const groups = {
                PURCHASES: document.getElementById('battlepass-purchases-tasks'),
                DAILY: document.getElementById('battlepass-daily-tasks'),
                WEEKLY: document.getElementById('battlepass-weekly-tasks'),
                MONTHLY: document.getElementById('battlepass-monthly-tasks'),
                ONCE: document.getElementById('battlepass-once-tasks')
            };
            Object.values(groups).forEach(container => { if (container) container.replaceChildren(); });
            for (const [cadence, container] of Object.entries(groups)) {
                if (!container) continue;
                const isPurchaseCategory = cadence === 'PURCHASES';
                const tasks = battlePassTasks.filter(task => isPurchaseCategory
                    ? ['PURCHASE_ANY', 'PURCHASE_PLAN'].includes(task.task_type)
                    : task.cadence === cadence && !['PURCHASE_ANY', 'PURCHASE_PLAN'].includes(task.task_type));
                const count = document.getElementById(`battlepass-${cadence.toLowerCase()}-count`);
                const steps = document.getElementById(`battlepass-${cadence.toLowerCase()}-progress`);
                if (count) {
                    const done = tasks.filter(task => task.claimed).length;
                    count.textContent = `${done} of ${tasks.length} done`;
                    if (steps) {
                        const segmentCount = Math.max(5, Math.min(10, tasks.length));
                        steps.innerHTML = Array.from({ length: segmentCount }, (_, index) =>
                            `<span class="${index < done ? 'is-complete' : ''}"></span>`
                        ).join('');
                    }
                }
                if (!tasks.length) {
                    container.innerHTML = isPurchaseCategory
                        ? '<p class="account-chart-empty">No purchase tasks are available.</p>'
                        : '<p class="account-chart-empty">No tasks in this period yet.</p>';
                    continue;
                }
                container.innerHTML = tasks.map(task => {
                    const url = typeof task.action_url === 'string' ? task.action_url : '';
                    const safeUrl = escapeHTML(url);
                    let xPostUrl = '';
                    try {
                        const parsedUrl = new URL(url);
                        if (['x.com', 'www.x.com', 'twitter.com', 'www.twitter.com'].includes(parsedUrl.hostname.toLowerCase()) &&
                            /^\/[^/]+\/status\/\d+/.test(parsedUrl.pathname)) xPostUrl = safeUrl;
                    } catch { /* Invalid action links are not rendered. */ }
                    const action = task.task_type === 'SOCIAL_CLICK' && url
                        ? `<a class="battlepass-task-action" href="${safeUrl}" target="_blank" rel="noopener noreferrer" data-task-link="${Number(task.id)}">${task.claimed ? 'Open task again' : 'Open task &amp; earn reward'}</a>`
                        : '';
                    const isJournalTask = ['JOURNAL_DAY', 'JOURNAL_WEEK', 'JOURNAL_MONTH'].includes(task.task_type);
                    const isPurchaseTask = ['PURCHASE_ANY', 'PURCHASE_PLAN'].includes(task.task_type);
                    const purchaseClaimCount = Number(task.eligible_purchase_count || 0);
                    const purchaseClaimLabel = purchaseClaimCount > 100
                        ? `Claim first 100 of ${purchaseClaimCount}`
                        : `Claim rewards (${purchaseClaimCount})`;
                    const state = task.task_type === 'PLATFORM_REVIEW'
                        ? task.claimed ? 'Earned once' : 'Automatically applied when you submit a review'
                        : isPurchaseTask && Number(task.eligible_purchase_count) > 0
                            ? `${Number(task.eligible_purchase_count)} account purchase${Number(task.eligible_purchase_count) === 1 ? '' : 's'} ready to claim`
                        : isPurchaseTask && Number(task.purchase_count) > 0
                            ? 'All eligible purchases claimed'
                        : isPurchaseTask
                            ? 'Make a new paid plan purchase to unlock'
                        : isJournalTask && !task.claimed && !task.eligible
                            ? `${Number(task.progress || 0)} of ${Number(task.progress_target || (task.task_type === 'JOURNAL_DAY' ? 1 : task.task_type === 'JOURNAL_WEEK' ? 5 : 0))} journal days`
                        : task.claimed ? 'Earned this period' : task.eligible ? 'Reward ready to claim' : 'Complete the activity to unlock';
                    const claimButton = !['SOCIAL_CLICK', 'PLATFORM_REVIEW'].includes(task.task_type) && !task.claimed
                        ? `<button class="btn-wallet" type="button" data-task-claim="${Number(task.id)}" ${task.eligible ? '' : 'disabled'}>${task.eligible ? isPurchaseTask ? purchaseClaimLabel : 'Claim reward' : 'Not ready'}</button>`
                        : '';
                    const reviewButton = task.task_type === 'PLATFORM_REVIEW' && !task.claimed
                        ? '<button class="battlepass-task-action" type="button" data-review-task>Write a review</button>'
                        : '';
                    const embed = xPostUrl
                        ? `<details class="battlepass-x-preview"><summary>Preview X post</summary><blockquote class="twitter-tweet"><a href="${xPostUrl}" target="_blank" rel="noopener noreferrer">View post on X</a></blockquote></details>`
                        : '';
                    const journalProgress = isJournalTask
                        ? `<div class="battlepass-journal-progress" role="progressbar" aria-label="Journal task progress" aria-valuemin="0" aria-valuemax="${Number(task.progress_target || (task.task_type === 'JOURNAL_DAY' ? 1 : task.task_type === 'JOURNAL_WEEK' ? 5 : 0))}" aria-valuenow="${Number(task.progress || 0)}"><i style="width:${Math.min(100, Number(task.progress || 0) / Number(task.progress_target || 1) * 100)}%"></i></div>`
                        : '';
                    return `<article class="battlepass-task dashboard-tile" data-battlepass-task="${Number(task.id)}">
                        <div class="battlepass-task-copy"><div class="battlepass-task-heading"><strong>${escapeHTML(task.title)}</strong>
                        <span class="battlepass-task-awards"><span><i class="battlepass-gem" aria-hidden="true">◆</i> +${Number(task.points_reward)}</span><span class="battlepass-award-divider"></span><span><i class="battlepass-xp-mark" aria-hidden="true">XP</i> +${Number(task.xp_reward).toLocaleString()}</span></span></div>
                        <p>${escapeHTML(task.description)}</p>${journalProgress}<div class="battlepass-task-action-row"><span class="battlepass-task-status ${task.claimed ? 'is-claimed' : task.eligible ? 'is-ready' : ''}">${state}</span>${embed}${action}${reviewButton}${claimButton}</div></div></article>`;
                }).join('');
                container.onclick = event => {
                    const button = event.target.closest('[data-task-claim]');
                    const link = event.target.closest('[data-task-link]');
                    const reviewLink = event.target.closest('[data-review-task]');
                    if (button && !button.disabled) claimBattlePassTask(button.dataset.taskClaim, button);
                    if (reviewLink) {
                        switchView('profileView');
                        switchProfileSection('profile-reviews-panel');
                    }
                    if (link && !link.closest('[data-battlepass-task]')?.querySelector('.battlepass-task-status.is-claimed')) {
                        claimBattlePassTask(link.dataset.taskLink);
                    }
                };
            }
            if (battlePassTasks.some(task => task.task_type === 'SOCIAL_CLICK' && /(?:x\.com|twitter\.com)\/[^/]+\/status\/\d+/i.test(task.action_url || ''))) {
                const embedScriptId = 'battlepass-x-embed-script';
                if (window.twttr?.widgets?.load) {
                    window.twttr.widgets.load(document.getElementById('battlepass-user-content'));
                } else if (!document.getElementById(embedScriptId)) {
                    const script = document.createElement('script');
                    script.id = embedScriptId;
                    script.async = true;
                    script.src = 'https://platform.twitter.com/widgets.js';
                    script.addEventListener('load', () => window.twttr?.widgets?.load?.(document.getElementById('battlepass-user-content')), { once: true });
                    document.head.append(script);
                }
            }
        }

        function renderBattlePassLevels() {
            const container = document.getElementById('battlepass-level-list');
            if (!container) return;
            const xpTotal = document.getElementById('battlepass-xp');
            if (xpTotal) xpTotal.textContent = Number(battlePassProfile?.xp || 0).toLocaleString();
            const readyLevels = battlePassLevels.filter(level => level.unlocked && !level.title_claimed);
            const readyTitle = document.getElementById('battlepass-ready-title');
            const readySummary = document.getElementById('battlepass-ready-summary');
            const claimAll = document.getElementById('battlepass-claim-all');
            if (readyTitle) readyTitle.textContent = readyLevels.length
                ? `${readyLevels.length} title${readyLevels.length === 1 ? '' : 's'} ready to claim`
                : 'No titles ready to claim';
            if (readySummary) readySummary.textContent = readyLevels.length
                ? 'Claim these titles for free; your points are not spent.'
                : 'Complete missions and purchases to earn XP and points.';
            if (claimAll) {
                claimAll.disabled = !readyLevels.length;
                claimAll.textContent = readyLevels.length ? `Claim all titles (${readyLevels.length})` : 'Claim all titles';
                claimAll.dataset.claimLevels = JSON.stringify(readyLevels.map(level => Number(level.level)));
            }
            container.innerHTML = battlePassLevels.map(level => {
                const unlocked = Boolean(level.unlocked);
                const claimed = Boolean(level.title_claimed);
                const button = claimed
                    ? ''
                    : `<button class="battlepass-task-action" type="button" data-claim-level="${Number(level.level)}" ${unlocked ? '' : 'disabled'}>${unlocked ? 'Claim title' : 'Locked'}</button>`;
                const status = claimed
                    ? 'Title claimed'
                    : unlocked ? 'Title unlocked · ready to claim' : `Unlock at ${Number(level.xp_required).toLocaleString()} XP`;
                return `<article class="battlepass-task dashboard-tile battlepass-reward-item">
                    <div class="battlepass-task-copy">
                        <div class="battlepass-task-heading">
                            <strong>Level ${Number(level.level)} · ${escapeHTML(level.title)}</strong>
                            <span class="battlepass-task-awards"><span><i class="battlepass-xp-mark" aria-hidden="true">XP</i> ${Number(level.xp_required).toLocaleString()}</span></span>
                        </div>
                        <div class="battlepass-task-action-row"><span class="battlepass-task-status ${claimed ? 'is-claimed' : unlocked ? 'is-ready' : ''}">${status}</span>${button}</div>
                    </div>
                </article>`;
            }).join('');
            container.onclick = event => {
                const claimButton = event.target.closest('[data-claim-level]');
                if (claimButton && !claimButton.disabled) claimBattlePassLevel(claimButton.dataset.claimLevel);
            };
        }

        function selectBattlePassTab(tabName) {
            const validTabs = ['missions', 'titles', 'shop', 'vault', 'leaderboard', 'profile'];
            if (!validTabs.includes(tabName)) return;
            battlePassActiveTab = tabName;
            document.querySelectorAll('#battlepass-user-content [data-battlepass-tab]').forEach(button => {
                const selected = button.dataset.battlepassTab === tabName;
                button.classList.toggle('active', selected);
                button.setAttribute('aria-selected', String(selected));
            });
            document.querySelectorAll('#battlepass-user-content [data-battlepass-panel]').forEach(panel => {
                const selected = panel.dataset.battlepassPanel === tabName;
                panel.hidden = !selected;
                panel.classList.toggle('active', selected);
            });
        }

        async function claimAllBattlePassTitles(button) {
            const levels = JSON.parse(button?.dataset.claimLevels || '[]');
            if (!levels.length) return;
            button.disabled = true;
            const feedback = document.getElementById('battlepass-reward-feedback');
            if (feedback) feedback.textContent = '';
            try {
                for (const level of levels) {
                    const response = await walletFetch('/api/battlepass/titles/claim', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ level })
                    });
                    const data = await response.json();
                    if (!response.ok) throw new Error(data.error || `Unable to claim level ${level}.`);
                }
                if (feedback) feedback.textContent = `${levels.length} title${levels.length === 1 ? '' : 's'} claimed.`;
                battlePassActiveTab = 'titles';
                await loadBattlePass();
            } catch (error) {
                console.error(error);
                if (feedback) feedback.textContent = error.message;
                await loadBattlePass();
            } finally {
                button.disabled = false;
            }
        }

        async function claimBattlePassTask(taskId, button) {
            if (!connectedWallet) return;
            if (button) button.disabled = true;
            try {
                const response = await walletFetch('/api/battlepass/tasks/claim', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ task_id: Number(taskId) })
                });
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to claim this task reward.');
                await loadBattlePass();
            } catch (error) {
                console.error(error);
                const note = document.getElementById('battlepass-wallet-note');
                if (note) note.textContent = error.message;
                if (button) button.disabled = false;
            }
        }

        async function claimBattlePassLevel(level) {
            const feedback = document.getElementById('battlepass-reward-feedback');
            if (feedback) feedback.textContent = '';
            try {
                const response = await walletFetch('/api/battlepass/titles/claim', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ level: Number(level) })
                });
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to claim this level title.');
                if (feedback) feedback.textContent = `Title claimed: ${data.title}.`;
                await loadBattlePass();
            } catch (error) {
                console.error(error);
                if (feedback) feedback.textContent = error.message;
            }
        }

        async function loadPublicBattlePassProfile(username) {
            const container = document.getElementById('battlepass-shared-profile');
            if (!container) return;
            container.hidden = false;
            container.textContent = 'Loading BlastrrPass profile...';
            try {
                const response = await fetch(`/api/battlepass/profile?username=${encodeURIComponent(username)}`);
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to load this public profile.');
                const profile = data.profile;
                const level = Number(profile.level || 0);
                const xp = Number(profile.xp || 0);
                const title = profile.title || 'No title claimed';
                const shareUrl = new URL(window.location.href);
                shareUrl.searchParams.set('passprofile', profile.username);
                container.innerHTML = `<div class="card-title">BlastrrPass profile</div>
                    <div class="battlepass-profile-card">
                        <div id="battlepass-public-avatar" class="battlepass-avatar-wrap"></div>
                        <div class="battlepass-profile-details"><strong>@${escapeHTML(profile.username)}</strong>
                        <span>${escapeHTML(title)}</span><span>${level ? `Level ${level}` : 'Unranked'}</span><span>${xp.toLocaleString()} XP (${compactBattlePassXp(xp)})</span></div>
                        <button class="btn-share-x" type="button" id="battlepass-public-share">Share profile on X</button>
                    </div>`;
                setBattlePassAvatar(document.getElementById('battlepass-public-avatar'), profile.profile_image_url, profile.username);
                document.getElementById('battlepass-public-share')?.addEventListener('click', () => {
                    const text = `I'm ${title} in BlastrrPass with ${xp.toLocaleString()} XP!`;
                    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl.toString())}`, '_blank', 'noopener,noreferrer');
                });
            } catch (error) {
                console.error(error);
                container.textContent = error.message;
            }
        }

        function shareBattlePassProfile() {
            if (!battlePassProfile?.username) return;
            const url = new URL(window.location.href);
            url.search = '';
            url.searchParams.set('passprofile', battlePassProfile.username);
            const level = battlePassLevelForXp(battlePassProfile.xp);
            const xp = Number(battlePassProfile.xp || 0);
            const title = battlePassProfile.title;
            const rank = title || (level ? `Level ${level}` : 'starting out');
            const text = `I'm ${rank} in BlastrrPass with ${xp.toLocaleString()} XP (${compactBattlePassXp(xp)})!`;
            window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url.toString())}`, '_blank', 'noopener,noreferrer');
        }

        async function saveBattlePassProfileImage(event) {
            event.preventDefault();
            const feedback = document.getElementById('battlepass-profile-feedback');
            const imageUrl = document.getElementById('battlepass-profile-image')?.value.trim() || '';
            if (feedback) feedback.textContent = '';
            try {
                if (imageUrl) await validateBattlePassImageUrl(imageUrl);
                const response = await walletFetch('/api/battlepass/profile', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ profile_image_url: imageUrl })
                });
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to save the profile image.');
                battlePassProfile.profile_image_url = data.profile_image_url;
                if (feedback) feedback.textContent = 'Profile image saved.';
                renderBattlePass();
            } catch (error) {
                console.error(error);
                if (feedback) feedback.textContent = error.message;
            }
        }

        async function loadAdminBattlePass() {
            const levels = document.getElementById('admin-battlepass-level-titles');
            if (!levels) return;
            levels.innerHTML = '<p class="account-chart-empty">Loading BlastrrPass settings...</p>';
            try {
                await loadAdminDemoAccountSettings();
                const authorization = await signedTradeAuthorization();
                const response = await fetch('/api/admin/battlepass/load', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(authorization)
                });
                const data = await readAdminApiResponse(response, '/api/admin/battlepass/load');
                if (!response.ok) throw new Error(data.error || 'Unable to load BlastrrPass settings.');
                document.getElementById('admin-standard-discount').value = data.settings.standard_discount_pct;
                renderAdminBattlePassPlans(data.plans || []);
                renderAdminBattlePassLevels(data.levels || []);
                renderAdminBattlePassTasks(data.tasks || []);
                await loadAdminBattlePassShop();
            } catch (error) {
                console.error(error);
                levels.innerHTML = `<p class="support-feedback">${escapeHTML(error.message)}</p>`;
            }
        }

        async function loadAdminDemoAccountSettings() {
            const enabled = document.getElementById('admin-demo-accounts-enabled');
            if (!enabled) return;
            const feedback = document.getElementById('admin-demo-accounts-feedback');
            try {
                const response = await walletFetch('/api/admin/demo-accounts/settings');
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to load demo-account settings.');
                enabled.checked = Boolean(data.settings.enabled);
                enabled.disabled = false;
                document.getElementById('admin-demo-accounts-expiry').value = data.settings.expiry_days;
                document.getElementById('admin-demo-accounts-balance').value = data.settings.initial_balance;
                if (feedback) feedback.textContent = '';
            } catch (error) {
                console.error(error);
                if (feedback) feedback.textContent = error.message || 'Unable to load demo-account settings.';
            }
        }

        async function saveAdminDemoAccountSettings(event) {
            event.preventDefault();
            const form = event.currentTarget;
            const button = form.querySelector('button[type="submit"]');
            const feedback = document.getElementById('admin-demo-accounts-feedback');
            if (button) button.disabled = true;
            if (feedback) feedback.textContent = '';
            try {
                const response = await walletFetch('/api/admin/demo-accounts/settings', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        enabled: document.getElementById('admin-demo-accounts-enabled').checked,
                        expiry_days: Number(document.getElementById('admin-demo-accounts-expiry').value),
                        initial_balance: Number(document.getElementById('admin-demo-accounts-balance').value)
                    })
                });
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to save demo-account settings.');
                if (feedback) {
                    feedback.textContent = data.settings.enabled
                        ? `Settings saved. ${Number(data.issued || 0)} demo account${Number(data.issued) === 1 ? '' : 's'} issued to existing profiles.`
                        : 'Demo accounts are disabled and existing demo accounts were deleted.';
                }
                if (connectedWallet) {
                    await loadUserAccounts(connectedWallet, true);
                }
            } catch (error) {
                console.error(error);
                if (feedback) feedback.textContent = error.message || 'Unable to save demo-account settings.';
            } finally {
                if (button) button.disabled = false;
            }
        }

        function renderAdminBattlePassPlans(plans) {
            const container = document.getElementById('admin-battlepass-plan-rewards');
            if (!container) return;
            container.innerHTML = plans.length ? plans.map(plan => `<article class="battlepass-admin-row" data-plan-id="${Number(plan.plan_id)}">
                <strong>${escapeHTML(plan.name)} · $${Number(plan.simulated_capital).toLocaleString()}</strong>
                <label>XP <input type="number" min="0" step="1" value="${Number(plan.xp_reward)}" data-plan-xp></label>
                <label>Points <input type="number" min="0" step="1" value="${Number(plan.points_reward)}" data-plan-points></label>
                <button class="btn-wallet" type="button" data-save-plan-reward>Save</button>
            </article>`).join('') : '<p class="account-chart-empty">No active plans.</p>';
            container.onclick = event => {
                const button = event.target.closest('[data-save-plan-reward]');
                const row = button?.closest('[data-plan-id]');
                if (!row) return;
                saveAdminBattlePass('/api/admin/battlepass/plan-rewards/save', {
                    plan_id: Number(row.dataset.planId),
                    xp_reward: Number(row.querySelector('[data-plan-xp]').value),
                    points_reward: Number(row.querySelector('[data-plan-points]').value)
                }, button);
            };
        }

        function renderAdminBattlePassLevels(levels) {
            const container = document.getElementById('admin-battlepass-level-titles');
            if (!container) return;
            container.innerHTML = levels.map(level => `<article class="battlepass-admin-row" data-level="${Number(level.level)}">
                <strong>Level ${Number(level.level)} · ${Number(level.xp_required).toLocaleString()} XP</strong>
                <label>Title <input type="text" minlength="2" maxlength="40" value="${escapeHTML(level.title)}" data-level-title></label>
                <button class="btn-wallet" type="button" data-save-level-title>Save</button>
            </article>`).join('');
            container.onclick = event => {
                const button = event.target.closest('[data-save-level-title]');
                const row = button?.closest('[data-level]');
                if (!row) return;
                saveAdminBattlePass('/api/admin/battlepass/levels/save', {
                    level: Number(row.dataset.level),
                    title: row.querySelector('[data-level-title]').value
                }, button);
            };
        }

        function renderAdminBattlePassTasks(tasks) {
            adminBattlePassTasks = tasks;
            const builtIn = document.getElementById('admin-battlepass-built-in-tasks');
            const custom = document.getElementById('admin-battlepass-custom-tasks');
            const builtIns = tasks.filter(task => Number(task.is_builtin) === 1);
            const customTasks = tasks.filter(task => Number(task.is_builtin) !== 1);
            if (builtIn) {
                builtIn.innerHTML = builtIns.map(task => `<article class="battlepass-admin-row" data-task-id="${Number(task.id)}">
                    <strong>${escapeHTML(task.title)}</strong><label>XP <input type="number" min="0" step="1" value="${Number(task.xp_reward)}" data-task-xp></label>
                    <label>Points <input type="number" min="0" step="1" value="${Number(task.points_reward)}" data-task-points></label>
                    <button class="btn-wallet" type="button" data-save-built-in-task>Save</button>
                </article>`).join('');
                builtIn.onclick = event => {
                    const button = event.target.closest('[data-save-built-in-task]');
                    const row = button?.closest('[data-task-id]');
                    if (row) saveAdminBattlePass('/api/admin/battlepass/tasks/rewards', {
                        task_id: Number(row.dataset.taskId),
                        xp_reward: Number(row.querySelector('[data-task-xp]').value),
                        points_reward: Number(row.querySelector('[data-task-points]').value)
                    }, button);
                };
            }
            if (!custom) return;
            custom.innerHTML = customTasks.length ? customTasks.map(task => `<article class="battlepass-admin-task" data-task-id="${Number(task.id)}">
                <div class="battlepass-admin-task-fields">
                    <label>Title <input type="text" maxlength="100" value="${escapeHTML(task.title)}" data-custom-title></label>
                    <label>Description <input type="text" maxlength="500" value="${escapeHTML(task.description)}" data-custom-description></label>
                    <label>Type <select data-custom-type><option value="SOCIAL_CLICK" ${task.task_type === 'SOCIAL_CLICK' ? 'selected' : ''}>Social action</option><option value="WITHDRAWAL" ${task.task_type === 'WITHDRAWAL' ? 'selected' : ''}>Paid withdrawal</option></select></label>
                    <label>Period <select data-custom-cadence>${['DAILY', 'WEEKLY', 'MONTHLY'].map(cadence => `<option value="${cadence}" ${task.cadence === cadence ? 'selected' : ''}>${cadence.toLowerCase()}</option>`).join('')}</select></label>
                    <label>Action URL <input type="url" maxlength="2048" value="${escapeHTML(task.action_url)}" data-custom-url></label>
                    <label>XP <input type="number" min="0" step="1" value="${Number(task.xp_reward)}" data-custom-xp></label>
                    <label>Points <input type="number" min="0" step="1" value="${Number(task.points_reward)}" data-custom-points></label>
                </div>
                <label class="battlepass-active-toggle"><input type="checkbox" data-custom-active ${task.active ? 'checked' : ''}> Active</label>
                <button class="btn-wallet" type="button" data-save-custom-task>Save task</button>
            </article>`).join('') : '<p class="account-chart-empty">No custom tasks yet.</p>';
            custom.onclick = event => {
                const button = event.target.closest('[data-save-custom-task]');
                const row = button?.closest('[data-task-id]');
                if (!row) return;
                saveAdminBattlePass('/api/admin/battlepass/tasks/save', {
                    task_id: Number(row.dataset.taskId),
                    title: row.querySelector('[data-custom-title]').value,
                    description: row.querySelector('[data-custom-description]').value,
                    task_type: row.querySelector('[data-custom-type]').value,
                    cadence: row.querySelector('[data-custom-cadence]').value,
                    action_url: row.querySelector('[data-custom-url]').value,
                    xp_reward: Number(row.querySelector('[data-custom-xp]').value),
                    points_reward: Number(row.querySelector('[data-custom-points]').value),
                    active: row.querySelector('[data-custom-active]').checked
                }, button);
            };
        }

        async function loadAdminBattlePassShop() {
            const packList = document.getElementById('admin-battlepass-pack-list');
            if (packList) packList.innerHTML = '<p class="account-chart-empty">Loading packs and rewards...</p>';
            try {
                const authorization = await signedTradeAuthorization();
                const response = await fetch('/api/admin/battlepass/shop/load', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(authorization)
                });
                const data = await readAdminApiResponse(response, '/api/admin/battlepass/shop/load');
                if (!response.ok) throw new Error(data.error || 'Unable to load Battle Pass pack settings.');
                adminBattlePassPacks = data.packs || [];
                adminBattlePassRewards = data.rewards || [];
                adminBattlePassPlans = data.plans || [];
                renderAdminBattlePassPromotionPacks();
                const planSelect = document.getElementById('admin-battlepass-reward-plan');
                if (planSelect) {
                    planSelect.innerHTML = '<option value="">Any active account type</option>' +
                        adminBattlePassPlans.map(plan => `<option value="${Number(plan.id)}" ${Number(plan.active) !== 1 ? 'disabled' : ''}>${escapeHTML(plan.name)}${Number(plan.active) !== 1 ? ' (inactive)' : ''}</option>`).join('');
                }
                renderAdminBattlePassShop();
            } catch (error) {
                console.error(error);
                if (packList) packList.innerHTML = `<p class="support-feedback">${escapeHTML(error.message)}</p>`;
            }
        }

        function renderAdminBattlePassPromotionPacks() {
            const select = document.getElementById('admin-battlepass-promotion-pack');
            if (!select) return;
            const selectedPackId = select.value;
            const activePacks = adminBattlePassPacks.filter(pack => pack.active);
            select.innerHTML = '<option value="">Select an active pack</option>' +
                activePacks.map(pack => `<option value="${Number(pack.id)}">${escapeHTML(pack.name)} Pack</option>`).join('');
            if (activePacks.some(pack => Number(pack.id) === Number(selectedPackId))) {
                select.value = String(selectedPackId);
            }
        }

        function invalidateAdminBattlePassPromotionRequest() {
            adminBattlePassPromotionRequestKey = null;
        }

        function updateAdminBattlePassPromotionAudience() {
            const audience = document.querySelector('input[name="admin-battlepass-promotion-audience"]:checked')?.value;
            const picker = document.getElementById('admin-battlepass-promotion-user-picker');
            if (picker) picker.hidden = audience !== 'SELECTED';
            invalidateAdminBattlePassPromotionRequest();
        }

        function renderAdminBattlePassPromotionSelection() {
            const container = document.getElementById('admin-battlepass-promotion-selected');
            if (!container) return;
            const users = [...adminBattlePassPromotionRecipients.values()];
            container.innerHTML = users.length
                ? `<strong>${users.length} selected</strong>${users.map(user => `
                    <div class="battlepass-promotion-user-row">
                        <span>${escapeHTML(user.username ? `@${user.username}` : 'User without username')} · <code>${escapeHTML(user.wallet_address)}</code></span>
                        <button class="battlepass-secondary-button" type="button" data-remove-promo-recipient="${escapeHTML(user.wallet_address)}">Remove</button>
                    </div>
                `).join('')}`
                : '<small>No recipients selected.</small>';
        }

        async function loadAdminBattlePassPromotionUsers() {
            const query = document.getElementById('admin-battlepass-promotion-search')?.value.trim() || '';
            const container = document.getElementById('admin-battlepass-promotion-search-results');
            if (!container) return;
            if (query.length < 2) {
                container.innerHTML = '<p class="account-chart-empty">Enter at least 2 characters to search.</p>';
                return;
            }
            container.innerHTML = '<p class="account-chart-empty">Searching eligible users...</p>';
            try {
                const authorization = await signedTradeAuthorization();
                const response = await fetch('/api/admin/users/search', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...authorization, query })
                });
                const data = await readAdminApiResponse(response, '/api/admin/users/search');
                if (!response.ok) throw new Error(data.error || 'Unable to search user profiles.');
                const users = data.users || [];
                if (!users.length) {
                    container.innerHTML = '<p class="account-chart-empty">No matching users found.</p>';
                    return;
                }
                container.innerHTML = users.map(user => {
                    const eligible = Number(user.eligible_trade_account_count) > 0 && Number(user.admin_suspended) !== 1;
                    const selected = adminBattlePassPromotionRecipients.has(user.wallet_address);
                    return `<div class="battlepass-promotion-user-row">
                        <label>
                            <input type="checkbox" data-promo-recipient="${escapeHTML(user.wallet_address)}" ${selected ? 'checked' : ''} ${eligible ? '' : 'disabled'}>
                            ${escapeHTML(user.username ? `@${user.username}` : 'User without username')} · <code>${escapeHTML(user.wallet_address)}</code>
                        </label>
                        <span>${eligible ? `${Number(user.eligible_trade_account_count)} eligible account${Number(user.eligible_trade_account_count) === 1 ? '' : 's'}` : 'Not currently eligible'}</span>
                    </div>`;
                }).join('');
                container.onchange = event => {
                    const checkbox = event.target.closest('[data-promo-recipient]');
                    if (!checkbox) return;
                    const wallet = checkbox.dataset.promoRecipient;
                    const user = users.find(candidate => candidate.wallet_address === wallet);
                    if (!user) return;
                    if (checkbox.checked) {
                        if (!adminBattlePassPromotionRecipients.has(wallet) && adminBattlePassPromotionRecipients.size >= 100) {
                            checkbox.checked = false;
                            const feedback = document.getElementById('admin-battlepass-promotion-feedback');
                            if (feedback) feedback.textContent = 'Select up to 100 users per promotion.';
                            return;
                        }
                        adminBattlePassPromotionRecipients.set(wallet, user);
                    } else {
                        adminBattlePassPromotionRecipients.delete(wallet);
                    }
                    invalidateAdminBattlePassPromotionRequest();
                    renderAdminBattlePassPromotionSelection();
                };
            } catch (error) {
                console.error(error);
                container.innerHTML = `<p class="support-feedback">${escapeHTML(error.message)}</p>`;
            }
        }

        async function issueAdminBattlePassPromotion() {
            const feedback = document.getElementById('admin-battlepass-promotion-feedback');
            const button = document.getElementById('admin-battlepass-promotion-issue');
            const packId = Number(document.getElementById('admin-battlepass-promotion-pack')?.value);
            const pack = adminBattlePassPacks.find(item => Number(item.id) === packId && item.active);
            const audienceType = document.querySelector('input[name="admin-battlepass-promotion-audience"]:checked')?.value;
            const recipients = [...adminBattlePassPromotionRecipients.keys()];
            if (!pack || !['ALL_ACTIVE', 'SELECTED'].includes(audienceType)) {
                if (feedback) feedback.textContent = 'Choose an active reward pack and a recipient group.';
                return;
            }
            if (audienceType === 'SELECTED' && !recipients.length) {
                if (feedback) feedback.textContent = 'Select at least one eligible user.';
                return;
            }
            const recipientSummary = audienceType === 'ALL_ACTIVE'
                ? 'all users with currently eligible trading accounts'
                : `${recipients.length} selected eligible user${recipients.length === 1 ? '' : 's'}`;
            if (!window.confirm(`Issue one ${pack.name} Pack to ${recipientSummary}?`)) return;
            if (!adminBattlePassPromotionRequestKey) {
                adminBattlePassPromotionRequestKey = window.crypto?.randomUUID
                    ? window.crypto.randomUUID()
                    : `${Date.now()}_${Math.random().toString(36).slice(2)}_${Math.random().toString(36).slice(2)}`;
            }
            if (button) button.disabled = true;
            if (feedback) feedback.textContent = 'Issuing promotional packs...';
            try {
                const authorization = await signedTradeAuthorization();
                const response = await fetch('/api/admin/battlepass/promotions/issue', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        ...authorization,
                        pack_id: packId,
                        audience_type: audienceType,
                        wallets: audienceType === 'SELECTED' ? recipients : undefined,
                        request_key: adminBattlePassPromotionRequestKey
                    })
                });
                const data = await readAdminApiResponse(response, '/api/admin/battlepass/promotions/issue');
                if (!response.ok) throw new Error(data.error || 'Unable to issue promotional packs.');
                adminBattlePassPromotionRequestKey = null;
                if (feedback) {
                    feedback.textContent = `Issued ${pack.name} Pack to ${Number(data.promotion.recipient_count).toLocaleString()} user${Number(data.promotion.recipient_count) === 1 ? '' : 's'}.`;
                }
            } catch (error) {
                console.error(error);
                if (feedback) feedback.textContent = error.message || 'Unable to issue promotional packs.';
            } finally {
                if (button) button.disabled = false;
            }
        }

        function renderAdminBattlePassShop() {
            renderAdminBattlePassPacks();
            renderAdminBattlePassRewards();
            updateAdminBattlePassRewardFields();
        }

        function getAdminPackOddsTotal(entries) {
            return Math.round(entries.reduce((total, entry) => total + Number(entry.odds || 0), 0) * 100) / 100;
        }

        function renderAdminBattlePassPacks() {
            const container = document.getElementById('admin-battlepass-pack-list');
            if (!container) return;
            container.innerHTML = adminBattlePassPacks.length ? adminBattlePassPacks.map(pack => {
                const oddsTotal = getAdminPackOddsTotal(pack.rewards);
                const capped = pack.rewards.filter(reward => reward.cap_reached);
                const status = capped.length
                    ? `Out of stock · cap reached: ${capped.map(reward => escapeHTML(reward.name)).join(', ')}`
                    : pack.active ? `Active · ${oddsTotal}% odds` : 'Disabled · out of stock';
                return `<article class="battlepass-admin-shop-row">
                    <div><strong>${escapeHTML(pack.name)}</strong><small>${Number(pack.points_cost).toLocaleString()} points · ${status}</small></div>
                    <button class="battlepass-secondary-button" type="button" data-edit-battlepass-pack="${Number(pack.id)}">Edit pack</button>
                </article>`;
            }).join('') : '<p class="account-chart-empty">No packs have been created.</p>';
            container.onclick = event => {
                const button = event.target.closest('[data-edit-battlepass-pack]');
                const pack = adminBattlePassPacks.find(item => Number(item.id) === Number(button?.dataset.editBattlepassPack));
                if (!pack) return;
                document.getElementById('admin-battlepass-pack-id').value = String(pack.id);
                document.getElementById('admin-battlepass-pack-name').value = pack.name;
                document.getElementById('admin-battlepass-pack-cost').value = String(pack.points_cost);
                document.getElementById('admin-battlepass-pack-active').checked = Boolean(pack.active);
                const rows = document.getElementById('admin-battlepass-pack-reward-rows');
                rows.replaceChildren();
                pack.rewards.forEach(reward => addAdminBattlePassPackRewardRow(reward));
                document.getElementById('admin-battlepass-pack-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            };
        }

        function addAdminBattlePassPackRewardRow(entry = {}) {
            const container = document.getElementById('admin-battlepass-pack-reward-rows');
            if (!container) return;
            const row = document.createElement('div');
            row.className = 'battlepass-admin-pool-row';
            const options = adminBattlePassRewards.map(reward => `
                <option value="${Number(reward.id)}" ${Number(reward.id) === Number(entry.reward_id) ? 'selected' : ''}>
                    ${escapeHTML(reward.name)}${Number(reward.active) !== 1 ? ' (inactive)' : ''}
                </option>
            `).join('');
            row.innerHTML = `
                <label>Reward <select data-pack-reward-id><option value="">Choose reward</option>${options}</select></label>
                <label>Odds (%) <input data-pack-reward-odds type="number" min="0.01" max="100" step="0.01" value="${entry.odds == null ? '' : Number(entry.odds)}"></label>
                <label>Max drops (0 = unlimited) <input data-pack-reward-cap type="number" min="0" step="1" value="${entry.max_drops == null ? 0 : Number(entry.max_drops)}"></label>
                <button class="battlepass-secondary-button" type="button" data-remove-pack-reward aria-label="Remove reward from pack">Remove</button>
            `;
            row.dataset.drops = String(Number(entry.drops || 0));
            container.append(row);
            row.querySelector('[data-remove-pack-reward]')?.addEventListener('click', () => row.remove());
        }

        function resetAdminBattlePassPackForm() {
            const form = document.getElementById('admin-battlepass-pack-form');
            if (!form) return;
            form.reset();
            document.getElementById('admin-battlepass-pack-id').value = '';
            document.getElementById('admin-battlepass-pack-active').checked = true;
            document.getElementById('admin-battlepass-pack-reward-rows')?.replaceChildren();
            const feedback = document.getElementById('admin-battlepass-pack-feedback');
            if (feedback) feedback.textContent = '';
        }

        function renderAdminBattlePassRewards() {
            const container = document.getElementById('admin-battlepass-reward-list');
            if (!container) return;
            container.innerHTML = adminBattlePassRewards.length ? adminBattlePassRewards.map(reward => {
                const details = reward.reward_type === 'ACCOUNT'
                    ? `Account · ${escapeHTML(reward.plan_name || 'Unavailable account type')} ×${Number(reward.quantity)}`
                    : reward.reward_type === 'DISCOUNT'
                        ? `${Number(reward.discount_pct)}% discount · ${escapeHTML(reward.plan_name || 'any active account type')} ×${Number(reward.quantity)}`
                        : reward.reward_type === 'XP'
                            ? `${Number(reward.xp_amount).toLocaleString()} XP ×${Number(reward.quantity)}`
                            : `${Number(reward.points_amount).toLocaleString()} points ×${Number(reward.quantity)}`;
                return `<article class="battlepass-admin-shop-row">
                    <div><strong>${escapeHTML(reward.name)}</strong><small>${details} · ${Number(reward.active) === 1 ? 'Active' : 'Inactive'}${reward.total_drops ? ` · ${Number(reward.total_drops).toLocaleString()} drops` : ''}</small><p>${escapeHTML(reward.description)}</p></div>
                    <button class="battlepass-secondary-button" type="button" data-edit-battlepass-reward="${Number(reward.id)}">Edit reward</button>
                </article>`;
            }).join('') : '<p class="account-chart-empty">No rewards have been created.</p>';
            container.onclick = event => {
                const button = event.target.closest('[data-edit-battlepass-reward]');
                const reward = adminBattlePassRewards.find(item => Number(item.id) === Number(button?.dataset.editBattlepassReward));
                if (!reward) return;
                document.getElementById('admin-battlepass-reward-id').value = String(reward.id);
                document.getElementById('admin-battlepass-reward-name').value = reward.name;
                document.getElementById('admin-battlepass-reward-description').value = reward.description;
                document.getElementById('admin-battlepass-reward-type').value = reward.reward_type;
                document.getElementById('admin-battlepass-reward-plan').value = reward.plan_id == null ? '' : String(reward.plan_id);
                document.getElementById('admin-battlepass-reward-discount').value = reward.discount_pct == null ? '' : String(reward.discount_pct);
                document.getElementById('admin-battlepass-reward-xp').value = String(reward.xp_amount);
                document.getElementById('admin-battlepass-reward-points').value = String(reward.points_amount);
                document.getElementById('admin-battlepass-reward-quantity').value = String(reward.quantity);
                document.getElementById('admin-battlepass-reward-active').checked = Number(reward.active) === 1;
                updateAdminBattlePassRewardFields();
                document.getElementById('admin-battlepass-reward-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            };
        }

        function updateAdminBattlePassRewardFields() {
            const type = document.getElementById('admin-battlepass-reward-type')?.value || 'ACCOUNT';
            const fields = document.querySelectorAll('[data-reward-field]');
            fields.forEach(field => {
                const selected = field.dataset.rewardField === 'plan'
                    ? ['ACCOUNT', 'DISCOUNT'].includes(type)
                    : field.dataset.rewardField === 'discount'
                        ? type === 'DISCOUNT'
                        : field.dataset.rewardField.toUpperCase() === type;
                field.hidden = !selected;
            });
            const planSelect = document.getElementById('admin-battlepass-reward-plan');
            if (planSelect) planSelect.required = type === 'ACCOUNT';
        }

        function resetAdminBattlePassRewardForm() {
            const form = document.getElementById('admin-battlepass-reward-form');
            if (!form) return;
            form.reset();
            document.getElementById('admin-battlepass-reward-id').value = '';
            document.getElementById('admin-battlepass-reward-active').checked = true;
            document.getElementById('admin-battlepass-reward-xp').value = '0';
            document.getElementById('admin-battlepass-reward-points').value = '0';
            document.getElementById('admin-battlepass-reward-quantity').value = '1';
            const feedback = document.getElementById('admin-battlepass-reward-feedback');
            if (feedback) feedback.textContent = '';
            updateAdminBattlePassRewardFields();
        }

        async function saveAdminBattlePassShop(endpoint, values, feedbackId) {
            const feedback = document.getElementById(feedbackId);
            if (feedback) feedback.textContent = '';
            try {
                const authorization = await signedTradeAuthorization();
                const response = await fetch(endpoint, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...authorization, ...values })
                });
                const data = await readAdminApiResponse(response, endpoint);
                if (!response.ok) throw new Error(data.error || 'Unable to save Battle Pass shop settings.');
                if (feedback) feedback.textContent = 'Saved.';
                await loadAdminBattlePassShop();
                return true;
            } catch (error) {
                console.error(error);
                if (feedback) feedback.textContent = error.message || 'Unable to save Battle Pass shop settings.';
                return false;
            }
        }

        async function saveAdminBattlePass(endpoint, values, button) {
            if (button) button.disabled = true;
            try {
                const authorization = await signedTradeAuthorization();
                const response = await fetch(endpoint, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...authorization, ...values })
                });
                const data = await readAdminApiResponse(response, endpoint);
                if (!response.ok) throw new Error(data.error || 'Unable to save BlastrrPass settings.');
                if (endpoint === '/api/admin/battlepass/settings') {
                    standardDiscountPct = Number(data.standard_discount_pct);
                    renderPlans();
                }
                if (endpoint === '/api/admin/battlepass/tasks/rewards') {
                    const task = adminBattlePassTasks.find(item => Number(item.id) === Number(values.task_id));
                    if (task) {
                        task.xp_reward = values.xp_reward;
                        task.points_reward = values.points_reward;
                    }
                    renderAdminBattlePassTasks(adminBattlePassTasks);
                } else if (endpoint === '/api/admin/battlepass/tasks/save') {
                    const savedTask = { ...values, id: data.task_id, active: values.active === false ? 0 : 1 };
                    const existingIndex = adminBattlePassTasks.findIndex(task => Number(task.id) === Number(data.task_id));
                    if (existingIndex < 0) adminBattlePassTasks.push(savedTask);
                    else adminBattlePassTasks[existingIndex] = savedTask;
                    renderAdminBattlePassTasks(adminBattlePassTasks);
                }
                const feedback = document.getElementById(endpoint.includes('/tasks/')
                    ? 'admin-battlepass-task-feedback'
                    : 'admin-battlepass-settings-feedback');
                if (feedback) feedback.textContent = 'BlastrrPass settings saved.';
                return true;
            } catch (error) {
                console.error(error);
                const feedback = document.getElementById(endpoint.includes('/tasks/')
                    ? 'admin-battlepass-task-feedback'
                    : 'admin-battlepass-settings-feedback');
                if (feedback) feedback.textContent = error.message;
                return false;
            } finally {
                if (button) button.disabled = false;
            }
        }

        function switchLeaderboardMode(mode) {
            currentLeaderboardMode = mode;
            ['lb-btn-daily', 'lb-btn-monthly', 'lb-btn-payouts'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.classList.remove('active');
            });

            const subtitle = document.getElementById('lb-mode-subtitle');
            const colHeader = document.getElementById('lb-metric-col-header');

            if (mode === 'DAILY') {
                document.getElementById('lb-btn-daily')?.classList.add('active');
                if (colHeader) colHeader.innerText = 'Daily Realized Profit (PnL)';
                if (subtitle) subtitle.innerText = 'Realized trading PnL from trades closed today.';
            } else if (mode === 'MONTHLY') {
                document.getElementById('lb-btn-monthly')?.classList.add('active');
                if (colHeader) colHeader.innerText = 'Monthly Realized Profit (PnL)';
                if (subtitle) subtitle.innerText = 'Realized trading PnL from trades closed during the current calendar month.';
            } else if (mode === 'PAYOUTS') {
                document.getElementById('lb-btn-payouts')?.classList.add('active');
                if (colHeader) colHeader.innerText = 'Total Lifetime Payouts';
                if (subtitle) subtitle.innerText = 'Cumulative USDT trading payouts approved by admins, including payouts awaiting payment.';
            }

            loadLeaderboard(mode);
        }

        async function loadLeaderboard(mode = 'DAILY') {
            try {
                const res = await fetch(`/api/leaderboard?mode=${mode}`);
                const data = await res.json();
                renderLeaderboardTable(data.leaderboard || []);
            } catch (err) { alert(err.message || 'Unable to execute trade.'); }
        }

        async function saveLeaderboardPreference(event) {
            const checkbox = event.currentTarget;
            const previousValue = !checkbox.checked;
            const feedback = document.getElementById('leaderboard-preference-feedback');
            checkbox.disabled = true;
            if (feedback) feedback.textContent = 'Saving preference…';
            try {
                const response = await walletFetch('/api/user/leaderboard-preference', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ hidden: checkbox.checked })
                });
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to save leaderboard preference.');
                if (feedback) feedback.textContent = checkbox.checked
                    ? 'Your profile is now excluded from rankings.'
                    : 'Your profile will appear in rankings when eligible.';
                loadLeaderboard(currentLeaderboardMode);
            } catch (error) {
                checkbox.checked = previousValue;
                if (feedback) feedback.textContent = error.message || 'Unable to save leaderboard preference.';
            } finally {
                checkbox.disabled = !currentUserProfile;
            }
        }

        function renderLeaderboardTable(dataRows) {
            const container = document.getElementById('leaderboard-table-body');
            if (!container) return;
            container.replaceChildren();
            const myRankLabel = document.getElementById('lb-my-rank-label');
            if (myRankLabel) myRankLabel.style.display = 'none';

            if (!dataRows || dataRows.length === 0) {
                container.innerHTML = '<p class="workspace-empty-state">No records available for this leaderboard mode.</p>';
                return;
            }

            let userFoundRank = null;

            dataRows.forEach((row, index) => {
                const isUser = currentUserProfile && row.wallet_address && row.wallet_address.toLowerCase() === currentUserProfile.wallet_address.toLowerCase();
                if (isUser) userFoundRank = index + 1;

                const metricColor = row.metric_value >= 0 ? '#34d399' : '#ef4444';
                const battlePassXp = Number(row.battlepass_xp || 0);
                const battlePassLevel = Math.min(12, Math.floor(battlePassXp / 10000));
                const battlePassRank = battlePassLevel ? `Level ${battlePassLevel}` : 'Unranked';
                const rankDisplay = `#${index + 1}`;
                const metricLabel = currentLeaderboardMode === 'PAYOUTS'
                    ? 'LIFETIME PAYOUTS'
                    : `${currentLeaderboardMode} PNL`;
                const playerCardId = `leaderboard-battlepass-${index + 1}`;

                container.insertAdjacentHTML('beforeend', `
                    <article class="battlepass-task leaderboard-card${isUser ? ' is-current-user' : ''}">
                        <div class="leaderboard-card-top">
                            <div class="leaderboard-trader">
                                <span class="leaderboard-position${index < 3 ? ' is-top-three' : ''}">${rankDisplay}</span>
                                <span class="leaderboard-avatar-wrap">
                                    <button class="battlepass-avatar-wrap leaderboard-avatar" type="button" aria-label="View @${escapeHTML(row.username)} Battle Pass details" aria-describedby="${playerCardId}"></button>
                                    <span class="leaderboard-player-card" id="${playerCardId}" role="tooltip">
                                        <strong>BlastrrPass</strong>
                                        <span>${battlePassRank} · ${battlePassXp.toLocaleString()} XP</span>
                                        <span class="leaderboard-player-title">${escapeHTML(row.battlepass_title || 'No title claimed')}</span>
                                    </span>
                                </span>
                                <div class="leaderboard-identity">
                                    <strong>@${escapeHTML(row.username)}</strong>
                                    ${row.x_handle ? `<a class="leaderboard-x-handle" href="https://x.com/${encodeURIComponent(row.x_handle)}" target="_blank" rel="noopener noreferrer">@${escapeHTML(row.x_handle)}</a>` : ''}
                                    ${isUser ? '<small class="leaderboard-you">Your profile</small>' : ''}
                                </div>
                            </div>
                        </div>
                        <div class="leaderboard-metric">
                            <strong style="color: ${metricColor}">$${Number(row.metric_value).toFixed(2)} USDT</strong>
                            <small>${metricLabel}</small>
                        </div>
                        <div class="leaderboard-card-actions">
                            <button class="battlepass-task-action" type="button" data-leaderboard-promo="${escapeHTML(row.discount_code)}">Use code</button>
                            ${isUser ? `<button class="battlepass-task-action" type="button" data-share-rank="${index + 1}" data-share-username="${escapeHTML(row.username)}" data-share-metric="${Number(row.metric_value)}">Share rank on X</button>` : ''}
                        </div>
                    </article>
                `);
                setBattlePassAvatar(container.lastElementChild?.querySelector('.leaderboard-avatar'), row.profile_image_url, row.username);
            });

            if (userFoundRank && myRankLabel) {
                myRankLabel.innerText = `Your Rank: #${userFoundRank}`;
                myRankLabel.style.display = 'inline-block';
            }
            container.onclick = event => {
                const promoButton = event.target.closest('[data-leaderboard-promo]');
                if (promoButton) {
                    usePromoCode(promoButton.dataset.leaderboardPromo);
                    return;
                }
                const shareButton = event.target.closest('[data-share-rank]');
                if (shareButton) {
                    shareRankOnX(
                        Number(shareButton.dataset.shareRank),
                        shareButton.dataset.shareUsername,
                        Number(shareButton.dataset.shareMetric)
                    );
                }
            };
        }

        function shareRankOnX(rank, username, metricValue) {
            const modeText = currentLeaderboardMode === 'DAILY' ? 'Daily Profit' : (currentLeaderboardMode === 'MONTHLY' ? 'Monthly Profit' : 'Lifetime Payouts');
            const text = `I'm ranked #${rank} on @BlastrrProp for ${modeText} with $${metricValue.toFixed(2)} USDT! 🚀\n\nTrade live crypto prop accounts with ${standardDiscountPct}% off using my referral code: ${currentUserProfile?.discount_code || 'BLASTRR'}\n\nhttps://blastrr.com/?ref=${currentUserProfile?.discount_code || ''}`;
            window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank');
        }

        function shareTradeOnX(tradeId, symbol, side, pnl, entryPrice) {
            const emoji = pnl >= 0 ? '🟢' : '🔴';
            const text = `${emoji} Just closed a ${side} trade on ${symbol} via @BlastrrProp!\nEntry: $${entryPrice.toFixed(2)} | Realized PnL: $${pnl.toFixed(2)} USDT 📈\n\nTrade direct-to-live crypto prop accounts on Blastrr: https://blastrr.com`;
            window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank');
        }

        function shareCreatorCodeOnX() {
            if (!currentUserProfile) return;
            const text = `Get ${standardDiscountPct}% OFF your @BlastrrProp evaluation trading accounts using my referral code: ${currentUserProfile.discount_code} 🔥\n\nDirect-to-live crypto prop trading terminal with instant executions:\nhttps://blastrr.com/?ref=${currentUserProfile.discount_code}`;
            window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank');
        }

        function usePromoCode(code) {
            const promoInput = document.getElementById('applied-promo');
            if (promoInput) promoInput.value = code;
            switchView('buyView');
            applyPromo();
        }

        function getProvider() {
            return window.ethereum?.providers ? window.ethereum.providers.find(p => p.isMetaMask) || window.ethereum.providers[0] : window.ethereum;
        }

        function hasAcceptedWalletSafetyNotice() {
            if (walletSafetyPromptAccepted) return true;
            try {
                walletSafetyPromptAccepted = window.localStorage.getItem(WALLET_SAFETY_CONSENT_KEY) === '2026-12-12-v1';
            } catch (error) {
                console.warn('Unable to read wallet safety notice acceptance:', error);
            }
            return walletSafetyPromptAccepted;
        }

        function requestWalletSafetyNotice(action) {
            if (hasAcceptedWalletSafetyNotice()) return false;
            const gate = document.getElementById('wallet-safety-gate');
            const checkbox = document.getElementById('wallet-safety-acknowledge');
            const button = document.getElementById('wallet-safety-continue');
            if (!gate || !checkbox || !button) {
                console.error('Wallet safety notice is unavailable; wallet connection was blocked.');
                setWalletLoginStatus('Unable to show the wallet safety notice. Refresh the page before connecting.');
                return true;
            }
            pendingWalletConnectionAction = action;
            checkbox.checked = false;
            button.disabled = true;
            gate.hidden = false;
            checkbox.focus();
            return true;
        }

        function updateWalletSafetyNoticeState() {
            const checkbox = document.getElementById('wallet-safety-acknowledge');
            const button = document.getElementById('wallet-safety-continue');
            if (button) button.disabled = checkbox?.checked !== true;
        }

        function cancelWalletSafetyNotice() {
            const gate = document.getElementById('wallet-safety-gate');
            if (gate) gate.hidden = true;
            pendingWalletConnectionAction = null;
            document.getElementById('wallet-login-button')?.focus();
        }

        function acceptWalletSafetyNotice() {
            const checkbox = document.getElementById('wallet-safety-acknowledge');
            const gate = document.getElementById('wallet-safety-gate');
            if (checkbox?.checked !== true || !gate) return;
            walletSafetyPromptAccepted = true;
            try {
                window.localStorage.setItem(WALLET_SAFETY_CONSENT_KEY, '2026-12-12-v1');
            } catch (error) {
                console.warn('Unable to persist wallet safety notice acceptance:', error);
            }
            gate.hidden = true;
            const action = pendingWalletConnectionAction;
            pendingWalletConnectionAction = null;
            if (typeof action === 'function') action();
        }

        function setWalletLoginStatus(message, signing = false) {
            const button = document.getElementById('wallet-login-button');
            const status = document.getElementById('wallet-login-status');
            if (button) {
                button.disabled = signing;
                button.textContent = signing ? 'Waiting for wallet signature...' : 'Connect wallet & sign in';
            }
            if (status) status.textContent = message || '';
        }

        function lockDashboard(message = 'Sign a message with your wallet to unlock your trading dashboard.') {
            disconnectMarketDataStream();
            if (walletSecurityPollTimer) clearInterval(walletSecurityPollTimer);
            walletSecurityPollTimer = null;
            if (businessDevelopmentHeartbeatTimer) clearInterval(businessDevelopmentHeartbeatTimer);
            businessDevelopmentHeartbeatTimer = null;
            dashboardAuthenticated = false;
            updateMarketChatControls();
            resolvePurchaseDisclaimer(false);
            document.body.classList.add('auth-locked');
            const header = document.querySelector('body > header');
            const main = document.querySelector('main');
            const gate = document.getElementById('wallet-login-gate');
            const walletSafetyGate = document.getElementById('wallet-safety-gate');
            const disclaimerGate = document.getElementById('disclaimer-gate');
            if (header) header.hidden = true;
            if (main) main.hidden = true;
            if (gate) gate.hidden = false;
            if (walletSafetyGate) walletSafetyGate.hidden = true;
            if (disclaimerGate) disclaimerGate.hidden = true;
            pendingWalletConnectionAction = null;
            setWalletLoginStatus(message);
        }

        function showDisclaimerGate(mode = 'login') {
            disclaimerGateMode = mode;
            if (mode === 'login') {
                dashboardAuthenticated = false;
                updateMarketChatControls();
                document.body.classList.add('auth-locked');
            }
            const header = document.querySelector('body > header');
            const main = document.querySelector('main');
            const loginGate = document.getElementById('wallet-login-gate');
            const walletSafetyGate = document.getElementById('wallet-safety-gate');
            const disclaimerGate = document.getElementById('disclaimer-gate');
            const scrollArea = document.getElementById('disclaimer-scroll-area');
            if (header) header.hidden = true;
            if (main) main.hidden = true;
            if (loginGate) loginGate.hidden = true;
            if (walletSafetyGate) walletSafetyGate.hidden = true;
            if (disclaimerGate) disclaimerGate.hidden = false;
            if (scrollArea) scrollArea.scrollTop = 0;
            ['disclaimer-accept-terms', 'disclaimer-simulated-funds'].forEach(id => {
                const checkbox = document.getElementById(id);
                if (checkbox) {
                    checkbox.checked = false;
                    checkbox.disabled = true;
                }
            });
            const remember = document.getElementById('disclaimer-remember');
            if (remember) remember.checked = true;
            const rememberLabel = document.querySelector('.disclaimer-remember');
            if (rememberLabel) rememberLabel.hidden = mode === 'purchase';
            const cancelButton = document.getElementById('disclaimer-cancel-purchase');
            if (cancelButton) cancelButton.hidden = mode !== 'purchase';
            const onboarding = mode === 'login' && walletOnboardingRequired;
            const eyebrow = document.querySelector('.disclaimer-header .wallet-login-eyebrow');
            if (eyebrow) eyebrow.textContent = mode === 'purchase'
                ? 'BEFORE YOU CONTINUE'
                : onboarding ? 'ACCOUNT SETUP · STEP 1 OF 2' : 'BEFORE YOU CONTINUE';
            const title = document.getElementById('disclaimer-title');
            if (title) title.textContent = mode === 'purchase'
                ? 'Review Terms Before Purchase'
                : onboarding ? 'Step 1: Platform Terms & Wallet Security' : 'Platform Terms, Wallet Security & Liability';
            const copy = document.querySelector('.disclaimer-header .wallet-login-copy');
            if (copy) copy.textContent = mode === 'purchase'
                ? 'Review the terms for this purchase. You must reach the end and confirm both acknowledgements each time you buy.'
                : onboarding
                    ? 'Read to the end and confirm both acknowledgements. Next, complete your profile and promo setup before continuing to trading.'
                    : 'Read to the end and confirm both acknowledgements to unlock your dashboard.';
            const continueButton = document.getElementById('disclaimer-continue-button');
            if (continueButton) continueButton.textContent = mode === 'purchase'
                ? 'Agree and continue to checkout'
                : onboarding ? 'Agree and continue to profile setup' : 'Agree and continue';
            const hint = document.getElementById('disclaimer-scroll-hint');
            if (hint) hint.textContent = 'Scroll to the end of the terms to enable the acknowledgements.';
            const feedback = document.getElementById('disclaimer-feedback');
            if (feedback) feedback.textContent = '';
            updateDisclaimerScrollState();
            updateDisclaimerContinueState();
        }

        function updateDisclaimerScrollState() {
            const scrollArea = document.getElementById('disclaimer-scroll-area');
            if (!scrollArea) return;
            const reachedEnd = scrollArea.scrollTop + scrollArea.clientHeight >= scrollArea.scrollHeight - 4;
            if (!reachedEnd) return;
            ['disclaimer-accept-terms', 'disclaimer-simulated-funds'].forEach(id => {
                const checkbox = document.getElementById(id);
                if (checkbox) checkbox.disabled = false;
            });
            const hint = document.getElementById('disclaimer-scroll-hint');
            if (hint) hint.textContent = 'You have reached the end. Confirm both acknowledgements to continue.';
        }

        function updateDisclaimerContinueState() {
            const reachedEnd = document.getElementById('disclaimer-accept-terms')?.disabled === false &&
                document.getElementById('disclaimer-simulated-funds')?.disabled === false;
            const acceptedTerms = document.getElementById('disclaimer-accept-terms')?.checked === true;
            const acknowledgedSimulation = document.getElementById('disclaimer-simulated-funds')?.checked === true;
            const button = document.getElementById('disclaimer-continue-button');
            if (button) button.disabled = !(reachedEnd && acceptedTerms && acknowledgedSimulation);
        }

        async function acceptDisclaimer() {
            const button = document.getElementById('disclaimer-continue-button');
            const feedback = document.getElementById('disclaimer-feedback');
            const owner = getConnectedWalletOwnerKey();
            if (!owner || !button || button.disabled) return;
            button.disabled = true;
            if (feedback) feedback.textContent = 'Saving your selection...';
            try {
                if (disclaimerGateMode === 'purchase') {
                    if (getConnectedWalletOwnerKey() !== owner) return;
                    resolvePurchaseDisclaimer(true);
                    return;
                }
                if (document.getElementById('disclaimer-remember')?.checked) {
                    const response = await walletFetch('/api/user/disclaimer-consent', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            version: DISCLAIMER_VERSION,
                            accepted_terms: true,
                            simulated_funds: true
                        })
                    });
                    const data = await response.json();
                    if (!response.ok) throw new Error(data.error || 'Unable to remember your selection.');
                }
                if (getConnectedWalletOwnerKey() !== owner) return;
                await continueAfterDisclaimer();
            } catch (error) {
                console.error('Disclaimer acceptance failed:', error);
                if (feedback) feedback.textContent = error.message || 'Unable to save your selection. Please try again.';
                updateDisclaimerContinueState();
            }
        }

        async function continueAfterDisclaimer() {
            disclaimerGateMode = 'login';
            setProfileOnboardingPending(walletOnboardingRequired);
            try {
                await refreshWalletSecurityStatus();
            } catch (error) {
                console.warn('Unable to refresh wallet security status:', error);
            }
            unlockDashboard();
            if (profileOnboardingPending) {
                switchView('profileView');
                switchProfileSection('profile-referrals-panel');
            }
            setWalletLoginStatus('');
            const roles = await checkRole();
            adminOperationsLoaded = false;
            if (roles?.isCustomStaff && roles.customStaffRole && !roles.isAdmin &&
                !roles.isDirectSupportStaff && !roles.isDirectBusinessDevelopmentStaff) {
                setProfileOnboardingPending(false);
                setSupportStaffWorkspace(false);
                setBusinessDevelopmentWorkspace(false);
                setCustomStaffWorkspace(roles.customStaffRole);
                const hasSupportWorkspace = roles.customStaffRole.views.some(view => ['support_tickets', 'support_reviews'].includes(view));
                const hasBusinessDevelopmentWorkspace = roles.customStaffRole.views.includes('business_development');
                switchView(hasSupportWorkspace
                    ? 'supportStaffView'
                    : hasBusinessDevelopmentWorkspace
                        ? 'businessDevelopmentView'
                        : 'staffActivityView');
                return;
            }
            setCustomStaffWorkspace(null);
            setSupportStaffWorkspace(Boolean(roles?.isSupportStaff && !roles.isAdmin));
            setBusinessDevelopmentWorkspace(Boolean(roles?.isBusinessDevelopment && !roles.isAdmin));
            await initializeDashboard();
            if (roles?.isAdmin) startAdminOperationsPolling();
            const accountsLoaded = await loadUserAccounts(connectedWallet);
            const profileData = await loadUserProfile(connectedWallet);
            loadUserTickets(connectedWallet);
            loadBattlePass();
            if (Number(profileData?.user?.onboarding_complete) === 1) {
                setProfileOnboardingPending(false);
            } else if (Number(profileData?.user?.onboarding_complete) === 0) {
                setProfileOnboardingPending(true);
            }
            if (profileOnboardingPending) {
                switchView('profileView');
                switchProfileSection('profile-referrals-panel');
                return;
            }
            if (accountsLoaded && userAccounts.length === 0) switchView('buyView');
            if (getCreatorOnboardingInviteCode()) {
                switchView('profileView');
                switchProfileSection('profile-creator-panel');
                openCreatorOnboardingFromInvite();
            }
        }

        function setProfileOnboardingPending(pending) {
            profileOnboardingPending = Boolean(pending);
            const notice = document.getElementById('account-onboarding-notice');
            if (notice) notice.hidden = !profileOnboardingPending;
        }

        function unlockDashboard() {
            dashboardAuthenticated = true;
            startWalletSecurityStatusPolling();
            updateMarketChatControls();
            document.body.classList.remove('auth-locked');
            const header = document.querySelector('body > header');
            const main = document.querySelector('main');
            const gate = document.getElementById('wallet-login-gate');
            const disclaimerGate = document.getElementById('disclaimer-gate');
            if (header) header.hidden = false;
            if (main) main.hidden = false;
            if (gate) gate.hidden = true;
            if (disclaimerGate) disclaimerGate.hidden = true;
        }

        function requestPurchaseDisclaimer() {
            return new Promise(resolve => {
                pendingPurchaseDisclaimer = resolve;
                showDisclaimerGate('purchase');
            });
        }

        function resolvePurchaseDisclaimer(accepted) {
            if (!pendingPurchaseDisclaimer) return;
            const resolve = pendingPurchaseDisclaimer;
            pendingPurchaseDisclaimer = null;
            disclaimerGateMode = 'login';
            const gate = document.getElementById('disclaimer-gate');
            if (gate) gate.hidden = true;
            const rememberLabel = document.querySelector('.disclaimer-remember');
            if (rememberLabel) rememberLabel.hidden = false;
            const cancelButton = document.getElementById('disclaimer-cancel-purchase');
            if (cancelButton) cancelButton.hidden = true;
            if (dashboardAuthenticated &&
                walletSessionToken &&
                walletSessionOwner === getConnectedWalletOwnerKey() &&
                walletSessionExpiresAt > Date.now()) {
                const header = document.querySelector('body > header');
                const main = document.querySelector('main');
                if (header) header.hidden = false;
                if (main) main.hidden = false;
            }
            resolve(accepted);
        }

        function resetDashboardToTradeView() {
            document.querySelectorAll('.view-panel').forEach(panel => panel.classList.remove('active'));
            document.getElementById('tradeView')?.classList.add('active');
            document.body.classList.add('trading-console-active');
            document.querySelectorAll('#nav-menu .nav-tab').forEach(tab => {
                tab.classList.toggle('active', tab.dataset.tradeMarketMode === tradingMarketMode);
            });
        }

        async function initializeDashboard() {
            if (dashboardInitialized) return;
            dashboardInitialized = true;
            try {
                await loadMarketConfig();
            } catch (error) {
                console.error('Market configuration failed:', error);
                const select = document.getElementById('order-symbol');
                if (select) {
                    select.replaceChildren(new Option('Market configuration unavailable', ''));
                    select.disabled = true;
                }
            }
            loadPlans();
            loadLeaderboard(currentLeaderboardMode);
            if (!autoSyncInterval) {
                autoSyncInterval = setInterval(() => {
                    if (connectedWallet && dashboardAuthenticated) silentSyncUserData(connectedWallet);
                }, 5000);
            }

            const urlParams = new URLSearchParams(window.location.search);
            const sharedProfile = urlParams.get('passprofile');
            if (sharedProfile) {
                document.getElementById('battlepass-user-content')?.setAttribute('hidden', '');
                switchView('blastrrPassView');
                loadPublicBattlePassProfile(sharedProfile);
            }
            const refCode = urlParams.get('ref');
            if (refCode) {
                const promoInput = document.getElementById('applied-promo');
                if (promoInput) promoInput.value = refCode;
            }
        }

        async function connectWallet() {
            if (requestWalletSafetyNotice(connectWallet)) return;
            const walletType = document.getElementById('wallet-login-type')?.value || 'EVM';
            const walletName = document.getElementById('wallet-login-solana-provider')?.value || 'phantom';
            try {
                setWalletLoginStatus('Connect your wallet, then sign the access message.', true);
                if (walletType === 'SOLANA') {
                    const provider = getSolanaWalletProvider(walletName);
                    if (!provider) {
                        setWalletLoginStatus(`${walletName === 'solflare' ? 'Solflare' : 'Phantom'} was not detected. Install or enable that wallet.`);
                        return;
                    }
                    await provider.connect();
                    const address = provider.publicKey?.toString();
                    if (!address) {
                        setWalletLoginStatus('No Solana wallet account was selected.');
                        return;
                    }
                    connectedSolanaProviderName = walletName;
                    if (provider.on && !solanaProviderListeners.has(provider)) {
                        provider.on('accountChanged', publicKey => {
                            if (connectedWalletType !== 'SOLANA' || connectedSolanaProviderName !== walletName) return;
                            if (!publicKey) return disconnectWallet();
                            const nextAddress = publicKey.toString();
                            addAvailableWallet({ address: nextAddress, type: 'SOLANA', provider: walletName });
                            onWalletSwitched(nextAddress, 'SOLANA', walletName);
                        });
                        solanaProviderListeners.add(provider);
                    }
                    addAvailableWallet({ address, type: 'SOLANA', provider: walletName });
                    await onWalletSwitched(address, 'SOLANA', walletName);
                    return;
                }

                const provider = getProvider();
                if (!provider) {
                    setWalletLoginStatus('No compatible EVM wallet was found. Install or enable an EVM wallet to continue.');
                    return;
                }
                const accounts = await provider.request({ method: 'eth_requestAccounts' });
                if (!accounts || accounts.length === 0) {
                    setWalletLoginStatus('No wallet account was selected.');
                    return;
                }
                availableWallets = [
                    ...availableWallets.filter(item => item.type !== 'EVM'),
                    ...accounts.map(address => ({ address, type: 'EVM' }))
                ];
                await onWalletSwitched(accounts[0], 'EVM');
            } catch (err) {
                console.error("Wallet Connection Error:", err);
                setWalletLoginStatus(err?.code === 4001 ? 'Wallet signature was rejected. Sign the message to unlock the dashboard.' : (err.message || 'Unable to sign in with this wallet.'));
            }
        }

        async function connectNewWallet() {
            if (requestWalletSafetyNotice(connectNewWallet)) return;
            const walletType = document.getElementById('wallet-add-type')?.value || 'EVM';
            const walletName = document.getElementById('wallet-add-solana-provider')?.value || 'phantom';
            try {
                if (walletType === 'SOLANA') {
                    const provider = getSolanaWalletProvider(walletName);
                    if (!provider) { alert(`${walletName === 'solflare' ? 'Solflare' : 'Phantom'} was not detected.`); return; }
                    await provider.connect();
                    const address = provider.publicKey?.toString();
                    if (!address) { alert('No Solana wallet account was selected.'); return; }
                    connectedSolanaProviderName = walletName;
                    if (provider.on && !solanaProviderListeners.has(provider)) {
                        provider.on('accountChanged', publicKey => {
                            if (connectedWalletType !== 'SOLANA' || connectedSolanaProviderName !== walletName) return;
                            if (!publicKey) return disconnectWallet();
                            const nextAddress = publicKey.toString();
                            addAvailableWallet({ address: nextAddress, type: 'SOLANA', provider: walletName });
                            onWalletSwitched(nextAddress, 'SOLANA', walletName);
                        });
                        solanaProviderListeners.add(provider);
                    }
                    addAvailableWallet({ address, type: 'SOLANA', provider: walletName });
                    await onWalletSwitched(address, 'SOLANA', walletName);
                    return;
                }

                const provider = getProvider();
                if (!provider) { alert('No compatible EVM wallet was found.'); return; }
                const permissions = await provider.request({ method: 'wallet_requestPermissions', params: [{ eth_accounts: {} }] });
                const accountsPermission = permissions.find(p => p.parentCapability === 'eth_accounts');
                if (accountsPermission) {
                    const accounts = await provider.request({ method: 'eth_accounts' });
                    if (accounts && accounts.length > 0) {
                        availableWallets = [
                            ...availableWallets.filter(item => item.type !== 'EVM'),
                            ...accounts.map(address => ({ address, type: 'EVM' }))
                        ];
                        await onWalletSwitched(accounts[0], 'EVM');
                    }
                }
            } catch (err) {
                console.error(err);
                setWalletLoginStatus(err?.code === 4001 ? 'Wallet signature was rejected. Sign the message to unlock the dashboard.' : (err.message || 'Unable to sign in with this wallet.'));
            }
        }

        function toggleWalletMenu() {
            const panel = document.getElementById('wallet-menu-panel');
            const trigger = document.getElementById('wallet-menu-trigger');
            if (!panel || !trigger) return;
            const isOpen = panel.hidden;
            panel.hidden = !isOpen;
            trigger.setAttribute('aria-expanded', String(isOpen));
        }

        function closeWalletMenu() {
            const panel = document.getElementById('wallet-menu-panel');
            const trigger = document.getElementById('wallet-menu-trigger');
            if (panel) panel.hidden = true;
            if (trigger) trigger.setAttribute('aria-expanded', 'false');
        }

        function updateWalletDropdown() {
            const accounts = document.getElementById('wallet-menu-accounts');
            const preview = document.getElementById('wallet-active-preview');
            if (!accounts || !preview) return;
            preview.textContent = connectedWallet
                ? `${connectedWalletType === 'SOLANA' ? 'Solana' : 'EVM'} · ${connectedWallet.substring(0, 6)}...${connectedWallet.slice(-4)}`
                : 'Wallet';
            accounts.replaceChildren();
            availableWallets.forEach(wallet => {
                const isActive = wallet.type === connectedWalletType &&
                    (wallet.type === 'EVM'
                        ? wallet.address.toLowerCase() === connectedWallet?.toLowerCase()
                        : wallet.address === connectedWallet);
                const button = document.createElement('button');
                button.type = 'button';
                button.className = `wallet-menu-account${isActive ? ' is-active' : ''}`;
                button.setAttribute('aria-current', isActive ? 'true' : 'false');
                button.textContent = `${wallet.type === 'SOLANA' ? 'Solana' : 'EVM'} · ${wallet.address.substring(0, 6)}...${wallet.address.slice(-4)}`;
                button.addEventListener('click', () => {
                    closeWalletMenu();
                    switchToAvailableWallet(wallet);
                });
                accounts.append(button);
            });
        }

        async function switchToAvailableWallet(wallet) {
            if (wallet.type === 'SOLANA') {
                const provider = getSolanaWalletProvider(wallet.provider);
                if (!provider) {
                    setWalletLoginStatus(`${wallet.provider === 'solflare' ? 'Solflare' : 'Phantom'} is unavailable. Reconnect that wallet to continue.`);
                    return;
                }
                try {
                    await provider.connect();
                    if (provider.publicKey?.toString() !== wallet.address) {
                        setWalletLoginStatus('The selected Solana account changed. Select it again from the wallet menu.');
                        return;
                    }
                    await onWalletSwitched(wallet.address, 'SOLANA', wallet.provider);
                } catch (error) {
                    setWalletLoginStatus(error.message || 'Unable to connect the selected Solana wallet.');
                }
                return;
            }
            await onWalletSwitched(wallet.address, 'EVM');
        }

        function updateWalletUIState(isConnected) {
            const connectBtn = document.getElementById('connect-btn');
            const walletMenu = document.getElementById('wallet-menu');
            const statusPill = document.getElementById('wallet-status');

            if (connectBtn) connectBtn.style.display = isConnected ? 'none' : 'inline-block';
            if (walletMenu) walletMenu.hidden = !isConnected;
            if (!isConnected) closeWalletMenu();
            
            if (statusPill) {
                statusPill.innerText = isConnected ? "Connected" : "Disconnected";
                statusPill.classList.toggle("connected", isConnected);
            }
        }

        async function onWalletSwitched(walletAddress, walletType = 'EVM', solanaProviderName = null) {
            if (!walletAddress) return;
            const owner = walletType === 'SOLANA' ? `solana:${walletAddress}` : walletAddress.toLowerCase();
            const changedWallet = getConnectedWalletOwnerKey() !== owner;
            if (changedWallet) {
                setProfileOnboardingPending(false);
                walletOnboardingRequired = false;
                disconnectMarketDataStream();
                resetDashboardToTradeView();
                userAccounts = [];
                accountHistoryWallet = null;
                clearAccountFinancialHistory();
                accountPerformanceData = { overall: null, accounts: [] };
                selectedAccountsPerformanceTab = 'overall';
                renderPerformanceUnavailable();
                renderAccountsPerformanceTabs();
                tradeCopyGroups = [];
                tradeCopyGroupsLoadedWallet = null;
                tradeCopyGroupsPromise = null;
                renderCopyTradingGroups();
                renderCopyAccountOverview();
                walletSessionGeneration++;
                walletSessionToken = null;
                walletSessionOwner = null;
                walletSessionExpiresAt = 0;
                walletSessionPromise = null;
                walletSoftLocked = false;
                document.body.classList.remove('wallet-soft-locked');
                const securityWarning = document.getElementById('wallet-security-warning');
                if (securityWarning) securityWarning.hidden = true;
                lockDashboard('Sign the access message with the selected wallet to continue.');
            }
            connectedWallet = walletAddress;
            connectedWalletType = walletType;
            connectedSolanaProviderName = walletType === 'SOLANA' ? solanaProviderName : null;
            const loginType = document.getElementById('wallet-login-type');
            if (loginType) loginType.value = walletType;
            const loginSolanaProvider = document.getElementById('wallet-login-solana-provider');
            if (loginSolanaProvider && solanaProviderName) loginSolanaProvider.value = solanaProviderName;
            const paymentSolanaProvider = document.getElementById('solana-wallet-select');
            if (paymentSolanaProvider && solanaProviderName) paymentSolanaProvider.value = solanaProviderName;
            updateWalletConnectionControls();
            updateWalletNetworkOptions();
            updatePayoutOptions('account');
            updatePayoutOptions('referral');
            updateWalletUIState(true);
            updateWalletDropdown();
            setWalletLoginStatus('Sign the access message in your wallet.', true);
            try {
                await ensureWalletSession();
            } catch (error) {
                if (getConnectedWalletOwnerKey() === owner) {
                    console.error('Wallet sign-in failed:', error);
                    lockDashboard(error?.code === 4001 ? 'Wallet signature was rejected. Sign the message to unlock the dashboard.' : (error.message || 'Unable to sign in with this wallet.'));
                }
                return;
            }
            if (getConnectedWalletOwnerKey() !== owner) return;
            try {
                const consentResponse = await walletFetch('/api/user/disclaimer-consent');
                const consent = await consentResponse.json();
                if (!consentResponse.ok) throw new Error(consent.error || 'Unable to check disclaimer acceptance.');
                if (getConnectedWalletOwnerKey() !== owner) return;
                if (consent.accepted && consent.version === DISCLAIMER_VERSION) {
                    await continueAfterDisclaimer();
                } else {
                    showDisclaimerGate();
                }
            } catch (error) {
                if (getConnectedWalletOwnerKey() === owner) {
                    console.error('Disclaimer status check failed:', error);
                    lockDashboard(error.message || 'Unable to check disclaimer acceptance. Sign in again to continue.');
                }
            }
        }

        function isRiskLockedAccount(account) {
            return account?.lock_reason === 'DLL' ||
                account?.lock_reason === 'MLL' ||
                Number(account?.permanent_lock) === 1;
        }

        function isPermanentlyLockedCopyAccount(account) {
            return account?.status === 'PERMANENTLY_LOCKED' ||
                account?.status === 'FAILED' ||
                account?.status === 'MLL_FAILED' ||
                account?.status === 'CLOSED' ||
                account?.lock_reason === 'MLL' ||
                Number(account?.permanent_lock) === 1;
        }

        function isSelectableTradingAccount(account) {
            return account?.status === 'ACTIVE' &&
                !isRiskLockedAccount(account) &&
                Number(account.admin_frozen) !== 1 &&
                Number(account.withdrawal_pending) !== 1 &&
                Number(account.pending_withdrawal_amount || 0) <= 0;
        }

        function populateTicketAccountOptions() {
            const select = document.getElementById('ticket-account-select');
            if (!select) return;
            const selected = select.value;
            select.innerHTML = '<option value="">General support (no account)</option>' +
                userAccounts.map(account => `<option value="${escapeHTML(account.id)}">${escapeHTML(account.plan_name)} (${escapeHTML(account.id)})</option>`).join('');
            if (userAccounts.some(account => account.id === selected)) select.value = selected;
        }

        async function silentSyncUserData(wallet) {
            try {
                const res = await walletFetch(`/api/accounts?wallet=${encodeURIComponent(wallet)}`);
                if (!res.ok) throw new Error('Unable to load wallet accounts.');
                const data = await res.json();
                if (!Array.isArray(data.accounts)) throw new Error('The wallet account list is unavailable.');
                userAccounts = data.accounts;
                updateMarketChatControls();
                populateTicketAccountOptions();

                const selectElem = document.getElementById('active-account-select');
                if (!selectElem) return true;
                const currentSelected = selectElem.value;
                const selectableAccounts = userAccounts.filter(isSelectableTradingAccount);
                const nextSelected = selectableAccounts.find(account => account.id === currentSelected)?.id ||
                    selectableAccounts.find(account => account.id === selectedAccountId)?.id ||
                    selectableAccounts[0]?.id ||
                    null;
                selectedAccountId = nextSelected;
                activeAccount = selectableAccounts.find(account => account.id === nextSelected) || null;

                if (selectableAccounts.length === 0) {
                    selectElem.innerHTML = '<option value="">No Unlocked Accounts Available</option>';
                    const openList = document.getElementById('open-trades-list');
                    if (openList) openList.innerHTML = '<tr><td colspan="9" style="text-align: center; color: #6b7280; padding: 24px;">No unlocked accounts available.</td></tr>';
                    displayedOpenTrades = [];
                    renderChartTradeOverlays([]);
                    calculateMetrics();
                } else {
                    let selectHtml = '';
                    selectableAccounts.forEach((acc) => {
                        selectHtml += `<option value="${acc.id}" ${acc.id === selectedAccountId ? 'selected' : ''}>${acc.plan_name} (${acc.id}) - Bal: $${acc.current_balance.toLocaleString()}</option>`;
                    });
                    if (selectElem.innerHTML !== selectHtml) selectElem.innerHTML = selectHtml;

                    selectElem.value = selectedAccountId;
                }

                if (selectedAccountId) {
                    calculateMetrics();
                    loadOpenTrades(selectedAccountId);
                }

                if (document.getElementById('accountsView')?.classList.contains('active')) renderAccountsPortfolioFlickerFree();
                return true;
            } catch (err) {
                console.error("Auto-sync error:", err);
                return false;
            }
        }

        function manualRefreshData() {
            if (!connectedWallet) { alert("Connect wallet first!"); return; }
            silentSyncUserData(connectedWallet);
            loadLeaderboard(currentLeaderboardMode);
            alert("Data refreshed successfully!");
        }

        function disconnectWallet() {
            setProfileOnboardingPending(false);
            walletOnboardingRequired = false;
            resetDashboardToTradeView();
            currentWalletIsAdmin = false;
            clearAdminOperationsNotices();
            currentWalletIsSupport = false;
            currentWalletIsBusinessDevelopment = false;
            currentWalletIsBusinessDevelopmentIntern = false;
            currentWalletIsDirectSupport = false;
            currentWalletIsDirectBusinessDevelopment = false;
            currentWalletCanReviewStaffActivity = false;
            setStaffShiftWorkspace(false, false);
            setCustomStaffWorkspace(null);
            setSupportStaffWorkspace(false);
            setBusinessDevelopmentWorkspace(false);
            connectedWallet = null;
            connectedWalletType = 'EVM';
            connectedSolanaProviderName = null;
            walletSessionGeneration++;
            disconnectMarketDataStream();
            walletSessionToken = null;
            walletSessionOwner = null;
            walletSessionExpiresAt = 0;
            walletSessionPromise = null;
            walletSoftLocked = false;
            document.body.classList.remove('wallet-soft-locked');
            const securityWarning = document.getElementById('wallet-security-warning');
            if (securityWarning) securityWarning.hidden = true;
            lockDashboard('Your wallet has been disconnected. Sign in again to access your dashboard.');
            availableWallets = [];
            updateWalletNetworkOptions();
            updatePayoutOptions('account');
            updatePayoutOptions('referral');
            updateWithdrawalPayoutSummary();
            userAccounts = [];
            accountHistoryWallet = null;
            clearAccountFinancialHistory();
            accountPerformanceData = { overall: null, accounts: [] };
            selectedAccountsPerformanceTab = 'overall';
            renderPerformanceUnavailable();
            renderAccountsPerformanceTabs();
            tradeCopyGroups = [];
            tradeCopyGroupsLoadedWallet = null;
            tradeCopyGroupsPromise = null;
            renderCopyTradingGroups();
            renderCopyAccountOverview();
            updateMarketChatControls();
            selectedAccountId = null;
            activeAccount = null;
            currentUserProfile = null;
            battlePassProfile = null;
            document.getElementById('battlepass-profile-card')?.setAttribute('hidden', '');
            document.getElementById('battlepass-profile-form')?.setAttribute('hidden', '');
            document.getElementById('battlepass-wallet-note').textContent = 'Connect your wallet to view your XP, points, tasks, and level titles.';

            updateWalletUIState(false);
            const adminNav = document.getElementById('admin-nav-item');
            if (adminNav) adminNav.style.display = 'none';
            if (document.getElementById('adminView')?.classList.contains('active')) switchView('tradeView');

            const actSelect = document.getElementById('active-account-select');
            if (actSelect) actSelect.innerHTML = '<option value="">No Accounts Available</option>';
            
            const accPort = document.getElementById('accounts-portfolio-container');
            if (accPort) accPort.innerHTML = '<p style="text-align: center; color: #6b7280; padding: 30px;">Connect wallet to view your accounts.</p>';
            
            const openList = document.getElementById('open-trades-list');
            if (openList) openList.innerHTML = '<tr><td colspan="9" style="text-align: center; color: #6b7280; padding: 24px;">Select an account to view open positions.</td></tr>';
            const ticketList = document.getElementById('user-ticket-list');
            if (ticketList) ticketList.innerHTML = '<p class="account-chart-empty">Connect your wallet to view tickets.</p>';
            const ticketAccount = document.getElementById('ticket-account-select');
            if (ticketAccount) ticketAccount.innerHTML = '<option value="">General support (no account)</option>';
            const reviewUsername = document.getElementById('review-username');
            if (reviewUsername) reviewUsername.value = '';
            const reviewSubmit = document.querySelector('#user-review-form button[type="submit"]');
            if (reviewSubmit) reviewSubmit.disabled = true;
            userReviewAccounts = [];
            const reviewAccountSelect = document.getElementById('review-account');
            if (reviewAccountSelect) {
                reviewAccountSelect.disabled = true;
                reviewAccountSelect.innerHTML = '<option value="">Connect wallet to check eligibility</option>';
            }
            const reviewComment = document.getElementById('review-comment');
            if (reviewComment) reviewComment.value = '';
            const reviewFeedback = document.getElementById('review-form-feedback');
            if (reviewFeedback) reviewFeedback.textContent = 'Connect your wallet and set up a profile username to submit a review.';
            
            const setupBox = document.getElementById('profile-setup-box');
            const dispBox = document.getElementById('profile-display-box');
            const editBtn = document.getElementById('btn-toggle-edit');
            if (setupBox) setupBox.style.display = 'block';
            if (dispBox) dispBox.style.display = 'none';
            if (editBtn) editBtn.style.display = 'none';

        }

        async function checkRole() {
            try {
                const res = await walletFetch('/api/auth/role');
                if (!res.ok) throw new Error('Unable to verify wallet role.');
                const data = await res.json();
                currentWalletIsAdmin = Boolean(data.isAdmin);
                if (!currentWalletIsAdmin) clearAdminOperationsNotices();
                currentWalletIsSupport = Boolean(data.isSupportStaff) && !currentWalletIsAdmin;
                currentWalletIsBusinessDevelopment = Boolean(data.isBusinessDevelopment) && !currentWalletIsAdmin;
                currentWalletIsBusinessDevelopmentIntern = Boolean(data.isBusinessDevelopmentIntern) && !currentWalletIsAdmin;
                currentWalletIsDirectSupport = Boolean(data.isDirectSupportStaff) && !currentWalletIsAdmin;
                currentWalletIsDirectBusinessDevelopment =
                    Boolean(data.isDirectBusinessDevelopmentStaff) && !currentWalletIsAdmin;
                currentCustomStaffRole = !currentWalletIsAdmin &&
                    !currentWalletIsDirectSupport && !currentWalletIsDirectBusinessDevelopment &&
                    data.isCustomStaff ? data.customStaffRole : null;
                currentWalletCanReviewStaffActivity = currentWalletIsAdmin ||
                    Boolean(currentCustomStaffRole?.views.includes('staff_activity'));
                setStaffShiftWorkspace(
                    !currentWalletIsAdmin && !currentWalletIsBusinessDevelopmentIntern &&
                        (currentWalletIsSupport || currentWalletIsBusinessDevelopment || Boolean(currentCustomStaffRole)),
                    currentWalletCanReviewStaffActivity
                );
                const adminNav = document.getElementById('admin-nav-item');
                if (adminNav) adminNav.style.display = currentWalletIsAdmin ? 'inline-block' : 'none';
                const supportNav = document.getElementById('support-nav-item');
                if (supportNav) supportNav.hidden = !currentWalletIsSupport;
                const internActivityNote = document.getElementById('bd-intern-activity-note');
                if (internActivityNote) internActivityNote.hidden = !currentWalletIsBusinessDevelopmentIntern;
                const consoleAdminNav = document.getElementById('console-admin-nav-item');
                const consoleAdminEducationNav = document.getElementById('console-admin-education-nav-item');
                const consoleAdminMaintenanceNav = document.getElementById('console-admin-maintenance-nav-item');
                const consoleSupportNav = document.getElementById('console-support-nav-item');
                if (consoleAdminNav) consoleAdminNav.hidden = !currentWalletIsAdmin;
                if (consoleAdminEducationNav) consoleAdminEducationNav.hidden = !currentWalletIsAdmin;
                if (consoleAdminMaintenanceNav) consoleAdminMaintenanceNav.hidden = !currentWalletIsAdmin;
                if (consoleSupportNav) consoleSupportNav.hidden = !currentWalletIsSupport;
                const businessDevelopmentNav = document.getElementById('business-development-nav-item');
                if (businessDevelopmentNav) businessDevelopmentNav.hidden = !currentWalletIsBusinessDevelopment;
                const consoleBusinessDevelopmentNav = document.getElementById('console-business-development-nav-item');
                if (consoleBusinessDevelopmentNav) consoleBusinessDevelopmentNav.hidden = !currentWalletIsBusinessDevelopment;
                updateMaintenanceNavigation();
                const activeView = document.querySelector('.view-panel.active')?.id;
                const pageId = maintenanceViewPages[activeView];
                if (!currentWalletIsAdmin && pageId && maintenanceStatuses[pageId]) switchView(activeView);
                return {
                    isAdmin: currentWalletIsAdmin,
                    isSupportStaff: currentWalletIsSupport,
                    isBusinessDevelopment: currentWalletIsBusinessDevelopment,
                    isBusinessDevelopmentIntern: currentWalletIsBusinessDevelopmentIntern,
                    isDirectSupportStaff: currentWalletIsDirectSupport,
                    isDirectBusinessDevelopmentStaff: currentWalletIsDirectBusinessDevelopment,
                    isCustomStaff: Boolean(currentCustomStaffRole),
                    canReviewStaffActivity: currentWalletCanReviewStaffActivity,
                    customStaffRole: currentCustomStaffRole
                };
            } catch (err) {
                console.error(err);
                currentWalletIsAdmin = false;
                clearAdminOperationsNotices();
                currentWalletIsSupport = false;
                currentWalletIsBusinessDevelopment = false;
                currentWalletIsBusinessDevelopmentIntern = false;
                currentWalletIsDirectSupport = false;
                currentWalletIsDirectBusinessDevelopment = false;
                currentCustomStaffRole = null;
                currentWalletCanReviewStaffActivity = false;
                setStaffShiftWorkspace(false, false);
                const adminNav = document.getElementById('admin-nav-item');
                if (adminNav) adminNav.style.display = 'none';
                const supportNav = document.getElementById('support-nav-item');
                if (supportNav) supportNav.hidden = true;
                const consoleAdminNav = document.getElementById('console-admin-nav-item');
                const consoleAdminEducationNav = document.getElementById('console-admin-education-nav-item');
                const consoleAdminMaintenanceNav = document.getElementById('console-admin-maintenance-nav-item');
                const consoleSupportNav = document.getElementById('console-support-nav-item');
                if (consoleAdminNav) consoleAdminNav.hidden = true;
                if (consoleAdminEducationNav) consoleAdminEducationNav.hidden = true;
                if (consoleAdminMaintenanceNav) consoleAdminMaintenanceNav.hidden = true;
                if (consoleSupportNav) consoleSupportNav.hidden = true;
                const businessDevelopmentNav = document.getElementById('business-development-nav-item');
                if (businessDevelopmentNav) businessDevelopmentNav.hidden = true;
                const consoleBusinessDevelopmentNav = document.getElementById('console-business-development-nav-item');
                if (consoleBusinessDevelopmentNav) consoleBusinessDevelopmentNav.hidden = true;
                return { isAdmin: false, isSupportStaff: false, isBusinessDevelopment: false, isCustomStaff: false, canReviewStaffActivity: false, customStaffRole: null };
            }
        }

        async function loadUserAccounts(wallet, waitForPortfolio = false) {
            const walletKey = getConnectedWalletOwnerKey() || wallet || null;
            if (accountHistoryWallet !== walletKey) {
                clearAccountFinancialHistory();
                accountHistoryWallet = walletKey;
            }
            const synced = await silentSyncUserData(wallet);
            const portfolioRender = renderAccountsPortfolioFlickerFree();
            if (waitForPortfolio) await portfolioRender;
            return synced;
        }

        function clearAccountFinancialHistory() {
            closeWithdrawalRequest();
            const withdrawalList = document.getElementById('account-withdrawals-list');
            const purchaseList = document.getElementById('account-purchases-list');
            if (withdrawalList) withdrawalList.innerHTML = '<p class="workspace-empty-state">Connect your wallet to view withdrawal history.</p>';
            if (purchaseList) purchaseList.innerHTML = '<p class="workspace-empty-state">Connect your wallet to view account purchase history.</p>';
            accountPurchases = [];
            accountWithdrawals = [];
            accountStatementOwner = null;
            const downloadButton = document.getElementById('download-account-purchase-statement');
            if (downloadButton) downloadButton.disabled = true;
            const withdrawalDownloadButton = document.getElementById('download-account-withdrawal-statement');
            if (withdrawalDownloadButton) withdrawalDownloadButton.disabled = true;
            const withdrawalFeedback = document.getElementById('account-withdrawals-feedback');
            const purchaseFeedback = document.getElementById('account-purchases-feedback');
            if (withdrawalFeedback) withdrawalFeedback.textContent = '';
            if (purchaseFeedback) purchaseFeedback.textContent = '';
            const cashBalance = document.getElementById('user-cash-balance');
            const cashHistory = document.getElementById('cash-balance-history');
            const cashFeedback = document.getElementById('cash-balance-feedback');
            if (cashBalance) cashBalance.textContent = '$0.00 USD';
            if (cashHistory) cashHistory.innerHTML = '<p class="workspace-empty-state">Connect wallet to view cash balance history.</p>';
            if (cashFeedback) cashFeedback.textContent = '';
            withdrawalAvailability = [];
            selectedWithdrawalAccountId = null;
        }

        function switchAccountsSection(section) {
            if (!['portfolio', 'withdrawals', 'payments'].includes(section)) return;
            const sectionCopy = {
                portfolio: ['ACCOUNT OVERVIEW', 'Your accounts', 'Review account performance, limits, and status. Expand an account for trade history and daily results.'],
                withdrawals: ['ACCOUNT PAYOUTS', 'Withdrawals', 'Request a payout, choose your payout network, and track each withdrawal through completion.'],
                payments: ['TRANSACTION HISTORY', 'Transactions', 'Review verified account purchases and download printable payment statements.']
            }[section];
            const eyebrow = document.getElementById('accounts-view-eyebrow');
            const title = document.getElementById('accounts-view-title');
            const description = document.getElementById('accounts-view-description');
            if (eyebrow) eyebrow.textContent = sectionCopy[0];
            if (title) title.textContent = sectionCopy[1];
            if (description) description.textContent = sectionCopy[2];
            document.querySelectorAll('[data-accounts-section-tab]').forEach(tab => {
                const active = tab.dataset.accountsSectionTab === section;
                tab.classList.toggle('is-active', active);
                tab.setAttribute('aria-selected', String(active));
            });
            document.querySelectorAll('#accountsView [id^="accounts-panel-"]').forEach(panel => {
                panel.hidden = panel.id !== `accounts-panel-${section}`;
            });
            if (section === 'withdrawals') {
                loadAccountWithdrawalHistory();
                loadUserCashBalance();
            }
            if (section === 'payments') loadAccountPurchaseHistory();
        }

        function switchDashboardSection(section) {
            const sections = {
                portfolio: { view: 'accountsView', accountSection: 'portfolio' },
                withdrawals: { view: 'accountsView', accountSection: 'withdrawals' },
                payments: { view: 'accountsView', accountSection: 'payments' },
                profile: { view: 'profileView' }
            };
            const destination = sections[section];
            if (!destination) return;
            switchView(destination.view);
            if (destination.accountSection) switchAccountsSection(destination.accountSection);
            document.querySelectorAll('#nav-menu [data-dashboard-section], .console-navigation-menu [data-dashboard-section]').forEach(tab => {
                tab.classList.toggle('active', tab.dataset.dashboardSection === section);
            });
        }

        function formatAccountCurrency(value) {
            const amount = Number(value);
            return `$${(Number.isFinite(amount) ? amount : 0).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            })}`;
        }

        function formatAccountHistoryDate(value) {
            if (!value) return '—';
            const timestamp = String(value).includes('T') ? String(value) : `${String(value).replace(' ', 'T')}Z`;
            const date = new Date(timestamp);
            return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
        }

        function transactionHashMarkup(chainId, transactionHash) {
            if (!transactionHash) return '<span class="account-finance-muted">Transaction ID not added yet</span>';
            const explorerUrl = getTransactionExplorerUrl(chainId, transactionHash);
            const displayHash = `${String(transactionHash).slice(0, 10)}…${String(transactionHash).slice(-8)}`;
            return explorerUrl
                ? `<a href="${escapeHTML(explorerUrl)}" target="_blank" rel="noopener noreferrer">${escapeHTML(displayHash)}</a>`
                : `<code>${escapeHTML(transactionHash)}</code>`;
        }

        function renderAccountFinanceTable(headers, rows) {
            const headerCells = headers.map(header => `<th scope="col">${escapeHTML(header)}</th>`).join('');
            return `<div class="table-responsive"><table class="account-finance-table"><thead><tr>${headerCells}</tr></thead><tbody>${rows}</tbody></table></div>`;
        }

        async function loadUserCashBalance() {
            const balanceElement = document.getElementById('user-cash-balance');
            const historyElement = document.getElementById('cash-balance-history');
            if (!balanceElement || !historyElement) return;
            if (!connectedWallet) {
                balanceElement.textContent = '$0.00 USD';
                historyElement.innerHTML = '<p class="workspace-empty-state">Connect wallet to view cash balance history.</p>';
                return;
            }
            try {
                const response = await walletFetch('/api/user/cash-balance');
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to load your cash balance.');
                balanceElement.textContent = `${formatAccountCurrency(data.balance_usd)} USD`;
                const entries = data.entries || [];
                historyElement.innerHTML = entries.length
                    ? renderAccountFinanceTable(
                        ['Date', 'Entry', 'Change', 'Balance'],
                        entries.map(entry => `<tr>
                            <td>${escapeHTML(formatAccountHistoryDate(entry.created_at))}</td>
                            <td>${escapeHTML(entry.description || entry.entry_type)}${entry.reference_id ? `<small>${escapeHTML(entry.reference_id)}</small>` : ''}</td>
                            <td>${Number(entry.delta_usd) >= 0 ? '+' : ''}${escapeHTML(formatAccountCurrency(entry.delta_usd))}</td>
                            <td>${escapeHTML(formatAccountCurrency(entry.balance_after_usd))}</td>
                        </tr>`).join('')
                    )
                    : '<p class="workspace-empty-state">No cash balance activity yet.</p>';
            } catch (error) {
                console.error('Cash balance load error:', error);
                historyElement.innerHTML = `<p class="support-feedback">${escapeHTML(error.message)}</p>`;
            }
        }

        async function requestCashBalanceWithdrawal() {
            const feedback = document.getElementById('cash-balance-feedback');
            const amount = Math.round(Number(document.getElementById('cash-balance-withdrawal-amount')?.value) * 100) / 100;
            if (feedback) feedback.textContent = '';
            if (!connectedWallet) { if (feedback) feedback.textContent = 'Connect your wallet first.'; return; }
            if (!Number.isFinite(amount) || amount <= 0) { if (feedback) feedback.textContent = 'Enter a positive amount in USD.'; return; }
            const userAmount = Math.round(amount * 0.9 * 100) / 100;
            const adminShare = Math.round((amount - userAmount) * 100) / 100;
            let payout;
            try {
                payout = getSelectedPayoutOptions('account');
            } catch (error) {
                if (feedback) feedback.textContent = error.message;
                return;
            }
            if (!confirm(`Withdraw $${amount.toFixed(2)} gross? You receive $${userAmount.toFixed(2)} and the admin share is $${adminShare.toFixed(2)} (10%). Network: ${getPayoutNetworkLabel(payout.payout_chain_id)} · ${payout.payout_asset}.`)) return;
            const button = document.getElementById('request-cash-balance-withdrawal');
            if (button) button.disabled = true;
            try {
                const authorization = await signedTradeAuthorization();
                const response = await walletFetch('/api/withdrawals/cash-balance/request', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        ...authorization,
                        wallet_address: connectedWallet,
                        amount,
                        ...payout
                    })
                });
                const data = await response.json();
                if (!response.ok || !data.success) throw new Error(data.error || 'Unable to submit the cash withdrawal.');
                if (feedback) feedback.textContent = data.message;
                document.getElementById('cash-balance-withdrawal-amount').value = '';
                await Promise.all([loadUserCashBalance(), loadAccountWithdrawalHistory()]);
            } catch (error) {
                console.error('Cash balance withdrawal error:', error);
                if (feedback) feedback.textContent = error.message || 'Unable to submit the cash withdrawal.';
            } finally {
                if (button) button.disabled = false;
            }
        }

        async function loadAccountWithdrawalHistory() {
            const list = document.getElementById('account-withdrawals-list');
            const feedback = document.getElementById('account-withdrawals-feedback');
            if (!list) return;
            if (!connectedWallet) {
                list.innerHTML = '<p class="workspace-empty-state">Connect your wallet to view withdrawal history.</p>';
                return;
            }
            const walletKey = getConnectedWalletOwnerKey();
            list.innerHTML = '<p class="workspace-empty-state">Loading withdrawal history…</p>';
            if (feedback) feedback.textContent = '';
            try {
                const response = await walletFetch('/api/user/account-withdrawals');
                const data = await readApiJson(response, 'Withdrawal history');
                if (!response.ok) throw new Error(data.error || 'Unable to load withdrawal history.');
                if (walletKey !== getConnectedWalletOwnerKey()) return;
                const withdrawals = data.withdrawals || [];
                accountWithdrawals = withdrawals;
                accountStatementOwner = data.statement_owner || accountStatementOwner;
                const downloadButton = document.getElementById('download-account-withdrawal-statement');
                if (downloadButton) downloadButton.disabled = withdrawals.length === 0;
                if (!withdrawals.length) {
                    list.innerHTML = '<p class="workspace-empty-state">No account withdrawals have been requested.</p>';
                    return;
                }
                const rows = withdrawals.map(withdrawal => {
                    const status = String(withdrawal.status || 'UNKNOWN').toUpperCase();
                    const statusClass = ['PENDING', 'APPROVED', 'PAID', 'REJECTED'].includes(status) ? status.toLowerCase() : 'unknown';
                    const gross = Number(withdrawal.gross_amount) || 0;
                    const userAmount = withdrawal.user_amount == null ? gross * 0.9 : Number(withdrawal.user_amount);
                    const destination = withdrawal.payout_chain_id
                        ? `${escapeHTML(withdrawal.payout_asset || 'USDT')} · ${escapeHTML(getPayoutNetworkLabel(withdrawal.payout_chain_id))}`
                        : 'Not recorded';
                    return `
                        <tr>
                            <td><strong>${escapeHTML(withdrawal.plan_name || 'Trading account')}</strong><small>Account ${escapeHTML(withdrawal.account_id || '—')}</small></td>
                            <td class="account-finance-amount">${formatAccountCurrency(gross)} USDT</td>
                            <td class="account-finance-amount">${formatAccountCurrency(userAmount)} USDT</td>
                            <td>${destination}</td>
                            <td>${escapeHTML(formatAccountHistoryDate(withdrawal.created_at))}</td>
                            <td><span class="account-finance-status is-${statusClass}">${escapeHTML(status)}</span></td>
                            <td class="account-finance-transaction">${transactionHashMarkup(withdrawal.payout_chain_id, withdrawal.payout_tx_hash)}</td>
                        </tr>
                    `;
                }).join('');
                list.innerHTML = renderAccountFinanceTable(
                    ['Account', 'Requested', 'Your share', 'Destination', 'Requested on', 'Status', 'Transaction ID'],
                    rows
                );
            } catch (error) {
                if (walletKey !== getConnectedWalletOwnerKey()) return;
                list.innerHTML = '';
                if (feedback) feedback.textContent = error.message || 'Unable to load withdrawal history.';
            }
        }

        async function loadAccountPurchaseHistory() {
            const list = document.getElementById('account-purchases-list');
            const feedback = document.getElementById('account-purchases-feedback');
            if (!list) return;
            if (!connectedWallet) {
                list.innerHTML = '<p class="workspace-empty-state">Connect your wallet to view account purchase history.</p>';
                return;
            }
            const walletKey = getConnectedWalletOwnerKey();
            list.innerHTML = '<p class="workspace-empty-state">Loading account purchases…</p>';
            if (feedback) feedback.textContent = '';
            try {
                const response = await walletFetch('/api/user/account-purchases');
                const data = await readApiJson(response, 'Account purchase history');
                if (!response.ok) throw new Error(data.error || 'Unable to load account purchase history.');
                if (walletKey !== getConnectedWalletOwnerKey()) return;
                const purchases = data.purchases || [];
                accountPurchases = purchases;
                accountStatementOwner = data.statement_owner || accountStatementOwner;
                const downloadButton = document.getElementById('download-account-purchase-statement');
                if (downloadButton) downloadButton.disabled = purchases.length === 0;
                if (!purchases.length) {
                    list.innerHTML = '<p class="workspace-empty-state">No verified account purchases found.</p>';
                    return;
                }
                const rows = purchases.map(purchase => `
                    <tr>
                        <td><strong>${escapeHTML(purchase.plan_name || 'Trading account')}</strong><small>${Number(purchase.quantity) || 1} account${Number(purchase.quantity) === 1 ? '' : 's'} purchased</small></td>
                        <td class="account-finance-amount">${formatAccountCurrency(purchase.amount_usdt)} USDT</td>
                        <td>${escapeHTML(purchase.payment_asset || 'USDT')}</td>
                        <td>${escapeHTML(getPayoutNetworkLabel(purchase.chain_id))}</td>
                        <td>${escapeHTML(formatAccountHistoryDate(purchase.created_at))}</td>
                        <td><span class="account-finance-status is-paid">VERIFIED</span></td>
                        <td class="account-finance-transaction">${transactionHashMarkup(purchase.chain_id, purchase.tx_hash)}</td>
                    </tr>
                `).join('');
                list.innerHTML = renderAccountFinanceTable(
                    ['Purchase', 'Total paid', 'Payment asset', 'Network', 'Purchased on', 'Status', 'Transaction ID'],
                    rows
                );
            } catch (error) {
                if (walletKey !== getConnectedWalletOwnerKey()) return;
                list.innerHTML = '';
                if (feedback) feedback.textContent = error.message || 'Unable to load account purchase history.';
            }
        }

        function statementDateParts(value) {
            const rawTimestamp = String(value || '');
            const timestamp = rawTimestamp.includes('T') ? rawTimestamp : `${rawTimestamp.replace(' ', 'T')}Z`;
            const date = new Date(timestamp);
            if (Number.isNaN(date.getTime())) return ['', rawTimestamp, ''];
            const iso = date.toISOString();
            const day = new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'UTC' }).format(date);
            return [day, iso.slice(0, 10), `${iso.slice(11, 19)} UTC`];
        }

        function formatStatementAmount(value) {
            const amount = Number(value);
            return (Number.isFinite(amount) ? amount : 0).toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
        }

        async function accountStatementLogoDataUrl() {
            const response = await fetch('/favicon.png');
            if (!response.ok) throw new Error('Unable to load the Blastrr logo for the statement.');
            const logoBlob = await response.blob();
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result);
                reader.onerror = () => reject(new Error('Unable to prepare the statement logo.'));
                reader.readAsDataURL(logoBlob);
            });
        }

        async function downloadAccountFinancialStatement(filename, title, columns, rows, feedbackId) {
            if (!rows.length) return;
            const feedback = document.getElementById(feedbackId);
            const owner = { ...(accountStatementOwner || {}) };
            const profileName = currentUserProfile?.username || '';
            const walletAddress = connectedWallet || '';
            try {
                const logo = await accountStatementLogoDataUrl();
                const name = owner.name || profileName || 'Not set';
                const wallet = owner.wallet_address || walletAddress || 'Not available';
                const tableRows = rows.map(row => `<tr>${row.map(value => `<td>${escapeHTML(value)}</td>`).join('')}</tr>`).join('');
                const documentHtml = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHTML(title)} - Blastrr</title>
<style>
    @page { size: A4; margin: 18mm; }
    * { box-sizing: border-box; }
    body { margin: 0; color: #172033; background: #fff; font: 14px/1.5 Arial, Helvetica, sans-serif; }
    .sheet { max-width: 900px; margin: 0 auto; padding: 34px; }
    .letterhead { display: flex; align-items: center; gap: 14px; padding-bottom: 18px; border-bottom: 3px solid #6d35c5; }
    .letterhead img { width: 52px; height: 52px; object-fit: contain; }
    .brand { display: grid; gap: 2px; }
    .brand strong { color: #26123e; font-size: 22px; letter-spacing: .08em; }
    .brand a { color: #5b2ca0; text-decoration: none; }
    .document-type { margin-left: auto; color: #4b5563; font-size: 13px; font-weight: 700; text-align: right; }
    h1 { margin: 24px 0 16px; color: #171326; font-size: 24px; }
    .owner { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 24px; margin: 0 0 24px; padding: 15px; border: 1px solid #d9dce4; border-radius: 8px; background: #f8f8fb; }
    .owner div { min-width: 0; }
    .owner dt { color: #5b6472; font-size: 11px; font-weight: 700; text-transform: uppercase; }
    .owner dd { margin: 3px 0 0; overflow-wrap: anywhere; }
    .owner code { font: 12px/1.5 Consolas, monospace; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 10px 9px; border-bottom: 1px solid #e1e4eb; text-align: left; vertical-align: top; }
    th { background: #f0edf7; color: #33204e; font-size: 11px; text-transform: uppercase; }
    td:last-child, th:last-child { text-align: right; white-space: nowrap; }
    footer { margin-top: 30px; padding-top: 12px; border-top: 1px solid #d9dce4; color: #667085; font-size: 11px; }
    .print-button { margin-top: 22px; padding: 10px 15px; border: 0; border-radius: 6px; background: #6034a6; color: white; font-weight: 700; cursor: pointer; }
    @media print { .sheet { padding: 0; } .print-button { display: none; } }
    @media (max-width: 600px) { .sheet { padding: 18px; } .owner { grid-template-columns: 1fr; } .document-type { font-size: 11px; } }
</style>
</head>
<body>
<main class="sheet">
    <header class="letterhead">
        <img src="${logo}" alt="Blastrr logo">
        <div class="brand"><strong>BLASTRR</strong><a href="https://blastrr.com">https://blastrr.com</a></div>
        <span class="document-type">ACCOUNT STATEMENT</span>
    </header>
    <h1>${escapeHTML(title)}</h1>
    <dl class="owner">
        <div><dt>Name / username</dt><dd>${escapeHTML(name)}</dd></div>
        <div><dt>Wallet</dt><dd><code>${escapeHTML(wallet)}</code></dd></div>
        <div><dt>Period</dt><dd>All time</dd></div>
        <div><dt>Generated (UTC)</dt><dd>${escapeHTML(new Date().toISOString().replace('T', ' ').replace('Z', ' UTC'))}</dd></div>
    </dl>
    <table>
        <thead><tr>${columns.map(column => `<th>${escapeHTML(column)}</th>`).join('')}</tr></thead>
        <tbody>${tableRows || `<tr><td colspan="${columns.length}">No statement entries found.</td></tr>`}</tbody>
    </table>
    <footer>Generated from account records available in the Blastrr platform. Visit <a href="https://blastrr.com">blastrr.com</a>.</footer>
    <button class="print-button" type="button" onclick="window.print()">Print / Save as PDF</button>
</main>
</body>
</html>`;
                const blobUrl = URL.createObjectURL(new Blob([documentHtml], { type: 'text/html;charset=utf-8' }));
                const link = document.createElement('a');
                link.href = blobUrl;
                link.download = filename;
                document.body.appendChild(link);
                link.click();
                link.remove();
                window.setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
                if (feedback) feedback.textContent = '';
            } catch (error) {
                if (feedback) feedback.textContent = error.message || 'Unable to create the account statement.';
            }
        }

        function downloadAccountPurchaseStatement() {
            const purchases = [...accountPurchases].sort((left, right) => (
                new Date(String(left.created_at || '').replace(' ', 'T') + (String(left.created_at || '').includes('T') ? '' : 'Z')) -
                new Date(String(right.created_at || '').replace(' ', 'T') + (String(right.created_at || '').includes('T') ? '' : 'Z'))
            ));
            const rows = purchases.map(purchase => [
                ...statementDateParts(purchase.created_at),
                formatStatementAmount(purchase.amount_usdt)
            ]);
            return downloadAccountFinancialStatement(
                'account-purchase-statement.html',
                'Account Purchase Statement',
                ['Day', 'Date', 'Time (UTC)', 'Amount (USDT)'],
                rows,
                'account-purchases-feedback'
            );
        }

        function downloadAccountWithdrawalStatement() {
            const withdrawals = [...accountWithdrawals].sort((left, right) => (
                new Date(String(left.created_at || '').replace(' ', 'T') + (String(left.created_at || '').includes('T') ? '' : 'Z')) -
                new Date(String(right.created_at || '').replace(' ', 'T') + (String(right.created_at || '').includes('T') ? '' : 'Z'))
            ));
            const rows = withdrawals.map(withdrawal => {
                const gross = Number(withdrawal.gross_amount) || 0;
                const netAmount = withdrawal.user_amount == null ? gross * 0.9 : Number(withdrawal.user_amount);
                return [
                    ...statementDateParts(withdrawal.created_at),
                    formatStatementAmount(netAmount),
                    String(withdrawal.status || 'UNKNOWN').toUpperCase()
                ];
            });
            return downloadAccountFinancialStatement(
                'account-withdrawal-statement.html',
                'Account Withdrawal Statement',
                ['Day', 'Date', 'Time (UTC)', 'Amount (USDT)', 'Status'],
                rows,
                'account-withdrawals-feedback'
            );
        }

        async function loadTradeCopyGroups(forceRefresh = false) {
            const walletKey = getConnectedWalletOwnerKey();
            if (!walletKey || (!forceRefresh && tradeCopyGroupsLoadedWallet === walletKey)) return;
            if (tradeCopyGroupsPromise) await tradeCopyGroupsPromise;
            if (!forceRefresh && tradeCopyGroupsLoadedWallet === walletKey) return;

            const request = (async () => {
                const response = await walletFetch('/api/trade-copy/groups');
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to load copy-trading groups.');
                if (getConnectedWalletOwnerKey() !== walletKey) return;
                tradeCopyGroups = data.groups || [];
                tradeCopyGroupsLoadedWallet = walletKey;
                renderCopyTradingGroups();
                renderCopyAccountOverview();
                refreshAccountMinimizedOverviews();
                const accountsStatus = document.getElementById('accounts-copy-trading-status');
                if (accountsStatus) accountsStatus.textContent = '';
            })();
            tradeCopyGroupsPromise = request;
            try {
                await request;
            } finally {
                if (tradeCopyGroupsPromise === request) tradeCopyGroupsPromise = null;
            }
        }

        async function loadCopyTradingPage() {
            const status = document.getElementById('copy-trading-status');
            try {
                await loadUserAccounts(connectedWallet, true);
                await loadTradeCopyGroups(true);
                renderCopyTradingGroups();
                renderCopyAccountOverview();
                if (status) status.textContent = '';
            } catch (error) {
                if (status) status.textContent = error.message || 'Unable to load copy-trading groups.';
            }
        }

        function formatPerformanceMoney(value) {
            if (value === null || value === undefined || value === '') return '—';
            const amount = Number(value);
            if (!Number.isFinite(amount)) return '—';
            const sign = amount < 0 ? '−' : '';
            return `${sign}$${Math.abs(amount).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            })}`;
        }

        function renderPerformanceMetrics(container, metrics, { scope = 'overall' } = {}) {
            if (!container) return;
            if (!metrics) {
                container.innerHTML = '<p class="workspace-empty-state">Performance data is unavailable. Refresh to try again.</p>';
                return;
            }
            const items = [];
            if (scope === 'overall') {
                items.push(
                    ['Active accounts', Number(metrics.activeAccountCount ?? metrics.accountCount ?? 0).toLocaleString()],
                    ['DLL-locked accounts', Number(metrics.dllLockedAccountCount || 0).toLocaleString()],
                    ['Starting capital', formatPerformanceMoney(metrics.initialBalance)],
                    ['Current balance', formatPerformanceMoney(metrics.currentBalance)]
                );
            }
            items.push(
                ['Closed trades', Number(metrics.closedTrades || 0).toLocaleString()],
                ['Wins / losses', `${Number(metrics.winningTrades || 0).toLocaleString()} / ${Number(metrics.losingTrades || 0).toLocaleString()}`],
                ['Win rate', metrics.winRatePercent != null && Number.isFinite(Number(metrics.winRatePercent)) ? `${Number(metrics.winRatePercent).toFixed(1)}%` : '—'],
                ['Average win', formatPerformanceMoney(metrics.averageWin)],
                ['Average loss', formatPerformanceMoney(metrics.averageLoss)],
                ['Break-even trades', Number(metrics.breakEvenTrades || 0).toLocaleString()],
                ['Avg win/loss (R:R)', metrics.winLossRatio != null && Number.isFinite(Number(metrics.winLossRatio)) ? `${Number(metrics.winLossRatio).toFixed(2)} : 1` : '—'],
                ['Profit factor', metrics.profitFactor != null && Number.isFinite(Number(metrics.profitFactor)) ? Number(metrics.profitFactor).toFixed(2) : '—'],
                ['Net realized P&L', formatPerformanceMoney(metrics.netRealizedPnl)],
                ['Expectancy / trade', formatPerformanceMoney(metrics.expectancy)],
                ['Best trade', formatPerformanceMoney(metrics.bestTrade)],
                ['Worst trade', formatPerformanceMoney(metrics.worstTrade)],
                ['Open positions', Number(metrics.openTrades || 0).toLocaleString()],
                ['Pending orders', Number(metrics.pendingOrders || 0).toLocaleString()]
            );
            container.innerHTML = items.map(([label, value]) => {
                const numericValue = Number(String(value).replace(/[−$,]/g, ''));
                const hasNumericValue = value !== '—' && Number.isFinite(numericValue);
                let tone = '';
                if (hasNumericValue && (label === 'Net realized P&L' || label === 'Expectancy / trade')) {
                    tone = numericValue >= 0 ? ' is-positive' : ' is-negative';
                } else if (hasNumericValue && (label === 'Average win' || label === 'Best trade')) {
                    tone = ' is-positive';
                } else if (hasNumericValue && (label === 'Average loss' || label === 'Worst trade')) {
                    tone = ' is-negative';
                }
                const title = label === 'Avg win/loss (R:R)'
                    ? 'Average winning PnL divided by the absolute average losing PnL.'
                    : label === 'Profit factor'
                        ? 'Gross profit divided by gross losses.'
                        : '';
                return `<div class="performance-stat"><span${title ? ` title="${title}"` : ''}>${label}</span><strong class="performance-stat-value${tone}">${value}</strong></div>`;
            }).join('');
        }

        function renderAccountsPerformanceTabs() {
            const tabs = document.getElementById('accounts-performance-tabs');
            const summary = document.getElementById('accounts-performance-summary');
            if (!tabs || !summary) return;
            const accounts = accountPerformanceData.accounts || [];
            const selectedExists = selectedAccountsPerformanceTab === 'overall' ||
                accounts.some(account => String(account.accountId) === selectedAccountsPerformanceTab);
            if (!selectedExists) selectedAccountsPerformanceTab = 'overall';
            tabs.innerHTML = [
                { id: 'overall', label: 'Overall' },
                ...accounts.map(account => ({ id: String(account.accountId), label: account.planName }))
            ].map(tab => `<button id="account-performance-tab-${escapeHTML(tab.id)}" class="account-performance-tab${selectedAccountsPerformanceTab === tab.id ? ' is-active' : ''}"
                type="button" role="tab" aria-selected="${selectedAccountsPerformanceTab === tab.id}"
                aria-controls="accounts-performance-summary"
                data-performance-account="${escapeHTML(tab.id)}">${escapeHTML(tab.label)}</button>`).join('');
            const selectedAccount = accounts.find(account => String(account.accountId) === selectedAccountsPerformanceTab);
            const overall = selectedAccountsPerformanceTab === 'overall';
            const heading = document.getElementById('accounts-performance-heading');
            summary.setAttribute('aria-labelledby', `account-performance-tab-${selectedAccountsPerformanceTab}`);
            if (heading) heading.textContent = overall
                ? 'Lifetime account performance'
                : `${selectedAccount.planName} performance`;
            renderPerformanceMetrics(summary, overall ? accountPerformanceData.overall : selectedAccount?.metrics, {
                scope: overall ? 'overall' : 'account'
            });
        }

        function selectAccountsPerformanceTab(accountId) {
            if (accountId !== 'overall' &&
                !(accountPerformanceData.accounts || []).some(account => String(account.accountId) === accountId)) return;
            selectedAccountsPerformanceTab = accountId;
            renderAccountsPerformanceTabs();
        }

        function renderPortfolioPerformance() {
            renderPerformanceMetrics(
                document.getElementById('copy-overall-performance'),
                accountPerformanceData.overall,
                { scope: 'overall' }
            );
            renderAccountsPerformanceTabs();
            for (const account of accountPerformanceData.accounts || []) {
                const container = document.getElementById(`account-performance-${account.accountId}`);
                if (container) renderPerformanceMetrics(container, account.metrics, { scope: 'account' });
            }
        }

        function renderPerformanceUnavailable() {
            const message = '<p class="workspace-empty-state">Performance data is unavailable. Refresh to try again.</p>';
            for (const id of ['accounts-performance-summary', 'copy-overall-performance']) {
                const container = document.getElementById(id);
                if (container) container.innerHTML = message;
            }
            document.querySelectorAll('.account-performance-header').forEach(container => {
                container.innerHTML = message;
            });
        }

        async function loadAccountPerformance() {
            const wallet = getConnectedWalletOwnerKey();
            if (!wallet) return false;
            if (accountPerformanceRequest && accountPerformanceRequestWallet === wallet) {
                return accountPerformanceRequest;
            }
            const request = Promise.resolve().then(async () => {
                try {
                    const response = await walletFetch('/api/accounts/performance');
                    const data = await response.json();
                    if (!response.ok) throw new Error(data.error || 'Unable to load account performance.');
                    if (wallet !== getConnectedWalletOwnerKey()) return false;
                    accountPerformanceData = data;
                    renderPortfolioPerformance();
                    return true;
                } catch (error) {
                    console.error('Unable to load portfolio performance:', error);
                    if (wallet === getConnectedWalletOwnerKey()) renderPerformanceUnavailable();
                    return false;
                } finally {
                    if (accountPerformanceRequest === request) {
                        accountPerformanceRequest = null;
                        accountPerformanceRequestWallet = null;
                    }
                }
            });
            accountPerformanceRequest = request;
            accountPerformanceRequestWallet = wallet;
            return request;
        }

        function renderAccountProgressStats(metrics, { compact = false } = {}) {
            if (!metrics) return '';
            const stats = [
                {
                    label: 'Profit target',
                    percentage: metrics.profitProgress,
                    current: metrics.currentProfit,
                    target: metrics.profitTarget,
                    detail: `Profit ${formatPerformanceMoney(metrics.currentProfit)} of ${formatPerformanceMoney(metrics.profitTarget)} · ${Number(metrics.profitProgress || 0).toFixed(1)}% earned`,
                    tone: 'profit'
                },
                {
                    label: 'Daily loss (DLL)',
                    percentage: metrics.dllProgress,
                    current: metrics.currentDLL,
                    target: metrics.maxAllowedDLL,
                    detail: `Loss used ${formatPerformanceMoney(metrics.currentDLL)} of ${formatPerformanceMoney(metrics.maxAllowedDLL)}`,
                    tone: 'dll'
                },
                {
                    label: 'Trailing MLL',
                    percentage: metrics.ddProgress,
                    current: metrics.currentDD,
                    target: metrics.maxAllowedDD,
                    detail: `Drawdown used ${formatPerformanceMoney(metrics.currentDD)} of ${formatPerformanceMoney(metrics.maxAllowedDD)}`,
                    tone: 'mll'
                }
            ];
            return stats.map(stat => {
                const percentage = Number(stat.percentage);
                const target = Number(stat.target);
                const current = Number(stat.current);
                if (!Number.isFinite(percentage) || !Number.isFinite(current) || !Number.isFinite(target) || target <= 0) return '';
                const progress = Math.min(100, Math.max(0, percentage));
                const percentLabel = `${progress.toFixed(1)}%`;
                return `<div class="account-risk-item account-progress-item${compact ? ' is-compact' : ''} account-progress-${stat.tone}">
                    <div class="account-progress-heading"><span>${stat.label}</span><strong>${percentLabel}</strong></div>
                    <div class="account-progress" role="progressbar" aria-label="${stat.label} progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress}" aria-valuetext="${percentLabel}">
                        <i style="width:${progress}%"></i>
                    </div>
                    <small>${stat.detail}</small>
                </div>`;
            }).join('');
        }

        function getCopyAccountAssignments() {
            const assignments = new Map();
            for (const group of tradeCopyGroups) {
                if (group.leader?.id != null) assignments.set(String(group.leader.id), { name: group.name, role: 'Leader' });
                for (const follower of group.followers || []) {
                    if (follower?.id != null) {
                        assignments.set(String(follower.id), {
                            name: group.name,
                            role: 'Follower',
                            sizePct: follower.size_pct
                        });
                    }
                }
            }
            return assignments;
        }

        function renderAccountOverviewContent(account, assignment, copyGroupsAvailable) {
            const permanentlyLocked = isPermanentlyLockedCopyAccount(account);
            const progressMarkup = renderAccountProgressStats(
                accountProgressMetrics.get(String(account.id)),
                { compact: true }
            );
            const status = `${escapeHTML(account.status || 'Unknown')}${Number(account.admin_frozen) === 1 ? ' · Admin frozen' : ''}${permanentlyLocked ? ' · Unavailable for copy trading' : ''}`;
            const assignmentLabel = permanentlyLocked
                ? 'Cannot join a copy group'
                : assignment
                    ? `${assignment.role} · ${escapeHTML(assignment.name || 'Copy group')}`
                    : copyGroupsAvailable ? 'Available' : 'Copy group status unavailable';

            return `<div class="copy-overview-heading">
                    <div class="copy-overview-identity"><strong>${escapeHTML(account.plan_name || 'Trading account')}</strong><code>${escapeHTML(account.id)}</code></div>
                    <span class="copy-overview-balance"><span>Balance</span><strong>$${Number(account.current_balance || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></span>
                </div>
                <div class="copy-overview-meta">
                    <span class="copy-overview-status">${status}</span>
                    <span class="copy-overview-assignment">${assignmentLabel}</span>
                </div>
                ${progressMarkup ? `<div class="copy-overview-progress">${progressMarkup}</div>` : ''}`;
        }

        function renderAccountsPortfolioMinimizedContent(account, assignment, copyGroupsAvailable) {
            const permanentlyLocked = isPermanentlyLockedCopyAccount(account);
            const role = permanentlyLocked
                ? 'PERMANENTLY LOCKED · REMOVE FROM GROUP'
                : assignment
                    ? `${assignment.role.toUpperCase()} · ${escapeHTML(assignment.name || 'Copy group')}`
                    : copyGroupsAvailable ? 'AVAILABLE FOR COPY TRADING' : 'COPY GROUP STATUS UNAVAILABLE';
            const status = `${escapeHTML(account.status || 'Unknown')}${Number(account.admin_frozen) === 1 ? ' · Admin frozen' : ''}`;
            const progressMarkup = renderAccountProgressStats(
                accountProgressMetrics.get(String(account.id)),
                { compact: true }
            );
            const sizePct = Number(assignment?.sizePct);

            return `<div>
                    <span class="copy-account-role">${role}</span>
                    <strong>${escapeHTML(account.plan_name || 'Trading account')} · ${escapeHTML(account.id)}</strong>
                    <small>${status}</small>
                </div>
                <div class="copy-account-balance">
                    <span>Balance</span>
                    <strong>$${Number(account.current_balance || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
                    ${assignment?.role === 'Follower' && Number.isFinite(sizePct) ? `<small>${sizePct.toLocaleString()}% size</small>` : ''}
                </div>
                ${progressMarkup ? `<div class="copy-group-account-progress">${progressMarkup}</div>` : ''}`;
        }

        function refreshAccountMinimizedOverviews() {
            const assignments = getCopyAccountAssignments();
            const copyGroupsAvailable = tradeCopyGroupsLoadedWallet === getConnectedWalletOwnerKey();
            for (const account of userAccounts) {
                const card = document.getElementById(`acc-card-${account.id}`);
                const summary = card?.querySelector(`#account-minimized-overview-${CSS.escape(account.id)}`);
                if (!card || !summary) continue;
                card.classList.toggle('is-permanently-locked', isPermanentlyLockedCopyAccount(account));
                summary.innerHTML = renderAccountsPortfolioMinimizedContent(
                    account,
                    assignments.get(String(account.id)),
                    copyGroupsAvailable
                );
            }
        }

        function renderCopyAccountOverview() {
            const container = document.getElementById('copy-account-overview');
            if (!container) return;
            if (!userAccounts.length) {
                container.innerHTML = '<p class="workspace-empty-state">No trading accounts are attached to this wallet.</p>';
                return;
            }
            const visibleAccounts = userAccounts.filter(account =>
                !hidePermanentlyLockedCopyAccounts || !isPermanentlyLockedCopyAccount(account)
            );
            if (!visibleAccounts.length) {
                container.innerHTML = '<p class="workspace-empty-state">No accounts to show. Turn off “Hide permanently locked accounts” to review permanently locked accounts.</p>';
                return;
            }
            const assignments = getCopyAccountAssignments();
            container.innerHTML = visibleAccounts.map(account => {
                const assignment = assignments.get(String(account.id));
                const permanentlyLocked = isPermanentlyLockedCopyAccount(account);
                return `<article class="copy-overview-account${permanentlyLocked ? ' is-permanently-locked' : ''}">
                    ${renderAccountOverviewContent(account, assignment, true)}
                </article>`;
            }).join('');
        }

        function togglePermanentlyLockedCopyAccounts(checked) {
            hidePermanentlyLockedCopyAccounts = checked;
            renderCopyAccountOverview();
        }

        function renderCopyTradingGroups() {
            const container = document.getElementById('copy-groups-container');
            if (!container) return;
            if (!tradeCopyGroups.length) {
                container.innerHTML = '<p class="workspace-empty-state">No copy-trading groups yet. Create a group to get started.</p>';
                return;
            }
            container.innerHTML = tradeCopyGroups.map(group => {
                const accountsMarkup = [group.leader, ...group.followers].filter(Boolean).map(account => `
                    <article class="copy-account-card ${account === group.leader ? 'is-leader' : ''}${isPermanentlyLockedCopyAccount(account) ? ' is-permanently-locked' : ''}">
                        <div>
                            <span class="copy-account-role">${isPermanentlyLockedCopyAccount(account) ? 'PERMANENTLY LOCKED · REMOVE FROM GROUP' : account === group.leader ? 'LEADER' : 'FOLLOWER'}</span>
                            <strong>${escapeHTML(account.plan_name)} · ${escapeHTML(account.id)}</strong>
                            <small>${escapeHTML(account.status)}${account.admin_frozen ? ' · Admin frozen' : ''}</small>
                        </div>
                        <div class="copy-account-balance">
                            <span>Balance</span><strong>$${Number(account.current_balance).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
                            ${account === group.leader ? '' : `<small>${Number(account.size_pct).toLocaleString()}% size</small>`}
                        </div>
                        ${accountProgressMetrics.has(String(account.id)) ? `<div class="copy-group-account-progress">${renderAccountProgressStats(accountProgressMetrics.get(String(account.id)), { compact: true })}</div>` : ''}
                    </article>
                `).join('');
                const hasLeader = Boolean(group.leader);
                return `<article class="card copy-group-card" data-copy-group="${escapeHTML(group.id)}">
                    <div class="copy-group-heading">
                        <div><span class="battlepass-eyebrow">${!hasLeader ? 'LEADER LOCKED · GROUP PAUSED' : group.active ? 'ACTIVE GROUP' : 'PAUSED GROUP'}</span><h2>${escapeHTML(group.name)}</h2></div>
                        <label class="copy-group-toggle"><input type="checkbox" data-copy-action="toggle" ${group.active ? 'checked' : ''}><span>Active</span></label>
                    </div>
                    ${!hasLeader ? '<p class="copy-wizard-help">The permanently locked leader was removed. Edit this group to choose a replacement before resuming it.</p>' : ''}
                    <div class="copy-group-members">${accountsMarkup}</div>
                    <div class="copy-group-actions">
                        <button class="battlepass-secondary-button" type="button" data-copy-action="trade" ${hasLeader ? '' : 'disabled'}>Trade with leader</button>
                        <button class="battlepass-secondary-button" type="button" data-copy-action="edit">Edit</button>
                        <button class="copy-group-delete" type="button" data-copy-action="delete">Delete group</button>
                    </div>
                </article>`;
            }).join('');
        }

        function startCopyGroupWizard(groupId = null) {
            const group = tradeCopyGroups.find(item => item.id === groupId);
            tradeCopyWizard = group ? {
                groupId: group.id,
                name: group.name,
                leaderId: isPermanentlyLockedCopyAccount(group.leader) ? '' : group.leader?.id || '',
                followers: Object.fromEntries(group.followers
                    .filter(account => !isPermanentlyLockedCopyAccount(account))
                    .map(account => [account.id, Number(account.size_pct)])),
                active: group.active,
                step: 1
            } : { groupId: null, name: '', leaderId: '', followers: {}, active: false, step: 1 };
            const wizard = document.getElementById('copy-group-wizard');
            if (wizard) wizard.hidden = false;
            renderCopyGroupWizard();
            wizard?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }

        function renderCopyGroupWizard() {
            const wizard = document.getElementById('copy-group-wizard');
            const content = document.getElementById('copy-wizard-content');
            const title = document.getElementById('copy-wizard-title');
            const stepLabel = document.getElementById('copy-wizard-step-label');
            const back = document.getElementById('copy-wizard-back');
            const next = document.getElementById('copy-wizard-next');
            const save = document.getElementById('copy-wizard-save');
            const error = document.getElementById('copy-wizard-error');
            if (!wizard || !content || !tradeCopyWizard) return;
            const step = tradeCopyWizard.step;
            const assignedAccountIds = new Set(tradeCopyGroups
                .filter(group => group.id !== tradeCopyWizard.groupId)
                .flatMap(group => [group.leader?.id, ...group.followers.map(account => account.id)]));
            const eligibleAccounts = userAccounts.filter(account =>
                !isPermanentlyLockedCopyAccount(account) &&
                (isSelectableTradingAccount(account) || [tradeCopyWizard.leaderId, ...Object.keys(tradeCopyWizard.followers)].includes(account.id)) &&
                (!assignedAccountIds.has(account.id) || account.id === tradeCopyWizard.leaderId || tradeCopyWizard.followers[account.id] != null)
            );
            const accountLabel = account => `${escapeHTML(account.plan_name || 'Trading account')} · ${escapeHTML(account.id)}`;
            if (step === 1) {
                title.textContent = 'Choose a leader';
                content.innerHTML = `<p class="copy-wizard-help">The leader is the account you select in the Trade Terminal. Orders submitted there are copied to the followers.</p>
                    <div class="copy-wizard-account-list">${eligibleAccounts.map(account => `
                        <label class="copy-wizard-account">
                            <input type="radio" name="copy-leader" value="${escapeHTML(account.id)}" ${tradeCopyWizard.leaderId === account.id ? 'checked' : ''}>
                            <span><strong>${accountLabel(account)}</strong><small>Balance $${Number(account.current_balance || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} · ${escapeHTML(account.status)}</small></span>
                        </label>`).join('') || '<p class="workspace-empty-state">No available accounts. Accounts already assigned to another group cannot be reused.</p>'}</div>`;
            } else if (step === 2) {
                title.textContent = 'Choose followers';
                const followerAccounts = eligibleAccounts.filter(account => account.id !== tradeCopyWizard.leaderId);
                content.innerHTML = `<p class="copy-wizard-help">Choose one or more follower accounts and set each order size as a percentage of the leader’s submitted size. 100% matches it; 200% doubles it.</p>
                    <div class="copy-wizard-account-list">${followerAccounts.map(account => {
                        const selected = tradeCopyWizard.followers[account.id] != null;
                        return `<div class="copy-wizard-account copy-follower-choice">
                            <label><input type="checkbox" data-copy-follower="${escapeHTML(account.id)}" ${selected ? 'checked' : ''}>
                                <span><strong>${accountLabel(account)}</strong><small>Balance $${Number(account.current_balance || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} · ${escapeHTML(account.status)}</small></span></label>
                            <label class="copy-size-input"><span>Size %</span><input type="number" min="0.01" step="any" data-copy-size="${escapeHTML(account.id)}" value="${selected ? escapeHTML(tradeCopyWizard.followers[account.id]) : '100'}" ${selected ? '' : 'disabled'}></label>
                        </div>`;
                    }).join('') || '<p class="workspace-empty-state">No other available accounts to use as followers.</p>'}</div>`;
            } else {
                title.textContent = 'Review and save';
                const leader = eligibleAccounts.find(account => account.id === tradeCopyWizard.leaderId);
                const followerSummary = Object.entries(tradeCopyWizard.followers).map(([id, sizePct]) => {
                    const account = userAccounts.find(item => item.id === id);
                    return `<li>${accountLabel(account || { id, plan_name: 'Trading account' })} — ${Number(sizePct).toLocaleString()}%</li>`;
                }).join('');
                content.innerHTML = `<div class="copy-wizard-review">
                    <p><strong>Leader:</strong> ${leader ? accountLabel(leader) : 'Not selected'}</p>
                    <p><strong>Followers:</strong></p><ul>${followerSummary}</ul>
                    <label class="form-group"><span>Group name</span><input id="copy-group-name" type="text" maxlength="60" value="${escapeHTML(tradeCopyWizard.name)}" placeholder="e.g. Main portfolio"></label>
                    <label class="copy-group-toggle"><input id="copy-group-active" type="checkbox" ${tradeCopyWizard.active ? 'checked' : ''}><span>Activate this group after saving</span></label>
                    <p class="copy-wizard-help">Each follower executes independently and can fail if its balance or account status does not allow the order. The leader’s linked exits continue to close follower positions if this group is later paused or deleted.</p>
                </div>`;
            }
            stepLabel.textContent = `STEP ${step} OF 3`;
            back.hidden = step === 1;
            next.hidden = step === 3;
            save.hidden = step !== 3;
            error.textContent = '';
        }

        function closeCopyGroupWizard() {
            tradeCopyWizard = null;
            const wizard = document.getElementById('copy-group-wizard');
            if (wizard) wizard.hidden = true;
        }

        async function saveCopyGroup() {
            if (!tradeCopyWizard) return;
            const name = document.getElementById('copy-group-name')?.value.trim();
            const active = document.getElementById('copy-group-active')?.checked === true;
            const saveButton = document.getElementById('copy-wizard-save');
            const error = document.getElementById('copy-wizard-error');
            const selectedIds = [tradeCopyWizard.leaderId, ...Object.keys(tradeCopyWizard.followers)];
            if (selectedIds.some(id => isPermanentlyLockedCopyAccount(userAccounts.find(account => account.id === id)))) {
                error.textContent = 'Permanently locked accounts cannot be added to copy-trading groups.';
                return;
            }
            if (!name) {
                error.textContent = 'Enter a name for this group.';
                return;
            }
            saveButton.disabled = true;
            try {
                const response = await walletFetch('/api/trade-copy/groups', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        group_id: tradeCopyWizard.groupId,
                        name,
                        leader_account_id: tradeCopyWizard.leaderId,
                        followers: Object.entries(tradeCopyWizard.followers).map(([account_id, size_pct]) => ({ account_id, size_pct })),
                        active
                    })
                });
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to save copy-trading group.');
                closeCopyGroupWizard();
                await loadCopyTradingPage();
            } catch (saveError) {
                error.textContent = saveError.message || 'Unable to save copy-trading group.';
            } finally {
                saveButton.disabled = false;
            }
        }

        async function handleCopyGroupAction(event) {
            const button = event.target.closest('[data-copy-action]');
            if (!button) return;
            const card = button.closest('[data-copy-group]');
            const group = tradeCopyGroups.find(item => item.id === card?.dataset.copyGroup);
            if (!group) return;
            const status = document.getElementById('copy-trading-status');
            const action = button.dataset.copyAction;
            try {
                if (action === 'toggle' && event.type !== 'change') return;
                if (action === 'edit') return startCopyGroupWizard(group.id);
                if (action === 'trade') {
                    if (!group.leader) throw new Error('Choose a replacement leader before trading with this group.');
                    switchActiveAccount(group.leader.id);
                    switchView('tradeView');
                    return;
                }
                if (action === 'toggle') {
                    const response = await walletFetch(`/api/trade-copy/groups/${encodeURIComponent(group.id)}/active`, {
                        method: 'POST', headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ active: button.checked })
                    });
                    const data = await response.json();
                    if (!response.ok) throw new Error(data.error || 'Unable to update group status.');
                    group.active = data.active;
                    renderCopyTradingGroups();
                } else if (action === 'delete') {
                    if (!confirm(`Delete “${group.name}”? Existing copied positions remain linked for leader exits and flattening.`)) return;
                    const response = await walletFetch(`/api/trade-copy/groups/${encodeURIComponent(group.id)}`, { method: 'DELETE' });
                    const data = await response.json();
                    if (!response.ok) throw new Error(data.error || 'Unable to delete copy-trading group.');
                    await loadCopyTradingPage();
                }
            } catch (error) {
                if (status) status.textContent = error.message || 'Unable to update copy-trading group.';
                if (action === 'toggle') renderCopyTradingGroups();
            }
        }

        async function flattenCopyTrades(button) {
            if (!confirm('Emergency stop: pause all copy groups and close every open or pending copy-trading position across your accounts?')) return;
            const status = document.getElementById('copy-trading-status');
            button.disabled = true;
            if (status) status.textContent = 'Closing open and pending copy trades…';
            try {
                const response = await walletFetch('/api/trade-copy/flatten', { method: 'POST' });
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to flatten copy trades.');
                const failures = data.failed || [];
                const summary = failures.length
                    ? `Closed ${data.closed} position(s); ${failures.length} could not be closed. ${failures.map(item => `${item.trade_id}: ${item.error}`).join(' ')}`
                    : `Emergency stop complete. Paused all copy groups and closed ${data.closed} open or pending copy-trading position(s).`;
                await loadCopyTradingPage();
                if (status) status.textContent = summary;
            } catch (error) {
                if (status) status.textContent = error.message || 'Unable to flatten copy trades.';
            } finally {
                button.disabled = false;
            }
        }

        function isActivePortfolioAccount(account) {
            const isUnlockedActiveAccount = account?.status === 'ACTIVE' &&
                !account.lock_reason;
            const isSoftDllLockedAccount = account?.status === 'LOCKED' &&
                account.lock_reason === 'DLL' &&
                Number(account.permanent_lock) !== 1;
            return (isUnlockedActiveAccount || isSoftDllLockedAccount) &&
                Number(account.permanent_lock) !== 1 &&
                Number(account.admin_frozen) !== 1;
        }

        function toggleMllAccounts(show) {
            showPermanentlyLockedPortfolioAccounts = Boolean(show);
            renderAccountsPortfolioFlickerFree();
        }

        async function renderAccountsPortfolioFlickerFree() {
            const container = document.getElementById('accounts-portfolio-container');
            if (!container) return;
            if (userAccounts.length === 0) {
                await loadAccountPerformance();
                const copyStatus = document.getElementById('accounts-copy-trading-status');
                if (copyStatus) copyStatus.textContent = '';
                container.innerHTML = '<p class="workspace-empty-state">No accounts found. Purchase a plan in the marketplace!</p>';
                return;
            }

            const copyStatus = document.getElementById('accounts-copy-trading-status');
            let copyGroupsAvailable = false;
            try {
                await loadTradeCopyGroups();
                copyGroupsAvailable = tradeCopyGroupsLoadedWallet === getConnectedWalletOwnerKey();
                if (copyStatus) copyStatus.textContent = '';
            } catch (error) {
                if (copyStatus) copyStatus.textContent = `Copy-group status is unavailable: ${error.message || 'Unable to load copy-trading groups.'}`;
            }
            const copyAssignments = getCopyAccountAssignments();
            const accountIds = new Set(userAccounts.map(account => `acc-card-${account.id}`));
            container.querySelectorAll('[id^="acc-card-"]').forEach(card => {
                if (!accountIds.has(card.id)) card.remove();
            });
            if (!container.querySelector('[id^="acc-card-"]')) container.replaceChildren();

            for (const acc of userAccounts) {
                const detailsRes = await walletFetch(`/api/accounts/details?account_id=${encodeURIComponent(acc.id)}&wallet=${encodeURIComponent(connectedWallet)}`);
                const details = await detailsRes.json();
                if (!detailsRes.ok || !details.account) throw new Error(details.error || 'Unable to load account details.');
                Object.assign(acc, details.account);
                const m = details.metrics;
                const trades = details.trades;
                accountProgressMetrics.set(String(acc.id), m);
                const isMllAccount = isPermanentlyLockedCopyAccount(acc);
                if (!isActivePortfolioAccount(acc) && !(showPermanentlyLockedPortfolioAccounts && isMllAccount) &&
                    acc.account_type !== 'DEMO') {
                    document.getElementById(`acc-card-${acc.id}`)?.remove();
                    continue;
                }
                const isDemo = acc.account_type === 'DEMO';
                const demoExpired = isDemo && Number(acc.expires_at) <= Date.now();
                const expiryText = isDemo
                    ? `Expires ${new Date(Number(acc.expires_at)).toLocaleString()}`
                    : '';

                let cardElem = document.getElementById(`acc-card-${acc.id}`);
                if (!cardElem) {
                    const cardHtml = `
                        <article id="acc-card-${acc.id}" class="account-card copy-account-card${isMllAccount ? ' is-permanently-locked' : ''}">
                            <div id="account-minimized-overview-${acc.id}" class="account-minimized-overview">
                                ${renderAccountsPortfolioMinimizedContent(acc, copyAssignments.get(String(acc.id)), copyGroupsAvailable)}
                            </div>
                            <details class="account-expanded">
                                <summary>Account details, performance and trades</summary>
                                <div class="account-expanded-content">
                                    <div class="account-card-header">
                                        <div>
                                            <span class="account-plan-name">${escapeHTML(acc.plan_name)}</span>
                                            <code class="account-id">${acc.id}</code>
                                            ${isDemo ? `<small class="support-ticket-meta" data-demo-expiry>Rule-free demo · ${escapeHTML(expiryText)}</small>` : ''}
                                        </div>
                                        <div class="account-card-actions">
                                            ${isDemo ? `<button class="btn-wallet" type="button" data-demo-reset="${escapeHTML(acc.id)}" ${demoExpired ? 'disabled' : ''}>Reset balance</button>` : `<button id="withdraw-btn-${acc.id}" class="btn-wallet" onclick="requestWithdrawal('${acc.id}')">Request Withdrawal</button>`}
                                            <button class="btn-wallet" onclick="selectAccountAndTrade('${acc.id}')" ${demoExpired ? 'disabled' : ''}>Select in Terminal</button>
                                        </div>
                                    </div>
                                    <div id="account-performance-${acc.id}" class="account-performance-header">
                                        ${isDemo ? '<div class="account-profit-target"><span>Trading rules</span><strong>None</strong><small>Resetting the balance does not extend the expiry date.</small></div>' : `<div id="profit-target-${acc.id}" class="account-profit-target">
                                            <span>Profit target</span>
                                            <strong>${Number(m.profitTargetPercent || 0).toFixed(1)}%</strong>
                                            <small>Target: $${acc.profit_target.toLocaleString()}</small>
                                        </div>`}
                                        ${renderAccountProgressStats(m)}
                                    </div>
                                    <div class="account-preview-grid">
                                        <div class="account-preview-stat dashboard-tile"><span>Initial capital</span><strong>$${acc.initial_balance.toLocaleString()}</strong></div>
                                        <div class="account-preview-stat dashboard-tile"><span>Current balance</span><strong id="bal-val-${acc.id}">$${acc.current_balance.toLocaleString()}</strong></div>
                                        <div class="account-preview-stat dashboard-tile"><span>Total profit</span><strong id="profit-val-${acc.id}">$${m.currentProfit.toLocaleString()}</strong></div>
                                        <div class="account-preview-stat dashboard-tile"><span>Account status</span><strong id="status-val-${acc.id}">${acc.status}</strong></div>
                                    </div>
                                    <div class="account-card-footer">
                                        <span>Consistency score: <strong id="cs-val-${acc.id}">${m.consistencyScore}%</strong></span>
                                    </div>
                                    <section class="account-profit-section">
                                        <h3>Daily profit</h3>
                                        <div id="profit-chart-${acc.id}" class="account-profit-chart"></div>
                                    </section>
                                    <section class="account-trade-calendar-section" aria-label="Trade calendar and journal">
                                        <div class="account-calendar-heading">
                                            <div><h3>Trade calendar</h3><p>Daily results from closed trades. Select a day to write or edit your journal.</p></div>
                                            <div class="account-calendar-month-controls">
                                                <button class="btn-wallet" type="button" data-calendar-step="-1" aria-label="Previous month">‹</button>
                                                <strong id="account-calendar-month-${acc.id}" class="account-calendar-month"></strong>
                                                <button class="btn-wallet" type="button" data-calendar-step="1" aria-label="Next month">›</button>
                                            </div>
                                        </div>
                                        <div id="account-calendar-${acc.id}" class="account-trade-calendar"></div>
                                        <div id="account-journal-editor-${acc.id}" class="account-journal-editor" hidden>
                                            <div class="account-journal-editor-heading">
                                                <h4 id="account-journal-date-${acc.id}"></h4>
                                                <span>No file uploads · text only</span>
                                            </div>
                                            <label class="sr-only" for="account-journal-text-${acc.id}">Journal entry for this trading day</label>
                                            <textarea id="account-journal-text-${acc.id}" maxlength="5000" placeholder="Describe the trades you took and what you were thinking. What was your plan, what went well, and what would you change?"></textarea>
                                            <div class="account-journal-editor-actions">
                                                <span id="account-journal-status-${acc.id}" class="account-journal-status" role="status"></span>
                                                <button class="btn-wallet" type="button" data-journal-save>Save entry</button>
                                            </div>
                                            <p class="account-journal-help">Up to 5,000 characters. Saving an empty entry removes it.</p>
                                        </div>
                                    </section>
                                    <h3 class="account-trades-heading">Trade history</h3>
                                    <div class="table-responsive">
                                        <table>
                                            <thead><tr><th>Trade ID</th><th>Symbol</th><th>Side</th><th>Entry Price</th><th>Size ($)</th><th>SL / TP</th><th>Realized PnL</th><th>Status</th><th>Share</th></tr></thead>
                                            <tbody id="trades-body-${acc.id}"></tbody>
                                        </table>
                                    </div>
                                </div>
                            </details>
                        </article>
                    `;
                    container.insertAdjacentHTML('beforeend', cardHtml);
                    cardElem = document.getElementById(`acc-card-${acc.id}`);
                    bindAccountCalendarControls(cardElem);
                }

                cardElem.classList.toggle('is-permanently-locked', isMllAccount);
                const minimizedOverview = cardElem.querySelector(`#account-minimized-overview-${CSS.escape(acc.id)}`);
                if (minimizedOverview) {
                    minimizedOverview.innerHTML = renderAccountsPortfolioMinimizedContent(
                        acc,
                        copyAssignments.get(String(acc.id)),
                        copyGroupsAvailable
                    );
                }
                const accountPerformance = accountPerformanceData.accounts.find(item => String(item.accountId) === String(acc.id));
                renderPerformanceMetrics(
                    cardElem.querySelector(`#account-performance-${CSS.escape(acc.id)}`),
                    accountPerformance?.metrics,
                    { scope: 'account' }
                );
                cardElem.querySelector(`#bal-val-${CSS.escape(acc.id)}`).innerText = `$${acc.current_balance.toLocaleString()}`;
                cardElem.querySelector(`#profit-val-${CSS.escape(acc.id)}`).innerText = `$${m.currentProfit.toLocaleString()}`;
                cardElem.querySelector(`#cs-val-${CSS.escape(acc.id)}`).innerText = `${m.consistencyScore}%`;
                const statusLabel = acc.lock_reason === 'MLL' || Number(acc.permanent_lock) === 1
                    ? 'PERMANENTLY LOCKED — MLL'
                    : acc.lock_reason === 'DLL'
                        ? `LOCKED — DLL until ${new Date(acc.locked_until).toLocaleString()}`
                        : acc.admin_frozen
                            ? 'FROZEN — ADMIN'
                            : m.withdrawalPending
                                ? 'PAUSED — WITHDRAWAL REVIEW'
                                : acc.status;
                const statusElement = cardElem.querySelector(`#status-val-${CSS.escape(acc.id)}`);
                statusElement.innerText = statusLabel;
                statusElement.style.color = acc.lock_reason || acc.admin_frozen || m.withdrawalPending ? '#ef4444' : '#34d399';
                const resetDemoButton = cardElem.querySelector('[data-demo-reset]');
                if (resetDemoButton) {
                    resetDemoButton.disabled = demoExpired || Number(acc.admin_frozen) === 1;
                    resetDemoButton.title = demoExpired ? 'Expired demo accounts cannot be reset.' : 'Resetting does not extend the expiry date.';
                }
                const demoExpiryLabel = cardElem.querySelector('[data-demo-expiry]');
                if (demoExpiryLabel && isDemo) {
                    demoExpiryLabel.textContent = `Rule-free demo · ${expiryText}${demoExpired ? ' · Expired' : ''}`;
                }
                const terminalButton = cardElem.querySelector('.account-card-actions button:last-child');
                if (terminalButton && isDemo) terminalButton.disabled = demoExpired;
                const withdrawButton = cardElem.querySelector(`#withdraw-btn-${CSS.escape(acc.id)}`);
                if (withdrawButton) {
                    withdrawButton.disabled = m.withdrawalPending || Boolean(acc.admin_frozen) || m.withdrawableAmount <= 0;
                    withdrawButton.textContent = m.withdrawalPending ? 'Withdrawal under review' : 'Request Withdrawal';
                    withdrawButton.title = m.withdrawalPending
                        ? 'Trading is paused until the administrator resolves this request.'
                        : `Up to $${m.withdrawableAmount.toFixed(2)} gross available`;
                }

                let tradesRows = '';
                if (trades.length === 0) {
                    tradesRows = '<tr><td colspan="9" style="text-align: center; color: #6b7280; padding: 20px;">No trades recorded for this account.</td></tr>';
                } else {
                    trades.forEach(t => {
                        const pnlColor = t.pnl >= 0 ? '#34d399' : '#ef4444';
                        tradesRows += `
                            <tr>
                                <td><code>${t.id}</code></td>
                                <td>${t.symbol}</td>
                                <td><span style="color: ${t.side === 'BUY' ? '#34d399' : '#ef4444'}; font-weight: bold;">${t.side}</span></td>
                                <td>$${t.entry_price.toFixed(2)}</td>
                                <td>$${t.size_usd.toLocaleString()}</td>
                                <td>SL: ${t.sl || 'None'} / TP: ${t.tp || 'None'}</td>
                                <td><span style="color: ${pnlColor}; font-weight: bold;">$${t.pnl.toFixed(2)}</span></td>
                                <td><span style="color: ${t.status === 'OPEN' ? '#fbbf24' : '#9ca3af'}; font-weight: 600;">${t.status}</span></td>
                                <td>
                                    ${t.status === 'CLOSED' ? `<button class="btn-share-x" onclick="shareTradeOnX('${t.id}', '${t.symbol}', '${t.side}', ${t.pnl}, ${t.entry_price})">𝕏 Share</button>` : '-'}
                                </td>
                            </tr>
                        `;
                    });
                }
                const bodyElem = document.getElementById(`trades-body-${acc.id}`);
                if (bodyElem) bodyElem.innerHTML = tradesRows;

                const dailyHistory = [...(details.dailySummaries || [])];
                dailyHistory.push({
                    day: acc.risk_day || new Date().toISOString().slice(0, 10),
                    profit: m.riskBalance - acc.daily_starting_balance
                });
                renderDailyProfitChart(cardElem.querySelector(`#profit-chart-${CSS.escape(acc.id)}`), dailyHistory);
                cardElem._calendarAccount = acc;
                cardElem._calendarTrades = trades;
                cardElem._calendarJournals = details.journalEntries || [];
                renderAccountTradeCalendar(cardElem, acc, trades, details.journalEntries || []);
            }
            await loadAccountPerformance();
            if (!container.querySelector('[id^="acc-card-"]')) {
                const emptyMessage = document.createElement('p');
                emptyMessage.className = 'account-chart-empty';
                emptyMessage.textContent = showPermanentlyLockedPortfolioAccounts
                    ? 'No active, unlocked, or MLL-failed accounts are available to display. Soft-locked DLL accounts remain included in the portfolio summary above.'
                    : 'No active, unlocked accounts available to display. Select “Show MLL-failed accounts” to review permanently locked accounts. Soft-locked DLL accounts remain included in the portfolio summary above.';
                container.replaceChildren(emptyMessage);
            }
        }

        function bindAccountCalendarControls(card) {
            if (!card || card.dataset.calendarBound === 'true') return;
            card.dataset.calendarBound = 'true';
            card.addEventListener('click', event => {
                const resetButton = event.target.closest('[data-demo-reset]');
                if (resetButton) {
                    resetDemoAccount(resetButton.dataset.demoReset, resetButton);
                    return;
                }
                const monthButton = event.target.closest('[data-calendar-step]');
                if (monthButton) {
                    const accountId = card.id.slice('acc-card-'.length);
                    changeAccountCalendarMonth(accountId, Number(monthButton.dataset.calendarStep));
                    return;
                }

                async function resetDemoAccount(accountId, button) {
                    if (!confirm('Reset this demo balance to its starting amount? Open positions and pending orders will be closed, and the original expiry date will not change.')) return;
                    button.disabled = true;
                    try {
                        const response = await walletFetch('/api/accounts/demo/reset', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ account_id: accountId })
                        });
                        const data = await response.json();
                        if (!response.ok) throw new Error(data.error || 'Unable to reset the demo account.');
                        await loadUserAccounts(connectedWallet, true);
                    } catch (error) {
                        alert(error.message || 'Unable to reset the demo account.');
                        button.disabled = false;
                    }
                }
                const dayButton = event.target.closest('[data-calendar-day]');
                if (dayButton) {
                    selectAccountJournalDay(card.id.slice('acc-card-'.length), dayButton.dataset.calendarDay);
                    return;
                }
                const saveButton = event.target.closest('[data-journal-save]');
                if (saveButton) saveAccountJournalEntry(card.id.slice('acc-card-'.length), saveButton);
            });
            card.addEventListener('input', event => {
                if (!event.target.matches('[id^="account-journal-text-"]')) return;
                const accountId = card.id.slice('acc-card-'.length);
                const day = accountJournalDays.get(accountId);
                if (day) accountJournalDrafts.set(`${accountId}:${day}`, event.target.value);
            });
        }

        function getUtcMonthKey(date) {
            return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
        }

        function renderAccountTradeCalendar(card, account, trades, journalEntries) {
            const accountId = account.id;
            const calendar = card.querySelector(`#account-calendar-${CSS.escape(accountId)}`);
            const monthLabel = card.querySelector(`#account-calendar-month-${CSS.escape(accountId)}`);
            if (!calendar || !monthLabel) return;

            const now = new Date();
            const currentMonth = getUtcMonthKey(now);
            const monthKey = accountCalendarMonths.get(accountId) || currentMonth;
            const [year, month] = monthKey.split('-').map(Number);
            const firstDay = new Date(Date.UTC(year, month - 1, 1));
            const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
            const monthStartDay = firstDay.getUTCDay();
            const monthDate = new Date(Date.UTC(year, month - 1, 1));
            monthLabel.textContent = monthDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric', timeZone: 'UTC' });

            const tradesByDay = new Map();
            (trades || []).filter(trade => trade.status === 'CLOSED').forEach(trade => {
                const tradeDay = String(trade.closed_at || trade.created_at || '').slice(0, 10);
                if (!/^\d{4}-\d{2}-\d{2}$/.test(tradeDay)) return;
                const totals = tradesByDay.get(tradeDay) || { profit: 0, count: 0 };
                totals.profit += Number(trade.pnl) || 0;
                totals.count++;
                tradesByDay.set(tradeDay, totals);
            });
            const journalsByDay = new Map((journalEntries || []).map(entry => [entry.day, entry]));
            const cells = [];

            for (let index = 0; index < monthStartDay; index++) {
                cells.push('<span class="account-calendar-blank" aria-hidden="true"></span>');
            }
            for (let dayNumber = 1; dayNumber <= daysInMonth; dayNumber++) {
                const day = `${monthKey}-${String(dayNumber).padStart(2, '0')}`;
                const totals = tradesByDay.get(day) || { profit: 0, count: 0 };
                const journal = journalsByDay.get(day);
                const isFuture = day > now.toISOString().slice(0, 10);
                const resultClass = totals.count === 0
                    ? 'is-empty'
                    : totals.profit > 0
                        ? 'is-winning'
                        : totals.profit < 0
                            ? 'is-losing'
                            : 'is-flat';
                const signedProfit = `${totals.profit > 0 ? '+' : totals.profit < 0 ? '−' : ''}$${Math.abs(totals.profit).toFixed(2)}`;
                cells.push(`
                    <button class="account-calendar-day ${resultClass}${journal ? ' has-journal' : ''}" type="button"
                        data-calendar-day="${day}" aria-label="${day}: ${totals.count} closed trades, ${signedProfit}${journal ? ', journal entry saved' : ''}"
                        ${isFuture ? 'disabled' : ''}>
                        <span class="account-calendar-day-number">${dayNumber}</span>
                        ${totals.count ? `<strong class="account-calendar-profit">${signedProfit}</strong><span class="account-calendar-trade-count">${totals.count} ${totals.count === 1 ? 'trade' : 'trades'}</span>` : '<span class="account-calendar-no-trades">No closed trades</span>'}
                        ${journal ? '<span class="account-calendar-journal-indicator" aria-label="Journal entry saved">Journal saved</span>' : ''}
                    </button>
                `);
            }

            calendar.innerHTML = `
                <div class="account-calendar-weekdays" aria-hidden="true">
                    ${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => `<span>${day}</span>`).join('')}
                </div>
                <div class="account-calendar-grid">${cells.join('')}</div>
                <p class="account-calendar-legend"><span><i class="is-winning"></i> Winning day</span><span><i class="is-losing"></i> Losing day</span><span><i class="is-flat"></i> Break-even</span><span><i class="is-empty"></i> No closed trades</span></p>
            `;

            const nextMonthButton = card.querySelector('[data-calendar-step="1"]');
            if (nextMonthButton) nextMonthButton.disabled = monthKey >= currentMonth;
            const selectedDay = accountJournalDays.get(accountId);
            const editor = card.querySelector(`#account-journal-editor-${CSS.escape(accountId)}`);
            if (selectedDay && selectedDay.startsWith(`${monthKey}-`)) {
                const journal = journalsByDay.get(selectedDay);
                const dateHeading = card.querySelector(`#account-journal-date-${CSS.escape(accountId)}`);
                const textarea = card.querySelector(`#account-journal-text-${CSS.escape(accountId)}`);
                if (editor && dateHeading && textarea) {
                    editor.hidden = false;
                    dateHeading.textContent = new Date(`${selectedDay}T00:00:00Z`).toLocaleDateString(undefined, {
                        weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC'
                    });
                    const draftKey = `${accountId}:${selectedDay}`;
                    if (document.activeElement !== textarea) {
                        textarea.value = accountJournalDrafts.has(draftKey)
                            ? accountJournalDrafts.get(draftKey)
                            : journal?.body || '';
                    }
                }
            } else if (editor) editor.hidden = true;
        }

        function changeAccountCalendarMonth(accountId, step) {
            const card = document.getElementById(`acc-card-${accountId}`);
            if (!card) return;
            const currentKey = accountCalendarMonths.get(accountId) || getUtcMonthKey(new Date());
            const [year, month] = currentKey.split('-').map(Number);
            const target = new Date(Date.UTC(year, month - 1 + step, 1));
            const targetKey = getUtcMonthKey(target);
            if (targetKey > getUtcMonthKey(new Date())) return;
            accountCalendarMonths.set(accountId, targetKey);
            renderAccountTradeCalendar(card, card._calendarAccount, card._calendarTrades, card._calendarJournals);
        }

        function selectAccountJournalDay(accountId, day) {
            const card = document.getElementById(`acc-card-${accountId}`);
            if (!card || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return;
            accountJournalDays.set(accountId, day);
            const journal = (card._calendarJournals || []).find(entry => entry.day === day);
            const editor = card.querySelector(`#account-journal-editor-${CSS.escape(accountId)}`);
            const dateHeading = card.querySelector(`#account-journal-date-${CSS.escape(accountId)}`);
            const textarea = card.querySelector(`#account-journal-text-${CSS.escape(accountId)}`);
            const status = card.querySelector(`#account-journal-status-${CSS.escape(accountId)}`);
            if (!editor || !dateHeading || !textarea) return;
            dateHeading.textContent = new Date(`${day}T00:00:00Z`).toLocaleDateString(undefined, {
                weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC'
            });
            textarea.value = accountJournalDrafts.get(`${accountId}:${day}`) ?? journal?.body ?? '';
            if (status) status.textContent = '';
            editor.hidden = false;
            editor.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            textarea.focus({ preventScroll: true });
        }

        async function saveAccountJournalEntry(accountId, button) {
            const card = document.getElementById(`acc-card-${accountId}`);
            const day = accountJournalDays.get(accountId);
            const textarea = card?.querySelector(`#account-journal-text-${CSS.escape(accountId)}`);
            const status = card?.querySelector(`#account-journal-status-${CSS.escape(accountId)}`);
            if (!card || !day || !textarea || !status) return;
            button.disabled = true;
            status.textContent = 'Saving…';
            try {
                const response = await walletFetch(`/api/accounts/${encodeURIComponent(accountId)}/journal`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ day, body: textarea.value })
                });
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to save journal entry.');
                const entries = card._calendarJournals || [];
                const entryIndex = entries.findIndex(entry => entry.day === day);
                if (data.entry) {
                    if (entryIndex >= 0) entries[entryIndex] = data.entry;
                    else entries.push(data.entry);
                    accountJournalDrafts.set(`${accountId}:${day}`, data.entry.body);
                    status.textContent = 'Journal entry saved.';
                } else {
                    if (entryIndex >= 0) entries.splice(entryIndex, 1);
                    accountJournalDrafts.delete(`${accountId}:${day}`);
                    status.textContent = 'Journal entry removed.';
                }
                card._calendarJournals = entries;
                renderAccountTradeCalendar(card, card._calendarAccount, card._calendarTrades, entries);
                await loadBattlePass();
            } catch (error) {
                status.textContent = error.message || 'Unable to save journal entry.';
            } finally {
                button.disabled = false;
            }
        }

        function renderDailyProfitChart(container, dailyHistory) {
            if (!container) return;
            const points = dailyHistory
                .filter(point => /^\d{4}-\d{2}-\d{2}$/.test(point.day) && Number.isFinite(Number(point.profit)))
                .sort((left, right) => left.day.localeCompare(right.day))
                .slice(-14);
            if (!points.length) {
                container.innerHTML = '<p class="account-chart-empty">Daily profit history will appear here.</p>';
                return;
            }

            const width = 640;
            const height = 220;
            const left = 54;
            const right = width - 18;
            const top = 20;
            const bottom = 166;
            const values = points.map(point => Number(point.profit));
            const minValue = Math.min(0, ...values);
            const maxValue = Math.max(0, ...values);
            const range = Math.max(1, maxValue - minValue);
            const x = index => points.length === 1 ? (left + right) / 2 : left + index * (right - left) / (points.length - 1);
            const y = value => bottom - ((value - minValue) / range) * (bottom - top);
            const zeroY = y(0);
            const coordinates = points.map((point, index) => `${x(index)},${y(Number(point.profit))}`).join(' ');
            const circles = points.map((point, index) => (
                `<circle cx="${x(index)}" cy="${y(Number(point.profit))}" r="4" fill="#c084fc"><title>${point.day}: $${Number(point.profit).toFixed(2)}</title></circle>`
            )).join('');
            const dateLabels = points.map((point, index) => (
                index % Math.max(1, Math.ceil(points.length / 7)) === 0 || index === points.length - 1
                    ? `<text x="${x(index)}" y="194" text-anchor="middle">${point.day.slice(5)}</text>`
                    : ''
            )).join('');
            const rows = [...points].reverse().map(point => `
                <tr><td>${point.day}</td><td class="${Number(point.profit) >= 0 ? 'profit-positive' : 'profit-negative'}">$${Number(point.profit).toFixed(2)}</td></tr>
            `).join('');

            container.innerHTML = `
                <svg class="daily-profit-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Daily profit by date">
                    <line x1="${left}" y1="${zeroY}" x2="${right}" y2="${zeroY}" class="profit-zero-line"></line>
                    <polyline points="${coordinates}" class="profit-line"></polyline>
                    ${circles}${dateLabels}
                </svg>
                <div class="table-responsive">
                    <table class="daily-profit-table"><thead><tr><th>Date (UTC)</th><th>Profit</th></tr></thead><tbody>${rows}</tbody></table>
                </div>
            `;
        }

        async function requestWithdrawal(accountId) {
            const modal = document.getElementById('withdrawal-request-modal');
            const feedback = document.getElementById('withdrawal-modal-feedback');
            if (!connectedWallet) {
                if (feedback) feedback.textContent = 'Connect the wallet that owns the account to request a withdrawal.';
                return;
            }
            if (!modal) return;
            switchAccountsSection('withdrawals');
            const walletKey = getConnectedWalletOwnerKey();
            if (!modal.open) modal.showModal();
            if (feedback) feedback.textContent = '';
            const list = document.getElementById('withdrawal-request-account-list');
            if (list) list.innerHTML = '<p class="workspace-empty-state">Loading account availability…</p>';
            withdrawalAvailability = [];
            selectedWithdrawalAccountId = null;
            const amount = document.getElementById('withdrawal-request-amount');
            const submit = document.getElementById('submit-withdrawal-request');
            if (amount) {
                amount.value = '';
                amount.disabled = true;
                amount.removeAttribute('max');
            }
            if (submit) submit.disabled = true;
            updateWithdrawalAmountSummary();
            try {
                const response = await walletFetch('/api/withdrawals/availability');
                const data = await readApiJson(response, 'Withdrawal availability');
                if (!response.ok) throw new Error(data.error || 'Unable to load account availability.');
                if (walletKey !== getConnectedWalletOwnerKey()) return;
                withdrawalAvailability = data.accounts || [];
                renderWithdrawalAccountOptions();
                const requestedAccount = accountId == null
                    ? null
                    : withdrawalAvailability.find(account => String(account.account_id) === String(accountId));
                const preferred = requestedAccount?.can_withdraw ? requestedAccount : null;
                const firstAvailable = withdrawalAvailability.find(account => account.can_withdraw);
                if (preferred || (accountId == null && firstAvailable)) {
                    selectWithdrawalAccount(String((preferred || firstAvailable).account_id));
                } else if (requestedAccount && feedback) {
                    feedback.textContent = requestedAccount.unavailable_reason || 'This account is not currently available for withdrawal.';
                }
                updateWithdrawalPayoutSummary();
            } catch (error) {
                if (walletKey !== getConnectedWalletOwnerKey()) return;
                if (list) list.innerHTML = '';
                if (feedback) feedback.textContent = error.message || 'Unable to load account availability.';
            }
        }

        function renderWithdrawalAccountOptions() {
            const list = document.getElementById('withdrawal-request-account-list');
            const form = document.getElementById('withdrawal-request-form');
            if (!list) return;
            if (!withdrawalAvailability.length) {
                list.innerHTML = '<p class="workspace-empty-state">No trading accounts are available yet. Purchase an account plan to get started.</p>';
                if (form) form.classList.add('is-disabled');
                return;
            }
            if (form) form.classList.remove('is-disabled');
            list.innerHTML = withdrawalAvailability.map(account => {
                const accountId = String(account.account_id);
                const progress = Math.min(100, Math.max(0, Number(account.balance_progress_pct) || 0));
                const available = Boolean(account.can_withdraw);
                return `
                    <button class="withdrawal-account-choice${available ? '' : ' is-unavailable'}" type="button"
                        data-withdrawal-account="${escapeHTML(accountId)}" aria-pressed="false" ${available ? '' : 'disabled'}>
                        <span class="withdrawal-account-choice-heading">
                            <span><strong>${escapeHTML(account.plan_name || 'Trading account')}</strong><small>Account ${escapeHTML(accountId)}</small></span>
                            <span class="withdrawal-account-choice-amount">${formatAccountCurrency(account.max_withdrawable)}<small>gross available</small></span>
                        </span>
                        <span class="withdrawal-account-choice-details">
                            <span>Balance ${formatAccountCurrency(account.current_balance)} · Protected balance ${formatAccountCurrency(account.withdrawal_floor)}</span>
                            <span>${available ? 'Available to request' : escapeHTML(account.unavailable_reason || 'Not currently available')}</span>
                        </span>
                        <span class="withdrawal-progress-track" aria-hidden="true"><span style="width:${progress}%"></span></span>
                        <span class="withdrawal-account-choice-progress">Progress toward protected balance: ${progress.toFixed(0)}%</span>
                    </button>
                `;
            }).join('');
        }

        function selectWithdrawalAccount(accountId) {
            const account = withdrawalAvailability.find(item => String(item.account_id) === String(accountId));
            if (!account || !account.can_withdraw) return;
            selectedWithdrawalAccountId = String(account.account_id);
            document.querySelectorAll('[data-withdrawal-account]').forEach(option => {
                const selected = option.dataset.withdrawalAccount === selectedWithdrawalAccountId;
                option.classList.toggle('is-selected', selected);
                option.setAttribute('aria-pressed', String(selected));
            });
            const amount = document.getElementById('withdrawal-request-amount');
            const submit = document.getElementById('submit-withdrawal-request');
            if (amount) {
                amount.disabled = false;
                amount.max = String(Number(account.max_withdrawable).toFixed(2));
                amount.value = Number(account.max_withdrawable).toFixed(2);
            }
            if (submit) submit.disabled = false;
            const maximum = document.getElementById('withdrawal-max-amount');
            if (maximum) maximum.textContent = `${formatAccountCurrency(account.max_withdrawable)} USDT`;
            updateWithdrawalAmountSummary();
        }

        function updateWithdrawalAmountSummary() {
            const selected = withdrawalAvailability.find(account => String(account.account_id) === selectedWithdrawalAccountId);
            const amount = Number(document.getElementById('withdrawal-request-amount')?.value) || 0;
            const maxAmount = document.getElementById('withdrawal-max-amount');
            const netAmount = document.getElementById('withdrawal-net-amount');
            const adminShare = document.getElementById('withdrawal-admin-share');
            const submit = document.getElementById('submit-withdrawal-request');
            if (maxAmount) maxAmount.textContent = selected ? `${formatAccountCurrency(selected.max_withdrawable)} USDT` : '$0.00 USDT';
            if (netAmount) netAmount.textContent = `${formatAccountCurrency(amount * 0.9)} USDT`;
            if (adminShare) adminShare.textContent = `${formatAccountCurrency(amount * 0.1)} USDT`;
            if (submit) {
                submit.disabled = !selected || amount <= 0 || amount > Number(selected.max_withdrawable);
            }
        }

        function updateWithdrawalPayoutSummary() {
            const destination = document.getElementById('withdrawal-payout-destination');
            if (!destination) return;
            try {
                const payout = getSelectedPayoutOptions('account');
                destination.textContent = `${payout.payout_asset} · ${getPayoutNetworkLabel(payout.payout_chain_id)}`;
            } catch (error) {
                destination.textContent = error.message || 'Choose a supported network and asset';
            }
        }

        function closeWithdrawalRequest() {
            const modal = document.getElementById('withdrawal-request-modal');
            if (modal?.open) modal.close();
        }

        async function submitWithdrawalRequest(event) {
            event.preventDefault();
            const feedback = document.getElementById('withdrawal-modal-feedback');
            const selected = withdrawalAvailability.find(account => String(account.account_id) === selectedWithdrawalAccountId);
            const amountInput = document.getElementById('withdrawal-request-amount');
            const amount = Math.round(Number(amountInput?.value) * 100) / 100;
            if (!connectedWallet || !selected || !selected.can_withdraw || !Number.isFinite(amount) ||
                amount <= 0 || amount > Number(selected.max_withdrawable)) {
                if (feedback) feedback.textContent = 'Choose an available account and enter an amount within its maximum.';
                return;
            }
            let payout;
            try {
                payout = getSelectedPayoutOptions('account');
            } catch (error) {
                if (feedback) feedback.textContent = error.message;
                return;
            }
            const submit = document.getElementById('submit-withdrawal-request');
            if (submit) submit.disabled = true;
            if (feedback) feedback.textContent = 'Confirm the signed wallet request…';
            const walletKey = getConnectedWalletOwnerKey();
            try {
                const authorization = await signedTradeAuthorization();
                const response = await fetch('/api/withdrawals/request', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        ...authorization,
                        wallet_address: connectedWallet,
                        account_id: selected.account_id,
                        amount,
                        ...payout
                    })
                });
                const data = await readApiJson(response, 'Withdrawal request');
                if (!response.ok || !data.success) throw new Error(data.error || 'Unable to submit withdrawal request.');
                if (walletKey !== getConnectedWalletOwnerKey()) return;
                const historyFeedback = document.getElementById('account-withdrawals-feedback');
                if (historyFeedback) {
                    historyFeedback.textContent = `Withdrawal request submitted: ${formatAccountCurrency(data.gross_amount)} gross; you receive ${formatAccountCurrency(data.user_amount)} and the admin share is ${formatAccountCurrency(data.admin_share)}.`;
                }
                closeWithdrawalRequest();
                await Promise.all([
                    loadAccountWithdrawalHistory(),
                    loadUserAccounts(connectedWallet)
                ]);
            } catch (error) {
                if (feedback) feedback.textContent = error.message || 'Unable to submit withdrawal request.';
            } finally {
                updateWithdrawalAmountSummary();
            }
        }

        async function requestCommissionWithdrawal() {
            let payout;
            try {
                payout = getSelectedPayoutOptions('referral');
            } catch (error) {
                alert(error.message);
                return;
            }
            const payoutLabel = `${payout.payout_asset} on ${getPayoutNetworkLabel(payout.payout_chain_id)}`;
            const amountInput = prompt(`Enter commission amount in ${payout.payout_asset} (Available: $${availableCommissionBalance.toFixed(2)}; payout to ${connectedWallet} on ${payoutLabel}):`);
            if (!amountInput) return;
            const amount = parseFloat(amountInput);
            if (isNaN(amount) || amount <= 0 || amount > availableCommissionBalance) { alert("Invalid amount."); return; }

            try {
                const authorization = await signedTradeAuthorization();
                const res = await fetch('/api/referrals/withdraw', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...authorization, amount, ...payout })
                });
                const data = await res.json();
                if (data.success) { alert("Commission withdrawal submitted!"); loadUserProfile(connectedWallet); }
                else alert("Error: " + data.error);
            } catch (err) { console.error(err); }
        }

        function formatAdminUsdt(value) {
            const amount = Number(value);
            return `$${(Number.isFinite(amount) ? amount : 0).toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            })} USDT`;
        }

        function formatAdminStablecoin(value, asset = 'USDT') {
            const amount = Number(value);
            return `$${(Number.isFinite(amount) ? amount : 0).toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            })} ${asset}`;
        }

        function formatAdminStablecoinTotals(usdt, usdc) {
            return `${formatAdminStablecoin(usdt, 'USDT')} · ${formatAdminStablecoin(usdc, 'USDC')}`;
        }

        function getPayoutNetworkLabel(chainId) {
            if (Number(chainId) === 101) return 'Solana Mainnet';
            return SUPPORTED_EVM_CHAINS[Number(chainId)]?.name || 'Unknown network';
        }

        function getTransactionExplorerUrl(chainId, transactionHash) {
            if (typeof transactionHash !== 'string') return '';
            const explorers = {
                1: 'https://etherscan.io/tx/',
                8453: 'https://basescan.org/tx/',
                137: 'https://polygonscan.com/tx/',
                43114: 'https://snowtrace.io/tx/',
                56: 'https://bscscan.com/tx/',
                101: 'https://solscan.io/tx/'
            };
            const baseUrl = explorers[Number(chainId)];
            if (Number(chainId) === 101) {
                if (!/^[1-9A-HJ-NP-Za-km-z]{64,90}$/.test(transactionHash)) return '';
            } else if (!/^0x[0-9a-f]{64}$/i.test(transactionHash)) {
                return '';
            }
            return baseUrl ? `${baseUrl}${encodeURIComponent(transactionHash)}` : '';
        }

        function adminEventLabel(event) {
            const walletLabel = event.username
                ? `@${event.username}`
                : `${String(event.wallet_address || '').slice(0, 6)}…${String(event.wallet_address || '').slice(-4)}`;
            switch (event.event_type) {
                case 'ACCOUNT_PURCHASE': return `${walletLabel} purchased ${event.plan_name} ×${event.quantity}`;
                case 'PERFORMANCE_PAYOUT_REQUESTED': return `${walletLabel} requested a trading performance payout`;
                case 'PERFORMANCE_PAYOUT_APPROVED': return `Trading performance payout approved for ${walletLabel}`;
                case 'PERFORMANCE_PAYOUT_PAID': return `Trading performance payout paid to ${walletLabel}`;
                case 'PERFORMANCE_PAYOUT_REJECTED': return `Trading performance payout rejected for ${walletLabel}`;
                case 'REFERRAL_PAYOUT_REQUESTED': return `${walletLabel} requested a referral payout`;
                case 'REFERRAL_PAYOUT_PAID': return `Referral payout paid to ${walletLabel}`;
                case 'REFERRAL_PAYOUT_REJECTED': return `Referral payout rejected for ${walletLabel}`;
                case 'TICKET_OPENED': return `New support ticket from ${walletLabel}: ${event.plan_name}`;
                case 'REVIEW_PENDING': return `New homepage review from ${walletLabel}`;
                case 'REWARD_PACK_OUT_OF_STOCK': return event.plan_name || 'A Battle Pass reward pack is out of stock.';
                case 'STAFF_TRADER_IP_OVERLAP': return event.message || event.plan_name || 'Staff and trader wallets signed in from the same IP.';
                default: return 'Platform activity';
            }
        }

        function renderAdminOperationsFeed(events) {
            const feed = document.getElementById('admin-operations-feed');
            if (!feed) return;
            if (!events.length) {
                feed.innerHTML = '<li class="account-chart-empty">No recent operations activity.</li>';
                return;
            }
            feed.innerHTML = events.map(event => {
                const explorerUrl = getTransactionExplorerUrl(event.chain_id, event.tx_hash);
                const isTicket = event.event_type === 'TICKET_OPENED';
                const isWithdrawal = event.event_type.includes('PAYOUT_');
                const isReview = event.event_type === 'REVIEW_PENDING';
                const action = isTicket
                    ? '<button type="button" class="btn-wallet" data-admin-ops-open="tickets">Open tickets</button>'
                    : isWithdrawal
                        ? '<button type="button" class="btn-wallet" data-admin-ops-open="withdrawals">Open payouts</button>'
                        : isReview
                            ? '<button type="button" class="btn-wallet" data-admin-ops-open="reviews">Open reviews</button>'
                            : '';
                return `
                    <li class="admin-operations-event">
                        <div>
                            <strong>${escapeHTML(adminEventLabel(event))}</strong>
                            <small>${escapeHTML(new Date(event.occurred_at).toLocaleString())}${isWithdrawal || event.event_type === 'ACCOUNT_PURCHASE' ? ` · ${escapeHTML(isWithdrawal ? `${formatAdminStablecoin(event.amount_usdt, event.payment_asset || 'USDT')} on ${getPayoutNetworkLabel(event.chain_id)}` : formatAdminStablecoin(event.amount_usdt, event.payment_asset || 'USDT'))}` : ''}</small>
                            ${event.tx_hash ? `<small>Transaction: ${explorerUrl ? `<a href="${escapeHTML(explorerUrl)}" target="_blank" rel="noopener noreferrer">${escapeHTML(event.tx_hash)}</a>` : `<code>${escapeHTML(event.tx_hash)}</code>`}</small>` : ''}
                        </div>
                        ${action}
                    </li>
                `;
            }).join('');
            feed.onclick = event => {
                const button = event.target.closest('[data-admin-ops-open]');
                if (!button) return;
                if (button.dataset.adminOpsOpen === 'tickets') {
                    switchAdminSection('admin-support-inbox-panel');
                    return;
                }
                const targetId = button.dataset.adminOpsOpen === 'reviews'
                    ? 'admin-review-list'
                    : 'admin-payout-queue';
                document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            };
        }

        function showAdminOperationsNotice(event) {
            const host = document.getElementById('admin-ops-notices');
            if (!host || !currentWalletIsAdmin || !dashboardAuthenticated) return;
            const notice = document.createElement('div');
            notice.className = 'admin-ops-notice';
            const text = document.createElement('strong');
            text.textContent = adminEventLabel(event);
            notice.append(text);
            host.prepend(notice);
            window.setTimeout(() => notice.remove(), 15000);
        }

        function clearAdminOperationsNotices() {
            document.getElementById('admin-ops-notices')?.replaceChildren();
        }

        async function loadAdminOperationsDashboard() {
            if (!currentWalletIsAdmin || adminOperationsPollInFlight) return;
            adminOperationsPollInFlight = true;
            try {
                const response = await walletFetch('/api/admin/operations/dashboard');
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to load operations dashboard.');
                const metrics = data.metrics || {};
                const setText = (id, value) => {
                    const element = document.getElementById(id);
                    if (element) element.textContent = String(value);
                };
                setText('admin-active-wallets', Number(metrics.active_wallets || 0).toLocaleString());
                setText('admin-all-time-wallets', Number(metrics.all_time_wallets || 0).toLocaleString());
                const verifiedPurchases = Number(metrics.verified_purchases || 0);
                const unpricedPurchases = Number(metrics.unpriced_legacy_purchases || 0);
                const salesTotal = Number(metrics.sales_stablecoins_usd ?? metrics.sales_usdt ?? 0);
                setText('admin-verified-sales-count', verifiedPurchases.toLocaleString());
                setText('admin-sales-total', `${formatAdminStablecoin(salesTotal, 'USD')} face value recorded`);
                setText('admin-sales-breakdown', `${formatAdminStablecoin(metrics.sales_usdt, 'USDT')} · ${formatAdminStablecoin(metrics.sales_usdc, 'USDC')}`);
                setText('admin-paid-out-total', formatAdminStablecoinTotals(metrics.paid_withdrawal_usdt, metrics.paid_withdrawal_usdc));
                setText('admin-paid-out-count', `${Number(metrics.paid_withdrawals || 0).toLocaleString()} payouts marked paid`);
                setText('admin-withdrawal-count', Number(metrics.withdrawal_requests || 0).toLocaleString());
                setText('admin-pending-out-total', formatAdminStablecoinTotals(metrics.pending_withdrawal_usdt, metrics.pending_withdrawal_usdc));
                setText('admin-pending-out-count', `${Number(metrics.pending_withdrawals || 0).toLocaleString()} requests awaiting review`);
                setText('admin-approved-out-total', formatAdminStablecoinTotals(metrics.approved_withdrawal_usdt, metrics.approved_withdrawal_usdc));
                setText('admin-approved-out-count', `${Number(metrics.approved_withdrawals || 0).toLocaleString()} approved payouts awaiting payment`);
                setText('admin-open-tickets', Number(metrics.pending_tickets || 0).toLocaleString());
                setText('admin-pending-reviews', Number(metrics.pending_reviews || 0).toLocaleString());
                setAdminMenuBadge(
                    'admin-menu-badge-payouts',
                    Number(metrics.pending_withdrawals || 0) + Number(metrics.approved_withdrawals || 0)
                );
                setAdminMenuBadge('admin-menu-badge-reviews', Number(metrics.pending_reviews || 0));
                const salesCaveat = document.getElementById('admin-sales-caveat');
                if (salesCaveat) {
                    salesCaveat.hidden = !unpricedPurchases;
                    salesCaveat.textContent = `${unpricedPurchases.toLocaleString()} verified purchase${unpricedPurchases === 1 ? '' : 's'} have no recorded payment amount, so they are excluded from the sales total. The exact historical value cannot be recovered from current purchase records.`;
                }
                const adminNav = document.getElementById('admin-nav-item');
                if (adminNav) {
                    const totalPending = Number(metrics.pending_withdrawals || 0) +
                        Number(metrics.approved_withdrawals || 0) +
                        Number(metrics.pending_tickets || 0) + Number(metrics.pending_reviews || 0);
                    adminNav.innerHTML = `Admin Control${totalPending ? ` <span class="admin-nav-badge">${totalPending}</span>` : ''}`;
                }

                const events = Array.isArray(data.events) ? data.events : [];
                renderAdminOperationsFeed(events);
                const storageKey = `blastrr-admin-seen-operations:${getConnectedWalletOwnerKey() || ''}`;
                let seenIds = [];
                try {
                    seenIds = JSON.parse(localStorage.getItem(storageKey) || '[]');
                    if (!Array.isArray(seenIds)) seenIds = [];
                } catch {
                    seenIds = [];
                }
                const seen = new Set(seenIds);
                const isInitialLoad = !adminOperationsLoaded;
                const newEvents = isInitialLoad ? [] : events.filter(event => !seen.has(event.event_id));
                events.forEach(event => seen.add(event.event_id));
                try {
                    localStorage.setItem(storageKey, JSON.stringify([...seen].slice(-100)));
                } catch (storageError) {
                    console.warn('Unable to persist admin activity notifications:', storageError);
                }
                adminOperationsLoaded = true;
                newEvents.forEach(showAdminOperationsNotice);
                if (newEvents.some(event => event.event_type === 'TICKET_OPENED')) loadAdminTickets();
                if (newEvents.some(event => event.event_type.includes('PAYOUT_'))) loadAdminWithdrawals();
                if (newEvents.some(event => event.event_type === 'REVIEW_PENDING')) loadAdminReviews();
            } catch (error) {
                console.error('Unable to refresh admin operations dashboard:', error);
                const feed = document.getElementById('admin-operations-feed');
                if (feed && !feed.querySelector('.admin-operations-event')) {
                    feed.innerHTML = `<li class="support-feedback">${escapeHTML(error.message)}</li>`;
                }
            } finally {
                adminOperationsPollInFlight = false;
            }
        }

        function startAdminOperationsPolling() {
            if (adminOperationsPollTimer) clearInterval(adminOperationsPollTimer);
            adminStaffIpAlertsLoaded = false;
            loadAdminStaffIpAlerts();
            adminOperationsPollTimer = setInterval(() => {
                if (currentWalletIsAdmin && dashboardAuthenticated) {
                    loadAdminStaffIpAlerts();
                    if (document.getElementById('adminView')?.classList.contains('active')) {
                        loadAdminOperationsDashboard();
                        if (document.getElementById('admin-support-inbox-panel')?.hidden === false) loadAdminTickets();
                    }
                }
            }, 15000);
        }

        function renderWithdrawalInvestigation(withdrawal) {
            const accounts = withdrawal.accounts || [];
            const loginIps = withdrawal.login_ips || [];
            const relatedWallets = withdrawal.related_wallets || [];
            const referralTransactions = withdrawal.referral_transactions || [];
            const accountDetails = accounts.length
                ? accounts.map(account => `
                    <details class="admin-withdrawal-account">
                        <summary>${escapeHTML(account.plan_name || 'Trading account')} · ${escapeHTML(account.id)} · ${escapeHTML(account.status)} · ${account.trades?.length || 0} trades</summary>
                        <p class="support-ticket-meta">Balance ${escapeHTML(formatAdminUsdt(account.current_balance))} · Equity ${escapeHTML(formatAdminUsdt(account.current_equity))}${Number(account.admin_frozen) ? ' · Admin frozen' : ''}</p>
                        ${renderAdminTradeTable(account.trades || [])}
                    </details>
                `).join('')
                : '<p class="support-note">No trading accounts found for this wallet.</p>';
            const ipDetails = loginIps.length
                ? `<ul>${loginIps.map(ip => `<li><code>${escapeHTML(ip.ip_address)}</code> · ${Number(ip.login_count)} logins · ${escapeHTML(ip.first_seen)} to ${escapeHTML(ip.last_seen)}</li>`).join('')}</ul>`
                : '<p class="support-note">No login IP history in the 180-day retention window.</p>';
            const relatedDetails = relatedWallets.length
                ? `<ul>${relatedWallets.map(related => `
                    <li><code>${escapeHTML(related.wallet_address)}</code>${related.username ? ` · @${escapeHTML(related.username)}` : ''}
                        · shared IP <code>${escapeHTML(related.ip_address)}</code>
                        ${related.accounts?.length ? `<ul>${related.accounts.map(account => `<li>${escapeHTML(account.plan_name || 'Trading account')} · <code>${escapeHTML(account.account_id)}</code> · ${escapeHTML(account.status)}</li>`).join('')}</ul>` : ' · no trading accounts'}
                    </li>
                `).join('')}</ul>`
                : '<p class="support-note">No other wallets with retained login records were found on these IPs.</p>';
            const referralDetails = referralTransactions.length
                ? `${withdrawal.referral_transactions_exact ? '' : '<p class="support-note">This historical withdrawal has no recorded transaction allocation; the full commission ledger below is context only and cannot be attributed exactly to this payout.</p>'}${referralTransactions.map(referral => {
                    const explorerUrl = getTransactionExplorerUrl(referral.purchase_chain_id, referral.purchase_tx_hash);
                    return `
                        <article class="admin-referral-evidence">
                            <strong>Level ${Number(referral.level)} referral · ${escapeHTML(referral.plan_name || 'Account purchase')}</strong>
                            <p class="support-ticket-meta">Referee <code>${escapeHTML(referral.referee_wallet)}</code> · Commission ${escapeHTML(formatAdminUsdt(referral.commission_earned))} (${Number(referral.commission_pct)}%)${referral.allocated_amount != null ? ` · Allocated to this withdrawal ${escapeHTML(formatAdminUsdt(referral.allocated_amount))}` : ''} · Purchase ${escapeHTML(formatAdminUsdt(referral.purchase_amount_usdt ?? referral.paid_amount))} · ${escapeHTML(referral.created_at)}</p>
                            ${referral.purchase_tx_hash
                                ? `<p>Purchase transaction: ${explorerUrl ? `<a href="${escapeHTML(explorerUrl)}" target="_blank" rel="noopener noreferrer">${escapeHTML(referral.purchase_tx_hash)}</a>` : `<code>${escapeHTML(referral.purchase_tx_hash)}</code> · no verified explorer configured for chain ${escapeHTML(referral.purchase_chain_id)}`}</p>`
                                : '<p class="support-note">Historical commission has no unambiguous linked purchase transaction.</p>'}
                        </article>
                    `;
                }).join('')}`
                : '<p class="support-note">No linked referral commissions were found.</p>';
            return `
                <details class="admin-withdrawal-investigation">
                    <summary>Investigation · ${accounts.length} accounts · ${loginIps.length} login IPs · ${relatedWallets.length} related wallets</summary>
                    <p class="support-ticket-meta">${withdrawal.username ? `@${escapeHTML(withdrawal.username)} · ` : ''}<code>${escapeHTML(withdrawal.wallet_address)}</code></p>
                    ${withdrawal.user_ip ? `<p>Withdrawal request IP: <code>${escapeHTML(withdrawal.user_ip)}</code></p>` : ''}
                    <details><summary>Accounts and trade history</summary>${accountDetails}</details>
                    <details><summary>Login IP history</summary>${ipDetails}</details>
                    <details><summary>Other wallets and accounts sharing those IPs</summary>${relatedDetails}</details>
                    ${withdrawal.type === 'COMMISSION' ? `<details><summary>Transactions creating this referral payout</summary>${referralDetails}</details>` : ''}
                </details>
            `;
        }

        async function loadAdminStaffRoles() {
            const assignmentsContainer = document.getElementById('admin-staff-role-assignments');
            const rolesContainer = document.getElementById('admin-custom-role-list');
            const roleSelect = document.getElementById('admin-staff-role-select');
            const assignmentForm = document.getElementById('admin-staff-role-assign-form');
            const roleForm = document.getElementById('admin-custom-role-form');
            if (!assignmentsContainer || !rolesContainer || !roleSelect) return;
            if (assignmentForm && assignmentForm.dataset.listenerAttached !== 'true') {
                assignmentForm.dataset.listenerAttached = 'true';
                assignmentForm.addEventListener('submit', async event => {
                    event.preventDefault();
                    const feedback = document.getElementById('admin-staff-role-feedback');
                    try {
                        await sendAdminBusinessDevelopmentAction('/api/admin/staff-roles/action', {
                            staff_wallet: document.getElementById('admin-staff-role-wallet')?.value.trim(),
                            role_key: roleSelect.value,
                            action: 'ASSIGN'
                        });
                        if (feedback) feedback.textContent = 'Staff role assigned.';
                        assignmentForm.reset();
                        await loadAdminStaffRoles();
                        await loadAdminBusinessDevelopmentStaff();
                        await loadAdminStaffIpAlerts();
                    } catch (error) {
                        if (feedback) feedback.textContent = error.message;
                    }
                });
            }
            if (roleForm && roleForm.dataset.listenerAttached !== 'true') {
                roleForm.dataset.listenerAttached = 'true';
                roleForm.addEventListener('submit', async event => {
                    event.preventDefault();
                    const feedback = document.getElementById('admin-custom-role-feedback');
                    const roleId = document.getElementById('admin-custom-role-id')?.value;
                    const views = [...roleForm.querySelectorAll('input[name="staff_view_keys"]:checked')].map(input => input.value);
                    try {
                        await sendAdminBusinessDevelopmentAction('/api/admin/staff-roles/action', {
                            action: 'SAVE_ROLE',
                            role_id: roleId ? Number(roleId) : undefined,
                            name: document.getElementById('admin-custom-role-name')?.value.trim(),
                            views
                        });
                        if (feedback) feedback.textContent = roleId ? 'Custom role updated.' : 'Custom role created.';
                        roleForm.reset();
                        document.getElementById('admin-custom-role-id').value = '';
                        document.getElementById('admin-custom-role-cancel').hidden = true;
                        await loadAdminStaffRoles();
                    } catch (error) {
                        if (feedback) feedback.textContent = error.message;
                    }
                });
                roleForm.addEventListener('click', event => {
                    const cancel = event.target.closest('#admin-custom-role-cancel');
                    if (!cancel) return;
                    roleForm.reset();
                    document.getElementById('admin-custom-role-id').value = '';
                    cancel.hidden = true;
                });
            }
            if (assignmentsContainer.dataset.listenerAttached !== 'true') {
                assignmentsContainer.dataset.listenerAttached = 'true';
                assignmentsContainer.addEventListener('click', async event => {
                    const button = event.target.closest('[data-staff-role-remove]');
                    if (!button) return;
                    const wallet = button.dataset.wallet;
                    const roleKey = button.dataset.staffRoleRemove;
                    if (!confirm(`Remove ${button.dataset.roleName} access from ${wallet}?`)) return;
                    try {
                        await sendAdminBusinessDevelopmentAction('/api/admin/staff-roles/action', {
                            action: 'REMOVE_ASSIGNMENT',
                            staff_wallet: wallet,
                            role_key: roleKey
                        });
                        await loadAdminStaffRoles();
                        await loadAdminBusinessDevelopmentStaff();
                        await loadAdminStaffIpAlerts();
                    } catch (error) {
                        alert(error.message);
                    }
                });
            }
            if (rolesContainer.dataset.listenerAttached !== 'true') {
                rolesContainer.dataset.listenerAttached = 'true';
                rolesContainer.addEventListener('click', async event => {
                    const editButton = event.target.closest('[data-custom-role-edit]');
                    const deleteButton = event.target.closest('[data-custom-role-delete]');
                    const selectedRoleId = editButton
                        ? editButton.dataset.customRoleEdit
                        : deleteButton?.dataset.customRoleDelete;
                    const role = adminStaffRoles.find(item => item.id === Number(selectedRoleId));
                    if (!role) return;
                    if (editButton) {
                        document.getElementById('admin-custom-role-id').value = String(role.id);
                        document.getElementById('admin-custom-role-name').value = role.name;
                        roleForm.querySelectorAll('input[name="staff_view_keys"]').forEach(input => {
                            input.checked = role.views.includes(input.value);
                        });
                        document.getElementById('admin-custom-role-cancel').hidden = false;
                        document.getElementById('admin-custom-role-name').focus();
                        return;
                    }
                    if (!confirm(`Delete the ${role.name} role? It must have no assigned staff.`)) return;
                    try {
                        await sendAdminBusinessDevelopmentAction('/api/admin/staff-roles/action', {
                            action: 'DELETE_ROLE',
                            role_id: role.id
                        });
                        await loadAdminStaffRoles();
                    } catch (error) {
                        alert(error.message);
                    }
                });
            }
            try {
                const response = await walletFetch('/api/admin/staff-roles');
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to load staff roles.');
                adminStaffRoles = data.roles || [];
                roleSelect.innerHTML = adminStaffRoles.map(role =>
                    `<option value="${escapeHTML(role.key)}">${escapeHTML(role.name)}${role.built_in ? ' (built-in)' : ''}</option>`
                ).join('');
                assignmentsContainer.innerHTML = data.assignments?.length ? data.assignments.map(member => `
                    <article class="support-ticket-card admin-support-staff-card">
                        <div><strong>${escapeHTML(member.role_name)}</strong><p class="support-ticket-meta"><code>${escapeHTML(member.wallet_address)}</code><br>Added ${escapeHTML(new Date(member.created_at).toLocaleString())}</p></div>
                        <button class="btn-sell" type="button" data-staff-role-remove="${escapeHTML(member.role_key)}" data-wallet="${escapeHTML(member.wallet_address)}" data-role-name="${escapeHTML(member.role_name)}">Remove access</button>
                    </article>`).join('') : '<p class="account-chart-empty">No active staff assignments.</p>';
                const customRoles = adminStaffRoles.filter(role => !role.built_in);
                rolesContainer.innerHTML = customRoles.length ? customRoles.map(role => `
                    <article class="support-ticket-card admin-support-staff-card">
                        <div><strong>${escapeHTML(role.name)}</strong><p class="support-ticket-meta">${role.views.map(view => escapeHTML(view.replaceAll('_', ' '))).join(' · ')}</p></div>
                        <div class="support-ticket-buttons"><button class="btn-wallet" type="button" data-custom-role-edit="${role.id}">Edit</button><button class="btn-sell" type="button" data-custom-role-delete="${role.id}">Delete</button></div>
                    </article>`).join('') : '<p class="account-chart-empty">No custom roles created yet.</p>';
            } catch (error) {
                assignmentsContainer.innerHTML = `<p class="support-feedback">${escapeHTML(error.message)}</p>`;
                rolesContainer.innerHTML = '';
            }
        }

        function formatBusinessDevelopmentMoney(value) {
            return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(Number(value) || 0);
        }

        function renderBusinessDevelopmentMessages(container, messages) {
            if (!container) return;
            container.innerHTML = messages?.length
                ? messages.map(message => `<article class="bd-chat-message"><time>${escapeHTML(message.author_role || 'Message')} · ${escapeHTML(new Date(message.created_at).toLocaleString())}</time>${escapeHTML(message.body)}</article>`).join('')
                : '<p class="account-chart-empty">No messages yet. Send the first message.</p>';
            container.scrollTop = container.scrollHeight;
        }

        function getSafeBusinessDevelopmentLinks(creator) {
            return [
                ['X', creator.x_url],
                ['YouTube', creator.youtube_url],
                ['TikTok', creator.tiktok_url],
                ['Instagram', creator.instagram_url],
                ['Twitch', creator.twitch_url],
                ['Discord', creator.discord_url],
                ['Website', creator.website_url]
            ].filter(([, value]) => {
                try {
                    return ['http:', 'https:'].includes(new URL(value).protocol);
                } catch {
                    return false;
                }
            }).map(([label, value]) => `<a href="${escapeHTML(value)}" target="_blank" rel="noopener noreferrer">${label}</a>`).join('');
        }

        function buildBusinessDevelopmentInviteUrl(origin, inviteCode) {
            if (typeof inviteCode !== 'string' || !/^BD-[A-F0-9]{16}$/.test(inviteCode)) return '';
            const onboardingUrl = new URL('/app.html', origin);
            onboardingUrl.searchParams.set('bd', inviteCode);
            onboardingUrl.searchParams.set('onboarding', 'creator');
            return onboardingUrl.toString();
        }

        async function loadBusinessDevelopmentWorkspace() {
            if (!currentWalletIsBusinessDevelopment || !walletSessionToken) return;
            attachBusinessDevelopmentFormHandlers();
            attachBusinessDevelopmentCrmFilters();
            try {
                const response = await walletFetch('/api/bd/workspace');
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to load Business Development workspace.');
                businessDevelopmentSalesTargetUsdt = Number(data.sales_target_usdt) || 0;
                renderBusinessDevelopmentPresence(data.presence);
                const inviteLink = document.getElementById('bd-invite-link');
                const copyInviteButton = document.getElementById('bd-copy-invite-link');
                const inviteFeedback = document.getElementById('bd-invite-feedback');
                if (inviteLink) {
                    const onboardingUrl = buildBusinessDevelopmentInviteUrl(window.location.origin, data.invite_code);
                    inviteLink.value = onboardingUrl || '';
                    if (copyInviteButton) copyInviteButton.disabled = !onboardingUrl;
                    if (!onboardingUrl && inviteFeedback) inviteFeedback.textContent = 'Your invitation code is unavailable. Refresh the workspace and try again.';
                    else if (inviteFeedback) inviteFeedback.textContent = '';
                }
                const activityContainer = document.getElementById('bd-activity-list');
                if (activityContainer) {
                    activityContainer.innerHTML = data.activity?.length
                        ? data.activity.map(event => `<article class="support-ticket-card"><strong>${escapeHTML(String(event.event_type).replaceAll('_', ' ').toLowerCase())}</strong><p class="support-ticket-meta">${escapeHTML(new Date(event.created_at).toLocaleString())}</p></article>`).join('')
                        : '<p class="account-chart-empty">No activity recorded yet.</p>';
                }
            } catch (error) {
                console.error('Unable to load Business Development workspace details:', error);
                const feedback = document.getElementById('bd-presence-feedback');
                if (feedback) feedback.textContent = `Workspace status could not be loaded: ${error.message}`;
                const inviteLink = document.getElementById('bd-invite-link');
                const copyButton = document.getElementById('bd-copy-invite-link');
                if (inviteLink) inviteLink.value = '';
                if (copyButton) copyButton.disabled = true;
                const inviteFeedback = document.getElementById('bd-invite-feedback');
                if (inviteFeedback) inviteFeedback.textContent = `Invitation link unavailable: ${error.message}`;
            }
            const [plansResult, creatorsResult, promoRequestsResult] = await Promise.allSettled([
                loadBusinessDevelopmentPlans(),
                loadBusinessDevelopmentCreators(),
                loadBusinessDevelopmentPromoRequests()
            ]);
            if (creatorsResult.status === 'rejected') {
                console.error('Unable to load Business Development creator portfolio:', creatorsResult.reason);
                const list = document.getElementById('bd-creators-list');
                if (list) list.innerHTML = `<p class="support-feedback">${escapeHTML(creatorsResult.reason?.message || 'Unable to load assigned creators.')}</p>`;
            }
            if (promoRequestsResult.status === 'rejected') {
                console.error('Unable to load Business Development promo requests:', promoRequestsResult.reason);
                const requests = document.getElementById('bd-promo-requests');
                if (requests) requests.innerHTML = `<p class="support-feedback">${escapeHTML(promoRequestsResult.reason?.message || 'Unable to load promo requests.')}</p>`;
            }
            if (plansResult.status === 'rejected') {
                console.error('Unable to load Business Development promo plans:', plansResult.reason);
            }
            if (!businessDevelopmentHeartbeatTimer) {
                businessDevelopmentHeartbeatTimer = setInterval(async () => {
                    if (!currentWalletIsBusinessDevelopment || !walletSessionToken) return;
                    try {
                        await walletFetch('/api/bd/activity', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ event_type: 'HEARTBEAT' })
                        });
                    } catch (error) {
                        console.error('Unable to record Business Development activity:', error);
                    }
                }, 120000);
            }
            if (businessDevelopmentSelectedCreator) await loadBusinessDevelopmentCreator(businessDevelopmentSelectedCreator);
        }

        function renderBusinessDevelopmentPresence(presence) {
            if (!presence) return;
            const label = document.getElementById('bd-office-status');
            const start = document.getElementById('bd-office-start');
            const end = document.getElementById('bd-office-end');
            const timezone = document.getElementById('bd-timezone');
            if (label) {
                const office = presence.office_hours_status === 'IN_OFFICE_HOURS'
                    ? 'Within office hours'
                    : presence.office_hours_status === 'INVALID_TIMEZONE'
                        ? 'Timezone unavailable'
                        : 'Outside office hours';
                label.textContent = `Office hours: ${office} · ${presence.office_start}–${presence.office_end} (${presence.timezone})`;
            }
            if (start) start.value = presence.office_start;
            if (end) end.value = presence.office_end;
            if (timezone) timezone.value = presence.timezone;
        }

        async function loadBusinessDevelopmentPlans() {
            const select = document.getElementById('bd-promo-plan');
            if (!select) return;
            try {
                const response = await fetch('/api/plans');
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to load account plans.');
                select.innerHTML = data.plans?.length
                    ? `<option value="">Select a plan</option>${data.plans.map(plan => `<option value="${Number(plan.id)}">${escapeHTML(plan.name)} · ${formatBusinessDevelopmentMoney(plan.simulated_capital)} capital</option>`).join('')}`
                    : '<option value="">No active plans available</option>';
            } catch (error) {
                console.error(error);
                select.innerHTML = '<option value="">Plans unavailable</option>';
            }
        }

        async function loadBusinessDevelopmentCreators() {
            const container = document.getElementById('bd-creators-list');
            if (!container) return;
            const response = await walletFetch('/api/bd/creators');
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Unable to load assigned creators.');
            businessDevelopmentCreators = data.creators || [];
            renderBusinessDevelopmentCreators();
            attachBusinessDevelopmentCrmFilters();
            container.onclick = async event => {
                const button = event.target.closest('[data-bd-creator]');
                if (!button) return;
                businessDevelopmentSelectedCreator = button.dataset.bdCreator;
                renderBusinessDevelopmentCreators();
                await loadBusinessDevelopmentCreator(businessDevelopmentSelectedCreator);
            };
        }

        function renderBusinessDevelopmentCreators() {
            const container = document.getElementById('bd-creators-list');
            if (!container) return;
            const summary = document.getElementById('bd-crm-summary');
            const accounts = businessDevelopmentCreators.filter(creator => String(creator.creator_status || '').toUpperCase() === 'APPROVED').length;
            const totalSales = businessDevelopmentCreators.reduce((sum, creator) => sum + (Number(creator.network_value_usdt) || 0), 0);
            const monthSales = businessDevelopmentCreators.reduce((sum, creator) => sum + (Number(creator.monthly_sales_value_usdt) || 0), 0);
            const monthSaleCount = businessDevelopmentCreators.reduce((sum, creator) => sum + (Number(creator.monthly_sales_count) || 0), 0);
            const openTasks = businessDevelopmentCreators.reduce((sum, creator) => sum + (Number(creator.open_task_count) || 0), 0);
            const overdueTasks = businessDevelopmentCreators.reduce((sum, creator) => sum + (Number(creator.overdue_task_count) || 0), 0);
            if (summary) {
                summary.innerHTML = `
                    <article><span>Leads</span><strong>${businessDevelopmentCreators.length - accounts}</strong></article>
                    <article><span>Accounts</span><strong>${accounts}</strong></article>
                    <article><span>Total attributed sales</span><strong>${formatBusinessDevelopmentMoney(totalSales)}</strong></article>
                    <article><span>Sales this month</span><strong>${formatBusinessDevelopmentMoney(monthSales)}</strong><small>${monthSaleCount} recorded sales</small></article>
                    <article><span>Open follow-ups</span><strong>${openTasks}</strong></article>
                    <article class="${overdueTasks ? 'has-alert' : ''}"><span>Overdue follow-ups</span><strong>${overdueTasks}</strong></article>`;
            }
            const goal = document.getElementById('bd-sales-goal');
            if (goal) {
                if (businessDevelopmentSalesTargetUsdt > 0) {
                    const progress = Math.min(100, monthSales / businessDevelopmentSalesTargetUsdt * 100);
                    goal.innerHTML = `<div class="bd-sales-goal-heading"><strong>Monthly sales target</strong><span>${formatBusinessDevelopmentMoney(monthSales)} of ${formatBusinessDevelopmentMoney(businessDevelopmentSalesTargetUsdt)}</span></div>
                        <div class="bd-sales-goal-track" role="progressbar" aria-label="Monthly attributed sales target" aria-valuemin="0" aria-valuemax="${businessDevelopmentSalesTargetUsdt}" aria-valuenow="${Math.min(monthSales, businessDevelopmentSalesTargetUsdt)}"><span style="width:${progress}%"></span></div>
                        <small>${Math.round(progress)}% of target · all recorded referral sales attributed to your influencer portfolio</small>`;
                } else {
                    goal.innerHTML = '<p class="support-note">No monthly sales target has been set by an administrator yet. Sales totals continue to track.</p>';
                }
            }
            const query = document.getElementById('bd-creator-search')?.value.trim().toLowerCase() || '';
            const stage = document.getElementById('bd-stage-filter')?.value || '';
            const creators = businessDevelopmentCreators.filter(creator => {
                const isAccount = String(creator.creator_status || '').toUpperCase() === 'APPROVED';
                const matchesSegment = businessDevelopmentSegment === 'all' ||
                    (businessDevelopmentSegment === 'accounts' ? isAccount : !isAccount);
                const searchable = [
                    creator.username, creator.creator_wallet, creator.discount_code,
                    creator.company_name, creator.contact_name, creator.contact_email, creator.contact_phone
                ].join(' ').toLowerCase();
                return matchesSegment && (!stage || creator.crm_stage === stage) && (!query || searchable.includes(query));
            });
            document.querySelectorAll('[data-bd-segment]').forEach(button =>
                button.setAttribute('aria-pressed', String(button.dataset.bdSegment === businessDevelopmentSegment))
            );
            container.innerHTML = creators.length
                ? creators.map(creator => `
                    <button class="bd-creator-card" type="button" aria-pressed="${String(businessDevelopmentSelectedCreator === creator.creator_wallet)}" data-bd-creator="${escapeHTML(creator.creator_wallet)}">
                        <span><strong>${escapeHTML(creator.username || creator.creator_wallet)}</strong><br><small>${escapeHTML(creator.company_name || creator.discount_code || 'No company or referral code')} · ${escapeHTML(String(creator.creator_status || 'Creator profile'))}</small></span>
                        <span><strong>${escapeHTML(String(creator.crm_stage || 'NEW').replaceAll('_', ' '))}</strong><br><small>${formatBusinessDevelopmentMoney(creator.network_value_usdt)} · ${Number(creator.confirmed_sales_count) || 0} sales · ${Number(creator.open_task_count) || 0} open follow-ups${creator.next_follow_up ? ` · Due ${escapeHTML(creator.next_follow_up)}` : ''}</small></span>
                    </button>`).join('')
                : '<p class="account-chart-empty">No leads or accounts match these filters.</p>';
        }

        function attachBusinessDevelopmentCrmFilters() {
            const search = document.getElementById('bd-creator-search');
            const stage = document.getElementById('bd-stage-filter');
            if (search && search.dataset.listenerAttached !== 'true') {
                search.dataset.listenerAttached = 'true';
                search.addEventListener('input', renderBusinessDevelopmentCreators);
            }
            if (stage && stage.dataset.listenerAttached !== 'true') {
                stage.dataset.listenerAttached = 'true';
                stage.addEventListener('change', renderBusinessDevelopmentCreators);
            }
            document.querySelectorAll('[data-bd-segment]').forEach(button => {
                if (button.dataset.listenerAttached === 'true') return;
                button.dataset.listenerAttached = 'true';
                button.addEventListener('click', () => {
                    businessDevelopmentSegment = button.dataset.bdSegment;
                    renderBusinessDevelopmentCreators();
                });
            });
        }

        function renderBusinessDevelopmentNetworkNode(node, network, depth = 1, ancestors = new Set()) {
            const walletKey = String(node.wallet_address || '').toLowerCase();
            if (!walletKey || ancestors.has(walletKey) || depth > 32) return '';
            const nextAncestors = new Set(ancestors);
            nextAncestors.add(walletKey);
            const children = network.filter(candidate =>
                String(candidate.referred_by || '').toLowerCase() === walletKey &&
                Number(candidate.depth) === Number(node.depth) + 1
            );
            return `<details class="bd-network-node" style="margin-left:${Math.min(depth - 1, 8) * 12}px">
                <summary>@${escapeHTML(node.username || 'wallet')} · ${Number(node.confirmed_sales_count) || 0} sales · ${formatBusinessDevelopmentMoney(node.sales_value_usdt)}${Number(node.active_accounts) ? ` · ${Number(node.active_accounts)} active accounts` : ''}</summary>
                <p class="support-ticket-meta"><code>${escapeHTML(node.wallet_address)}</code> · Joined ${escapeHTML(node.created_at || 'unknown')}</p>
                ${children.length ? children.map(child => renderBusinessDevelopmentNetworkNode(child, network, depth + 1, nextAncestors)).join('') : '<p class="support-note">No further referred users.</p>'}
            </details>`;
        }

        async function loadBusinessDevelopmentCreator(creatorWallet) {
            if (!creatorWallet) return;
            const detail = document.getElementById('bd-creator-detail');
            if (detail) detail.innerHTML = '<p class="account-chart-empty">Loading creator network…</p>';
            try {
                const response = await walletFetch(`/api/bd/creator?wallet=${encodeURIComponent(creatorWallet)}`);
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to load creator details.');
                const creator = data.creator || {};
                const tasks = data.tasks || [];
                const network = data.network || [];
                const directUsers = network.filter(node => Number(node.depth) === 1);
                const allReferrals = network.filter(node => Number(node.depth) > 0);
                const detailHtml = `
                    <div class="card-title">${escapeHTML(creator.username || creatorWallet)} · Creator details</div>
                    <p class="support-ticket-meta"><code>${escapeHTML(creatorWallet)}</code> · ${escapeHTML(creator.creator_status || 'Creator profile')}</p>
                    <div class="bd-metric-strip">
                        <div><span>Current referral rate · read-only</span><strong>${Number(creator.referral_pct) || 0}%</strong></div>
                        <div><span>Confirmed network sales</span><strong>${allReferrals.reduce((sum, user) => sum + (Number(user.confirmed_sales_count) || 0), 0)}</strong></div>
                        <div><span>Network sales value</span><strong>${formatBusinessDevelopmentMoney(allReferrals.reduce((sum, user) => sum + (Number(user.sales_value_usdt) || 0), 0))}</strong></div>
                    </div>
                    <form id="bd-crm-form" class="bd-crm-form">
                        <h3>Relationship details</h3>
                        <label>Pipeline stage
                            <select id="bd-crm-stage" required>
                                ${[['NEW', 'New'], ['CONTACTED', 'Contacted'], ['QUALIFIED', 'Qualified'], ['ACTIVE', 'Active'], ['ON_HOLD', 'On hold'], ['CLOSED', 'Closed']].map(([value, label]) => `<option value="${value}"${(creator.crm_stage || 'NEW') === value ? ' selected' : ''}>${label}</option>`).join('')}
                            </select>
                        </label>
                        <div class="bd-crm-contact-grid">
                            <label>Company <input id="bd-crm-company" maxlength="160" value="${escapeHTML(creator.company_name || '')}"></label>
                            <label>Contact name <input id="bd-crm-contact" maxlength="120" value="${escapeHTML(creator.contact_name || '')}"></label>
                            <label>Email <input id="bd-crm-email" type="email" maxlength="254" value="${escapeHTML(creator.contact_email || '')}"></label>
                            <label>Phone <input id="bd-crm-phone" type="tel" maxlength="80" value="${escapeHTML(creator.contact_phone || '')}"></label>
                        </div>
                        <button class="btn-wallet" type="submit">Save relationship</button>
                        <p id="bd-crm-feedback" class="support-feedback" role="status" aria-live="polite"></p>
                    </form>
                    <p><strong>Referral code:</strong> <code>${escapeHTML(creator.discount_code || 'Not set')}</code></p>
                    <p><strong>Community size:</strong> ${escapeHTML(creator.community_size || 'Not provided')}</p>
                    <p><strong>Community:</strong> ${escapeHTML(creator.community_description || 'Not provided')}</p>
                    <div class="bd-social-links">${getSafeBusinessDevelopmentLinks(creator)}</div>
                    <h3>Referral network (${allReferrals.length} users)</h3>
                    <div class="bd-network-tree">${directUsers.length
                        ? directUsers.map(node => renderBusinessDevelopmentNetworkNode(node, network)).join('')
                        : '<p class="account-chart-empty">No referred users yet.</p>'}</div>
                    <div class="bd-crm-tasks">
                        <h3>Follow-ups</h3>
                        <form id="bd-task-form" class="bd-task-form">
                            <label>Task <input id="bd-task-title" maxlength="160" required placeholder="Prepare campaign proposal"></label>
                            <label>Due date <input id="bd-task-due-date" type="date" required></label>
                            <label>Details <input id="bd-task-description" maxlength="1000" placeholder="Next step or context"></label>
                            <button class="btn-wallet" type="submit">Add follow-up</button>
                            <p id="bd-task-feedback" class="support-feedback" role="status" aria-live="polite"></p>
                        </form>
                        <div id="bd-tasks-list" class="support-card-list">${renderBusinessDevelopmentCrmTasks(tasks)}</div>
                    </div>
                    <form id="bd-creator-promo-request-form" class="admin-search-form">
                        <div class="form-group"><label for="bd-promo-target">Promo request recipient</label><input id="bd-promo-target" type="text" value="${escapeHTML(creator.username || creatorWallet)}" readonly></div>
                    </form>`;
                if (detail) detail.innerHTML = detailHtml;
                const notes = document.getElementById('bd-notes-list');
                if (notes) {
                    notes.innerHTML = data.notes?.length
                        ? data.notes.map(note => `<article class="support-ticket-card"><strong>${note.author_role === 'ADMIN' ? 'Administrator note' : 'Private note'}</strong><p>${escapeHTML(note.body)}</p><p class="support-ticket-meta">${escapeHTML(new Date(note.created_at).toLocaleString())}</p></article>`).join('')
                        : '<p class="account-chart-empty">No private notes yet.</p>';
                }
                await loadBusinessDevelopmentMessages(creatorWallet);
                attachBusinessDevelopmentFormHandlers();
                attachBusinessDevelopmentCrmHandlers(creatorWallet);
            } catch (error) {
                console.error(error);
                if (detail) detail.innerHTML = `<p class="support-feedback">${escapeHTML(error.message)}</p>`;
            }
        }

        function renderBusinessDevelopmentCrmTasks(tasks) {
            return tasks.length ? tasks.map(task => `<article class="bd-task-card${task.completed_at ? ' is-complete' : ''}">
                <div><strong>${escapeHTML(task.title)}</strong><p class="support-ticket-meta">Due ${escapeHTML(new Date(`${task.due_date}T00:00:00`).toLocaleDateString())}${task.completed_at ? ` · Completed ${escapeHTML(new Date(task.completed_at).toLocaleDateString())}` : ''}</p>
                ${task.description ? `<p>${escapeHTML(task.description)}</p>` : ''}</div>
                <button class="btn-wallet" type="button" data-bd-task="${Number(task.id)}" data-bd-task-action="${task.completed_at ? 'REOPEN' : 'COMPLETE'}">${task.completed_at ? 'Reopen' : 'Complete'}</button>
            </article>`).join('') : '<p class="account-chart-empty">No follow-ups yet. Add a task to keep the next step visible.</p>';
        }

        async function loadBusinessDevelopmentMessages(creatorWallet) {
            const container = document.getElementById('bd-messages-list');
            const response = await walletFetch(`/api/bd/messages?creator_wallet=${encodeURIComponent(creatorWallet)}`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Unable to load private creator messages.');
            if (container) container.dataset.conversationId = data.conversation_id || '';
            renderBusinessDevelopmentMessages(container, data.messages);
        }

        async function loadBusinessDevelopmentPromoRequests() {
            const container = document.getElementById('bd-promo-requests');
            if (!container) return;
            const response = await walletFetch('/api/bd/promo-requests');
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Unable to load promo account requests.');
            renderBusinessDevelopmentPromoRequests(container, data.requests);
        }

        function renderBusinessDevelopmentPromoRequests(container, requests) {
            if (!container) return;
            container.innerHTML = requests?.length ? requests.map(request => {
                let codes = [];
                try { codes = JSON.parse(request.issued_codes_json || '[]'); } catch (error) { console.error(error); }
                return `<article class="support-ticket-card"><strong>${escapeHTML(request.plan_name)} · ${Number(request.quantity)} accounts</strong><p class="support-ticket-meta">${escapeHTML(request.creator_username || request.creator_wallet || 'Creator')} · ${escapeHTML(request.status)} · ${escapeHTML(new Date(request.created_at).toLocaleString())}</p><p>${escapeHTML(request.reason)}</p>${codes.length ? `<p>Issued codes: ${codes.map(code => `<code>${escapeHTML(code)}</code>`).join(' ')}</p>` : ''}</article>`;
            }).join('') : '<p class="account-chart-empty">No promo requests yet.</p>';
        }

        async function loadCreatorBusinessDevelopmentWorkspace() {
            if (!connectedWallet) return;
            try {
                const [messageResponse, promoResponse, planResponse] = await Promise.all([
                    walletFetch('/api/creator/bd/messages'),
                    walletFetch('/api/creator/bd/promo-requests'),
                    fetch('/api/plans')
                ]);
                const [messageData, promoData, planData] = await Promise.all([
                    messageResponse.json(), promoResponse.json(), planResponse.json()
                ]);
                const messages = document.getElementById('creator-bd-messages');
                if (!messageResponse.ok) throw new Error(messageData.error || 'Unable to load creator messages.');
                renderBusinessDevelopmentMessages(messages, messageData.messages);
                if (!messageData.conversation_id && messages) {
                    messages.innerHTML = '<p class="account-chart-empty">No Business Development officer is assigned yet.</p>';
                }
                if (!promoResponse.ok) throw new Error(promoData.error || 'Unable to load creator promo requests.');
                renderBusinessDevelopmentPromoRequests(document.getElementById('creator-promo-requests'), promoData.requests);
                if (!planResponse.ok) throw new Error(planData.error || 'Unable to load plans.');
                const select = document.getElementById('creator-promo-plan');
                if (select) select.innerHTML = planData.plans?.length
                    ? `<option value="">Select a plan</option>${planData.plans.map(plan => `<option value="${Number(plan.id)}">${escapeHTML(plan.name)} · ${formatBusinessDevelopmentMoney(plan.simulated_capital)} capital</option>`).join('')}`
                    : '<option value="">No active plans available</option>';
                attachCreatorBusinessDevelopmentFormHandlers();
            } catch (error) {
                console.error(error);
                const messages = document.getElementById('creator-bd-messages');
                if (messages) messages.innerHTML = `<p class="support-feedback">${escapeHTML(error.message)}</p>`;
            }
        }

        function attachCreatorBusinessDevelopmentFormHandlers() {
            const messageForm = document.getElementById('creator-bd-message-form');
            if (messageForm && messageForm.dataset.listenerAttached !== 'true') {
                messageForm.dataset.listenerAttached = 'true';
                messageForm.addEventListener('submit', async event => {
                    event.preventDefault();
                    const feedback = document.getElementById('creator-bd-message-feedback');
                    const body = document.getElementById('creator-bd-message-body')?.value.trim();
                    try {
                        const response = await walletFetch('/api/creator/bd/messages', {
                            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ body })
                        });
                        const data = await response.json();
                        if (!response.ok) throw new Error(data.error || 'Unable to send creator message.');
                        document.getElementById('creator-bd-message-body').value = '';
                        if (feedback) feedback.textContent = 'Message sent privately to your assigned officer.';
                        await loadCreatorBusinessDevelopmentWorkspace();
                    } catch (error) {
                        if (feedback) feedback.textContent = error.message;
                    }
                });
            }
            const promoForm = document.getElementById('creator-promo-request-form');
            if (promoForm && promoForm.dataset.listenerAttached !== 'true') {
                promoForm.dataset.listenerAttached = 'true';
                promoForm.addEventListener('submit', async event => {
                    event.preventDefault();
                    const feedback = document.getElementById('creator-promo-feedback');
                    try {
                        const response = await walletFetch('/api/creator/bd/promo-requests', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                plan_id: Number(document.getElementById('creator-promo-plan')?.value),
                                quantity: Number(document.getElementById('creator-promo-quantity')?.value),
                                reason: document.getElementById('creator-promo-reason')?.value.trim()
                            })
                        });
                        const data = await response.json();
                        if (!response.ok) throw new Error(data.error || 'Unable to submit promo account request.');
                        if (feedback) feedback.textContent = 'Request submitted for admin review.';
                        promoForm.reset();
                        await loadCreatorBusinessDevelopmentWorkspace();
                    } catch (error) {
                        if (feedback) feedback.textContent = error.message;
                    }
                });
            }
        }

        function attachBusinessDevelopmentFormHandlers() {
            const copyInviteButton = document.getElementById('bd-copy-invite-link');
            if (copyInviteButton && copyInviteButton.dataset.listenerAttached !== 'true') {
                copyInviteButton.dataset.listenerAttached = 'true';
                copyInviteButton.addEventListener('click', async () => {
                    const feedback = document.getElementById('bd-invite-feedback');
                    const input = document.getElementById('bd-invite-link');
                    const link = input?.value.trim();
                    let parsedLink;
                    try {
                        parsedLink = new URL(link);
                    } catch {
                        parsedLink = null;
                    }
                    const expectedLink = parsedLink
                        ? buildBusinessDevelopmentInviteUrl(window.location.origin, parsedLink.searchParams.get('bd'))
                        : '';
                    if (!link || !parsedLink || parsedLink.origin !== window.location.origin ||
                        parsedLink.pathname !== '/app.html' || parsedLink.toString() !== expectedLink) {
                        if (feedback) feedback.textContent = 'Your invitation link is not ready yet. Refresh the workspace and try again.';
                        return;
                    }
                    try {
                        if (navigator.clipboard?.writeText) {
                            await navigator.clipboard.writeText(link);
                        } else {
                            input.focus();
                            input.select();
                            if (!document.execCommand('copy')) throw new Error('Clipboard access unavailable.');
                        }
                        if (feedback) feedback.textContent = 'Invitation link copied.';
                    } catch (error) {
                        if (feedback) feedback.textContent = 'Unable to copy automatically. The link is selected so you can copy it manually.';
                        input?.focus();
                        input?.select();
                    }
                });
            }
            const hoursForm = document.getElementById('bd-office-hours-form');
            if (hoursForm && hoursForm.dataset.listenerAttached !== 'true') {
                hoursForm.dataset.listenerAttached = 'true';
                hoursForm.addEventListener('submit', async event => {
                    event.preventDefault();
                    const feedback = document.getElementById('bd-presence-feedback');
                    try {
                        const response = await walletFetch('/api/bd/presence', {
                            method: 'POST', headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                action: 'SET_OFFICE_HOURS',
                                office_start: document.getElementById('bd-office-start')?.value,
                                office_end: document.getElementById('bd-office-end')?.value,
                                timezone: document.getElementById('bd-timezone')?.value.trim()
                            })
                        });
                        const data = await response.json();
                        if (!response.ok) throw new Error(data.error || 'Unable to save office hours.');
                        renderBusinessDevelopmentPresence(data.presence);
                        if (feedback) feedback.textContent = 'Office hours saved.';
                    } catch (error) {
                        if (feedback) feedback.textContent = error.message;
                    }
                });
            }
            const noteForm = document.getElementById('bd-note-form');
            if (noteForm && noteForm.dataset.listenerAttached !== 'true') {
                noteForm.dataset.listenerAttached = 'true';
                noteForm.addEventListener('submit', async event => {
                    event.preventDefault();
                    if (!businessDevelopmentSelectedCreator) return;
                    try {
                        const response = await walletFetch('/api/bd/notes', {
                            method: 'POST', headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                creator_wallet: businessDevelopmentSelectedCreator,
                                body: document.getElementById('bd-note-body')?.value.trim()
                            })
                        });
                        const data = await response.json();
                        if (!response.ok) throw new Error(data.error || 'Unable to save private note.');
                        document.getElementById('bd-note-body').value = '';
                        await loadBusinessDevelopmentCreator(businessDevelopmentSelectedCreator);
                    } catch (error) {
                        alert(error.message);
                    }
                });
            }
            const messageForm = document.getElementById('bd-message-form');
            if (messageForm && messageForm.dataset.listenerAttached !== 'true') {
                messageForm.dataset.listenerAttached = 'true';
                messageForm.addEventListener('submit', async event => {
                    event.preventDefault();
                    const feedback = document.getElementById('bd-message-feedback');
                    if (!businessDevelopmentSelectedCreator) {
                        if (feedback) feedback.textContent = 'Select an assigned creator first.';
                        return;
                    }
                    try {
                        const response = await walletFetch('/api/bd/messages', {
                            method: 'POST', headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                creator_wallet: businessDevelopmentSelectedCreator,
                                body: document.getElementById('bd-message-body')?.value.trim()
                            })
                        });
                        const data = await response.json();
                        if (!response.ok) throw new Error(data.error || 'Unable to send private creator message.');
                        document.getElementById('bd-message-body').value = '';
                        if (feedback) feedback.textContent = 'Message sent to the assigned creator.';
                        await loadBusinessDevelopmentMessages(businessDevelopmentSelectedCreator);
                    } catch (error) {
                        if (feedback) feedback.textContent = error.message;
                    }
                });
            }
            const promoForm = document.getElementById('bd-promo-request-form');
            if (promoForm && promoForm.dataset.listenerAttached !== 'true') {
                promoForm.dataset.listenerAttached = 'true';
                promoForm.addEventListener('submit', async event => {
                    event.preventDefault();
                    const feedback = document.getElementById('bd-promo-feedback');
                    if (!businessDevelopmentSelectedCreator) {
                        if (feedback) feedback.textContent = 'Select an assigned creator to receive the requested promo accounts.';
                        return;
                    }
                    try {
                        const response = await walletFetch('/api/bd/promo-requests', {
                            method: 'POST', headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                creator_wallet: businessDevelopmentSelectedCreator,
                                plan_id: Number(document.getElementById('bd-promo-plan')?.value),
                                quantity: Number(document.getElementById('bd-promo-quantity')?.value),
                                reason: document.getElementById('bd-promo-reason')?.value.trim()
                            })
                        });
                        const data = await response.json();
                        if (!response.ok) throw new Error(data.error || 'Unable to submit promo account request.');
                        if (feedback) feedback.textContent = 'Request submitted for admin review.';
                        promoForm.reset();
                        await loadBusinessDevelopmentPromoRequests();
                    } catch (error) {
                        if (feedback) feedback.textContent = error.message;
                    }
                });
            }
        }

        function attachBusinessDevelopmentCrmHandlers(creatorWallet) {
            const crmForm = document.getElementById('bd-crm-form');
            if (crmForm) {
                crmForm.addEventListener('submit', async event => {
                    event.preventDefault();
                    const feedback = document.getElementById('bd-crm-feedback');
                    try {
                        const response = await walletFetch('/api/bd/crm', {
                            method: 'POST', headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                creator_wallet: creatorWallet,
                                stage: document.getElementById('bd-crm-stage')?.value,
                                company_name: document.getElementById('bd-crm-company')?.value,
                                contact_name: document.getElementById('bd-crm-contact')?.value,
                                contact_email: document.getElementById('bd-crm-email')?.value,
                                contact_phone: document.getElementById('bd-crm-phone')?.value
                            })
                        });
                        const data = await response.json();
                        if (!response.ok) throw new Error(data.error || 'Unable to save relationship details.');
                        if (feedback) feedback.textContent = 'Relationship details saved.';
                        await loadBusinessDevelopmentCreators();
                    } catch (error) {
                        if (feedback) feedback.textContent = error.message;
                    }
                });
            }
            const taskForm = document.getElementById('bd-task-form');
            const dueDate = document.getElementById('bd-task-due-date');
            if (dueDate && !dueDate.value) {
                const today = new Date();
                dueDate.value = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
            }
            if (taskForm) {
                taskForm.addEventListener('submit', async event => {
                    event.preventDefault();
                    const feedback = document.getElementById('bd-task-feedback');
                    try {
                        const response = await walletFetch('/api/bd/tasks', {
                            method: 'POST', headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                creator_wallet: creatorWallet,
                                title: document.getElementById('bd-task-title')?.value,
                                due_date: document.getElementById('bd-task-due-date')?.value,
                                description: document.getElementById('bd-task-description')?.value
                            })
                        });
                        const data = await response.json();
                        if (!response.ok) throw new Error(data.error || 'Unable to add follow-up.');
                        await loadBusinessDevelopmentCreator(creatorWallet);
                    } catch (error) {
                        if (feedback) feedback.textContent = error.message;
                    }
                });
            }
            const tasks = document.getElementById('bd-tasks-list');
            if (tasks) {
                tasks.addEventListener('click', async event => {
                    const button = event.target.closest('[data-bd-task]');
                    if (!button) return;
                    button.disabled = true;
                    const feedback = document.getElementById('bd-task-feedback');
                    try {
                        const response = await walletFetch('/api/bd/tasks/action', {
                            method: 'POST', headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ task_id: Number(button.dataset.bdTask), action: button.dataset.bdTaskAction })
                        });
                        const data = await response.json();
                        if (!response.ok) throw new Error(data.error || 'Unable to update follow-up.');
                        await loadBusinessDevelopmentCreator(creatorWallet);
                    } catch (error) {
                        button.disabled = false;
                        if (feedback) feedback.textContent = error.message;
                    }
                });
            }
        }

        async function loadSupportStaffTickets() {
            const container = document.getElementById('support-staff-ticket-list');
            if (!container) return;
            try {
                const response = await walletFetch('/api/staff/tickets');
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to load support tickets.');
                if (!data.tickets?.length) {
                    container.innerHTML = '<p class="account-chart-empty">No unassigned or assigned-to-you support tickets.</p>';
                    return;
                }
                container.innerHTML = data.tickets.map(ticket => {
                    const assignedToMe = ticket.assigned_staff_wallet && (
                        connectedWalletType === 'SOLANA'
                            ? ticket.assigned_staff_wallet === connectedWallet
                            : ticket.assigned_staff_wallet.toLowerCase() === String(connectedWallet || '').toLowerCase()
                    );
                    return `
                        <article class="support-ticket-card" data-staff-ticket-id="${escapeHTML(ticket.id)}">
                            <div class="support-ticket-heading">
                                <h3>${escapeHTML(ticket.subject)}</h3>
                                <span class="support-status ${supportStatusClass(ticket.status)}">${supportStatusLabel(ticket.status)}</span>
                            </div>
                            <p class="support-ticket-meta">
                                ${escapeHTML(ticket.username || 'Trader')} · <code>${escapeHTML(ticket.wallet_address)}</code><br>
                                ${ticket.account_id ? `${escapeHTML(ticket.plan_name || 'Account')} · ${escapeHTML(ticket.account_id)}` : 'General support'} · Created ${escapeHTML(new Date(ticket.created_at).toLocaleString())}
                            </p>
                            ${assignedToMe
                                ? '<p class="admin-inbox-assignment">Assigned to you</p>'
                                : '<div class="support-ticket-buttons"><button class="btn-wallet" type="button" data-staff-ticket-action="ACCEPT">Accept ticket</button></div>'}
                            ${renderSupportMessages(ticket.messages || [])}
                            ${assignedToMe ? `
                                <div class="support-ticket-actions">
                                    <label for="staff-ticket-reply-${escapeHTML(ticket.id)}">Reply</label>
                                    <textarea id="staff-ticket-reply-${escapeHTML(ticket.id)}" maxlength="5000" rows="4" placeholder="Write a response or ask for the information needed to resolve this ticket."></textarea>
                                    <div class="support-ticket-buttons">
                                        <button class="btn-wallet" type="button" data-staff-ticket-action="REPLY">Send reply</button>
                                        <button class="btn-sell" type="button" data-staff-ticket-action="CLOSE">Close ticket</button>
                                    </div>
                                </div>
                            ` : ''}
                        </article>
                    `;
                }).join('');
                container.onclick = event => {
                    const button = event.target.closest('[data-staff-ticket-action]');
                    const card = button?.closest('[data-staff-ticket-id]');
                    if (button && card) processSupportStaffTicket(card.dataset.staffTicketId, button.dataset.staffTicketAction, card);
                };
            } catch (error) {
                console.error(error);
                container.innerHTML = `<p class="support-feedback">${escapeHTML(error.message)}</p>`;
            }
        }

        async function processSupportStaffTicket(ticketId, action, card) {
            const message = card.querySelector('textarea')?.value.trim() || '';
            if (action === 'REPLY' && !message) return alert('Write a reply before sending it.');
            if (action === 'CLOSE' && !confirm('Close this support ticket?')) return;
            try {
                const endpoint = action === 'ACCEPT' ? '/api/staff/tickets/accept' : '/api/staff/tickets/action';
                const response = await walletFetch(endpoint, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ticket_id: ticketId, action, message })
                });
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to update support ticket.');
                await loadSupportStaffTickets();
            } catch (error) {
                console.error(error);
                alert(error.message);
            }
        }

        async function loadSupportStaffReviews() {
            const container = document.getElementById('support-staff-review-list');
            if (!container) return;
            try {
                const response = await walletFetch('/api/staff/reviews');
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to load pending reviews.');
                if (!data.reviews?.length) {
                    container.innerHTML = '<p class="account-chart-empty">No reviews awaiting moderation.</p>';
                    return;
                }
                container.innerHTML = data.reviews.map(review => `
                    <article class="support-review-card">
                        <div class="support-review-heading">
                            <div><h3>${escapeHTML(review.username)}</h3>${renderStarRating(review.rating)}</div>
                            <div class="admin-review-actions">
                                <button class="btn-wallet" type="button" data-staff-review-action="APPROVE" data-review-account="${escapeHTML(review.account_id)}">Approve</button>
                                <button class="btn-sell" type="button" data-staff-review-action="REJECT" data-review-account="${escapeHTML(review.account_id)}">Reject</button>
                            </div>
                        </div>
                        <p class="support-review-meta">${escapeHTML(review.plan_name || 'Purchased account')} · <code>${escapeHTML(review.account_id)}</code><br>
                            <code>${escapeHTML(review.wallet_address)}</code> · Submitted ${escapeHTML(new Date(review.updated_at).toLocaleString())}</p>
                        <p class="support-review-comment">${escapeHTML(review.comment)}</p>
                    </article>
                `).join('');
                container.onclick = async event => {
                    const button = event.target.closest('[data-staff-review-action]');
                    if (!button) return;
                    if (button.dataset.staffReviewAction === 'REJECT' && !confirm('Reject this review?')) return;
                    try {
                        const response = await walletFetch('/api/staff/reviews/action', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                review_account_id: button.dataset.reviewAccount,
                                action: button.dataset.staffReviewAction
                            })
                        });
                        const result = await response.json();
                        if (!response.ok) throw new Error(result.error || 'Unable to moderate review.');
                        await loadSupportStaffReviews();
                    } catch (error) {
                        console.error(error);
                        alert(error.message);
                    }
                };
            } catch (error) {
                console.error(error);
                container.innerHTML = `<p class="support-feedback">${escapeHTML(error.message)}</p>`;
            }
        }

        async function loadAdminWithdrawals() {
            try {
                const res = await walletFetch('/api/admin/withdrawals');
                const data = await readAdminApiResponse(res, '/api/admin/withdrawals');
                const tbody = document.getElementById('admin-payout-queue');
                if (!tbody) return;
                if (!res.ok) throw new Error(data.error || 'Unable to load withdrawal queue.');
                tbody.innerHTML = '';

                if (!data.withdrawals || data.withdrawals.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: #6b7280; padding: 24px;">No withdrawal requests.</td></tr>';
                    return;
                }

                data.withdrawals.forEach(w => {
                    const statusColor = w.status === 'PAID' ? '#34d399'
                        : w.status === 'APPROVED' ? '#60a5fa'
                            : w.status === 'REJECTED' ? '#ef4444' : '#fbbf24';
                    let actionsHtml = '<span style="color: #9ca3af;">Processed</span>';
                    if (w.status === 'PENDING') {
                        actionsHtml = `
                            <button class="btn-wallet" style="padding: 4px 10px; font-size: 11px; background: #059669;" data-withdrawal-id="${escapeHTML(w.id)}" data-withdrawal-action="${w.type === 'COMMISSION' ? 'PAID' : 'APPROVE'}" data-withdrawal-type="${escapeHTML(w.type)}">${w.type === 'COMMISSION' ? 'Mark paid' : 'Approve payout'}</button>
                            <button class="btn-sell" style="padding: 4px 10px; font-size: 11px;" data-withdrawal-id="${escapeHTML(w.id)}" data-withdrawal-action="REJECT" data-withdrawal-type="${escapeHTML(w.type)}">Reject</button>
                            ${w.type === 'ACCOUNT' ? `<button class="btn-sell" style="padding: 4px 10px; font-size: 11px;" data-admin-account-id="${escapeHTML(w.account_id)}" data-admin-account-action="FREEZE">Freeze account</button>` : ''}
                        `;
                    } else if (w.status === 'APPROVED' && w.type !== 'COMMISSION') {
                        actionsHtml = `
                            <button class="btn-wallet" style="padding: 4px 10px; font-size: 11px; background: #059669;" data-withdrawal-id="${escapeHTML(w.id)}" data-withdrawal-action="PAID" data-withdrawal-type="${escapeHTML(w.type)}">Add tx &amp; mark paid</button>
                            <button class="btn-sell" style="padding: 4px 10px; font-size: 11px;" data-withdrawal-id="${escapeHTML(w.id)}" data-withdrawal-action="REJECT" data-withdrawal-type="${escapeHTML(w.type)}">Reject &amp; return funds</button>
                        `;
                    }
                    const accountDetails = w.type === 'ACCOUNT'
                        ? `<strong>${escapeHTML(w.plan_name)}</strong><br>Balance: ${escapeHTML(formatAdminUsdt(w.account_balance))}<br>${Number(w.admin_frozen) ? 'Admin freeze: ' + escapeHTML(w.admin_freeze_reason || 'active') : (w.trades?.some(trade => trade.status === 'OPEN') ? 'Open trades: ' + w.trades.filter(trade => trade.status === 'OPEN').length : 'No open trades')}`
                        : `<strong>${escapeHTML(w.plan_name)}</strong>`;
                    const investigationHtml = renderWithdrawalInvestigation(w);
                    const payoutLabel = `${escapeHTML(w.payout_asset || 'USDT')} on ${escapeHTML(getPayoutNetworkLabel(w.payout_chain_id))}`;
                    const amountDetails = w.type !== 'COMMISSION'
                        ? `<strong>$${Number(w.amount).toFixed(2)} gross</strong><br>User: $${Number(w.user_amount).toFixed(2)}<br>Admin: $${Number(w.admin_share).toFixed(2)}<br>Payout: ${payoutLabel}`
                        : `<strong>$${Number(w.amount).toFixed(2)}</strong><br>Payout: ${payoutLabel}`;

                    tbody.innerHTML += `
                        <tr>
                            <td><code>${escapeHTML(w.id)}</code></td>
                            <td><span style="color: ${w.type === 'COMMISSION' ? '#c084fc' : '#60a5fa'}; font-weight: bold;">${w.type === 'COMMISSION' ? 'Referral' : w.type === 'CASH_BALANCE' ? 'Cash balance' : 'Trading performance'}</span></td>
                            <td>${w.username ? `<strong>@${escapeHTML(w.username)}</strong><br>` : ''}<code style="color: #c084fc;" title="${escapeHTML(w.wallet_address)}">${escapeHTML(String(w.wallet_address || '').substring(0,6))}...${escapeHTML(String(w.wallet_address || '').slice(-4))}</code></td>
                            <td>${accountDetails}${investigationHtml}</td>
                            <td>${amountDetails}</td>
                            <td><span style="color: ${statusColor}; font-weight: bold;">${w.status}</span>${w.approved_at ? `<br><small>Approved ${escapeHTML(new Date(w.approved_at).toLocaleString())}</small>` : ''}${w.payout_tx_hash ? `<br><code title="${escapeHTML(w.payout_tx_hash)}">${escapeHTML(String(w.payout_tx_hash).slice(0, 14))}…</code>` : ''}</td>
                            <td>${actionsHtml}</td>
                        </tr>
                    `;
                });
                tbody.onclick = event => {
                    const withdrawalButton = event.target.closest('[data-withdrawal-id]');
                    if (withdrawalButton) {
                        processWithdrawal(
                            withdrawalButton.dataset.withdrawalId,
                            withdrawalButton.dataset.withdrawalAction,
                            withdrawalButton.dataset.withdrawalType
                        );
                        return;
                    }
                    const accountButton = event.target.closest('[data-admin-account-action]');
                    if (accountButton) adminAccountAction(accountButton.dataset.adminAccountId, accountButton.dataset.adminAccountAction);
                };
            } catch (err) {
                console.error(err);
                const tbody = document.getElementById('admin-payout-queue');
                if (tbody) tbody.innerHTML = `<tr><td colspan="7" style="color:#f87171;padding:18px;">${escapeHTML(err.message)}</td></tr>`;
            }
        }

        async function loadAdminHedgingAlerts() {
            const container = document.getElementById('admin-hedging-alert-list');
            if (!container) return;
            container.innerHTML = '<p class="account-chart-empty">Loading hedging alerts...</p>';
            try {
                const authorization = await signedTradeAuthorization();
                const response = await fetch('/api/admin/hedging-alerts', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(authorization)
                });
                const data = await readAdminApiResponse(response, '/api/admin/hedging-alerts');
                if (!response.ok) throw new Error(data.error || 'Unable to load hedging alerts.');
                const alerts = data.alerts || [];
                setAdminMenuBadge('admin-menu-badge-hedging', alerts.length);
                if (!alerts.length) {
                    container.innerHTML = '<p class="account-chart-empty">No active hedging alerts.</p>';
                    return;
                }
                container.innerHTML = alerts.map(alert => {
                    const conflictingAccounts = (alert.conflicting_account_ids || '').split(',').filter(Boolean);
                    return `
                        <article class="admin-hedging-alert">
                            <div>
                                <strong>Prohibited hedge · ${escapeHTML(alert.symbol)}</strong>
                                <p>${escapeHTML(alert.username ? `@${alert.username}` : 'User')} · <code>${escapeHTML(alert.wallet_address)}</code></p>
                                <p>${escapeHTML(alert.attempted_side)} attempted on <code>${escapeHTML(alert.attempted_account_id)}</code> against open ${escapeHTML(alert.conflicting_side)} position${conflictingAccounts.length === 1 ? '' : 's'} on ${conflictingAccounts.map(id => `<code>${escapeHTML(id)}</code>`).join(', ') || 'another account'}.</p>
                                <small>${escapeHTML(new Date(alert.created_at).toLocaleString())} · ${Number(alert.frozen_account_count)} involved account${Number(alert.frozen_account_count) === 1 ? '' : 's'} currently frozen</small>
                            </div>
                            <button class="btn-wallet" type="button" data-hedging-review-wallet="${escapeHTML(alert.wallet_address)}">Review user</button>
                        </article>
                    `;
                }).join('');
                container.onclick = event => {
                    const button = event.target.closest('[data-hedging-review-wallet]');
                    if (!button) return;
                    const wallet = button.dataset.hedgingReviewWallet;
                    const search = document.getElementById('admin-user-search');
                    if (search) search.value = wallet;
                    loadAdminUserSearch(wallet);
                };
            } catch (err) {
                console.error(err);
                container.innerHTML = `<p class="support-feedback">${escapeHTML(err.message)}</p>`;
            }
        }

        function renderAdminTradeTable(trades) {
            if (!trades.length) return '<p class="account-chart-empty">No trades recorded.</p>';
            const rows = trades.map(trade => `
                <tr>
                    <td><code>${escapeHTML(trade.id)}</code></td>
                    <td>${escapeHTML(trade.symbol)}</td>
                    <td>${escapeHTML(trade.side)}</td>
                    <td>${escapeHTML(trade.status)}</td>
                    <td>$${Number(trade.entry_price).toFixed(2)}</td>
                    <td>$${Number(trade.size_usd).toFixed(2)}</td>
                    <td>$${Number(trade.pnl || 0).toFixed(2)}</td>
                </tr>
            `).join('');
            return `<div class="table-responsive"><table class="admin-trade-table"><thead><tr><th>Trade</th><th>Pair</th><th>Side</th><th>Status</th><th>Entry</th><th>Size</th><th>PnL</th></tr></thead><tbody>${rows}</tbody></table></div>`;
        }

        function renderAdminAccountCard(account) {
            const mllCap = Number(account.initial_balance) * (1 + Number(account.max_drawdown_pct) / 100);
            const riskLock = account.permanent_lock
                ? `Permanent risk lock: ${escapeHTML(account.lock_reason || 'MLL')}`
                : account.locked_until ? `Risk lock until ${escapeHTML(account.locked_until)}` : '';
            const adminFreeze = Number(account.admin_frozen) === 1;
            const automaticPause = Number(account.withdrawal_pending) === 1;
            return `
                <article class="admin-account-card">
                    <div class="admin-account-heading">
                        <div><strong>${escapeHTML(account.plan_name)}</strong> · <code>${escapeHTML(account.id)}</code><br><code>${escapeHTML(account.wallet_address)}</code></div>
                        <button class="${adminFreeze ? 'btn-sell' : 'btn-wallet'}" data-admin-account-action="${adminFreeze ? 'UNFREEZE' : 'FREEZE'}" data-admin-account-id="${escapeHTML(account.id)}">${adminFreeze ? 'Unfreeze account' : 'Freeze account'}</button>
                    </div>
                    <div class="admin-account-stats">
                        <span>Status: <strong>${escapeHTML(account.status)}</strong></span>
                        <span>Balance: <strong>$${Number(account.current_balance).toFixed(2)}</strong></span>
                        <span>Risk balance: <strong>$${Number(account.risk_balance).toFixed(2)}</strong></span>
                        <span>Equity: <strong>$${Number(account.current_equity).toFixed(2)}</strong></span>
                        <span>Protected floor: <strong>$${mllCap.toFixed(2)}</strong></span>
                        ${adminFreeze ? `<span class="admin-account-flag">Admin freeze: ${escapeHTML(account.admin_freeze_reason || '')}</span>` : ''}
                        ${automaticPause ? '<span class="admin-account-flag">Withdrawal review pause active</span>' : ''}
                        ${riskLock ? `<span class="admin-account-flag">${riskLock}</span>` : ''}
                    </div>
                    <details><summary>Review ${account.trades?.length || 0} trades</summary>${renderAdminTradeTable(account.trades || [])}</details>
                </article>
            `;
        }

        async function loadAdminUserSearch(query = adminUserSearchQuery) {
            const container = document.getElementById('admin-user-search-results');
            const feedback = document.getElementById('admin-user-search-feedback');
            if (!container) return;
            adminUserSearchQuery = query.trim();
            if (feedback) feedback.textContent = '';
            if (adminUserSearchQuery.length < 2) {
                container.innerHTML = '<p class="account-chart-empty">Enter at least 2 characters to search.</p>';
                return;
            }
            container.innerHTML = '<p class="account-chart-empty">Searching users...</p>';
            try {
                const authorization = await signedTradeAuthorization();
                const response = await fetch('/api/admin/users/search', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...authorization, query: adminUserSearchQuery })
                });
                const data = await readAdminApiResponse(response, '/api/admin/users/search');
                if (!response.ok) throw new Error(data.error || 'Unable to search user profiles.');
                if (!data.users?.length) {
                    container.innerHTML = '<p class="account-chart-empty">No matching users found.</p>';
                    return;
                }
                container.innerHTML = data.users.map(user => `
                    <article class="admin-account-card">
                        <div class="admin-account-heading">
                            <div><strong>${escapeHTML(user.username ? `@${user.username}` : 'User without username')}</strong><br><code>${escapeHTML(user.wallet_address)}</code></div>
                            <span>${Number(user.account_count)} account${Number(user.account_count) === 1 ? '' : 's'}</span>
                        </div>
                        <div class="admin-account-stats">
                            <span>Withdrawable cash balance: <strong>${escapeHTML(formatAccountCurrency(user.cash_balance_usd))} USD</strong></span>
                            <span>User access: <strong>${Number(user.admin_suspended) === 1 ? 'SUSPENDED' : 'ACTIVE'}</strong></span>
                            ${Number(user.admin_suspended) === 1 ? `<span class="admin-account-flag">Suspension reason: ${escapeHTML(user.admin_suspend_reason || 'No reason recorded')}</span>` : ''}
                            ${user.security_locked_at ? `<span class="admin-account-flag">IP session-limit lock · ${escapeHTML(user.security_lock_ip || 'IP unavailable')} · ${escapeHTML(new Date(Number(user.security_locked_at)).toLocaleString())}</span>` : ''}
                            ${Number(user.new_ip_count) > 0 ? `<span class="admin-account-flag">⚠ ${Number(user.new_ip_count)} new-IP login warning${Number(user.new_ip_count) === 1 ? '' : 's'} in the last 180 days</span>` : ''}
                            <button class="${Number(user.admin_suspended) === 1 ? 'btn-wallet' : 'btn-sell'}"
                                data-admin-user-action="${Number(user.admin_suspended) === 1 ? 'RESTORE' : 'SUSPEND'}"
                                data-admin-user-wallet="${escapeHTML(user.wallet_address)}">
                                ${Number(user.admin_suspended) === 1 ? 'Restore user access' : 'Suspend user'}
                            </button>
                            ${user.security_locked_at ? `<button class="btn-wallet" data-admin-user-action="CLEAR_IP_SOFT_LOCK" data-admin-user-wallet="${escapeHTML(user.wallet_address)}">Clear IP security lock</button>` : ''}
                        </div>
                        <form class="admin-cash-balance-form" data-admin-cash-wallet="${escapeHTML(user.wallet_address)}">
                            <label>Balance adjustment
                                <select name="operation"><option value="CREDIT">Credit</option><option value="DEBIT">Debit</option></select>
                            </label>
                            <label>Amount (USD)
                                <input name="amount" type="number" min="0.01" step="0.01" required>
                            </label>
                            <label>Reason
                                <input name="reason" type="text" minlength="3" maxlength="200" required>
                            </label>
                            <button class="btn-wallet" type="submit">Sign and adjust balance</button>
                            <p class="support-feedback" data-admin-cash-feedback role="status" aria-live="polite"></p>
                        </form>
                        <details data-admin-user-wallet="${escapeHTML(user.wallet_address)}">
                            <summary>Show accounts, login security, and financial transactions</summary>
                            <div class="admin-user-accounts">
                                <p class="account-chart-empty">Expand to load account details...</p>
                            </div>
                        </details>
                    </article>
                `).join('');
                container.querySelectorAll('details[data-admin-user-wallet]').forEach(details => {
                    details.addEventListener('toggle', () => {
                        if (details.open && details.dataset.loaded !== 'true') {
                            loadAdminUserAccounts(details.dataset.adminUserWallet, details);
                        }
                    });
                });
                container.onclick = event => {
                    const button = event.target.closest('[data-admin-account-action]');
                    if (button) adminAccountAction(button.dataset.adminAccountId, button.dataset.adminAccountAction);
                    const userButton = event.target.closest('[data-admin-user-action]');
                    if (userButton) adminUserAction(userButton.dataset.adminUserWallet, userButton.dataset.adminUserAction);
                };
                container.onsubmit = event => {
                    const form = event.target.closest('.admin-cash-balance-form');
                    if (!form) return;
                    event.preventDefault();
                    adjustAdminCashBalance(form);
                };
            } catch (err) {
                console.error(err);
                container.innerHTML = `<p class="account-chart-empty">${escapeHTML(err.message)}</p>`;
            }
        }

        async function adjustAdminCashBalance(form) {
            const feedback = form.querySelector('[data-admin-cash-feedback]');
            const button = form.querySelector('button[type="submit"]');
            const operation = form.elements.namedItem('operation')?.value;
            const amount = Number(form.elements.namedItem('amount')?.value);
            const reason = form.elements.namedItem('reason')?.value.trim();
            const targetWallet = form.dataset.adminCashWallet;
            if (!['CREDIT', 'DEBIT'].includes(operation) || !Number.isFinite(amount) ||
                amount <= 0 || Math.round(amount * 100) / 100 !== amount || reason.length < 3 || reason.length > 200) {
                if (feedback) feedback.textContent = 'Enter a positive amount in cents and a reason of 3–200 characters.';
                return;
            }
            if (!connectedWallet) { if (feedback) feedback.textContent = 'Connect the administrator wallet first.'; return; }
            if (button) button.disabled = true;
            if (feedback) feedback.textContent = 'Requesting an adjustment-specific wallet signature…';
            const owner = getConnectedWalletOwnerKey();
            try {
                const challengeResponse = await walletFetch('/api/admin/users/balance/challenge', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ target_wallet: targetWallet, operation, amount, reason })
                });
                const challengeData = await challengeResponse.json();
                if (!challengeResponse.ok) throw new Error(challengeData.error || 'Unable to request balance authorization.');
                if (getConnectedWalletOwnerKey() !== owner) throw new Error('The active administrator wallet changed.');
                let signature;
                if (connectedWalletType === 'SOLANA') {
                    const provider = getSolanaWalletProvider(connectedSolanaProviderName);
                    if (!provider?.signMessage) throw new Error('The active Solana wallet does not support message signing.');
                    const result = await provider.signMessage(new TextEncoder().encode(challengeData.challenge), 'utf8');
                    signature = btoa(String.fromCharCode(...(result?.signature || result)));
                } else {
                    const provider = getProvider();
                    if (!provider) throw new Error('Connect the EVM administrator wallet first.');
                    const encodedMessage = `0x${Array.from(new TextEncoder().encode(challengeData.challenge), byte => byte.toString(16).padStart(2, '0')).join('')}`;
                    signature = await provider.request({
                        method: 'personal_sign',
                        params: [encodedMessage, connectedWallet]
                    });
                }
                if (getConnectedWalletOwnerKey() !== owner) throw new Error('The active administrator wallet changed.');
                const response = await walletFetch('/api/admin/users/balance/adjust', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ challenge_id: challengeData.challenge_id, signature })
                });
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to adjust the user cash balance.');
                if (feedback) feedback.textContent = `Balance updated to ${formatAccountCurrency(data.balance_usd)} USD.`;
                await loadAdminUserSearch(adminUserSearchQuery);
            } catch (error) {
                console.error('Admin cash balance adjustment error:', error);
                if (feedback) feedback.textContent = error.message || 'Unable to adjust the user cash balance.';
            } finally {
                if (button) button.disabled = false;
            }
        }

        async function loadAdminUserAccounts(wallet, details) {
            const container = details?.querySelector('.admin-user-accounts');
            if (!container || details.dataset.loading === 'true') return;
            details.dataset.loading = 'true';
            container.innerHTML = '<p class="account-chart-empty">Loading account details...</p>';
            try {
                const authorization = await signedTradeAuthorization();
                const response = await fetch('/api/admin/users/accounts', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...authorization, user_wallet: wallet })
                });
                const data = await readAdminApiResponse(response, '/api/admin/users/accounts');
                if (!response.ok) throw new Error(data.error || "Unable to load this user's accounts.");
                const accounts = data.accounts || [];
                const financialTransactions = data.financial_transactions || [];
                const live = accounts.filter(account => account.status === 'ACTIVE');
                const archived = accounts.filter(account => account.status !== 'ACTIVE');
                const loginIps = data.login_ips || [];
                const newIpEvents = loginIps.filter(event => Number(event.is_new_ip) === 1);
                const securityPanel = `
                    <section class="admin-user-security">
                        <h4>Login security · last 180 days</h4>
                        ${newIpEvents.length
                            ? newIpEvents.map(event => `<p class="admin-account-flag">New IP detected: <code>${escapeHTML(event.ip_address)}</code> · ${escapeHTML(new Date(event.created_at).toLocaleString())}</p>`).join('')
                            : '<p>No new-IP warnings in the retention window.</p>'}
                        <details>
                            <summary>Recent login IPs (${loginIps.length})</summary>
                            ${loginIps.length ? `<ul>${loginIps.map(event => `<li>${Number(event.is_new_ip) === 1 ? '<strong>New IP · </strong>' : ''}<code>${escapeHTML(event.ip_address)}</code> · ${escapeHTML(new Date(event.created_at).toLocaleString())}</li>`).join('')}</ul>` : '<p>No recorded logins in the retention window.</p>'}
                        </details>
                        <details>
                            <summary>Admin suspension history (${(data.admin_actions || []).length})</summary>
                            ${(data.admin_actions || []).length ? `<ul>${data.admin_actions.map(item => `<li><strong>${escapeHTML(item.action)}</strong> · ${escapeHTML(new Date(item.created_at).toLocaleString())} · by <code>${escapeHTML(item.admin_wallet)}</code>${item.reason ? `<br>${escapeHTML(item.reason)}` : ''}</li>`).join('')}</ul>` : '<p>No admin suspension actions recorded.</p>'}
                        </details>
                    </section>
                `;
                const transactionRows = financialTransactions.length
                    ? financialTransactions.map(transaction => {
                        const typeLabel = transaction.transaction_type === 'PURCHASE'
                            ? 'Purchase'
                            : transaction.transaction_type === 'ACCOUNT_WITHDRAWAL'
                                ? 'Trading withdrawal'
                                : transaction.transaction_type === 'CASH_BALANCE_LEDGER'
                                    ? 'Cash balance activity'
                                    : 'Referral withdrawal';
                        const amountLabel = transaction.asset === 'FREE'
                            ? formatAdminStablecoin(0, 'USD') + ' · free'
                            : transaction.amount == null
                                ? 'Amount not recorded'
                                : formatAdminStablecoin(transaction.amount, transaction.asset || 'USDT');
                        const withdrawalDetails = ['ACCOUNT_WITHDRAWAL', 'REFERRAL_WITHDRAWAL'].includes(transaction.transaction_type)
                            ? `<small>Gross ${escapeHTML(formatAdminStablecoin(transaction.gross_amount, transaction.asset || 'USDT'))}${transaction.admin_share != null ? ` · Admin share ${escapeHTML(formatAdminStablecoin(transaction.admin_share, transaction.asset || 'USDT'))}` : ''}</small>`
                            : '';
                        const explorerUrl = getTransactionExplorerUrl(transaction.chain_id, transaction.tx_hash);
                        const transactionId = transaction.tx_hash
                            ? explorerUrl
                                ? `<a href="${escapeHTML(explorerUrl)}" target="_blank" rel="noopener noreferrer"><code>${escapeHTML(transaction.tx_hash)}</code></a>`
                                : `<code>${escapeHTML(transaction.tx_hash)}</code>`
                            : '<span>Not recorded</span>';
                        const recordId = transaction.transaction_type === 'PURCHASE'
                            ? ''
                            : `<small>Request ID: <code>${escapeHTML(transaction.transaction_id || '')}</code></small>`;
                        return `<tr>
                            <td>${escapeHTML(new Date(transaction.created_at).toLocaleString())}${transaction.paid_at ? `<small>Paid ${escapeHTML(new Date(transaction.paid_at).toLocaleString())}</small>` : ''}</td>
                            <td>${escapeHTML(typeLabel)}<small>${escapeHTML(transaction.description || '')}</small></td>
                            <td>${transaction.asset === 'FREE' ? 'Redemption ID' : 'Transaction ID'}<small>${transactionId}</small>${recordId}</td>
                            <td>${escapeHTML(amountLabel)}${withdrawalDetails}</td>
                            <td>${escapeHTML(transaction.status || '')}${Number(transaction.chain_id) > 0 ? `<small>${escapeHTML(getPayoutNetworkLabel(transaction.chain_id))}</small>` : ''}</td>
                        </tr>`;
                    }).join('')
                    : '<tr><td colspan="5" class="account-chart-empty">No purchases or withdrawals recorded.</td></tr>';
                const financialPanel = `
                    <section class="admin-user-financial">
                        <details open>
                            <summary>Financial transactions · ${financialTransactions.length}</summary>
                            <div class="table-responsive">
                                <table class="admin-user-financial-table">
                                    <thead><tr><th>Date</th><th>Transaction</th><th>Transaction / request ID</th><th>Amount</th><th>Status / network</th></tr></thead>
                                    <tbody>${transactionRows}</tbody>
                                </table>
                            </div>
                        </details>
                    </section>
                `;
                const renderGroup = (title, items) => `
                    <section class="admin-user-account-group">
                        <h4>${title} (${items.length})</h4>
                        ${items.length ? items.map(renderAdminAccountCard).join('') : '<p class="account-chart-empty">No accounts in this group.</p>'}
                    </section>
                `;
                container.innerHTML = accounts.length
                    ? `${financialPanel}${securityPanel}${renderGroup('Live accounts', live)}${renderGroup('Archived accounts', archived)}`
                    : `${financialPanel}${securityPanel}<p class="account-chart-empty">This user has no accounts.</p>`;
                details.dataset.loaded = 'true';
            } catch (err) {
                console.error(err);
                container.innerHTML = `<p class="support-feedback">${escapeHTML(err.message)}</p>`;
            } finally {
                details.dataset.loading = 'false';
            }
        }

        const adminPlanFields = [
            ['name', 'Plan name', 'text', '', ''],
            ['base_price_usdt', 'Full account price (USDT)', 'number', '0.01', '0.01'],
            ['simulated_capital', 'Simulated capital', 'number', '0.01', '0.01'],
            ['profit_target', 'Profit target', 'number', '0', '0.01'],
            ['max_drawdown_pct', 'Max drawdown / MLL (%)', 'number', '0', '0.01'],
            ['daily_loss_pct', 'Daily loss / DLL (%)', 'number', '0', '0.01'],
            ['max_single_day_profit_pct', 'Max single-day profit / consistency (%)', 'number', '0', '0.01']
        ];

        function renderAdminPlanEditor(plan) {
            const fields = adminPlanFields.map(([name, label, type, min, step]) => `
                <div class="form-group">
                    <label>${label}</label>
                    <input name="${name}" type="${type}" value="${escapeHTML(plan[name] ?? '')}" ${min ? `min="${min}"` : ''} ${step ? `step="${step}"` : ''} ${name === 'name' ? 'maxlength="100"' : ''} required>
                </div>
            `).join('');
            return `
                <article class="admin-plan-card">
                    <h3>${escapeHTML(plan.name)} · ${Number(plan.active) === 1 ? 'Active' : 'Inactive'}</h3>
                    <p class="support-note">Full price: $${Number(plan.base_price_usdt).toFixed(2)} USDT. Discounts apply only after a buyer applies a code.</p>
                    <form class="admin-plan-form admin-plan-edit-form" data-admin-plan-id="${Number(plan.id)}">
                        ${fields}
                        <label class="admin-plan-active"><input name="active" type="checkbox" ${Number(plan.active) === 1 ? 'checked' : ''}> Active for sale</label>
                        <button class="btn-wallet" type="submit">Save plan</button>
                    </form>
                </article>
            `;
        }

        async function loadAdminPlans() {
            const container = document.getElementById('admin-plan-list');
            if (!container) return;
            try {
                const authorization = await signedTradeAuthorization();
                const response = await fetch('/api/admin/plans/list', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(authorization)
                });
                const data = await readAdminApiResponse(response, '/api/admin/plans/list');
                if (!response.ok) throw new Error(data.error || 'Unable to load account plans.');
                container.innerHTML = data.plans?.length
                    ? data.plans.map(plan => renderAdminPlanEditor(plan)).join('')
                    : '<p class="account-chart-empty">No plans have been created.</p>';
                container.querySelectorAll('.admin-plan-edit-form').forEach(form => {
                    form.addEventListener('submit', event => {
                        event.preventDefault();
                        saveAdminPlan(form, Number(form.dataset.adminPlanId));
                    });
                });
            } catch (err) {
                console.error(err);
                container.innerHTML = `<p class="support-feedback">${escapeHTML(err.message)}</p>`;
            }
        }

        async function saveAdminPlan(form, planId = null) {
            const feedback = document.getElementById('admin-plan-feedback');
            const button = form.querySelector('button[type="submit"]');
            if (feedback) feedback.textContent = '';
            if (button) button.disabled = true;
            const formValues = Object.fromEntries(new FormData(form));
            const payload = {
                ...formValues,
                plan_id: planId,
                active: Boolean(form.elements.namedItem('active')?.checked)
            };
            for (const [name] of adminPlanFields.slice(1)) payload[name] = Number(formValues[name]);
            try {
                const authorization = await signedTradeAuthorization();
                const response = await fetch('/api/admin/plans/save', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...authorization, ...payload })
                });
                const data = await readAdminApiResponse(response, '/api/admin/plans/save');
                if (!response.ok) throw new Error(data.error || 'Unable to save the plan.');
                if (feedback) feedback.textContent = planId ? 'Plan updated.' : 'Plan created.';
                if (!planId) form.reset();
                await Promise.all([loadAdminPlans(), loadAdminPromoPlans()]);
            } catch (err) {
                console.error(err);
                if (feedback) feedback.textContent = err.message;
            } finally {
                if (button) button.disabled = false;
            }
        }

        async function loadAdminLevelTwoSettings() {
            const levelOneInput = document.getElementById('admin-level-one-pct');
            const levelTwoInput = document.getElementById('admin-level-two-pct');
            if (!levelOneInput || !levelTwoInput) return;
            try {
                const authorization = await signedTradeAuthorization();
                const response = await fetch('/api/admin/referrals/settings/load', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(authorization)
                });
                const data = await readAdminApiResponse(response, '/api/admin/referrals/settings/load');
                if (!response.ok) throw new Error(data.error || 'Unable to load the general referral commission rates.');
                levelOneInput.value = Number(data.level_one_pct ?? 2);
                levelTwoInput.value = Number(data.level_two_pct ?? 2);
            } catch (err) {
                console.error(err);
                const feedback = document.getElementById('admin-level-two-feedback');
                if (feedback) feedback.textContent = err.message;
            }
        }

        async function saveAdminLevelTwoRate(form) {
            const feedback = document.getElementById('admin-level-two-feedback');
            const button = form.querySelector('button[type="submit"]');
            if (feedback) feedback.textContent = '';
            if (button) button.disabled = true;
            try {
                const authorization = await signedTradeAuthorization();
                const response = await fetch('/api/admin/referrals/settings/save', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        ...authorization,
                        level_one_pct: Number(document.getElementById('admin-level-one-pct')?.value),
                        level_two_pct: Number(document.getElementById('admin-level-two-pct')?.value)
                    })
                });
                const data = await readAdminApiResponse(response, '/api/admin/referrals/settings/save');
                if (!response.ok) throw new Error(data.error || 'Unable to save the general referral commission rates.');
                if (feedback) feedback.textContent = `General rates saved: level 1 ${Number(data.level_one_pct)}%, level 2 ${Number(data.level_two_pct)}%.`;
            } catch (err) {
                console.error(err);
                if (feedback) feedback.textContent = err.message;
            } finally {
                if (button) button.disabled = false;
            }
        }

        async function loadAdminTickets() {
            const container = document.getElementById('admin-ticket-list');
            if (!container) return;
            const draft = document.getElementById(`admin-ticket-reply-${adminSelectedTicketId}`)?.value || '';
            try {
                const response = await walletFetch('/api/admin/tickets');
                const data = await readAdminApiResponse(response, '/api/admin/tickets');
                if (!response.ok) throw new Error(data.error || 'Unable to load support tickets.');
                adminTickets = data.tickets || [];
                renderAdminTicketInbox();
                const replyBox = document.getElementById(`admin-ticket-reply-${adminSelectedTicketId}`);
                if (replyBox && draft) replyBox.value = draft;
                const selectedTicket = adminTickets.find(ticket => ticket.id === adminSelectedTicketId);
                if (document.getElementById('admin-support-inbox-panel')?.hidden === false &&
                    selectedTicket && Number(selectedTicket.is_unread) === 1) {
                    await selectAdminTicket(selectedTicket.id);
                }
            } catch (err) {
                console.error(err);
                container.innerHTML = `<p class="support-feedback">${escapeHTML(err.message)}</p>`;
            }
        }

        function setAdminTicketFilter(filter) {
            if (!['UNREAD', 'READ', 'CLOSED'].includes(filter)) return;
            adminTicketFilter = filter;
            adminSelectedTicketId = null;
            renderAdminTicketInbox();
        }

        function renderAdminTicketInbox() {
            const container = document.getElementById('admin-ticket-list');
            const conversation = document.getElementById('admin-ticket-main');
            if (!container || !conversation) return;
            const isUnread = ticket => Number(ticket.is_unread) === 1;
            const activeTickets = adminTickets.filter(ticket => ticket.status !== 'CLOSED');
            const unreadCount = activeTickets.filter(isUnread).length;
            const readCount = activeTickets.filter(ticket => !isUnread(ticket)).length;
            const closedCount = adminTickets.filter(ticket => ticket.status === 'CLOSED').length;
            const counts = {
                UNREAD: document.getElementById('admin-ticket-unread-count'),
                READ: document.getElementById('admin-ticket-read-count'),
                CLOSED: document.getElementById('admin-ticket-closed-count')
            };
            const values = { UNREAD: unreadCount, READ: readCount, CLOSED: closedCount };
            Object.keys(counts).forEach(filter => {
                if (counts[filter]) counts[filter].textContent = String(values[filter]);
            });
            document.querySelectorAll('[data-admin-ticket-filter]').forEach(button => {
                const selected = button.dataset.adminTicketFilter === adminTicketFilter;
                button.classList.toggle('active', selected);
                button.setAttribute('aria-pressed', String(selected));
            });
            setAdminMenuBadge('admin-menu-badge-inbox', unreadCount);

            const tickets = adminTickets.filter(ticket => {
                if (adminTicketFilter === 'CLOSED') return ticket.status === 'CLOSED';
                if (ticket.status === 'CLOSED') return false;
                return adminTicketFilter === 'UNREAD' ? isUnread(ticket) : !isUnread(ticket);
            });
            if (!adminTickets.some(ticket => ticket.id === adminSelectedTicketId)) {
                adminSelectedTicketId = tickets[0]?.id || null;
            }
            const groupedUsers = new Map();
            tickets.forEach(ticket => {
                const walletAddress = String(ticket.wallet_address || '');
                const walletKey = walletAddress.startsWith('0x') ? walletAddress.toLowerCase() : walletAddress;
                if (!groupedUsers.has(walletKey)) groupedUsers.set(walletKey, []);
                groupedUsers.get(walletKey).push(ticket);
            });
            container.innerHTML = tickets.length ? [...groupedUsers.entries()].map(([wallet, userTickets]) => {
                const userName = userTickets[0].username || 'Trader';
                const isOpen = userTickets.some(ticket => ticket.id === adminSelectedTicketId);
                return `
                    <details class="admin-inbox-user" ${isOpen ? 'open' : ''}>
                        <summary>
                            <span class="admin-inbox-user-name">${escapeHTML(userName)} <span class="admin-inbox-user-meta">(${userTickets.length})</span></span>
                            <span class="admin-inbox-user-meta">${escapeHTML(wallet)}</span>
                        </summary>
                        <div class="admin-inbox-ticket-list">
                            ${userTickets.map(ticket => `
                                <button type="button" class="admin-inbox-ticket ${ticket.id === adminSelectedTicketId ? 'active' : ''}" data-admin-ticket-select="${escapeHTML(ticket.id)}" aria-pressed="${ticket.id === adminSelectedTicketId}">
                                    <span class="admin-inbox-ticket-subject">${isUnread(ticket) ? '<span class="admin-inbox-unread-dot" aria-label="Unread"></span> ' : ''}${escapeHTML(ticket.subject)}</span>
                                    <span class="admin-inbox-ticket-date">${escapeHTML(new Date(ticket.updated_at || ticket.created_at).toLocaleDateString())}</span>
                                    <span class="admin-inbox-ticket-status">${escapeHTML(supportStatusLabel(ticket.status))}</span>
                                </button>
                            `).join('')}
                        </div>
                    </details>`;
            }).join('') : `<p class="admin-inbox-empty">No ${adminTicketFilter.toLowerCase()} conversations.</p>`;

            const selectedTicket = adminTickets.find(ticket => ticket.id === adminSelectedTicketId);
            if (!selectedTicket) {
                conversation.innerHTML = '<p class="admin-inbox-empty">Select a conversation to view its messages.</p>';
            } else {
                conversation.innerHTML = `
                    <header class="admin-inbox-conversation-header">
                        <div>
                            <h3>${escapeHTML(selectedTicket.subject)}</h3>
                            <p class="admin-inbox-conversation-meta">
                                ${escapeHTML(selectedTicket.username || 'Trader')} · <code>${escapeHTML(selectedTicket.wallet_address)}</code><br>
                                ${selectedTicket.account_id ? `${escapeHTML(selectedTicket.plan_name || 'Account')} · ${escapeHTML(selectedTicket.account_id)}` : 'General support'} · Created ${escapeHTML(new Date(selectedTicket.created_at).toLocaleString())}<br>
                                ${selectedTicket.assigned_staff_wallet ? `Assigned to support wallet <code>${escapeHTML(selectedTicket.assigned_staff_wallet)}</code>` : 'Unassigned'}
                            </p>
                        </div>
                        <span class="support-status ${supportStatusClass(selectedTicket.status)}">${supportStatusLabel(selectedTicket.status)}</span>
                    </header>
                    <div class="admin-inbox-thread">${renderSupportMessages(selectedTicket.messages || [])}</div>
                    ${selectedTicket.status !== 'CLOSED' ? `
                        <div class="support-ticket-actions">
                            <label for="admin-ticket-reply-${escapeHTML(selectedTicket.id)}">Reply (sending a reply marks “Needs your info”)</label>
                            <textarea id="admin-ticket-reply-${escapeHTML(selectedTicket.id)}" maxlength="5000" rows="4" placeholder="Write a clear response or request the details needed to resolve this issue."></textarea>
                            <div class="support-ticket-buttons">
                                <button class="btn-wallet" type="button" data-admin-ticket-action="REPLY">Send reply</button>
                                <button class="btn-sell" type="button" data-admin-ticket-action="CLOSE">Close ticket</button>
                            </div>
                        </div>
                    ` : ''}
                    <p class="support-feedback admin-inbox-feedback" role="status" aria-live="polite"></p>`;
            }

            container.onclick = event => {
                const button = event.target.closest('[data-admin-ticket-select]');
                if (button) selectAdminTicket(button.dataset.adminTicketSelect);
            };
            conversation.onclick = event => {
                const button = event.target.closest('[data-admin-ticket-action]');
                if (button && selectedTicket) processAdminTicket(selectedTicket.id, button.dataset.adminTicketAction);
            };
        }

        async function selectAdminTicket(ticketId) {
            const draft = adminSelectedTicketId === ticketId
                ? document.getElementById(`admin-ticket-reply-${ticketId}`)?.value || ''
                : '';
            adminSelectedTicketId = ticketId;
            renderAdminTicketInbox();
            const replyBox = document.getElementById(`admin-ticket-reply-${ticketId}`);
            if (replyBox && draft) replyBox.value = draft;
            const ticket = adminTickets.find(item => item.id === ticketId);
            if (!ticket || Number(ticket.is_unread) !== 1) return;
            try {
                const response = await walletFetch('/api/admin/tickets/read', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ticket_id: ticketId })
                });
                const data = await readAdminApiResponse(response, '/api/admin/tickets/read');
                if (!response.ok) throw new Error(data.error || 'Unable to mark ticket as read.');
                ticket.is_unread = 0;
                renderAdminTicketInbox();
            } catch (err) {
                console.error(err);
                const feedback = document.querySelector('.admin-inbox-feedback');
                if (feedback) feedback.textContent = err.message;
            }
        }

        async function processAdminTicket(ticketId, action) {
            const message = document.getElementById(`admin-ticket-reply-${ticketId}`)?.value.trim() || '';
            if (action === 'REPLY' && !message) {
                alert('Write a reply before sending it.');
                return;
            }
            if (action === 'CLOSE' && !confirm('Close this support ticket?')) return;
            try {
                const authorization = await signedTradeAuthorization();
                const response = await fetch('/api/admin/tickets/action', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...authorization, ticket_id: ticketId, action, message })
                });
                const data = await readAdminApiResponse(response, '/api/admin/tickets/action');
                if (!response.ok) throw new Error(data.error || 'Unable to update support ticket.');
                if (action === 'REPLY') {
                    const replyBox = document.getElementById(`admin-ticket-reply-${ticketId}`);
                    if (replyBox) replyBox.value = '';
                }
                if (action === 'CLOSE') adminTicketFilter = 'CLOSED';
                await loadAdminTickets();
            } catch (err) {
                console.error(err);
                alert(err.message);
            }
        }

        function renderStarRating(rating) {
            const value = Math.max(0, Math.min(5, Number(rating) || 0));
            return `<span class="support-stars" aria-label="${value} out of 5 stars">${'★'.repeat(value)}${'☆'.repeat(5 - value)}</span>`;
        }

        async function loadAdminReviews() {
            const container = document.getElementById('admin-review-list');
            if (!container) return;
            try {
                const response = await walletFetch('/api/admin/reviews');
                const data = await readAdminApiResponse(response, '/api/admin/reviews');
                if (!response.ok) throw new Error(data.error || 'Unable to load reviews.');
                if (!data.reviews?.length) {
                    container.innerHTML = '<p class="account-chart-empty">No customer reviews submitted.</p>';
                    return;
                }
                container.innerHTML = data.reviews.map(review => `
                    <article class="support-review-card">
                        <div class="support-review-heading">
                            <div><h3>${escapeHTML(review.username)}</h3>${renderStarRating(review.rating)}</div>
                            <div class="admin-review-actions">
                                <span class="support-status ${Number(review.published) ? 'support-status-open' : 'support-status-needs-info'}">${Number(review.published) ? 'Published' : 'Awaiting approval'}</span>
                                <button class="${Number(review.published) ? 'btn-sell' : 'btn-wallet'}" data-review-account="${escapeHTML(review.account_id)}" data-review-action="${Number(review.published) ? 'HIDE' : 'PUBLISH'}">${Number(review.published) ? 'Hide from homepage' : 'Publish to homepage'}</button>
                            </div>
                        </div>
                        <p class="support-review-meta">${escapeHTML(review.plan_name || 'Purchased account')} · <code>${escapeHTML(review.account_id)}</code><br><code>${escapeHTML(review.wallet_address)}</code> · Updated ${escapeHTML(new Date(review.updated_at).toLocaleString())}</p>
                        <p class="support-review-comment">${escapeHTML(review.comment)}</p>
                    </article>
                `).join('');
                container.onclick = event => {
                    const button = event.target.closest('[data-review-action]');
                    if (button) processAdminReview(button.dataset.reviewAccount, button.dataset.reviewAction);
                };
            } catch (err) {
                console.error(err);
                container.innerHTML = `<p class="support-feedback">${escapeHTML(err.message)}</p>`;
            }
        }

        async function loadAdminCreatorSearch(username) {
            const container = document.getElementById('admin-creator-search-results');
            if (!container) return;
            container.innerHTML = '<p class="account-chart-empty">Searching users...</p>';
            try {
                const authorization = await signedTradeAuthorization();
                const response = await fetch('/api/admin/referrals/search', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...authorization, username })
                });
                const data = await readAdminApiResponse(response, '/api/admin/referrals/search');
                if (!response.ok) throw new Error(data.error || 'Unable to search users.');
                if (!data.users?.length) {
                    container.innerHTML = '<p class="account-chart-empty">No users matched that username.</p>';
                    return;
                }
                container.innerHTML = data.users.map((user, index) => `
                    <article class="admin-creator-card" data-creator-wallet="${escapeHTML(user.wallet_address)}">
                        <div>
                            <strong>@${escapeHTML(user.username)}</strong><br>
                            <code>${escapeHTML(user.wallet_address)}</code>
                        </div>
                        <div class="admin-creator-rate">
                            <div class="form-group">
                                <label for="admin-referral-pct-${index}">Level-1 commission (%)</label>
                                <input id="admin-referral-pct-${index}" type="number" min="0" max="100" step="0.01" value="${Number(user.referral_pct ?? 2)}">
                            </div>
                            <div class="form-group">
                                <label for="admin-level-two-user-pct-${index}">Level-2 commission (%)</label>
                                <input id="admin-level-two-user-pct-${index}" type="number" min="0" max="100" step="0.01" value="${Number(user.level_two_pct ?? 2)}">
                            </div>
                            <button class="btn-wallet" type="button" data-save-referral-rate>Save</button>
                        </div>
                    </article>
                `).join('');
                container.onclick = event => {
                    const button = event.target.closest('[data-save-referral-rate]');
                    const card = button?.closest('[data-creator-wallet]');
                    const inputs = card?.querySelectorAll('input[type="number"]');
                    if (card && inputs?.length === 2) {
                        saveAdminReferralRate(card.dataset.creatorWallet, inputs[0].value, inputs[1].value, button);
                    }
                };
            } catch (err) {
                console.error(err);
                container.innerHTML = `<p class="support-feedback">${escapeHTML(err.message)}</p>`;
            }
        }

        async function loadAdminCreatorApplications() {
            const container = document.getElementById('admin-creator-applications');
            if (!container) return;
            container.innerHTML = '<p class="account-chart-empty">Loading creator applications...</p>';
            try {
                const authorization = await signedTradeAuthorization();
                const response = await fetch('/api/admin/creator-applications/list', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(authorization)
                });
                const data = await readAdminApiResponse(response, '/api/admin/creator-applications/list');
                if (!response.ok) throw new Error(data.error || 'Unable to load creator applications.');
                setAdminMenuBadge(
                    'admin-menu-badge-applications',
                    (data.applications || []).filter(application => application.status === 'PENDING').length
                );
                if (!data.applications?.length) {
                    container.innerHTML = '<p class="account-chart-empty">No creator applications have been submitted.</p>';
                    return;
                }

                const socialLinks = [
                    ['X', 'x_url'],
                    ['YouTube', 'youtube_url'],
                    ['TikTok', 'tiktok_url'],
                    ['Instagram', 'instagram_url'],
                    ['Twitch', 'twitch_url'],
                    ['Discord', 'discord_url'],
                    ['Website', 'website_url']
                ];
                container.innerHTML = data.applications.map((application, index) => {
                    const links = socialLinks
                        .filter(([, key]) => application[key])
                        .map(([label, key]) => `<a href="${escapeHTML(application[key])}" target="_blank" rel="noopener noreferrer">${label}</a>`)
                        .join('');
                    const status = String(application.status || 'PENDING').toLowerCase().replaceAll('_', ' ');
                    return `
                        <article class="creator-application-admin-card" data-creator-application-wallet="${escapeHTML(application.wallet_address)}">
                            <div class="creator-application-admin-heading">
                                <div>
                                    <h3>${application.username ? `@${escapeHTML(application.username)}` : 'Creator applicant'}</h3>
                                    <code>${escapeHTML(application.wallet_address)}</code>
                                </div>
                                <span class="creator-application-admin-status">${escapeHTML(status)}</span>
                            </div>
                            <div class="creator-application-admin-links">${links || '<span>No social profile links</span>'}</div>
                            <p><span>Community size</span>${escapeHTML(application.community_size)}</p>
                            <p><span>Community</span>${escapeHTML(application.community_description)}</p>
                            <p><span>Why Blastrr</span>${escapeHTML(application.creator_motivation)}</p>
                            <div class="creator-application-admin-actions">
                                <label for="creator-application-rate-${index}">Referral bonus (%)</label>
                                <input id="creator-application-rate-${index}" type="number" min="0" max="100" step="0.01" value="${Number(application.referral_pct ?? 2)}">
                                <button class="btn-wallet" type="button" data-creator-application-action="APPROVE">${application.status === 'APPROVED' ? 'Save bonus' : 'Approve'}</button>
                                <button class="creator-application-reject" type="button" data-creator-application-action="REJECT">Reject</button>
                            </div>
                        </article>
                    `;
                }).join('');
            } catch (err) {
                console.error(err);
                container.innerHTML = `<p class="support-feedback">${escapeHTML(err.message)}</p>`;
            }
        }

        function stopEducationQuizTimer() {
            if (educationQuizTimer) {
                clearInterval(educationQuizTimer);
                educationQuizTimer = null;
            }
        }

        function renderEducationQuizReview(attempt) {
            const container = document.getElementById('education-quiz-content');
            if (!container) return;
            const score = attempt.score === null ? 'In progress' : `${attempt.score} / ${attempt.total_questions}`;
            const answerList = (attempt.answers || []).map(answer => {
                const response = answer.timed_out
                    ? 'Timed out — unanswered'
                    : answer.selected_answer === 'TRUE' ? 'True' : answer.selected_answer === 'FALSE' ? 'False' : 'Not yet answered';
                const correctness = answer.timed_out || !answer.selected_answer
                    ? ''
                    : answer.is_correct ? 'Correct' : 'Incorrect';
                return `
                    <article class="education-quiz-review-question">
                        <h3>${escapeHTML(answer.position)}. ${escapeHTML(answer.question)}</h3>
                        <p><strong>Your answer:</strong> ${escapeHTML(response)}${correctness ? ` · ${escapeHTML(correctness)}` : ''}</p>
                        <p><strong>Correct answer:</strong> ${answer.correct_answer === 'TRUE' ? 'True' : 'False'}</p>
                        <p>${escapeHTML(answer.explanation)}</p>
                    </article>
                `;
            }).join('');
            container.innerHTML = `
                <div class="education-quiz-complete">
                    <h2>${attempt.status === 'COMPLETED' ? 'Attempt complete' : 'Attempt in progress'}</h2>
                    <p class="education-quiz-score">Score: <strong>${escapeHTML(score)}</strong></p>
                    ${attempt.status === 'COMPLETED' ? `<button class="btn-wallet" type="button" onclick="renderEducationQuizIntro()">Start another attempt</button>` : ''}
                </div>
                <div class="education-quiz-review">${answerList}</div>
            `;
        }

        function renderEducationQuizFeedback(attempt) {
            stopEducationQuizTimer();
            educationQuizSubmissionPending = false;
            const container = document.getElementById('education-quiz-content');
            const feedback = attempt.feedback;
            if (!container || !feedback) return;
            const selectedAnswer = feedback.selected_answer === 'TRUE'
                ? 'True'
                : feedback.selected_answer === 'FALSE' ? 'False' : null;
            const correctAnswer = feedback.correct_answer === 'TRUE' ? 'True' : 'False';
            const outcome = feedback.timed_out
                ? 'Time expired — this question was recorded as unanswered.'
                : feedback.is_correct
                    ? `Correct! ${correctAnswer} is the right answer.`
                    : `Not quite. The correct answer is ${correctAnswer}.`;
            const outcomeClass = feedback.timed_out ? 'is-timeout' : feedback.is_correct ? 'is-correct' : 'is-incorrect';
            const isLastQuestion = attempt.question_position + 1 >= attempt.total_questions;
            container.innerHTML = `
                <article class="education-quiz-answer-feedback">
                    <p class="education-quiz-feedback-position">Question ${escapeHTML(attempt.current_position)} of ${escapeHTML(attempt.total_questions)}</p>
                    <h2 class="education-quiz-question">${escapeHTML(feedback.question)}</h2>
                    <p class="education-quiz-feedback-outcome ${outcomeClass}">${escapeHTML(outcome)}</p>
                    <p><strong>Your answer:</strong> ${escapeHTML(selectedAnswer || 'No answer — timed out')}</p>
                    <p><strong>Correct answer:</strong> ${escapeHTML(correctAnswer)}</p>
                    <p class="education-quiz-feedback-explanation">${escapeHTML(feedback.explanation)}</p>
                    <button id="education-quiz-continue-button" class="btn-wallet" type="button">
                        ${isLastQuestion ? 'See your results' : 'Continue to next question'}
                    </button>
                </article>
            `;
            container.querySelector('#education-quiz-continue-button')
                ?.addEventListener('click', () => continueEducationQuiz(attempt.id, attempt.question_position));
        }

        function renderEducationQuizAttempt(attempt) {
            if (attempt?.status === 'COMPLETED') renderEducationQuizReview(attempt);
            else if (attempt?.feedback) renderEducationQuizFeedback(attempt);
            else renderEducationQuizQuestion(attempt);
        }

        function renderEducationQuizIntro() {
            const container = document.getElementById('education-quiz-content');
            if (!container) return;
            container.innerHTML = `
                <div class="education-quiz-intro">
                    <div>
                        <h2>Affiliate sales training</h2>
                        <p>Watch the presentation before taking the education exam.</p>
                    </div>
                    <div class="education-quiz-presentation">
                        <iframe
                            loading="lazy"
                            title="Blastrr Affiliate Sales Training presentation"
                            src="https://www.canva.com/design/DAHdgWB7yCc/qE983uMioQPbKU_iwJ28zg/view?embed"
                            allowfullscreen="allowfullscreen"
                            allow="fullscreen">
                        </iframe>
                    </div>
                    <p class="education-quiz-attribution">
                        <a href="https://www.canva.com/design/DAHdgWB7yCc/qE983uMioQPbKU_iwJ28zg/view?utm_content=DAHdgWB7yCc&amp;utm_campaign=designshare&amp;utm_medium=embeds&amp;utm_source=link" target="_blank" rel="noopener noreferrer">Blastrr Affiliate Sales Training</a> by Lunul Foundation.
                    </p>
                    <section class="education-quiz-rules" aria-labelledby="education-quiz-rules-heading">
                        <h2 id="education-quiz-rules-heading">Exam rules</h2>
                        <ul>
                            <li>The exam has 30 True/False questions. Question order and answer-option order are randomized for each attempt.</li>
                            <li>You have 45 seconds per question. If time expires, the question is recorded as unanswered and its result is shown.</li>
                            <li>Answer one question at a time. After each answer, you will see whether it was correct, the correct answer, and an explanation. Your answer is locked; continue when ready to start the next question's timer. You cannot go back or change an answer.</li>
                            <li>Do not refresh, reset, navigate away from, or close this page during the exam. Your timer keeps running if you leave.</li>
                            <li>Your score and answer explanations are shown when you finish. Answers cannot be changed after submission.</li>
                            <li>For anti-fraud checks, the server creates a one-way fingerprint from the IP address it observes for this attempt. Raw IP is not stored with quiz attempts; fingerprint matches are visible only to administrators.</li>
                        </ul>
                    </section>
                    <div class="education-quiz-ready">
                        <h2>Ready to start your exam?</h2>
                        <label>
                            <input id="education-quiz-ready-confirmation" type="checkbox">
                            I have reviewed the presentation and understand the exam rules.
                        </label>
                        <button id="education-quiz-start-button" class="btn-wallet" type="button" disabled>Yes, start the exam</button>
                    </div>
                </div>
            `;
            const confirmation = container.querySelector('#education-quiz-ready-confirmation');
            const startButton = container.querySelector('#education-quiz-start-button');
            confirmation?.addEventListener('change', () => {
                if (startButton) startButton.disabled = !confirmation.checked;
            });
            startButton?.addEventListener('click', startEducationQuiz);
        }

        function renderEducationQuizQuestion(attempt) {
            stopEducationQuizTimer();
            educationQuizSubmissionPending = false;
            const container = document.getElementById('education-quiz-content');
            if (!container) return;
            const localQuestionExpiresAt = Date.now() + Math.max(0, Number(attempt.question_remaining_ms) || 0);
            container.innerHTML = `
                <div class="education-quiz-question-heading">
                    <span>Question ${attempt.current_position} of ${attempt.total_questions}</span>
                    <span class="education-quiz-timer" id="education-quiz-timer" role="timer" aria-live="off"></span>
                </div>
                <h2 class="education-quiz-question">${escapeHTML(attempt.question.text)}</h2>
                <div class="education-quiz-options">
                    ${(attempt.question.options || []).map(option => `
                        <button class="education-quiz-option" type="button" onclick="submitEducationQuizAnswer('${escapeHTML(option)}', ${attempt.question_position}, '${escapeHTML(attempt.question.id)}', '${escapeHTML(attempt.id)}')">
                            ${option === 'TRUE' ? 'True' : 'False'}
                        </button>
                    `).join('')}
                </div>
                <p id="education-quiz-submit-feedback" class="support-feedback" role="status" aria-live="polite"></p>
            `;
            const updateTimer = () => {
                const remainingMs = Math.max(0, localQuestionExpiresAt - Date.now());
                const timer = document.getElementById('education-quiz-timer');
                if (timer) timer.textContent = `${Math.ceil(remainingMs / 1000)} seconds remaining`;
                if (remainingMs <= 0) {
                    submitEducationQuizAnswer(null, attempt.question_position, attempt.question.id, attempt.id);
                }
            };
            updateTimer();
            educationQuizTimer = setInterval(updateTimer, 250);
        }

        async function loadEducationQuiz() {
            stopEducationQuizTimer();
            educationQuizSubmissionPending = false;
            const container = document.getElementById('education-quiz-content');
            if (!container) return;
            container.innerHTML = '<p class="account-chart-empty">Checking quiz access…</p>';
            try {
                const statusResponse = await walletFetch('/api/education/quiz/status');
                const status = await readApiJson(statusResponse, '/api/education/quiz/status');
                if (!statusResponse.ok) throw new Error(status.error || 'Unable to check quiz access.');
                if (!status.enabled) {
                    container.innerHTML = '<h2>Quiz unavailable</h2><p>An administrator has disabled quiz access. Your saved progress remains in place.</p>';
                    return;
                }
                if (!status.has_in_progress && !status.has_completed) {
                    renderEducationQuizIntro();
                    return;
                }
                const currentResponse = await walletFetch('/api/education/quiz/current');
                const current = await readApiJson(currentResponse, '/api/education/quiz/current');
                if (!currentResponse.ok) throw new Error(current.error || 'Unable to load quiz progress.');
                if (!current.attempt) {
                    renderEducationQuizIntro();
                } else {
                    renderEducationQuizAttempt(current.attempt);
                }
            } catch (error) {
                console.error('Unable to load education quiz:', error);
                container.innerHTML = `<p class="support-feedback">${escapeHTML(error.message)}</p>`;
            }
        }

        async function startEducationQuiz() {
            if (educationQuizSubmissionPending) return;
            educationQuizSubmissionPending = true;
            const container = document.getElementById('education-quiz-content');
            if (container) container.innerHTML = '<p class="account-chart-empty">Starting quiz…</p>';
            try {
                const response = await walletFetch('/api/education/quiz/start', { method: 'POST' });
                const data = await readApiJson(response, '/api/education/quiz/start');
                if (!response.ok) throw new Error(data.error || 'Unable to start the quiz.');
                renderEducationQuizAttempt(data.attempt);
            } catch (error) {
                console.error('Unable to start education quiz:', error);
                if (container) container.innerHTML = `<p class="support-feedback">${escapeHTML(error.message)}</p>`;
                educationQuizSubmissionPending = false;
            }
        }

        async function submitEducationQuizAnswer(answer, questionPosition, questionId, attemptId) {
            if (educationQuizSubmissionPending) return;
            educationQuizSubmissionPending = true;
            stopEducationQuizTimer();
            const feedback = document.getElementById('education-quiz-submit-feedback');
            if (feedback) feedback.textContent = answer === null ? 'Time expired. Recording this question as unanswered…' : 'Saving answer…';
            document.querySelectorAll('#education-quiz-content .education-quiz-option').forEach(button => {
                button.disabled = true;
            });
            try {
                const response = await walletFetch('/api/education/quiz/answer', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        answer,
                        attempt_id: attemptId,
                        question_position: questionPosition,
                        question_id: questionId
                    })
                });
                const data = await readApiJson(response, '/api/education/quiz/answer');
                if (!response.ok) throw new Error(data.error || 'Unable to save this answer.');
                renderEducationQuizAttempt(data.attempt);
            } catch (error) {
                console.error('Unable to submit education quiz answer:', error);
                const container = document.getElementById('education-quiz-content');
                if (container) container.innerHTML = `<h2>Quiz paused</h2><p class="support-feedback">${escapeHTML(error.message)}</p><button class="btn-wallet" type="button" onclick="loadEducationQuiz()">Check quiz status</button>`;
                educationQuizSubmissionPending = false;
            }
        }

        async function continueEducationQuiz(attemptId, questionPosition) {
            if (educationQuizSubmissionPending) return;
            educationQuizSubmissionPending = true;
            const container = document.getElementById('education-quiz-content');
            if (container) container.innerHTML = '<p class="account-chart-empty">Saving your result and continuing…</p>';
            try {
                const response = await walletFetch('/api/education/quiz/continue', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        attempt_id: attemptId,
                        question_position: questionPosition
                    })
                });
                const data = await readApiJson(response, '/api/education/quiz/continue');
                if (!response.ok) throw new Error(data.error || 'Unable to continue the quiz.');
                renderEducationQuizAttempt(data.attempt);
            } catch (error) {
                console.error('Unable to continue education quiz:', error);
                if (container) {
                    container.innerHTML = `<h2>Quiz paused</h2><p class="support-feedback">${escapeHTML(error.message)}</p><button class="btn-wallet" type="button" onclick="loadEducationQuiz()">Reload saved progress</button>`;
                }
                educationQuizSubmissionPending = false;
            }
        }

        async function loadAdminEducationAttempts() {
            if (!currentWalletIsAdmin) return;
            const container = document.getElementById('admin-education-attempts');
            const feedback = document.getElementById('admin-education-feedback');
            if (!container) return;
            if (feedback) feedback.textContent = 'Loading attempts…';
            try {
                const response = await walletFetch('/api/admin/education/attempts');
                const data = await readApiJson(response, '/api/admin/education/attempts');
                if (!response.ok) throw new Error(data.error || 'Unable to load quiz attempts.');
                if (!data.attempts?.length) {
                    container.innerHTML = '<p class="account-chart-empty">No education quiz attempts yet.</p>';
                    if (feedback) feedback.textContent = '';
                    return;
                }
                container.innerHTML = data.attempts.map(attempt => {
                    const displayName = attempt.username ? `@${attempt.username}` : 'No username set';
                    const score = attempt.status === 'COMPLETED'
                        ? `${attempt.score} / ${attempt.total_questions}`
                        : `${attempt.answered_count} / ${attempt.total_questions} answered`;
                    const ipMatch = attempt.ip_match_wallet_count > 1
                        ? `Server-observed IP fingerprint matches ${attempt.ip_match_wallet_count} wallets.`
                        : 'No other wallet attempt shares this server-observed IP fingerprint.';
                    const answers = attempt.answers.map(answer => {
                        const response = answer.timed_out
                            ? 'Timed out — unanswered'
                            : answer.selected_answer === 'TRUE' ? 'True' : answer.selected_answer === 'FALSE' ? 'False' : 'Not yet answered';
                        const correctness = answer.timed_out || !answer.selected_answer
                            ? ''
                            : answer.is_correct ? ' · Correct' : ' · Incorrect';
                        return `
                            <article class="education-quiz-review-question">
                                <h4>${escapeHTML(answer.position)}. ${escapeHTML(answer.question)}</h4>
                                <p><strong>Answer:</strong> ${escapeHTML(response)}${escapeHTML(correctness)}</p>
                                ${answer.submitted_at ? `<p><strong>Explanation:</strong> ${escapeHTML(answer.explanation)}</p>` : ''}
                            </article>
                        `;
                    }).join('');
                    return `
                        <article class="education-quiz-admin-attempt">
                            <div class="education-quiz-admin-heading">
                                <div><h3>${escapeHTML(displayName)}</h3><code>${escapeHTML(attempt.wallet_address)}</code></div>
                                <strong>${attempt.status === 'COMPLETED' ? 'Completed' : 'In progress'}</strong>
                            </div>
                            <p><strong>Score / progress:</strong> ${escapeHTML(score)}</p>
                            <p><strong>Started:</strong> ${escapeHTML(new Date(attempt.started_at).toLocaleString())}${attempt.completed_at ? ` · <strong>Completed:</strong> ${escapeHTML(new Date(attempt.completed_at).toLocaleString())}` : ''}</p>
                            <p>${escapeHTML(ipMatch)}</p>
                            <details><summary>Review ${attempt.answers.length} recorded question${attempt.answers.length === 1 ? '' : 's'}</summary>${answers}</details>
                        </article>
                    `;
                }).join('');
                if (feedback) feedback.textContent = `${data.attempts.length} attempt${data.attempts.length === 1 ? '' : 's'} loaded.`;
            } catch (error) {
                console.error('Unable to load admin education quiz results:', error);
                if (feedback) feedback.textContent = error.message;
                container.innerHTML = '<p class="support-feedback">Quiz attempts could not be loaded.</p>';
            }
        }

        async function loadAdminMaintenanceSettings() {
            const container = document.getElementById('admin-maintenance-pages');
            const message = document.getElementById('admin-maintenance-message');
            const feedback = document.getElementById('admin-maintenance-feedback');
            const quizEnabled = document.getElementById('admin-education-quiz-enabled');
            const quizState = document.getElementById('admin-education-quiz-state');
            if (!container) return;
            if (feedback) feedback.textContent = 'Loading maintenance settings...';
            try {
                const authorization = await signedTradeAuthorization();
                const response = await fetch('/api/admin/maintenance/load', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(authorization)
                });
                const data = await readAdminApiResponse(response, '/api/admin/maintenance/load');
                if (!response.ok) throw new Error(data.error || 'Unable to load maintenance settings.');
                const settings = new Map((data.pages || []).map(page => [page.page_id, Number(page.is_offline) === 1]));
                container.querySelectorAll('input[type="checkbox"]').forEach(input => {
                    input.checked = Boolean(settings.get(input.value));
                });
                const marketTickerToggle = document.getElementById('admin-maintenance-market-ticker');
                if (marketTickerToggle) marketTickerToggle.checked = data.market_ticker_enabled !== false;
                if (message) message.value = data.outage_message || '';
                if (quizEnabled) quizEnabled.checked = data.education_quiz_enabled !== false;
                if (quizState) quizState.textContent = data.education_quiz_enabled === false
                    ? 'Education quiz is disabled. Learners cannot start or continue attempts.'
                    : 'Education quiz is enabled for wallet-authenticated learners.';
                if (feedback) feedback.textContent = '';
            } catch (error) {
                console.error(error);
                if (feedback) feedback.textContent = error.message;
            }
        }

        async function saveAdminMaintenanceSettings(button) {
            const container = document.getElementById('admin-maintenance-pages');
            const message = document.getElementById('admin-maintenance-message')?.value.trim() || '';
            const feedback = document.getElementById('admin-maintenance-feedback');
            const educationQuizEnabled = document.getElementById('admin-education-quiz-enabled')?.checked !== false;
            const quizState = document.getElementById('admin-education-quiz-state');
            const offlinePages = Array.from(container?.querySelectorAll('input[type="checkbox"]:checked') || [])
                .map(input => input.value);
            if (offlinePages.length && !message) {
                if (feedback) feedback.textContent = 'Add an outage message before taking pages offline.';
                return;
            }
            if (button) button.disabled = true;
            if (feedback) feedback.textContent = 'Saving maintenance settings...';
            try {
                const authorization = await signedTradeAuthorization();
                const response = await fetch('/api/admin/maintenance/save', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        ...authorization,
                        offline_pages: offlinePages,
                        outage_message: message,
                        market_ticker_enabled: document.getElementById('admin-maintenance-market-ticker')?.checked !== false,
                        education_quiz_enabled: educationQuizEnabled
                    })
                });
                const data = await readAdminApiResponse(response, '/api/admin/maintenance/save');
                if (!response.ok) throw new Error(data.error || 'Unable to save maintenance settings.');
                await loadMaintenanceStatus();
                if (quizState) quizState.textContent = educationQuizEnabled
                    ? 'Education quiz is enabled for wallet-authenticated learners.'
                    : 'Education quiz is disabled. Learners cannot start or continue attempts.';
                if (feedback) feedback.textContent = offlinePages.length
                    ? `Maintenance enabled for ${offlinePages.length} ${offlinePages.length === 1 ? 'page' : 'pages'}.`
                    : 'Maintenance settings saved. All selected services are online.';
            } catch (error) {
                console.error(error);
                if (feedback) feedback.textContent = error.message;
            } finally {
                if (button) button.disabled = false;
            }
        }

        async function reviewCreatorApplication(wallet, action, card, button) {
            const input = card?.querySelector('input[type="number"]');
            const referralPct = action === 'APPROVE' ? Number(input?.value) : undefined;
            if (action === 'APPROVE' && (!Number.isFinite(referralPct) || referralPct < 0 || referralPct > 100)) {
                alert('Enter a referral bonus from 0% to 100%.');
                return;
            }
            if (button) button.disabled = true;
            try {
                const authorization = await signedTradeAuthorization();
                const response = await fetch('/api/admin/creator-applications/action', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...authorization, user_wallet: wallet, action, referral_pct: referralPct })
                });
                const data = await readAdminApiResponse(response, '/api/admin/creator-applications/action');
                if (!response.ok) throw new Error(data.error || 'Unable to review creator application.');
                await loadAdminCreatorApplications();
                const search = document.getElementById('admin-creator-search')?.value.trim();
                if (search?.length >= 2) await loadAdminCreatorSearch(search);
            } catch (err) {
                console.error(err);
                alert(err.message);
                if (button) button.disabled = false;
            }
        }

        async function saveAdminReferralRate(wallet, referralPct, levelTwoPct, button) {
            if (button) button.disabled = true;
            try {
                const authorization = await signedTradeAuthorization();
                const response = await fetch('/api/admin/referrals/commission', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        ...authorization,
                        user_wallet: wallet,
                        referral_pct: Number(referralPct),
                        level_two_pct: Number(levelTwoPct)
                    })
                });
                const data = await readAdminApiResponse(response, '/api/admin/referrals/commission');
                if (!response.ok) throw new Error(data.error || 'Unable to update the commission rate.');
                await loadAdminCreatorSearch(document.getElementById('admin-creator-search')?.value.trim());
            } catch (err) {
                console.error(err);
                alert(err.message);
                if (button) button.disabled = false;
            }
        }

        async function loadAdminPromoManagement() {
            await Promise.all([loadAdminPromoPlans(), loadAdminPromoCodes(), loadAdminLevelTwoSettings()]);
        }

        async function sendAdminBusinessDevelopmentAction(url, body) {
            const authorization = await signedTradeAuthorization();
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...authorization, ...body })
            });
            const data = await readAdminApiResponse(response, url);
            if (!response.ok) throw new Error(data.error || 'Unable to complete administrator action.');
            return data;
        }

        async function loadAdminBusinessDevelopment() {
            await Promise.all([
                loadAdminBusinessDevelopmentStaff(),
                loadAdminBusinessDevelopmentCreators(),
                loadAdminStaffIpAlerts(),
                loadAdminBusinessDevelopmentPromoRequests(),
                loadAdminBusinessDevelopmentConversations()
            ]);
            renderAdminBusinessDevelopmentStaff();
            attachAdminBusinessDevelopmentHandlers();
        }

        async function loadAdminBusinessDevelopmentStaff() {
            const container = document.getElementById('admin-bd-staff-list');
            const select = document.getElementById('admin-bd-officer');
            if (!container) return;
            try {
                const response = await walletFetch('/api/admin/business-development/staff');
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to load Business Development staff.');
                const staff = data.staff || [];
                adminBusinessDevelopmentStaff = staff;
                if (select) select.innerHTML = staff.length
                    ? `<option value="">Select an officer</option>${staff.map(member => `<option value="${escapeHTML(member.wallet_address)}">${escapeHTML(member.wallet_address)}</option>`).join('')}`
                    : '<option value="">No active officers</option>';
                renderAdminBusinessDevelopmentStaff();
            } catch (error) {
                container.innerHTML = `<p class="support-feedback">${escapeHTML(error.message)}</p>`;
            }
        }

        function renderAdminBusinessDevelopmentStaff() {
            const container = document.getElementById('admin-bd-staff-list');
            if (!container) return;
            const staff = adminBusinessDevelopmentStaff;
            container.innerHTML = staff.length ? staff.map(member => {
                const shiftStatus = member.active_shift_status
                    ? `${member.active_shift_status === 'ON_BREAK' ? 'On break' : 'Working'} · started ${new Date(Number(member.active_shift_started_at)).toLocaleString()}`
                    : 'Off shift';
                const staffActivity = member.last_staff_activity
                    ? `${member.last_staff_action || 'Staff action'} · ${new Date(Number(member.last_staff_activity)).toLocaleString()}`
                    : 'No tracked shift activity';
                const portfolio = adminBusinessDevelopmentCreators.filter(creator =>
                    String(creator.officer_wallet || '').toLowerCase() === String(member.wallet_address).toLowerCase()
                );
                const totalSales = portfolio.reduce((sum, creator) => sum + (Number(creator.all_time_sales_usdt) || 0), 0);
                const totalSalesCount = portfolio.reduce((sum, creator) => sum + (Number(creator.all_time_sales_count) || 0), 0);
                const monthlySales = portfolio.reduce((sum, creator) => sum + (Number(creator.monthly_sales_usdt) || 0), 0);
                const monthlySalesCount = portfolio.reduce((sum, creator) => sum + (Number(creator.monthly_sales_count) || 0), 0);
                const assignedCount = Number(member.assigned_creators) || 0;
                const activeCreators = Number(member.crm_active_count) || 0;
                const openTasks = Number(member.open_followup_count) || 0;
                const overdueTasks = Number(member.overdue_followup_count) || 0;
                const target = Number(member.monthly_sales_target_usdt) || 0;
                const stageCounts = ['NEW', 'CONTACTED', 'QUALIFIED', 'ACTIVE', 'ON_HOLD', 'CLOSED'].map(stage => ({
                    stage,
                    count: Number(member[`crm_${stage.toLowerCase()}_count`]) || 0
                }));
                const prospectsCount = stageCounts
                    .filter(({ stage }) => ['NEW', 'CONTACTED', 'QUALIFIED'].includes(stage))
                    .reduce((sum, { count }) => sum + count, 0);
                const targetPercent = target > 0 ? Math.round(monthlySales / target * 100) : 0;
                const targetProgressPercent = Math.min(100, targetPercent);
                const pipelineRows = portfolio.length ? portfolio.map(creator => `
                    <tr>
                        <td><strong>${escapeHTML(creator.username || creator.wallet_address)}</strong><small>${escapeHTML(creator.company_name || creator.wallet_address)}</small></td>
                        <td>${escapeHTML(String(creator.crm_stage || 'NEW').replaceAll('_', ' '))}</td>
                        <td>${escapeHTML(creator.assigned_at ? new Date(creator.assigned_at).toLocaleDateString() : '—')}</td>
                        <td>${formatBusinessDevelopmentMoney(creator.all_time_sales_usdt)}<small>${Number(creator.all_time_sales_count) || 0} sales</small></td>
                        <td>${Number(creator.open_task_count) || 0}${Number(creator.overdue_task_count) ? ` · ${Number(creator.overdue_task_count)} overdue` : ''}</td>
                    </tr>`).join('') : '<tr><td colspan="5" class="account-chart-empty">No creator records were returned for this employee.</td></tr>';
                return `<article class="support-ticket-card admin-support-staff-card bd-admin-staff-member">
                    <div><strong>${escapeHTML(member.role_name || 'Business Development')}</strong><p class="support-ticket-meta"><code>${escapeHTML(member.wallet_address)}</code><br>
                    ${assignedCount} assigned creators · ${escapeHTML(shiftStatus)}<br>
                    ${formatStaffDuration(member.active_shift_active_seconds)} active · ${formatStaffDuration(member.active_shift_inactive_seconds)} inactive · Last tracked activity: ${escapeHTML(staffActivity)}<br>
                    Monthly sales target ${formatBusinessDevelopmentMoney(member.monthly_sales_target_usdt)} · expand the sales dashboard for attributed revenue and pipeline<br>
                    Last CRM activity ${escapeHTML(member.last_activity ? new Date(member.last_activity).toLocaleString() : 'none')}</p></div>
                    <form class="bd-admin-target-form" data-bd-target-form="${escapeHTML(member.wallet_address)}">
                        <label>Monthly sales target (USDT) <input type="number" min="0" max="1000000000" step="0.01" value="${Number(member.monthly_sales_target_usdt) || 0}" required></label>
                        <button class="btn-wallet" type="submit">Save monthly target</button>
                        <span class="support-feedback" role="status" aria-live="polite"></span>
                    </form>
                    <details class="bd-admin-staff-performance" data-bd-officer-performance="${escapeHTML(member.wallet_address)}" data-bd-officer-target="${target}">
                        <summary><span>Sales management dashboard</span><strong><span data-bd-summary-creator-count>${assignedCount}</span> creators · <span data-bd-summary-lifetime-sales>${formatBusinessDevelopmentMoney(totalSales)}</span> lifetime</strong></summary>
                        <div class="bd-admin-staff-performance-body">
                            <div class="bd-admin-staff-kpis">
                                <article><span>Creators / prospects</span><strong>${assignedCount}</strong><small>${prospectsCount} open prospects · ${activeCreators} active</small></article>
                                <article><span>Lifetime sales</span><strong data-bd-lifetime-sales>${formatBusinessDevelopmentMoney(totalSales)}</strong><small><span data-bd-lifetime-sales-count>${totalSalesCount}</span> attributed sale${totalSalesCount === 1 ? '' : 's'}</small></article>
                                <article><span>Sales this month</span><strong data-bd-monthly-sales>${formatBusinessDevelopmentMoney(monthlySales)}</strong><small><span data-bd-monthly-sales-count>${monthlySalesCount}</span> sale${monthlySalesCount === 1 ? '' : 's'} this month</small></article>
                                <article data-bd-target-card class="${target > 0 && monthlySales < target ? 'has-alert' : ''}"><span>Monthly target</span><strong>${formatBusinessDevelopmentMoney(target)}</strong><small data-bd-target-percent>${target > 0 ? `${targetPercent}% achieved` : 'No target set'}</small><div class="bd-admin-target-track"><span data-bd-target-progress style="width:${targetProgressPercent}%"></span></div></article>
                                <article class="${overdueTasks ? 'has-alert' : ''}"><span>Follow-ups</span><strong>${openTasks} open</strong><small>${overdueTasks} overdue</small></article>
                            </div>
                            <h4>Pipeline by stage</h4>
                            <div class="bd-admin-stage-strip">${stageCounts.map(({ stage, count }) => `<div><span>${escapeHTML(stage.replaceAll('_', ' '))}</span><strong>${count}</strong></div>`).join('')}</div>
                            <h4>Creator and prospect portfolio · ${portfolio.length} shown of ${assignedCount} assigned</h4>
                            <div class="table-responsive bd-admin-portfolio-table"><table><thead><tr><th>Creator / company</th><th>Stage</th><th>Added</th><th>Lifetime sales</th><th>Follow-ups</th></tr></thead><tbody>${pipelineRows}</tbody></table></div>
                            <div class="bd-admin-sales-heading"><div><h4>Attributed sales</h4><p class="support-note" data-bd-sales-status>Open the dashboard to load sales.</p></div><div><button class="btn-wallet" type="button" data-bd-sales-refresh>Refresh sales</button><button class="btn-wallet" type="button" data-bd-sales-more hidden>Load more</button></div></div>
                            <div class="table-responsive bd-admin-sales-table" data-bd-sales-list><p class="account-chart-empty">Sales appear here when this dashboard is expanded.</p></div>
                        </div>
                    </details>
                </article>`;
            }).join('') : '<p class="account-chart-empty">No active Business Development officers.</p>';
            container.querySelectorAll('[data-bd-officer-performance]').forEach(details => {
                details.addEventListener('toggle', () => {
                    if (details.open && details.dataset.salesLoaded !== 'true') {
                        loadAdminBusinessDevelopmentSales(details.dataset.bdOfficerPerformance, details);
                    }
                });
            });
        }

        async function loadAdminBusinessDevelopmentSales(officerWallet, details, append = false) {
            if (!officerWallet || !details || details.dataset.salesLoading === 'true') return;
            const list = details.querySelector('[data-bd-sales-list]');
            const status = details.querySelector('[data-bd-sales-status]');
            const moreButton = details.querySelector('[data-bd-sales-more]');
            const refreshButton = details.querySelector('[data-bd-sales-refresh]');
            if (!list) return;
            const offset = append ? Number(details.dataset.salesOffset) || 0 : 0;
            details.dataset.salesLoading = 'true';
            if (moreButton) moreButton.disabled = true;
            if (refreshButton) refreshButton.disabled = true;
            if (!append) {
                list.innerHTML = '<p class="account-chart-empty">Loading attributed sales…</p>';
                if (status) status.textContent = 'Loading sales history…';
            }
            try {
                const params = new URLSearchParams({
                    officer_wallet: officerWallet,
                    limit: '50',
                    offset: String(offset)
                });
                const response = await walletFetch(`/api/admin/business-development/sales?${params}`);
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to load attributed sales.');
                const sales = Array.isArray(data.sales) ? data.sales : [];
                const summary = data.summary || {};
                const allTimeValue = Number(summary.total_sales_usdt) || 0;
                const monthlyValue = Number(summary.monthly_sales_usdt) || 0;
                const allTimeCount = Number(summary.total_sales_count) || 0;
                const monthlyCount = Number(summary.monthly_sales_count) || 0;
                const rows = sales.length ? sales.map(sale => `
                    <tr>
                        <td>${escapeHTML(new Date(sale.created_at).toLocaleString())}</td>
                        <td>${escapeHTML(sale.creator_username || 'Creator')}</td>
                        <td>${escapeHTML(sale.buyer_username || sale.buyer_wallet)}<small><code>${escapeHTML(sale.buyer_wallet)}</code></small></td>
                        <td>${escapeHTML(sale.plan_name)}<small><code>${escapeHTML(sale.account_id)}</code></small></td>
                        <td>${formatBusinessDevelopmentMoney(sale.amount_usdt)} ${escapeHTML(sale.payment_asset || 'USDT')}<small>Chain ${Number(sale.chain_id)} · ${Number(sale.quantity) || 1} account${Number(sale.quantity) === 1 ? '' : 's'}</small></td>
                        <td><code title="${escapeHTML(sale.tx_hash)}">${escapeHTML(`${String(sale.tx_hash).slice(0, 10)}…${String(sale.tx_hash).slice(-8)}`)}</code></td>
                    </tr>`).join('') : '';
                const table = `<table><thead><tr><th>Date</th><th>Creator</th><th>Buyer</th><th>Plan / account</th><th>Recorded sale</th><th>Transaction</th></tr></thead><tbody>${rows || '<tr><td colspan="6" class="account-chart-empty">No attributed sales recorded.</td></tr>'}</tbody></table>`;
                if (append && sales.length) list.querySelector('tbody')?.insertAdjacentHTML('beforeend', rows);
                else list.innerHTML = table;
                details.dataset.salesLoaded = 'true';
                details.dataset.salesOffset = String(offset + sales.length);
                const total = allTimeCount;
                const target = Number(details.dataset.bdOfficerTarget) || 0;
                const targetPercent = target > 0 ? Math.round(monthlyValue / target * 100) : 0;
                const setDetailText = (selector, value) => {
                    const element = details.querySelector(selector);
                    if (element) element.textContent = value;
                };
                setDetailText('[data-bd-summary-lifetime-sales]', formatBusinessDevelopmentMoney(allTimeValue));
                setDetailText('[data-bd-lifetime-sales]', formatBusinessDevelopmentMoney(allTimeValue));
                setDetailText('[data-bd-lifetime-sales-count]', allTimeCount.toLocaleString());
                setDetailText('[data-bd-monthly-sales]', formatBusinessDevelopmentMoney(monthlyValue));
                setDetailText('[data-bd-monthly-sales-count]', monthlyCount.toLocaleString());
                setDetailText('[data-bd-target-percent]', target > 0 ? `${targetPercent}% achieved` : 'No target set');
                const targetProgress = details.querySelector('[data-bd-target-progress]');
                if (targetProgress) targetProgress.style.width = `${Math.min(100, targetPercent)}%`;
                details.querySelector('[data-bd-target-card]')?.classList.toggle('has-alert', target > 0 && monthlyValue < target);
                if (status) {
                    status.textContent = total
                        ? `Showing ${Math.min(offset + sales.length, total).toLocaleString()} of ${total.toLocaleString()} attributed sales · ${formatBusinessDevelopmentMoney(allTimeValue)} lifetime · ${formatBusinessDevelopmentMoney(monthlyValue)} this month.`
                        : 'No qualifying paid referral sales are recorded for this employee yet.';
                }
                if (moreButton) moreButton.hidden = offset + sales.length >= total;
            } catch (error) {
                console.error('Unable to load Business Development sales:', error);
                if (!append) list.innerHTML = `<p class="support-feedback">${escapeHTML(error.message)}</p>`;
                if (status) status.textContent = `Sales could not be loaded: ${error.message}`;
            } finally {
                details.dataset.salesLoading = 'false';
                if (moreButton) moreButton.disabled = false;
                if (refreshButton) refreshButton.disabled = false;
            }
        }

        async function loadAdminBusinessDevelopmentCreators() {
            const select = document.getElementById('admin-bd-creator');
            const container = document.getElementById('admin-bd-creators-list');
            if (!select || !container) return;
            try {
                const response = await walletFetch('/api/admin/business-development/creators');
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to load creator assignments.');
                const creators = data.creators || [];
                adminBusinessDevelopmentCreators = creators;
                renderAdminBusinessDevelopmentCrm();
                attachAdminBusinessDevelopmentCrmFilters();
                select.innerHTML = creators.length
                    ? `<option value="">Select a creator</option>${creators.map(creator => `<option value="${escapeHTML(creator.wallet_address)}">${escapeHTML(creator.username)}${creator.officer_wallet ? ` · assigned to ${escapeHTML(creator.officer_username || creator.officer_wallet)}` : ''}</option>`).join('')}`
                    : '<option value="">No creator profiles</option>';
                container.innerHTML = creators.length ? creators.map(creator => `
                    <article class="support-ticket-card">
                        <strong>${escapeHTML(creator.username)}</strong>
                        <p class="support-ticket-meta"><code>${escapeHTML(creator.wallet_address)}</code> · ${escapeHTML(creator.creator_status || 'Creator profile')} · ${Number(creator.referral_pct) || 0}% referral rate · ${creator.officer_wallet ? `Officer ${escapeHTML(creator.officer_username || creator.officer_wallet)}` : 'Unassigned'}</p>
                        ${creator.officer_wallet ? `<button class="btn-sell" type="button" data-bd-assignment-remove="${escapeHTML(creator.wallet_address)}">Unassign</button>` : ''}
                    </article>`).join('') : '<p class="account-chart-empty">No creator profiles are available to assign.</p>';
            } catch (error) {
                container.innerHTML = `<p class="support-feedback">${escapeHTML(error.message)}</p>`;
            }
        }

        function renderAdminBusinessDevelopmentCrm() {
            const summary = document.getElementById('admin-bd-crm-summary');
            const container = document.getElementById('admin-bd-crm-pipeline');
            if (!summary || !container) return;
            const creators = adminBusinessDevelopmentCreators;
            const assigned = creators.filter(creator => creator.officer_wallet);
            const openTasks = assigned.reduce((sum, creator) => sum + (Number(creator.open_task_count) || 0), 0);
            const overdueTasks = assigned.reduce((sum, creator) => sum + (Number(creator.overdue_task_count) || 0), 0);
            const totalSales = assigned.reduce((sum, creator) => sum + (Number(creator.all_time_sales_usdt) || 0), 0);
            const monthlySales = assigned.reduce((sum, creator) => sum + (Number(creator.monthly_sales_usdt) || 0), 0);
            summary.innerHTML = `
                <article><span>Assigned relationships</span><strong>${assigned.length}</strong></article>
                <article><span>Attributed sales · total</span><strong>${formatBusinessDevelopmentMoney(totalSales)}</strong></article>
                <article><span>Attributed sales · this month</span><strong>${formatBusinessDevelopmentMoney(monthlySales)}</strong></article>
                <article><span>Open follow-ups</span><strong>${openTasks}</strong></article>
                <article class="${overdueTasks ? 'has-alert' : ''}"><span>Overdue follow-ups</span><strong>${overdueTasks}</strong></article>
                <article><span>Qualified pipeline</span><strong>${assigned.filter(creator => creator.crm_stage === 'QUALIFIED').length}</strong></article>`;
            const employeeFilter = document.getElementById('admin-bd-crm-officer-filter');
            if (employeeFilter) {
                const selectedOfficer = employeeFilter.value;
                const employees = [...new Map(assigned.map(creator => [
                    creator.officer_wallet,
                    creator.officer_username || creator.officer_wallet
                ])).entries()].sort((a, b) => String(a[1]).localeCompare(String(b[1])));
                employeeFilter.innerHTML = `<option value="">All employees</option>${employees.map(([wallet, name]) => `<option value="${escapeHTML(wallet)}">${escapeHTML(name)}</option>`).join('')}`;
                if (employees.some(([wallet]) => wallet === selectedOfficer)) employeeFilter.value = selectedOfficer;
            }
            const query = document.getElementById('admin-bd-crm-search')?.value.trim().toLowerCase() || '';
            const stage = document.getElementById('admin-bd-crm-stage-filter')?.value || '';
            const officer = employeeFilter?.value.toLowerCase() || '';
            const filtered = creators.filter(creator => {
                const searchable = [
                    creator.username, creator.wallet_address, creator.company_name,
                    creator.contact_name, creator.contact_email, creator.contact_phone,
                    creator.officer_username, creator.officer_wallet
                ].join(' ').toLowerCase();
                return (!query || searchable.includes(query)) &&
                    (!stage || creator.crm_stage === stage) &&
                    (!officer || String(creator.officer_wallet || '').toLowerCase() === officer);
            });
            container.innerHTML = filtered.length ? filtered.map(creator => {
                const overdue = Number(creator.overdue_task_count) || 0;
                const open = Number(creator.open_task_count) || 0;
                return `<article class="bd-admin-crm-card${overdue ? ' has-overdue' : ''}">
                    <div class="bd-admin-crm-card-heading">
                        <div><strong>${escapeHTML(creator.username || creator.wallet_address)}</strong><p class="support-ticket-meta"><code>${escapeHTML(creator.wallet_address)}</code> · ${String(creator.creator_status || '').toUpperCase() === 'APPROVED' ? 'Account' : 'Lead'}</p></div>
                        <span class="bd-crm-stage-badge">${escapeHTML(String(creator.crm_stage || 'NEW').replaceAll('_', ' '))}</span>
                    </div>
                    <p class="bd-admin-crm-contact"><strong>${escapeHTML(creator.company_name || 'Company not set')}</strong>${creator.contact_name ? ` · ${escapeHTML(creator.contact_name)}` : ''}${creator.contact_email ? ` · ${escapeHTML(creator.contact_email)}` : ''}${creator.contact_phone ? ` · ${escapeHTML(creator.contact_phone)}` : ''}</p>
                    <div class="bd-admin-crm-card-footer"><span>Employee: ${escapeHTML(creator.officer_username || creator.officer_wallet || 'Unassigned')}</span><span>Sales: ${formatBusinessDevelopmentMoney(creator.all_time_sales_usdt)} total · ${formatBusinessDevelopmentMoney(creator.monthly_sales_usdt)} this month</span><span>${open} open follow-up${open === 1 ? '' : 's'}${overdue ? ` · ${overdue} overdue` : ''}</span><span>Next: ${escapeHTML(creator.next_follow_up_title || 'None')}${creator.next_follow_up ? ` · ${escapeHTML(creator.next_follow_up)}` : ''}</span></div>
                </article>`;
            }).join('') : '<p class="account-chart-empty">No CRM relationships match these filters.</p>';
        }

        function attachAdminBusinessDevelopmentCrmFilters() {
            for (const id of ['admin-bd-crm-search', 'admin-bd-crm-stage-filter', 'admin-bd-crm-officer-filter']) {
                const input = document.getElementById(id);
                if (!input || input.dataset.listenerAttached === 'true') continue;
                input.dataset.listenerAttached = 'true';
                input.addEventListener(id.endsWith('search') ? 'input' : 'change', renderAdminBusinessDevelopmentCrm);
            }
        }

        async function loadAdminStaffIpAlerts() {
            if (!currentWalletIsAdmin || adminStaffIpAlertsPollInFlight) return;
            adminStaffIpAlertsPollInFlight = true;
            try {
                const response = await walletFetch('/api/admin/staff-ip-alerts');
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to load shared-IP alerts.');
                if (!currentWalletIsAdmin || !dashboardAuthenticated) return;
                const enabledInput = document.getElementById('admin-staff-ip-security-enabled');
                if (enabledInput) enabledInput.disabled = false;
                if (enabledInput && !adminStaffIpSecuritySettingsDirty) {
                    enabledInput.checked = Boolean(data.enabled);
                }
                const status = document.getElementById('admin-staff-ip-security-feedback');
                if (status && !adminStaffIpSecuritySettingsDirty) {
                    status.textContent = data.enabled
                        ? 'Shared-IP monitoring is enabled. No automatic restrictions are applied.'
                        : 'Shared-IP monitoring is disabled. No new alerts will be generated.';
                }
                const alerts = Array.isArray(data.alerts) ? data.alerts : [];
                const container = document.getElementById('admin-staff-ip-alerts');
                if (container) {
                    container.innerHTML = alerts.length ? alerts.map(alert => `
                        <article class="support-ticket-card">
                            <strong>${escapeHTML(alert.message)}</strong>
                            <p class="support-ticket-meta">${escapeHTML(new Date(alert.created_at).toLocaleString())} · Informational only; no automatic action was taken.</p>
                        </article>`).join('') : '<p class="account-chart-empty">No shared staff/trader IP alerts recorded.</p>';
                }
                const storageKey = `blastrr-admin-seen-staff-ip-alerts:${getConnectedWalletOwnerKey() || ''}`;
                let seenIds = [];
                try {
                    seenIds = JSON.parse(localStorage.getItem(storageKey) || '[]');
                    if (!Array.isArray(seenIds)) seenIds = [];
                } catch {
                    seenIds = [];
                }
                const seen = new Set(seenIds);
                const operationStorageKey = `blastrr-admin-seen-operations:${getConnectedWalletOwnerKey() || ''}`;
                let operationSeenIds = [];
                try {
                    operationSeenIds = JSON.parse(localStorage.getItem(operationStorageKey) || '[]');
                    if (!Array.isArray(operationSeenIds)) operationSeenIds = [];
                } catch {
                    operationSeenIds = [];
                }
                const operationSeen = new Set(operationSeenIds);
                const initialLoad = !adminStaffIpAlertsLoaded;
                const cutoff = Date.now() - 60000;
                const newAlerts = alerts.filter(alert => {
                    const eventId = `admin-notification:${alert.event_key}`;
                    const createdAt = Date.parse(String(alert.created_at || '').replace(' ', 'T') + 'Z');
                    return Boolean(data.enabled) && !seen.has(eventId) &&
                        (!initialLoad || (Number.isFinite(createdAt) && createdAt >= cutoff));
                });
                alerts.forEach(alert => {
                    const eventId = `admin-notification:${alert.event_key}`;
                    seen.add(eventId);
                    operationSeen.add(eventId);
                });
                try {
                    localStorage.setItem(storageKey, JSON.stringify([...seen].slice(-100)));
                    localStorage.setItem(operationStorageKey, JSON.stringify([...operationSeen].slice(-100)));
                } catch (storageError) {
                    console.warn('Unable to persist shared-IP alert notifications:', storageError);
                }
                adminStaffIpAlertsLoaded = true;
                newAlerts.forEach(alert => showAdminOperationsNotice({
                    event_type: 'STAFF_TRADER_IP_OVERLAP',
                    message: alert.message,
                    occurred_at: alert.created_at
                }));
            } catch (error) {
                console.error('Unable to refresh shared staff/trader IP alerts:', error);
                const container = document.getElementById('admin-staff-ip-alerts');
                if (container && !container.querySelector('.support-ticket-card')) {
                    container.innerHTML = `<p class="support-feedback">${escapeHTML(error.message)}</p>`;
                }
            } finally {
                adminStaffIpAlertsPollInFlight = false;
            }
        }

        async function loadAdminBusinessDevelopmentPromoRequests() {
            const container = document.getElementById('admin-bd-promo-requests');
            if (!container) return;
            try {
                const response = await walletFetch('/api/admin/business-development/promo-requests');
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to load promo requests.');
                setAdminMenuBadge(
                    'admin-menu-badge-promo-requests',
                    (data.requests || []).filter(request => request.status === 'PENDING').length
                );
                container.innerHTML = data.requests?.length ? data.requests.map(request => {
                    let codes = [];
                    try { codes = JSON.parse(request.issued_codes_json || '[]'); } catch (error) { console.error(error); }
                    return `<article class="support-ticket-card"><strong>${escapeHTML(request.requester_role)} request · ${escapeHTML(request.plan_name)} × ${Number(request.quantity)}</strong><p class="support-ticket-meta">${escapeHTML(request.requester_username || request.requester_wallet)}${request.creator_username ? ` for @${escapeHTML(request.creator_username)}` : ''} · ${escapeHTML(request.status)} · ${escapeHTML(new Date(request.created_at).toLocaleString())}</p><p>${escapeHTML(request.reason)}</p>${codes.length ? `<p>Codes: ${codes.map(code => `<code>${escapeHTML(code)}</code>`).join(' ')}</p>` : request.status === 'PENDING' ? `<div class="support-ticket-buttons"><button class="btn-wallet" type="button" data-bd-promo-action="APPROVE" data-bd-promo-request="${Number(request.id)}">Approve and issue codes</button><button class="btn-sell" type="button" data-bd-promo-action="REJECT" data-bd-promo-request="${Number(request.id)}">Reject</button></div>` : ''}</article>`;
                }).join('') : '<p class="account-chart-empty">No promo account requests.</p>';
            } catch (error) {
                container.innerHTML = `<p class="support-feedback">${escapeHTML(error.message)}</p>`;
            }
        }

        async function loadAdminBusinessDevelopmentConversations() {
            const container = document.getElementById('admin-bd-conversation-list');
            if (!container) return;
            try {
                const response = await walletFetch('/api/admin/business-development/messages');
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to load private conversations.');
                container.innerHTML = data.conversations?.length ? data.conversations.map(conversation => `
                    <button class="bd-creator-card" type="button" data-admin-bd-conversation="${escapeHTML(conversation.id)}" aria-pressed="${String(conversation.id === adminBusinessDevelopmentConversationId)}">
                        <span><strong>${escapeHTML(conversation.creator_username || conversation.creator_wallet)}</strong><br><small>Officer ${escapeHTML(conversation.officer_wallet)}</small></span>
                        <small>${escapeHTML(conversation.last_message || 'No messages yet')}</small>
                    </button>`).join('') : '<p class="account-chart-empty">No Business Development conversations yet.</p>';
                container.onclick = async event => {
                    const button = event.target.closest('[data-admin-bd-conversation]');
                    if (!button) return;
                    adminBusinessDevelopmentConversationId = button.dataset.adminBdConversation;
                    container.querySelectorAll('[data-admin-bd-conversation]').forEach(item =>
                        item.setAttribute('aria-pressed', String(item.dataset.adminBdConversation === adminBusinessDevelopmentConversationId))
                    );
                    await loadAdminBusinessDevelopmentConversation();
                };
                if (adminBusinessDevelopmentConversationId) await loadAdminBusinessDevelopmentConversation();
            } catch (error) {
                container.innerHTML = `<p class="support-feedback">${escapeHTML(error.message)}</p>`;
            }
        }

        async function loadAdminBusinessDevelopmentConversation() {
            if (!adminBusinessDevelopmentConversationId) return;
            const response = await walletFetch(`/api/admin/business-development/messages?conversation_id=${encodeURIComponent(adminBusinessDevelopmentConversationId)}`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Unable to load private conversation.');
            adminBusinessDevelopmentCreatorWallet = data.conversation.creator_wallet;
            renderBusinessDevelopmentMessages(document.getElementById('admin-bd-messages-list'), data.messages);
            const notesResponse = await walletFetch(`/api/admin/business-development/notes?creator_wallet=${encodeURIComponent(adminBusinessDevelopmentCreatorWallet)}`);
            const notesData = await notesResponse.json();
            if (!notesResponse.ok) throw new Error(notesData.error || 'Unable to load private internal notes.');
            const notes = document.getElementById('admin-bd-notes-list');
            if (notes) {
                notes.innerHTML = notesData.notes?.length
                    ? notesData.notes.map(note => `<article class="support-ticket-card"><strong>${escapeHTML(note.author_role === 'ADMIN' ? 'Administrator' : 'BD officer')}</strong><p>${escapeHTML(note.body)}</p><p class="support-ticket-meta">${escapeHTML(new Date(note.created_at).toLocaleString())}</p></article>`).join('')
                    : '<p class="account-chart-empty">No private notes yet.</p>';
            }
        }

        function attachAdminBusinessDevelopmentHandlers() {
            const staffContainer = document.getElementById('admin-bd-staff-list');
            if (staffContainer && staffContainer.dataset.targetListenerAttached !== 'true') {
                staffContainer.dataset.targetListenerAttached = 'true';
                staffContainer.addEventListener('click', event => {
                    const refreshButton = event.target.closest('[data-bd-sales-refresh]');
                    const moreButton = event.target.closest('[data-bd-sales-more]');
                    const button = refreshButton || moreButton;
                    if (!button) return;
                    const details = button.closest('[data-bd-officer-performance]');
                    if (!details) return;
                    loadAdminBusinessDevelopmentSales(
                        details.dataset.bdOfficerPerformance,
                        details,
                        Boolean(moreButton)
                    );
                });
                staffContainer.addEventListener('submit', async event => {
                    const form = event.target.closest('[data-bd-target-form]');
                    if (!form) return;
                    event.preventDefault();
                    const button = form.querySelector('button[type="submit"]');
                    const feedback = form.querySelector('[role="status"]');
                    const input = form.querySelector('input[type="number"]');
                    if (button) button.disabled = true;
                    if (feedback) feedback.textContent = 'Saving monthly target…';
                    try {
                        const result = await sendAdminBusinessDevelopmentAction(
                            '/api/admin/business-development/sales-target',
                            {
                                officer_wallet: form.dataset.bdTargetForm,
                                target_usdt: Number(input?.value)
                            }
                        );
                        if (feedback) feedback.textContent = `Target saved for ${result.month}.`;
                        await loadAdminBusinessDevelopmentStaff();
                    } catch (error) {
                        if (feedback) feedback.textContent = error.message;
                    } finally {
                        if (button) button.disabled = false;
                    }
                });
            }
            const staffIpSecurityForm = document.getElementById('admin-staff-ip-security-form');
            const staffIpSecurityInput = document.getElementById('admin-staff-ip-security-enabled');
            const staffIpSecurityFeedback = document.getElementById('admin-staff-ip-security-feedback');
            if (staffIpSecurityInput && staffIpSecurityInput.dataset.listenerAttached !== 'true') {
                staffIpSecurityInput.dataset.listenerAttached = 'true';
                staffIpSecurityInput.addEventListener('change', () => {
                    adminStaffIpSecuritySettingsDirty = true;
                });
            }
            if (staffIpSecurityForm && staffIpSecurityForm.dataset.listenerAttached !== 'true') {
                staffIpSecurityForm.dataset.listenerAttached = 'true';
                staffIpSecurityForm.addEventListener('submit', async event => {
                    event.preventDefault();
                    const submitButton = staffIpSecurityForm.querySelector('button[type="submit"]');
                    if (submitButton) submitButton.disabled = true;
                    if (staffIpSecurityInput) staffIpSecurityInput.disabled = true;
                    if (staffIpSecurityFeedback) staffIpSecurityFeedback.textContent = 'Saving setting…';
                    try {
                        const response = await walletFetch('/api/admin/staff-ip-alerts/settings', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ enabled: Boolean(staffIpSecurityInput?.checked) })
                        });
                        const data = await response.json();
                        if (!response.ok) throw new Error(data.error || 'Unable to save staff IP security settings.');
                        adminStaffIpSecuritySettingsDirty = false;
                        if (staffIpSecurityFeedback) {
                            staffIpSecurityFeedback.textContent = data.enabled
                                ? 'Shared-IP monitoring is enabled. No automatic restrictions are applied.'
                                : 'Shared-IP monitoring is disabled. No new alerts will be generated.';
                        }
                        await loadAdminStaffIpAlerts();
                    } catch (error) {
                        if (staffIpSecurityFeedback) staffIpSecurityFeedback.textContent = error.message;
                    } finally {
                        if (submitButton) submitButton.disabled = false;
                        if (staffIpSecurityInput) staffIpSecurityInput.disabled = false;
                    }
                });
            }
            const assignmentForm = document.getElementById('admin-bd-assignment-form');
            if (assignmentForm && assignmentForm.dataset.listenerAttached !== 'true') {
                assignmentForm.dataset.listenerAttached = 'true';
                assignmentForm.addEventListener('submit', async event => {
                    event.preventDefault();
                    const feedback = document.getElementById('admin-bd-assignment-feedback');
                    try {
                        await sendAdminBusinessDevelopmentAction('/api/admin/business-development/assignments', {
                            creator_wallet: document.getElementById('admin-bd-creator')?.value,
                            officer_wallet: document.getElementById('admin-bd-officer')?.value,
                            action: 'ASSIGN'
                        });
                        if (feedback) feedback.textContent = 'Creator assigned.';
                        await loadAdminBusinessDevelopmentCreators();
                        await loadAdminBusinessDevelopmentStaff();
                    } catch (error) {
                        if (feedback) feedback.textContent = error.message;
                    }
                });
            }
            const promoContainer = document.getElementById('admin-bd-promo-requests');
            if (promoContainer && promoContainer.dataset.listenerAttached !== 'true') {
                promoContainer.dataset.listenerAttached = 'true';
                promoContainer.addEventListener('click', async event => {
                    const button = event.target.closest('[data-bd-promo-action]');
                    if (!button) return;
                    try {
                        const result = await sendAdminBusinessDevelopmentAction('/api/admin/business-development/promo-requests/action', {
                            request_id: Number(button.dataset.bdPromoRequest), action: button.dataset.bdPromoAction
                        });
                        if (result.codes?.length) alert(`Issued promo codes: ${result.codes.join(', ')}`);
                        await loadAdminBusinessDevelopmentPromoRequests();
                    } catch (error) {
                        alert(error.message);
                    }
                });
            }
            const creatorsContainer = document.getElementById('admin-bd-creators-list');
            if (creatorsContainer && creatorsContainer.dataset.listenerAttached !== 'true') {
                creatorsContainer.dataset.listenerAttached = 'true';
                creatorsContainer.addEventListener('click', async event => {
                    const button = event.target.closest('[data-bd-assignment-remove]');
                    if (!button) return;
                    try {
                        await sendAdminBusinessDevelopmentAction('/api/admin/business-development/assignments', {
                            creator_wallet: button.dataset.bdAssignmentRemove, action: 'REMOVE'
                        });
                        await loadAdminBusinessDevelopmentCreators();
                        await loadAdminBusinessDevelopmentStaff();
                    } catch (error) {
                        alert(error.message);
                    }
                });
            }
            const adminMessageForm = document.getElementById('admin-bd-message-form');
            if (adminMessageForm && adminMessageForm.dataset.listenerAttached !== 'true') {
                adminMessageForm.dataset.listenerAttached = 'true';
                adminMessageForm.addEventListener('submit', async event => {
                    event.preventDefault();
                    const feedback = document.getElementById('admin-bd-message-feedback');
                    if (!adminBusinessDevelopmentConversationId) {
                        if (feedback) feedback.textContent = 'Select a conversation first.';
                        return;
                    }
                    try {
                        const response = await walletFetch('/api/admin/business-development/messages', {
                            method: 'POST', headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                conversation_id: adminBusinessDevelopmentConversationId,
                                body: document.getElementById('admin-bd-message-body')?.value.trim()
                            })
                        });
                        const data = await response.json();
                        if (!response.ok) throw new Error(data.error || 'Unable to send administrator message.');
                        document.getElementById('admin-bd-message-body').value = '';
                        await loadAdminBusinessDevelopmentConversation();
                        await loadAdminBusinessDevelopmentConversations();
                    } catch (error) {
                        if (feedback) feedback.textContent = error.message;
                    }
                });
            }
            const adminNoteForm = document.getElementById('admin-bd-note-form');
            if (adminNoteForm && adminNoteForm.dataset.listenerAttached !== 'true') {
                adminNoteForm.dataset.listenerAttached = 'true';
                adminNoteForm.addEventListener('submit', async event => {
                    event.preventDefault();
                    const feedback = document.getElementById('admin-bd-message-feedback');
                    if (!adminBusinessDevelopmentCreatorWallet) {
                        if (feedback) feedback.textContent = 'Select a conversation first.';
                        return;
                    }
                    try {
                        const response = await walletFetch('/api/admin/business-development/notes', {
                            method: 'POST', headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                creator_wallet: adminBusinessDevelopmentCreatorWallet,
                                body: document.getElementById('admin-bd-note-body')?.value.trim()
                            })
                        });
                        const data = await response.json();
                        if (!response.ok) throw new Error(data.error || 'Unable to save private note.');
                        document.getElementById('admin-bd-note-body').value = '';
                        await loadAdminBusinessDevelopmentConversation();
                    } catch (error) {
                        if (feedback) feedback.textContent = error.message;
                    }
                });
            }
        }

        async function loadAdminPromoPlans() {
            const select = document.getElementById('admin-promo-plan');
            if (!select) return;
            try {
                const response = await fetch('/api/plans');
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to load account plans.');
                const plans = data.plans || [];
                select.innerHTML = plans.length
                    ? `<option value="">Select a plan</option>${plans.map(plan => `<option value="${Number(plan.id)}">${escapeHTML(plan.name)} · $${Number(plan.simulated_capital).toLocaleString()} capital</option>`).join('')}`
                    : '<option value="">No active plans available</option>';
            } catch (err) {
                console.error(err);
                select.innerHTML = '<option value="">Plans unavailable</option>';
                const feedback = document.getElementById('admin-promo-feedback');
                if (feedback) feedback.textContent = err.message;
            }
        }

        async function loadAdminPromoCodes() {
            const container = document.getElementById('admin-promo-code-list');
            if (!container) return;
            try {
                const authorization = await signedTradeAuthorization();
                const response = await fetch('/api/admin/promo-codes/list', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(authorization)
                });
                const data = await readAdminApiResponse(response, '/api/admin/promo-codes/list');
                if (!response.ok) throw new Error(data.error || 'Unable to load free account codes.');
                if (!data.codes?.length) {
                    container.innerHTML = '<p class="account-chart-empty">No free account codes generated.</p>';
                    return;
                }
                container.innerHTML = data.codes.map(code => `
                    <article class="promo-code-card">
                        <div class="promo-code-card-header">
                            <code>${escapeHTML(code.code)}</code>
                            <span class="promo-code-status ${code.claimed_at ? 'claimed' : ''}">${code.claimed_at ? 'Claimed' : 'Available'}</span>
                        </div>
                        <p class="support-review-meta">${escapeHTML(code.plan_name)} · Created ${escapeHTML(new Date(code.created_at).toLocaleString())}</p>
                        ${code.claimed_at ? `<p class="support-review-meta">Claimed by <code>${escapeHTML(code.claimed_by)}</code> · ${escapeHTML(new Date(code.claimed_at).toLocaleString())}</p>` : ''}
                    </article>
                `).join('');
            } catch (err) {
                console.error(err);
                container.innerHTML = `<p class="support-feedback">${escapeHTML(err.message)}</p>`;
            }
        }

        async function createAdminPromoCode(planId) {
            const feedback = document.getElementById('admin-promo-feedback');
            if (feedback) feedback.textContent = '';
            try {
                const authorization = await signedTradeAuthorization();
                const response = await fetch('/api/admin/promo-codes/create', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...authorization, plan_id: planId })
                });
                const data = await readAdminApiResponse(response, '/api/admin/promo-codes/create');
                if (!response.ok) throw new Error(data.error || 'Unable to generate a free account code.');
                if (feedback) feedback.textContent = `Generated ${data.code} for ${data.plan_name}. Share this code with its recipient.`;
                await loadAdminPromoCodes();
            } catch (err) {
                console.error(err);
                if (feedback) feedback.textContent = err.message;
            }
        }

        async function processAdminReview(accountId, action) {
            try {
                const authorization = await signedTradeAuthorization();
                const response = await fetch('/api/admin/reviews/action', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...authorization, review_account_id: accountId, action })
                });
                const data = await readAdminApiResponse(response, '/api/admin/reviews/action');
                if (!response.ok) throw new Error(data.error || 'Unable to update review publication.');
                await loadAdminReviews();
            } catch (err) {
                console.error(err);
                alert(err.message);
            }
        }

        async function adminAccountAction(accountId, action) {
            const reason = action === 'FREEZE' ? prompt('Why is this account being frozen?')?.trim() : '';
            if (action === 'FREEZE' && !reason) return;
            const promptText = action === 'FREEZE'
                ? `Freeze this account? New trades and withdrawals will be blocked.`
                : 'Remove the administrator freeze? Any DLL/MLL risk lock will remain.';
            if (!confirm(promptText)) return;
            try {
                const authorization = await signedTradeAuthorization();
                const response = await fetch('/api/admin/accounts/action', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...authorization, account_id: accountId, action, reason })
                });
                const data = await readAdminApiResponse(response, '/api/admin/accounts/action');
                if (!response.ok) throw new Error(data.error || 'Unable to update account freeze.');
                alert(data.message);
                if (adminUserSearchQuery) loadAdminUserSearch();
                loadAdminWithdrawals();
                loadAdminHedgingAlerts();
            } catch (err) {
                console.error(err);
                alert(err.message);
            }
        }

        async function adminUserAction(wallet, action) {
            const reason = action === 'SUSPEND'
                ? prompt('Why is this user being suspended?')?.trim()
                : action === 'CLEAR_IP_SOFT_LOCK'
                    ? (prompt('Optional note for clearing this IP security lock:') || '').trim()
                    : '';
            if (action === 'SUSPEND' && !reason) return;
            const promptText = action === 'SUSPEND'
                ? 'Suspend this user? They will retain sign-in and read access and may close existing trades, but purchases, new trades, and withdrawals will be blocked.'
                : action === 'CLEAR_IP_SOFT_LOCK'
                    ? 'Clear this wallet’s IP session-limit security lock?'
                    : 'Restore this user? Any per-account freezes and risk locks will remain.';
            if (!confirm(promptText)) return;
            try {
                const authorization = await signedTradeAuthorization();
                const response = await fetch('/api/admin/users/action', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...authorization, user_wallet: wallet, action, reason })
                });
                const data = await readAdminApiResponse(response, '/api/admin/users/action');
                if (!response.ok) throw new Error(data.error || 'Unable to update user suspension.');
                alert(data.message);
                if (adminUserSearchQuery) loadAdminUserSearch();
            } catch (err) {
                console.error(err);
                alert(err.message);
            }
        }

        async function processWithdrawal(withdrawalId, action, type) {
            const payoutTxHash = action === 'PAID'
                ? window.prompt('Enter the payout transaction ID (EVM transaction hash or Solana signature):')?.trim()
                : '';
            if (action === 'PAID' && !payoutTxHash) return;
            const confirmation = action === 'APPROVE'
                ? type === 'CASH_BALANCE'
                    ? 'Approve this cash-balance payout? The reserved gross amount will be paid as 90% to the user and 10% admin share. You can record the payout transaction later.'
                    : 'Approve this payout? The gross amount will be deducted from the account and trading will be unlocked. You can record the payout transaction later.'
                : action === 'PAID'
                    ? `Confirm this payout was sent with transaction ID ${payoutTxHash}?`
                    : type === 'ACCOUNT'
                        ? 'Reject this withdrawal? Any previously deducted account funds will be returned.'
                        : type === 'CASH_BALANCE'
                            ? 'Reject this cash-balance withdrawal? The full gross amount will be returned to the user balance.'
                            : 'Reject this referral payout request?';
            if (!confirm(confirmation)) return;
            try {
                const authorization = await signedTradeAuthorization();
                const res = await fetch('/api/admin/withdrawals/action', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...authorization, withdrawal_id: withdrawalId, action, type, payout_tx_hash: payoutTxHash })
                });
                const data = await readAdminApiResponse(res, '/api/admin/withdrawals/action');
                if (data.success) { alert(data.message); loadAdminWithdrawals(); if (adminUserSearchQuery) loadAdminUserSearch(); if (connectedWallet) loadUserAccounts(connectedWallet); }
                else alert("Error: " + data.error);
            } catch (err) { console.error(err); }
        }

        function switchActiveAccount(accId) {
            activeAccount = userAccounts.find(a => a.id === accId && isSelectableTradingAccount(a)) || null;
            selectedAccountId = activeAccount?.id || null;
            if (!activeAccount) {
                const selectElem = document.getElementById('active-account-select');
                if (selectElem) selectElem.value = '';
                calculateMetrics();
                return;
            }
            calculateMetrics();
            loadOpenTrades(selectedAccountId);
        }

        function selectAccountAndTrade(accId) {
            activeAccount = userAccounts.find(a => a.id === accId && isSelectableTradingAccount(a)) || null;
            if (!activeAccount) {
                setTradeFeedback('This account is locked or unavailable for trading.');
                return;
            }
            selectedAccountId = activeAccount.id;
            const selectElem = document.getElementById('active-account-select');
            if (selectElem) selectElem.value = accId;
            calculateMetrics();
            switchView('tradeView');
            loadOpenTrades(accId);
        }

        function updateAvailableBalanceLabel(estimatedMargin) {
            const balanceLabel = document.getElementById('available-bal-label');
            const balanceDetail = document.getElementById('available-bal-detail');
            const balanceValue = document.getElementById('selected-account-balance-value');
            const orderSize = parseFloat(document.getElementById('order-size-usd')?.value) || 0;
            const balance = activeAccount ? Math.max(0, Number(activeAccount.current_balance) || 0) : 0;
            const hasEstimate = Boolean(activeAccount && Number.isFinite(estimatedMargin) && estimatedMargin > 0);
            const remainingBalance = hasEstimate ? balance - estimatedMargin : balance;
            const formatMoney = amount => `$${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
            const selectedMarket = marketsData.find(market => market.symbol === document.getElementById('order-symbol')?.value);
            if (balanceLabel) balanceLabel.textContent = hasEstimate ? 'Available after estimated margin' : activeAccount ? 'Available account balance' : 'Selected account balance';
            if (balanceDetail) {
                balanceDetail.textContent = hasEstimate
                    ? `Account ${formatMoney(balance)} · Estimated margin ${formatMoney(estimatedMargin)}`
                    : !activeAccount
                        ? 'Select an active account to estimate available balance.'
                        : orderSize > 0 && selectedMarket?.asset_class === 'FOREX'
                            ? 'Waiting for a live price to estimate required margin.'
                            : 'Enter a position size to estimate margin used.';
            }
            if (balanceValue) {
                balanceValue.textContent = formatMoney(remainingBalance);
                balanceValue.classList.toggle('is-insufficient', hasEstimate && remainingBalance < 0);
            }
            document.querySelectorAll('.balance-shortcut').forEach(button => { button.disabled = !activeAccount || balance <= 0; });
        }

        function setOrderSizeFromBalance(percentage) {
            if (![25, 50, 100].includes(percentage)) return;
            setOrderSizeFromMarginPercent(percentage);
        }

        async function monitorClientStops() {
            if (!connectedWallet || !selectedAccountId) return;
            const accountId = selectedAccountId;
            const selectedSymbol = document.getElementById('order-symbol')?.value;
            try {
                const response = await walletFetch(`/api/trades/active?account_id=${encodeURIComponent(accountId)}&wallet=${encodeURIComponent(connectedWallet)}`);
                const data = await response.json();
                if (!response.ok) {
                    console.warn('Unable to check pending limit fills:', data?.error || `HTTP ${response.status}`);
                    return;
                }
                notifyCancelledLimitOrders(accountId, data?.cancelled_orders);
                const trades = Array.isArray(data?.trades) ? data.trades : [];
                const filledLimits = trades.filter(trade =>
                    trade.symbol === selectedSymbol && trade.status === 'OPEN' && trade.order_type === 'LIMIT' &&
                    displayedOpenTrades.some(previous => previous.id === trade.id && previous.status === 'PENDING')
                );
                if (filledLimits.length && selectedAccountId === accountId) {
                    await loadOpenTrades(accountId);
                    const fill = filledLimits[0];
                    const fillPrice = Number(fill.entry_price).toLocaleString(undefined, { maximumFractionDigits: 8 });
                    setTradeFeedback(`${fill.symbol} limit order filled at ${fillPrice}.`);
                }
            } catch (error) {
                console.warn('Unable to check pending limit fills:', error);
            }
        }

        async function signedTradeAuthorization() {
            if (!connectedWallet) throw new Error('Connect the wallet that owns this account first.');
            const challengeResponse = await fetch('/api/auth/trade-challenge', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ wallet_address: connectedWallet, wallet_type: connectedWalletType })
            });
            const challengeData = await readApiJson(challengeResponse, '/api/auth/trade-challenge');
            if (!challengeResponse.ok) throw new Error(challengeData.error || 'Unable to request wallet authorization.');

            let signature;
            if (connectedWalletType === 'SOLANA') {
                const provider = getSolanaWalletProvider(connectedSolanaProviderName);
                if (!provider?.signMessage) throw new Error('The active Solana wallet does not support message signing.');
                const result = await provider.signMessage(new TextEncoder().encode(challengeData.challenge), 'utf8');
                const signatureBytes = result?.signature || result;
                signature = btoa(String.fromCharCode(...signatureBytes));
            } else {
                const provider = getProvider();
                if (!provider) throw new Error('Connect the EVM wallet that owns this account first.');
                const encodedMessage = `0x${Array.from(new TextEncoder().encode(challengeData.challenge), byte => byte.toString(16).padStart(2, '0')).join('')}`;
                signature = await provider.request({
                    method: 'personal_sign',
                    params: [encodedMessage, connectedWallet]
                });
            }
            return {
                wallet_address: connectedWallet,
                wallet_type: connectedWalletType,
                challenge: challengeData.challenge,
                signature
            };
        }

        async function ensureWalletSession() {
            const owner = getConnectedWalletOwnerKey();
            if (!owner) throw new Error('Connect a wallet to view private account data.');
            if (walletSessionToken && walletSessionOwner === owner && walletSessionExpiresAt > Date.now()) {
                return walletSessionToken;
            }
            if (walletSessionPromise && walletSessionOwner === owner) return walletSessionPromise;

            const generation = walletSessionGeneration;
            const sessionPromise = (async () => {
                const authorization = await signedTradeAuthorization();
                if (generation !== walletSessionGeneration || owner !== getConnectedWalletOwnerKey()) {
                    throw new Error('Wallet changed before authorization completed.');
                }
                const response = await fetch('/api/auth/wallet-session', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(authorization)
                });
                const data = await readApiJson(response, '/api/auth/wallet-session');
                if (!response.ok) throw new Error(data.error || 'Unable to establish a wallet session.');
                walletSessionToken = data.token;
                walletSessionOwner = owner;
                walletSessionExpiresAt = data.expires_at;
                walletOnboardingRequired = data.onboarding_required === true;
                setWalletSoftLockState(data.wallet_soft_locked === true);
                return walletSessionToken;
            })();
            walletSessionOwner = owner;
            walletSessionPromise = sessionPromise;
            try {
                return await sessionPromise;
            } finally {
                if (walletSessionPromise === sessionPromise) walletSessionPromise = null;
            }
        }

        async function walletFetch(url, options = {}, authenticationRetry = true, reauthenticationRetry = true) {
            if (dashboardAuthenticated && (!walletSessionToken || walletSessionExpiresAt <= Date.now())) {
                lockDashboard('Your wallet session expired. Sign in again to continue.');
                throw new Error('Wallet session expired. Sign in again to continue.');
            }
            let token = await ensureWalletSession();
            const fetchWithToken = sessionToken => fetch(url, {
                ...options,
                headers: {
                    ...(options.headers || {}),
                    Authorization: `Bearer ${sessionToken}`
                }
            });
            let response = await fetchWithToken(token);
            if (response.status === 401 && authenticationRetry && connectedWallet) {
                walletSessionGeneration++;
                walletSessionToken = null;
                walletSessionExpiresAt = 0;
                walletSessionOwner = getConnectedWalletOwnerKey();
                walletSessionPromise = null;
                token = await ensureWalletSession();
                response = await fetchWithToken(token);
            }
            if (response.headers.get('X-Wallet-Reauthentication-Required') === 'true' && reauthenticationRetry) {
                await reauthorizeWalletSession();
                response = await fetchWithToken(walletSessionToken);
            }
            if (response.headers.get('X-Wallet-Soft-Locked') === 'true') setWalletSoftLockState(true);
            return response;
        }

        async function reauthorizeWalletSession() {
            const token = await ensureWalletSession();
            const authorization = await signedTradeAuthorization();
            const response = await fetch('/api/auth/wallet-session/reauthorize', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(authorization)
            });
            const data = await readApiJson(response, '/api/auth/wallet-session/reauthorize');
            if (!response.ok) throw new Error(data.error || 'Unable to reauthorize this wallet session.');
            setWalletSoftLockState(data.wallet_soft_locked === true);
            return data;
        }

        async function refreshWalletSecurityStatus() {
            const response = await walletFetch('/api/user/security-status');
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Unable to load wallet security status.');
            setWalletSoftLockState(data.wallet_soft_locked === true);
            if (data.wallet_soft_locked && data.reauthentication_required) {
                return reauthorizeWalletSession();
            }
            return data;
        }

        function startWalletSecurityStatusPolling() {
            if (walletSecurityPollTimer) clearInterval(walletSecurityPollTimer);
            walletSecurityPollTimer = setInterval(() => {
                if (!dashboardAuthenticated || document.visibilityState !== 'visible') return;
                refreshWalletSecurityStatus().catch(error => {
                    console.warn('Unable to refresh wallet security status:', error);
                });
            }, 60000);
        }

        async function loadOpenTrades(accountId) {
            if (!accountId) return;
            const selectedAccount = userAccounts.find(account => String(account.id) === String(accountId));
            if (selectedAccount && isPermanentlyLockedCopyAccount(selectedAccount)) {
                displayedOpenTrades = [];
                renderChartTradeOverlays([]);
                const tbody = document.getElementById('open-trades-list');
                if (tbody) tbody.innerHTML = '<tr><td colspan="9" style="text-align: center; color: #6b7280; padding: 24px;">No open positions for a failed or permanently locked account.</td></tr>';
                return;
            }
            let data;
            try {
                const res = await walletFetch(`/api/trades/active?account_id=${encodeURIComponent(accountId)}&wallet=${encodeURIComponent(connectedWallet)}`);
                data = await res.json();
                if (!res.ok) {
                    if (String(selectedAccountId) === String(accountId)) {
                        setTradeFeedback(data?.error || `Unable to load trades (HTTP ${res.status}).`);
                    }
                    return;
                }
                if (!Array.isArray(data?.trades)) {
                    if (String(selectedAccountId) === String(accountId)) {
                        setTradeFeedback('Unable to load trades: the server returned an invalid trades list.');
                    }
                    return;
                }
            } catch (error) {
                if (String(selectedAccountId) === String(accountId)) {
                    setTradeFeedback(error.message || 'Unable to load trades.');
                }
                return;
            }
            if (!tradeExecutionInProgress) notifyCancelledLimitOrders(accountId, data.cancelled_orders);
            if (!tradeExecutionInProgress) notifyCopyActionFailures(accountId, data.copy_actions);
            const tbody = document.getElementById('open-trades-list');
            if (!tbody) return;
            tbody.innerHTML = '';
            displayedOpenTrades = data.trades;
            const isLimitMode = document.getElementById('order-type')?.value === 'LIMIT';
            const visibleTrades = displayedOpenTrades.filter(trade =>
                trade.status === (isLimitMode ? 'PENDING' : 'OPEN')
            );
            renderChartTradeOverlays(displayedOpenTrades);

            if (visibleTrades.length === 0) {
                const emptyMessage = isLimitMode
                    ? 'No pending limit orders for this account.'
                    : 'No open positions for this account.';
                tbody.innerHTML = `<tr><td colspan="9" style="text-align: center; color: #6b7280; padding: 24px;">${emptyMessage}</td></tr>`;
                return;
            }

            const formatOpenTradeValue = value => Number(value).toLocaleString(undefined, { maximumFractionDigits: 0 });
            const formatProtectionValue = value => value == null
                ? 'None'
                : `$${formatOpenTradeValue(value)}`;
            visibleTrades.forEach(trd => {
                const currentPrice = trd.current_price || currentLivePrice || trd.entry_price;
                const units = Number(trd.remaining_units ?? trd.units);
                const margin = Number(trd.remaining_size_usd ?? trd.size_usd);
                const priceDiff = trd.side === 'BUY' ? (currentPrice - trd.entry_price) : (trd.entry_price - currentPrice);
                const tradeMarket = findConfiguredMarket(trd.symbol);
                const isForex = trd.market_type === 'FOREX';
                const quoteToUsdRate = isForex ? getClientForexQuoteToUsdRate(tradeMarket?.quote_currency) : 1;
                const pnl = trd.status === 'PENDING'
                    ? 0
                    : Number.isFinite(Number(trd.live_pnl))
                        ? Number(trd.live_pnl)
                        : priceDiff * units * quoteToUsdRate;
                const pnlColor = pnl >= 0 ? '#34d399' : '#ef4444';
                const leverageDisplay = isForex
                    ? `${Number(trd.lot_size).toFixed(2)} lots · ${trd.leverage || 1}x`
                    : trd.leverage && trd.leverage > 1 ? `${trd.leverage}x Perp` : '1x Spot';
                const notional = isForex
                    ? units * Number(trd.entry_price) * quoteToUsdRate
                    : units * Number(trd.entry_price);
                const stop = trd.sl_tp_mode === 'amount' ? trd.sl_amount : trd.sl;
                const target = trd.sl_tp_mode === 'amount' ? trd.tp_amount : trd.tp;
                const pricePrecision = isForex ? (tradeMarket?.quote_currency === 'JPY' ? 3 : 5) : 0;
                const isPending = trd.status === 'PENDING';
                const tradeStatusLabel = isPending
                    ? 'Pending limit order'
                    : trd.order_type === 'LIMIT' ? 'Filled limit order' : '';
                const tradeStatusMarkup = tradeStatusLabel ? `<br><small>${tradeStatusLabel}</small>` : '';
                const entryDisplay = Number(trd.entry_price).toLocaleString(undefined, {
                    minimumFractionDigits: pricePrecision,
                    maximumFractionDigits: pricePrecision
                });
                const stopDisplay = isForex && trd.sl_tp_mode === 'pips' && stop != null
                    ? `${(Math.abs(Number(trd.entry_price) - Number(stop)) / Number(tradeMarket?.pip_size)).toFixed(1)} pips`
                    : isForex && trd.sl_tp_mode === 'price' && stop != null
                        ? Number(stop).toLocaleString(undefined, { minimumFractionDigits: pricePrecision, maximumFractionDigits: pricePrecision })
                        : formatProtectionValue(stop);
                const targetDisplay = isForex && trd.sl_tp_mode === 'pips' && target != null
                    ? `${(Math.abs(Number(target) - Number(trd.entry_price)) / Number(tradeMarket?.pip_size)).toFixed(1)} pips`
                    : isForex && trd.sl_tp_mode === 'price' && target != null
                        ? Number(target).toLocaleString(undefined, { minimumFractionDigits: pricePrecision, maximumFractionDigits: pricePrecision })
                        : formatProtectionValue(target);

                tbody.innerHTML += `
                    <tr>
                        <td><code>${trd.id}</code></td>
                        <td>${trd.symbol}${tradeStatusMarkup}</td>
                        <td><span style="color: ${trd.side === 'BUY' ? '#34d399' : '#ef4444'}; font-weight: bold;">${trd.side}</span></td>
                        <td>${leverageDisplay}</td>
                        <td class="open-trade-value">${isForex ? entryDisplay : `$${formatOpenTradeValue(trd.entry_price)}`}</td>
                        <td class="open-trade-value">$${formatOpenTradeValue(margin)} / $${formatOpenTradeValue(notional)}</td>
                        <td class="open-trade-value">SL: ${stopDisplay} / TP: ${targetDisplay}</td>
                        <td class="open-trade-value"><span data-trade-pnl="${trd.id}" style="color: ${pnlColor}; font-weight: bold;">$${formatOpenTradeValue(pnl)}</span></td>
                        <td><button class="btn-sell" style="padding:5px 10px; font-size:11px;" onclick="closeTrade('${trd.id}', ${currentPrice})">${isPending ? 'Cancel Order' : 'Close Early'}</button></td>
                    </tr>
                `;
            });
        }

        function updateDisplayedOpenTradePnls(currentPrice) {
            if (!Number.isFinite(currentPrice) || currentPrice <= 0) return;
            const selectedSymbol = document.getElementById('order-symbol')?.value;
            const tbody = document.getElementById('open-trades-list');
            if (!selectedSymbol || !tbody) return;

            for (const trade of displayedOpenTrades) {
                if (trade.status !== 'OPEN' || trade.symbol !== selectedSymbol) continue;
                const priceDiff = trade.side === 'BUY'
                    ? currentPrice - Number(trade.entry_price)
                    : Number(trade.entry_price) - currentPrice;
                const tradeMarket = findConfiguredMarket(trade.symbol);
                const quoteToUsdRate = trade.market_type === 'FOREX'
                    ? getClientForexQuoteToUsdRate(tradeMarket?.quote_currency)
                    : 1;
                const pnl = Number(trade.pnl || 0)
                    + priceDiff * Number(trade.remaining_units ?? trade.units) * quoteToUsdRate;
                if (!Number.isFinite(pnl)) continue;
                const pnlCell = Array.from(tbody.querySelectorAll('[data-trade-pnl]'))
                    .find(cell => cell.dataset.tradePnl === trade.id);
                if (!pnlCell) continue;
                pnlCell.textContent = `$${pnl.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
                pnlCell.style.color = pnl >= 0 ? '#34d399' : '#ef4444';
            }
        }

        async function executeTrade(side) {
            const orderType = document.getElementById('order-type')?.value || 'MARKET';
            if (orderType === 'LIMIT' && pendingLimitDraftSide !== side) {
                selectLimitOrderSide(side);
                return;
            }
            if (tradeExecutionInProgress) return;
            if (walletSoftLocked) {
                setTradeFeedback('New trades are disabled for this wallet. Re-sign each active wallet session; closing existing positions remains available.');
                return;
            }
            if (!selectedAccountId || !activeAccount) { setTradeFeedback('Select or purchase an active trading account first.'); return; }
            const symbol = document.getElementById('order-symbol').value;
            const selectedMarket = marketsData.find(market => market.symbol === symbol);
            const isForex = selectedMarket?.asset_class === 'FOREX';
            const price = parseFloat(document.getElementById('order-price').value) || currentLivePrice;
            const enteredSize = parseFloat(document.getElementById('order-size-usd').value);
            const leverage = parseInt(document.getElementById('order-leverage').value) || 1;
            const amountMode = document.getElementById('order-sl-tp-amount-mode')?.checked === true;
            const slValue = document.getElementById('order-sl').value;
            const tpValue = document.getElementById('order-tp').value;
            const sl = slValue === '' ? null : Number(slValue);
            const tp = tpValue === '' ? null : Number(tpValue);
            const lotSize = isForex ? enteredSize * leverage : null;
            const quoteToUsdRate = isForex ? getClientForexQuoteToUsdRate(selectedMarket.quote_currency) : 1;
            const forexNotional = isForex
                ? lotSize * Number(selectedMarket.lot_units) * price * quoteToUsdRate
                : null;
            const marginUsed = isForex ? forexNotional / leverage : enteredSize;
            const sizeUsd = isForex ? marginUsed : enteredSize;

            if (orderType === 'LIMIT' && (!Number.isFinite(price) || price <= 0)) {
                setTradeFeedback('Enter a valid limit trigger price before submitting the order.');
                return;
            }
            if (isForex && (!Number.isFinite(quoteToUsdRate) || quoteToUsdRate <= 0)) {
                setTradeFeedback('Waiting for live currency-conversion prices. Please retry when the feed is live.');
                return;
            }
            if (!Number.isFinite(enteredSize) || enteredSize <= 0 ||
                (isForex && lotSize < 0.01) ||
                !Number.isFinite(sizeUsd) || sizeUsd <= 0 || sizeUsd > activeAccount.current_balance) {
                setTradeFeedback('Please check position size and available balance.');
                return;
            }
            if ([sl, tp].some(value => value !== null && (!Number.isFinite(value) || value <= 0))) {
                setTradeFeedback(amountMode
                    ? 'SL/TP dollar amounts must be positive numbers.'
                    : 'SL/TP trigger prices must be positive numbers.');
                return;
            }

            const totalNotional = isForex ? forexNotional : sizeUsd * leverage;
            const buyButton = document.querySelector('.btn-buy[onclick*="executeTrade"]');
            const sellButton = document.querySelector('.btn-sell[onclick*="executeTrade"]');
            setTradeFeedback('');
            tradeExecutionInProgress = true;
            if (buyButton) buyButton.disabled = true;
            if (sellButton) sellButton.disabled = true;

            try {
                const res = await walletFetch('/api/trades/execute', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ 
                        wallet_address: connectedWallet,
                        account_id: selectedAccountId, 
                        symbol, 
                        side, 
                        price, 
                        size_usd: totalNotional,
                        margin_used: marginUsed,
                        lot_size: lotSize,
                        leverage: leverage,
                        is_perp: leverage > 1,
                        order_type: orderType,
                        trigger_price: orderType === 'LIMIT' ? price : null,
                        sl: amountMode ? null : sl,
                        tp: amountMode ? null : tp,
                        sl_tp_mode: amountMode ? 'amount' : isForex && !draftUsesPriceStops ? 'pips' : 'price',
                        sl_amount: amountMode ? sl : null,
                        tp_amount: amountMode ? tp : null
                    })
                });
                const data = await res.json();
                if (data.success) {
                    if (orderType === 'LIMIT') {
                        syncLimitOrderControls();
                    }
                    const resultPrice = Number(data.execution_price ?? price).toLocaleString(undefined, { maximumFractionDigits: 8 });
                    const nettingSummary = data.netted_units
                        ? data.units > 0
                            ? ` Netted ${Number(data.netted_units).toPrecision(4)} opposing units; ${Number(data.units).toPrecision(4)} units remain.`
                            : ` Netted ${Number(data.netted_units).toPrecision(4)} opposing units; no position remains.`
                        : '';
                    if (data.status === 'PENDING' && !data.copy_results) {
                        const triggerText = Number(price).toLocaleString(undefined, { maximumFractionDigits: 8 });
                        setTradeFeedback(`Limit order queued at ${triggerText}; waiting for the market to reach the trigger.`);
                    } else if (orderType === 'LIMIT' && data.status === 'OPEN' && !data.copy_results) {
                        setTradeFeedback(`Limit order filled at ${resultPrice}.${nettingSummary}`);
                    } else if (orderType === 'MARKET' && !data.copy_results) {
                        setTradeFeedback(data.status === 'CLOSED'
                            ? `Market order fully netted at ${resultPrice}.${nettingSummary}`
                            : `Market order filled at ${resultPrice}.${nettingSummary}`);
                    }
                    if (data.copy_results) {
                        const succeeded = data.copy_results.filter(result => result.success).length;
                        const failed = data.copy_results.filter(result => !result.success);
                        const orderLabel = data.status === 'PENDING' ? 'Limit order queued' : 'Leader trade opened';
                        const copySummary = failed.length
                            ? ` ${orderLabel}; ${succeeded} follower(s) copied, ${failed.length} failed: ${failed.map(result => `${result.account_id}: ${result.error}`).join(' ')}`
                            : ` ${data.status === 'PENDING' ? 'Limit order copied' : 'Order copied'} to all ${succeeded} follower account(s).`;
                        const message = data.copy_error
                            ? `${data.copy_error}${copySummary}${nettingSummary}`
                            : `${copySummary.trim()}${nettingSummary}`;
                        failed.forEach(result => {
                            if (result.action_id) notifiedCopyActionFailures.add(`${result.account_id}:${result.action_id}`);
                        });
                        setCopyActionFeedback(message, failed);
                    } else if (data.copy_error) {
                        setTradeFeedback(data.copy_error);
                    }
                    await loadUserAccounts(connectedWallet);
                    await loadOpenTrades(selectedAccountId);
                } else setTradeFeedback(data.error || 'Unable to execute trade.');
            } catch (err) {
                console.error('Unable to execute trade:', err);
                setTradeFeedback(err.message || 'Unable to execute trade.');
            } finally {
                tradeExecutionInProgress = false;
                if (buyButton) buyButton.disabled = false;
                if (sellButton) sellButton.disabled = false;
            }
        }

        async function closeTrade(tradeId, currentPrice, automatic = false) {
            const closingTradeId = String(tradeId);
            if (closingTradeIds.has(closingTradeId)) return;
            closingTradeIds.add(closingTradeId);
            const closingAccountId = selectedAccountId;
            try {
                const res = await walletFetch('/api/trades/close', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ wallet_address: connectedWallet, trade_id: tradeId, current_market_price: currentPrice })
                });
                const data = await res.json();
                if (data.success) {
                    try {
                        await loadOpenTrades(closingAccountId);
                    } catch (refreshError) {
                        console.warn('Trade closed but the open-trades list could not be refreshed:', refreshError);
                    }
                    if (data.lock) {
                        const limitName = data.lock.reason === 'MLL' ? 'MLL' : 'DLL';
                        setTradeFeedback(data.risk_breach_settled
                            ? `${limitName} risk limit reached; remaining open and pending orders were closed.`
                            : `Trade closed. The account remains locked due to ${limitName}.`);
                    } else if (Array.isArray(data.copy_close_results)) {
                        const failedCopies = data.copy_close_results.filter(result => !result.success);
                        const message = failedCopies.length
                            ? `Leader position closed; ${failedCopies.length} copied follower position(s) could not be closed.`
                            : `Leader position closed with ${data.copy_close_results.length} copied follower position(s).`;
                        failedCopies.forEach(result => {
                            if (result.action_id) notifiedCopyActionFailures.add(`${result.account_id}:${result.action_id}`);
                        });
                        setCopyActionFeedback(message, failedCopies);
                    } else if (data.copy_close_error) {
                        setTradeFeedback(data.copy_close_error);
                    }
                    loadUserAccounts(connectedWallet);
                    loadLeaderboard(currentLeaderboardMode);
                } else if (!automatic) setTradeFeedback(data.error || 'Unable to close position.');
            } catch (err) {
                console.error('Unable to close trade:', err);
                if (!automatic) setTradeFeedback(err.message || 'Unable to close trade.');
            } finally {
                closingTradeIds.delete(closingTradeId);
            }
        }

        async function loadPlans() {
            try {
                const res = await fetch('/api/plans');
                const data = await res.json();
                plansData = data.plans || [];
                standardDiscountPct = Number(data.standard_discount_pct ?? 90);
                if (plansData.length === 0 && planLoadAttempts < 5) {
                    planLoadAttempts++;
                    setTimeout(loadPlans, 400);
                    return;
                }
                planLoadAttempts = 0;
                renderPlans();
            } catch(e) { console.error("Plans load error:", e); }
        }

        function renderPlans() {
            const container = document.getElementById('plans-container');
            if (!container) return;
            container.innerHTML = '';

            plansData.forEach(plan => {
                const basePrice = Number(plan.base_price_usdt);
                const isCertificate = activePromoDetails?.type === 'PACK_DISCOUNT';
                const planEligible = !isCertificate || activePromoDetails.eligible_plan_id == null ||
                    Number(activePromoDetails.eligible_plan_id) === Number(plan.id);
                const discountPct = activePromoDetails && planEligible ? Number(activePromoDetails.discount_pct) : 0;
                const displayPrice = Math.round(basePrice * (100 - discountPct)) / 100;
                const capital = Number(plan.simulated_capital);
                const price = `$${displayPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT`;
                const oldPrice = `$${basePrice.toLocaleString()} USDT`;
                const profitTarget = `$${Number(plan.profit_target).toLocaleString()}`;
                const dailyLossLimit = `$${(capital * Number(plan.daily_loss_pct) / 100).toLocaleString()}`;
                const maxDrawdown = `$${(capital * Number(plan.max_drawdown_pct) / 100).toLocaleString()}`;
                const isFeatured = plan.name.replace(/\s+\$[\d,]+.*$/, '') === 'Pro';
                const initialTotal = `$${displayPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT`;

                container.innerHTML += `
                    <article class="card dashboard-tile purchase-plan-card${isFeatured ? ' is-featured' : ''}">
                        <div class="purchase-plan-header">
                            <div>
                                <h3 class="purchase-plan-name">${escapeHTML(plan.name)}</h3>
                                <div class="purchase-plan-capital">$${capital.toLocaleString()}</div>
                                <div class="purchase-plan-caption">SIMULATED CAPITAL</div>
                            </div>
                            ${isFeatured ? '<span class="battlepass-period-tag">POPULAR</span>' : ''}
                        </div>
                        <span class="purchase-plan-status" title="Straight-to-funded plan model. Account capital is simulated; eligibility and current terms apply."><span class="purchase-plan-status-icon" aria-hidden="true">↗</span>STRAIGHT TO FUNDED</span>
                        <div class="purchase-plan-market-hours"><span aria-hidden="true"></span>Crypto markets · 24/7/365</div>
                        <section class="purchase-plan-reward" aria-label="Account price">
                            <span class="purchase-plan-reward-label">${discountPct ? 'Code discount applied' : 'Account price'}</span>
                            <div class="purchase-plan-price">${price}<small>${discountPct ? `${discountPct}% off · <span class="purchase-plan-old-price">${oldPrice}</span>` : 'Full price · apply an eligible code to receive a discount'}</small></div>
                        </section>
                        <div class="purchase-plan-rules" aria-label="${escapeHTML(plan.name)} account rules">
                            <div class="purchase-plan-rule"><span>Profit target</span><strong>${profitTarget}</strong></div>
                            <div class="purchase-plan-rule"><span>Daily loss limit (${Number(plan.daily_loss_pct)}%)</span><strong>${dailyLossLimit}</strong></div>
                            <div class="purchase-plan-rule"><span>Max drawdown (${Number(plan.max_drawdown_pct)}%)</span><strong>${maxDrawdown}</strong></div>
                            <div class="purchase-plan-rule"><span>Profit consistency</span><strong>${Number(plan.max_single_day_profit_pct)}% max single-day profit</strong></div>
                            <div class="purchase-plan-rule"><span>Trading availability</span><strong>24/7/365</strong></div>
                        </div>
                        <div class="purchase-plan-quantity">
                            <label for="plan-quantity-${Number(plan.id)}">Quantity</label>
                            <input id="plan-quantity-${Number(plan.id)}" type="number" min="1" max="${isCertificate ? 1 : 10}" step="1" value="1" inputmode="numeric" ${planEligible ? '' : 'disabled'} oninput="updatePlanPurchaseTotal(${Number(plan.id)}, ${displayPrice})">
                            <span>${isCertificate ? 'Discount certificates apply to one account only' : 'Up to 10 accounts per checkout'}</span>
                        </div>
                        <p class="purchase-plan-total">Checkout total <strong id="plan-total-${Number(plan.id)}">${initialTotal}</strong></p>
                        <button id="plan-buy-${Number(plan.id)}" class="btn-wallet purchase-plan-buy" ${planEligible ? '' : 'disabled'} onclick="buyPlan(${Number(plan.id)}, ${displayPrice})">${planEligible ? `Buy 1 account · ${initialTotal}` : 'Certificate is for another account type'}</button>
                        <button class="battlepass-secondary-button purchase-plan-buy" ${planEligible ? '' : 'disabled'} onclick="buyPlanWithCashBalance(${Number(plan.id)}, ${displayPrice})">Buy with cash balance</button>
                    </article>
                `;
            });
        }

        function updatePlanPurchaseTotal(planId, unitPrice) {
            const input = document.getElementById(`plan-quantity-${planId}`);
            const total = document.getElementById(`plan-total-${planId}`);
            const button = document.getElementById(`plan-buy-${planId}`);
            if (!input || !total || !button) return;
            const quantity = Number(input.value);
            const quantityLimit = activePromoDetails?.type === 'PACK_DISCOUNT' ? 1 : 10;
            if (!Number.isInteger(quantity) || quantity < 1 || quantity > quantityLimit) {
                total.textContent = `Enter a quantity from 1 to ${quantityLimit}`;
                button.disabled = true;
                return;
            }
            const amount = Math.round(Number(unitPrice) * quantity * 100) / 100;
            const formattedAmount = `$${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT`;
            total.textContent = formattedAmount;
            button.textContent = `Buy ${quantity} account${quantity === 1 ? '' : 's'} · ${formattedAmount}`;
            button.disabled = false;
        }

        async function applyPromo() {
            const code = document.getElementById('applied-promo')?.value.trim();
            const feedback = document.getElementById('promo-feedback');
            if (!code) {
                activePromoCode = null;
                battlePassDiscountBonusPct = 0;
                activePromoDetails = null;
                if (feedback) feedback.textContent = '';
                renderPlans();
                return;
            }

            const res = await walletFetch('/api/promo/validate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code })
            });
            const data = await res.json();

            if (res.ok && data.valid) {
                activePromoCode = code.toUpperCase();
                battlePassDiscountBonusPct = data.type === 'BATTLEPASS' ? Number(data.bonus_discount_pct || 0) : 0;
                activePromoDetails = {
                    type: data.type,
                    discount_pct: Number(data.discount_pct || 0),
                    eligible_plan_id: data.eligible_plan_id == null ? null : Number(data.eligible_plan_id),
                    eligible_plan_name: data.eligible_plan_name || null
                };
                const eligibleCopy = activePromoDetails.eligible_plan_name ? ` for ${activePromoDetails.eligible_plan_name}` : '';
                const oneAccountCopy = data.type === 'PACK_DISCOUNT' ? ' · one account only · replaces other discount codes' : '';
                if (feedback) feedback.innerText = `✓ Code '${activePromoCode}' applied! ${activePromoDetails.discount_pct}% off${eligibleCopy}${oneAccountCopy}.`;
                renderPlans();
            } else {
                activePromoCode = null;
                battlePassDiscountBonusPct = 0;
                activePromoDetails = null;
                if (feedback) feedback.innerText = `✕ ${data.error || 'Invalid promo code.'}`;
                renderPlans();
            }
        }

        async function loadUserProfile(wallet) {
            try {
                const res = await walletFetch(`/api/user/profile?wallet=${encodeURIComponent(wallet)}`);
                const data = await res.json();
                if (!res.ok) throw new Error(data.error || 'Unable to load your profile.');
                
                const setupBox = document.getElementById('profile-setup-box');
                const dispBox = document.getElementById('profile-display-box');
                const editBtn = document.getElementById('btn-toggle-edit');

                if (data.user) {
                    currentUserProfile = data.user;
                    const leaderboardPreference = document.getElementById('leaderboard-exclude-self');
                    if (leaderboardPreference) {
                        leaderboardPreference.checked = Number(data.user.leaderboard_hidden) === 1;
                        leaderboardPreference.disabled = false;
                    }
                    const hasProfile = Boolean(data.user.username && data.user.discount_code);
                    if (setupBox) setupBox.style.display = hasProfile ? 'none' : 'block';
                    if (dispBox) dispBox.style.display = hasProfile ? 'block' : 'none';
                    if (editBtn) editBtn.style.display = hasProfile ? 'inline-block' : 'none';

                    if (hasProfile) {
                        const dUser = document.getElementById('disp-username');
                        const dXHandle = document.getElementById('disp-x-handle');
                        const dCode = document.getElementById('disp-code');
                        const dLink = document.getElementById('disp-link');
                        const dReferralPct = document.getElementById('disp-referral-pct');
                        if (dUser) dUser.innerText = data.user.username;
                        if (dXHandle) dXHandle.innerText = data.user.x_handle ? `@${data.user.x_handle}` : 'Not set';
                        if (dCode) dCode.innerText = data.user.discount_code;
                        if (dLink) dLink.value = `https://blastrr.com/?ref=${data.user.discount_code}`;
                        if (dReferralPct) dReferralPct.innerText = `${Number(data.user.effective_referral_pct ?? data.user.referral_pct ?? 2)}%`;
                        const dLevelTwoPct = document.getElementById('disp-level-two-pct');
                        if (dLevelTwoPct) dLevelTwoPct.innerText = `${Number(data.user.effective_level_two_pct ?? 2)}%`;
                    }

                    const pUser = document.getElementById('prof-username');
                    const pCode = document.getElementById('prof-code');
                    const pXHandle = document.getElementById('prof-x-handle');
                    if (pUser) pUser.value = data.user.username || '';
                    if (pCode) pCode.value = data.user.discount_code || '';
                    if (pXHandle) pXHandle.value = data.user.x_handle ? `@${data.user.x_handle}` : '';

                    const refCount = document.getElementById('stat-ref-count');
                    const refEarn = document.getElementById('stat-ref-earnings');
                    if (refCount) refCount.innerText = data.stats.total_referrals || 0;
                    availableCommissionBalance = data.stats.available_commission || 0;
                    if (refEarn) refEarn.innerText = `$${availableCommissionBalance.toFixed(2)} USDT`;

                    loadReferralTransactions(wallet);
                } else {
                    currentUserProfile = null;
                    const leaderboardPreference = document.getElementById('leaderboard-exclude-self');
                    if (leaderboardPreference) {
                        leaderboardPreference.checked = false;
                        leaderboardPreference.disabled = true;
                    }
                    if (setupBox) setupBox.style.display = 'block';
                    if (dispBox) dispBox.style.display = 'none';
                    if (editBtn) editBtn.style.display = 'none';
                }
                renderCreatorApplication(data.application);

                const reviewUsername = document.getElementById('review-username');
                if (reviewUsername) reviewUsername.value = currentUserProfile?.username || '';
                await loadUserReview(wallet);
                loadLeaderboard(currentLeaderboardMode);
                return data;
            } catch (err) {
                console.error(err);
                return null;
            }
        }

        function renderCreatorApplication(application) {
            const form = document.getElementById('creator-application-form');
            const status = document.getElementById('creator-application-status');
            const startButton = document.getElementById('creator-application-start');
            if (!form || !status || !startButton) return;

            const fields = {
                'creator-x-url': application?.x_url,
                'creator-youtube-url': application?.youtube_url,
                'creator-tiktok-url': application?.tiktok_url,
                'creator-instagram-url': application?.instagram_url,
                'creator-twitch-url': application?.twitch_url,
                'creator-discord-url': application?.discord_url,
                'creator-website-url': application?.website_url,
                'creator-community-size': application?.community_size,
                'creator-community-description': application?.community_description,
                'creator-motivation': application?.creator_motivation
            };
            Object.entries(fields).forEach(([id, value]) => {
                const field = document.getElementById(id);
                if (field) field.value = value || '';
            });

            const intro = document.getElementById('creator-application-intro');
            startButton.hidden = false;
            if (application) {
                const statusText = {
                    PENDING: 'Under review',
                    APPROVED: 'Approved',
                    REJECTED: 'Not approved'
                }[application.status] || 'Under review';
                status.textContent = statusText;
                status.hidden = false;
                intro?.classList.add('creator-application-existing');
                startButton.textContent = 'Edit application';
            } else {
                status.hidden = true;
                intro?.classList.remove('creator-application-existing');
                startButton.textContent = 'Apply to become a creator';
            }
            form.hidden = true;
            const feedback = document.getElementById('creator-application-feedback');
            if (feedback) feedback.textContent = '';
            if (getCreatorOnboardingInviteCode()) openCreatorOnboardingFromInvite();
        }

        async function submitCreatorApplication(event) {
            event.preventDefault();
            const form = event.currentTarget;
            const feedback = document.getElementById('creator-application-feedback');
            const button = form.querySelector('button[type="submit"]');
            const linkIds = [
                'creator-x-url', 'creator-youtube-url', 'creator-tiktok-url',
                'creator-instagram-url', 'creator-twitch-url', 'creator-discord-url',
                'creator-website-url'
            ];
            if (!linkIds.some(id => document.getElementById(id)?.value.trim())) {
                if (feedback) feedback.textContent = 'Add at least one social profile link.';
                return;
            }
            if (!connectedWallet) {
                if (feedback) feedback.textContent = 'Connect your wallet before applying.';
                return;
            }

            if (button) button.disabled = true;
            if (feedback) feedback.textContent = 'Submitting your application...';
            try {
                const authorization = await signedTradeAuthorization();
                const response = await fetch('/api/user/creator-application', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        ...authorization,
                        bd_invite_code: getCreatorOnboardingInviteCode(),
                        x_url: document.getElementById('creator-x-url').value.trim(),
                        youtube_url: document.getElementById('creator-youtube-url').value.trim(),
                        tiktok_url: document.getElementById('creator-tiktok-url').value.trim(),
                        instagram_url: document.getElementById('creator-instagram-url').value.trim(),
                        twitch_url: document.getElementById('creator-twitch-url').value.trim(),
                        discord_url: document.getElementById('creator-discord-url').value.trim(),
                        website_url: document.getElementById('creator-website-url').value.trim(),
                        community_size: document.getElementById('creator-community-size').value,
                        community_description: document.getElementById('creator-community-description').value.trim(),
                        creator_motivation: document.getElementById('creator-motivation').value.trim()
                    })
                });
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to submit creator application.');
                if (feedback) feedback.textContent = 'Application submitted. You can edit it while it is under review.';
                form.hidden = true;
                await loadUserProfile(connectedWallet);
            } catch (err) {
                console.error(err);
                if (feedback) feedback.textContent = err.message;
            } finally {
                if (button) button.disabled = false;
            }
        }

        async function claimFreeAccountCode() {
            const input = document.getElementById('free-account-code');
            const feedback = document.getElementById('free-account-feedback');
            const button = document.getElementById('claim-free-account');
            const code = input?.value.trim();
            if (!connectedWallet) {
                if (feedback) feedback.textContent = 'Connect your wallet before claiming a code.';
                return;
            }
            if (!code) {
                if (feedback) feedback.textContent = 'Enter a free account code.';
                return;
            }
            if (button) button.disabled = true;
            if (feedback) feedback.textContent = 'Claiming your account...';
            try {
                const response = await walletFetch('/api/promo/claim', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ code })
                });
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to claim this code.');
                if (feedback) feedback.textContent = `${data.plan_name} account added to your wallet.`;
                if (input) input.value = '';
                await loadUserAccounts(connectedWallet);
                switchView('accountsView');
            } catch (err) {
                console.error(err);
                if (feedback) feedback.textContent = err.message;
            } finally {
                if (button) button.disabled = false;
            }
        }

        function supportStatusLabel(status) {
            if (status === 'NEEDS_INFO') return 'Needs your info';
            if (status === 'CLOSED') return 'Closed';
            return 'Open';
        }

        function supportStatusClass(status) {
            if (status === 'NEEDS_INFO') return 'support-status-needs-info';
            if (status === 'CLOSED') return 'support-status-closed';
            return 'support-status-open';
        }

        function renderSupportMessages(messages) {
            return `<div class="support-message-list">${messages.map(message => `
                <article class="support-message ${message.author_role === 'ADMIN' ? 'support-message-admin' : 'support-message-user'}">
                    <div class="support-message-header"><strong>${escapeHTML(message.author_name)}</strong><time>${escapeHTML(new Date(message.created_at).toLocaleString())}</time></div>
                    <p>${escapeHTML(message.body)}</p>
                </article>
            `).join('')}</div>`;
        }

        async function loadUserTickets(wallet) {
            const container = document.getElementById('user-ticket-list');
            if (!container || !wallet) return;
            populateTicketAccountOptions();
            try {
                const response = await walletFetch(`/api/user/tickets?wallet=${encodeURIComponent(wallet)}`);
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to load support tickets.');
                if (!data.tickets?.length) {
                    container.innerHTML = '<p class="account-chart-empty">No support tickets yet. Create one above if you need help.</p>';
                    return;
                }
                container.innerHTML = data.tickets.map(ticket => `
                    <article class="support-ticket-card" data-ticket-id="${escapeHTML(ticket.id)}">
                        <div class="support-ticket-heading">
                            <h3>${escapeHTML(ticket.subject)}</h3>
                            <span class="support-status ${supportStatusClass(ticket.status)}">${supportStatusLabel(ticket.status)}</span>
                        </div>
                        <p class="support-ticket-meta">${ticket.account_id ? `${escapeHTML(ticket.plan_name || 'Account')} · ${escapeHTML(ticket.account_id)}` : 'General support'} · Updated ${escapeHTML(new Date(ticket.updated_at).toLocaleString())}</p>
                        ${renderSupportMessages(ticket.messages || [])}
                        ${ticket.status !== 'CLOSED' ? `<div class="support-ticket-actions"><label for="user-ticket-reply-${escapeHTML(ticket.id)}">Reply to this ticket</label><textarea id="user-ticket-reply-${escapeHTML(ticket.id)}" maxlength="5000" rows="4" placeholder="Add details or answer the support team (up to 5,000 characters)."></textarea><button class="btn-wallet" data-user-ticket-reply="${escapeHTML(ticket.id)}">Send reply</button></div>` : ''}
                    </article>
                `).join('');
            } catch (err) {
                console.error(err);
                container.innerHTML = `<p class="support-feedback">${escapeHTML(err.message)}</p>`;
            }
        }

        async function submitUserTicketReply(ticketId, card) {
            const textarea = card.querySelector('textarea');
            const button = card.querySelector('[data-user-ticket-reply]');
            const message = textarea?.value.trim();
            if (!message) return;
            if (button) button.disabled = true;
            try {
                const response = await walletFetch(`/api/user/tickets/${encodeURIComponent(ticketId)}/reply`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ message })
                });
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to send ticket reply.');
                await loadUserTickets(connectedWallet);
            } catch (err) {
                console.error(err);
                alert(err.message);
            } finally {
                if (button) button.disabled = false;
            }
        }

        async function loadUserReview(wallet) {
            const form = document.getElementById('user-review-form');
            if (!form || !wallet) return;
            const feedback = document.getElementById('review-form-feedback');
            const submit = form.querySelector('button[type="submit"]');
            const usernameField = document.getElementById('review-username');
            const accountSelect = document.getElementById('review-account');
            if (usernameField) usernameField.value = currentUserProfile?.username || '';
            if (submit) submit.disabled = true;
            document.getElementById('review-comment').value = '';
            document.getElementById('review-rating').value = '5';
            if (feedback) feedback.textContent = 'Loading your review…';
            try {
                const response = await walletFetch(`/api/user/review?wallet=${encodeURIComponent(wallet)}`);
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to load your review.');
                userReviewAccounts = Array.isArray(data.accounts) ? data.accounts : [];
                if (!accountSelect) return;
                const previouslySelected = accountSelect.value;
                accountSelect.innerHTML = userReviewAccounts.length
                    ? userReviewAccounts.map(account => `<option value="${escapeHTML(account.account_id)}">${escapeHTML(account.plan_name || 'Account')} · ${escapeHTML(account.account_id)}</option>`).join('')
                    : '<option value="">No assigned accounts available</option>';
                accountSelect.disabled = userReviewAccounts.length === 0;
                if (userReviewAccounts.some(account => account.account_id === previouslySelected)) {
                    accountSelect.value = previouslySelected;
                }
                renderSelectedUserReview();
            } catch (err) {
                console.error(err);
                if (feedback) feedback.textContent = err.message;
                if (accountSelect) {
                    accountSelect.disabled = true;
                    accountSelect.innerHTML = '<option value="">Unable to load eligible accounts</option>';
                }
            }
        }

        function renderSelectedUserReview() {
            const form = document.getElementById('user-review-form');
            const accountSelect = document.getElementById('review-account');
            const feedback = document.getElementById('review-form-feedback');
            const submit = form?.querySelector('button[type="submit"]');
            const selectedAccount = userReviewAccounts.find(account => account.account_id === accountSelect?.value);
            const hasUsername = Boolean(currentUserProfile?.username);
            document.getElementById('review-comment').value = selectedAccount?.comment || '';
            document.getElementById('review-rating').value = String(selectedAccount?.rating || 5);
            if (submit) submit.disabled = !selectedAccount || !hasUsername;
            if (!feedback) return;
            if (!userReviewAccounts.length) {
                feedback.textContent = hasUsername
                    ? 'An account assigned to your wallet is required before you can submit a review.'
                    : 'Set up your profile username and claim or purchase an account before submitting a review.';
            } else if (!hasUsername) {
                feedback.textContent = 'Set up your profile username before submitting a review.';
            } else if (!selectedAccount) {
                feedback.textContent = 'Select an assigned account to write its review.';
            } else if (selectedAccount.rating) {
                feedback.textContent = selectedAccount.published
                    ? 'Your review is published. Saving changes will send it for approval again.'
                    : 'Your review is awaiting admin approval. You may edit this account review.';
            } else {
                feedback.textContent = 'One review is allowed per assigned account. Reviews are approved before appearing on the homepage.';
            }
        }

        async function submitUserReview(event) {
            event.preventDefault();
            const feedback = document.getElementById('review-form-feedback');
            if (!connectedWallet || !currentUserProfile?.username) {
                if (feedback) feedback.textContent = 'Set up your profile username before submitting a review.';
                return;
            }
            try {
                const response = await walletFetch('/api/user/reviews', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        account_id: document.getElementById('review-account').value,
                        rating: Number(document.getElementById('review-rating').value),
                        comment: document.getElementById('review-comment').value
                    })
                });
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to submit review.');
                await Promise.all([loadUserReview(connectedWallet), loadBattlePass()]);
                if (feedback) feedback.textContent = data.message;
            } catch (err) {
                console.error(err);
                if (feedback) feedback.textContent = err.message;
            }
        }

        async function submitSupportTicket(event) {
            event.preventDefault();
            if (!connectedWallet) return;
            const form = event.currentTarget;
            const feedback = document.getElementById('ticket-form-feedback');
            const submit = form.querySelector('button[type="submit"]');
            if (submit) submit.disabled = true;
            try {
                const response = await walletFetch('/api/user/tickets', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        account_id: document.getElementById('ticket-account-select').value || null,
                        subject: document.getElementById('ticket-subject').value,
                        message: document.getElementById('ticket-message').value
                    })
                });
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to create support ticket.');
                form.reset();
                populateTicketAccountOptions();
                if (feedback) feedback.textContent = 'Ticket created. The support team will respond here.';
                await loadUserTickets(connectedWallet);
            } catch (err) {
                console.error(err);
                if (feedback) feedback.textContent = err.message;
            } finally {
                if (submit) submit.disabled = false;
            }
        }

        async function loadWithdrawalCertificates() {
            const list = document.getElementById('withdrawal-certificates-list');
            const feedback = document.getElementById('withdrawal-certificates-feedback');
            if (!list || !connectedWallet) return;
            list.innerHTML = '<p class="workspace-empty-state">Loading your certificates…</p>';
            if (feedback) feedback.textContent = '';
            try {
                const response = await walletFetch('/api/user/withdrawal-certificates');
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to load withdrawal certificates.');
                const username = data.username || 'Blastrr Trader';
                const certificates = Array.isArray(data.certificates) ? data.certificates : [];
                if (!certificates.length) {
                    list.innerHTML = '<p class="workspace-empty-state">No approved withdrawals yet. Your certificate will appear here as soon as a withdrawal is approved.</p>';
                    return;
                }
                list.innerHTML = certificates.map(certificate => {
                    const issuedDate = certificate.issued_at || certificate.created_at;
                    const parsedDate = new Date(`${String(issuedDate || '').replace(' ', 'T')}Z`);
                    const dateText = Number.isNaN(parsedDate.getTime()) ? 'Date unavailable' : parsedDate.toLocaleDateString();
                    const certificateType = certificate.certificate_type || 'Withdrawal';
                    const certificateStatus = certificate.status === 'APPROVED' ? 'APPROVED' : 'PAID';
                    const statusLabel = certificate.status === 'APPROVED' ? 'Approved · payment pending' : 'Paid';
                    const asset = certificate.payout_asset || 'USDT';
                    return `<article class="withdrawal-certificate-card" data-certificate-id="${escapeHTML(certificate.id)}" data-certificate-amount="${Number(certificate.amount || 0)}" data-certificate-date="${escapeHTML(dateText)}" data-certificate-username="${escapeHTML(username)}" data-certificate-type="${escapeHTML(certificateType)}" data-certificate-status="${certificateStatus}" data-certificate-asset="${escapeHTML(asset)}">
                        <div><strong>${escapeHTML(certificateType)}</strong><span>${statusLabel} · ${escapeHTML(dateText)}</span></div>
                        <strong class="withdrawal-certificate-amount">$${Number(certificate.amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${escapeHTML(asset)}</strong>
                        <canvas class="withdrawal-certificate-preview" width="480" height="300" role="img" aria-label="${escapeHTML(certificateType)} certificate for ${escapeHTML(username)}"></canvas>
                        <div class="withdrawal-certificate-actions">
                            <button class="battlepass-secondary-button" type="button" data-share-withdrawal-certificate>Share on X</button>
                            <button class="battlepass-secondary-button" type="button" data-withdrawal-certificate>Download JPG</button>
                        </div>
                    </article>`;
                }).join('');
                await Promise.all([...list.querySelectorAll('.withdrawal-certificate-preview')].map(canvas => {
                    const card = canvas.closest('.withdrawal-certificate-card');
                    return renderWithdrawalCertificate(canvas, {
                        id: card.dataset.certificateId,
                        amount: Number(card.dataset.certificateAmount),
                        date: card.dataset.certificateDate,
                        username: card.dataset.certificateUsername,
                        type: card.dataset.certificateType,
                        status: card.dataset.certificateStatus,
                        asset: card.dataset.certificateAsset
                    });
                }));
            } catch (error) {
                console.error(error);
                list.innerHTML = '';
                if (feedback) feedback.textContent = error.message || 'Unable to load withdrawal certificates.';
            }
        }

        async function renderWithdrawalCertificate(canvas, certificate) {
            const width = 1600;
            const height = 1000;
            const context = canvas.getContext('2d');
            if (!context) throw new Error('Your browser could not prepare the certificate preview.');
            context.save();
            context.scale(canvas.width / width, canvas.height / height);

            const background = context.createLinearGradient(0, 0, width, height);
            background.addColorStop(0, '#080b12');
            background.addColorStop(0.48, '#111827');
            background.addColorStop(1, '#080b10');
            context.fillStyle = background;
            context.fillRect(0, 0, width, height);

            const glow = context.createRadialGradient(1280, 250, 30, 1280, 250, 650);
            glow.addColorStop(0, 'rgba(77, 117, 121, 0.22)');
            glow.addColorStop(1, 'rgba(77, 117, 121, 0)');
            context.fillStyle = glow;
            context.fillRect(0, 0, width, height);

            context.save();
            context.beginPath();
            context.rect(60, 60, 1480, 880);
            context.clip();
            context.strokeStyle = 'rgba(180, 203, 218, 0.045)';
            context.lineWidth = 1;
            for (let x = 70; x < width; x += 64) {
                context.beginPath();
                context.moveTo(x, 60);
                context.lineTo(x, 940);
                context.stroke();
            }
            for (let y = 70; y < height; y += 64) {
                context.beginPath();
                context.moveTo(60, y);
                context.lineTo(1540, y);
                context.stroke();
            }
            context.beginPath();
            context.moveTo(990, 650);
            [[1080, 590], [1160, 625], [1240, 495], [1320, 530], [1410, 390], [1540, 430]].forEach(([x, y]) => context.lineTo(x, y));
            context.strokeStyle = 'rgba(119, 205, 179, 0.22)';
            context.lineWidth = 6;
            context.stroke();
            context.restore();

            context.strokeStyle = 'rgba(190, 209, 219, 0.44)';
            context.lineWidth = 2;
            context.strokeRect(42, 42, 1516, 916);
            context.strokeStyle = 'rgba(190, 209, 219, 0.12)';
            context.strokeRect(60, 60, 1480, 880);
            context.fillStyle = '#7ccbb4';
            context.fillRect(84, 83, 90, 4);
            context.fillRect(width - 174, height - 87, 90, 4);

            const logo = new Image();
            logo.src = '/favicon.png';
            await new Promise((resolve, reject) => {
                logo.onload = resolve;
                logo.onerror = () => reject(new Error('Could not load the Blastrr logo for the certificate.'));
            });
            context.drawImage(logo, 105, 104, 68, 68);
            context.fillStyle = '#f3f6f7';
            context.font = '800 30px Inter, Arial, sans-serif';
            context.fillText('BLASTRR', 193, 139);
            context.fillStyle = '#8fa0ad';
            context.font = '600 14px Inter, Arial, sans-serif';
            context.letterSpacing = '3px';
            context.fillText('PERFORMANCE PROGRAM', 195, 164);
            context.letterSpacing = '0px';

            context.textAlign = 'right';
            context.fillStyle = '#8fa0ad';
            context.font = '600 16px Inter, Arial, sans-serif';
            context.fillText(`CERTIFICATE  ${certificate.id}`, 1490, 137);
            context.textAlign = 'center';
            context.fillStyle = '#7ccbb4';
            context.font = '700 17px Inter, Arial, sans-serif';
            context.letterSpacing = '6px';
            context.fillText(String(certificate.type || 'WITHDRAWAL').toUpperCase(), 800, 292);
            context.letterSpacing = '0px';
            context.fillStyle = '#f7f8fa';
            context.font = '700 62px Inter, Arial, sans-serif';
            context.fillText('Certificate of Achievement', 800, 382);

            context.fillStyle = '#94a3b0';
            context.font = '500 20px Inter, Arial, sans-serif';
            context.fillText('AWARDED TO', 800, 458);
            context.fillStyle = '#fff';
            let usernameFontSize = 58;
            context.font = `700 ${usernameFontSize}px Inter, Arial, sans-serif`;
            while (context.measureText(certificate.username).width > 1280 && usernameFontSize > 34) {
                usernameFontSize -= 2;
                context.font = `700 ${usernameFontSize}px Inter, Arial, sans-serif`;
            }
            context.fillText(certificate.username, 800, 532);

            const amount = `$${Number(certificate.amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
            context.fillStyle = 'rgba(3, 10, 14, 0.55)';
            context.beginPath();
            context.roundRect(350, 590, 900, 150, 18);
            context.fill();
            context.strokeStyle = 'rgba(124, 203, 180, 0.32)';
            context.lineWidth = 2;
            context.stroke();
            context.fillStyle = '#9bdfc9';
            let amountFontSize = 78;
            context.font = `700 ${amountFontSize}px Inter, Arial, sans-serif`;
            const amountWithAsset = `${amount} ${certificate.asset || 'USDT'}`;
            while (context.measureText(amountWithAsset).width > 820 && amountFontSize > 48) {
                amountFontSize -= 2;
                context.font = `700 ${amountFontSize}px Inter, Arial, sans-serif`;
            }
            context.fillText(amountWithAsset, 800, 686);

            context.fillStyle = '#b5c0ca';
            context.font = '500 20px Inter, Arial, sans-serif';
            context.fillText(certificate.status === 'APPROVED' ? 'Approved withdrawal · payment pending' : 'Paid withdrawal', 800, 805);
            context.fillStyle = '#8795a1';
            context.font = '400 17px Inter, Arial, sans-serif';
            context.fillText(`${certificate.status === 'APPROVED' ? 'APPROVED' : 'PAID'} ${certificate.date}`, 800, 846);

            context.beginPath();
            context.arc(1408, 820, 58, 0, Math.PI * 2);
            context.fillStyle = 'rgba(124, 203, 180, 0.08)';
            context.fill();
            context.strokeStyle = 'rgba(124, 203, 180, 0.4)';
            context.lineWidth = 2;
            context.stroke();
            context.beginPath();
            context.arc(1408, 820, 47, 0, Math.PI * 2);
            context.strokeStyle = 'rgba(124, 203, 180, 0.2)';
            context.stroke();
            context.fillStyle = '#9bdfc9';
            context.font = '700 13px Inter, Arial, sans-serif';
            context.letterSpacing = '1px';
            context.fillText(certificate.status === 'APPROVED' ? 'APPROVED' : 'PAID', 1408, 825);
            context.letterSpacing = '0px';

            context.textAlign = 'left';
            context.fillStyle = 'rgba(174, 186, 197, 0.72)';
            context.font = '500 14px Inter, Arial, sans-serif';
            context.fillText('BLASTRR.COM  ·  SIMULATED TRADING PLATFORM', 108, 911);
            context.restore();
        }

        async function downloadWithdrawalCertificate(event) {
            const button = event.target.closest('[data-withdrawal-certificate]');
            const shareButton = event.target.closest('[data-share-withdrawal-certificate]');
            const actionButton = shareButton || button;
            if (!actionButton) return;
            const card = actionButton.closest('.withdrawal-certificate-card');
            const preview = card?.querySelector('.withdrawal-certificate-preview');
            const feedback = document.getElementById('withdrawal-certificates-feedback');
            if (!card || !preview) return;
            actionButton.disabled = true;
            let shareWindow;
            if (shareButton) {
                const text = 'My withdrawal certificate from @Blastrr. #Blastrr';
                shareWindow = window.open(`https://x.com/intent/post?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
            }
            if (feedback) feedback.textContent = shareButton ? 'Preparing your certificate and X post…' : 'Preparing JPG…';
            try {
                const canvas = document.createElement('canvas');
                canvas.width = 1600;
                canvas.height = 1000;
                await renderWithdrawalCertificate(canvas, {
                    id: card.dataset.certificateId,
                    amount: Number(card.dataset.certificateAmount),
                    date: card.dataset.certificateDate,
                    username: card.dataset.certificateUsername,
                    type: card.dataset.certificateType,
                    status: card.dataset.certificateStatus,
                    asset: card.dataset.certificateAsset
                });
                const imageBlob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.94));
                if (!imageBlob) throw new Error('Your browser could not encode the certificate as a JPG.');
                const imageUrl = URL.createObjectURL(imageBlob);
                const link = document.createElement('a');
                link.href = imageUrl;
                link.download = `blastrr-withdrawal-certificate-${card.dataset.certificateId}.jpg`;
                link.click();
                setTimeout(() => URL.revokeObjectURL(imageUrl), 1000);
                if (feedback) {
                    feedback.textContent = shareButton
                        ? 'Certificate downloaded. Attach the JPG to your X post.'
                        : 'Certificate downloaded as JPG.';
                }
            } catch (error) {
                console.error(error);
                if (shareWindow) shareWindow.close();
                if (feedback) feedback.textContent = error.message || 'Unable to prepare the JPG certificate.';
            } finally {
                actionButton.disabled = false;
            }
        }

        function toggleEditProfile() {
            const setupBox = document.getElementById('profile-setup-box');
            if (setupBox) setupBox.style.display = setupBox.style.display === 'none' ? 'block' : 'none';
        }

        async function loadReferralTransactions(wallet) {
            try {
                const res = await walletFetch(`/api/user/referrals?wallet=${encodeURIComponent(wallet)}`);
                const data = await res.json();
                if (!res.ok) throw new Error(data.error || 'Unable to load your referrals.');
                const container = document.getElementById('ref-transactions-list');
                const referrals = Array.isArray(data.referrals) ? data.referrals : [];
                if (container) {
                    container.innerHTML = referrals.length ? referrals.map(ref => {
                        const buyerName = ref.buyer_username ? `@${ref.buyer_username}` : 'Anonymous Trader';
                        const dateStr = new Date(ref.created_at).toLocaleString();
                        const level = Number(ref.referral_level) === 2 ? 2 : 1;
                        return `
                            <article class="battlepass-task profile-commission-card">
                                <div class="profile-commission-main">
                                    <strong>${escapeHTML(buyerName)}</strong>
                                    <span>${escapeHTML(ref.plan_name)}</span>
                                </div>
                                <div class="profile-commission-details">
                                    <strong>+$${Number(ref.commission_earned).toFixed(2)} USDT</strong>
                                    <span>Level ${level} · ${Number(ref.commission_pct ?? 2)}% commission</span>
                                    <small>${escapeHTML(dateStr)}</small>
                                </div>
                            </article>
                        `;
                    }).join('') : '<p class="workspace-empty-state">No sales recorded yet.</p>';
                }
                const referees = Array.isArray(data.referees) ? data.referees : [];
                const refereesHtml = referees.length ? referees.map(referee => `
                    <article class="battlepass-task profile-commission-card">
                        <div class="profile-commission-main">
                            <strong>${escapeHTML(referee.username ? `@${referee.username}` : 'Trader')}</strong>
                            <span>Direct referee</span>
                        </div>
                        <div class="profile-commission-details">
                            <code>${escapeHTML(referee.wallet_address)}</code>
                        </div>
                    </article>
                `).join('') : '<p class="workspace-empty-state">No referees yet.</p>';
                ['profile-referees-list', 'promo-referees-list'].forEach(id => {
                    const list = document.getElementById(id);
                    if (list) list.innerHTML = refereesHtml;
                });
                const levelOneRate = document.getElementById('disp-referral-pct');
                if (levelOneRate) levelOneRate.textContent = `${Number(data.level_one_pct ?? 2)}%`;
                const levelTwoRate = document.getElementById('disp-level-two-pct');
                if (levelTwoRate) levelTwoRate.textContent = `${Number(data.level_two_pct ?? 2)}%`;
            } catch (err) {
                console.error(err);
                const container = document.getElementById('ref-transactions-list');
                if (container) container.innerHTML = `<p class="support-feedback">${escapeHTML(err.message)}</p>`;
            }
        }

        async function saveProfile() {
            if (!connectedWallet) { alert("Connect wallet first!"); return; }
            const username = document.getElementById('prof-username')?.value.trim();
            const discount_code = document.getElementById('prof-code')?.value.trim();
            const x_handle = document.getElementById('prof-x-handle')?.value.trim() || '';

            if (!username || !discount_code) {
                alert("Please provide both a username and a promo code.");
                return;
            }

            const authorization = await signedTradeAuthorization();
            const bdInviteCode = new URLSearchParams(window.location.search).get('bd') || '';
            const res = await fetch('/api/user/profile', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...authorization, username, discount_code, x_handle, bd_invite_code: bdInviteCode })
            });
            const data = await res.json();

            if (data.success) {
                alert(data.message || "Profile saved successfully!");
                const profileData = await loadUserProfile(connectedWallet);
                if (profileOnboardingPending &&
                    Number(profileData?.user?.onboarding_complete) === 1) {
                    setProfileOnboardingPending(false);
                    if (getCreatorOnboardingInviteCode()) {
                        switchView('profileView');
                        switchProfileSection('profile-creator-panel');
                        openCreatorOnboardingFromInvite();
                    } else {
                        switchView('tradeView');
                    }
                }
            } else {
                alert("Error: " + data.error);
            }
        }

        async function buyPlan(planId, priceUsdt) {
            if (!connectedWallet) { alert("Connect wallet first!"); return; }
            const quantity = Number(document.getElementById(`plan-quantity-${planId}`)?.value || 1);
            const quantityLimit = activePromoDetails?.type === 'PACK_DISCOUNT' ? 1 : 10;
            if (!Number.isInteger(quantity) || quantity < 1 || quantity > quantityLimit) {
                alert(`Choose a quantity from 1 to ${quantityLimit} account${quantityLimit === 1 ? '' : 's'}.`);
                return;
            }
            if (activePromoDetails?.type === 'PACK_DISCOUNT' &&
                activePromoDetails.eligible_plan_id != null &&
                Number(activePromoDetails.eligible_plan_id) !== Number(planId)) {
                alert('This discount certificate can only be used for its eligible account type.');
                return;
            }
            const amount = Math.round(Number(priceUsdt) * quantity * 100) / 100;
            if (!Number.isFinite(amount) || amount < 0) { alert("Invalid plan price."); return; }
            const owner = getConnectedWalletOwnerKey();
            if (!dashboardAuthenticated || !walletSessionToken ||
                walletSessionOwner !== owner || walletSessionExpiresAt <= Date.now()) {
                lockDashboard('Your wallet session expired. Sign in again before purchasing.');
                return;
            }
            if (!await requestPurchaseDisclaimer() || getConnectedWalletOwnerKey() !== owner) return;
            await completePlanPurchase(planId, amount, quantity);
        }

        async function buyPlanWithCashBalance(planId, priceUsdt) {
            if (!connectedWallet) { alert('Connect wallet first.'); return; }
            const quantity = Number(document.getElementById(`plan-quantity-${planId}`)?.value || 1);
            const quantityLimit = activePromoDetails?.type === 'PACK_DISCOUNT' ? 1 : 10;
            if (!Number.isInteger(quantity) || quantity < 1 || quantity > quantityLimit) {
                alert(`Choose a quantity from 1 to ${quantityLimit} account${quantityLimit === 1 ? '' : 's'}.`);
                return;
            }
            if (activePromoDetails?.type === 'PACK_DISCOUNT' &&
                activePromoDetails.eligible_plan_id != null &&
                Number(activePromoDetails.eligible_plan_id) !== Number(planId)) {
                alert('This discount certificate can only be used for its eligible account type.');
                return;
            }
            const amount = Math.round(Number(priceUsdt) * quantity * 100) / 100;
            if (!Number.isFinite(amount) || amount < 0) { alert('Invalid plan price.'); return; }
            const owner = getConnectedWalletOwnerKey();
            if (!dashboardAuthenticated || !walletSessionToken ||
                walletSessionOwner !== owner || walletSessionExpiresAt <= Date.now()) {
                lockDashboard('Your wallet session expired. Sign in again before purchasing.');
                return;
            }
            if (!await requestPurchaseDisclaimer() || getConnectedWalletOwnerKey() !== owner) return;
            if (!confirm(`Buy ${quantity} account${quantity === 1 ? '' : 's'} for $${amount.toFixed(2)} from your withdrawable cash balance?`)) return;
            try {
                const response = await walletFetch('/api/accounts/purchase', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        wallet_address: connectedWallet,
                        plan_id: Number(planId),
                        quantity,
                        promo_code: activePromoCode,
                        payment_method: 'BALANCE',
                        disclaimer_version: DISCLAIMER_VERSION,
                        terms_accepted: true,
                        simulated_funds_acknowledged: true
                    })
                });
                const data = await response.json();
                if (!response.ok || !data.success) throw new Error(data.error || 'Unable to purchase with cash balance.');
                alert(data.message || 'Account purchased with cash balance.');
                await Promise.all([loadUserAccounts(connectedWallet), loadUserCashBalance()]);
                switchView('tradeView');
            } catch (error) {
                console.error('Cash balance purchase error:', error);
                alert(error.message || 'Unable to purchase with cash balance.');
            }
        }

        async function completePlanPurchase(planId, amount, quantity = 1) {
            if (amount === 0) {
                if (quantity > 1) { alert("Free or fully discounted purchases are limited to one account per checkout."); return; }
                if (!confirm('Confirm this free account purchase?')) return;
                try {
                    const response = await walletFetch('/api/accounts/purchase', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            wallet_address: connectedWallet,
                            plan_id: Number(planId),
                            quantity,
                            promo_code: activePromoCode,
                            disclaimer_version: DISCLAIMER_VERSION,
                            terms_accepted: true,
                            simulated_funds_acknowledged: true
                        })
                    });
                    const data = await response.json();
                    if (!response.ok || !data.success) throw new Error(data.error || 'Unable to provision this free account.');
                    alert("Free account provisioned successfully.");
                    await loadUserAccounts(connectedWallet);
                    switchView('tradeView');
                } catch (error) {
                    console.error("Free account purchase error:", error);
                    alert(error.message || "Unable to provision this free account.");
                }
                return;
            }

            const selectedChain = document.getElementById('payment-chain-select')?.value || '1';
            const selectedAsset = document.getElementById('payment-asset-select')?.value || 'USDT';
            if (selectedChain === '101') {
                if (connectedWalletType !== 'SOLANA') {
                    alert('Solana payments are available only to a connected Solana wallet.');
                    return;
                }
                await completeSolanaPlanPurchase(planId, amount, quantity, selectedAsset);
                return;
            }
            if (connectedWalletType !== 'EVM') {
                alert('EVM payments are available only to a connected EVM wallet.');
                return;
            }
            const selectedChainId = Number(selectedChain);
            const chainConfig = SUPPORTED_EVM_CHAINS[selectedChainId];
            const tokenConfig = chainConfig?.tokens?.[selectedAsset];
            if (!chainConfig || !tokenConfig) { alert("Invalid network or payment asset selection."); return; }

            const provider = getProvider();
            if (!provider) return;

            try {
                await ensurePaymentNetwork(provider, chainConfig);
            } catch (networkErr) {
                console.error("Payment network switch error:", networkErr);
                alert(networkErr.message || `Unable to connect to ${chainConfig.name}. Please check your wallet network.`);
                return;
            }

            if (!confirm(`Confirm purchase of ${quantity} account${quantity === 1 ? '' : 's'} for $${amount.toFixed(2)} ${selectedAsset} on ${chainConfig.name}?`)) return;

            try {
                const paddedRecipient = TREASURY_WALLET.toLowerCase().replace('0x', '').padStart(64, '0');
                const rawAmount = toTokenUnits(amount, tokenConfig.decimals);
                const amountHex = rawAmount.toString(16).padStart(64, '0');
                const calldata = '0xa9059cbb' + paddedRecipient + amountHex;

                const txHash = await provider.request({
                    method: 'eth_sendTransaction',
                    params: [{
                        from: connectedWallet,
                        to: tokenConfig.address,
                        data: calldata
                    }]
                });

                alert("Transaction submitted! Verifying on-chain...");

                const res = await walletFetch('/api/accounts/purchase', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ 
                        wallet_address: connectedWallet, 
                        plan_id: planId, 
                        quantity,
                        tx_hash: txHash, 
                        chain_id: selectedChainId,
                        payment_asset: selectedAsset,
                        promo_code: activePromoCode,
                        disclaimer_version: DISCLAIMER_VERSION,
                        terms_accepted: true,
                        simulated_funds_acknowledged: true
                    })
                });
                const data = await res.json();

                if (data.success) {
                    alert(data.message || `${quantity} account${quantity === 1 ? '' : 's'} provisioned successfully.`);
                    loadUserAccounts(connectedWallet);
                    switchView('tradeView');
                } else {
                    alert("Verification Error: " + data.error);
                }
            } catch (err) {
                console.error("Purchase Error:", err);
                alert("Transaction failed or was rejected.");
            }
        }

        async function completeSolanaPlanPurchase(planId, amount, quantity, assetSymbol) {
            const walletName = document.getElementById('solana-wallet-select')?.value || 'phantom';
            const walletProvider = getSolanaWalletProvider(walletName);
            if (!walletProvider) {
                alert(`${walletName === 'solflare' ? 'Solflare' : 'Phantom'} was not detected. Install or enable that Solana wallet, or select the wallet you have installed.`);
                return;
            }
            if (!window.solanaWeb3) {
                alert('Solana payment support could not load. Refresh the page and try again.');
                return;
            }
            const tokenConfig = SOLANA_TOKENS[assetSymbol];
            if (!tokenConfig) { alert('Invalid Solana payment asset.'); return; }

            let signature = '';
            try {
                await walletProvider.connect();
                if (walletProvider.publicKey?.toString() !== connectedWallet) {
                    throw new Error('Select the active Solana wallet in the payment provider before continuing.');
                }
                const payer = new solanaWeb3.PublicKey(walletProvider.publicKey.toString());
                if (!confirm(`Confirm purchase of ${quantity} account${quantity === 1 ? '' : 's'} for $${amount.toFixed(2)} ${assetSymbol} on Solana Mainnet?`)) return;

                const connection = new solanaWeb3.Connection(SOLANA_RPC_URL, 'confirmed');
                const mint = new solanaWeb3.PublicKey(tokenConfig.address);
                const treasury = new solanaWeb3.PublicKey(SOLANA_TREASURY_WALLET);
                const tokenProgram = new solanaWeb3.PublicKey(SOLANA_TOKEN_PROGRAM_ID);
                const associatedTokenProgram = new solanaWeb3.PublicKey(SOLANA_ASSOCIATED_TOKEN_PROGRAM_ID);
                const getAssociatedTokenAddress = owner => solanaWeb3.PublicKey.findProgramAddressSync([
                    owner.toBuffer(),
                    tokenProgram.toBuffer(),
                    mint.toBuffer()
                ], associatedTokenProgram)[0];
                const sourceTokenAccount = getAssociatedTokenAddress(payer);
                const destinationTokenAccount = getAssociatedTokenAddress(treasury);
                const [latestBlockhash, sourceInfo, destinationInfo] = await Promise.all([
                    connection.getLatestBlockhash('confirmed'),
                    connection.getAccountInfo(sourceTokenAccount, 'confirmed'),
                    connection.getAccountInfo(destinationTokenAccount, 'confirmed')
                ]);
                if (!sourceInfo) throw new Error(`The selected Solana wallet has no ${assetSymbol} token account.`);

                const transaction = new solanaWeb3.Transaction({
                    feePayer: payer,
                    recentBlockhash: latestBlockhash.blockhash
                });
                if (!destinationInfo) {
                    transaction.add(new solanaWeb3.TransactionInstruction({
                        programId: associatedTokenProgram,
                        keys: [
                            { pubkey: payer, isSigner: true, isWritable: true },
                            { pubkey: destinationTokenAccount, isSigner: false, isWritable: true },
                            { pubkey: treasury, isSigner: false, isWritable: false },
                            { pubkey: mint, isSigner: false, isWritable: false },
                            { pubkey: solanaWeb3.SystemProgram.programId, isSigner: false, isWritable: false },
                            { pubkey: tokenProgram, isSigner: false, isWritable: false }
                        ],
                        data: new Uint8Array()
                    }));
                }

                const rawAmount = toTokenUnits(amount, tokenConfig.decimals);
                const transferData = new Uint8Array(10);
                transferData[0] = 12;
                new DataView(transferData.buffer).setBigUint64(1, rawAmount, true);
                transferData[9] = tokenConfig.decimals;
                transaction.add(new solanaWeb3.TransactionInstruction({
                    programId: tokenProgram,
                    keys: [
                        { pubkey: sourceTokenAccount, isSigner: false, isWritable: true },
                        { pubkey: mint, isSigner: false, isWritable: false },
                        { pubkey: destinationTokenAccount, isSigner: false, isWritable: true },
                        { pubkey: payer, isSigner: true, isWritable: false }
                    ],
                    data: transferData
                }));

                const result = await walletProvider.signAndSendTransaction(transaction);
                signature = typeof result === 'string' ? result : result?.signature;
                if (typeof signature !== 'string' || !signature) {
                    throw new Error('The Solana wallet did not return a transaction signature.');
                }
                const confirmation = await connection.confirmTransaction({
                    signature,
                    blockhash: latestBlockhash.blockhash,
                    lastValidBlockHeight: latestBlockhash.lastValidBlockHeight
                }, 'finalized');
                if (confirmation.value.err) throw new Error('The Solana transaction failed on-chain.');

                const response = await walletFetch('/api/accounts/purchase', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        wallet_address: connectedWallet,
                        plan_id: Number(planId),
                        quantity,
                        tx_hash: signature,
                        chain_id: 101,
                        payment_asset: assetSymbol,
                        payment_wallet_address: payer.toBase58(),
                        promo_code: activePromoCode,
                        disclaimer_version: DISCLAIMER_VERSION,
                        terms_accepted: true,
                        simulated_funds_acknowledged: true
                    })
                });
                const data = await response.json();
                if (!response.ok || !data.success) {
                    throw new Error(data.error || 'Unable to verify the Solana payment.');
                }
                alert(data.message || `${quantity} account${quantity === 1 ? '' : 's'} provisioned successfully.`);
                await loadUserAccounts(connectedWallet);
                switchView('tradeView');
            } catch (error) {
                console.error('Solana purchase error:', error);
                alert(signature
                    ? `Payment transaction ${signature} was submitted, but account provisioning could not be completed: ${error.message}`
                    : error.message || 'Solana payment was cancelled or failed.');
            }
        }

        document.getElementById('support-ticket-form')?.addEventListener('submit', submitSupportTicket);
        document.getElementById('user-review-form')?.addEventListener('submit', submitUserReview);
        document.getElementById('creator-application-start')?.addEventListener('click', () => {
            const form = document.getElementById('creator-application-form');
            const button = document.getElementById('creator-application-start');
            if (form) form.hidden = false;
            if (button) button.hidden = true;
        });
        document.getElementById('creator-application-cancel')?.addEventListener('click', () => {
            const form = document.getElementById('creator-application-form');
            const button = document.getElementById('creator-application-start');
            if (form) form.hidden = true;
            if (button) button.hidden = false;
        });
        document.getElementById('creator-application-form')?.addEventListener('submit', submitCreatorApplication);
        document.getElementById('admin-creator-applications')?.addEventListener('click', event => {
            const button = event.target.closest('[data-creator-application-action]');
            const card = button?.closest('[data-creator-application-wallet]');
            if (button && card) {
                reviewCreatorApplication(
                    card.dataset.creatorApplicationWallet,
                    button.dataset.creatorApplicationAction,
                    card,
                    button
                );
            }
        });
        document.getElementById('admin-creator-search-form')?.addEventListener('submit', event => {
            event.preventDefault();
            loadAdminCreatorSearch(document.getElementById('admin-creator-search')?.value.trim() || '');
        });
        document.getElementById('admin-user-search-form')?.addEventListener('submit', event => {
            event.preventDefault();
            loadAdminUserSearch(document.getElementById('admin-user-search')?.value.trim() || '');
        });
        document.querySelectorAll('input[name="admin-battlepass-promotion-audience"]').forEach(input => {
            input.addEventListener('change', updateAdminBattlePassPromotionAudience);
        });
        document.getElementById('admin-battlepass-promotion-pack')?.addEventListener('change', invalidateAdminBattlePassPromotionRequest);
        document.getElementById('admin-battlepass-promotion-search-button')?.addEventListener('click', loadAdminBattlePassPromotionUsers);
        document.getElementById('admin-battlepass-promotion-search')?.addEventListener('keydown', event => {
            if (event.key === 'Enter') {
                event.preventDefault();
                loadAdminBattlePassPromotionUsers();
            }
        });
        document.getElementById('admin-battlepass-promotion-selected')?.addEventListener('click', event => {
            const button = event.target.closest('[data-remove-promo-recipient]');
            if (!button) return;
            adminBattlePassPromotionRecipients.delete(button.dataset.removePromoRecipient);
            invalidateAdminBattlePassPromotionRequest();
            renderAdminBattlePassPromotionSelection();
            loadAdminBattlePassPromotionUsers();
        });
        document.getElementById('admin-battlepass-promotion-issue')?.addEventListener('click', issueAdminBattlePassPromotion);
        document.getElementById('admin-plan-create-form')?.addEventListener('submit', event => {
            event.preventDefault();
            saveAdminPlan(event.currentTarget);
        });
        document.getElementById('admin-level-two-form')?.addEventListener('submit', event => {
            event.preventDefault();
            saveAdminLevelTwoRate(event.currentTarget);
        });
        document.getElementById('admin-maintenance-save')?.addEventListener('click', event => {
            saveAdminMaintenanceSettings(event.currentTarget);
        });
        document.getElementById('copy-group-create')?.addEventListener('click', () => startCopyGroupWizard());
        document.getElementById('copy-wizard-cancel')?.addEventListener('click', closeCopyGroupWizard);
        document.getElementById('copy-wizard-back')?.addEventListener('click', () => {
            if (!tradeCopyWizard) return;
            tradeCopyWizard.step = Math.max(1, tradeCopyWizard.step - 1);
            renderCopyGroupWizard();
        });
        document.getElementById('copy-wizard-next')?.addEventListener('click', () => {
            if (!tradeCopyWizard) return;
            const error = document.getElementById('copy-wizard-error');
            if (tradeCopyWizard.step === 1) {
                const leader = userAccounts.find(account => account.id === tradeCopyWizard.leaderId);
                if (!tradeCopyWizard.leaderId || isPermanentlyLockedCopyAccount(leader)) {
                    if (error) error.textContent = 'Choose an available, non-permanently locked leader account.';
                    return;
                }
                tradeCopyWizard.step = 2;
            } else if (tradeCopyWizard.step === 2) {
                const followers = Object.entries(tradeCopyWizard.followers);
                if (followers.some(([id]) => isPermanentlyLockedCopyAccount(userAccounts.find(account => account.id === id)))) {
                    if (error) error.textContent = 'Permanently locked accounts cannot be added as followers.';
                    return;
                }
                if (!followers.length || followers.some(([, pct]) => !Number.isFinite(Number(pct)) || Number(pct) <= 0)) {
                    if (error) error.textContent = 'Choose at least one follower and give each a positive size percentage.';
                    return;
                }
                tradeCopyWizard.step = 3;
            }
            renderCopyGroupWizard();
        });
        document.getElementById('copy-wizard-save')?.addEventListener('click', saveCopyGroup);
        document.getElementById('copy-wizard-content')?.addEventListener('change', event => {
            if (!tradeCopyWizard) return;
            const target = event.target;
            if (target.matches('input[name="copy-leader"]')) {
                tradeCopyWizard.leaderId = target.value;
                delete tradeCopyWizard.followers[target.value];
            } else if (target.matches('[data-copy-follower]')) {
                const accountId = target.dataset.copyFollower;
                if (target.checked) {
                    const input = document.querySelector(`[data-copy-size="${CSS.escape(accountId)}"]`);
                    tradeCopyWizard.followers[accountId] = Number(input?.value) || 100;
                    if (input) input.disabled = false;
                } else {
                    delete tradeCopyWizard.followers[accountId];
                    const input = document.querySelector(`[data-copy-size="${CSS.escape(accountId)}"]`);
                    if (input) input.disabled = true;
                }
            } else if (target.matches('[data-copy-size]')) {
                tradeCopyWizard.followers[target.dataset.copySize] = Number(target.value);
            }
            const error = document.getElementById('copy-wizard-error');
            if (error) error.textContent = '';
        });
        document.getElementById('copy-groups-container')?.addEventListener('click', handleCopyGroupAction);
        document.getElementById('copy-groups-container')?.addEventListener('change', handleCopyGroupAction);
        document.getElementById('copy-flatten-all')?.addEventListener('click', event => flattenCopyTrades(event.currentTarget));
        document.getElementById('admin-promo-code-form')?.addEventListener('submit', async event => {
            event.preventDefault();
            const form = event.currentTarget;
            const button = form.querySelector('button[type="submit"]');
            const planId = Number(document.getElementById('admin-promo-plan')?.value);
            if (!planId) {
                const feedback = document.getElementById('admin-promo-feedback');
                if (feedback) feedback.textContent = 'Choose an account plan first.';
                return;
            }
            if (button) button.disabled = true;
            await createAdminPromoCode(planId);
            if (button) button.disabled = false;
        });
        document.getElementById('claim-free-account')?.addEventListener('click', claimFreeAccountCode);
        document.getElementById('review-account')?.addEventListener('change', renderSelectedUserReview);
        document.getElementById('user-ticket-list')?.addEventListener('click', event => {
            const button = event.target.closest('[data-user-ticket-reply]');
            const card = button?.closest('[data-ticket-id]');
            if (button && card) submitUserTicketReply(button.dataset.userTicketReply, card);
        });
        document.getElementById('refresh-user-tickets')?.addEventListener('click', async event => {
            const button = event.currentTarget;
            if (!connectedWallet) return;
            button.disabled = true;
            await loadUserTickets(connectedWallet);
            button.disabled = false;
        });
        document.getElementById('battlepass-profile-form')?.addEventListener('submit', saveBattlePassProfileImage);
        document.getElementById('battlepass-share')?.addEventListener('click', shareBattlePassProfile);
        document.getElementById('battlepass-claim-all')?.addEventListener('click', event => claimAllBattlePassTitles(event.currentTarget));
        document.getElementById('battlepass-user-content')?.addEventListener('click', event => {
            const tab = event.target.closest('[data-battlepass-tab]');
            const tabLink = event.target.closest('[data-battlepass-tab-link]');
            if (tab) selectBattlePassTab(tab.dataset.battlepassTab);
            if (tabLink) selectBattlePassTab(tabLink.dataset.battlepassTabLink);
        });
        document.querySelector('.battlepass-admin-shop')?.addEventListener('click', event => {
            const tab = event.target.closest('[data-battlepass-admin-tab]');
            if (!tab) return;
            document.querySelectorAll('[data-battlepass-admin-tab]').forEach(button => {
                const selected = button === tab;
                button.classList.toggle('active', selected);
                button.setAttribute('aria-selected', String(selected));
            });
            document.querySelectorAll('[data-battlepass-admin-panel]').forEach(panel => {
                panel.hidden = panel.dataset.battlepassAdminPanel !== tab.dataset.battlepassAdminTab;
            });
        });
        document.getElementById('admin-battlepass-add-pack-reward')?.addEventListener('click', () => addAdminBattlePassPackRewardRow());
        document.getElementById('admin-battlepass-pack-reset')?.addEventListener('click', resetAdminBattlePassPackForm);
        document.getElementById('admin-battlepass-reward-reset')?.addEventListener('click', resetAdminBattlePassRewardForm);
        document.getElementById('admin-battlepass-reward-type')?.addEventListener('change', updateAdminBattlePassRewardFields);
        document.getElementById('admin-battlepass-pack-form')?.addEventListener('submit', async event => {
            event.preventDefault();
            const form = event.currentTarget;
            const rows = [...document.querySelectorAll('#admin-battlepass-pack-reward-rows .battlepass-admin-pool-row')];
            const rewards = rows.map(row => ({
                reward_id: Number(row.querySelector('[data-pack-reward-id]').value),
                odds: Number(row.querySelector('[data-pack-reward-odds]').value),
                max_drops: Number(row.querySelector('[data-pack-reward-cap]').value)
            }));
            const oddsTotal = getAdminPackOddsTotal(rewards);
            if (!rewards.length || rewards.some(reward => !reward.reward_id) || oddsTotal !== 100) {
                const feedback = document.getElementById('admin-battlepass-pack-feedback');
                if (feedback) feedback.textContent = `Reward odds must total exactly 100% (currently ${oddsTotal}%), and every row must select a reward.`;
                return;
            }
            const button = form.querySelector('button[type="submit"]');
            if (button) button.disabled = true;
            const packId = document.getElementById('admin-battlepass-pack-id').value;
            const success = await saveAdminBattlePassShop('/api/admin/battlepass/packs/save', {
                pack_id: packId ? Number(packId) : null,
                name: document.getElementById('admin-battlepass-pack-name').value.trim(),
                points_cost: Number(document.getElementById('admin-battlepass-pack-cost').value),
                active: document.getElementById('admin-battlepass-pack-active').checked,
                rewards
            }, 'admin-battlepass-pack-feedback');
            if (success) resetAdminBattlePassPackForm();
            if (button) button.disabled = false;
        });
        document.getElementById('admin-battlepass-reward-form')?.addEventListener('submit', async event => {
            event.preventDefault();
            const form = event.currentTarget;
            const button = form.querySelector('button[type="submit"]');
            if (button) button.disabled = true;
            const rewardId = document.getElementById('admin-battlepass-reward-id').value;
            const success = await saveAdminBattlePassShop('/api/admin/battlepass/rewards/save', {
                reward_id: rewardId ? Number(rewardId) : null,
                name: document.getElementById('admin-battlepass-reward-name').value.trim(),
                description: document.getElementById('admin-battlepass-reward-description').value.trim(),
                reward_type: document.getElementById('admin-battlepass-reward-type').value,
                plan_id: document.getElementById('admin-battlepass-reward-plan').value || null,
                discount_pct: document.getElementById('admin-battlepass-reward-discount').value || null,
                xp_amount: Number(document.getElementById('admin-battlepass-reward-xp').value || 0),
                points_amount: Number(document.getElementById('admin-battlepass-reward-points').value || 0),
                quantity: Number(document.getElementById('admin-battlepass-reward-quantity').value),
                active: document.getElementById('admin-battlepass-reward-active').checked
            }, 'admin-battlepass-reward-feedback');
            if (success) resetAdminBattlePassRewardForm();
            if (button) button.disabled = false;
        });
        document.getElementById('admin-battlepass-settings-form')?.addEventListener('submit', event => {
            event.preventDefault();
            saveAdminBattlePass('/api/admin/battlepass/settings', {
                standard_discount_pct: Number(document.getElementById('admin-standard-discount').value)
            }, event.currentTarget.querySelector('button[type="submit"]'));
        });
        document.getElementById('admin-demo-accounts-form')?.addEventListener('submit', saveAdminDemoAccountSettings);
        document.getElementById('admin-battlepass-task-form')?.addEventListener('submit', async event => {
            event.preventDefault();
            const form = event.currentTarget;
            const feedback = document.getElementById('admin-battlepass-task-feedback');
            const button = form.querySelector('button[type="submit"]');
            const taskType = document.getElementById('admin-battlepass-task-type').value;
            const actionUrl = document.getElementById('admin-battlepass-task-url').value.trim();
            if (taskType === 'SOCIAL_CLICK' && !actionUrl) {
                if (feedback) feedback.textContent = 'Enter an action URL for a social task.';
                return;
            }
            if (feedback) feedback.textContent = '';
            if (button) button.disabled = true;
            const success = await saveAdminBattlePass('/api/admin/battlepass/tasks/save', {
                title: document.getElementById('admin-battlepass-task-title').value,
                description: document.getElementById('admin-battlepass-task-description').value,
                task_type: taskType,
                cadence: document.getElementById('admin-battlepass-task-cadence').value,
                action_url: actionUrl,
                xp_reward: Number(document.getElementById('admin-battlepass-task-xp').value),
                points_reward: Number(document.getElementById('admin-battlepass-task-points').value)
            }, button);
            if (success) {
                if (feedback) feedback.textContent = 'Task created.';
                form.reset();
                document.getElementById('admin-battlepass-task-xp').value = '100';
                document.getElementById('admin-battlepass-task-points').value = '10';
            }
        });
