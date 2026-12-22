
    (() => {
      'use strict';

      // =========================================================================
      // 1. STATE — Конфигурация, каталоги, иконки, утилиты и состояние игры
      // =========================================================================
      const CONFIG = {
        SCHEMA_VERSION: 2,
        KEYS: {
          STATE: 'aurum_state_v1',
          BACKUP: 'aurum_backup_v1',
          LEADERBOARD: 'aurum_leaderboard_v1',
          PROFILES: 'aurum_profiles_v1',
          LOGGED_OUT: 'aurum_logged_out_v1'
        },
        TUTORIAL_BONUS: 500,
        BOT_BURST_COST: 750,
        BOT_BURST_CD_SEC: 18,
        STARTING_BALANCE: 25000,
        BASE_FEE_RATE: 0.0035,       // 0.35% (повышено)
        MIN_FEE_RATE: 0.0004,        // 0.04%
        MIN_TAX_RATE: 0.05,          // 5.0%
        COIN_LISTING_BASE: 12000,    // сбор за листинг собственной монеты
        COIN_LISTING_MULT: 1.45,
        BASE_STAFF_CAPACITY: 2,
        MAX_INVESTOR_EQUITY: 0.65,   // 65%
        TAX_CYCLE_SECONDS: 180,      // 3 минуты
        TAX_PENALTY_RATE: 0.15,      // +15% при просрочке
        OVERDUE_EFFICIENCY: 0.82,    // -18% пассивного дохода при просрочке
        AUTOSAVE_INTERVAL_SEC: 10,
        MAX_TRADES_STORED: 300,
        MAX_TAX_HISTORY: 80,
        MAX_PORTFOLIO_POINTS: 180,
        MAX_LIMIT_ORDERS: 15,
        MAX_EVENT_LOG: 40,
        MAX_ESTATE_RENO: 5,
        DIVORCE_FEE_RATE: 0.15,
        CHILD_BASE_COST: 85000,
        CHILD_COST_MULT: 1.65,
        FREE_DATE_COOLDOWN_SEC: 90,
        DAILY_REWARDS: [2500, 4500, 8000, 14000, 22000, 35000, 65000],
        DAILY_COOLDOWN_MS: 24 * 60 * 60 * 1000,
        DAILY_RESET_MS: 48 * 60 * 60 * 1000
      };

      const ICONS = {
        exchange: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>',
        coins: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18"/><path d="M7 6h1v4"/></svg>',
        upgrades: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>',
        companies: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="4" y="2" width="16" height="20" rx="1"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/></svg>',
        employees: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
        investors: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>',
        realestate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/><path d="M9.5 21v-6h5v6"/></svg>',
        property: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M6 3h12l4 6-10 12L2 9Z"/><path d="M2 9h20"/><path d="m11 3-3 6 4 12 4-12-3-6"/></svg>',
        education: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/><path d="M22 10v6"/></svg>',
        events: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="m12 13 1.1 2.2 2.4.3-1.75 1.7.4 2.4L12 18.5l-2.15 1.1.4-2.4-1.75-1.7 2.4-.3Z"/></svg>',
        family: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
        taxes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M14 8H8"/><path d="M16 12H8"/><path d="M13 16H8"/></svg>',
        leaderboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>',
        watch: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="6"/><path d="M12 9v3l2 1"/><path d="m16.1 7.6-.8-4.1A1.5 1.5 0 0 0 13.8 2h-3.6a1.5 1.5 0 0 0-1.5 1.5l-.8 4.1"/><path d="m7.9 16.4.8 4.1A1.5 1.5 0 0 0 10.2 22h3.6a1.5 1.5 0 0 0 1.5-1.5l.8-4.1"/></svg>',
        car: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9L18 10l-2-4H8L6 10l-2.5 1.1C2.7 11.3 2 12.1 2 13v3c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg>',
        jet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2Z"/></svg>',
        art: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.5-3.5a2 2 0 0 0-2.8 0L6 20"/></svg>',
        award: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="8" r="6"/><path d="M15.5 12.9 17 22l-5-3-5 3 1.5-9.1"/></svg>',
        more: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>',
        pause: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>',
        play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><polygon points="6 3 20 12 6 21 6 3"/></svg>'
      };

      const NAV_ITEMS = [
        { id: 'exchange',    group: 'Рынки',           label: 'Биржа',           short: 'Биржа',   icon: ICONS.exchange },
        { id: 'coins',       group: 'Рынки',           label: 'Монеты',          short: 'Монеты',  icon: ICONS.coins },
        { id: 'upgrades',    group: 'Бизнес',          label: 'Улучшения',       short: 'Улучш.',  icon: ICONS.upgrades },
        { id: 'companies',   group: 'Бизнес',          label: 'Компании',        short: 'Бизнес',  icon: ICONS.companies },
        { id: 'employees',   group: 'Бизнес',          label: 'Сотрудники',      short: 'Штат',    icon: ICONS.employees },
        { id: 'investors',   group: 'Бизнес',          label: 'Инвесторы',       short: 'Фонды',   icon: ICONS.investors },
        { id: 'realestate',  group: 'Капитал и жизнь', label: 'Недвижимость',    short: 'Недвиж.', icon: ICONS.realestate },
        { id: 'property',    group: 'Капитал и жизнь', label: 'Имущество',       short: 'Активы',  icon: ICONS.property },
        { id: 'education',   group: 'Капитал и жизнь', label: 'Обучение',        short: 'Учёба',   icon: ICONS.education },
        { id: 'events',      group: 'Капитал и жизнь', label: 'Мероприятия',     short: 'События', icon: ICONS.events },
        { id: 'family',      group: 'Капитал и жизнь', label: 'Семья',           short: 'Семья',   icon: ICONS.family },
        { id: 'taxes',       group: 'Учёт',            label: 'Налоги',          short: 'Налоги',  icon: ICONS.taxes },
        { id: 'leaderboard', group: 'Учёт',            label: 'Рейтинг игроков', short: 'Рейтинг', icon: ICONS.leaderboard }
      ];

      const CATALOG = {
        STARTER_COINS: [
          { ticker: 'BTC',  name: 'Bitcoin',   symbol: '₿', price: 92400.00, vol: 0.0042, supply: 21000000,     vol24h: 36400000000 },
          { ticker: 'ETH',  name: 'Ethereum',  symbol: 'Ξ', price: 3840.00,  vol: 0.0052, supply: 120200000,    vol24h: 16800000000 },
          { ticker: 'SOL',  name: 'Solana',    symbol: '◎', price: 198.50,   vol: 0.0078, supply: 580000000,    vol24h: 4650000000  },
          { ticker: 'BNB',  name: 'BNB',       symbol: '◆', price: 665.00,   vol: 0.0048, supply: 147500000,    vol24h: 1920000000  },
          { ticker: 'XRP',  name: 'XRP',       symbol: '✕', price: 1.8400,   vol: 0.0068, supply: 100000000000, vol24h: 2850000000  },
          { ticker: 'DOGE', name: 'Dogecoin',  symbol: 'Ð', price: 0.2850,   vol: 0.0102, supply: 145000000000, vol24h: 1950000000  },
          { ticker: 'ADA',  name: 'Cardano',   symbol: '₳', price: 0.7840,   vol: 0.0072, supply: 45000000000,  vol24h: 690000000   },
          { ticker: 'AVAX', name: 'Avalanche', symbol: '▲', price: 42.60,    vol: 0.0082, supply: 443000000,    vol24h: 640000000   },
          { ticker: 'TON',  name: 'Toncoin',   symbol: '◈', price: 6.95,     vol: 0.0075, supply: 5100000000,   vol24h: 480000000   },
          { ticker: 'DOT',  name: 'Polkadot',  symbol: '●', price: 8.42,     vol: 0.0074, supply: 1460000000,   vol24h: 310000000   }
        ],

        RANKS: [
          { name: 'Стажёр',                level: 1,  netWorth: 0 },
          { name: 'Младший аналитик',      level: 2,  netWorth: 60000 },
          { name: 'Трейдер',               level: 4,  netWorth: 180000 },
          { name: 'Старший трейдер',       level: 6,  netWorth: 550000 },
          { name: 'Портфельный менеджер',  level: 8,  netWorth: 1800000 },
          { name: 'Руководитель деска',    level: 11, netWorth: 6000000 },
          { name: 'Директор по рынкам',    level: 14, netWorth: 18000000 },
          { name: 'Управляющий партнёр',   level: 17, netWorth: 55000000 },
          { name: 'Финансовый магнат',     level: 20, netWorth: 150000000 },
          { name: 'Архитектор капитала',   level: 24, netWorth: 400000000 },
          { name: 'Миллиардер',            level: 28, netWorth: 1000000000 },
          { name: 'Суверен AURUM',         level: 32, netWorth: 3000000000 }
        ],

        TAX_BRACKETS: [
          { min: 0,         rate: 0.15, label: 'Базовая (до $250 тыс.)' },
          { min: 250000,    rate: 0.18, label: 'Средняя ($250 тыс. – $1.5 млн)' },
          { min: 1500000,   rate: 0.21, label: 'Повышенная ($1.5 млн – $10 млн)' },
          { min: 10000000,  rate: 0.25, label: 'Корпоративная ($10 млн – $60 млн)' },
          { min: 60000000,  rate: 0.29, label: 'Институциональная ($60 млн – $300 млн)' },
          { min: 300000000, rate: 0.33, label: 'Суверенная (свыше $300 млн)' }
        ],

        UPGRADES: [
          { id: 'order_opt',    name: 'Оптимизация ордеров',       desc: 'Снижает биржевую комиссию на всех сделках покупки и продажи.', baseCost: 12000, mult: 2.35, max: 8,  effectLabel: (l) => `−${l * 7}% к комиссии`,          stepLabel: '−7% к комиссии' },
          { id: 'algo_route',   name: 'Алгоритмический роутинг',   desc: 'Увеличивает общий пассивный доход от всех бизнес-потоков.',     baseCost: 22000, mult: 2.25, max: 10, effectLabel: (l) => `+${l * 12}% к пассив. доходу`,   stepLabel: '+12% пассив. доход' },
          { id: 'corp_infra',   name: 'Инфраструктура компаний',   desc: 'Повышает операционную доходность каждой купленной компании.',    baseCost: 28000, mult: 2.30, max: 10, effectLabel: (l) => `+${l * 15}% к доходу компаний`,  stepLabel: '+15% доход компаний' },
          { id: 'staff_train',  name: 'Корпоративное обучение',    desc: 'Усиливает вклад и прямой доход всех нанятых сотрудников.',      baseCost: 34000, mult: 2.35, max: 8,  effectLabel: (l) => `+${l * 15}% к отд. сотрудников`, stepLabel: '+15% эффект штата' },
          { id: 'tax_struct',   name: 'Налоговое структурирование', desc: 'Легально уменьшает эффективную ставку налога на прибыль.',      baseCost: 45000, mult: 2.65, max: 6,  effectLabel: (l) => `−${(l * 1.0).toFixed(1)} п.п.`,  stepLabel: '−1.0 п.п. налога' },
          { id: 'xp_terminal',  name: 'Аналитический терминал',    desc: 'Ускоряет накопление опыта за сделки и управленческие действия.', baseCost: 15000, mult: 2.20, max: 8,  effectLabel: (l) => `+${l * 20}% к опыту`,            stepLabel: '+20% опыта' },
          { id: 'hr_expand',    name: 'Расширение офисов',         desc: 'Открывает дополнительные рабочие места для сотрудников.',       baseCost: 18000, mult: 2.15, max: 10, effectLabel: (l) => `+${l * 2} мест в штате`,         stepLabel: '+2 места в штате' },
          { id: 'loyalty_prog', name: 'Программа лояльности',      desc: 'Увеличивает размер ежедневных наград за серию входов.',         baseCost: 14000, mult: 2.50, max: 6,  effectLabel: (l) => `+${l * 25}% к награде дня`,      stepLabel: '+25% к награде дня' },
          { id: 'estate_mgmt',  name: 'Управление недвижимостью',  desc: 'Повышает арендную доходность всех сдаваемых объектов.',         baseCost: 65000, mult: 2.35, max: 8,  effectLabel: (l) => `+${l * 14}% к аренде`,           stepLabel: '+14% к аренде' },
          { id: 'edu_mentor',   name: 'Персональные наставники',   desc: 'Ускоряет прохождение всех образовательных программ.',           baseCost: 26000, mult: 2.30, max: 6,  effectLabel: (l) => `+${l * 18}% к скорости учёбы`,   stepLabel: '+18% скорость учёбы' }
        ],

        COMPANIES: [
          { id: 'mining_node',    name: 'Микро-майнинг узел',       desc: 'Компактная вычислительная стойка с предсказуемой доходностью.', baseCost: 10000,     income: 11,     staff: 1,  reqLevel: 1 },
          { id: 'research',       name: 'Аналитический бюллетень',  desc: 'Подписное издание с обзорами рынков и деривативов.',            baseCost: 36000,     income: 36,     staff: 2,  reqLevel: 1 },
          { id: 'otc_desk',       name: 'OTC-брокерский деск',      desc: 'Внебиржевое исполнение крупных заявок для частных клиентов.',    baseCost: 125000,    income: 115,    staff: 2,  reqLevel: 2 },
          { id: 'validator',      name: 'Стейкинг-валидатор',       desc: 'Собственные узлы валидации в ведущих PoS-сетях.',                baseCost: 420000,    income: 350,    staff: 3,  reqLevel: 4 },
          { id: 'custodian',      name: 'Крипто-кастодиан',         desc: 'Холодное хранение и страхование цифровых активов.',              baseCost: 1450000,   income: 1100,   staff: 4,  reqLevel: 6 },
          { id: 'mm_fund',        name: 'Маркет-мейкинг фонд',      desc: 'Поставка ликвидности и заработок на рыночном спреде.',           baseCost: 4800000,   income: 3300,   staff: 5,  reqLevel: 9 },
          { id: 'clearing',       name: 'Клиринговая палата',       desc: 'Расчётно-клиринговый центр между торговыми площадками.',         baseCost: 16000000,  income: 10200,  staff: 6,  reqLevel: 12 },
          { id: 'private_bank',   name: 'Частный цифровой банк',    desc: 'Лицензированная структура управления крупным капиталом.',        baseCost: 55000000,  income: 32000,  staff: 8,  reqLevel: 16 },
          { id: 'global_ex',      name: 'Глобальная криптобиржа',   desc: 'Международная торговая площадка с миллиардным оборотом.',        baseCost: 190000000, income: 102000, staff: 10, reqLevel: 20, reqEdu: 'mba' },
          { id: 'sovereign_hold', name: 'Суверенный инвестхолдинг', desc: 'Транснациональная империя управления активами и инфраструктурой.', baseCost: 680000000, income: 340000, staff: 14, reqLevel: 25, reqEdu: 'aurum_acad' }
        ],

        EMPLOYEES: [
          { id: 'jr_analyst',  name: 'Младший аналитик',         role: 'Доход + опыт',       desc: 'Приносит стабильный доход и ускоряет накопление опыта.',             hireCost: 7500,   salary: 5,   directIncome: 12,  companyMult: 0,    rentMult: 0,    taxRed: 0,     feeRed: 0,    xpMult: 0.03, prestige: 0,  max: 25, reqLevel: 1 },
          { id: 'ops_manager', name: 'Операционный менеджер',    role: 'Эффект. компаний',   desc: 'Оптимизирует процессы и повышает выручку всех компаний.',            hireCost: 32000,  salary: 16,  directIncome: 6,   companyMult: 0.08, rentMult: 0,    taxRed: 0,     feeRed: 0,    xpMult: 0,    prestige: 0,  max: 15, reqLevel: 2 },
          { id: 'quant_dev',   name: 'Квант-разработчик',        role: 'Алгоритмы',          desc: 'Разрабатывает модели арбитража и усиливает бизнес-направления.',     hireCost: 110000, salary: 48,  directIncome: 115, companyMult: 0.04, rentMult: 0,    taxRed: 0,     feeRed: 0,    xpMult: 0.04, prestige: 0,  max: 15, reqLevel: 4 },
          { id: 'compliance',  name: 'Комплаенс-офицер',         role: 'Снижение комиссий',  desc: 'Снижает торговые комиссии за счёт прямого доступа к ликвидности.',   hireCost: 145000, salary: 42,  directIncome: 0,   companyMult: 0,    rentMult: 0,    taxRed: 0,     feeRed: 0.09, xpMult: 0.02, prestige: 5,  max: 5,  reqLevel: 4 },
          { id: 'tax_lawyer',  name: 'Налоговый юрист',          role: 'Налоговая защита',   desc: 'Снижает эффективную налоговую ставку на 1.2 п.п. за специалиста.',   hireCost: 190000, salary: 60,  directIncome: 0,   companyMult: 0,    rentMult: 0,    taxRed: 0.012, feeRed: 0,    xpMult: 0,    prestige: 5,  max: 4,  reqLevel: 5 },
          { id: 'estate_dir',  name: 'Управляющий объектами',    role: 'Недвижимость',       desc: 'Повышает заполняемость и арендную ставку всей недвижимости.',        hireCost: 280000, salary: 85,  directIncome: 0,   companyMult: 0,    rentMult: 0.10, taxRed: 0,     feeRed: 0,    xpMult: 0,    prestige: 10, max: 8,  reqLevel: 6 },
          { id: 'pr_director', name: 'PR-директор',              role: 'Репутация и бренд',  desc: 'Укрепляет личный престиж и повышает выручку компаний.',              hireCost: 450000, salary: 130, directIncome: 40,  companyMult: 0.06, rentMult: 0,    taxRed: 0,     feeRed: 0,    xpMult: 0.03, prestige: 45, max: 6,  reqLevel: 8 },
          { id: 'cso',         name: 'Директор стратегии',       role: 'Масштабирование',    desc: 'Высокий прямой вклад и заметный рост доходности всех компаний.',     hireCost: 780000, salary: 240, directIncome: 620, companyMult: 0.12, rentMult: 0,    taxRed: 0,     feeRed: 0,    xpMult: 0.06, prestige: 25, max: 10, reqLevel: 10 }
        ],

        INVESTORS: [
          { id: 'angel_m',   name: 'Частный ангел А. Морозов',   tier: 'Seed',      desc: 'Стартовый капитал в обмен на небольшую долю пассивной прибыли.',        capital: 40000,     equity: 0.05, buyout: 80000,     companyMult: 0,    feeRed: 0,    req: { level: 1, trades: 3 } },
          { id: 'sever_fo',  name: 'Семейный офис «Север»',      tier: 'Private',   desc: 'Долгосрочное финансирование для расширения бизнес-портфеля.',           capital: 180000,    equity: 0.06, buyout: 360000,    companyMult: 0.04, feeRed: 0,    req: { level: 3, companies: 2 } },
          { id: 'kontur_v',  name: 'Венчурное бюро «Контур»',    tier: 'Series A',  desc: 'Капитал и управленческая экспертиза для ускорения выручки компаний.',   capital: 750000,    equity: 0.08, buyout: 1550000,   companyMult: 0.10, feeRed: 0,    req: { level: 5, netWorth: 450000, prestige: 30 } },
          { id: 'meridian',  name: 'Синдикат «Меридиан»',        tier: 'Series B',  desc: 'Крупный транш и льготные условия по биржевым комиссиям.',               capital: 2800000,   equity: 0.10, buyout: 6000000,   companyMult: 0.05, feeRed: 0.10, req: { level: 8, netWorth: 2000000, prestige: 120 } },
          { id: 'bastion',   name: 'Институционал «Бастион»',    tier: 'Growth',    desc: 'Существенные вливания капитала и доступ к крупным контрагентам.',       capital: 12000000,  equity: 0.11, buyout: 26500000,  companyMult: 0.15, feeRed: 0,    req: { level: 12, netWorth: 9000000, prestige: 350 } },
          { id: 'olymp',     name: 'Суверенный альянс «Олимп»',  tier: 'Strategic', desc: 'Стратегическое партнёрство высшего уровня для глобальной экспансии.',   capital: 48000000,  equity: 0.12, buyout: 108000000, companyMult: 0.20, feeRed: 0.08, req: { level: 16, netWorth: 38000000, prestige: 900 } },
          { id: 'aegis_sov', name: 'Глобальный фонд «Эгида»',    tier: 'Sovereign', desc: 'Международный консорциум для финансирования миллиардных проектов.',     capital: 180000000, equity: 0.13, buyout: 420000000, companyMult: 0.25, feeRed: 0.10, req: { level: 21, netWorth: 150000000, prestige: 2200, edu: 'mba' } }
        ],

        REAL_ESTATE: [
          { id: 'studio',         name: 'Студия в деловом квартале',  type: 'res', location: 'Центр города',     price: 140000,    rent: 95,     upkeep: 14,    prestige: 20,   childCap: 1, happyFloor: 40, reqLevel: 1,  desc: 'Компактное жильё с ликвидной арендой и базовым комфортом.' },
          { id: 'apartments',     name: 'Апартаменты бизнес-класса',  type: 'res', location: 'Набережная',       price: 480000,    rent: 310,    upkeep: 42,    prestige: 55,   childCap: 2, happyFloor: 50, reqLevel: 3,  desc: 'Просторные апартаменты с панорамным остеклением и консьержем.' },
          { id: 'townhouse',      name: 'Таунхаус в закрытом парке',  type: 'res', location: 'Тихий пригород',   price: 1350000,   rent: 820,    upkeep: 110,   prestige: 120,  childCap: 3, happyFloor: 60, reqLevel: 5,  desc: 'Трёхуровневый дом с собственным садом для комфортной жизни семьи.' },
          { id: 'office_floor',   name: 'Офисный этаж класса А',      type: 'com', location: 'Финансовый сити',  price: 3200000,   rent: 2250,   upkeep: 280,   prestige: 160,  childCap: 0, happyFloor: 0,  reqLevel: 6,  desc: 'Коммерческая площадь, сданная в долгосрочную аренду финтех-командам.' },
          { id: 'penthouse',      name: 'Пентхаус с террасой',        type: 'res', location: 'Дубай / Марина',   price: 7500000,   rent: 4400,   upkeep: 580,   prestige: 340,  childCap: 4, happyFloor: 70, reqLevel: 9,  desc: 'Двухуровневая резиденция на верхнем этаже с приватным бассейном.' },
          { id: 'villa',          name: 'Вилла на побережье',         type: 'res', location: 'Лазурный берег',   price: 22000000,  rent: 12200,  upkeep: 1550,  prestige: 750,  childCap: 5, happyFloor: 80, reqLevel: 12, desc: 'Приватное поместье с причалом, виноградником и видом на море.' },
          { id: 'boutique_mall',  name: 'Торговая галерея «Пассаж»',  type: 'com', location: 'Милан',            price: 68000000,  rent: 44000,  upkeep: 5200,  prestige: 1300, childCap: 0, happyFloor: 0,  reqLevel: 15, desc: 'Премиальный торговый комплекс с флагманскими бутиками.' },
          { id: 'aurum_tower',    name: 'Небоскрёб AURUM Tower',      type: 'com', location: 'Сингапур',         price: 260000000, rent: 165000, upkeep: 18500, prestige: 3200, childCap: 0, happyFloor: 0,  reqLevel: 19, desc: '80-этажная доминанта финансового центра с максимальной арендой.' },
          { id: 'private_island', name: 'Частный остров «Аурелия»',   type: 'res', location: 'Сейшелы',          price: 520000000, rent: 260000, upkeep: 32000, prestige: 6000, childCap: 6, happyFloor: 90, reqLevel: 23, desc: 'Автономный архипелаг с взлётной полосой и семейной резиденцией.' }
        ],

        PROPERTY: [
          { id: 'chrono_watch',   name: 'Швейцарский хронограф',        cat: 'watches',  price: 24000,     upkeep: 0,     prestige: 12,   resaleBase: 0.90, appreciates: true,  reqLevel: 1,  bonus: { xpMult: 0.03 },      bonusLabel: '+3% к опыту',             desc: 'Мануфактурная механика в корпусе из сатинированной стали.' },
          { id: 'gold_tourb',     name: 'Золотой турбийон',             cat: 'watches',  price: 290000,    upkeep: 0,     prestige: 65,   resaleBase: 0.94, appreciates: true,  reqLevel: 4,  bonus: { companyMult: 0.03 }, bonusLabel: '+3% к доходу компаний',   desc: 'Лимитированная серия из 25 экземпляров. Растёт в цене с годами.' },
          { id: 'gold_bullion',   name: 'Резерв золотых слитков',       cat: 'watches',  price: 1250000,   upkeep: 45,    prestige: 145,  resaleBase: 0.97, appreciates: true,  reqLevel: 6,  bonus: { feeRed: 0.03, companyMult: 0.02 }, bonusLabel: '−3% ком., +2% компании', desc: 'Сертифицированные слитки 999,9 пробы в частном швейцарском сейфе.' },
          { id: 'diamond_set',    name: 'Коллекция редких алмазов',     cat: 'watches',  price: 3800000,   upkeep: 120,   prestige: 280,  resaleBase: 0.95, appreciates: true,  reqLevel: 9,  bonus: { companyMult: 0.05 }, bonusLabel: '+5% к доходу компаний',   desc: 'Инвестиционные камни высшей чистоты в банковском хранилище.' },
          { id: 'exec_sedan',     name: 'Бизнес-седан S-класса',        cat: 'cars',     price: 165000,    upkeep: 18,    prestige: 35,   resaleBase: 0.78, appreciates: false, reqLevel: 2,  bonus: { xpMult: 0.05 },      bonusLabel: '+5% к опыту',             desc: 'Представительский автомобиль для деловых встреч и переговоров.' },
          { id: 'lux_suv',        name: 'Флагманский внедорожник',      cat: 'cars',     price: 340000,    upkeep: 32,    prestige: 60,   resaleBase: 0.80, appreciates: false, reqLevel: 3,  bonus: { rentMult: 0.04, xpMult: 0.02 }, bonusLabel: '+4% аренда, +2% XP', desc: 'Тихий салон из полуанилиновой кожи и уверенность на любом маршруте.' },
          { id: 'gt_coupe',       name: 'Спорткупе Gran Turismo',       cat: 'cars',     price: 620000,    upkeep: 55,    prestige: 95,   resaleBase: 0.80, appreciates: false, reqLevel: 5,  bonus: { companyMult: 0.04 }, bonusLabel: '+4% к доходу компаний',   desc: 'Атмосферный V12 и ручная отделка салона.' },
          { id: 'hypercar',       name: 'Лимитированный гиперкар',      cat: 'cars',     price: 4600000,   upkeep: 260,   prestige: 320,  resaleBase: 0.88, appreciates: true,  reqLevel: 10, bonus: { xpMult: 0.08 },      bonusLabel: '+8% к опыту',             desc: 'Карбоновый монокок, коллекционный статус и мгновенное внимание.' },
          { id: 'vip_heli',       name: 'Деловой вертолёт',             cat: 'aviation', price: 9500000,   upkeep: 650,   prestige: 480,  resaleBase: 0.80, appreciates: false, reqLevel: 11, bonus: { rentMult: 0.08 },    bonusLabel: '+8% к аренде',            desc: 'Быстрый трансфер между офисами, объектами и резиденциями.' },
          { id: 'sailing_yacht',  name: 'Круизная яхта 42 метра',       cat: 'aviation', price: 24000000,  upkeep: 1450,  prestige: 860,  resaleBase: 0.83, appreciates: false, reqLevel: 13, bonus: { xpMult: 0.09, companyMult: 0.06 }, bonusLabel: '+6% комп., +9% XP', desc: 'Изящное судно для закрытых переговоров и семейных круизов.' },
          { id: 'private_jet',    name: 'Дальнемагистральный джет',     cat: 'aviation', price: 64000000,  upkeep: 3400,  prestige: 1450, resaleBase: 0.82, appreciates: false, reqLevel: 15, bonus: { companyMult: 0.12, feeRed: 0.05 }, bonusLabel: '+12% компании, −5% ком.', desc: 'Межконтинентальные перелёты на саммиты и закрытые сделки.' },
          { id: 'superyacht',     name: 'Суперъяхта 95 метров',         cat: 'aviation', price: 185000000, upkeep: 9500,  prestige: 3200, resaleBase: 0.82, appreciates: false, reqLevel: 19, bonus: { companyMult: 0.16, xpMult: 0.12 }, bonusLabel: '+16% компании, +12% XP', desc: 'Пять палуб, вертолётная площадка и собственный экипаж.' },
          { id: 'wine_cellar',    name: 'Винный погреб Grand Cru',      cat: 'art',      price: 420000,    upkeep: 15,    prestige: 75,   resaleBase: 0.93, appreciates: true,  reqLevel: 4,  bonus: { xpMult: 0.04 },      bonusLabel: '+4% к опыту',             desc: 'Редкие винтажи Бордо и Бургундии с высокой сохранностью капитала.' },
          { id: 'marble_statue',  name: 'Античная мраморная скульптура', cat: 'art',     price: 2400000,   upkeep: 70,    prestige: 210,  resaleBase: 0.95, appreciates: true,  reqLevel: 8,  bonus: { rentMult: 0.06, xpMult: 0.04 }, bonusLabel: '+6% аренда, +4% XP', desc: 'Аукционный шедевр классической эпохи с безупречным провенансом.' },
          { id: 'modern_art',     name: 'Полотно мастера модернизма',   cat: 'art',      price: 18500000,  upkeep: 240,   prestige: 820,  resaleBase: 0.96, appreciates: true,  reqLevel: 13, bonus: { rentMult: 0.10, companyMult: 0.05 }, bonusLabel: '+10% аренда, +5% комп.', desc: 'Музейный экспонат с устойчивым ростом аукционной оценки.' },
          { id: 'imperial_vault', name: 'Частное собрание искусства',   cat: 'art',      price: 320000000, upkeep: 2800,  prestige: 4800, resaleBase: 0.97, appreciates: true,  reqLevel: 22, bonus: { companyMult: 0.20, feeRed: 0.06 }, bonusLabel: '+20% компании, −6% ком.', desc: 'Коллекция мирового уровня, увековечивающая имя вашей династии.' }
        ],

        EDUCATION: [
          { id: 'ta_basics',    name: 'Основы рыночного анализа',     degree: 'Сертификат',   cat: 'finance',  cost: 12000,   durationSec: 45,  reqLevel: 1,  reqEdu: null,          prestige: 15,  xp: 120,  bonus: { feeRed: 0.06, xpMult: 0.08 },            bonusLabel: '−6% комиссии, +8% опыта',          desc: 'Структура стакана, риск-менеджмент, циклы ликвидности и дисциплина сделок.' },
          { id: 'fin_mgmt',     name: 'Корпоративные финансы',        degree: 'Курс',         cat: 'business', cost: 42000,   durationSec: 75,  reqLevel: 2,  reqEdu: null,          prestige: 30,  xp: 220,  bonus: { companyMult: 0.10, staffMult: 0.06 },    bonusLabel: '+10% компании, +6% штат',          desc: 'Управление денежными потоками, оценка бизнеса и оптимизация затрат.' },
          { id: 'blockchain',   name: 'Архитектура блокчейн-сетей',   degree: 'Сертификат',   cat: 'tech',     cost: 95000,   durationSec: 100, reqLevel: 3,  reqEdu: 'ta_basics',   prestige: 45,  xp: 320,  bonus: { passiveMult: 0.08, feeRed: 0.05 },       bonusLabel: '+8% пассив. доход, −5% ком.',      desc: 'Криптоэкономика, механизмы консенсуса, токеномика и безопасность протоколов.' },
          { id: 'tax_law',      name: 'Международное налоговое право', degree: 'Диплом',      cat: 'business', cost: 210000,  durationSec: 130, reqLevel: 5,  reqEdu: 'fin_mgmt',    prestige: 75,  xp: 480,  bonus: { taxRed: 0.02 },                          bonusLabel: '−2.0 п.п. налоговой ставки',       desc: 'Законное структурирование холдингов, трастов и трансграничных активов.' },
          { id: 're_dev',       name: 'Девелопмент и недвижимость',   degree: 'Диплом',       cat: 'business', cost: 340000,  durationSec: 150, reqLevel: 6,  reqEdu: 'fin_mgmt',    prestige: 95,  xp: 600,  bonus: { rentMult: 0.22 },                        bonusLabel: '+22% к арендному доходу',          desc: 'Оценка коммерческих объектов, реновация и максимизация доходности.' },
          { id: 'cfa',          name: 'Квалификация CFA Charter',     degree: 'Степень CFA',  cat: 'finance',  cost: 520000,  durationSec: 190, reqLevel: 7,  reqEdu: 'ta_basics',   prestige: 160, xp: 850,  bonus: { feeRed: 0.10, companyMult: 0.12 },       bonusLabel: '−10% комиссии, +12% компании',     desc: 'Золотой стандарт портфельного управления и институциональной аналитики.' },
          { id: 'ai_quant',     name: 'ИИ и алгоритмический трейдинг', degree: 'Магистр',     cat: 'tech',     cost: 980000,  durationSec: 220, reqLevel: 9,  reqEdu: 'blockchain',  prestige: 220, xp: 1150, bonus: { passiveMult: 0.15, xpMult: 0.15 },       bonusLabel: '+15% пассив. доход, +15% XP',      desc: 'Машинное обучение, высокочастотные стратегии и статистический арбитраж.' },
          { id: 'mba',          name: 'Executive MBA',                degree: 'MBA',          cat: 'business', cost: 1650000, durationSec: 260, reqLevel: 11, reqEdu: 'tax_law',     prestige: 360, xp: 1600, bonus: { companyMult: 0.22, staffMult: 0.18 },    bonusLabel: '+22% компании, +18% штат',         desc: 'Стратегическое лидерство. Открывает доступ к Глобальной криптобирже и фонду «Эгида».' },
          { id: 'phd_quant',    name: 'PhD: Количественные финансы',  degree: 'Доктор наук',  cat: 'finance',  cost: 3800000, durationSec: 320, reqLevel: 14, reqEdu: 'cfa',         prestige: 600, xp: 2600, bonus: { passiveMult: 0.20, taxRed: 0.015, feeRed: 0.08 }, bonusLabel: '+20% доход, −1.5 п.п. налог, −8% ком.', desc: 'Фундаментальные исследования макроэкономики и моделей управления риском.' },
          { id: 'aurum_acad',   name: 'Академия суверенов AURUM',     degree: 'Почётный член', cat: 'tech',    cost: 9500000, durationSec: 400, reqLevel: 18, reqEdu: 'mba',         prestige: 1200, xp: 4500, bonus: { companyMult: 0.30, rentMult: 0.25, xpMult: 0.25 }, bonusLabel: '+30% комп., +25% аренда, +25% XP', desc: 'Высшая программа управления династийным капиталом. Открывает Суверенный холдинг.' }
        ],

        EVENTS: [
          { id: 'meetup',       name: 'Локальный крипто-митап',        cat: 'Нетворкинг',   location: 'Коворкинг-хаб', cost: 6500,     cooldownSec: 75,  reqLevel: 1,  reqPrestige: 0,    reqEdu: null,  xp: 90,   prestige: 10,  buff: { label: '+15% к доходу', durationSec: 120, passiveMult: 0.15 },                        dealChance: 0.30, dealRange: [0.6, 1.4],  insightChance: 0.35, desc: 'Неформальная встреча частных трейдеров, обмен идеями и свежими слухами.' },
          { id: 'biz_dinner',   name: 'Закрытый бизнес-ужин',          cat: 'Клуб',         location: 'Ресторан «V»',  cost: 28000,    cooldownSec: 110, reqLevel: 2,  reqPrestige: 15,   reqEdu: null,  xp: 210,  prestige: 28,  buff: { label: '+22% к доходу, +15% XP', durationSec: 150, passiveMult: 0.22, xpMult: 0.15 }, dealChance: 0.35, dealRange: [0.7, 1.5],  insightChance: 0.40, desc: 'Камерный ужин с основателями компаний и частными инвесторами.' },
          { id: 'fintech_forum', name: 'Международный финтех-форум',   cat: 'Конференция',  location: 'Цюрих',         cost: 95000,    cooldownSec: 150, reqLevel: 4,  reqPrestige: 50,   reqEdu: null,  xp: 420,  prestige: 65,  buff: { label: '−30% к комиссии', durationSec: 180, feeRed: 0.30 },                           dealChance: 0.38, dealRange: [0.6, 1.6],  insightChance: 0.50, desc: 'Выступления глав бирж, переговоры о ликвидности и рыночные инсайды.' },
          { id: 'charity_gala', name: 'Благотворительный гала-вечер',  cat: 'Светское',     location: 'Вена',          cost: 280000,   cooldownSec: 180, reqLevel: 6,  reqPrestige: 130,  reqEdu: null,  xp: 750,  prestige: 150, buff: { label: '+30% к доходу, +25% XP', durationSec: 200, passiveMult: 0.30, xpMult: 0.25 }, dealChance: 0.28, dealRange: [0.5, 1.4],  insightChance: 0.35, desc: 'Укрепляет общественную репутацию и радует вашу семью (+15% счастья).' },
          { id: 'art_auction',  name: 'Закрытый аукцион искусства',    cat: 'Культура',     location: 'Лондон',        cost: 720000,   cooldownSec: 210, reqLevel: 9,  reqPrestige: 280,  reqEdu: null,  xp: 1200, prestige: 260, buff: { label: '+35% к аренде', durationSec: 220, rentMult: 0.35 },                           dealChance: 0.42, dealRange: [0.7, 1.75], insightChance: 0.40, desc: 'Встреча с крупнейшими коллекционерами и владельцами элитной недвижимости.' },
          { id: 'monaco_reg',   name: 'Яхтенная регата в Монако',      cat: 'Светское',     location: 'Монте-Карло',   cost: 1900000,  cooldownSec: 240, reqLevel: 12, reqPrestige: 600,  reqEdu: null,  xp: 2100, prestige: 480, buff: { label: '+40% к доходу, −25% ком.', durationSec: 240, passiveMult: 0.40, feeRed: 0.25 }, dealChance: 0.42, dealRange: [0.7, 1.8], insightChance: 0.50, desc: 'Неделя переговоров на борту суперъяхт среди европейской элиты.' },
          { id: 'davos_summit', name: 'Мировой экономический саммит',  cat: 'Саммит',       location: 'Давос',         cost: 5500000,  cooldownSec: 300, reqLevel: 15, reqPrestige: 1200, reqEdu: 'cfa', xp: 3800, prestige: 950, buff: { label: '+55% к доходу, +40% XP', durationSec: 270, passiveMult: 0.55, xpMult: 0.40 }, dealChance: 0.45, dealRange: [0.8, 1.9],  insightChance: 0.65, desc: 'Прямой диалог с руководителями суверенных фондов и регуляторов.' },
          { id: 'aurum_ball',   name: 'Бал суверенов AURUM',           cat: 'Эксклюзив',    location: 'Женева',        cost: 16000000, cooldownSec: 360, reqLevel: 19, reqPrestige: 2800, reqEdu: 'mba', xp: 7500, prestige: 2200, buff: { label: '+75% доход, +40% аренда', durationSec: 300, passiveMult: 0.75, rentMult: 0.40, feeRed: 0.30 }, dealChance: 0.50, dealRange: [0.85, 2.0], insightChance: 0.75, desc: 'Главное ежегодное событие закрытого клуба миллиардеров AURUM.' }
        ],

        PARTNERS: [
          { id: 'elena',     gender: 'female', age: 26, city: 'Москва',          trait: 'Рациональность',     name: 'Елена Соколова',     role: 'Финансовый аналитик',        reqLevel: 1,  reqPrestige: 0,   upkeep: 12,  bonus: { feeRed: 0.08, xpMult: 0.08 },                   bonusLabel: '−8% комиссии, +8% опыта',              desc: 'Внимательна к деталям, разделяет интерес к рынкам и системному росту.' },
          { id: 'artem',     gender: 'male',   age: 28, city: 'Санкт-Петербург', trait: 'Чувство формы',      name: 'Артём Волков',       role: 'Архитектор',                 reqLevel: 1,  reqPrestige: 0,   upkeep: 14,  bonus: { rentMult: 0.16, xpMult: 0.05 },                 bonusLabel: '+16% к аренде, +5% опыта',             desc: 'Проектирует частные резиденции и умеет раскрывать потенциал недвижимости.' },
          { id: 'alina',     gender: 'female', age: 25, city: 'Санкт-Петербург', trait: 'Эстетика и фокус',   name: 'Алина Морозова',     role: 'Продуктовый дизайнер',       reqLevel: 1,  reqPrestige: 0,   upkeep: 10,  bonus: { xpMult: 0.10, staffMult: 0.06 },                bonusLabel: '+10% опыта, +6% к штату',              desc: 'Превращает сложные идеи в понятные продукты и поддерживает в новых начинаниях.' },
          { id: 'kirill',    gender: 'male',   age: 29, city: 'Москва',          trait: 'Гостеприимство',     name: 'Кирилл Романов',     role: 'Ресторатор и сомелье',       reqLevel: 1,  reqPrestige: 0,   upkeep: 15,  bonus: { prestige: 45, xpMult: 0.08 },                   bonusLabel: '+45 ★, +8% опыта',                     desc: 'Знает толк в высокой кухне, редких винах и умеет располагать к себе людей.' },
          { id: 'mei',       gender: 'female', age: 27, city: 'Сингапур',        trait: 'Математика и риск',  name: 'Мия Чен',            role: 'Квант-исследователь',        reqLevel: 3,  reqPrestige: 35,  upkeep: 26,  bonus: { feeRed: 0.10, passiveMult: 0.06 },              bonusLabel: '−10% комиссии, +6% доход',             desc: 'Строит математические модели ликвидности и спокойно относится к волатильности.' },
          { id: 'sofia',     gender: 'female', age: 28, city: 'Париж',           trait: 'Тонкий вкус',        name: 'София Лебедева',     role: 'Арт-куратор',                reqLevel: 3,  reqPrestige: 40,  upkeep: 28,  bonus: { prestige: 120, xpMult: 0.14 },                  bonusLabel: '+120 ★, +14% опыта',                   desc: 'Открывает двери в культурные круги, галереи и закрытые приёмы.' },
          { id: 'timur',     gender: 'male',   age: 30, city: 'Дубай',           trait: 'Скорость решений',   name: 'Тимур Ахметов',      role: 'Инвестиционный брокер',      reqLevel: 3,  reqPrestige: 50,  upkeep: 30,  bonus: { feeRed: 0.11, companyMult: 0.05 },              bonusLabel: '−11% комиссии, +5% компании',          desc: 'Видит перспективные сделки раньше рынка и любит динамичный ритм жизни.' },
          { id: 'daniil',    gender: 'male',   age: 32, city: 'Берлин',          trait: 'Стратегический ум',  name: 'Даниил Орлов',       role: 'Венчурный партнёр',          reqLevel: 4,  reqPrestige: 80,  upkeep: 45,  bonus: { companyMult: 0.14 },                            bonusLabel: '+14% к доходу компаний',               desc: 'Сильный стратег с опытом масштабирования технологических компаний.' },
          { id: 'victoria',  gender: 'female', age: 31, city: 'Лондон',          trait: 'Безупречность',      name: 'Виктория Громова',   role: 'Международный юрист',        reqLevel: 5,  reqPrestige: 140, upkeep: 60,  bonus: { taxRed: 0.02, companyMult: 0.06 },              bonusLabel: '−2.0 п.п. налога, +6% компании',       desc: 'Защищает семейный капитал и помогает выстраивать безупречные структуры.' },
          { id: 'maxim',     gender: 'male',   age: 33, city: 'Амстердам',       trait: 'Инноватор',          name: 'Максим Кравцов',     role: 'Технологический лидер',      reqLevel: 6,  reqPrestige: 200, upkeep: 75,  bonus: { passiveMult: 0.12, staffMult: 0.12 },           bonusLabel: '+12% пассив. доход, +12% штат',        desc: 'Вдохновляет команду и внедряет передовые инженерные решения.' },
          { id: 'kamilla',   gender: 'female', age: 29, city: 'Милан',           trait: 'Светские связи',     name: 'Камилла Белова',     role: 'Глава модного дома',         reqLevel: 7,  reqPrestige: 260, upkeep: 95,  bonus: { prestige: 280, companyMult: 0.10 },             bonusLabel: '+280 ★, +10% компании',                desc: 'Создала узнаваемый европейский бренд и уверенно чувствует себя на любых приёмах.' },
          { id: 'roman',     gender: 'male',   age: 35, city: 'Лондон',          trait: 'Масштаб и надёжность', name: 'Роман Захаров',    role: 'Девелопер недвижимости',     reqLevel: 7,  reqPrestige: 280, upkeep: 105, bonus: { rentMult: 0.24, prestige: 220 },                bonusLabel: '+24% к аренде, +220 ★',                desc: 'Возводит кварталы премиум-класса и превращает недвижимость в генератор дохода.' },
          { id: 'diana',     gender: 'female', age: 32, city: 'Женева',          trait: 'Глобальный капитал', name: 'Диана Воронова',     role: 'Управляющая хедж-фондом',    reqLevel: 10, reqPrestige: 550, upkeep: 180, bonus: { passiveMult: 0.16, taxRed: 0.015, prestige: 420 }, bonusLabel: '+16% доход, −1.5 п.п. налог, +420 ★', desc: 'Управляет институциональными портфелями и ценит партнёрство на равных.' },
          { id: 'alexander', gender: 'male',   age: 36, city: 'Цюрих',           trait: 'Династийный траст',  name: 'Александр Соболев',  role: 'Частный банкир',             reqLevel: 11, reqPrestige: 650, upkeep: 210, bonus: { companyMult: 0.18, taxRed: 0.02, prestige: 480 },  bonusLabel: '+18% комп., −2.0 п.п. налог, +480 ★', desc: 'Хранитель традиций швейцарского банкинга с безупречной репутацией.' },
          { id: 'aurora',    gender: 'female', age: 34, city: 'Вена',            trait: 'Высший круг',        name: 'Аврора Демидова',    role: 'Дипломат и меценат',         reqLevel: 13, reqPrestige: 950, upkeep: 320, bonus: { prestige: 750, passiveMult: 0.18, taxRed: 0.02 },  bonusLabel: '+18% доход, −2.0 п.п. налог, +750 ★', desc: 'Курирует международные фонды и объединяет вокруг себя лидеров эпохи.' },
          { id: 'leonid',    gender: 'male',   age: 38, city: 'Монако',          trait: 'Стратегия и размах', name: 'Леонид Корнилов',    role: 'Глава авиахолдинга',         reqLevel: 13, reqPrestige: 950, upkeep: 340, bonus: { prestige: 720, companyMult: 0.22, feeRed: 0.10 },  bonusLabel: '+22% комп., −10% ком., +720 ★',       desc: 'Привык мыслить континентами, ценит свободу, преданность и амбициозные цели.' }
        ],

        WEDDINGS: [
          { id: 'civil',  name: 'Камерная церемония',      cost: 45000,   prestige: 35,   xp: 220,  desc: 'Уютная регистрация и ужин в кругу самых близких.' },
          { id: 'estate', name: 'Торжество в усадьбе',     cost: 240000,  prestige: 120,  xp: 550,  desc: 'Исторический особняк, живой оркестр и 80 гостей.' },
          { id: 'lake',   name: 'Вилла на озере Комо',     cost: 1400000, prestige: 420,  xp: 1400, desc: 'Трёхдневный приём на берегу озера с частным трансфером.' },
          { id: 'royal',  name: 'Королевский приём AURUM', cost: 6800000, prestige: 1400, xp: 3500, desc: 'Легендарное событие, о котором пишут мировые издания.' }
        ],

        FAMILY_ACTIONS: [
          { id: 'evening', name: 'Совместный вечер',      cost: 0,      harmony: 8,  prestige: 0,  xp: 20,  cooldown: true, desc: 'Прогулка и спокойный разговор без графиков и дел.' },
          { id: 'dinner',  name: 'Ужин в ресторане',      cost: 4500,   harmony: 14, prestige: 3,  xp: 45,  desc: 'Вечер высокой кухни в панорамном ресторане.' },
          { id: 'weekend', name: 'Уикенд за городом',     cost: 22000,  harmony: 24, prestige: 10, xp: 110, desc: 'Отдых в спа-отеле на природе всей семьёй.' },
          { id: 'jewelry', name: 'Ювелирный подарок',     cost: 68000,  harmony: 34, prestige: 25, xp: 200, desc: 'Памятное украшение, укрепляющее тёплые отношения.' },
          { id: 'travel',  name: 'Частное путешествие',   cost: 240000, harmony: 50, prestige: 60, xp: 420, buff: { label: 'Вдохновение: +18% доход', durationSec: 180, passiveMult: 0.18, xpMult: 0.15 }, desc: 'Незабываемый отпуск и заряд вдохновения на 3 минуты.' },
          { id: 'fund',    name: 'Семейный фонд',         cost: 950000, harmony: 60, prestige: 180, xp: 900, marriedOnly: true, buff: { label: 'Династия: +28% доход', durationSec: 240, passiveMult: 0.28, xpMult: 0.20 }, desc: 'Благотворительная инициатива от имени вашей семьи.' }
        ],

        CHILD_STAGES: [
          { stage: 0, name: 'Детство',              nextCost: 150000,  upkeep: 18,  prestige: 20,  xpMult: 0.03, companyMult: 0,    income: 0 },
          { stage: 1, name: 'Частная школа',        nextCost: 550000,  upkeep: 45,  prestige: 55,  xpMult: 0.05, companyMult: 0.01, income: 0 },
          { stage: 2, name: 'Элитный колледж',      nextCost: 1800000, upkeep: 110, prestige: 130, xpMult: 0.08, companyMult: 0.02, income: 0 },
          { stage: 3, name: 'Университет Лиги',     nextCost: 5200000, upkeep: 220, prestige: 280, xpMult: 0.11, companyMult: 0.04, income: 350 },
          { stage: 4, name: 'Наследник империи',    nextCost: 0,       upkeep: 0,   prestige: 600, xpMult: 0.15, companyMult: 0.07, income: 1800 }
        ],

        ACHIEVEMENTS: [
          { id: 'first_trade',   name: 'Первая сделка',               desc: 'Совершите первую покупку или продажу криптовалюты.',  reward: 1200,    xp: 45,   check: (s) => s.stats.tradesCount >= 1 },
          { id: 'active_trader', name: 'Активный трейдер',            desc: 'Совершите 25 торговых сделок.',                       reward: 8000,    xp: 140,  check: (s) => s.stats.tradesCount >= 25 },
          { id: 'pro_trader',    name: 'Институциональный объём',     desc: 'Совершите 100 торговых сделок.',                      reward: 45000,   xp: 380,  check: (s) => s.stats.tradesCount >= 100 },
          { id: 'profit_1k',     name: 'Прибыльный выход',            desc: 'Получите $5 000 реализованной прибыли.',              reward: 4000,    xp: 110,  check: (s) => s.stats.realizedPnl >= 5000 },
          { id: 'profit_25k',    name: 'Мастер цикла',                desc: 'Получите $100 000 реализованной прибыли.',            reward: 40000,   xp: 450,  check: (s) => s.stats.realizedPnl >= 100000 },
          { id: 'diversify',     name: 'Диверсификация',              desc: 'Удерживайте 5 разных криптовалют одновременно.',      reward: 5000,    xp: 120,  check: (s) => Object.keys(s.portfolio).length >= 5 },
          { id: 'issuer',        name: 'Собственный эмитент',         desc: 'Создайте свою первую криптовалюту.',                  reward: 6000,    xp: 140,  check: (s) => s.coins.some((c) => c.isCustom) },
          { id: 'first_company', name: 'Первый актив бизнеса',        desc: 'Приобретите первую компанию.',                        reward: 3500,    xp: 90,   check: (s) => Object.values(s.companies).reduce((a, b) => a + b, 0) >= 1 },
          { id: 'five_staff',    name: 'Команда профессионалов',      desc: 'Наймите 5 сотрудников в штат.',                       reward: 18000,   xp: 200,  check: () => Economy.getStaffUsed() >= 5 },
          { id: 'star_hire',     name: 'Охотник за талантами',        desc: 'Наймите специалиста грейда Lead или Элита.',          reward: 42000,   xp: 320,  check: (s) => Array.isArray(s.staff?.roster) && s.staff.roster.some((m) => m.grade === 'lead' || m.grade === 'star') },
          { id: 'first_inv',     name: 'Первые инвестиции',           desc: 'Привлеките первого инвестора.',                       reward: 10000,   xp: 160,  check: (s) => s.investors.active.length > 0 || s.investors.boughtOut.length > 0 },
          { id: 'tax_payer',     name: 'Добросовестный плательщик',   desc: 'Оплатите начисленные налоги.',                        reward: 2500,    xp: 80,   check: (s) => s.taxes.totalPaid > 0 },
          { id: 'tech_edge',     name: 'Технологическое преимущество', desc: 'Приобретите 5 уровней улучшений суммарно.',         reward: 20000,   xp: 200,  check: (s) => Object.values(s.upgrades).reduce((a, b) => a + b, 0) >= 5 },
          { id: 'first_estate',  name: 'Собственные стены',           desc: 'Купите первый объект недвижимости.',                  reward: 25000,   xp: 220,  check: (s) => Object.keys(s.realEstate.owned).length >= 1 },
          { id: 'estate_baron',  name: 'Рантье и девелопер',          desc: 'Владейте 4 разными объектами недвижимости.',          reward: 350000,  xp: 900,  check: (s) => Object.keys(s.realEstate.owned).length >= 4 },
          { id: 'first_prop',    name: 'Вкус к роскоши',              desc: 'Приобретите первый предмет имущества.',               reward: 6000,    xp: 100,  check: (s) => Object.keys(s.property).length >= 1 },
          { id: 'collector',     name: 'Коллекционер',                desc: 'Соберите 5 предметов имущества одновременно.',        reward: 250000,  xp: 700,  check: (s) => Object.keys(s.property).length >= 5 },
          { id: 'first_edu',     name: 'Инвестиция в себя',           desc: 'Завершите первую образовательную программу.',         reward: 5000,    xp: 150,  check: (s) => s.education.completed.length >= 1 },
          { id: 'scholar',       name: 'Академик финансов',           desc: 'Получите 5 дипломов и сертификатов.',                 reward: 180000,  xp: 850,  check: (s) => s.education.completed.length >= 5 },
          { id: 'first_event',   name: 'Выход в свет',                desc: 'Посетите первое мероприятие.',                        reward: 3000,    xp: 100,  check: (s) => s.stats.eventsAttended >= 1 },
          { id: 'networker',     name: 'Человек со связями',          desc: 'Посетите 10 мероприятий.',                            reward: 120000,  xp: 600,  check: (s) => s.stats.eventsAttended >= 10 },
          { id: 'married',       name: 'Новая глава',                 desc: 'Сыграйте свадьбу и создайте семью.',                  reward: 30000,   xp: 300,  check: (s) => s.family.status === 'married' },
          { id: 'dynasty',       name: 'Основатель династии',         desc: 'Встретьте пополнение в семье.',                       reward: 60000,   xp: 450,  check: (s) => s.family.children.length >= 1 },
          { id: 'nw_100k',       name: 'Шестизначный капитал',        desc: 'Достигните общего капитала $100 000.',                reward: 12000,   xp: 260,  check: () => Portfolio.getNetWorth() >= 100000 },
          { id: 'nw_1m',         name: 'Миллионер AURUM',             desc: 'Достигните общего капитала $1 000 000.',              reward: 90000,   xp: 900,  check: () => Portfolio.getNetWorth() >= 1000000 },
          { id: 'nw_100m',       name: 'Центимиллионер',              desc: 'Достигните общего капитала $100 000 000.',            reward: 2500000, xp: 3000, check: () => Portfolio.getNetWorth() >= 100000000 },
          { id: 'nw_1b',         name: 'Клуб миллиардеров',           desc: 'Достигните общего капитала $1 000 000 000.',          reward: 25000000, xp: 8000, check: () => Portfolio.getNetWorth() >= 1000000000 }
        ],

        MARKET_EVENTS: [
          { title: 'Институциональный приток',   desc: 'Крупные фонды наращивают позиции в лидерах рынка.',      targets: ['BTC', 'ETH'],                        drift: 0.0024,  volMult: 1.25, tone: 'pos', dur: [25, 42] },
          { title: 'Обновление протоколов L1',   desc: 'Рост интереса к высокопроизводительным сетям.',          targets: ['SOL', 'AVAX', 'TON', 'ADA', 'DOT'],  drift: 0.0022,  volMult: 1.25, tone: 'pos', dur: [24, 38] },
          { title: 'Макро-оптимизм на рынках',   desc: 'Снижение ставок поддерживает спрос на рисковые активы.', targets: 'ALL',                                 drift: 0.0015,  volMult: 1.15, tone: 'pos', dur: [26, 40] },
          { title: 'Корпоративная закупка BTC',  desc: 'Публичные компании пополняют казначейские резервы.',     targets: ['BTC'],                               drift: 0.0030,  volMult: 1.30, tone: 'pos', dur: [22, 34] },
          { title: 'Бум платёжных токенов',      desc: 'Банки тестируют расчёты на базе быстрых сетей.',         targets: ['XRP', 'TON', 'BNB'],                 drift: 0.0025,  volMult: 1.28, tone: 'pos', dur: [22, 34] },
          { title: 'Фиксация прибыли',           desc: 'Участники рынка частично закрывают длинные позиции.',    targets: 'ALL',                                 drift: -0.0014, volMult: 1.20, tone: 'neg', dur: [22, 36] },
          { title: 'Охлаждение альткоинов',      desc: 'Капитал временно перетекает из альткоинов в резервы.',   targets: ['SOL', 'DOGE', 'ADA', 'AVAX', 'DOT', 'XRP'], drift: -0.0020, volMult: 1.25, tone: 'neg', dur: [22, 35] },
          { title: 'Регуляторная пауза',         desc: 'Осторожная реакция рынка на обсуждение нормативов.',     targets: ['BTC', 'ETH', 'BNB', 'XRP'],          drift: -0.0018, volMult: 1.20, tone: 'neg', dur: [20, 32] },
          { title: 'Повышенная волатильность',   desc: 'Крупная экспирация опционов расширяет колебания.',       targets: 'ALL',                                 drift: 0.0001,  volMult: 1.55, tone: 'neu', dur: [24, 36] }
        ]
      };

      // Illustrative stock photos sized for fast loading with standard Pexels CDN params.
      const pexelsUrl = (id, w = 640, h = 360, ext = 'jpeg', name = `pexels-photo-${id}`) =>
        `https://images.pexels.com/photos/${id}/${name}.${ext}?auto=compress&cs=tinysrgb&fit=crop&w=${w}&h=${h}`;

      const ASSET_PHOTO_IDS = {
        // Real estate (primary, backup)
        studio:         [8089172, 6585625],
        apartments:     [7377669, 32750273],
        townhouse:      [7031594, 7031407],
        office_floor:   [10889988, 12253481],
        penthouse:      [6970051, 20111727],
        villa:          [40090206, 14603131],
        boutique_mall:  [2861655, 5539083],
        aurum_tower:    [2908977, 19335810],
        private_island: [8356061, 14524361],
        // Property & luxury collections (all 16 items, primary + backup)
        chrono_watch:   [10414975, 6230456],
        gold_tourb:     [28135838, 2535386],
        gold_bullion:   [8442330, 8442352],
        diamond_set:    [8395024, 19820885],
        exec_sedan:     [15535501, 31040128],
        lux_suv:        [11558248, 7154534],
        gt_coupe:       [1402787, 35082884],
        hypercar:       [29964453, 13083212],
        vip_heli:       [8535415, 13332578],
        sailing_yacht:  [34150809, 30710213],
        private_jet:    [40222457, 20562278],
        superyacht:     [38695232, 10514509],
        wine_cellar:    [30557566, 19714331],
        marble_statue:  [30284413, 19042652],
        modern_art:     [12856264, 41307788],
        imperial_vault: [14482822, 41327107]
      };

      const ASSET_IMAGES = Object.fromEntries(
        Object.entries(ASSET_PHOTO_IDS).map(([k, [id]]) => [k, pexelsUrl(id, 640, 360)])
      );
      const ASSET_FALLBACKS = Object.fromEntries(
        Object.entries(ASSET_PHOTO_IDS).map(([k, [, fb]]) => [k, pexelsUrl(fb, 640, 360)])
      );
      const ASSET_THUMBS = Object.fromEntries(
        Object.entries(ASSET_PHOTO_IDS).map(([k, [id]]) => [k, pexelsUrl(id, 320, 200)])
      );
      const ASSET_LARGE = Object.fromEntries(
        Object.entries(ASSET_PHOTO_IDS).map(([k, [id]]) => [k, pexelsUrl(id, 1200, 627)])
      );

      const COMPANY_IMAGES = {
        mining_node:    pexelsUrl(1148820, 640, 330),
        research:       pexelsUrl(8353831, 640, 330),
        otc_desk:       pexelsUrl(5831265, 640, 330),
        validator:      pexelsUrl(4508751, 640, 330),
        custodian:      pexelsUrl(8442325, 640, 330),
        mm_fund:        pexelsUrl(5831262, 640, 330),
        clearing:       pexelsUrl(5480781, 640, 330),
        private_bank:   pexelsUrl(8453800, 640, 330),
        global_ex:      pexelsUrl(12253481, 640, 330),
        sovereign_hold: pexelsUrl(19335810, 640, 330)
      };

      const EDU_IMAGES = {
        ta_basics:  pexelsUrl(39077560, 640, 352),
        fin_mgmt:   pexelsUrl(31085768, 640, 352),
        blockchain: pexelsUrl(2793444, 640, 352),
        tax_law:    pexelsUrl(11010068, 640, 352),
        re_dev:     pexelsUrl(10738764, 640, 352),
        cfa:        pexelsUrl(13399471, 640, 352),
        ai_quant:   pexelsUrl(5506033, 640, 352),
        mba:        pexelsUrl(39714017, 640, 352),
        phd_quant:  pexelsUrl(28436227, 640, 352),
        aurum_acad: pexelsUrl(19554837, 640, 352)
      };

      const EDU_SCHOOLS = {
        ta_basics:  'Высшая школа рынков',
        fin_mgmt:   'Бизнес-кампус «Норд»',
        blockchain: 'Институт распределённых сетей',
        tax_law:    'Европейский колледж права',
        re_dev:     'Академия архитектуры и девелопмента',
        cfa:        'Институт портфельной аналитики',
        ai_quant:   'Центр ИИ и алгоритмов',
        mba:        'Школа управления «Север»',
        phd_quant:  'Исследовательская докторантура',
        aurum_acad: 'Академия суверенов AURUM'
      };

      const PARTNER_PHOTO_IDS = {
        elena:     27015643,
        artem:     28446973,
        alina:     18165008,
        kirill:    17685846,
        mei:       12396627,
        sofia:     20597053,
        timur:     32729962,
        daniil:    10657877,
        victoria:  31024772,
        maxim:     33363536,
        kamilla:   16994667,
        roman:     14391921,
        diana:     38201621,
        alexander: 16449211,
        aurora:    19080879,
        leonid:    37148297
      };

      const PARTNER_IMAGES = Object.fromEntries(
        Object.entries(PARTNER_PHOTO_IDS).map(([k, id]) => [k, pexelsUrl(id, 480, 560)])
      );
      const PARTNER_THUMBS = Object.fromEntries(
        Object.entries(PARTNER_PHOTO_IDS).map(([k, id]) => [k, pexelsUrl(id, 180, 180)])
      );

      // Distinct corporate portraits for procedurally generated staff candidates
      const STAFF_AVATARS = {
        female: [25651531, 7752788, 33369429, 33680700, 16564577, 30784553, 8564655, 38846428, 14792999],
        male:   [26150471, 7752822, 28442318, 38740728, 33680674, 7561911, 31420959, 14564834, 19989610, 16862147, 11529339, 7935427, 37148345]
      };

      const Media = {
        _warmed: new Set(),
        prefetchTab(tab) {
          let urls = [];
          if (tab === 'realestate') urls = CATALOG.REAL_ESTATE.slice(0, 6).map((x) => ASSET_IMAGES[x.id]);
          else if (tab === 'property') urls = CATALOG.PROPERTY.slice(0, 8).map((x) => ASSET_IMAGES[x.id]);
          else if (tab === 'companies') urls = CATALOG.COMPANIES.slice(0, 6).map((x) => COMPANY_IMAGES[x.id]);
          else if (tab === 'education') urls = CATALOG.EDUCATION.slice(0, 6).map((x) => EDU_IMAGES[x.id]);
          else if (tab === 'family') urls = CATALOG.PARTNERS.slice(0, 8).map((x) => PARTNER_IMAGES[x.id]);
          else if (tab === 'employees' && state.staff?.candidates) {
            urls = state.staff.candidates.slice(0, 8).map((c) => c.avatarId ? pexelsUrl(c.avatarId, 160, 160) : '');
          }
          for (const url of urls) {
            if (!url || Media._warmed.has(url)) continue;
            Media._warmed.add(url);
            const img = new Image();
            img.decoding = 'async';
            img.referrerPolicy = 'no-referrer';
            img.src = url;
          }
        },
        hydrate() {
          document.querySelectorAll('img[data-fade-img]:not([data-hydrated])').forEach((img) => {
            img.setAttribute('data-hydrated', '1');
            const done = () => {
              img.hidden = false;
              img.classList.add('is-loaded');
              img.closest('.asset-visual')?.classList.add('loaded');
            };
            const fail = () => {
              const fb = img.getAttribute('data-fallback-src');
              if (fb && !img.getAttribute('data-fb-tried')) {
                img.setAttribute('data-fb-tried', '1');
                img.addEventListener('load', done, { once: true });
                img.addEventListener('error', () => {
                  img.hidden = true;
                  img.closest('.asset-visual')?.classList.add('loaded');
                }, { once: true });
                img.src = fb;
                return;
              }
              img.hidden = true;
              img.closest('.asset-visual')?.classList.add('loaded');
            };
            if (img.complete && img.naturalWidth > 0) {
              done();
            } else if (img.complete && img.getAttribute('loading') !== 'lazy' && img.currentSrc) {
              fail();
            } else {
              img.addEventListener('load', done, { once: true });
              img.addEventListener('error', fail, { once: true });
            }
          });
        }
      };

      const Utils = {
        uid(prefix = 'id') {
          return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
        },
        clamp(v, min, max) {
          return Math.min(max, Math.max(min, v));
        },
        isFiniteNum(v) {
          return typeof v === 'number' && Number.isFinite(v);
        },
        roundMoney(v) {
          return Math.round((Number(v) + Number.EPSILON) * 100) / 100;
        },
        roundQty(v, dec = 8) {
          const f = Math.pow(10, dec);
          return Math.round((Number(v) + Number.EPSILON) * f) / f;
        },
        floorQty(v, dec = 8) {
          const f = Math.pow(10, dec);
          return Math.floor((Number(v) + 1e-15) * f) / f;
        },
        roundPrice(v) {
          if (!Number.isFinite(v) || v <= 0) return 0;
          if (v >= 100) return Math.round(v * 100) / 100;
          if (v >= 1) return Math.round(v * 10000) / 10000;
          if (v >= 0.01) return Math.round(v * 100000) / 100000;
          return Math.round(v * 1e8) / 1e8;
        },
        escapeHtml(str) {
          return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
        },
        fmtGrouped(val, decimals = 2) {
          const num = Number.isFinite(val) ? val : 0;
          const fixed = Math.abs(num).toFixed(decimals);
          const parts = fixed.split('.');
          parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
          return (num < 0 ? '−' : '') + parts.join('.');
        },
        fmtMoney(val, showSign = false) {
          const num = Number.isFinite(val) ? val : 0;
          const prefix = num < 0 ? '−$' : (showSign && num > 0 ? '+$' : '$');
          return prefix + Utils.fmtGrouped(Math.abs(num), 2);
        },
        fmtPrice(val) {
          const num = Number.isFinite(val) ? Math.abs(val) : 0;
          if (num >= 1000) return '$' + Utils.fmtGrouped(num, 2);
          if (num >= 2) return '$' + Utils.fmtGrouped(num, 2);
          if (num >= 0.01) return '$' + Utils.fmtGrouped(num, 4);
          if (num >= 0.0001) return '$' + Utils.fmtGrouped(num, 6);
          return '$' + Utils.fmtGrouped(num, 8);
        },
        fmtCompact(val) {
          const num = Number.isFinite(val) ? val : 0;
          const abs = Math.abs(num);
          const sign = num < 0 ? '−' : '';
          if (abs >= 1e12) return `${sign}$${(abs / 1e12).toFixed(2)} трлн`;
          if (abs >= 1e9)  return `${sign}$${(abs / 1e9).toFixed(2)} млрд`;
          if (abs >= 1e6)  return `${sign}$${(abs / 1e6).toFixed(2)} млн`;
          if (abs >= 1e4)  return `${sign}$${(abs / 1e3).toFixed(1)} тыс.`;
          return `${sign}$${Utils.fmtGrouped(abs, abs >= 100 ? 0 : 2)}`;
        },
        fmtCost(val) {
          const num = Number.isFinite(val) ? val : 0;
          const abs = Math.abs(num);
          const sign = num < 0 ? '−' : '';
          if (abs >= 1e12) return `${sign}$${(abs / 1e12).toFixed(2)} трлн`;
          if (abs >= 1e9)  return `${sign}$${(abs / 1e9).toFixed(2)} млрд`;
          if (abs >= 1e6)  return `${sign}$${(abs / 1e6).toFixed(2)} млн`;
          if (abs >= 100)  return `${sign}$${Utils.fmtGrouped(Math.round(abs), 0)}`;
          return `${sign}$${Utils.fmtGrouped(abs, 2)}`;
        },
        fmtQty(val) {
          const num = Number.isFinite(val) ? val : 0;
          if (num === 0) return '0';
          const abs = Math.abs(num);
          let dec = 4;
          if (abs >= 1000) dec = 2;
          else if (abs >= 10) dec = 3;
          else if (abs >= 1) dec = 4;
          else if (abs >= 0.01) dec = 5;
          else if (abs >= 0.0001) dec = 6;
          else dec = 8;
          return Utils.fmtGrouped(num, dec).replace(/(\.\d*?[1-9])0+$/, '$1').replace(/\.0+$/, '');
        },
        qtyToInput(qty, dec = 8) {
          if (!Number.isFinite(qty) || qty <= 0) return '';
          return qty.toFixed(dec).replace(/(\.\d*?[1-9])0+$/, '$1').replace(/\.0+$/, '');
        },
        fmtPct(val, showSign = true, dec = 2) {
          const num = Number.isFinite(val) ? val : 0;
          const sign = num > 0 && showSign ? '+' : (num < 0 ? '−' : '');
          return `${sign}${Math.abs(num).toFixed(dec)}%`;
        },
        fmtTime(ts) {
          const d = new Date(ts);
          return d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        },
        fmtDateTime(ts) {
          const d = new Date(ts);
          return d.toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });
        },
        fmtDuration(sec) {
          const s = Math.max(0, Math.floor(sec));
          const h = Math.floor(s / 3600);
          const m = Math.floor((s % 3600) / 60);
          const r = s % 60;
          const pad = (n) => String(n).padStart(2, '0');
          return h > 0 ? `${h}:${pad(m)}:${pad(r)}` : `${pad(m)}:${pad(r)}`;
        },
        parsePositive(str) {
          if (typeof str === 'number') return Number.isFinite(str) && str > 0 ? str : NaN;
          const clean = String(str ?? '').replace(/\s+/g, '').replace(',', '.');
          if (!clean) return NaN;
          const n = Number(clean);
          return Number.isFinite(n) && n > 0 ? n : NaN;
        },
        // Simple deterministic Gaussian via Box-Muller (clamped)
        randNorm() {
          let u = 0, v = 0;
          while (u === 0) u = Math.random();
          while (v === 0) v = Math.random();
          return Utils.clamp(Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v), -3, 3);
        },
        // Simple FNV-1a checksum for basic integrity verification
        checksum(str) {
          let h = 2166136261;
          for (let i = 0; i < str.length; i++) {
            h ^= str.charCodeAt(i);
            h = Math.imul(h, 16777619);
          }
          return (h >>> 0).toString(16);
        },
        seedHistory(targetPrice, vol, count, scale = 1) {
          // Generates a smooth organic series ending exactly at targetPrice
          const arr = new Array(count);
          arr[count - 1] = Utils.roundPrice(targetPrice);
          let cur = targetPrice;
          let mom = 0;
          const stepVol = vol * scale;
          const minP = Math.max(targetPrice * 0.25, 1e-8);
          const maxP = targetPrice * 2.6;
          for (let i = count - 2; i >= 0; i--) {
            mom = mom * 0.65 + Utils.randNorm() * stepVol * 0.55;
            const rev = Math.log(targetPrice / cur) * 0.025;
            const ret = Utils.clamp(mom + rev, -stepVol * 2.5, stepVol * 2.5);
            cur = Utils.clamp(cur * Math.exp(-ret), minP, maxP);
            arr[i] = Utils.roundPrice(cur);
          }
          return arr;
        },
        makeCoin(spec, isCustom = false) {
          const p = Utils.roundPrice(spec.price);
          const h1h  = Utils.seedHistory(p, spec.vol, 60, 0.7);
          const h24h = Utils.seedHistory(p, spec.vol, 64, 1.35);
          const h7d  = Utils.seedHistory(p, spec.vol, 64, 2.2);
          const h30d = Utils.seedHistory(p, spec.vol, 64, 3.1);
          const hAll = h30d.slice();
          const change24h = h24h[0] > 0 ? ((p - h24h[0]) / h24h[0]) * 100 : 0;
          return {
            ticker: String(spec.ticker).toUpperCase().trim(),
            name: String(spec.name).trim(),
            symbol: String(spec.symbol).trim().slice(0, 2) || String(spec.ticker).charAt(0).toUpperCase(),
            price: p,
            initialPrice: p,
            basePrice: p,
            prevPrice: p,
            vol: Utils.clamp(Number(spec.vol) || 0.007, 0.0015, 0.02),
            momentum: 0,
            supply: Math.max(1, Number(spec.supply) || 1000000),
            vol24h: Math.max(1000, Number(spec.vol24h) || p * (Number(spec.supply) || 1000000) * 0.02),
            change24h,
            isCustom: Boolean(isCustom),
            createdAt: Date.now(),
            history: { h1h, h24h, h7d, h30d, hAll }
          };
        }
      };

      function createDefaultState(playerName = 'Трейдер', profileId = Utils.uid('prof')) {
        const now = Date.now();
        return {
          schemaVersion: CONFIG.SCHEMA_VERSION,
          profileId,
          createdAt: now,
          savedAt: now,
          player: {
            name: String(playerName || 'Трейдер').trim().slice(0, 24) || 'Трейдер',
            balance: CONFIG.STARTING_BALANCE,
            level: 1,
            xp: 0
          },
          account: {
            handle: '@' + (String(playerName || 'trader').toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 14) || 'trader'),
            bio: 'Частный трейдер терминала AURUM',
            avatarColor: 'gold',
            specialization: 'Универсал',
            gender: '',
            pinHash: '',
            createdAt: now
          },
          coins: CATALOG.STARTER_COINS.map((c) => Utils.makeCoin(c, false)),
          portfolio: {}, // { [ticker]: { qty, avgPrice } }
          portfolioHistory: [
            { t: now - 60000, equity: CONFIG.STARTING_BALANCE, assets: 0, balance: CONFIG.STARTING_BALANCE },
            { t: now,         equity: CONFIG.STARTING_BALANCE, assets: 0, balance: CONFIG.STARTING_BALANCE }
          ],
          trades: [],
          limitOrders: [], // [{ id, ticker, side, qty, targetPrice, createdAt }]
          upgrades: {},
          companies: {},
          employees: {},
          staff: {
            roster: [],
            candidates: [],
            totalHired: 0
          },
          investors: {
            active: [],    // [id]
            boughtOut: []  // [id]
          },
          realEstate: {
            index: 1.0,       // рыночный индекс недвижимости (плавно меняется)
            owned: {},        // { [id]: { reno: 0..5, buyCost, boughtAt, isResidence: bool } }
            residenceId: null
          },
          property: {},       // { [id]: { buyCost, valueMult: 1.0, boughtAt } }
          education: {
            completed: [],    // [{ id, completedAt }]
            active: null      // { id, remainingSec, totalSec, paidCost }
          },
          socialEvents: {
            cooldowns: {},    // { [id]: remainingSec }
            log: [],          // [{ id, eventId, name, outcome, t, tone }]
            bonusPrestige: 0
          },
          buffs: [],          // [{ id, source, label, remainingSec, passiveMult, feeRed, xpMult, rentMult }]
          family: {
            status: 'single', // 'single' | 'dating' | 'married'
            partner: null,    // { id, name, role, upkeep, bonus, bonusLabel, isCustom }
            surname: '',
            harmony: 50,      // 0..100 (близость / счастье семьи)
            weddingId: null,
            weddingPrestige: 0,
            marriedAt: 0,
            freeDateCd: 0,
            children: [],     // [{ id, name, stage: 0..4, bornAt }]
            bonusPrestige: 0
          },
          taxes: {
            accrued: 0,
            fromTrading: 0,
            fromPassive: 0,
            fromAssets: 0,
            penalties: 0,
            totalPaid: 0,
            overdue: false,
            autoPay: false,
            nextCycleSec: CONFIG.TAX_CYCLE_SECONDS,
            history: []
          },
          daily: {
            lastClaimAt: 0,
            streak: 0 // 0..6 index of next claimable day
          },
          achievements: {
            unlocked: [],
            claimed: []
          },
          market: {
            paused: false,
            tickCount: 0,
            nextEventSec: 38,
            event: null
          },
          stats: {
            tradesCount: 0,
            totalVolume: 0,
            totalFeesPaid: 0,
            realizedPnl: 0,
            totalPassiveEarned: 0,
            totalInvestorCapital: 0,
            eventsAttended: 0,
            txSeq: 0
          },
          prefs: {
            selectedCoin: 'BTC',
            chartMode: 'price', // 'price' | 'portfolio' | 'balance'
            chartRange: '24h',  // '1h' | '24h' | '7d' | '30d' | 'all'
            speed: 1,
            tutorialDone: false,
            tutorialRewarded: false,
            welcomeDone: false,
            assetGoal: null
          }
        };
      }

      let state = createDefaultState();

      // Ephemeral UI state (never pollutes localStorage save)
      const ui = {
        activeTab: 'exchange',
        accTab: 'profile', // 'profile' | 'accounts' | 'saves'
        onboardStep: 0,
        onboardName: '',
        onboardHandle: '',
        onboardColor: 'gold',
        authError: '',
        authPinFor: null,
        gateMode: 'login', // 'login' | 'reg-gender' | 'reg-form'
        gateIsFirst: false,
        gateGender: '',
        regModalStep: 1,   // 1 = choose gender, 2 = fill registration details
        regModalGender: '',
        partnerFilter: 'all', // 'all' | 'female' | 'male'
        partnerOnlyAvail: false,
        staffTab: 'market',   // 'market' | 'roster'
        staffRole: 'all',
        staffEdu: 'all',
        staffGrade: 'all',
        staffSort: 'rating',  // 'rating' | 'value' | 'cost_asc' | 'salary_asc' | 'edu_desc'
        burstCd: {}, // { [ticker]: remainingSec }
        orderType: 'market', // 'market' | 'limit'
        tradeSide: 'buy',
        tradeQty: '',
        tradeUsd: '',
        tradeLimitPrice: '',
        tradeLastEdited: 'qty',
        tradeError: '',
        quickModalCoin: null,
        quickSide: 'buy',
        quickQty: '',
        quickUsd: '',
        quickError: '',
        coinFilter: 'all',     // 'all' | 'owned' | 'custom' | 'system'
        coinSearch: '',
        coinSort: 'default',
        tradeFilter: 'all',    // 'all' | 'buy' | 'sell'
        estateFilter: 'all',   // 'all' | 'res' | 'com' | 'owned'
        propFilter: 'all',     // 'all' | 'watches' | 'cars' | 'aviation' | 'art' | 'owned'
        eduFilter: 'all',      // 'all' | 'finance' | 'business' | 'tech' | 'done'
        lbSort: 'netWorth',
        lastBalance: CONFIG.STARTING_BALANCE,
        tradeLock: false,
        activeModal: null,
        confirmCb: null,
        confirmKeyword: ''
      };

      // =========================================================================
      // 2. STORAGE — Сохранение, проверка целостности, бэкапы, экспорт/импорт
      // =========================================================================
      const Storage = {
        serialize(obj) {
          const payload = JSON.stringify(obj);
          return JSON.stringify({
            v: CONFIG.SCHEMA_VERSION,
            cs: Utils.checksum(payload),
            data: obj
          });
        },
        parseEnvelope(raw) {
          if (!raw || typeof raw !== 'string') return { ok: false, error: 'Пустые данные сохранения.' };
          let parsed;
          try {
            parsed = JSON.parse(raw);
          } catch {
            return { ok: false, error: 'Некорректный формат JSON.' };
          }
          if (!parsed || typeof parsed !== 'object') {
            return { ok: false, error: 'Неверная структура файла.' };
          }
          // Support both wrapped envelope and direct state object
          const data = parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;
          const checksumOk = parsed.cs ? Utils.checksum(JSON.stringify(data)) === parsed.cs : true;
          return { ok: true, data, checksumOk };
        },
        sanitizeState(raw) {
          if (!raw || typeof raw !== 'object') return null;
          const base = createDefaultState();

          if (typeof raw.profileId === 'string' && raw.profileId.length >= 4 && raw.profileId.length <= 64) {
            base.profileId = raw.profileId;
          }
          if (Utils.isFiniteNum(raw.createdAt) && raw.createdAt > 0) base.createdAt = raw.createdAt;
          base.savedAt = Utils.isFiniteNum(raw.savedAt) ? raw.savedAt : Date.now();

          if (raw.player && typeof raw.player === 'object') {
            const nm = String(raw.player.name ?? 'Трейдер').trim().slice(0, 24);
            base.player.name = nm || 'Трейдер';
            base.player.balance = Utils.isFiniteNum(raw.player.balance) && raw.player.balance >= 0
              ? Utils.roundMoney(Math.min(raw.player.balance, 1e15)) : CONFIG.STARTING_BALANCE;
            base.player.level = Utils.isFiniteNum(raw.player.level)
              ? Utils.clamp(Math.floor(raw.player.level), 1, 999) : 1;
            base.player.xp = Utils.isFiniteNum(raw.player.xp) && raw.player.xp >= 0
              ? Math.floor(raw.player.xp) : 0;
          }

          if (raw.account && typeof raw.account === 'object') {
            const a = raw.account;
            const rawH = String(a.handle || '@trader').replace(/^@+/, '').replace(/[^a-zA-Z0-9_]/g, '').toLowerCase().slice(0, 16);
            base.account.handle = '@' + (rawH || 'trader');
            base.account.bio = String(a.bio ?? 'Частный трейдер терминала AURUM').trim().slice(0, 100);
            base.account.avatarColor = ['gold', 'emerald', 'azure', 'amethyst'].includes(a.avatarColor) ? a.avatarColor : 'gold';
            base.account.specialization = ['Универсал', 'Трейдер', 'Девелопер', 'Эмитент', 'Стратег'].includes(a.specialization) ? a.specialization : 'Универсал';
            base.account.gender = ['male', 'female', 'other'].includes(a.gender) ? a.gender : '';
            base.account.pinHash = typeof a.pinHash === 'string' && a.pinHash.length <= 32 ? a.pinHash : '';
            base.account.createdAt = Utils.isFiniteNum(a.createdAt) && a.createdAt > 0 ? a.createdAt : base.createdAt;
          }

          // Sanitize coins & enforce unique tickers
          if (Array.isArray(raw.coins) && raw.coins.length > 0) {
            const seen = new Set();
            const validCoins = [];
            for (const c of raw.coins) {
              if (!c || typeof c !== 'object') continue;
              const ticker = String(c.ticker ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
              if (!ticker || seen.has(ticker)) continue;
              const price = Utils.isFiniteNum(c.price) && c.price > 0 ? Utils.roundPrice(c.price) : NaN;
              if (!Number.isFinite(price)) continue;
              seen.add(ticker);
              const initP = Utils.isFiniteNum(c.initialPrice) && c.initialPrice > 0 ? Utils.roundPrice(c.initialPrice) : price;
              const vol = Utils.isFiniteNum(c.vol) ? Utils.clamp(c.vol, 0.0015, 0.025) : 0.007;
              const supply = Utils.isFiniteNum(c.supply) && c.supply >= 1 ? Math.min(c.supply, 1e15) : 1000000;
              const fresh = Utils.makeCoin({
                ticker,
                name: String(c.name ?? ticker).trim().slice(0, 32) || ticker,
                symbol: String(c.symbol ?? ticker.charAt(0)).trim().slice(0, 2) || ticker.charAt(0),
                price,
                vol,
                supply,
                vol24h: Utils.isFiniteNum(c.vol24h) && c.vol24h >= 0 ? c.vol24h : price * supply * 0.02
              }, Boolean(c.isCustom));
              fresh.initialPrice = initP;
              fresh.basePrice = Utils.isFiniteNum(c.basePrice) && c.basePrice > 0 ? Utils.roundPrice(c.basePrice) : initP;
              fresh.prevPrice = Utils.isFiniteNum(c.prevPrice) && c.prevPrice > 0 ? Utils.roundPrice(c.prevPrice) : price;
              fresh.momentum = Utils.isFiniteNum(c.momentum) ? Utils.clamp(c.momentum, -0.05, 0.05) : 0;
              fresh.createdAt = Utils.isFiniteNum(c.createdAt) ? c.createdAt : Date.now();
              if (c.history && typeof c.history === 'object') {
                for (const key of ['h1h', 'h24h', 'h7d', 'h30d', 'hAll']) {
                  if (Array.isArray(c.history[key]) && c.history[key].length >= 2) {
                    const cleaned = c.history[key]
                      .filter((x) => Utils.isFiniteNum(x) && x > 0)
                      .slice(-140)
                      .map((x) => Utils.roundPrice(x));
                    if (cleaned.length >= 2) {
                      cleaned[cleaned.length - 1] = price;
                      fresh.history[key] = cleaned;
                    }
                  }
                }
              }
              fresh.change24h = fresh.history.h24h[0] > 0
                ? ((fresh.price - fresh.history.h24h[0]) / fresh.history.h24h[0]) * 100 : 0;
              Market.restoreCandles(fresh, c.candles);
              if (fresh.isCustom) {
                CoinBots.restore(fresh, c.botConfig, c.botStats);
              }
              validCoins.push(fresh);
            }
            if (validCoins.length > 0) base.coins = validCoins;
          }

          const coinTickers = new Set(base.coins.map((c) => c.ticker));

          if (raw.portfolio && typeof raw.portfolio === 'object') {
            for (const [ticker, h] of Object.entries(raw.portfolio)) {
              if (!coinTickers.has(ticker) || !h || typeof h !== 'object') continue;
              const qty = Utils.isFiniteNum(h.qty) && h.qty > 1e-9 ? Utils.roundQty(Math.min(h.qty, 1e15)) : 0;
              const avgPrice = Utils.isFiniteNum(h.avgPrice) && h.avgPrice > 0 ? h.avgPrice : 0;
              if (qty > 0 && avgPrice > 0) base.portfolio[ticker] = { qty, avgPrice };
            }
          }

          if (Array.isArray(raw.portfolioHistory) && raw.portfolioHistory.length > 0) {
            const ph = raw.portfolioHistory
              .filter((p) => p && Utils.isFiniteNum(p.t) && Utils.isFiniteNum(p.equity) && p.equity >= 0)
              .slice(-CONFIG.MAX_PORTFOLIO_POINTS)
              .map((p) => ({
                t: p.t,
                equity: Utils.roundMoney(p.equity),
                assets: Utils.isFiniteNum(p.assets) && p.assets >= 0 ? Utils.roundMoney(p.assets) : 0,
                balance: Utils.isFiniteNum(p.balance) && p.balance >= 0 ? Utils.roundMoney(p.balance) : 0
              }));
            if (ph.length > 0) base.portfolioHistory = ph;
          }

          if (Array.isArray(raw.trades)) {
            const seenTx = new Set();
            base.trades = raw.trades
              .filter((t) => t && typeof t.id === 'string' && !seenTx.has(t.id) && (t.side === 'buy' || t.side === 'sell') && Utils.isFiniteNum(t.qty) && t.qty > 0 && Utils.isFiniteNum(t.price) && t.price > 0)
              .slice(0, CONFIG.MAX_TRADES_STORED)
              .map((t) => {
                seenTx.add(t.id);
                return {
                  id: t.id,
                  side: t.side,
                  ticker: String(t.ticker || '').slice(0, 10),
                  qty: Utils.roundQty(t.qty),
                  price: Utils.roundPrice(t.price),
                  gross: Utils.roundMoney(t.gross || t.qty * t.price),
                  fee: Utils.roundMoney(Math.max(0, t.fee || 0)),
                  total: Utils.roundMoney(Math.max(0, t.total || 0)),
                  realizedPnl: Utils.isFiniteNum(t.realizedPnl) ? Utils.roundMoney(t.realizedPnl) : null,
                  t: Utils.isFiniteNum(t.t) ? t.t : Date.now()
                };
              });
          }

          const copyIntMap = (src, catalogList, maxKey) => {
            const out = {};
            if (!src || typeof src !== 'object') return out;
            for (const item of catalogList) {
              const v = src[item.id];
              if (Utils.isFiniteNum(v) && v > 0) {
                const cap = maxKey && item[maxKey] ? item[maxKey] : 999;
                out[item.id] = Utils.clamp(Math.floor(v), 0, cap);
              }
            }
            return out;
          };

          base.upgrades = copyIntMap(raw.upgrades, CATALOG.UPGRADES, 'max');
          base.companies = copyIntMap(raw.companies, CATALOG.COMPANIES, null);
          base.employees = copyIntMap(raw.employees, CATALOG.EMPLOYEES, 'max');
          base.staff = Staff.sanitize(raw.staff, base.employees, base.player.level);
          base.employees = Staff.countByRole(base.staff.roster);

          const validInvIds = new Set(CATALOG.INVESTORS.map((i) => i.id));
          if (raw.investors && typeof raw.investors === 'object') {
            if (Array.isArray(raw.investors.active)) {
              base.investors.active = [...new Set(raw.investors.active.filter((id) => validInvIds.has(id)))];
            }
            if (Array.isArray(raw.investors.boughtOut)) {
              base.investors.boughtOut = [...new Set(raw.investors.boughtOut.filter((id) => validInvIds.has(id) && !base.investors.active.includes(id)))];
            }
          }

          // Limit orders
          if (Array.isArray(raw.limitOrders)) {
            base.limitOrders = raw.limitOrders
              .filter((o) => o && typeof o.id === 'string' && coinTickers.has(o.ticker) && (o.side === 'buy' || o.side === 'sell') && Utils.isFiniteNum(o.qty) && o.qty > 0 && Utils.isFiniteNum(o.targetPrice) && o.targetPrice > 0)
              .slice(0, CONFIG.MAX_LIMIT_ORDERS)
              .map((o) => ({
                id: o.id,
                ticker: o.ticker,
                side: o.side,
                qty: Utils.roundQty(o.qty, 8),
                targetPrice: Utils.roundPrice(o.targetPrice),
                createdAt: Utils.isFiniteNum(o.createdAt) ? o.createdAt : Date.now()
              }));
          }

          // Real estate
          if (raw.realEstate && typeof raw.realEstate === 'object') {
            base.realEstate.index = Utils.isFiniteNum(raw.realEstate.index)
              ? Utils.clamp(raw.realEstate.index, 0.70, 2.50) : 1.0;
            if (raw.realEstate.owned && typeof raw.realEstate.owned === 'object') {
              for (const item of CATALOG.REAL_ESTATE) {
                const o = raw.realEstate.owned[item.id];
                if (!o || typeof o !== 'object') continue;
                base.realEstate.owned[item.id] = {
                  reno: Utils.isFiniteNum(o.reno) ? Utils.clamp(Math.floor(o.reno), 0, CONFIG.MAX_ESTATE_RENO) : 0,
                  buyCost: Utils.isFiniteNum(o.buyCost) && o.buyCost > 0 ? Utils.roundMoney(o.buyCost) : item.price,
                  boughtAt: Utils.isFiniteNum(o.boughtAt) ? o.boughtAt : Date.now()
                };
              }
            }
            const resId = raw.realEstate.residenceId;
            if (typeof resId === 'string' && base.realEstate.owned[resId]) {
              const spec = CATALOG.REAL_ESTATE.find((x) => x.id === resId && x.type === 'res');
              if (spec) base.realEstate.residenceId = resId;
            }
          }

          // Movable property / luxury
          if (raw.property && typeof raw.property === 'object') {
            for (const item of CATALOG.PROPERTY) {
              const p = raw.property[item.id];
              if (!p || typeof p !== 'object') continue;
              base.property[item.id] = {
                buyCost: Utils.isFiniteNum(p.buyCost) && p.buyCost > 0 ? Utils.roundMoney(p.buyCost) : item.price,
                valueMult: Utils.isFiniteNum(p.valueMult) ? Utils.clamp(p.valueMult, 0.5, 4.0) : 1.0,
                boughtAt: Utils.isFiniteNum(p.boughtAt) ? p.boughtAt : Date.now()
              };
            }
          }

          // Education
          const validEduIds = new Set(CATALOG.EDUCATION.map((e) => e.id));
          if (raw.education && typeof raw.education === 'object') {
            if (Array.isArray(raw.education.completed)) {
              const seenEdu = new Set();
              for (const rec of raw.education.completed) {
                const id = typeof rec === 'string' ? rec : rec?.id;
                if (id && validEduIds.has(id) && !seenEdu.has(id)) {
                  seenEdu.add(id);
                  base.education.completed.push({
                    id,
                    completedAt: Utils.isFiniteNum(rec?.completedAt) ? rec.completedAt : Date.now()
                  });
                }
              }
            }
            const act = raw.education.active;
            if (act && typeof act === 'object' && validEduIds.has(act.id) && !base.education.completed.some((c) => c.id === act.id)) {
              const spec = CATALOG.EDUCATION.find((e) => e.id === act.id);
              const total = Utils.isFiniteNum(act.totalSec) && act.totalSec > 0 ? act.totalSec : spec.durationSec;
              const rem = Utils.isFiniteNum(act.remainingSec) ? Utils.clamp(act.remainingSec, 0, total) : total;
              base.education.active = {
                id: act.id,
                remainingSec: rem,
                totalSec: total,
                paidCost: Utils.isFiniteNum(act.paidCost) && act.paidCost >= 0 ? Utils.roundMoney(act.paidCost) : spec.cost
              };
            }
          }

          // Social events
          const validEvIds = new Set(CATALOG.EVENTS.map((e) => e.id));
          if (raw.socialEvents && typeof raw.socialEvents === 'object') {
            if (raw.socialEvents.cooldowns && typeof raw.socialEvents.cooldowns === 'object') {
              for (const [k, v] of Object.entries(raw.socialEvents.cooldowns)) {
                if (validEvIds.has(k) && Utils.isFiniteNum(v) && v > 0) {
                  base.socialEvents.cooldowns[k] = Math.min(3600, Math.ceil(v));
                }
              }
            }
            if (Array.isArray(raw.socialEvents.log)) {
              base.socialEvents.log = raw.socialEvents.log
                .filter((x) => x && typeof x.name === 'string' && Utils.isFiniteNum(x.t))
                .slice(0, CONFIG.MAX_EVENT_LOG)
                .map((x) => ({
                  id: String(x.id || Utils.uid('ev')),
                  name: String(x.name).slice(0, 60),
                  outcome: String(x.outcome || '').slice(0, 180),
                  tone: ['pos', 'gold', 'neu'].includes(x.tone) ? x.tone : 'gold',
                  t: x.t
                }));
            }
            base.socialEvents.bonusPrestige = Utils.isFiniteNum(raw.socialEvents.bonusPrestige) && raw.socialEvents.bonusPrestige >= 0
              ? Math.min(1e7, Math.floor(raw.socialEvents.bonusPrestige)) : 0;
          }

          // Active buffs
          if (Array.isArray(raw.buffs)) {
            base.buffs = raw.buffs
              .filter((b) => b && typeof b.id === 'string' && Utils.isFiniteNum(b.remainingSec) && b.remainingSec > 0)
              .slice(0, 12)
              .map((b) => ({
                id: String(b.id).slice(0, 40),
                source: String(b.source || 'Эффект').slice(0, 48),
                label: String(b.label || '').slice(0, 60),
                remainingSec: Utils.clamp(Math.ceil(b.remainingSec), 1, 1800),
                passiveMult: Utils.isFiniteNum(b.passiveMult) ? Utils.clamp(b.passiveMult, 0, 2) : 0,
                feeRed: Utils.isFiniteNum(b.feeRed) ? Utils.clamp(b.feeRed, 0, 0.6) : 0,
                xpMult: Utils.isFiniteNum(b.xpMult) ? Utils.clamp(b.xpMult, 0, 2) : 0,
                rentMult: Utils.isFiniteNum(b.rentMult) ? Utils.clamp(b.rentMult, 0, 2) : 0
              }));
          }

          // Family
          if (raw.family && typeof raw.family === 'object') {
            const fm = raw.family;
            const st = ['single', 'dating', 'married'].includes(fm.status) ? fm.status : 'single';
            if (st !== 'single' && fm.partner && typeof fm.partner === 'object') {
              const b = fm.partner.bonus && typeof fm.partner.bonus === 'object' ? fm.partner.bonus : {};
              base.family.status = st;
              base.family.partner = {
                id: String(fm.partner.id || 'custom').slice(0, 32),
                name: String(fm.partner.name || 'Партнёр').trim().slice(0, 32) || 'Партнёр',
                role: String(fm.partner.role || 'Партнёр').trim().slice(0, 36) || 'Партнёр',
                upkeep: Utils.isFiniteNum(fm.partner.upkeep) && fm.partner.upkeep >= 0 ? Math.min(10000, fm.partner.upkeep) : 15,
                bonus: {
                  feeRed: Utils.isFiniteNum(b.feeRed) ? Utils.clamp(b.feeRed, 0, 0.2) : 0,
                  xpMult: Utils.isFiniteNum(b.xpMult) ? Utils.clamp(b.xpMult, 0, 0.4) : 0,
                  rentMult: Utils.isFiniteNum(b.rentMult) ? Utils.clamp(b.rentMult, 0, 0.4) : 0,
                  companyMult: Utils.isFiniteNum(b.companyMult) ? Utils.clamp(b.companyMult, 0, 0.4) : 0,
                  passiveMult: Utils.isFiniteNum(b.passiveMult) ? Utils.clamp(b.passiveMult, 0, 0.4) : 0,
                  staffMult: Utils.isFiniteNum(b.staffMult) ? Utils.clamp(b.staffMult, 0, 0.4) : 0,
                  taxRed: Utils.isFiniteNum(b.taxRed) ? Utils.clamp(b.taxRed, 0, 0.05) : 0,
                  prestige: Utils.isFiniteNum(b.prestige) ? Utils.clamp(Math.floor(b.prestige), 0, 2000) : 0
                },
                bonusLabel: String(fm.partner.bonusLabel || '').slice(0, 96),
                city: String(fm.partner.city || '').slice(0, 32),
                trait: String(fm.partner.trait || '').slice(0, 36),
                isCustom: Boolean(fm.partner.isCustom)
              };
            }
            base.family.surname = String(fm.surname || '').trim().slice(0, 24);
            base.family.harmony = Utils.isFiniteNum(fm.harmony) ? Utils.clamp(fm.harmony, 0, 100) : 55;
            base.family.weddingId = typeof fm.weddingId === 'string' ? fm.weddingId : null;
            base.family.weddingPrestige = Utils.isFiniteNum(fm.weddingPrestige) && fm.weddingPrestige >= 0 ? Math.min(1e6, Math.floor(fm.weddingPrestige)) : 0;
            base.family.marriedAt = Utils.isFiniteNum(fm.marriedAt) ? fm.marriedAt : 0;
            base.family.freeDateCd = Utils.isFiniteNum(fm.freeDateCd) && fm.freeDateCd > 0 ? Math.min(600, Math.ceil(fm.freeDateCd)) : 0;
            base.family.bonusPrestige = Utils.isFiniteNum(fm.bonusPrestige) && fm.bonusPrestige >= 0 ? Math.min(1e7, Math.floor(fm.bonusPrestige)) : 0;
            if (Array.isArray(fm.children)) {
              base.family.children = fm.children
                .filter((ch) => ch && typeof ch.name === 'string')
                .slice(0, 6)
                .map((ch) => ({
                  id: String(ch.id || Utils.uid('ch')),
                  name: String(ch.name).trim().slice(0, 24) || 'Наследник',
                  stage: Utils.isFiniteNum(ch.stage) ? Utils.clamp(Math.floor(ch.stage), 0, CATALOG.CHILD_STAGES.length - 1) : 0,
                  bornAt: Utils.isFiniteNum(ch.bornAt) ? ch.bornAt : Date.now()
                }));
            }
          }

          if (raw.taxes && typeof raw.taxes === 'object') {
            const tx = raw.taxes;
            base.taxes.accrued = Utils.isFiniteNum(tx.accrued) && tx.accrued >= 0 ? Utils.roundMoney(tx.accrued) : 0;
            base.taxes.fromTrading = Utils.isFiniteNum(tx.fromTrading) && tx.fromTrading >= 0 ? Utils.roundMoney(tx.fromTrading) : 0;
            base.taxes.fromPassive = Utils.isFiniteNum(tx.fromPassive) && tx.fromPassive >= 0 ? Utils.roundMoney(tx.fromPassive) : 0;
            base.taxes.fromAssets = Utils.isFiniteNum(tx.fromAssets) && tx.fromAssets >= 0 ? Utils.roundMoney(tx.fromAssets) : 0;
            base.taxes.penalties = Utils.isFiniteNum(tx.penalties) && tx.penalties >= 0 ? Utils.roundMoney(tx.penalties) : 0;
            base.taxes.totalPaid = Utils.isFiniteNum(tx.totalPaid) && tx.totalPaid >= 0 ? Utils.roundMoney(tx.totalPaid) : 0;
            base.taxes.overdue = Boolean(tx.overdue) && base.taxes.accrued > 0;
            base.taxes.autoPay = Boolean(tx.autoPay);
            base.taxes.nextCycleSec = Utils.isFiniteNum(tx.nextCycleSec)
              ? Utils.clamp(Math.floor(tx.nextCycleSec), 1, CONFIG.TAX_CYCLE_SECONDS) : CONFIG.TAX_CYCLE_SECONDS;
            if (Array.isArray(tx.history)) {
              base.taxes.history = tx.history
                .filter((h) => h && Utils.isFiniteNum(h.amount) && Utils.isFiniteNum(h.t))
                .slice(0, CONFIG.MAX_TAX_HISTORY);
            }
          }

          if (raw.daily && typeof raw.daily === 'object') {
            base.daily.lastClaimAt = Utils.isFiniteNum(raw.daily.lastClaimAt) && raw.daily.lastClaimAt >= 0 ? raw.daily.lastClaimAt : 0;
            base.daily.streak = Utils.isFiniteNum(raw.daily.streak) ? Utils.clamp(Math.floor(raw.daily.streak), 0, 6) : 0;
          }

          const validAchIds = new Set(CATALOG.ACHIEVEMENTS.map((a) => a.id));
          if (raw.achievements && typeof raw.achievements === 'object') {
            if (Array.isArray(raw.achievements.unlocked)) {
              base.achievements.unlocked = [...new Set(raw.achievements.unlocked.filter((id) => validAchIds.has(id)))];
            }
            if (Array.isArray(raw.achievements.claimed)) {
              base.achievements.claimed = [...new Set(raw.achievements.claimed.filter((id) => validAchIds.has(id)))];
              for (const id of base.achievements.claimed) {
                if (!base.achievements.unlocked.includes(id)) base.achievements.unlocked.push(id);
              }
            }
          }

          if (raw.market && typeof raw.market === 'object') {
            base.market.paused = Boolean(raw.market.paused);
            base.market.tickCount = Utils.isFiniteNum(raw.market.tickCount) && raw.market.tickCount >= 0 ? Math.floor(raw.market.tickCount) : 0;
            base.market.nextEventSec = Utils.isFiniteNum(raw.market.nextEventSec) ? Utils.clamp(Math.floor(raw.market.nextEventSec), 5, 180) : 38;
            if (raw.market.event && typeof raw.market.event === 'object' && Utils.isFiniteNum(raw.market.event.remainingSec) && raw.market.event.remainingSec > 0) {
              base.market.event = {
                title: String(raw.market.event.title || 'Рыночное событие').slice(0, 60),
                desc: String(raw.market.event.desc || '').slice(0, 140),
                targets: raw.market.event.targets === 'ALL' ? 'ALL' : (Array.isArray(raw.market.event.targets) ? raw.market.event.targets.slice(0, 20) : 'ALL'),
                drift: Utils.isFiniteNum(raw.market.event.drift) ? Utils.clamp(raw.market.event.drift, -0.005, 0.005) : 0,
                volMult: Utils.isFiniteNum(raw.market.event.volMult) ? Utils.clamp(raw.market.event.volMult, 0.5, 2.0) : 1,
                tone: ['pos', 'neg', 'neu'].includes(raw.market.event.tone) ? raw.market.event.tone : 'neu',
                remainingSec: Utils.clamp(Math.floor(raw.market.event.remainingSec), 1, 120)
              };
            }
          }

          if (raw.stats && typeof raw.stats === 'object') {
            const st = raw.stats;
            base.stats.tradesCount = Utils.isFiniteNum(st.tradesCount) && st.tradesCount >= 0 ? Math.floor(st.tradesCount) : base.trades.length;
            base.stats.totalVolume = Utils.isFiniteNum(st.totalVolume) && st.totalVolume >= 0 ? Utils.roundMoney(st.totalVolume) : 0;
            base.stats.totalFeesPaid = Utils.isFiniteNum(st.totalFeesPaid) && st.totalFeesPaid >= 0 ? Utils.roundMoney(st.totalFeesPaid) : 0;
            base.stats.realizedPnl = Utils.isFiniteNum(st.realizedPnl) ? Utils.roundMoney(st.realizedPnl) : 0;
            base.stats.totalPassiveEarned = Utils.isFiniteNum(st.totalPassiveEarned) && st.totalPassiveEarned >= 0 ? Utils.roundMoney(st.totalPassiveEarned) : 0;
            base.stats.totalInvestorCapital = Utils.isFiniteNum(st.totalInvestorCapital) && st.totalInvestorCapital >= 0 ? Utils.roundMoney(st.totalInvestorCapital) : 0;
            base.stats.eventsAttended = Utils.isFiniteNum(st.eventsAttended) && st.eventsAttended >= 0 ? Math.floor(st.eventsAttended) : 0;
            base.stats.txSeq = Utils.isFiniteNum(st.txSeq) && st.txSeq >= 0 ? Math.floor(st.txSeq) : base.trades.length;
          }

          if (raw.prefs && typeof raw.prefs === 'object') {
            base.prefs.selectedCoin = coinTickers.has(raw.prefs.selectedCoin) ? raw.prefs.selectedCoin : base.coins[0].ticker;
            base.prefs.chartMode = ['price', 'portfolio', 'balance'].includes(raw.prefs.chartMode) ? raw.prefs.chartMode : 'price';
            base.prefs.chartRange = ['1h', '24h', '7d', '30d', 'all'].includes(raw.prefs.chartRange) ? raw.prefs.chartRange : '24h';
            base.prefs.speed = [1, 2, 5, 10].includes(Number(raw.prefs.speed)) ? Number(raw.prefs.speed) : 1;
            base.prefs.tutorialDone = Boolean(raw.prefs.tutorialDone);
            base.prefs.tutorialRewarded = Boolean(raw.prefs.tutorialRewarded);
            base.prefs.welcomeDone = raw.prefs.welcomeDone !== undefined ? Boolean(raw.prefs.welcomeDone) : true;
            const goal = raw.prefs.assetGoal;
            if (goal && (goal.kind === 'estate' || goal.kind === 'property')) {
              const catalog = goal.kind === 'estate' ? CATALOG.REAL_ESTATE : CATALOG.PROPERTY;
              const owned = goal.kind === 'estate' ? base.realEstate.owned : base.property;
              if (catalog.some((item) => item.id === goal.id) && !owned[goal.id]) {
                base.prefs.assetGoal = { kind: goal.kind, id: goal.id };
              }
            }
          }

          return base;
        },
        save(silent = true) {
          try {
            state.savedAt = Date.now();
            let persistedState = state;
            if (window.AurumCloud?.snapshot?.().user && cloudLocalStateBackup) {
              persistedState = JSON.parse(JSON.stringify(state));
              persistedState.player.balance = cloudLocalStateBackup.player.balance;
              persistedState.player.level = cloudLocalStateBackup.player.level;
              persistedState.player.xp = cloudLocalStateBackup.player.xp;
              persistedState.realEstate = JSON.parse(JSON.stringify(cloudLocalStateBackup.realEstate));
              persistedState.property = JSON.parse(JSON.stringify(cloudLocalStateBackup.property));
            }
            localStorage.setItem(CONFIG.KEYS.STATE, Storage.serialize(persistedState));
            scheduleCloudSave();
            const el = document.getElementById('save-status-text');
            if (el) el.textContent = `Сохранено в ${Utils.fmtTime(state.savedAt)}`;
            if (!silent) Render.toast('Прогресс сохранён', 'Состояние игры записано в localStorage.', 'success');
            return true;
          } catch (err) {
            console.warn('AURUM save error:', err);
            const el = document.getElementById('save-status-text');
            if (el) el.textContent = 'Ошибка сохранения (квота)';
            if (!silent) Render.toast('Ошибка сохранения', 'Недостаточно места в локальном хранилище браузера.', 'error');
            return false;
          }
        },
        load() {
          try {
            const raw = localStorage.getItem(CONFIG.KEYS.STATE);
            if (!raw) return false;
            const parsed = Storage.parseEnvelope(raw);
            if (!parsed.ok) return false;
            const clean = Storage.sanitizeState(parsed.data);
            if (!clean) return false;
            state = clean;
            ui.lastBalance = state.player.balance;
            return true;
          } catch (err) {
            console.warn('AURUM load error:', err);
            return false;
          }
        },
        createBackup(silent = false) {
          try {
            state.savedAt = Date.now();
            localStorage.setItem(CONFIG.KEYS.BACKUP, Storage.serialize(state));
            if (!silent) Render.toast('Резервная копия создана', 'Локальный снимок прогресса сохранён.', 'success');
            return true;
          } catch {
            if (!silent) Render.toast('Ошибка копирования', 'Не удалось записать резервную копию.', 'error');
            return false;
          }
        },
        getBackupInfo() {
          try {
            const raw = localStorage.getItem(CONFIG.KEYS.BACKUP);
            if (!raw) return null;
            const parsed = Storage.parseEnvelope(raw);
            if (!parsed.ok || !parsed.data || !parsed.data.player) return null;
            return {
              name: String(parsed.data.player.name || 'Трейдер'),
              balance: Number(parsed.data.player.balance || 0),
              level: Number(parsed.data.player.level || 1),
              savedAt: Number(parsed.data.savedAt || Date.now())
            };
          } catch {
            return null;
          }
        },
        restoreBackup() {
          try {
            const raw = localStorage.getItem(CONFIG.KEYS.BACKUP);
            if (!raw) {
              Render.toast('Нет резервной копии', 'Сначала создайте резервное сохранение.', 'warn');
              return false;
            }
            const parsed = Storage.parseEnvelope(raw);
            if (!parsed.ok) {
              Render.toast('Повреждённый бэкап', parsed.error, 'error');
              return false;
            }
            const clean = Storage.sanitizeState(parsed.data);
            if (!clean) {
              Render.toast('Ошибка восстановления', 'Данные резервной копии не прошли проверку.', 'error');
              return false;
            }
            Charts.destroyAll();
            state = clean;
            ui.lastBalance = state.player.balance;
            TickLoop.resetAccumulators();
            Storage.save(true);
            Render.all();
            Render.toast('Прогресс восстановлен', 'Загружена последняя резервная копия.', 'success');
            return true;
          } catch {
            Render.toast('Ошибка восстановления', 'Не удалось прочитать резервную копию.', 'error');
            return false;
          }
        },
        exportJSON() {
          try {
            state.savedAt = Date.now();
            const content = Storage.serialize(state);
            const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            const stamp = new Date().toISOString().slice(0, 10);
            a.href = url;
            a.download = `aurum-save-${stamp}.json`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
            Render.toast('Экспорт завершён', `Файл aurum-save-${stamp}.json скачан.`, 'success');
          } catch {
            Render.toast('Ошибка экспорта', 'Не удалось сформировать файл сохранения.', 'error');
          }
        },
        importJSON(rawText) {
          const parsed = Storage.parseEnvelope(rawText);
          if (!parsed.ok) {
            Render.toast('Ошибка импорта', parsed.error, 'error');
            return false;
          }
          const clean = Storage.sanitizeState(parsed.data);
          if (!clean) {
            Render.toast('Ошибка импорта', 'Файл не содержит корректного сохранения AURUM.', 'error');
            return false;
          }
          Storage.createBackup(true);
          Charts.destroyAll();
          state = clean;
          ui.lastBalance = state.player.balance;
          TickLoop.resetAccumulators();
          Storage.save(true);
          Render.all();
          const note = parsed.checksumOk
            ? 'Прогресс успешно импортирован. Текущая сессия сохранена в резервную копию.'
            : 'Файл импортирован после проверки и очистки значений (контрольная сумма отличалась).';
          Render.toast('Импорт выполнен', note, parsed.checksumOk ? 'success' : 'warn');
          return true;
        },
        resetProgress() {
          Storage.createBackup(true);
          Charts.destroyAll();
          const prevName = state.player.name;
          const prevGender = state.account?.gender || '';
          state = createDefaultState(prevName);
          state.account.gender = prevGender;
          state.prefs.welcomeDone = true;
          ui.lastBalance = state.player.balance;
          TickLoop.resetAccumulators();
          ui.tradeQty = '';
          ui.tradeUsd = '';
          ui.tradeLimitPrice = '';
          ui.tradeError = '';
          Storage.save(true);
          Render.all();
          Render.toast('Прогресс сброшен', 'Создана новая сессия. Предыдущее состояние сохранено в резервной копии.', 'info');
        },
        // Saved multi-profile local slots (so switching profiles never loses data)
        loadProfilesMap() {
          try {
            const raw = localStorage.getItem(CONFIG.KEYS.PROFILES);
            if (!raw) return {};
            const parsed = JSON.parse(raw);
            return parsed && typeof parsed === 'object' ? parsed : {};
          } catch {
            return {};
          }
        },
        saveProfileSnapshot(st) {
          try {
            const map = Storage.loadProfilesMap();
            map[st.profileId] = Storage.serialize(st);
            localStorage.setItem(CONFIG.KEYS.PROFILES, JSON.stringify(map));
          } catch {
            // Silently ignore if quota exceeded on optional secondary snapshots
          }
        },
        deleteProfileSnapshot(profileId) {
          try {
            const map = Storage.loadProfilesMap();
            delete map[profileId];
            localStorage.setItem(CONFIG.KEYS.PROFILES, JSON.stringify(map));
          } catch {}
        }
      };

      // =========================================================================
      // 3. ECONOMY — Уровни, ранги, комиссии, налоги, пассивный доход, награды
      // =========================================================================
      const Economy = {
        xpForLevel(level) {
          return Math.round(150 * Math.pow(1.42, Math.max(0, level - 1)));
        },
        getBuffBonuses() {
          const out = { passiveMult: 0, feeRed: 0, xpMult: 0, rentMult: 0 };
          for (const b of state.buffs) {
            if (b.remainingSec <= 0) continue;
            out.passiveMult += b.passiveMult || 0;
            out.feeRed += b.feeRed || 0;
            out.xpMult += b.xpMult || 0;
            out.rentMult += b.rentMult || 0;
          }
          return out;
        },
        addBuff(id, source, spec) {
          if (!spec || !spec.durationSec) return;
          const existing = state.buffs.find((b) => b.id === id);
          const entry = {
            id,
            source,
            label: spec.label || source,
            remainingSec: Math.ceil(spec.durationSec),
            passiveMult: spec.passiveMult || 0,
            feeRed: spec.feeRed || 0,
            xpMult: spec.xpMult || 0,
            rentMult: spec.rentMult || 0
          };
          if (existing) {
            Object.assign(existing, entry, { remainingSec: Math.max(existing.remainingSec, entry.remainingSec) });
          } else {
            state.buffs.push(entry);
            if (state.buffs.length > 10) state.buffs.shift();
          }
        },
        tickBuffs() {
          if (!state.buffs.length) return false;
          let changed = false;
          for (const b of state.buffs) {
            b.remainingSec -= 1;
            if (b.remainingSec <= 0) changed = true;
          }
          if (changed) state.buffs = state.buffs.filter((b) => b.remainingSec > 0);
          return changed;
        },
        getPrestigeBreakdown() {
          const realEstate = RealEstate.getPrestige();
          const property = Property.getPrestige();
          const education = Education.getPrestige();
          const staff = Staff.getTotals().prestige;
          const events = state.socialEvents.bonusPrestige || 0;
          const family = Family.getPrestige();
          const total = Math.max(0, Math.floor(realEstate + property + education + staff + events + family));
          return { realEstate, property, education, staff, events, family, total };
        },
        getPrestige() {
          return Economy.getPrestigeBreakdown().total;
        },
        getPrestigeIncomeBonus() {
          // +1% к бизнес-доходу за каждые 100 очков престижа, до +120%
          return Math.min(1.20, Economy.getPrestige() * 0.0001);
        },
        getXpMultiplier() {
          const upg = (state.upgrades.xp_terminal || 0) * 0.20;
          const staffBonus = Staff.getTotals().xpMult;
          const edu = Education.getBonuses().xpMult;
          const prop = Property.getBonuses().xpMult;
          const fam = Family.getBonuses().xpMult;
          const buff = Economy.getBuffBonuses().xpMult;
          return 1 + upg + staffBonus + edu + prop + fam + buff;
        },
        getStudySpeedMultiplier() {
          return 1 + (state.upgrades.edu_mentor || 0) * 0.18;
        },
        addXP(baseAmount) {
          // In authenticated cloud sessions, XP is granted only by server-validated RPC transactions.
          // Other local-only game activities will receive server XP after their economy RPCs are ported.
          if (window.AurumCloud?.snapshot?.().user) return;
          if (!Utils.isFiniteNum(baseAmount) || baseAmount <= 0) return;
          const gained = Math.max(1, Math.round(baseAmount * Economy.getXpMultiplier()));
          state.player.xp += gained;
          let leveled = false;
          while (state.player.xp >= Economy.xpForLevel(state.player.level)) {
            state.player.xp -= Economy.xpForLevel(state.player.level);
            state.player.level += 1;
            const bonus = Utils.roundMoney(600 * state.player.level);
            state.player.balance = Utils.roundMoney(state.player.balance + bonus);
            leveled = true;
            Render.toast(
              `Новый уровень: ${state.player.level}`,
              `Получена премия ${Utils.fmtMoney(bonus)}. Открыты новые возможности развития.`,
              'info'
            );
          }
          if (leveled) {
            Economy.checkAchievements();
            Portfolio.recordSnapshot();
          }
        },
        getRank() {
          const nw = Portfolio.getNetWorth();
          const lvl = state.player.level;
          let current = CATALOG.RANKS[0];
          let next = null;
          for (let i = 0; i < CATALOG.RANKS.length; i++) {
            const r = CATALOG.RANKS[i];
            if (lvl >= r.level && nw >= r.netWorth) {
              current = r;
              next = CATALOG.RANKS[i + 1] || null;
            }
          }
          return { current, next };
        },
        getFeeRate() {
          const upgRed = (state.upgrades.order_opt || 0) * 0.07;
          const empRed = Staff.getTotals().feeRed;
          const invRed = Investors.getBonuses().feeRed;
          const eduRed = Education.getBonuses().feeRed;
          const propRed = Property.getBonuses().feeRed;
          const famRed = Family.getBonuses().feeRed;
          const buffRed = Economy.getBuffBonuses().feeRed;
          const permMult = Math.max(0.14, 1 - upgRed - empRed - invRed - eduRed - propRed - famRed);
          const buffMult = Math.max(0.45, 1 - buffRed);
          return Math.max(CONFIG.MIN_FEE_RATE, CONFIG.BASE_FEE_RATE * permMult * buffMult);
        },
        getTaxBracket() {
          const nw = Portfolio.getNetWorth();
          let b = CATALOG.TAX_BRACKETS[0];
          for (const br of CATALOG.TAX_BRACKETS) {
            if (nw >= br.min) b = br;
          }
          return b;
        },
        getTaxBreakdown() {
          const base = Economy.getTaxBracket().rate;
          const upgRed = (state.upgrades.tax_struct || 0) * 0.01;
          const empRed = Staff.getTotals().taxRed;
          const eduRed = Education.getBonuses().taxRed;
          const famRed = Family.getBonuses().taxRed;
          const effective = Utils.clamp(base - upgRed - empRed - eduRed - famRed, CONFIG.MIN_TAX_RATE, 0.45);
          return { base, upgRed, empRed, eduRed, famRed, effective };
        },
        getTaxRate() {
          return Economy.getTaxBreakdown().effective;
        },
        getStaffCapacity() {
          const fromCompanies = CATALOG.COMPANIES.reduce((s, c) => s + (state.companies[c.id] || 0) * c.staff, 0);
          const fromUpg = (state.upgrades.hr_expand || 0) * 2;
          return CONFIG.BASE_STAFF_CAPACITY + fromCompanies + fromUpg;
        },
        getStaffUsed() {
          if (state.staff && Array.isArray(state.staff.roster)) return state.staff.roster.length;
          return Object.values(state.employees).reduce((a, b) => a + b, 0);
        },
        getStaffMultiplier() {
          return 1 + (state.upgrades.staff_train || 0) * 0.15 + Education.getBonuses().staffMult + Family.getBonuses().staffMult;
        },
        getCompanyMultiplier() {
          const staffMult = Economy.getStaffMultiplier();
          const corpInfra = 1 + (state.upgrades.corp_infra || 0) * 0.15;
          const empComp = Staff.getTotals().companyMult * staffMult;
          const invComp = Investors.getBonuses().companyMult;
          const eduComp = Education.getBonuses().companyMult;
          const propComp = Property.getBonuses().companyMult;
          const famComp = Family.getBonuses().companyMult;
          return corpInfra * (1 + empComp + invComp + eduComp + propComp + famComp);
        },
        getRentMultiplier() {
          const upg = (state.upgrades.estate_mgmt || 0) * 0.14;
          const emp = Staff.getTotals().rentMult;
          const edu = Education.getBonuses().rentMult;
          const prop = Property.getBonuses().rentMult;
          const fam = Family.getBonuses().rentMult;
          const buff = Economy.getBuffBonuses().rentMult;
          return 1 + upg + emp + edu + prop + fam + buff;
        },
        getPassiveBreakdown() {
          const staffMult = Economy.getStaffMultiplier();
          const companyMult = Economy.getCompanyMultiplier();
          const rentMult = Economy.getRentMultiplier();
          const edu = Education.getBonuses();
          const fam = Family.getBonuses();
          const buff = Economy.getBuffBonuses();
          const prestigeBonus = Economy.getPrestigeIncomeBonus();
          const overdueMult = state.taxes.overdue ? CONFIG.OVERDUE_EFFICIENCY : 1;

          const globalMult = (1 + (state.upgrades.algo_route || 0) * 0.12 + edu.passiveMult + fam.passiveMult + buff.passiveMult + prestigeBonus) * overdueMult;

          const rawCompanies = CATALOG.COMPANIES.reduce(
            (s, c) => s + (state.companies[c.id] || 0) * c.income, 0
          );
          const companiesBase = rawCompanies * companyMult;
          const companiesIncome = companiesBase * globalMult;

          const stTotals = Staff.getTotals();
          const staffBase = stTotals.directIncome * staffMult;
          const staffDirect = staffBase * globalMult;

          const rentIncome = RealEstate.getGrossRent() * rentMult * overdueMult;
          const heirsIncome = Family.getHeirsIncome() * overdueMult;

          const payroll = stTotals.salary;
          const estateUpkeep = RealEstate.getUpkeep();
          const propUpkeep = Property.getUpkeep();
          const familyUpkeep = Family.getUpkeep();
          const totalExpenses = payroll + estateUpkeep + propUpkeep + familyUpkeep;

          const gross = companiesIncome + staffDirect + rentIncome + heirsIncome;
          const businessOp = companiesIncome + staffDirect - payroll;
          const equityShare = Investors.getTotalEquity();
          const investorCut = businessOp > 0 ? businessOp * equityShare : 0;
          const operating = gross - totalExpenses;
          const netBeforeTax = operating - investorCut;
          const taxRate = Economy.getTaxRate();
          const taxPerSec = netBeforeTax > 0 ? netBeforeTax * taxRate : 0;

          return {
            companiesBase,
            companiesIncome,
            staffDirect,
            rentIncome,
            heirsIncome,
            payroll,
            estateUpkeep,
            propUpkeep,
            familyUpkeep,
            totalExpenses,
            globalMult,
            companyMult,
            rentMult,
            staffMult,
            prestigeBonus,
            gross,
            businessOp,
            operating,
            equityShare,
            investorCut,
            netBeforeTax,
            taxPerSec,
            netAfterTax: netBeforeTax - taxPerSec
          };
        },
        getDailyRewardAmount(dayIdx = state.daily.streak) {
          const base = CONFIG.DAILY_REWARDS[Utils.clamp(dayIdx, 0, 6)];
          const upgMult = 1 + (state.upgrades.loyalty_prog || 0) * 0.25;
          const lvlMult = 1 + (state.player.level - 1) * 0.08;
          return Utils.roundMoney(base * upgMult * lvlMult);
        },
        getDailyStatus() {
          const now = Date.now();
          if (!state.daily.lastClaimAt) {
            return { ready: true, remainingMs: 0, streak: 0 };
          }
          const elapsed = now - state.daily.lastClaimAt;
          if (elapsed >= CONFIG.DAILY_RESET_MS) {
            return { ready: true, remainingMs: 0, streak: 0 };
          }
          if (elapsed >= CONFIG.DAILY_COOLDOWN_MS) {
            return { ready: true, remainingMs: 0, streak: state.daily.streak };
          }
          return {
            ready: false,
            remainingMs: CONFIG.DAILY_COOLDOWN_MS - elapsed,
            streak: state.daily.streak
          };
        },
        claimDaily() {
          const st = Economy.getDailyStatus();
          if (!st.ready) {
            Render.toast('Награда ещё недоступна', `Подождите ${Utils.fmtDuration(st.remainingMs / 1000)}.`, 'warn');
            return false;
          }
          const amt = Economy.getDailyRewardAmount(st.streak);
          const xp = 60 + st.streak * 25;
          state.player.balance = Utils.roundMoney(state.player.balance + amt);
          state.daily.lastClaimAt = Date.now();
          state.daily.streak = (st.streak + 1) % 7;
          Economy.addXP(xp);
          Portfolio.recordSnapshot();
          Storage.save(true);
          Render.toast(`Награда дня ${st.streak + 1}`, `Зачислено ${Utils.fmtMoney(amt)} и +${xp} XP.`, 'success');
          return true;
        },
        checkAchievements() {
          let newly = 0;
          for (const ach of CATALOG.ACHIEVEMENTS) {
            if (!state.achievements.unlocked.includes(ach.id) && ach.check(state)) {
              state.achievements.unlocked.push(ach.id);
              newly++;
              Render.toast(`Достижение: ${ach.name}`, 'Откройте окно «Достижения», чтобы забрать награду.', 'info');
            }
          }
          return newly;
        },
        getClaimableAchCount() {
          return state.achievements.unlocked.filter((id) => !state.achievements.claimed.includes(id)).length;
        },
        claimAchievement(id) {
          const ach = CATALOG.ACHIEVEMENTS.find((a) => a.id === id);
          if (!ach) return false;
          if (!state.achievements.unlocked.includes(id) || state.achievements.claimed.includes(id)) return false;
          state.achievements.claimed.push(id);
          state.player.balance = Utils.roundMoney(state.player.balance + ach.reward);
          Economy.addXP(ach.xp);
          Portfolio.recordSnapshot();
          Storage.save(true);
          Render.toast(`Награда получена`, `${ach.name}: +${Utils.fmtMoney(ach.reward)}.`, 'success');
          return true;
        },
        claimAllAchievements() {
          const pending = CATALOG.ACHIEVEMENTS.filter(
            (a) => state.achievements.unlocked.includes(a.id) && !state.achievements.claimed.includes(a.id)
          );
          if (!pending.length) return false;
          let totalCash = 0;
          let totalXp = 0;
          for (const a of pending) {
            state.achievements.claimed.push(a.id);
            totalCash += a.reward;
            totalXp += a.xp;
          }
          state.player.balance = Utils.roundMoney(state.player.balance + totalCash);
          Economy.addXP(totalXp);
          Portfolio.recordSnapshot();
          Storage.save(true);
          Render.toast(`Получено наград: ${pending.length}`, `Зачислено ${Utils.fmtMoney(totalCash)} и опыт за достижения.`, 'success');
          return true;
        }
      };

      // =========================================================================
      // 4. MARKET — Локальная симуляция котировок, события, создание монет
      // =========================================================================
      const Market = {
        getCoin(ticker) {
          return state.coins.find((c) => c.ticker === ticker) || state.coins[0] || null;
        },
        tick() {
          if (state.market.paused) return;
          state.market.tickCount += 1;

          // Update market event lifecycle
          if (state.market.event) {
            state.market.event.remainingSec -= 1;
            if (state.market.event.remainingSec <= 0) {
              state.market.event = null;
              state.market.nextEventSec = 36 + Math.floor(Math.random() * 44);
            }
          } else {
            state.market.nextEventSec -= 1;
            if (state.market.nextEventSec <= 0) {
              const tpl = CATALOG.MARKET_EVENTS[Math.floor(Math.random() * CATALOG.MARKET_EVENTS.length)];
              const dur = tpl.dur[0] + Math.floor(Math.random() * (tpl.dur[1] - tpl.dur[0] + 1));
              state.market.event = {
                title: tpl.title,
                desc: tpl.desc,
                targets: tpl.targets,
                drift: tpl.drift,
                volMult: tpl.volMult,
                tone: tpl.tone,
                remainingSec: dur
              };
            }
          }

          const ev = state.market.event;
          const zMarket = Utils.randNorm(); // общий рыночный фактор (однофакторная модель корреляции)
          const tc = state.market.tickCount;

          for (const coin of state.coins) {
            coin.prevPrice = coin.price;

            const isTargeted = ev && (ev.targets === 'ALL' || (Array.isArray(ev.targets) && ev.targets.includes(coin.ticker)));
            const evDrift = isTargeted ? ev.drift : 0;

            // Лог-доходность: GBM + GARCH(1,1) + скачки Мертона + возврат к среднему (OU) + поток ордеров
            const ret = Market.stepReturn(coin, zMarket, isTargeted ? ev.volMult : 1, evDrift);

            const minP = Math.max(coin.initialPrice * 0.08, 1e-8);
            const maxP = coin.initialPrice * 18;
            const nextP = Utils.roundPrice(Utils.clamp(coin.price * Math.exp(ret), minP, maxP));

            if (nextP > 0) {
              coin.price = nextP;
              // Slow anchor adaptation so long-term trends stay alive
              coin.basePrice = coin.basePrice * 0.9992 + nextP * 0.0008;
            }

            // Агрегация тика в OHLCV-свечи всех таймфреймов, объём и 24ч-статистика
            Market.pushTick(coin, ret, tc);

            // Update multi-resolution rolling histories
            const h = coin.history;
            h.h1h.push(coin.price);
            if (h.h1h.length > 90) h.h1h.shift();

            if (tc % 8 === 0) {
              h.h24h.push(coin.price);
              if (h.h24h.length > 72) h.h24h.shift();
            } else {
              h.h24h[h.h24h.length - 1] = coin.price;
            }

            if (tc % 28 === 0) {
              h.h7d.push(coin.price);
              if (h.h7d.length > 72) h.h7d.shift();
            } else {
              h.h7d[h.h7d.length - 1] = coin.price;
            }

            if (tc % 72 === 0) {
              h.h30d.push(coin.price);
              if (h.h30d.length > 72) h.h30d.shift();
            } else {
              h.h30d[h.h30d.length - 1] = coin.price;
            }

            if (tc % 20 === 0) {
              h.hAll.push(coin.price);
              if (h.hAll.length > 120) {
                // Pairwise downsample keeping exact latest price
                const compact = [];
                for (let i = 0; i < h.hAll.length - 1; i += 2) {
                  compact.push(Utils.roundPrice((h.hAll[i] + h.hAll[i + 1]) / 2));
                }
                compact.push(coin.price);
                h.hAll = compact;
              }
            } else {
              h.hAll[h.hAll.length - 1] = coin.price;
            }

            Market.refresh24h(coin);
          }
        },
        getCoinHistory(coin, range) {
          if (!coin || !coin.history) return [];
          const map = { '1h': 'h1h', '24h': 'h24h', '7d': 'h7d', '30d': 'h30d', 'all': 'hAll' };
          return coin.history[map[range] || 'h24h'] || coin.history.h24h;
        },
        togglePause() {
          state.market.paused = !state.market.paused;
          Storage.save(true);
          Render.toast(
            state.market.paused ? 'Рынок на паузе' : 'Рынок возобновлён',
            state.market.paused ? 'Движение цен и пассивный доход приостановлены.' : 'Игровые котировки снова обновляются.',
            'info'
          );
          Render.updateTopControls();
          Render.patchTick();
        },
        setSpeed(spd) {
          const v = [1, 2, 5, 10].includes(Number(spd)) ? Number(spd) : 1;
          state.prefs.speed = v;
          Storage.save(true);
          Render.updateTopControls();
        },
        getSentiment() {
          if (window.AurumCloud?.snapshot?.().user) return { score: 50, label: 'История недоступна', cls: 'text-gold' };
          if (!state.coins.length) return { score: 50, label: 'Нейтрально', cls: 'text-gold' };
          const avg = state.coins.reduce((s, c) => s + (c.change24h || 0), 0) / state.coins.length;
          const score = Utils.clamp(Math.round(50 + avg * 6.5), 5, 95);
          if (score >= 72) return { score, label: 'Эйфория', cls: 'text-pos' };
          if (score >= 56) return { score, label: 'Жадность', cls: 'text-pos' };
          if (score <= 28) return { score, label: 'Паника', cls: 'text-neg' };
          if (score <= 44) return { score, label: 'Страх', cls: 'text-neg' };
          return { score, label: 'Нейтрально', cls: 'text-gold' };
        },
        getListingFee() {
          const customCount = state.coins.filter((c) => c.isCustom).length;
          return Utils.roundMoney(CONFIG.COIN_LISTING_BASE * Math.pow(CONFIG.COIN_LISTING_MULT, customCount));
        },
        createCustomCoin({ name, ticker, symbol, price, supply }) {
          const cleanName = String(name ?? '').trim().slice(0, 32);
          const cleanTicker = String(ticker ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
          const cleanSymbol = String(symbol ?? '').trim().slice(0, 2) || cleanTicker.charAt(0);
          const numPrice = Utils.parsePositive(price);
          const numSupply = Utils.parsePositive(supply);
          const fee = Market.getListingFee();

          if (cleanName.length < 2) return { ok: false, error: 'Название должно содержать минимум 2 символа.' };
          if (cleanTicker.length < 1) return { ok: false, error: 'Укажите тикер (латинские буквы и цифры, 1–10 символов).' };
          if (state.coins.some((c) => c.ticker === cleanTicker)) {
            return { ok: false, error: `Тикер ${cleanTicker} уже существует. Выберите уникальный.` };
          }
          if (!Number.isFinite(numPrice) || numPrice < 0.000001 || numPrice > 10000000) {
            return { ok: false, error: 'Начальная цена должна быть от $0.000001 до $10 000 000.' };
          }
          if (!Number.isFinite(numSupply) || numSupply < 1 || numSupply > 1e15) {
            return { ok: false, error: 'Общее количество монет должно быть от 1 до 1 000 000 000 000 000.' };
          }
          if (state.player.balance < fee - 1e-9) {
            return { ok: false, error: `Недостаточно средств для листинга. Требуется ${Utils.fmtMoney(fee)}.` };
          }

          const mcap = numPrice * numSupply;
          let vol = 0.0082;
          if (mcap >= 1e10) vol = 0.0052;
          else if (mcap >= 1e8) vol = 0.0068;
          else if (mcap < 1e6) vol = 0.0115;

          const coin = Utils.makeCoin({
            name: cleanName,
            ticker: cleanTicker,
            symbol: cleanSymbol,
            price: numPrice,
            supply: Math.round(numSupply),
            vol,
            vol24h: Math.max(25000, Math.min(mcap * 0.035, 2e11))
          }, true);

          state.player.balance = Math.max(0, Utils.roundMoney(state.player.balance - fee));
          CoinBots.ensure(coin);
          state.coins.push(coin);
          Economy.addXP(110);
          Economy.checkAchievements();
          Portfolio.recordSnapshot();
          Storage.save(true);
          Render.toast('Монета размещена', `${coin.name} (${coin.ticker}) на бирже по ${Utils.fmtPrice(coin.price)}. Автономные боты уже торгуют ею.`, 'success');
          return { ok: true, coin };
        },
        deleteCustomCoin(ticker) {
          const idx = state.coins.findIndex((c) => c.ticker === ticker && c.isCustom);
          if (idx === -1) return { ok: false, error: 'Можно удалять только пользовательские монеты.' };
          const holding = state.portfolio[ticker];
          if (holding && holding.qty > 1e-8) {
            return { ok: false, error: `Сначала продайте ${Utils.fmtQty(holding.qty)} ${ticker} из портфеля.` };
          }
          state.coins.splice(idx, 1);
          state.limitOrders = state.limitOrders.filter((o) => o.ticker !== ticker);
          if (state.prefs.selectedCoin === ticker) {
            state.prefs.selectedCoin = state.coins[0].ticker;
          }
          Charts.destroySparkline(ticker);
          Storage.save(true);
          Render.toast('Монета удалена', `Актив ${ticker} снят с торгов.`, 'info');
          return { ok: true };
        }
      };

      // =========================================================================
      // 5. TRADING — Рыночная покупка/продажа, комиссии, PnL, защита от дублей
      // =========================================================================
      const Trading = {
        maxBuyQty(ticker) {
          const coin = Market.getCoin(ticker);
          if (!coin || coin.price <= 0 || state.player.balance <= 0) return 0;
          const feeRate = Economy.getFeeRate();
          let qty = Utils.floorQty(state.player.balance / (coin.price * (1 + feeRate)), 8);
          // Guard against rounding pushing total 1 cent over balance
          let guard = 0;
          while (qty > 0 && guard < 20) {
            const gross = qty * coin.price;
            const fee = Utils.roundMoney(gross * feeRate);
            if (Utils.roundMoney(gross + fee) <= state.player.balance + 1e-9) break;
            qty = Utils.floorQty(qty - Math.max(qty * 1e-6, 1e-8), 8);
            guard++;
          }
          return Math.max(0, qty);
        },
        quote(ticker, side, rawQty) {
          const coin = Market.getCoin(ticker);
          const qty = Utils.parsePositive(rawQty);
          const feeRate = Economy.getFeeRate();
          if (!coin || !Number.isFinite(qty)) {
            return { valid: false, coin, qty: 0, gross: 0, fee: 0, total: 0, feeRate, estPnl: null };
          }
          const gross = qty * coin.price;
          const fee = Utils.roundMoney(gross * feeRate);
          if (side === 'buy') {
            const total = Utils.roundMoney(gross + fee);
            return { valid: true, coin, qty, gross: Utils.roundMoney(gross), fee, total, feeRate, estPnl: null };
          }
          const holding = state.portfolio[coin.ticker];
          const net = Math.max(0, Utils.roundMoney(gross - fee));
          const estPnl = holding && holding.qty > 0 ? Utils.roundMoney(net - holding.avgPrice * qty) : null;
          return { valid: true, coin, qty, gross: Utils.roundMoney(gross), fee, total: net, feeRate, estPnl };
        },
        execute(ticker, side, rawQty) {
          if (ui.tradeLock) return { ok: false, error: 'Операция уже выполняется.' };
          ui.tradeLock = true;
          try {
            const coin = Market.getCoin(ticker);
            if (!coin || coin.price <= 0) return { ok: false, error: 'Актив не найден.' };
            if (side !== 'buy' && side !== 'sell') return { ok: false, error: 'Неверный тип операции.' };

            let qty = Utils.parsePositive(rawQty);
            if (!Number.isFinite(qty) || qty <= 0) {
              return { ok: false, error: 'Введите корректное положительное количество.' };
            }

            const feeRate = Economy.getFeeRate();

            if (side === 'buy') {
              qty = Utils.roundQty(qty, 8);
              const gross = qty * coin.price;
              const fee = Utils.roundMoney(gross * feeRate);
              const totalCost = Utils.roundMoney(gross + fee);

              if (totalCost < 0.01) {
                return { ok: false, error: 'Минимальная сумма сделки — $0.01.' };
              }
              if (totalCost > state.player.balance + 1e-9) {
                return { ok: false, error: `Недостаточно средств. Нужно ${Utils.fmtMoney(totalCost)}, доступно ${Utils.fmtMoney(state.player.balance)}.` };
              }

              state.player.balance = Math.max(0, Utils.roundMoney(state.player.balance - totalCost));
              const prev = state.portfolio[coin.ticker];
              if (prev && prev.qty > 0) {
                const newQty = Utils.roundQty(prev.qty + qty, 8);
                const newAvg = (prev.qty * prev.avgPrice + totalCost) / newQty;
                state.portfolio[coin.ticker] = { qty: newQty, avgPrice: newAvg };
              } else {
                state.portfolio[coin.ticker] = { qty, avgPrice: totalCost / qty };
              }

              state.stats.txSeq += 1;
              const tx = {
                id: `tx_${state.stats.txSeq}_${Date.now().toString(36)}`,
                side: 'buy',
                ticker: coin.ticker,
                qty,
                price: coin.price,
                gross: Utils.roundMoney(gross),
                fee,
                total: totalCost,
                realizedPnl: null,
                t: Date.now()
              };
              state.trades.unshift(tx);
              if (state.trades.length > CONFIG.MAX_TRADES_STORED) state.trades.length = CONFIG.MAX_TRADES_STORED;

              state.stats.tradesCount += 1;
              state.stats.totalVolume = Utils.roundMoney(state.stats.totalVolume + gross);
              state.stats.totalFeesPaid = Utils.roundMoney(state.stats.totalFeesPaid + fee);

              const xpGain = Utils.clamp(Math.floor(Math.sqrt(gross) * 0.45), 2, 140);
              Economy.addXP(xpGain);
              Economy.checkAchievements();
              Portfolio.recordSnapshot();
              Storage.save(true);
              Render.toast(
                `Куплено ${Utils.fmtQty(qty)} ${coin.ticker}`,
                `По цене ${Utils.fmtPrice(coin.price)} · списано ${Utils.fmtMoney(totalCost)} (комиссия ${Utils.fmtMoney(fee)}).`,
                'success'
              );
              return { ok: true, tx };
            } else {
              const holding = state.portfolio[coin.ticker];
              if (!holding || holding.qty <= 1e-9) {
                return { ok: false, error: `В портфеле нет ${coin.ticker} для продажи.` };
              }
              // Snap tiny rounding difference to exact holding so 100% never leaves dust
              if (Math.abs(qty - holding.qty) <= Math.max(holding.qty * 1e-7, 1e-8)) {
                qty = holding.qty;
              } else {
                qty = Utils.roundQty(qty, 8);
              }
              if (qty > holding.qty) {
                return { ok: false, error: `Недостаточно ${coin.ticker}. Доступно ${Utils.fmtQty(holding.qty)}.` };
              }

              const isFullClose = qty >= holding.qty - 1e-9;
              const gross = qty * coin.price;
              if (!isFullClose && gross < 0.01) {
                return { ok: false, error: 'Минимальная сумма частичной продажи — $0.01.' };
              }

              const fee = Utils.roundMoney(gross * feeRate);
              const netProceeds = Math.max(0, Utils.roundMoney(gross - fee));
              const costBasis = holding.avgPrice * qty;
              const realizedPnl = Utils.roundMoney(netProceeds - costBasis);

              state.player.balance = Utils.roundMoney(state.player.balance + netProceeds);
              const rem = Utils.roundQty(holding.qty - qty, 8);
              if (rem <= 1e-8 || isFullClose) {
                delete state.portfolio[coin.ticker];
              } else {
                holding.qty = rem;
              }

              if (realizedPnl > 0) {
                Taxes.accrue(realizedPnl * Economy.getTaxRate(), 'trading');
              }

              state.stats.txSeq += 1;
              const tx = {
                id: `tx_${state.stats.txSeq}_${Date.now().toString(36)}`,
                side: 'sell',
                ticker: coin.ticker,
                qty,
                price: coin.price,
                gross: Utils.roundMoney(gross),
                fee,
                total: netProceeds,
                realizedPnl,
                t: Date.now()
              };
              state.trades.unshift(tx);
              if (state.trades.length > CONFIG.MAX_TRADES_STORED) state.trades.length = CONFIG.MAX_TRADES_STORED;

              state.stats.tradesCount += 1;
              state.stats.totalVolume = Utils.roundMoney(state.stats.totalVolume + gross);
              state.stats.totalFeesPaid = Utils.roundMoney(state.stats.totalFeesPaid + fee);
              state.stats.realizedPnl = Utils.roundMoney(state.stats.realizedPnl + realizedPnl);

              const pnlBonusXp = realizedPnl > 0 ? Math.min(80, Math.floor(Math.sqrt(realizedPnl) * 0.5)) : 0;
              const xpGain = Utils.clamp(Math.floor(Math.sqrt(gross) * 0.4) + pnlBonusXp, 2, 180);
              Economy.addXP(xpGain);
              Economy.checkAchievements();
              Portfolio.recordSnapshot();
              Storage.save(true);
              const pnlStr = `PnL: ${Utils.fmtMoney(realizedPnl, true)}`;
              Render.toast(
                `Продано ${Utils.fmtQty(qty)} ${coin.ticker}`,
                `Зачислено ${Utils.fmtMoney(netProceeds)} · ${pnlStr}.`,
                realizedPnl >= 0 ? 'success' : 'warn'
              );
              return { ok: true, tx };
            }
          } finally {
            ui.tradeLock = false;
          }
        },
        placeLimitOrder(ticker, side, rawQty, rawTargetPrice) {
          const coin = Market.getCoin(ticker);
          if (!coin) return { ok: false, error: 'Актив не найден.' };
          if (state.limitOrders.length >= CONFIG.MAX_LIMIT_ORDERS) {
            return { ok: false, error: `Максимум ${CONFIG.MAX_LIMIT_ORDERS} активных лимитных ордеров.` };
          }
          const qty = Utils.roundQty(Utils.parsePositive(rawQty), 8);
          const target = Utils.roundPrice(Utils.parsePositive(rawTargetPrice));
          if (!Number.isFinite(qty) || qty <= 0) return { ok: false, error: 'Введите корректное количество.' };
          if (!Number.isFinite(target) || target <= 0) return { ok: false, error: 'Укажите корректную целевую цену.' };
          if (qty * target < 0.01) return { ok: false, error: 'Минимальная сумма ордера — $0.01.' };

          if (side === 'buy') {
            if (target >= coin.price) return { ok: false, error: `Для лимитной покупки укажите цену ниже ${Utils.fmtPrice(coin.price)}.` };
            const est = Utils.roundMoney(qty * target * (1 + Economy.getFeeRate()));
            if (est > state.player.balance + 1e-9) return { ok: false, error: `Недостаточно средств (нужно ~${Utils.fmtMoney(est)}).` };
          } else {
            if (target <= coin.price) return { ok: false, error: `Для лимитной продажи укажите цену выше ${Utils.fmtPrice(coin.price)}.` };
            const h = state.portfolio[coin.ticker];
            if (!h || h.qty < qty - 1e-9) return { ok: false, error: `Недостаточно ${coin.ticker} в портфеле.` };
          }

          state.limitOrders.unshift({
            id: Utils.uid('lim'),
            ticker: coin.ticker,
            side,
            qty,
            targetPrice: target,
            createdAt: Date.now()
          });
          Storage.save(true);
          Render.toast(
            'Лимитный ордер создан',
            `${side === 'buy' ? 'Покупка' : 'Продажа'} ${Utils.fmtQty(qty)} ${coin.ticker} при цене ${side === 'buy' ? '≤' : '≥'} ${Utils.fmtPrice(target)}.`,
            'info'
          );
          return { ok: true };
        },
        cancelLimitOrder(id) {
          const before = state.limitOrders.length;
          state.limitOrders = state.limitOrders.filter((o) => o.id !== id);
          if (state.limitOrders.length !== before) {
            Storage.save(true);
            Render.toast('Ордер отменён', 'Лимитная заявка снята.', 'info');
            return true;
          }
          return false;
        },
        checkLimitOrders() {
          if (!state.limitOrders.length) return false;
          let changed = false;
          const remaining = [];
          for (const o of state.limitOrders) {
            const coin = state.coins.find((c) => c.ticker === o.ticker);
            if (!coin) { changed = true; continue; }
            const hit = (o.side === 'buy' && coin.price <= o.targetPrice) || (o.side === 'sell' && coin.price >= o.targetPrice);
            if (!hit) {
              remaining.push(o);
              continue;
            }
            changed = true;
            const res = Trading.execute(o.ticker, o.side, o.qty, { limitPrice: o.targetPrice });
            if (!res.ok) {
              Render.toast(`Лимитный ордер ${o.ticker} снят`, res.error, 'warn');
            }
          }
          if (changed) {
            state.limitOrders = remaining;
            Storage.save(true);
          }
          return changed;
        }
      };

      // =========================================================================
      // 6. PORTFOLIO — Оценка активов, PnL, история капитала
      // =========================================================================
      const Portfolio = {
        getHolding(ticker) {
          return state.portfolio[ticker] || null;
        },
        getList() {
          const list = [];
          for (const [ticker, h] of Object.entries(state.portfolio)) {
            const coin = Market.getCoin(ticker);
            if (!coin || coin.ticker !== ticker) continue;
            const value = h.qty * coin.price;
            const invested = h.qty * h.avgPrice;
            const pnl = value - invested;
            const pnlPct = invested > 0 ? (pnl / invested) * 100 : 0;
            list.push({
              ticker,
              coin,
              qty: h.qty,
              avgPrice: h.avgPrice,
              price: coin.price,
              value,
              invested,
              pnl,
              pnlPct
            });
          }
          list.sort((a, b) => b.value - a.value);
          return list;
        },
        getSummary() {
          let assetsValue = 0;
          let invested = 0;
          for (const [ticker, h] of Object.entries(state.portfolio)) {
            const coin = state.coins.find((c) => c.ticker === ticker);
            if (!coin) continue;
            assetsValue += h.qty * coin.price;
            invested += h.qty * h.avgPrice;
          }
          const unrealizedPnl = assetsValue - invested;
          const unrealizedPct = invested > 0 ? (unrealizedPnl / invested) * 100 : 0;
          const realEstateValue = RealEstate.getTotalValue();
          const propertyValue = Property.getTotalValue();
          const totalAssets = assetsValue + realEstateValue + propertyValue;
          const balance = state.player.balance;
          const netWorth = balance + totalAssets;
          const cloudSession = Boolean(window.AurumCloud?.snapshot?.().user);
          const realizedPnl = cloudSession
            ? Number(cloudCryptoAggregates?.realized_pnl || 0)
            : state.stats.realizedPnl;
          return {
            balance,
            assetsValue,
            realEstateValue,
            propertyValue,
            totalAssets,
            invested,
            unrealizedPnl,
            unrealizedPct,
            realizedPnl,
            netWorth
          };
        },
        getNetWorth() {
          return Portfolio.getSummary().netWorth;
        },
        recordSnapshot() {
          const sum = Portfolio.getSummary();
          const pt = {
            t: Date.now(),
            equity: Utils.roundMoney(sum.netWorth),
            assets: Utils.roundMoney(sum.assetsValue),
            balance: Utils.roundMoney(sum.balance)
          };
          const arr = state.portfolioHistory;
          arr.push(pt);
          if (arr.length > CONFIG.MAX_PORTFOLIO_POINTS) {
            const compact = [];
            for (let i = 0; i < arr.length - 1; i += 2) {
              compact.push(arr[i + 1]);
            }
            compact.push(pt);
            state.portfolioHistory = compact;
          }
        },
        getHistory(range) {
          const arr = state.portfolioHistory;
          if (!arr.length) return [];
          if (range === 'all') return arr;
          const windows = {
            '1h': 3600 * 1000,
            '24h': 24 * 3600 * 1000,
            '7d': 7 * 24 * 3600 * 1000,
            '30d': 30 * 24 * 3600 * 1000
          };
          const cutoff = Date.now() - (windows[range] || windows['24h']);
          const filtered = arr.filter((p) => p.t >= cutoff);
          return filtered.length >= 2 ? filtered : arr.slice(-Math.min(arr.length, 30));
        }
      };

      // =========================================================================
      // 7. CHARTS — Графики Chart.js (основной, портфель, мини-графики)
      // =========================================================================
      const Charts = {
        main: null,
        miniEquity: null,
        sparklines: new Map(), // ticker -> Chart instance
        destroySparkline(ticker) {
          const ch = Charts.sparklines.get(ticker);
          if (ch) {
            ch.destroy();
            Charts.sparklines.delete(ticker);
          }
        },
        destroyAllSparklines() {
          for (const ch of Charts.sparklines.values()) ch.destroy();
          Charts.sparklines.clear();
        },
        destroyAll() {
          if (Charts.main) { Charts.main.destroy(); Charts.main = null; }
          if (Charts.miniEquity) { Charts.miniEquity.destroy(); Charts.miniEquity = null; }
          Charts.destroyAllSparklines();
        },
        buildMainData() {
          const mode = state.prefs.chartMode;
          const range = state.prefs.chartRange;
          if (mode === 'price') {
            const coin = Market.getCoin(state.prefs.selectedCoin);
            const series = Market.getCoinHistory(coin, range);
            const labels = Charts.makeTimeLabels(series.length, range);
            const up = series.length >= 2 ? series[series.length - 1] >= series[0] : true;
            const color = up ? '#7DD3A0' : '#D96B75';
            const fill = up ? 'rgba(125, 211, 160, 0.08)' : 'rgba(217, 107, 117, 0.08)';
            return {
              labels,
              datasets: [{
                label: coin ? coin.ticker : 'Цена',
                data: series,
                borderColor: color,
                backgroundColor: fill,
                borderWidth: 1.8,
                pointRadius: 0,
                pointHoverRadius: 4,
                pointHoverBackgroundColor: color,
                tension: 0.22,
                fill: true
              }],
              isPrice: true
            };
          }
          const hist = Portfolio.getHistory(range);
          const labels = hist.map((p) => {
            const d = new Date(p.t);
            return range === '1h' || range === '24h'
              ? d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
              : d.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' });
          });
          if (mode === 'portfolio') {
            return {
              labels,
              datasets: [
                {
                  label: 'Общий капитал',
                  data: hist.map((p) => p.equity),
                  borderColor: '#C6AB62',
                  backgroundColor: 'rgba(198, 171, 98, 0.09)',
                  borderWidth: 1.9,
                  pointRadius: 0,
                  pointHoverRadius: 4,
                  pointHoverBackgroundColor: '#C6AB62',
                  tension: 0.2,
                  fill: true
                },
                {
                  label: 'Криптоактивы',
                  data: hist.map((p) => p.assets),
                  borderColor: '#7DD3A0',
                  backgroundColor: 'transparent',
                  borderWidth: 1.4,
                  borderDash: [4, 3],
                  pointRadius: 0,
                  pointHoverRadius: 3,
                  tension: 0.2,
                  fill: false
                }
              ],
              isPrice: false
            };
          }
          return {
            labels,
            datasets: [{
              label: 'Баланс (USD)',
              data: hist.map((p) => p.balance),
              borderColor: '#C6AB62',
              backgroundColor: 'rgba(198, 171, 98, 0.08)',
              borderWidth: 1.8,
              pointRadius: 0,
              pointHoverRadius: 4,
              tension: 0.15,
              fill: true
            }],
            isPrice: false
          };
        },
        makeTimeLabels(count, range) {
          const now = Date.now();
          const spanMap = {
            '1h': 3600 * 1000,
            '24h': 24 * 3600 * 1000,
            '7d': 7 * 24 * 3600 * 1000,
            '30d': 30 * 24 * 3600 * 1000,
            'all': 30 * 24 * 3600 * 1000
          };
          const span = spanMap[range] || spanMap['24h'];
          const labels = [];
          for (let i = 0; i < count; i++) {
            const ts = now - span * (1 - i / Math.max(1, count - 1));
            const d = new Date(ts);
            if (range === '1h' || range === '24h') {
              labels.push(d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }));
            } else {
              labels.push(d.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' }));
            }
          }
          return labels;
        },
        mountMain() {
          const canvas = document.getElementById('main-chart-canvas');
          if (!canvas) return;
          if (typeof Chart === 'undefined') {
            canvas.parentElement.innerHTML = '<div class="empty-state"><div class="empty-desc">Библиотека Chart.js не загрузилась (проверьте подключение к сети).</div></div>';
            return;
          }
          if (Charts.main) { Charts.main.destroy(); Charts.main = null; }
          const built = Charts.buildMainData();
          Charts.main = new Chart(canvas.getContext('2d'), {
            type: 'line',
            data: { labels: built.labels, datasets: built.datasets },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              animation: false,
              interaction: { mode: 'index', intersect: false },
              plugins: {
                legend: {
                  display: built.datasets.length > 1,
                  position: 'top',
                  align: 'end',
                  labels: {
                    color: '#9CA4B0',
                    boxWidth: 12,
                    boxHeight: 2,
                    font: { family: 'Manrope', size: 11, weight: '600' },
                    padding: 10
                  }
                },
                tooltip: {
                  backgroundColor: '#1B1F24',
                  borderColor: '#353C46',
                  borderWidth: 1,
                  titleColor: '#9CA4B0',
                  bodyColor: '#ECEEF0',
                  padding: 9,
                  titleFont: { family: 'JetBrains Mono', size: 11 },
                  bodyFont: { family: 'JetBrains Mono', size: 12, weight: '600' },
                  callbacks: {
                    label: (ctx) => {
                      const v = ctx.parsed.y;
                      return ` ${ctx.dataset.label}: ${built.isPrice ? Utils.fmtPrice(v) : Utils.fmtMoney(v)}`;
                    }
                  }
                }
              },
              scales: {
                x: {
                  grid: { display: false },
                  border: { color: '#23282F' },
                  ticks: {
                    color: '#69727F',
                    maxTicksLimit: 6,
                    font: { family: 'JetBrains Mono', size: 10.5 }
                  }
                },
                y: {
                  position: 'right',
                  grid: { color: 'rgba(35, 40, 47, 0.7)' },
                  border: { display: false },
                  ticks: {
                    color: '#69727F',
                    maxTicksLimit: 5,
                    font: { family: 'JetBrains Mono', size: 10.5 },
                    callback: (v) => {
                      const n = Number(v);
                      if (built.isPrice && n < 10) return Utils.fmtPrice(n);
                      return Utils.fmtCompact(n);
                    }
                  }
                }
              }
            }
          });
        },
        updateMain() {
          if (!Charts.main) {
            Charts.mountMain();
            return;
          }
          const built = Charts.buildMainData();
          if (Charts.main.data.datasets.length !== built.datasets.length) {
            Charts.mountMain();
            return;
          }
          Charts.main.data.labels = built.labels;
          built.datasets.forEach((ds, idx) => {
            Object.assign(Charts.main.data.datasets[idx], ds);
          });
          Charts.main.options.plugins.legend.display = built.datasets.length > 1;
          Charts.main.options.plugins.tooltip.callbacks.label = (ctx) => {
            const v = ctx.parsed.y;
            return ` ${ctx.dataset.label}: ${built.isPrice ? Utils.fmtPrice(v) : Utils.fmtMoney(v)}`;
          };
          Charts.main.options.scales.y.ticks.callback = (v) => {
            const n = Number(v);
            if (built.isPrice && n < 10) return Utils.fmtPrice(n);
            return Utils.fmtCompact(n);
          };
          Charts.main.update('none');
        },
        mountMiniEquity() {
          const canvas = document.getElementById('mini-equity-canvas');
          if (!canvas || typeof Chart === 'undefined') return;
          if (Charts.miniEquity) { Charts.miniEquity.destroy(); Charts.miniEquity = null; }
          const hist = state.portfolioHistory.slice(-60);
          Charts.miniEquity = new Chart(canvas.getContext('2d'), {
            type: 'line',
            data: {
              labels: hist.map((p) => Utils.fmtTime(p.t)),
              datasets: [{
                data: hist.map((p) => p.equity),
                borderColor: '#C6AB62',
                backgroundColor: 'rgba(198, 171, 98, 0.08)',
                borderWidth: 1.6,
                pointRadius: 0,
                tension: 0.22,
                fill: true
              }]
            },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              animation: false,
              plugins: {
                legend: { display: false },
                tooltip: {
                  backgroundColor: '#1B1F24',
                  borderColor: '#353C46',
                  borderWidth: 1,
                  displayColors: false,
                  callbacks: { label: (ctx) => `Капитал: ${Utils.fmtMoney(ctx.parsed.y)}` }
                }
              },
              scales: {
                x: { display: false },
                y: {
                  position: 'right',
                  grid: { color: 'rgba(35,40,47,0.5)' },
                  border: { display: false },
                  ticks: {
                    color: '#69727F',
                    maxTicksLimit: 3,
                    font: { family: 'JetBrains Mono', size: 9.5 },
                    callback: (v) => Utils.fmtCompact(Number(v))
                  }
                }
              }
            }
          });
        },
        updateMiniEquity() {
          if (!Charts.miniEquity) return;
          const hist = state.portfolioHistory.slice(-60);
          Charts.miniEquity.data.labels = hist.map((p) => Utils.fmtTime(p.t));
          Charts.miniEquity.data.datasets[0].data = hist.map((p) => p.equity);
          Charts.miniEquity.update('none');
        },
        syncSparklines() {
          if (typeof Chart === 'undefined') return;
          const canvases = document.querySelectorAll('canvas[data-spark]');
          const activeTickers = new Set();
          canvases.forEach((canvas) => {
            const ticker = canvas.getAttribute('data-spark');
            activeTickers.add(ticker);
            const coin = Market.getCoin(ticker);
            if (!coin) return;
            const series = coin.history.h24h.slice(-28);
            const color = coin.change24h >= 0 ? '#7DD3A0' : '#D96B75';
            const existing = Charts.sparklines.get(ticker);
            if (existing && existing.canvas === canvas) {
              existing.data.datasets[0].data = series;
              existing.data.datasets[0].borderColor = color;
              existing.update('none');
            } else {
              if (existing) existing.destroy();
              const ch = new Chart(canvas.getContext('2d'), {
                type: 'line',
                data: {
                  labels: series.map((_, i) => i),
                  datasets: [{
                    data: series,
                    borderColor: color,
                    borderWidth: 1.5,
                    pointRadius: 0,
                    tension: 0.25,
                    fill: false
                  }]
                },
                options: {
                  responsive: true,
                  maintainAspectRatio: false,
                  animation: false,
                  events: [],
                  plugins: { legend: { display: false }, tooltip: { enabled: false } },
                  scales: { x: { display: false }, y: { display: false } }
                }
              });
              Charts.sparklines.set(ticker, ch);
            }
          });
          for (const ticker of [...Charts.sparklines.keys()]) {
            if (!activeTickers.has(ticker)) Charts.destroySparkline(ticker);
          }
        }
      };

      // =========================================================================
      // 8. UPGRADES — Покупка улучшений
      // =========================================================================
      const Upgrades = {
        getCost(upg) {
          const lvl = state.upgrades[upg.id] || 0;
          return Utils.roundMoney(upg.baseCost * Math.pow(upg.mult, lvl));
        },
        buy(id) {
          const upg = CATALOG.UPGRADES.find((u) => u.id === id);
          if (!upg) return false;
          const lvl = state.upgrades[id] || 0;
          if (lvl >= upg.max) return false;
          const cost = Upgrades.getCost(upg);
          if (state.player.balance < cost - 1e-9) {
            Render.toast('Недостаточно средств', `Требуется ${Utils.fmtMoney(cost)}.`, 'error');
            return false;
          }
          state.player.balance = Math.max(0, Utils.roundMoney(state.player.balance - cost));
          state.upgrades[id] = lvl + 1;
          Economy.addXP(35 + lvl * 18);
          Economy.checkAchievements();
          Portfolio.recordSnapshot();
          Storage.save(true);
          Render.toast('Улучшение приобретено', `${upg.name} повышено до уровня ${lvl + 1}.`, 'success');
          return true;
        }
      };

      // =========================================================================
      // 9. BUSINESS — Компании и сотрудники
      // =========================================================================
      const Business = {
        getCompanyCost(comp) {
          const lvl = state.companies[comp.id] || 0;
          return Utils.roundMoney(comp.baseCost * Math.pow(1.52, lvl));
        },
        canUnlockCompany(comp) {
          if (state.player.level < comp.reqLevel) return { ok: false, reason: `Уровень ${comp.reqLevel}` };
          if (comp.reqEdu && !Education.isCompleted(comp.reqEdu)) {
            const c = Education.getCourse(comp.reqEdu);
            return { ok: false, reason: `Диплом: ${c ? c.name : comp.reqEdu}` };
          }
          return { ok: true, reason: '' };
        },
        buyCompany(id) {
          const comp = CATALOG.COMPANIES.find((c) => c.id === id);
          if (!comp) return false;
          const chk = Business.canUnlockCompany(comp);
          if (!chk.ok) {
            Render.toast('Недоступно', `Требуется: ${chk.reason}.`, 'warn');
            return false;
          }
          const cost = Business.getCompanyCost(comp);
          if (state.player.balance < cost - 1e-9) {
            Render.toast('Недостаточно средств', `Требуется ${Utils.fmtMoney(cost)}.`, 'error');
            return false;
          }
          state.player.balance = Math.max(0, Utils.roundMoney(state.player.balance - cost));
          const next = (state.companies[id] || 0) + 1;
          state.companies[id] = next;
          Economy.addXP(65 + next * 20);
          Economy.checkAchievements();
          Portfolio.recordSnapshot();
          Storage.save(true);
          Render.toast(next === 1 ? 'Компания открыта' : 'Компания расширена', `${comp.name} · уровень ${next}.`, 'success');
          return true;
        },
        hireEmployee(id) {
          if (window.AurumCloud?.snapshot?.().user) {
            Render.toast('Найм сотрудников', 'Серверный найм фиксированных должностей ещё не подключён. Локальный найм отключён для облачного аккаунта.', 'warn');
            return false;
          }
          const emp = CATALOG.EMPLOYEES.find((e) => e.id === id);
          if (!emp) return false;
          if (state.player.level < emp.reqLevel) {
            Render.toast('Недоступно', `Требуется уровень ${emp.reqLevel}.`, 'warn');
            return false;
          }
          const count = state.employees[id] || 0;
          if (count >= emp.max) {
            Render.toast('Лимит должности', `Достигнут максимум (${emp.max}) для этой роли.`, 'warn');
            return false;
          }
          if (Economy.getStaffUsed() >= Economy.getStaffCapacity()) {
            Render.toast('Нет свободных мест', 'Купите компанию или улучшение «Расширение офисов».', 'warn');
            return false;
          }
          const cost = Business.getHireCost(emp);
          if (state.player.balance < cost - 1e-9) {
            Render.toast('Недостаточно средств', `Стоимость найма: ${Utils.fmtMoney(cost)}.`, 'error');
            return false;
          }
          state.player.balance = Math.max(0, Utils.roundMoney(state.player.balance - cost));
          state.employees[id] = count + 1;
          Economy.addXP(45 + count * 12);
          Economy.checkAchievements();
          Portfolio.recordSnapshot();
          Storage.save(true);
          Render.toast('Сотрудник нанят', `${emp.name} присоединился к команде (${count + 1}).`, 'success');
          return true;
        },
        getHireCost(emp) {
          return Utils.roundMoney(emp.hireCost * Math.pow(1.34, state.employees[emp.id] || 0));
        },
        fireEmployee(id) {
          const emp = CATALOG.EMPLOYEES.find((e) => e.id === id);
          if (!emp) return false;
          const count = state.employees[id] || 0;
          if (count <= 0) return false;
          state.employees[id] = count - 1;
          if (state.employees[id] === 0) delete state.employees[id];
          Storage.save(true);
          Render.toast('Сотрудник уволен', `${emp.name}: освобождено 1 место, зарплатный фонд снижен.`, 'info');
          return true;
        }
      };

      // =========================================================================
      // 9A. STAFF — Процедурная генерация сотрудников (скиллы, знания, образование)
      // =========================================================================
      const Staff = {
        POOL_SIZE: 9,
        MAX_POOL: 18,
        MAX_ROSTER: 120,
        MAX_TRAIN: 5,

        NAMES_M: ['Александр', 'Дмитрий', 'Илья', 'Михаил', 'Никита', 'Егор', 'Сергей', 'Андрей', 'Павел', 'Владислав', 'Глеб', 'Константин', 'Денис', 'Олег', 'Игорь', 'Матвей', 'Ярослав', 'Антон', 'Станислав', 'Виктор', 'Лев', 'Арсений'],
        NAMES_F: ['Анна', 'Мария', 'Дарья', 'Полина', 'Екатерина', 'Ксения', 'Ольга', 'Анастасия', 'Вероника', 'Валерия', 'Татьяна', 'Юлия', 'Наталья', 'Ирина', 'Кристина', 'Маргарита', 'Алиса', 'Елизавета', 'Светлана', 'Дина', 'Милана', 'Варвара'],
        SURNAMES: [
          ['Смирнов', 'Смирнова'], ['Кузнецов', 'Кузнецова'], ['Попов', 'Попова'], ['Васильев', 'Васильева'],
          ['Петров', 'Петрова'], ['Новиков', 'Новикова'], ['Фёдоров', 'Фёдорова'], ['Михайлов', 'Михайлова'],
          ['Беляев', 'Беляева'], ['Тарасов', 'Тарасова'], ['Ковалёв', 'Ковалёва'], ['Ильин', 'Ильина'],
          ['Гусев', 'Гусева'], ['Титов', 'Титова'], ['Кузьмин', 'Кузьмина'], ['Макаров', 'Макарова'],
          ['Николаев', 'Николаева'], ['Крылов', 'Крылова'], ['Медведев', 'Медведева'], ['Жуков', 'Жукова'],
          ['Фролов', 'Фролова'], ['Лазарев', 'Лазарева'], ['Поляков', 'Полякова'], ['Савельев', 'Савельева'],
          ['Виноградов', 'Виноградова'], ['Богданов', 'Богданова'], ['Власов', 'Власова'], ['Селезнёв', 'Селезнёва']
        ],

        EDU_TIERS: [
          { id: 'courses',  rank: 0, label: 'Профильные курсы',  short: 'Курсы',       mult: 0.86, salMult: 0.82, costMult: 0.78, score: 42, prestigeAdd: 0,  minAge: 20, schools: ['Школа трейдеров «Вектор»', 'Онлайн-академия FinLab', 'Интенсив «Практикум»', 'Курсы DataCore'] },
          { id: 'bachelor', rank: 1, label: 'Бакалавриат',       short: 'Бакалавр',    mult: 1.00, salMult: 0.98, costMult: 1.00, score: 58, prestigeAdd: 2,  minAge: 22, schools: ['ВШЭ', 'МГУ им. Ломоносова', 'СПбГУ', 'Финансовый университет', 'РЭУ им. Плеханова'] },
          { id: 'master',   rank: 2, label: 'Магистратура',       short: 'Магистр',     mult: 1.16, salMult: 1.12, costMult: 1.24, score: 72, prestigeAdd: 6,  minAge: 24, schools: ['РЭШ', 'МФТИ', 'МГИМО', 'ВШЭ (Магистратура)', 'Bocconi University', 'TU Munich'] },
          { id: 'cfa',      rank: 3, label: 'Диплом CFA / ACCA',  short: 'CFA / ACCA',  mult: 1.30, salMult: 1.24, costMult: 1.48, score: 82, prestigeAdd: 12, minAge: 26, schools: ['CFA Institute', 'ACCA Global', 'LSE Executive', 'Институт портфельной аналитики'] },
          { id: 'mba',      rank: 4, label: 'Executive MBA',      short: 'MBA',         mult: 1.45, salMult: 1.36, costMult: 1.78, score: 90, prestigeAdd: 22, minAge: 29, schools: ['INSEAD', 'MIT Sloan', 'London Business School', 'Школа управления «Север»', 'HEC Paris'] },
          { id: 'phd',      rank: 5, label: 'PhD / Доктор наук',  short: 'PhD',         mult: 1.62, salMult: 1.48, costMult: 2.15, score: 97, prestigeAdd: 36, minAge: 31, schools: ['ETH Zürich', 'Stanford', 'Oxford', 'Cambridge', 'Академия суверенов AURUM'] }
        ],

        GRADES: {
          junior: { id: 'junior', rank: 0, label: 'Junior' },
          middle: { id: 'middle', rank: 1, label: 'Middle' },
          senior: { id: 'senior', rank: 2, label: 'Senior' },
          lead:   { id: 'lead',   rank: 3, label: 'Lead' },
          star:   { id: 'star',   rank: 4, label: 'Элита' }
        },

        KNOWLEDGE: [
          { id: 'defi',      label: 'DeFi и ликвидность',   hint: '−0.8% к комиссии',      feeRed: 0.008 },
          { id: 'python',    label: 'Python & ML',          hint: '+6% к прямому доходу',  incMult: 0.06 },
          { id: 'risk',      label: 'Риск-менеджмент',      hint: '+1.0% к компаниям',     companyMult: 0.01 },
          { id: 'ifrs',      label: 'МСФО и аудит',         hint: '−0.15 п.п. налога',     taxRed: 0.0015 },
          { id: 'trusts',    label: 'Налоговые трасты',     hint: '−0.25 п.п. налога',     taxRed: 0.0025 },
          { id: 'aml',       label: 'AML / KYC',            hint: '−1.2% к комиссии',      feeRed: 0.012 },
          { id: 'reit',      label: 'Оценка REIT',          hint: '+2.0% к аренде',        rentMult: 0.02 },
          { id: 'macro',     label: 'Макроэкономика',       hint: '+1.2% к опыту',         xpMult: 0.012 },
          { id: 'token',     label: 'Токеномика',           hint: '+5% к прямому доходу',  incMult: 0.05 },
          { id: 'ma',        label: 'M&A сделки',           hint: '+1.5% к компаниям',     companyMult: 0.015 },
          { id: 'hft',       label: 'HFT-алгоритмы',        hint: '+8% к прямому доходу',  incMult: 0.08 },
          { id: 'ir',        label: 'IR и медиа',           hint: '+8 ★ престижа',         prestige: 8 },
          { id: 'crypto',    label: 'Криптография',         hint: '−0.7% к комиссии',      feeRed: 0.007 },
          { id: 'negot',     label: 'Переговоры',           hint: '+1.0% к компаниям',     companyMult: 0.01 },
          { id: 'propdev',   label: 'Девелопмент',          hint: '+2.5% к аренде',        rentMult: 0.025 },
          { id: 'contracts', label: 'Смарт-контракты',      hint: '+1.0% к опыту',         xpMult: 0.01 }
        ],

        ROLE_PROFILES: {
          jr_analyst:  { faculty: 'Финансовые рынки',            focus: 'analytics',  pool: ['macro', 'token', 'defi', 'python', 'risk', 'ifrs'] },
          ops_manager: { faculty: 'Операционный менеджмент',     focus: 'management', pool: ['negot', 'risk', 'ma', 'ifrs', 'ir', 'macro'] },
          quant_dev:   { faculty: 'Прикладная математика и ИИ',  focus: 'analytics',  pool: ['python', 'hft', 'crypto', 'contracts', 'defi', 'risk'] },
          compliance:  { faculty: 'Финансовое регулирование',    focus: 'execution',  pool: ['aml', 'ifrs', 'crypto', 'risk', 'defi', 'trusts'] },
          tax_lawyer:  { faculty: 'Международное право',         focus: 'analytics',  pool: ['trusts', 'ifrs', 'aml', 'ma', 'negot', 'risk'] },
          estate_dir:  { faculty: 'Экономика недвижимости',      focus: 'management', pool: ['reit', 'propdev', 'negot', 'ifrs', 'ma', 'risk'] },
          pr_director: { faculty: 'Стратегические коммуникации', focus: 'management', pool: ['ir', 'negot', 'macro', 'token', 'ma', 'defi'] },
          cso:         { faculty: 'Корпоративная стратегия',     focus: 'management', pool: ['ma', 'macro', 'negot', 'risk', 'ir', 'trusts', 'hft'] }
        },

        TRAITS: [
          { id: 'workaholic', label: 'Трудоголик',     hint: '+12% к отдаче',                 outMult: 1.12 },
          { id: 'frugal',     label: 'Экономный',      hint: '−15% к зарплате',               salMult: 0.85 },
          { id: 'mentor',     label: 'Наставник',      hint: '+2.0% к опыту',                 xpAdd: 0.02 },
          { id: 'visionary',  label: 'Визионер',       hint: '+18% отдача, +10% зарплата',    outMult: 1.18, salMult: 1.10 },
          { id: 'precise',    label: 'Перфекционист',  hint: '+10% отдача, +6 ★',             outMult: 1.10, prestigeAdd: 6 },
          { id: 'loyal',      label: 'Лояльный',       hint: '−18% стоимость найма',          hireMult: 0.82 },
          { id: 'diplomat',   label: 'Переговорщик',   hint: '+14 ★ престижа, −6% зарплата',  prestigeAdd: 14, salMult: 0.94 },
          { id: 'ambitious',  label: 'Амбициозный',    hint: '+15% отдача, +10% наём',        outMult: 1.15, hireMult: 1.10 }
        ],

        getRole(roleId) {
          return CATALOG.EMPLOYEES.find((e) => e.id === roleId) || null;
        },
        getEdu(eduId) {
          return Staff.EDU_TIERS.find((e) => e.id === eduId) || Staff.EDU_TIERS[1];
        },
        getTrait(traitId) {
          return Staff.TRAITS.find((t) => t.id === traitId) || Staff.TRAITS[0];
        },
        getKnowledge(id) {
          return Staff.KNOWLEDGE.find((k) => k.id === id) || null;
        },
        getGradeByRating(rating) {
          if (rating >= 88) return 'star';
          if (rating >= 78) return 'lead';
          if (rating >= 66) return 'senior';
          if (rating >= 52) return 'middle';
          return 'junior';
        },
        avatarUrl(emp) {
          return emp && emp.avatarId ? pexelsUrl(emp.avatarId, 160, 160) : '';
        },
        countByRole(roster = state.staff?.roster || []) {
          const out = {};
          for (const m of roster) {
            if (!m || !m.roleId) continue;
            out[m.roleId] = (out[m.roleId] || 0) + 1;
          }
          return out;
        },
        syncCounts() {
          state.employees = Staff.countByRole(state.staff.roster);
        },
        getRoleCount(roleId) {
          return (state.staff?.roster || []).reduce((s, m) => s + (m.roleId === roleId ? 1 : 0), 0);
        },
        searchCriteria() {
          return {
            roleId: Staff.getRole(ui.staffRole) ? ui.staffRole : 'all',
            eduId: Staff.EDU_TIERS.some((e) => e.id === ui.staffEdu) ? ui.staffEdu : 'all',
            grade: Object.prototype.hasOwnProperty.call(Staff.GRADES, ui.staffGrade) ? ui.staffGrade : 'all'
          };
        },
        matchesFilters(emp, { roleId = 'all', eduId = 'all', grade = 'all' } = {}) {
          return (roleId === 'all' || emp.roleId === roleId)
            && (eduId === 'all' || Staff.getEdu(emp.eduId).rank >= Staff.getEdu(eduId).rank)
            && (grade === 'all' || (Staff.GRADES[emp.grade]?.rank || 0) >= (Staff.GRADES[grade]?.rank || 0));
        },
        recompute(emp, roleCountForCost = 0) {
          const role = Staff.getRole(emp.roleId) || CATALOG.EMPLOYEES[0];
          const edu = Staff.getEdu(emp.eduId);
          const trait = Staff.getTrait(emp.traitId);
          const an = Utils.clamp(Math.round(emp.skills?.analytics ?? 55), 20, 100);
          const mg = Utils.clamp(Math.round(emp.skills?.management ?? 55), 20, 100);
          const ex = Utils.clamp(Math.round(emp.skills?.execution ?? 55), 20, 100);
          const train = Utils.clamp(Math.floor(emp.trainLevel || 0), 0, Staff.MAX_TRAIN);
          const expYears = Utils.clamp(Math.floor(emp.expYears || 2), 1, 28);
          const knowIds = [...new Set((emp.knowledge || []).filter((id) => Boolean(Staff.getKnowledge(id))))].slice(0, 5);

          let kInc = 0, kComp = 0, kRent = 0, kTax = 0, kFee = 0, kXp = 0, kPr = 0;
          for (const id of knowIds) {
            const k = Staff.getKnowledge(id);
            kInc += k.incMult || 0;
            kComp += k.companyMult || 0;
            kRent += k.rentMult || 0;
            kTax += k.taxRed || 0;
            kFee += k.feeRed || 0;
            kXp += k.xpMult || 0;
            kPr += k.prestige || 0;
          }

          const avgSkill = (an + mg + ex) / 3;
          const anF = 0.62 + (an / 100) * 0.72;
          const mgF = 0.62 + (mg / 100) * 0.72;
          const exF = 0.70 + (ex / 100) * 0.56;
          const trainMult = 1 + train * 0.12;
          const outMult = edu.mult * (1 + knowIds.length * 0.025) * (trait.outMult || 1) * trainMult;

          const directIncome = role.directIncome > 0
            ? Utils.roundMoney(role.directIncome * outMult * (anF * 0.6 + exF * 0.4) * (1 + kInc))
            : 0;
          const companyMult = Math.round(((role.companyMult || 0) * outMult * (mgF * 0.65 + exF * 0.35) + kComp * (0.7 + train * 0.08)) * 10000) / 10000;
          const rentMult = Math.round(((role.rentMult || 0) * outMult * (mgF * 0.6 + anF * 0.4) + kRent) * 10000) / 10000;
          const taxRed = Math.round(((role.taxRed || 0) * Math.min(1.9, outMult * anF) + kTax) * 10000) / 10000;
          const feeRed = Math.round(((role.feeRed || 0) * Math.min(1.9, outMult * anF) + kFee) * 10000) / 10000;
          const xpMult = Math.round(((role.xpMult || 0) * outMult * anF + (trait.xpAdd || 0) + kXp) * 10000) / 10000;
          const prestige = Math.max(0, Math.round((role.prestige || 0) * edu.mult * mgF + edu.prestigeAdd + (trait.prestigeAdd || 0) + kPr + train * 3));

          const salary = Utils.roundMoney(Math.max(2,
            role.salary * edu.salMult * (0.78 + (avgSkill / 100) * 0.46) * (1.12 - (ex / 100) * 0.22) * (trait.salMult || 1) * (1 + train * 0.06)
          ));
          const hireCost = Utils.roundMoney(Math.max(1500,
            role.hireCost * Math.pow(1.20, Math.min(roleCountForCost, 20)) * edu.costMult * (0.74 + (avgSkill / 100) * 0.54) * (trait.hireMult || 1)
          ));
          const rating = Utils.clamp(Math.round(
            avgSkill * 0.56 + edu.score * 0.28 + Math.min(100, knowIds.length * 24) * 0.10 + Math.min(100, expYears * 6.5) * 0.06 + train * 2
          ), 32, 99);

          emp.roleId = role.id;
          emp.eduId = edu.id;
          emp.traitId = trait.id;
          emp.skills = { analytics: an, management: mg, execution: ex };
          emp.knowledge = knowIds;
          emp.trainLevel = train;
          emp.expYears = expYears;
          emp.rating = rating;
          emp.grade = Staff.getGradeByRating(rating);
          emp.stats = { directIncome, companyMult, rentMult, taxRed, feeRed, xpMult, prestige, salary };
          if (!emp.hiredAt) emp.hireCost = hireCost;
          else if (!Utils.isFiniteNum(emp.hireCost) || emp.hireCost <= 0) emp.hireCost = hireCost;
          return emp;
        },
        pickRandomName(gender, usedNames) {
          const firsts = gender === 'female' ? Staff.NAMES_F : Staff.NAMES_M;
          for (let i = 0; i < 20; i++) {
            const fn = firsts[Math.floor(Math.random() * firsts.length)];
            const snPair = Staff.SURNAMES[Math.floor(Math.random() * Staff.SURNAMES.length)];
            const full = `${fn} ${gender === 'female' ? snPair[1] : snPair[0]}`;
            if (!usedNames || !usedNames.has(full)) return full;
          }
          const fn = firsts[Math.floor(Math.random() * firsts.length)];
          const snPair = Staff.SURNAMES[Math.floor(Math.random() * Staff.SURNAMES.length)];
          return `${fn} ${gender === 'female' ? snPair[1] : snPair[0]}`;
        },
        pickEdu(playerLevel, minRank = 0, roleReq = 1) {
          const weights = Staff.EDU_TIERS.map((e) => {
            if (e.rank < minRank) return 0;
            const lvlBoost = Math.min(18, playerLevel + roleReq * 0.5);
            if (e.rank === 0) return Math.max(4, 24 - lvlBoost * 1.1);
            if (e.rank === 1) return Math.max(10, 34 - lvlBoost * 0.7);
            if (e.rank === 2) return 26 + lvlBoost * 0.6;
            if (e.rank === 3) return 12 + lvlBoost * 0.9;
            if (e.rank === 4) return 5 + lvlBoost * 0.8;
            return 2 + lvlBoost * 0.55;
          });
          const total = weights.reduce((a, b) => a + b, 0);
          let r = Math.random() * total;
          for (let i = 0; i < Staff.EDU_TIERS.length; i++) {
            if (weights[i] <= 0) continue;
            r -= weights[i];
            if (r <= 0) return Staff.EDU_TIERS[i];
          }
          return Staff.EDU_TIERS[Math.min(Staff.EDU_TIERS.length - 1, minRank)];
        },
        generateCandidate({ roleId, playerLevel = state.player.level, minEduRank = 0, focus = '', usedNames = null, roleCount = 0, headhunted = false, baseline = false } = {}) {
          const role = Staff.getRole(roleId) || CATALOG.EMPLOYEES[0];
          const prof = Staff.ROLE_PROFILES[role.id] || Staff.ROLE_PROFILES.jr_analyst;
          const gender = Math.random() < 0.48 ? 'female' : 'male';
          const name = Staff.pickRandomName(gender, usedNames);
          if (usedNames) usedNames.add(name);
          const avPool = STAFF_AVATARS[gender];
          const avatarId = avPool[Math.floor(Math.random() * avPool.length)];

          const edu = baseline ? Staff.EDU_TIERS[1] : Staff.pickEdu(playerLevel, minEduRank, role.reqLevel);
          const school = edu.schools[Math.floor(Math.random() * edu.schools.length)];
          const expYears = baseline ? 3 : Utils.clamp(Math.round(1 + edu.rank * 2.1 + Math.random() * 5.5 + (headhunted ? 2 : 0)), 1, 22);
          const age = Utils.clamp(edu.minAge + Math.max(0, expYears - 1) + Math.floor(Math.random() * 4), 21, 56);

          const baseSkill = baseline ? 56 : Utils.clamp(38 + edu.rank * 9.2 + expYears * 0.8 + (headhunted ? 10 : 0), 32, 86);
          const rollSkill = (key) => {
            if (baseline) return key === prof.focus ? 62 : 54;
            const isRoleFocus = key === prof.focus ? 8 : 0;
            const isUserFocus = focus && key === focus ? 12 : 0;
            return Utils.clamp(Math.round(baseSkill + isRoleFocus + isUserFocus + Utils.randNorm() * 10), 24, 99);
          };
          const skills = {
            analytics: rollSkill('analytics'),
            management: rollSkill('management'),
            execution: rollSkill('execution')
          };

          // Pick 2..4 knowledge tags weighted toward the role's profile
          const kCount = baseline ? 2 : Utils.clamp(2 + (edu.rank >= 2 ? 1 : 0) + (edu.rank >= 4 || (headhunted && Math.random() < 0.65) ? 1 : 0), 2, 4);
          const pool = [...prof.pool].sort(() => Math.random() - 0.5);
          const knowledge = pool.slice(0, kCount);
          const trait = Staff.TRAITS[Math.floor(Math.random() * Staff.TRAITS.length)];

          const emp = {
            id: Utils.uid('emp'),
            roleId: role.id,
            name,
            gender,
            age,
            expYears,
            avatarId,
            eduId: edu.id,
            school,
            faculty: prof.faculty,
            skills,
            knowledge,
            traitId: trait.id,
            trainLevel: 0,
            headhunted: Boolean(headhunted),
            hiredAt: baseline ? Date.now() : 0
          };
          return Staff.recompute(emp, roleCount);
        },
        generatePool(playerLevel = state.player.level, roster = state.staff?.roster || [], count = Staff.POOL_SIZE, criteria = {}) {
          const counts = Staff.countByRole(roster);
          const usedNames = new Set(roster.map((m) => m.name));
          const selectedRole = Staff.getRole(criteria.roleId);
          const unlocked = CATALOG.EMPLOYEES.filter((r) => r.reqLevel <= playerLevel);
          const withVacancies = unlocked.filter((r) => (counts[r.id] || 0) < r.max);
          const roles = selectedRole ? [selectedRole] : withVacancies.length ? withVacancies : unlocked.length ? unlocked : [CATALOG.EMPLOYEES[0]];
          const gradeRank = Staff.GRADES[criteria.grade]?.rank || 0;
          const requestedEdu = criteria.eduId && criteria.eduId !== 'all' ? Staff.getEdu(criteria.eduId).rank : 0;
          const minEdu = Math.max(requestedEdu, [0, 1, 2, 4, 5][gradeRank]);
          const list = [];
          for (let i = 0; i < Math.min(Staff.MAX_POOL, Math.max(1, count)); i++) {
            const role = roles[i % roles.length];
            const candidate = Staff.generateCandidate({
              roleId: role.id,
              playerLevel,
              minEduRank: minEdu,
              usedNames,
              roleCount: counts[role.id] || 0
            });
            if (i === 0 && minEdu === 0 && gradeRank === 0) {
              // An ordinary search always includes an entry-level option.
              candidate.eduId = 'courses';
              candidate.school = Staff.EDU_TIERS[0].schools[0];
              candidate.expYears = 2;
              candidate.age = 23;
              candidate.skills = { analytics: 48, management: 44, execution: 58 };
              candidate.knowledge = Staff.ROLE_PROFILES[role.id].pool.slice(0, 2);
            }
            Staff.recompute(candidate, counts[role.id] || 0);
            if (!Staff.matchesFilters(candidate, criteria)) {
              // Bounded adjustment guarantees a match without an endless reroll loop.
              const floor = [24, 60, 74, 84, 95][gradeRank];
              for (const key of ['analytics', 'management', 'execution']) candidate.skills[key] = Math.max(candidate.skills[key], floor);
              candidate.expYears = Math.max(candidate.expYears, gradeRank * 4);
              candidate.age = Math.max(candidate.age, Staff.getEdu(candidate.eduId).minAge + candidate.expYears);
              Staff.recompute(candidate, counts[role.id] || 0);
            }
            list.push(candidate);
          }
          return list;
        },
        sanitizeOne(raw, isHired) {
          if (!raw || typeof raw !== 'object') return null;
          const role = Staff.getRole(raw.roleId);
          if (!role) return null;
          const gender = raw.gender === 'female' ? 'female' : 'male';
          const edu = Staff.getEdu(raw.eduId);
          const prof = Staff.ROLE_PROFILES[role.id] || Staff.ROLE_PROFILES.jr_analyst;
          const avPool = STAFF_AVATARS[gender];
          const avId = avPool.includes(Number(raw.avatarId)) ? Number(raw.avatarId) : avPool[0];
          const emp = {
            id: typeof raw.id === 'string' && raw.id.length >= 4 ? raw.id.slice(0, 40) : Utils.uid('emp'),
            roleId: role.id,
            name: String(raw.name || role.name).trim().slice(0, 36) || role.name,
            gender,
            age: Utils.isFiniteNum(raw.age) ? Utils.clamp(Math.floor(raw.age), 19, 68) : 28,
            expYears: Utils.isFiniteNum(raw.expYears) ? Utils.clamp(Math.floor(raw.expYears), 1, 28) : 3,
            avatarId: avId,
            eduId: edu.id,
            school: String(raw.school || edu.schools[0]).trim().slice(0, 44) || edu.schools[0],
            faculty: String(raw.faculty || prof.faculty).trim().slice(0, 44) || prof.faculty,
            skills: {
              analytics: Utils.isFiniteNum(raw.skills?.analytics) ? raw.skills.analytics : 55,
              management: Utils.isFiniteNum(raw.skills?.management) ? raw.skills.management : 55,
              execution: Utils.isFiniteNum(raw.skills?.execution) ? raw.skills.execution : 55
            },
            knowledge: Array.isArray(raw.knowledge) ? raw.knowledge.slice(0, 5) : prof.pool.slice(0, 2),
            traitId: Staff.TRAITS.some((t) => t.id === raw.traitId) ? raw.traitId : Staff.TRAITS[0].id,
            trainLevel: Utils.isFiniteNum(raw.trainLevel) ? Utils.clamp(Math.floor(raw.trainLevel), 0, Staff.MAX_TRAIN) : 0,
            headhunted: Boolean(raw.headhunted),
            hiredAt: isHired ? (Utils.isFiniteNum(raw.hiredAt) && raw.hiredAt > 0 ? raw.hiredAt : Date.now()) : 0,
            hireCost: Utils.isFiniteNum(raw.hireCost) && raw.hireCost > 0 ? Utils.roundMoney(raw.hireCost) : 0
          };
          return Staff.recompute(emp, 0);
        },
        sanitize(rawStaff, legacyCounts, playerLevel) {
          const out = { roster: [], candidates: [], totalHired: 0 };
          if (rawStaff && typeof rawStaff === 'object' && Array.isArray(rawStaff.roster)) {
            const seen = new Set();
            for (const r of rawStaff.roster.slice(0, Staff.MAX_ROSTER)) {
              const clean = Staff.sanitizeOne(r, true);
              if (clean && !seen.has(clean.id)) {
                seen.add(clean.id);
                out.roster.push(clean);
              }
            }
            if (Array.isArray(rawStaff.candidates)) {
              const seenC = new Set();
              const counts = Staff.countByRole(out.roster);
              for (const c of rawStaff.candidates.slice(0, Staff.MAX_POOL)) {
                const clean = Staff.sanitizeOne(c, false);
                if (clean && !seen.has(clean.id) && !seenC.has(clean.id)) {
                  seenC.add(clean.id);
                  Staff.recompute(clean, counts[clean.roleId] || 0);
                  out.candidates.push(clean);
                }
              }
            }
            out.totalHired = Utils.isFiniteNum(rawStaff.totalHired) && rawStaff.totalHired >= 0
              ? Math.floor(rawStaff.totalHired) : out.roster.length;
          } else if (legacyCounts && typeof legacyCounts === 'object') {
            // Migrate pre-v7 numeric employee counts into real individual employees
            const usedNames = new Set();
            for (const role of CATALOG.EMPLOYEES) {
              const cnt = Math.min(role.max, Math.floor(legacyCounts[role.id] || 0));
              for (let i = 0; i < cnt; i++) {
                if (out.roster.length >= Staff.MAX_ROSTER) break;
                out.roster.push(Staff.generateCandidate({
                  roleId: role.id, playerLevel, usedNames, roleCount: i, baseline: true
                }));
              }
            }
            out.totalHired = out.roster.length;
          }
          if (!out.candidates.length) {
            out.candidates = Staff.generatePool(playerLevel, out.roster, Staff.POOL_SIZE);
          }
          return out;
        },
        ensurePool() {
          if (!state.staff || !Array.isArray(state.staff.roster)) {
            state.staff = Staff.sanitize(null, state.employees, state.player.level);
            Staff.syncCounts();
          } else if (!Array.isArray(state.staff.candidates) || !state.staff.candidates.length) {
            state.staff.candidates = Staff.generatePool(state.player.level, state.staff.roster, Staff.POOL_SIZE);
          }
        },
        ensureMatches() {
          Staff.ensurePool();
          const criteria = Staff.searchCriteria();
          if (state.staff.candidates.some((c) => Staff.matchesFilters(c, criteria))) return;
          const matches = Staff.generatePool(state.player.level, state.staff.roster, 3, criteria);
          state.staff.candidates = [...matches, ...state.staff.candidates].slice(0, Staff.MAX_POOL);
          Storage.save(true);
        },
        getTotals() {
          const out = { count: 0, directIncome: 0, salary: 0, companyMult: 0, rentMult: 0, taxRed: 0, feeRed: 0, xpMult: 0, prestige: 0 };
          const roster = state.staff?.roster;
          if (!Array.isArray(roster)) return out;
          out.count = roster.length;
          for (const m of roster) {
            const st = m.stats;
            if (!st) continue;
            out.directIncome += st.directIncome || 0;
            out.salary += st.salary || 0;
            out.companyMult += st.companyMult || 0;
            out.rentMult += st.rentMult || 0;
            out.taxRed += st.taxRed || 0;
            out.feeRed += st.feeRed || 0;
            out.xpMult += st.xpMult || 0;
            out.prestige += st.prestige || 0;
          }
          return out;
        },
        getHeadhuntCost(roleId, eduId) {
          const role = Staff.getRole(roleId) || CATALOG.EMPLOYEES[0];
          const edu = Staff.getEdu(eduId);
          return Utils.roundMoney(Math.max(2500, role.hireCost * 0.28 * edu.costMult));
        },
        getTrainCost(emp) {
          const role = Staff.getRole(emp.roleId) || CATALOG.EMPLOYEES[0];
          return Utils.roundMoney(role.hireCost * 0.55 * Math.pow(1.65, emp.trainLevel || 0));
        },
        refreshPool() {
          Staff.ensurePool();
          state.staff.candidates = Staff.generatePool(state.player.level, state.staff.roster, Staff.POOL_SIZE, Staff.searchCriteria());
          ui.staffTab = 'market';
          Storage.save(true);
          Render.toast('Список кандидатов обновлён', `Подобрано ${state.staff.candidates.length} новых резюме (бесплатно).`, 'info');
          return true;
        },
        headhunt({ roleId, eduId, focus }) {
          Staff.ensurePool();
          const role = Staff.getRole(roleId);
          const edu = Staff.getEdu(eduId);
          if (!role) return false;
          if (state.player.level < role.reqLevel) {
            Render.toast('Должность закрыта', `Требуется уровень ${role.reqLevel}.`, 'warn');
            return false;
          }
          const cost = Staff.getHeadhuntCost(role.id, edu.id);
          if (state.player.balance < cost - 1e-9) {
            Render.toast('Недостаточно средств', `Подбор стоит ${Utils.fmtMoney(cost)}.`, 'error');
            return false;
          }
          state.player.balance = Math.max(0, Utils.roundMoney(state.player.balance - cost));
          const usedNames = new Set([...state.staff.roster, ...state.staff.candidates].map((m) => m.name));
          const roleCount = Staff.getRoleCount(role.id);
          const fresh = [];
          for (let i = 0; i < 3; i++) {
            fresh.push(Staff.generateCandidate({
              roleId: role.id,
              playerLevel: state.player.level,
              minEduRank: edu.rank,
              focus: ['analytics', 'management', 'execution'].includes(focus) ? focus : '',
              usedNames,
              roleCount,
              headhunted: true
            }));
          }
          state.staff.candidates = [...fresh, ...state.staff.candidates].slice(0, Staff.MAX_POOL);
          ui.staffTab = 'market';
          ui.staffRole = role.id;
          ui.staffEdu = 'all';
          ui.staffGrade = 'all';
          ui.staffSort = 'rating';
          Economy.addXP(40);
          Portfolio.recordSnapshot();
          Storage.save(true);
          Render.toast('Хедхантинг завершён', `Найдено 3 кандидата: ${role.name} (${edu.short}+).`, 'success');
          return true;
        },
        canHire(cand) {
          const role = Staff.getRole(cand?.roleId);
          if (!role) return { ok: false, reason: 'Недоступно' };
          if (state.staff.roster.some((m) => m.id === cand.id)) return { ok: false, reason: 'Уже в вашей команде' };
          if (state.staff.roster.length >= Staff.MAX_ROSTER) return { ok: false, reason: 'Штат заполнен' };
          if (state.player.level < role.reqLevel) return { ok: false, reason: `Уровень ${role.reqLevel}` };
          if (Staff.getRoleCount(role.id) >= role.max) return { ok: false, reason: `Лимит роли (${role.max})` };
          if (Economy.getStaffUsed() >= Economy.getStaffCapacity()) return { ok: false, reason: 'Нет мест в штате' };
          if (state.player.balance < cand.hireCost - 1e-9) return { ok: false, reason: 'Не хватает средств', needCash: true };
          return { ok: true, reason: '' };
        },
        hire(candId) {
          Staff.ensurePool();
          const idx = state.staff.candidates.findIndex((c) => c.id === candId);
          if (idx === -1) return false;
          const cand = state.staff.candidates[idx];
          const chk = Staff.canHire(cand);
          if (!chk.ok) {
            Render.toast('Нельзя нанять', chk.needCash ? `Стоимость найма: ${Utils.fmtMoney(cand.hireCost)}.` : `${chk.reason}.`, chk.needCash ? 'error' : 'warn');
            return false;
          }
          state.player.balance = Math.max(0, Utils.roundMoney(state.player.balance - cand.hireCost));
          state.staff.candidates.splice(idx, 1);
          cand.hiredAt = Date.now();
          cand.headhunted = false;
          state.staff.roster.unshift(cand);
          state.staff.totalHired = (state.staff.totalHired || 0) + 1;
          Staff.syncCounts();

          // Reprice remaining candidates of the same role smoothly and keep pool lively
          const counts = Staff.countByRole(state.staff.roster);
          for (const c of state.staff.candidates) {
            if (c.roleId === cand.roleId) Staff.recompute(c, counts[c.roleId] || 0);
          }
          if (state.staff.candidates.length < 6) {
            const unlocked = CATALOG.EMPLOYEES.filter((r) => r.reqLevel <= state.player.level);
            const pick = unlocked[Math.floor(Math.random() * unlocked.length)] || CATALOG.EMPLOYEES[0];
            const usedNames = new Set([...state.staff.roster, ...state.staff.candidates].map((m) => m.name));
            state.staff.candidates.push(Staff.generateCandidate({
              roleId: pick.id, playerLevel: state.player.level, usedNames, roleCount: counts[pick.id] || 0
            }));
          }

          const role = Staff.getRole(cand.roleId);
          Economy.addXP(45 + Math.round(cand.rating * 0.6));
          Economy.checkAchievements();
          Portfolio.recordSnapshot();
          Storage.save(true);
          Render.toast('Сотрудник нанят', `${cand.name} (${role ? role.name : ''}, ${Staff.GRADES[cand.grade].label} · ${cand.rating}).`, 'success');
          return true;
        },
        train(empId) {
          Staff.ensurePool();
          const emp = state.staff.roster.find((m) => m.id === empId);
          if (!emp) return false;
          if ((emp.trainLevel || 0) >= Staff.MAX_TRAIN) {
            Render.toast('Максимум', `${emp.name} уже ${emp.gender === 'female' ? 'прошла' : 'прошёл'} все ступени повышения квалификации.`, 'info');
            return false;
          }
          const cost = Staff.getTrainCost(emp);
          if (state.player.balance < cost - 1e-9) {
            Render.toast('Недостаточно средств', `Обучение стоит ${Utils.fmtMoney(cost)}.`, 'error');
            return false;
          }
          state.player.balance = Math.max(0, Utils.roundMoney(state.player.balance - cost));
          emp.trainLevel = (emp.trainLevel || 0) + 1;
          emp.skills.analytics = Utils.clamp(emp.skills.analytics + 5 + Math.floor(Math.random() * 4), 20, 100);
          emp.skills.management = Utils.clamp(emp.skills.management + 5 + Math.floor(Math.random() * 4), 20, 100);
          emp.skills.execution = Utils.clamp(emp.skills.execution + 5 + Math.floor(Math.random() * 4), 20, 100);
          if (emp.knowledge.length < 5) {
            const prof = Staff.ROLE_PROFILES[emp.roleId] || Staff.ROLE_PROFILES.jr_analyst;
            const avail = [...prof.pool, ...Staff.KNOWLEDGE.map((k) => k.id)].filter((id) => !emp.knowledge.includes(id));
            if (avail.length) emp.knowledge.push(avail[0]);
          }
          Staff.recompute(emp, 0);
          Economy.addXP(55 + emp.trainLevel * 20);
          Economy.checkAchievements();
          Portfolio.recordSnapshot();
          Storage.save(true);
          Render.toast('Квалификация повышена', `${emp.name}: рейтинг ${emp.rating} (${Staff.GRADES[emp.grade].label}), ступень ${emp.trainLevel}/${Staff.MAX_TRAIN}.`, 'success');
          return true;
        },
        fire(empId) {
          Staff.ensurePool();
          const idx = state.staff.roster.findIndex((m) => m.id === empId);
          if (idx === -1) return false;
          const [emp] = state.staff.roster.splice(idx, 1);
          Staff.syncCounts();
          const counts = Staff.countByRole(state.staff.roster);
          for (const c of state.staff.candidates) {
            if (c.roleId === emp.roleId) Staff.recompute(c, counts[c.roleId] || 0);
          }
          Storage.save(true);
          Render.toast('Сотрудник уволен', `${emp.name} ${emp.gender === 'female' ? 'покинула' : 'покинул'} команду. Освобождено 1 место (−${Utils.fmtMoney(emp.stats.salary)}/с к ФОТ).`, 'info');
          return true;
        },
        formatEffects(emp, trainMult = Economy.getStaffMultiplier()) {
          const st = emp.stats || {};
          const out = [];
          if (st.directIncome > 0) out.push(`+${Utils.fmtCost(st.directIncome * trainMult)}/с`);
          if (st.companyMult > 0) out.push(`+${(st.companyMult * trainMult * 100).toFixed(1)}% комп.`);
          if (st.rentMult > 0) out.push(`+${(st.rentMult * 100).toFixed(1)}% аренда`);
          if (st.taxRed > 0) out.push(`−${(st.taxRed * 100).toFixed(2)} п.п. налог`);
          if (st.feeRed > 0) out.push(`−${(st.feeRed * 100).toFixed(1)}% ком.`);
          if (st.xpMult > 0) out.push(`+${(st.xpMult * 100).toFixed(1)}% XP`);
          if (st.prestige > 0) out.push(`+${st.prestige} ★`);
          return out;
        },
        fmtYears(n) {
          const m10 = n % 10, m100 = n % 100;
          if (m10 === 1 && m100 !== 11) return `${n} год`;
          if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return `${n} года`;
          return `${n} лет`;
        }
      };

      // =========================================================================
      // 10. INVESTORS — Привлечение и выкуп инвесторов
      // =========================================================================
      const Investors = {
        getTotalEquity() {
          return state.investors.active.reduce((sum, id) => {
            const inv = CATALOG.INVESTORS.find((i) => i.id === id);
            return sum + (inv ? inv.equity : 0);
          }, 0);
        },
        getBonuses() {
          let companyMult = 0;
          let feeRed = 0;
          for (const id of state.investors.active) {
            const inv = CATALOG.INVESTORS.find((i) => i.id === id);
            if (!inv) continue;
            companyMult += inv.companyMult || 0;
            feeRed += inv.feeRed || 0;
          }
          return { companyMult, feeRed };
        },
        checkEligibility(inv) {
          const reasons = [];
          const req = inv.req || {};
          if (req.level && state.player.level < req.level) reasons.push(`Уровень ${req.level}`);
          if (req.trades && state.stats.tradesCount < req.trades) reasons.push(`${req.trades} сделок`);
          if (req.companies) {
            const totalC = Object.values(state.companies).reduce((a, b) => a + b, 0);
            if (totalC < req.companies) reasons.push(`${req.companies} компании`);
          }
          if (req.netWorth && Portfolio.getNetWorth() < req.netWorth) reasons.push(`Капитал ${Utils.fmtCompact(req.netWorth)}`);
          if (req.prestige && Economy.getPrestige() < req.prestige) reasons.push(`Престиж ${req.prestige}`);
          if (req.edu && !Education.isCompleted(req.edu)) {
            const c = Education.getCourse(req.edu);
            reasons.push(c ? c.degree : req.edu);
          }
          if (Investors.getTotalEquity() + inv.equity > CONFIG.MAX_INVESTOR_EQUITY + 1e-9) {
            reasons.push(`Лимит доли (${Math.round(CONFIG.MAX_INVESTOR_EQUITY * 100)}%)`);
          }
          return { ok: reasons.length === 0, reasons };
        },
        attract(id) {
          const inv = CATALOG.INVESTORS.find((i) => i.id === id);
          if (!inv) return false;
          if (state.investors.active.includes(id) || state.investors.boughtOut.includes(id)) return false;
          const el = Investors.checkEligibility(inv);
          if (!el.ok) {
            Render.toast('Условия не выполнены', `Требуется: ${el.reasons.join(', ')}.`, 'warn');
            return false;
          }
          state.investors.active.push(id);
          state.player.balance = Utils.roundMoney(state.player.balance + inv.capital);
          state.stats.totalInvestorCapital = Utils.roundMoney(state.stats.totalInvestorCapital + inv.capital);
          Economy.addXP(120);
          Economy.checkAchievements();
          Portfolio.recordSnapshot();
          Storage.save(true);
          Render.toast('Инвестор привлечён', `${inv.name} внёс ${Utils.fmtMoney(inv.capital)} за долю ${Math.round(inv.equity * 100)}%.`, 'success');
          return true;
        },
        buyout(id) {
          const inv = CATALOG.INVESTORS.find((i) => i.id === id);
          if (!inv || !state.investors.active.includes(id)) return false;
          if (state.player.balance < inv.buyout - 1e-9) {
            Render.toast('Недостаточно средств', `Для выкупа доли требуется ${Utils.fmtMoney(inv.buyout)}.`, 'error');
            return false;
          }
          state.player.balance = Math.max(0, Utils.roundMoney(state.player.balance - inv.buyout));
          state.investors.active = state.investors.active.filter((x) => x !== id);
          if (!state.investors.boughtOut.includes(id)) state.investors.boughtOut.push(id);
          Economy.addXP(160);
          Portfolio.recordSnapshot();
          Storage.save(true);
          Render.toast('Доля выкуплена', `Вы выкупили ${Math.round(inv.equity * 100)}% у «${inv.name}».`, 'success');
          return true;
        }
      };

      // =========================================================================
      // 10A. REAL ESTATE — Недвижимость, аренда, реновация, семейная резиденция
      // =========================================================================
      const RealEstate = {
        getSpec(id) {
          return CATALOG.REAL_ESTATE.find((x) => x.id === id) || null;
        },
        getMarketPrice(item) {
          return Utils.roundMoney(item.price * state.realEstate.index);
        },
        getOwnedValue(item, rec) {
          return Utils.roundMoney(item.price * state.realEstate.index * (1 + (rec.reno || 0) * 0.22));
        },
        getSellValue(item, rec) {
          return Utils.roundMoney(RealEstate.getOwnedValue(item, rec) * 0.94);
        },
        getRenoCost(item, rec) {
          return Utils.roundMoney(item.price * 0.45 * Math.pow(1.75, rec.reno || 0));
        },
        getItemBaseRent(item, rec) {
          if (state.realEstate.residenceId === item.id) return 0;
          return item.rent * (1 + (rec.reno || 0) * 0.28);
        },
        getGrossRent() {
          let sum = 0;
          for (const [id, rec] of Object.entries(state.realEstate.owned)) {
            const item = RealEstate.getSpec(id);
            if (!item) continue;
            sum += RealEstate.getItemBaseRent(item, rec);
          }
          return sum;
        },
        getUpkeep() {
          let sum = 0;
          for (const [id, rec] of Object.entries(state.realEstate.owned)) {
            const item = RealEstate.getSpec(id);
            if (!item) continue;
            sum += item.upkeep * (1 + (rec.reno || 0) * 0.12);
          }
          return sum;
        },
        getTotalValue() {
          let sum = 0;
          for (const [id, rec] of Object.entries(state.realEstate.owned)) {
            const item = RealEstate.getSpec(id);
            if (!item) continue;
            sum += RealEstate.getOwnedValue(item, rec);
          }
          return Utils.roundMoney(sum);
        },
        getPrestige() {
          let sum = 0;
          for (const [id, rec] of Object.entries(state.realEstate.owned)) {
            const item = RealEstate.getSpec(id);
            if (!item) continue;
            const resMult = state.realEstate.residenceId === id ? 1.25 : 1;
            sum += item.prestige * (1 + (rec.reno || 0) * 0.15) * resMult;
          }
          return Math.floor(sum);
        },
        getResidence() {
          const id = state.realEstate.residenceId;
          if (!id || !state.realEstate.owned[id]) return null;
          return RealEstate.getSpec(id);
        },
        buy(id) {
          const item = RealEstate.getSpec(id);
          if (!item || state.realEstate.owned[id]) return false;
          if (state.player.level < item.reqLevel) {
            Render.toast('Недоступно', `Требуется уровень ${item.reqLevel}.`, 'warn');
            return false;
          }
          const price = RealEstate.getMarketPrice(item);
          if (state.player.balance < price - 1e-9) {
            Render.toast('Недостаточно средств', `Требуется ${Utils.fmtMoney(price)}.`, 'error');
            return false;
          }
          state.player.balance = Math.max(0, Utils.roundMoney(state.player.balance - price));
          state.realEstate.owned[id] = { reno: 0, buyCost: price, boughtAt: Date.now() };
          if (state.prefs.assetGoal?.kind === 'estate' && state.prefs.assetGoal.id === id) state.prefs.assetGoal = null;
          Economy.addXP(Utils.clamp(Math.floor(Math.sqrt(price) * 0.45), 90, 2200));
          Economy.checkAchievements();
          Portfolio.recordSnapshot();
          Storage.save(true);
          Render.toast('Недвижимость куплена', `${item.name} оформлена в собственность за ${Utils.fmtCost(price)}.`, 'success');
          return true;
        },
        renovate(id) {
          const item = RealEstate.getSpec(id);
          const rec = state.realEstate.owned[id];
          if (!item || !rec || rec.reno >= CONFIG.MAX_ESTATE_RENO) return false;
          const cost = RealEstate.getRenoCost(item, rec);
          if (state.player.balance < cost - 1e-9) {
            Render.toast('Недостаточно средств', `Реновация стоит ${Utils.fmtMoney(cost)}.`, 'error');
            return false;
          }
          state.player.balance = Math.max(0, Utils.roundMoney(state.player.balance - cost));
          rec.reno += 1;
          rec.buyCost = Utils.roundMoney(rec.buyCost + cost);
          if (state.realEstate.residenceId === id && state.family.status !== 'single') {
            state.family.harmony = Utils.clamp(state.family.harmony + 10, 0, 100);
          }
          Economy.addXP(120 + rec.reno * 60);
          Portfolio.recordSnapshot();
          Storage.save(true);
          Render.toast('Реновация завершена', `${item.name}: класс ${rec.reno}/${CONFIG.MAX_ESTATE_RENO}.`, 'success');
          return true;
        },
        toggleResidence(id) {
          const item = RealEstate.getSpec(id);
          if (!item || item.type !== 'res' || !state.realEstate.owned[id]) return false;
          if (state.realEstate.residenceId === id) {
            state.realEstate.residenceId = null;
            Render.toast('Объект сдан в аренду', `${item.name} снова приносит арендный доход.`, 'info');
          } else {
            state.realEstate.residenceId = id;
            if (state.family.status !== 'single') {
              state.family.harmony = Math.max(state.family.harmony, item.happyFloor);
            }
            Render.toast('Резиденция выбрана', `${item.name} стала вашим личным домом (+25% к её престижу).`, 'success');
          }
          Storage.save(true);
          return true;
        },
        sell(id) {
          const item = RealEstate.getSpec(id);
          const rec = state.realEstate.owned[id];
          if (!item || !rec) return false;
          const proceeds = RealEstate.getSellValue(item, rec);
          const profit = Utils.roundMoney(proceeds - rec.buyCost);
          delete state.realEstate.owned[id];
          if (state.realEstate.residenceId === id) state.realEstate.residenceId = null;
          state.player.balance = Utils.roundMoney(state.player.balance + proceeds);
          if (profit > 0) Taxes.accrue(profit * Economy.getTaxRate(), 'assets');
          Portfolio.recordSnapshot();
          Storage.save(true);
          Render.toast(
            'Объект продан',
            `${item.name}: получено ${Utils.fmtCost(proceeds)} (${profit >= 0 ? 'прибыль ' : 'убыток '}${Utils.fmtMoney(profit, true)}).`,
            profit >= 0 ? 'success' : 'warn'
          );
          return true;
        },
        tick() {
          if (state.market.tickCount % 15 !== 0) return;
          const delta = Utils.clamp(0.0005 + Utils.randNorm() * 0.0032, -0.007, 0.009);
          state.realEstate.index = Math.round(Utils.clamp(state.realEstate.index * (1 + delta), 0.78, 2.25) * 10000) / 10000;
        }
      };

      // =========================================================================
      // 10B. PROPERTY — Имущество, роскошь и коллекционные активы
      // =========================================================================
      const Property = {
        getSpec(id) {
          return CATALOG.PROPERTY.find((x) => x.id === id) || null;
        },
        getCurrentValue(item, rec) {
          return Utils.roundMoney(item.price * item.resaleBase * (rec ? rec.valueMult || 1 : 1));
        },
        getTotalValue() {
          let sum = 0;
          for (const [id, rec] of Object.entries(state.property)) {
            const item = Property.getSpec(id);
            if (item) sum += Property.getCurrentValue(item, rec);
          }
          return Utils.roundMoney(sum);
        },
        getUpkeep() {
          let sum = 0;
          for (const id of Object.keys(state.property)) {
            const item = Property.getSpec(id);
            if (item) sum += item.upkeep || 0;
          }
          return sum;
        },
        getPrestige() {
          let sum = 0;
          for (const id of Object.keys(state.property)) {
            const item = Property.getSpec(id);
            if (item) sum += item.prestige || 0;
          }
          return sum;
        },
        getBonuses() {
          const out = { companyMult: 0, xpMult: 0, feeRed: 0, rentMult: 0 };
          for (const id of Object.keys(state.property)) {
            const item = Property.getSpec(id);
            if (!item || !item.bonus) continue;
            out.companyMult += item.bonus.companyMult || 0;
            out.xpMult += item.bonus.xpMult || 0;
            out.feeRed += item.bonus.feeRed || 0;
            out.rentMult += item.bonus.rentMult || 0;
          }
          return out;
        },
        buy(id) {
          const item = Property.getSpec(id);
          if (!item || state.property[id]) return false;
          if (state.player.level < item.reqLevel) {
            Render.toast('Недоступно', `Требуется уровень ${item.reqLevel}.`, 'warn');
            return false;
          }
          if (state.player.balance < item.price - 1e-9) {
            Render.toast('Недостаточно средств', `Требуется ${Utils.fmtMoney(item.price)}.`, 'error');
            return false;
          }
          state.player.balance = Math.max(0, Utils.roundMoney(state.player.balance - item.price));
          state.property[id] = { buyCost: item.price, valueMult: 1.0, boughtAt: Date.now() };
          if (state.prefs.assetGoal?.kind === 'property' && state.prefs.assetGoal.id === id) state.prefs.assetGoal = null;
          if (state.family.status !== 'single') {
            state.family.harmony = Utils.clamp(state.family.harmony + 6, 0, 100);
          }
          Economy.addXP(Utils.clamp(Math.floor(Math.sqrt(item.price) * 0.35), 50, 1800));
          Economy.checkAchievements();
          Portfolio.recordSnapshot();
          Storage.save(true);
          Render.toast('Покупка совершена', `${item.name} добавлено в ваше имущество (+${item.prestige} престижа).`, 'success');
          return true;
        },
        sell(id) {
          const item = Property.getSpec(id);
          const rec = state.property[id];
          if (!item || !rec) return false;
          const proceeds = Property.getCurrentValue(item, rec);
          const profit = Utils.roundMoney(proceeds - rec.buyCost);
          delete state.property[id];
          state.player.balance = Utils.roundMoney(state.player.balance + proceeds);
          if (profit > 0) Taxes.accrue(profit * Economy.getTaxRate(), 'assets');
          Portfolio.recordSnapshot();
          Storage.save(true);
          Render.toast('Имущество продано', `${item.name}: зачислено ${Utils.fmtCost(proceeds)}.`, profit >= 0 ? 'success' : 'info');
          return true;
        },
        tick() {
          if (state.market.tickCount % 20 !== 0) return;
          for (const [id, rec] of Object.entries(state.property)) {
            const item = Property.getSpec(id);
            if (!item || !item.appreciates) continue;
            const d = Utils.clamp(0.0012 + Utils.randNorm() * 0.0020, -0.002, 0.006);
            rec.valueMult = Math.round(Utils.clamp((rec.valueMult || 1) * (1 + d), 0.85, 3.5) * 10000) / 10000;
          }
        }
      };

      // =========================================================================
      // 10C. EDUCATION — Обучение, дипломы и академические бонусы
      // =========================================================================
      const Education = {
        getCourse(id) {
          return CATALOG.EDUCATION.find((c) => c.id === id) || null;
        },
        isCompleted(id) {
          return state.education.completed.some((c) => c.id === id);
        },
        getCompletedAt(id) {
          return state.education.completed.find((c) => c.id === id)?.completedAt || 0;
        },
        getRushCost(course) {
          return Utils.roundMoney(course.cost * 0.75);
        },
        checkEligibility(course) {
          const reasons = [];
          if (Education.isCompleted(course.id)) return { ok: false, reasons: ['Завершено'] };
          if (state.player.level < course.reqLevel) reasons.push(`Уровень ${course.reqLevel}`);
          if (course.reqEdu && !Education.isCompleted(course.reqEdu)) {
            const pre = Education.getCourse(course.reqEdu);
            reasons.push(`Нужен: ${pre ? pre.name : course.reqEdu}`);
          }
          if (state.education.active && state.education.active.id !== course.id) {
            reasons.push('Уже идёт обучение');
          }
          return { ok: reasons.length === 0, reasons };
        },
        getBonuses() {
          const out = { feeRed: 0, taxRed: 0, companyMult: 0, staffMult: 0, rentMult: 0, xpMult: 0, passiveMult: 0 };
          for (const rec of state.education.completed) {
            const c = Education.getCourse(rec.id);
            if (!c || !c.bonus) continue;
            for (const k of Object.keys(out)) out[k] += c.bonus[k] || 0;
          }
          return out;
        },
        getPrestige() {
          return state.education.completed.reduce((s, rec) => {
            const c = Education.getCourse(rec.id);
            return s + (c ? c.prestige : 0);
          }, 0);
        },
        start(id) {
          const c = Education.getCourse(id);
          if (!c) return false;
          const el = Education.checkEligibility(c);
          if (!el.ok) {
            Render.toast('Обучение недоступно', el.reasons.join(', '), 'warn');
            return false;
          }
          if (state.player.balance < c.cost - 1e-9) {
            Render.toast('Недостаточно средств', `Стоимость обучения: ${Utils.fmtMoney(c.cost)}.`, 'error');
            return false;
          }
          state.player.balance = Math.max(0, Utils.roundMoney(state.player.balance - c.cost));
          state.education.active = {
            id: c.id,
            remainingSec: c.durationSec,
            totalSec: c.durationSec,
            paidCost: c.cost
          };
          Portfolio.recordSnapshot();
          Storage.save(true);
          Render.toast('Обучение начато', `Программа «${c.name}» (${c.degree}).`, 'info');
          return true;
        },
        completeActive() {
          const act = state.education.active;
          if (!act) return false;
          const c = Education.getCourse(act.id);
          state.education.active = null;
          if (!c || Education.isCompleted(c.id)) return false;
          state.education.completed.push({ id: c.id, completedAt: Date.now() });
          Economy.addXP(c.xp);
          Economy.checkAchievements();
          Storage.save(true);
          Render.toast(`Диплом получен: ${c.degree}`, `«${c.name}» — ${c.bonusLabel}, +${c.prestige} престижа.`, 'success');
          return true;
        },
        rush() {
          const act = state.education.active;
          if (!act) return false;
          const c = Education.getCourse(act.id);
          if (!c) return false;
          const cost = Education.getRushCost(c);
          if (state.player.balance < cost - 1e-9) {
            Render.toast('Недостаточно средств', `Интенсив стоит ${Utils.fmtMoney(cost)}.`, 'error');
            return false;
          }
          state.player.balance = Math.max(0, Utils.roundMoney(state.player.balance - cost));
          Portfolio.recordSnapshot();
          return Education.completeActive();
        },
        cancel() {
          const act = state.education.active;
          if (!act) return false;
          const refund = Utils.roundMoney((act.paidCost || 0) * 0.5);
          state.education.active = null;
          state.player.balance = Utils.roundMoney(state.player.balance + refund);
          Portfolio.recordSnapshot();
          Storage.save(true);
          Render.toast('Обучение прервано', `Возвращено 50% стоимости: ${Utils.fmtMoney(refund)}.`, 'info');
          return true;
        },
        tick() {
          const act = state.education.active;
          if (!act) return false;
          act.remainingSec = Math.max(0, act.remainingSec - Economy.getStudySpeedMultiplier());
          if (act.remainingSec <= 0) {
            return Education.completeActive();
          }
          return false;
        }
      };

      // =========================================================================
      // 10D. SOCIAL EVENTS — Посещение мероприятий, баффы, сделки и инсайды
      // =========================================================================
      const SocialEvents = {
        getSpec(id) {
          return CATALOG.EVENTS.find((e) => e.id === id) || null;
        },
        checkEligibility(ev) {
          const reasons = [];
          const cd = state.socialEvents.cooldowns[ev.id] || 0;
          if (state.player.level < ev.reqLevel) reasons.push(`Уровень ${ev.reqLevel}`);
          if (ev.reqPrestige && Economy.getPrestige() < ev.reqPrestige) reasons.push(`Престиж ${ev.reqPrestige}`);
          if (ev.reqEdu && !Education.isCompleted(ev.reqEdu)) {
            const c = Education.getCourse(ev.reqEdu);
            reasons.push(`Диплом: ${c ? c.degree : ev.reqEdu}`);
          }
          if (cd > 0) reasons.push(`Через ${Utils.fmtDuration(cd)}`);
          return { ok: reasons.length === 0, reasons, cd };
        },
        attend(id) {
          const ev = SocialEvents.getSpec(id);
          if (!ev) return null;
          const el = SocialEvents.checkEligibility(ev);
          if (!el.ok) {
            Render.toast('Недоступно', el.reasons.join(', '), 'warn');
            return null;
          }
          if (state.player.balance < ev.cost - 1e-9) {
            Render.toast('Недостаточно средств', `Билет стоит ${Utils.fmtMoney(ev.cost)}.`, 'error');
            return null;
          }

          state.player.balance = Math.max(0, Utils.roundMoney(state.player.balance - ev.cost));
          state.socialEvents.cooldowns[ev.id] = ev.cooldownSec;
          state.socialEvents.bonusPrestige += ev.prestige;
          state.stats.eventsAttended += 1;

          if (ev.buff) {
            Economy.addBuff(`ev_${ev.id}`, ev.name, ev.buff);
          }

          const notes = [`+${ev.prestige} престижа`, `+${ev.xp} XP (база)`];
          let dealCash = 0;
          let insightCoin = null;
          let familyBoost = 0;

          if (Math.random() < ev.dealChance) {
            const [mn, mx] = ev.dealRange;
            dealCash = Utils.roundMoney(ev.cost * (mn + Math.random() * (mx - mn)));
            state.player.balance = Utils.roundMoney(state.player.balance + dealCash);
            notes.push(`Контракт: +${Utils.fmtCost(dealCash)}`);
          }

          if (Math.random() < ev.insightChance && state.coins.length > 0) {
            const pick = state.coins[Math.floor(Math.random() * state.coins.length)];
            insightCoin = pick.ticker;
            state.market.event = {
              title: `Инсайд с «${ev.name}»`,
              desc: `Участники встречи ожидают повышенный спрос на ${pick.name} (${pick.ticker}).`,
              targets: [pick.ticker],
              drift: 0.0032,
              volMult: 1.32,
              tone: 'pos',
              remainingSec: 36
            };
            notes.push(`Импульс роста: ${pick.ticker}`);
          }

          if (state.family.status !== 'single' && (ev.cat === 'Светское' || ev.cat === 'Культура' || ev.cat === 'Эксклюзив')) {
            familyBoost = 15;
            state.family.harmony = Utils.clamp(state.family.harmony + familyBoost, 0, 100);
            notes.push(`Семья: +${familyBoost}% гармонии`);
          }

          const outcome = notes.join(' · ');
          state.socialEvents.log.unshift({
            id: Utils.uid('evl'),
            name: ev.name,
            outcome,
            tone: dealCash > 0 || insightCoin ? 'pos' : 'gold',
            t: Date.now()
          });
          if (state.socialEvents.log.length > CONFIG.MAX_EVENT_LOG) {
            state.socialEvents.log.length = CONFIG.MAX_EVENT_LOG;
          }

          Economy.addXP(ev.xp);
          Economy.checkAchievements();
          Portfolio.recordSnapshot();
          Storage.save(true);
          return { ev, dealCash, insightCoin, familyBoost, outcome };
        },
        tick() {
          let changed = false;
          for (const [k, v] of Object.entries(state.socialEvents.cooldowns)) {
            const next = v - 1;
            if (next <= 0) {
              delete state.socialEvents.cooldowns[k];
              changed = true;
            } else {
              state.socialEvents.cooldowns[k] = next;
            }
          }
          return changed;
        }
      };

      // =========================================================================
      // 10E. FAMILY — Отношения, свадьба, семейный дом и наследники
      // =========================================================================
      const Family = {
        CUSTOM_ROLES: {
          finance:  { role: 'Финансист',      upkeep: 18, bonus: { feeRed: 0.08, xpMult: 0.08 },      bonusLabel: '−8% комиссии, +8% опыта' },
          estate:   { role: 'Архитектор',     upkeep: 18, bonus: { rentMult: 0.15, xpMult: 0.05 },    bonusLabel: '+15% к аренде, +5% опыта' },
          business: { role: 'Предприниматель', upkeep: 25, bonus: { companyMult: 0.10, xpMult: 0.05 }, bonusLabel: '+10% компании, +5% опыта' },
          culture:  { role: 'Искусствовед',   upkeep: 20, bonus: { prestige: 90, xpMult: 0.12 },      bonusLabel: '+90 престижа, +12% опыта' },
          law:      { role: 'Юрист',          upkeep: 28, bonus: { taxRed: 0.015, companyMult: 0.04 }, bonusLabel: '−1.5 п.п. налога, +4% комп.' },
          tech:     { role: 'ИТ-директор',    upkeep: 30, bonus: { passiveMult: 0.08, staffMult: 0.08 }, bonusLabel: '+8% доход, +8% к штату' }
        },
        getResidenceInfo() {
          const res = RealEstate.getResidence();
          if (res) {
            return { name: res.name, childCap: res.childCap, happyFloor: res.happyFloor, isOwned: true, id: res.id };
          }
          return { name: 'Арендованное жильё', childCap: 1, happyFloor: 25, isOwned: false, id: null };
        },
        getHarmonyFactor() {
          const fm = state.family;
          if (fm.status === 'single') return 0;
          const base = 0.4 + (Utils.clamp(fm.harmony, 0, 100) / 100) * 0.6;
          return fm.status === 'married' ? base : base * 0.45;
        },
        getBonuses() {
          const out = { feeRed: 0, xpMult: 0, rentMult: 0, companyMult: 0, passiveMult: 0, staffMult: 0, taxRed: 0 };
          const fm = state.family;
          if (fm.status !== 'single' && fm.partner && fm.partner.bonus) {
            const f = Family.getHarmonyFactor();
            const b = fm.partner.bonus;
            out.feeRed += (b.feeRed || 0) * f;
            out.xpMult += (b.xpMult || 0) * f;
            out.rentMult += (b.rentMult || 0) * f;
            out.companyMult += (b.companyMult || 0) * f;
            out.passiveMult += (b.passiveMult || 0) * f;
            out.staffMult += (b.staffMult || 0) * f;
            out.taxRed += (b.taxRed || 0) * f;
          }
          if (fm.status === 'married') {
            out.taxRed += 0.01; // семейный налоговый вычет -1.0 п.п.
            if (fm.harmony >= 80) out.passiveMult += 0.05; // гармония в доме
          }
          if (fm.children.length > 0) {
            out.taxRed += Math.min(0.02, fm.children.length * 0.005);
            for (const ch of fm.children) {
              const st = CATALOG.CHILD_STAGES[ch.stage] || CATALOG.CHILD_STAGES[0];
              out.xpMult += st.xpMult;
              out.companyMult += st.companyMult;
            }
          }
          return out;
        },
        getPrestige() {
          const fm = state.family;
          let sum = (fm.weddingPrestige || 0) + (fm.bonusPrestige || 0);
          if (fm.status === 'married' && fm.partner?.bonus?.prestige) {
            sum += fm.partner.bonus.prestige;
          }
          for (const ch of fm.children) {
            const st = CATALOG.CHILD_STAGES[ch.stage] || CATALOG.CHILD_STAGES[0];
            sum += st.prestige;
          }
          return Math.floor(sum);
        },
        getUpkeep() {
          const fm = state.family;
          let sum = 0;
          if (fm.status === 'married' && fm.partner) sum += fm.partner.upkeep || 0;
          else if (fm.status === 'dating' && fm.partner) sum += Math.round((fm.partner.upkeep || 0) * 0.3);
          for (const ch of fm.children) {
            const st = CATALOG.CHILD_STAGES[ch.stage] || CATALOG.CHILD_STAGES[0];
            sum += st.upkeep;
          }
          return sum;
        },
        getHeirsIncome() {
          return state.family.children.reduce((s, ch) => {
            const st = CATALOG.CHILD_STAGES[ch.stage] || CATALOG.CHILD_STAGES[0];
            return s + (st.income || 0);
          }, 0);
        },
        getNextChildCost() {
          return Utils.roundMoney(CONFIG.CHILD_BASE_COST * Math.pow(CONFIG.CHILD_COST_MULT, state.family.children.length));
        },
        startDating(partnerId) {
          if (state.family.status !== 'single') return false;
          const p = CATALOG.PARTNERS.find((x) => x.id === partnerId);
          if (!p) return false;
          if (state.player.level < p.reqLevel || Economy.getPrestige() < p.reqPrestige) {
            Render.toast('Пока рано', `Требуется уровень ${p.reqLevel} и престиж ${p.reqPrestige}.`, 'warn');
            return false;
          }
          state.family.status = 'dating';
          state.family.partner = {
            id: p.id, name: p.name, role: p.role, upkeep: p.upkeep,
            city: p.city || '', trait: p.trait || '',
            bonus: { ...p.bonus }, bonusLabel: p.bonusLabel, isCustom: false
          };
          state.family.harmony = 45;
          Economy.addXP(60);
          Storage.save(true);
          Render.toast('Начало отношений', `Вы начали встречаться: ${p.name}.`, 'success');
          return true;
        },
        startCustomDating(rawName, roleKey) {
          if (state.family.status !== 'single') return false;
          const name = String(rawName ?? '').trim().slice(0, 32);
          if (name.length < 2) {
            Render.toast('Введите имя', 'Имя партнёра должно содержать от 2 до 32 символов.', 'error');
            return false;
          }
          const tpl = Family.CUSTOM_ROLES[roleKey] || Family.CUSTOM_ROLES.finance;
          state.family.status = 'dating';
          state.family.partner = {
            id: Utils.uid('prt'), name, role: tpl.role, upkeep: tpl.upkeep,
            bonus: { ...tpl.bonus }, bonusLabel: tpl.bonusLabel, isCustom: true
          };
          state.family.harmony = 50;
          Economy.addXP(60);
          Storage.save(true);
          Render.toast('Начало отношений', `Вы начали встречаться: ${name} (${tpl.role}).`, 'success');
          return true;
        },
        doAction(actionId) {
          const fm = state.family;
          if (fm.status === 'single') return false;
          const act = CATALOG.FAMILY_ACTIONS.find((a) => a.id === actionId);
          if (!act) return false;
          if (act.marriedOnly && fm.status !== 'married') return false;
          if (act.cooldown && fm.freeDateCd > 0) {
            Render.toast('Подождите немного', `Доступно через ${Utils.fmtDuration(fm.freeDateCd)}.`, 'warn');
            return false;
          }
          if (act.cost > 0 && state.player.balance < act.cost - 1e-9) {
            Render.toast('Недостаточно средств', `Требуется ${Utils.fmtMoney(act.cost)}.`, 'error');
            return false;
          }
          if (act.cost > 0) state.player.balance = Math.max(0, Utils.roundMoney(state.player.balance - act.cost));
          if (act.cooldown) fm.freeDateCd = CONFIG.FREE_DATE_COOLDOWN_SEC;
          fm.harmony = Utils.clamp(fm.harmony + act.harmony, 0, 100);
          fm.bonusPrestige += act.prestige || 0;
          if (act.buff) Economy.addBuff(`fam_${act.id}`, act.name, act.buff);
          Economy.addXP(act.xp);
          Portfolio.recordSnapshot();
          Storage.save(true);
          Render.toast(act.name, `Гармония: ${Math.round(fm.harmony)}%${act.prestige ? ` · +${act.prestige} престижа` : ''}.`, 'success');
          return true;
        },
        marry(weddingId, rawSurname) {
          const fm = state.family;
          if (fm.status !== 'dating' || !fm.partner) return false;
          if (fm.harmony < 70) {
            Render.toast('Нужно больше близости', 'Доведите гармонию отношений минимум до 70%.', 'warn');
            return false;
          }
          const w = CATALOG.WEDDINGS.find((x) => x.id === weddingId);
          if (!w) return false;
          if (state.player.balance < w.cost - 1e-9) {
            Render.toast('Недостаточно средств', `Стоимость церемонии: ${Utils.fmtMoney(w.cost)}.`, 'error');
            return false;
          }
          state.player.balance = Math.max(0, Utils.roundMoney(state.player.balance - w.cost));
          fm.status = 'married';
          fm.weddingId = w.id;
          fm.weddingPrestige += w.prestige;
          fm.marriedAt = Date.now();
          fm.harmony = 100;
          const sn = String(rawSurname ?? '').trim().slice(0, 24);
          fm.surname = sn || state.player.name;
          Economy.addXP(w.xp);
          Economy.checkAchievements();
          Portfolio.recordSnapshot();
          Storage.save(true);
          Render.toast('Поздравляем со свадьбой!', `Создана семья «${fm.surname}». +${w.prestige} престижа и семейный налоговый вычет.`, 'success');
          return true;
        },
        breakUp() {
          if (state.family.status !== 'dating') return false;
          const name = state.family.partner?.name || 'партнёром';
          state.family.status = 'single';
          state.family.partner = null;
          state.family.harmony = 50;
          Storage.save(true);
          Render.toast('Отношения завершены', `Вы расстались с ${name}.`, 'info');
          return true;
        },
        divorce() {
          if (state.family.status !== 'married') return false;
          const fee = Utils.roundMoney(state.player.balance * CONFIG.DIVORCE_FEE_RATE);
          state.player.balance = Math.max(0, Utils.roundMoney(state.player.balance - fee));
          state.family.status = 'single';
          state.family.partner = null;
          state.family.weddingId = null;
          state.family.harmony = 40;
          Portfolio.recordSnapshot();
          Storage.save(true);
          Render.toast('Брак расторгнут', `Удержано при разделе средств: ${Utils.fmtMoney(fee)}. Дети остаются с вами.`, 'warn');
          return true;
        },
        addChild(rawName) {
          const fm = state.family;
          if (fm.status !== 'married') {
            Render.toast('Сначала создайте семью', 'Пополнение доступно в официальном браке.', 'warn');
            return false;
          }
          const res = Family.getResidenceInfo();
          if (fm.children.length >= res.childCap) {
            Render.toast('Нужен дом просторнее', `Текущая резиденция (${res.name}) вмещает детей: ${res.childCap}. Выберите более крупное жильё в разделе «Недвижимость».`, 'warn');
            return false;
          }
          const name = String(rawName ?? '').trim().slice(0, 24);
          if (name.length < 2) {
            Render.toast('Введите имя', 'Укажите имя ребёнка (2–24 символа).', 'error');
            return false;
          }
          const cost = Family.getNextChildCost();
          if (state.player.balance < cost - 1e-9) {
            Render.toast('Недостаточно средств', `На подготовку и заботу требуется ${Utils.fmtMoney(cost)}.`, 'error');
            return false;
          }
          state.player.balance = Math.max(0, Utils.roundMoney(state.player.balance - cost));
          fm.children.push({ id: Utils.uid('ch'), name, stage: 0, bornAt: Date.now() });
          fm.harmony = Utils.clamp(fm.harmony + 15, 0, 100);
          Economy.addXP(280);
          Economy.checkAchievements();
          Portfolio.recordSnapshot();
          Storage.save(true);
          Render.toast('Пополнение в семье!', `Добро пожаловать, ${name}! Получен дополнительный налоговый вычет.`, 'success');
          return true;
        },
        upgradeChild(childId) {
          const ch = state.family.children.find((c) => c.id === childId);
          if (!ch) return false;
          const cur = CATALOG.CHILD_STAGES[ch.stage];
          const next = CATALOG.CHILD_STAGES[ch.stage + 1];
          if (!cur || !next || cur.nextCost <= 0) return false;
          if (state.player.balance < cur.nextCost - 1e-9) {
            Render.toast('Недостаточно средств', `Требуется ${Utils.fmtMoney(cur.nextCost)}.`, 'error');
            return false;
          }
          state.player.balance = Math.max(0, Utils.roundMoney(state.player.balance - cur.nextCost));
          ch.stage += 1;
          state.family.harmony = Utils.clamp(state.family.harmony + 8, 0, 100);
          Economy.addXP(220 * ch.stage);
          Portfolio.recordSnapshot();
          Storage.save(true);
          Render.toast(`${ch.name}: новый этап`, `Переход на ступень «${next.name}».`, 'success');
          return true;
        },
        tick() {
          const fm = state.family;
          if (fm.freeDateCd > 0) fm.freeDateCd = Math.max(0, fm.freeDateCd - 1);
          if (fm.status !== 'single' && state.market.tickCount % 25 === 0) {
            const floor = Family.getResidenceInfo().happyFloor;
            if (fm.harmony > floor) {
              fm.harmony = Math.max(floor, Math.round((fm.harmony - 0.5) * 10) / 10);
            }
          }
        }
      };

      // =========================================================================
      // 11. TAXES — Начисление, оплата, автооплата, штрафы
      // =========================================================================
      const Taxes = {
        accrue(amount, source) {
          if (!Utils.isFiniteNum(amount) || amount <= 0) return;
          state.taxes.accrued = Utils.roundMoney(state.taxes.accrued + amount);
          if (source === 'trading') state.taxes.fromTrading = Utils.roundMoney(state.taxes.fromTrading + amount);
          if (source === 'passive') state.taxes.fromPassive = Utils.roundMoney(state.taxes.fromPassive + amount);
          if (source === 'assets')  state.taxes.fromAssets = Utils.roundMoney((state.taxes.fromAssets || 0) + amount);
        },
        pay(auto = false) {
          const due = Utils.roundMoney(state.taxes.accrued);
          if (due < 0.01) {
            state.taxes.accrued = 0;
            state.taxes.overdue = false;
            if (!auto) Render.toast('Налогов нет', 'Текущая задолженность отсутствует.', 'info');
            return false;
          }
          if (state.player.balance < due - 1e-9) {
            if (!auto) {
              Render.toast('Недостаточно средств', `К оплате ${Utils.fmtMoney(due)}, на балансе ${Utils.fmtMoney(state.player.balance)}.`, 'error');
            }
            return false;
          }
          state.player.balance = Math.max(0, Utils.roundMoney(state.player.balance - due));
          state.taxes.totalPaid = Utils.roundMoney(state.taxes.totalPaid + due);
          state.taxes.history.unshift({
            id: Utils.uid('tax'),
            type: auto ? 'auto' : 'manual',
            amount: due,
            rate: Economy.getTaxRate(),
            t: Date.now()
          });
          if (state.taxes.history.length > CONFIG.MAX_TAX_HISTORY) state.taxes.history.length = CONFIG.MAX_TAX_HISTORY;
          state.taxes.accrued = 0;
          state.taxes.fromTrading = 0;
          state.taxes.fromPassive = 0;
          state.taxes.fromAssets = 0;
          state.taxes.penalties = 0;
          state.taxes.overdue = false;
          state.taxes.nextCycleSec = CONFIG.TAX_CYCLE_SECONDS;

          const xp = Utils.clamp(Math.floor(Math.sqrt(due) * 0.35), 5, 100);
          Economy.addXP(xp);
          Economy.checkAchievements();
          Portfolio.recordSnapshot();
          Storage.save(true);
          Render.toast(
            auto ? 'Налог списан автоматически' : 'Налог оплачен',
            `Оплачено ${Utils.fmtMoney(due)}.`,
            'success'
          );
          return true;
        },
        tickCycle() {
          if (state.market.paused) return;
          state.taxes.nextCycleSec -= 1;
          if (state.taxes.nextCycleSec <= 0) {
            state.taxes.nextCycleSec = CONFIG.TAX_CYCLE_SECONDS;
            if (state.taxes.accrued >= 0.01) {
              if (state.taxes.autoPay && Taxes.pay(true)) return;
              const penalty = Utils.roundMoney(state.taxes.accrued * CONFIG.TAX_PENALTY_RATE);
              state.taxes.accrued = Utils.roundMoney(state.taxes.accrued + penalty);
              state.taxes.penalties = Utils.roundMoney(state.taxes.penalties + penalty);
              state.taxes.overdue = true;
              Storage.save(true);
              Render.toast(
                'Просрочка налогового периода',
                `Начислена пеня ${Utils.fmtMoney(penalty)} (+15%). Пассивный доход временно снижен на 18%.`,
                'warn'
              );
            }
          }
        },
        toggleAutoPay(enabled) {
          state.taxes.autoPay = Boolean(enabled);
          Storage.save(true);
          Render.toast(
            state.taxes.autoPay ? 'Автооплата включена' : 'Автооплата отключена',
            state.taxes.autoPay ? 'Налоги будут списываться в конце периода при наличии средств.' : 'Не забывайте оплачивать налоги вручную.',
            'info'
          );
        }
      };

      // =========================================================================
      // 12. LEADERBOARD — Строго локальный рейтинг и профили (без ботов)
      // =========================================================================
      const Leaderboard = {
        getAll() {
          try {
            const raw = localStorage.getItem(CONFIG.KEYS.LEADERBOARD);
            if (!raw) return [];
            const arr = JSON.parse(raw);
            if (!Array.isArray(arr)) return [];
            return arr.filter((r) => r && typeof r.id === 'string' && typeof r.name === 'string' && Utils.isFiniteNum(r.netWorth));
          } catch {
            return [];
          }
        },
        saveAll(list) {
          try {
            localStorage.setItem(CONFIG.KEYS.LEADERBOARD, JSON.stringify(list));
            return true;
          } catch {
            return false;
          }
        },
        saveCurrentRecord() {
          const list = Leaderboard.getAll();
          const sum = Portfolio.getSummary();
          const passive = Economy.getPassiveBreakdown();
          const rank = Economy.getRank().current.name;
          const entry = {
            id: state.profileId,
            name: state.player.name,
            netWorth: Utils.roundMoney(sum.netWorth),
            balance: Utils.roundMoney(sum.balance),
            assetsValue: Utils.roundMoney(sum.assetsValue),
            realizedPnl: Utils.roundMoney(state.stats.realizedPnl),
            passiveNet: Utils.roundMoney(passive.netBeforeTax),
            level: state.player.level,
            prestige: Economy.getPrestige(),
            rank,
            tradesCount: state.stats.tradesCount,
            updatedAt: Date.now()
          };
          const idx = list.findIndex((r) => r.id === entry.id);
          if (idx >= 0) list[idx] = entry;
          else list.push(entry);
          Leaderboard.saveAll(list);
          Storage.saveProfileSnapshot(state);
          Render.toast('Результат зафиксирован', `Профиль «${entry.name}» обновлён в локальном рейтинге.`, 'success');
          return entry;
        },
        deleteRecord(id) {
          const list = Leaderboard.getAll().filter((r) => r.id !== id);
          Leaderboard.saveAll(list);
          if (id !== state.profileId) Storage.deleteProfileSnapshot(id);
          Render.toast('Запись удалена', 'Строка удалена из локального рейтинга.', 'info');
        },
        createNewProfile(name) {
          const clean = String(name ?? '').trim().slice(0, 24);
          if (clean.length < 2) {
            Render.toast('Некорректное имя', 'Введите имя профиля от 2 до 24 символов.', 'error');
            return false;
          }
          // Preserve current profile safely before creating new one
          Leaderboard.saveCurrentRecord();
          Storage.createBackup(true);
          Charts.destroyAll();
          state = createDefaultState(clean);
          ui.lastBalance = state.player.balance;
          TickLoop.resetAccumulators();
          Storage.save(true);
          Storage.saveProfileSnapshot(state);
          Render.all();
          Render.toast('Новый профиль создан', `Вы переключились на локальный профиль «${clean}».`, 'success');
          return true;
        },
        switchProfile(profileId) {
          if (profileId === state.profileId) return false;
          const map = Storage.loadProfilesMap();
          const raw = map[profileId];
          if (!raw) {
            Render.toast('Снимок недоступен', 'Для этой записи сохранён только результат рейтинга без полного профиля.', 'warn');
            return false;
          }
          const parsed = Storage.parseEnvelope(raw);
          if (!parsed.ok) {
            Render.toast('Ошибка загрузки', 'Снимок профиля повреждён.', 'error');
            return false;
          }
          const clean = Storage.sanitizeState(parsed.data);
          if (!clean) return false;
          // Save active profile before switching
          Storage.saveProfileSnapshot(state);
          Charts.destroyAll();
          state = clean;
          ui.lastBalance = state.player.balance;
          TickLoop.resetAccumulators();
          Storage.save(true);
          Render.all();
          Render.toast('Профиль переключён', `Активный профиль: «${state.player.name}».`, 'success');
          return true;
        }
      };

      // =========================================================================
      // 13. RENDER — Отображение интерфейса, единая карточка, модалки, тосты
      // =========================================================================
      const Render = {
        toast(title, msg = '', type = 'info') {
          const stack = document.getElementById('toast-stack');
          if (!stack) return;
          while (stack.children.length >= 3) {
            stack.firstElementChild.remove();
          }
          const el = document.createElement('div');
          el.className = `toast ${type}`;
          el.setAttribute('role', 'status');
          el.innerHTML = `
            <div class="toast-head">
              <span class="toast-title">${Utils.escapeHtml(title)}</span>
            </div>
            ${msg ? `<div class="toast-msg">${Utils.escapeHtml(msg)}</div>` : ''}
          `;
          const dismiss = () => {
            if (!el.parentNode) return;
            el.style.opacity = '0';
            el.style.transform = 'translateY(-3px)';
            setTimeout(() => el.remove(), 170);
          };
          el.addEventListener('click', dismiss);
          stack.appendChild(el);
          setTimeout(dismiss, 4200);
        },

        nav() {
          const taxDue = state.taxes.accrued;
          const taxBadge = taxDue >= 1
            ? `<span class="nav-badge ${state.taxes.overdue ? 'warn' : ''}">${state.taxes.overdue ? '!' : Utils.fmtCompact(taxDue)}</span>`
            : '';
          const reCount = Object.keys(state.realEstate.owned).length;
          const propCount = Object.keys(state.property).length;
          const eduAct = state.education.active;
          const eduBadge = eduAct
            ? `<span class="nav-badge pos" id="sb-edu-badge">${Math.round((1 - eduAct.remainingSec / Math.max(1, eduAct.totalSec)) * 100)}%</span>`
            : (state.education.completed.length ? `<span class="nav-badge">${state.education.completed.length}/${CATALOG.EDUCATION.length}</span>` : '');
          const evBadge = state.buffs.length ? `<span class="nav-badge gold">${state.buffs.length}</span>` : '';
          const famBadge = state.family.status === 'married'
            ? `<span class="nav-badge gold">${2 + state.family.children.length}</span>`
            : (state.family.status === 'dating' ? '<span class="nav-badge">♥</span>' : '');

          const staffUsed = Economy.getStaffUsed();
          const getBadge = (id) => {
            if (id === 'taxes') return taxBadge;
            if (id === 'coins') return `<span class="nav-badge">${state.coins.length}</span>`;
            if (id === 'employees' && staffUsed) return `<span class="nav-badge">${staffUsed}/${Economy.getStaffCapacity()}</span>`;
            if (id === 'realestate' && reCount) return `<span class="nav-badge">${reCount}</span>`;
            if (id === 'property' && propCount) return `<span class="nav-badge">${propCount}</span>`;
            if (id === 'education') return eduBadge;
            if (id === 'events') return evBadge;
            if (id === 'family') return famBadge;
            return '';
          };

          const sb = document.getElementById('sidebar-nav');
          if (sb) {
            let lastGroup = '';
            sb.innerHTML = NAV_ITEMS.map((item) => {
              const active = ui.activeTab === item.id ? 'active' : '';
              const grp = item.group !== lastGroup ? `<div class="nav-group-label">${item.group}</div>` : '';
              lastGroup = item.group;
              return `
                ${grp}
                <button type="button" class="nav-item ${active}" data-nav="${item.id}" title="${item.label}" aria-current="${active ? 'page' : 'false'}">
                  ${item.icon}
                  <span class="nav-label">${item.label}</span>
                  ${getBadge(item.id)}
                </button>
              `;
            }).join('');
          }

          const primaryIds = ['exchange', 'companies', 'realestate', 'family'];
          const inMore = !primaryIds.includes(ui.activeTab);
          const mn = document.getElementById('mobile-nav');
          if (mn) {
            const btns = primaryIds.map((id) => {
              const item = NAV_ITEMS.find((n) => n.id === id);
              const active = ui.activeTab === id ? 'active' : '';
              return `
                <button type="button" class="mobile-nav-btn ${active}" data-nav="${item.id}">
                  ${item.icon}
                  <span>${item.short}</span>
                </button>
              `;
            });
            const hasMoreGold = !state.taxes.overdue && (Economy.getClaimableAchCount() > 0 || Boolean(state.education.active) || state.buffs.length > 0);
            btns.push(`
              <button type="button" class="mobile-nav-btn ${inMore ? 'active' : ''}" data-action="open-sheet">
                ${ICONS.more}
                <span>Ещё</span>
                ${state.taxes.overdue ? '<span class="dot"></span>' : (hasMoreGold ? '<span class="dot gold"></span>' : '')}
              </button>
            `);
            mn.innerHTML = btns.join('');
          }

          const sg = document.getElementById('mobile-sheet-grid');
          if (sg) {
            sg.innerHTML = NAV_ITEMS.map((item) => {
              const active = ui.activeTab === item.id ? 'active' : '';
              return `
                <button type="button" class="sheet-item ${active}" data-nav="${item.id}">
                  ${item.icon}
                  <span>${item.label}</span>
                  ${getBadge(item.id)}
                </button>
              `;
            }).join('');
          }
        },

        updateTopControls() {
          const paused = state.market.paused && !window.AurumCloud?.snapshot?.().user;
          const topBtn = document.getElementById('top-pause-btn');
          if (topBtn) {
            topBtn.className = `icon-btn ${paused ? 'paused' : 'live'}`;
            topBtn.innerHTML = `${paused ? ICONS.play : ICONS.pause}<span>${paused ? 'Пауза' : 'Рынок'}</span>`;
          }
          const mobBtn = document.getElementById('mob-pause-btn');
          if (mobBtn) {
            mobBtn.className = `icon-btn ${paused ? 'paused' : 'live'}`;
            mobBtn.innerHTML = paused ? ICONS.play : ICONS.pause;
            mobBtn.title = paused ? 'Возобновить рынок' : 'Поставить рынок на паузу';
          }
          const spd = String(state.prefs.speed);
          const s1 = document.getElementById('top-speed-select');
          const s2 = document.getElementById('mob-speed-select');
          if (s1 && s1.value !== spd) s1.value = spd;
          if (s2 && s2.value !== spd) s2.value = spd;

          const dailyReady = Economy.getDailyStatus().ready;
          const sbDaily = document.getElementById('sb-daily-badge');
          const mobDaily = document.getElementById('mob-daily-btn');
          if (sbDaily) sbDaily.style.display = dailyReady ? '' : 'none';
          if (mobDaily) mobDaily.classList.toggle('has-dot', dailyReady);

          const achCount = Economy.getClaimableAchCount();
          const sbAch = document.getElementById('sb-ach-badge');
          const mobAch = document.getElementById('mob-ach-btn');
          if (sbAch) {
            sbAch.style.display = achCount > 0 ? '' : 'none';
            sbAch.textContent = String(achCount);
          }
          if (mobAch) mobAch.classList.toggle('has-dot', achCount > 0);
          const mobSheetAch = document.getElementById('mob-sheet-ach');
          if (mobSheetAch) mobSheetAch.textContent = achCount > 0 ? `Достижения (${achCount})` : 'Достижения';

          const nm = state.player.name;
          const initial = nm.charAt(0).toUpperCase() || 'T';
          const color = state.account?.avatarColor || 'gold';
          const av = document.getElementById('sb-avatar');
          const mobAv = document.getElementById('mob-avatar-btn');
          const sn = document.getElementById('sb-player-name');
          const sr = document.getElementById('sb-player-rank');
          if (av) {
            av.textContent = initial;
            av.setAttribute('data-color', color);
          }
          if (mobAv) {
            mobAv.textContent = initial;
            mobAv.setAttribute('data-color', color);
          }
          if (sn) sn.textContent = nm;
          if (sr) sr.textContent = `${state.account?.handle || '@trader'} · Ур. ${state.player.level}`;
          Render.buffBar();
        },

        buffBar() {
          const bar = document.getElementById('buff-bar');
          if (!bar) return;
          const chips = [];
          const act = state.education.active;
          if (act) {
            const c = Education.getCourse(act.id);
            if (c) {
              const pct = Utils.clamp(Math.round((1 - act.remainingSec / Math.max(1, act.totalSec)) * 100), 0, 100);
              const eta = act.remainingSec / Math.max(0.1, Economy.getStudySpeedMultiplier());
              chips.push(`<button type="button" class="buff-chip study" data-nav="education" title="Перейти в раздел «Обучение»"><span>Учёба: ${Utils.escapeHtml(c.name)}</span><span class="mono">${pct}% · ${Utils.fmtDuration(eta)}</span></button>`);
            }
          }
          for (const b of state.buffs) {
            chips.push(`<button type="button" class="buff-chip" data-nav="events" title="${Utils.escapeHtml(b.source)}"><span>${Utils.escapeHtml(b.label)}</span><span class="mono">${Utils.fmtDuration(b.remainingSec)}</span></button>`);
          }
          if (chips.length) {
            bar.classList.add('has-items');
            bar.innerHTML = `<span class="text-muted" style="font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;flex-shrink:0;">Активно:</span>${chips.join('')}`;
          } else {
            bar.classList.remove('has-items');
            bar.innerHTML = '';
          }
        },

        topbar() {
          const sum = Portfolio.getSummary();
          const passive = Economy.getPassiveBreakdown();
          const taxRate = Economy.getTaxRate();
          const rankInfo = Economy.getRank();
          const needXp = Economy.xpForLevel(state.player.level);
          const xpPct = Utils.clamp((state.player.xp / needXp) * 100, 0, 100);

          const balEl = document.getElementById('kpi-balance');
          const balCell = document.getElementById('kpi-balance-cell');
          if (balEl) balEl.textContent = sum.balance >= 1e8 ? Utils.fmtCompact(sum.balance) : Utils.fmtMoney(sum.balance);
          if (balCell) balCell.title = `Баланс: ${Utils.fmtMoney(sum.balance)} · Нажмите для структуры капитала и P&L`;
          if (balCell && Math.abs(sum.balance - ui.lastBalance) >= 0.01) {
            const cls = sum.balance > ui.lastBalance ? 'flash-up' : 'flash-down';
            balCell.classList.remove('flash-up', 'flash-down');
            void balCell.offsetWidth;
            balCell.classList.add(cls);
            ui.lastBalance = sum.balance;
          }

          const nwEl = document.getElementById('kpi-networth');
          if (nwEl) nwEl.textContent = `Капитал: ${Utils.fmtCompact(sum.netWorth)}`;

          const asEl = document.getElementById('kpi-assets');
          if (asEl) asEl.textContent = sum.totalAssets >= 1e7 ? Utils.fmtCompact(sum.totalAssets) : Utils.fmtMoney(sum.totalAssets);
          const upnlEl = document.getElementById('kpi-upnl');
          if (upnlEl) {
            const hasReal = sum.realEstateValue + sum.propertyValue > 0;
            upnlEl.textContent = hasReal
              ? `Крипто ${Utils.fmtCompact(sum.assetsValue)} · PnL ${Utils.fmtPct(sum.unrealizedPct)}`
              : `PnL: ${Utils.fmtMoney(sum.unrealizedPnl, true)} (${Utils.fmtPct(sum.unrealizedPct)})`;
            upnlEl.className = `kpi-sub ${sum.unrealizedPnl >= 0 ? 'text-pos' : 'text-neg'}`;
          }

          const pasEl = document.getElementById('kpi-passive');
          const pasMinEl = document.getElementById('kpi-passive-min');
          const pasCell = document.getElementById('kpi-passive-cell');
          if (pasEl) {
            const net = passive.netBeforeTax;
            const formatted = Math.abs(net) >= 1e6 ? Utils.fmtCompact(Math.abs(net)) : `$${Utils.fmtGrouped(Math.abs(net), 2)}`;
            pasEl.textContent = `${net >= 0 ? '+' : '−'}${formatted}/с`;
            pasEl.className = `kpi-value ${net > 0 ? 'text-pos' : (net < 0 ? 'text-neg' : '')}`;
          }
          if (pasMinEl) {
            const perMin = passive.netBeforeTax * 60;
            pasMinEl.textContent = `${perMin >= 0 ? '+' : '−'}${Utils.fmtCompact(Math.abs(perMin))}/мин`;
          }
          if (pasCell) {
            pasCell.title = `Доходы: ${Utils.fmtMoney(passive.gross)}/с (вкл. аренду ${Utils.fmtMoney(passive.rentIncome)}/с) · Расходы: −${Utils.fmtMoney(passive.totalExpenses)}/с · Инвесторы: −${Utils.fmtMoney(passive.investorCut)}/с`;
          }

          const trEl = document.getElementById('kpi-tax-rate');
          const tdEl = document.getElementById('kpi-tax-due');
          if (trEl) trEl.textContent = `${(taxRate * 100).toFixed(1)}%`;
          if (tdEl) {
            const dueTxt = state.taxes.accrued >= 1e6 ? Utils.fmtCompact(state.taxes.accrued) : Utils.fmtMoney(state.taxes.accrued);
            tdEl.textContent = state.taxes.overdue ? `Просрочка: ${dueTxt}` : `К оплате: ${dueTxt}`;
            tdEl.className = `kpi-sub ${state.taxes.overdue ? 'text-neg' : (state.taxes.accrued > 0 ? 'text-warn' : '')}`;
          }

          const lvlEl = document.getElementById('kpi-level');
          const xpTextEl = document.getElementById('kpi-xp-text');
          const xpFillEl = document.getElementById('kpi-xp-fill');
          if (lvlEl) lvlEl.textContent = `Ур. ${state.player.level}`;
          if (xpTextEl) xpTextEl.textContent = `${state.player.xp}/${needXp}`;
          if (xpFillEl) xpFillEl.style.width = `${xpPct}%`;

          const rankEl = document.getElementById('kpi-rank');
          const rankNextEl = document.getElementById('kpi-rank-next');
          const rankCell = document.getElementById('kpi-rank-cell');
          if (rankEl) rankEl.textContent = rankInfo.current.name;
          if (rankNextEl) {
            const pr = Economy.getPrestige();
            rankNextEl.textContent = rankInfo.next
              ? `★ ${Utils.fmtGrouped(pr, 0)} · След.: ${Utils.fmtCompact(rankInfo.next.netWorth)}`
              : `★ ${Utils.fmtGrouped(pr, 0)} · Макс. ранг`;
          }
          if (rankCell && rankInfo.next) {
            rankCell.title = `Следующий ранг «${rankInfo.next.name}»: уровень ${rankInfo.next.level} и капитал ${Utils.fmtMoney(rankInfo.next.netWorth)}`;
          }
        },

        // Unified Coin Card Component (used across Exchange & Coins)
        coinCard(coin, { showDelete = false, modalTrade = false, preview = false } = {}) {
          const isSelected = !preview && state.prefs.selectedCoin === coin.ticker;
          const cloudMarketActive = !preview && Boolean(window.AurumCloud?.snapshot?.().user);
          const pos = !cloudMarketActive && coin.change24h >= 0;
          const holding = !preview ? state.portfolio[coin.ticker] : null;
          const tradeAction = modalTrade ? 'quick-trade' : 'select-trade';
          const canSell = preview ? true : Boolean(holding && holding.qty > 1e-9);
          return `
            <article class="coin-card ${isSelected ? 'selected' : ''}" ${preview ? '' : `data-action="select-coin" data-ticker="${Utils.escapeHtml(coin.ticker)}"`}>
              <div class="coin-card-top">
                <div class="coin-id">
                  <div class="coin-icon">${Utils.escapeHtml(coin.symbol)}</div>
                  <div class="coin-titles">
                    <div class="coin-name" title="${Utils.escapeHtml(coin.name)}">${Utils.escapeHtml(coin.name)}</div>
                    <div class="coin-ticker-row">
                      <span class="coin-ticker">${Utils.escapeHtml(coin.ticker)}</span>
                      ${coin.isCustom ? '<span class="coin-custom-tag">Моя</span>' : ''}
                    </div>
                  </div>
                </div>
                <span class="coin-change ${cloudMarketActive ? 'neu' : (pos ? 'pos' : 'neg')}" ${preview ? '' : `data-coin-chg="${Utils.escapeHtml(coin.ticker)}"`}>${cloudMarketActive ? '—' : Utils.fmtPct(coin.change24h)}</span>
              </div>

              <div class="coin-price-row">
                <div class="coin-price" ${preview ? '' : `data-coin-price="${Utils.escapeHtml(coin.ticker)}"`}>${Utils.fmtPrice(coin.price)}</div>
                <div class="coin-spark-wrap">
                  ${preview
                    ? '<svg width="78" height="28" viewBox="0 0 78 28"><path d="M2 18 L18 16 L32 19 L48 12 L62 14 L76 8" fill="none" stroke="#C6AB62" stroke-width="1.5"/></svg>'
                    : `<canvas data-spark="${Utils.escapeHtml(coin.ticker)}" aria-label="Мини-график ${Utils.escapeHtml(coin.ticker)}"></canvas>`}
                </div>
              </div>

              <div class="coin-meta-row">
                <span>Объём 24ч</span>
                <span ${preview ? '' : `data-coin-vol="${Utils.escapeHtml(coin.ticker)}"`}>${Utils.fmtCompact(coin.vol24h)}</span>
              </div>

              ${(holding && holding.qty > 1e-9) || (showDelete && coin.isCustom) ? `
                <div class="coin-card-extra">
                  <span ${preview ? '' : `data-coin-own="${Utils.escapeHtml(coin.ticker)}"`}>
                    ${holding && holding.qty > 1e-9 ? `В портфеле: <strong class="mono text-gold">${Utils.fmtQty(holding.qty)}</strong>` : 'Нет в портфеле'}
                  </span>
                  ${showDelete && coin.isCustom ? `<button type="button" class="link-danger" data-action="delete-coin" data-ticker="${Utils.escapeHtml(coin.ticker)}">Удалить</button>` : ''}
                </div>
              ` : ''}

              <div class="coin-card-actions">
                <button type="button" class="btn btn-buy" ${preview ? 'disabled' : `data-action="${tradeAction}" data-side="buy" data-ticker="${Utils.escapeHtml(coin.ticker)}"`}>Купить</button>
                <button type="button" class="btn btn-sell" ${preview ? 'disabled' : `data-action="${tradeAction}" data-side="sell" data-ticker="${Utils.escapeHtml(coin.ticker)}"`} ${!canSell && !preview ? 'title="Нет монет в портфеле"' : ''}>Продать</button>
              </div>
            </article>
          `;
        },

        getFilteredCoins() {
          const q = ui.coinSearch.trim().toLowerCase();
          let list = state.coins.filter((c) => {
            if (ui.coinFilter === 'owned' && !(state.portfolio[c.ticker] && state.portfolio[c.ticker].qty > 1e-9)) return false;
            if (ui.coinFilter === 'custom' && !c.isCustom) return false;
            if (ui.coinFilter === 'system' && c.isCustom) return false;
            if (q && !c.name.toLowerCase().includes(q) && !c.ticker.toLowerCase().includes(q)) return false;
            return true;
          });
          const cloudMarketActive = Boolean(window.AurumCloud?.snapshot?.().user);
          if (ui.coinSort === 'price_desc') list.sort((a, b) => b.price - a.price);
          else if (ui.coinSort === 'price_asc') list.sort((a, b) => a.price - b.price);
          else if (!cloudMarketActive && ui.coinSort === 'change_desc') list.sort((a, b) => b.change24h - a.change24h);
          else if (!cloudMarketActive && ui.coinSort === 'change_asc') list.sort((a, b) => a.change24h - b.change24h);
          else if (ui.coinSort === 'vol_desc') list.sort((a, b) => b.vol24h - a.vol24h);
          return list;
        },

        renderStatusStripHtml() {
          const ev = state.market.event;
          const cloudMarketActive = Boolean(window.AurumCloud?.snapshot?.().user);
          const paused = state.market.paused && !cloudMarketActive;
          if (paused) {
            return {
              cls: 'status-strip',
              html: `
                <div class="status-left">
                  <span class="status-dot paused"></span>
                  <span><strong>Симуляция на паузе</strong> — рыночные котировки и начисление пассивного дохода приостановлены.</span>
                </div>
                <span class="status-disclaimer">Игровые котировки · не реальная биржа</span>
              `
            };
          }
          if (ev) {
            const targetStr = ev.targets === 'ALL' ? 'Весь рынок' : ev.targets.join(', ');
            return {
              cls: `status-strip event-${ev.tone}`,
              html: `
                <div class="status-left">
                  <span class="status-dot ${ev.tone === 'neg' ? 'neg' : (ev.tone === 'neu' ? 'gold' : '')}"></span>
                  <span><strong>${Utils.escapeHtml(ev.title)}</strong> (${Utils.escapeHtml(targetStr)}) — ${Utils.escapeHtml(ev.desc)}</span>
                  <span class="pill ${ev.tone === 'pos' ? 'pill-pos' : (ev.tone === 'neg' ? 'pill-neg' : 'pill-gold')} mono">${Utils.fmtDuration(ev.remainingSec)}</span>
                </div>
                <span class="status-disclaimer">Игровые котировки · не реальная биржа</span>
              `
            };
          }
          const sent = Market.getSentiment();
          return {
            cls: 'status-strip',
            html: `
              <div class="status-left" style="flex-wrap:wrap;">
                <span class="status-dot"></span>
                <span class="text-sec">Рынок активен · скорость <strong class="mono text-gold">${state.prefs.speed}×</strong> · комиссия <strong class="mono">${(Economy.getFeeRate() * 100).toFixed(2)}%</strong></span>
                <span class="sentiment-badge" title="Рассчитан по среднему 24ч изменению игровых монет">Настроение: <strong class="mono ${sent.cls}">${sent.score} · ${sent.label}</strong></span>
              </div>
              <span class="status-disclaimer">Игровые котировки · не реальная биржа</span>
            `
          };
        },

        renderChartMetaHtml() {
          const mode = state.prefs.chartMode;
          const range = state.prefs.chartRange;
          const sum = Portfolio.getSummary();
          if (mode === 'price') {
            const coin = Market.getCoin(state.prefs.selectedCoin);
            if (!coin) return '';
            const st = Market.stats24(coin);
            const rsi = TA.rsi(Market.getCloses(coin, ui.tf), 14);
            const sigPct = Math.sqrt(coin.sigma2 > 0 ? coin.sigma2 : coin.vol * coin.vol) * 100;
            const chg = st.change;
            const up = coin.price >= coin.prevPrice;
            return `
              <div class="chart-meta-left">
                <div class="coin-icon sm">${Utils.escapeHtml(coin.symbol)}</div>
                <strong style="font-size:15px;letter-spacing:0.01em;">${Utils.escapeHtml(coin.ticker)}/USD</strong>
                <span class="text-muted" style="font-size:12px;">${Utils.escapeHtml(coin.name)}</span>
                <span class="chart-price ${up ? 'text-pos' : 'text-neg'}">${Utils.fmtPrice(coin.price)}</span>
                <span class="pill ${chg >= 0 ? 'pill-pos' : 'pill-neg'} mono">${Utils.fmtPct(chg)}</span>
              </div>
              <div class="chart-submetrics">
                <span>24ч макс.<strong>${Utils.fmtPrice(st.high)}</strong></span>
                <span>24ч мин.<strong>${Utils.fmtPrice(st.low)}</strong></span>
                <span>Объём 24ч (${Utils.escapeHtml(coin.ticker)})<strong>${Utils.fmtQty(st.vol)}</strong></span>
                <span>Объём 24ч (USD)<strong>${Utils.fmtCompact(st.volUsd)}</strong></span>
                <span>RSI 14<strong class="${rsi >= 70 ? 'text-neg' : (rsi <= 30 ? 'text-pos' : '')}">${rsi.toFixed(1)}</strong></span>
                <span>σ тика<strong>${sigPct.toFixed(3)}%</strong></span>
              </div>
            `;
          }
          if (mode === 'portfolio') {
            return `
              <div class="chart-meta-left">
                <strong style="font-size:15px;">Общий капитал</strong>
                <span class="chart-price">${Utils.fmtMoney(sum.netWorth)}</span>
                <span class="pill ${sum.unrealizedPnl >= 0 ? 'pill-pos' : 'pill-neg'} mono">Нереализ.: ${Utils.fmtMoney(sum.unrealizedPnl, true)}</span>
              </div>
              <div class="chart-submetrics">
                <span>Крипто<strong>${Utils.fmtCompact(sum.assetsValue)}</strong></span>
                <span>Недвиж.<strong>${Utils.fmtCompact(sum.realEstateValue)}</strong></span>
                <span>Имущество<strong>${Utils.fmtCompact(sum.propertyValue)}</strong></span>
                <span>Баланс<strong>${Utils.fmtCompact(sum.balance)}</strong></span>
              </div>
            `;
          }
          return `
            <div class="chart-meta-left">
              <strong style="font-size:15px;">Свободный баланс</strong>
              <span class="chart-price">${Utils.fmtMoney(sum.balance)}</span>
            </div>
            <div class="chart-submetrics">
              <span>Реализ. PnL<strong class="${sum.realizedPnl >= 0 ? 'text-pos' : 'text-neg'}">${Utils.fmtMoney(sum.realizedPnl, true)}</strong></span>
              <span>Комиссий уплачено<strong>${Utils.fmtMoney(state.stats.totalFeesPaid)}</strong></span>
            </div>
          `;
        },

        terminalHintHtml() {
          return '<div class="terminal-hint"><strong>Продажа:</strong> выберите монету, переключитесь на «Продать», укажите количество и проверьте итог.</div>';
        },

        renderTerminalFormHtml(prefix, ticker, side, qtyVal, usdVal, errText) {
          const coin = Market.getCoin(ticker) || state.coins[0];
          const holding = state.portfolio[coin.ticker];
          const availCoin = holding ? holding.qty : 0;
          const isBuy = side === 'buy';
          const isLimit = prefix === 'term' && ui.orderType === 'limit';
          const q = Trading.quote(coin.ticker, side, qtyVal);
          const feePct = (q.feeRate * 100).toFixed(2);
          const opts = state.coins.map((c) => {
            const owned = state.portfolio[c.ticker];
            const amount = owned && owned.qty > 0 ? ` (в портфеле ${Utils.fmtQty(owned.qty)})` : '';
            return `<option value="${Utils.escapeHtml(c.ticker)}" ${c.ticker === coin.ticker ? 'selected' : ''}>${Utils.escapeHtml(c.ticker)} - ${Utils.escapeHtml(c.name)}${amount}</option>`;
          }).join('');
          return `
            <div class="side-tabs">
              <button type="button" class="side-tab ${isBuy ? 'active-buy' : ''}" data-action="${prefix}-side" data-side="buy">Купить</button>
              <button type="button" class="side-tab ${!isBuy ? 'active-sell' : ''}" data-action="${prefix}-side" data-side="sell">Продать</button>
            </div>

            <div class="field">
              <label class="field-label" for="${prefix}-coin">
                <span>Актив</span>
                <span class="mono text-gold" id="${prefix}-price">${Utils.fmtPrice(coin.price)}</span>
              </label>
              <select class="select" id="${prefix}-coin">${opts}</select>
            </div>

            ${isLimit ? `
              <div class="field">
                <label class="field-label" for="term-limit-price">
                  <span>Целевая цена (${isBuy ? 'ниже рынка' : 'выше рынка'})</span>
                  <button type="button" class="text-gold mono" style="font-size:10.5px;" data-action="fill-limit-hint">${isBuy ? '−3%' : '+3%'}</button>
                </label>
                <div class="input-wrap">
                  <span class="input-prefix">$</span>
                  <input type="text" inputmode="decimal" autocomplete="off" class="input mono with-prefix" id="term-limit-price" placeholder="${Utils.roundPrice(coin.price * (isBuy ? 0.97 : 1.03))}" value="${Utils.escapeHtml(ui.tradeLimitPrice)}">
                </div>
              </div>
            ` : ''}

            <div class="field">
              <label class="field-label" for="${prefix}-qty">
                <span>Количество</span>
                <span class="mono text-muted" id="${prefix}-avail">
                  ${isBuy ? `Доступно: ${Utils.fmtMoney(state.player.balance)}` : `В наличии: ${Utils.fmtQty(availCoin)} ${Utils.escapeHtml(coin.ticker)}`}
                </span>
              </label>
              <div class="input-wrap">
                <input type="text" inputmode="decimal" autocomplete="off" class="input mono with-suffix" id="${prefix}-qty" placeholder="0.00" value="${Utils.escapeHtml(qtyVal)}">
                <span class="input-suffix" id="${prefix}-ticker-sfx">${Utils.escapeHtml(coin.ticker)}</span>
              </div>
            </div>

            <div class="pct-row">
              <button type="button" class="pct-btn" data-action="${prefix}-pct" data-pct="0.25">25%</button>
              <button type="button" class="pct-btn" data-action="${prefix}-pct" data-pct="0.50">50%</button>
              <button type="button" class="pct-btn" data-action="${prefix}-pct" data-pct="0.75">75%</button>
              <button type="button" class="pct-btn" data-action="${prefix}-pct" data-pct="1">100%</button>
            </div>

            <div class="field">
              <label class="field-label" for="${prefix}-usd"><span>Сумма (USD, до комиссии)</span></label>
              <div class="input-wrap">
                <span class="input-prefix">$</span>
                <input type="text" inputmode="decimal" autocomplete="off" class="input mono with-prefix" id="${prefix}-usd" placeholder="0.00" value="${Utils.escapeHtml(usdVal)}">
              </div>
            </div>

            <div class="order-summary" id="${prefix}-summary">
              <div class="summary-row"><span>Сумма ордера</span><span class="mono">${Utils.fmtMoney(q.gross)}</span></div>
              <div class="summary-row"><span>Комиссия (${feePct}%)</span><span class="mono">${Utils.fmtMoney(q.fee)}</span></div>
              ${!isBuy && q.estPnl !== null ? `<div class="summary-row"><span>Ожидаемый PnL</span><span class="mono ${q.estPnl >= 0 ? 'text-pos' : 'text-neg'}">${Utils.fmtMoney(q.estPnl, true)}</span></div>` : ''}
              <div class="summary-row total"><span>${isBuy ? 'К списанию' : 'К получению'}</span><span class="mono">${Utils.fmtMoney(q.total)}</span></div>
            </div>

            <div class="field-error" id="${prefix}-error">${Utils.escapeHtml(errText || '')}</div>

            <button type="button" class="btn btn-lg btn-block ${isBuy ? 'btn-buy' : 'btn-sell'}" id="${prefix}-submit" data-action="${prefix}-submit">
              ${isLimit ? `Лимит: ${isBuy ? 'купить' : 'продать'}` : (isBuy ? 'Купить' : 'Продать')} ${Utils.escapeHtml(coin.ticker)}
            </button>
          `;
        },

        updateTerminalQuote(prefix) {
          const isQuick = prefix === 'quick';
          const ticker = isQuick ? ui.quickModalCoin : state.prefs.selectedCoin;
          const side = isQuick ? ui.quickSide : ui.tradeSide;
          const qtyVal = isQuick ? ui.quickQty : ui.tradeQty;
          const coin = Market.getCoin(ticker);
          if (!coin) return;
          const isBuy = side === 'buy';
          const holding = state.portfolio[coin.ticker];
          const availCoin = holding ? holding.qty : 0;

          const priceEl = document.getElementById(`${prefix}-price`);
          if (priceEl) priceEl.textContent = Utils.fmtPrice(coin.price);
          const availEl = document.getElementById(`${prefix}-avail`);
          if (availEl) {
            availEl.textContent = isBuy
              ? `Доступно: ${Utils.fmtMoney(state.player.balance)}`
              : `В наличии: ${Utils.fmtQty(availCoin)} ${coin.ticker}`;
          }
          let q = Trading.quote(coin.ticker, side, qtyVal);
          const limP = (!isQuick && ui.orderType === 'limit') ? Utils.parsePositive(ui.tradeLimitPrice) : NaN;
          if (Number.isFinite(limP) && q.valid) {
            const gross = q.qty * limP;
            const fee = Utils.roundMoney(gross * q.feeRate * Trading.MAKER_K);
            const total = isBuy ? Utils.roundMoney(gross + fee) : Math.max(0, Utils.roundMoney(gross - fee));
            const estPnl = (!isBuy && holding && holding.qty > 0) ? Utils.roundMoney(total - holding.avgPrice * q.qty) : null;
            q = { ...q, gross: Utils.roundMoney(gross), fee, total, estPnl };
          }
          const feePct = (q.feeRate * 100).toFixed(2);
          const sumEl = document.getElementById(`${prefix}-summary`);
          if (sumEl) {
            sumEl.innerHTML = `
              ${q.valid && !Number.isFinite(limP) ? `<div class="summary-row"><span>Ср. цена исполнения</span><span class="mono">${Utils.fmtPrice(q.px)}</span></div><div class="summary-row"><span>Проскальзывание</span><span class="mono ${q.slip > 0.5 ? 'text-warn' : ''}">${q.slip.toFixed(3)}%</span></div>` : ''}
              <div class="summary-row"><span>${Number.isFinite(limP) ? 'Сумма по лимиту' : 'Сумма ордера'}</span><span class="mono">${Utils.fmtMoney(q.gross)}</span></div>
              <div class="summary-row"><span>Комиссия ${Number.isFinite(limP) ? 'maker' : 'taker'} (${(q.feeRate * (Number.isFinite(limP) ? Trading.MAKER_K : 1) * 100).toFixed(3)}%)</span><span class="mono">${Utils.fmtMoney(q.fee)}</span></div>
              ${!isBuy && q.estPnl !== null ? `<div class="summary-row"><span>Ожидаемый PnL</span><span class="mono ${q.estPnl >= 0 ? 'text-pos' : 'text-neg'}">${Utils.fmtMoney(q.estPnl, true)}</span></div>` : ''}
              <div class="summary-row total"><span>${isBuy ? 'К списанию' : 'К получению'}</span><span class="mono">${Utils.fmtMoney(q.total)}</span></div>
            `;
          }
          const errEl = document.getElementById(`${prefix}-error`);
          if (errEl) errEl.textContent = isQuick ? ui.quickError : ui.tradeError;
          const isLimit = !isQuick && ui.orderType === 'limit';
          const subBtn = document.getElementById(`${prefix}-submit`);
          if (subBtn) {
            subBtn.className = `btn btn-lg btn-block ${isBuy ? 'btn-buy' : 'btn-sell'}`;
            subBtn.textContent = `${isLimit ? `Лимит: ${isBuy ? 'купить' : 'продать'}` : (isBuy ? 'Купить' : 'Продать')} ${coin.ticker}`;
          }
        },

        renderExchange() {
          const strip = Render.renderStatusStripHtml();
          const coin = Market.getCoin(state.prefs.selectedCoin);
          const filtered = Render.getFilteredCoins();
          const holdings = Portfolio.getList();
          const sum = Portfolio.getSummary();
          const trades = state.trades.filter((t) => ui.tradeFilter === 'all' || t.side === ui.tradeFilter).slice(0, 40);
          const ranges = [
            { id: '1h', label: '1Ч' },
            { id: '24h', label: '24Ч' },
            { id: '7d', label: '7Д' },
            { id: '30d', label: '30Д' },
            { id: 'all', label: 'Всё' }
          ];

          const cloudMarketActive = Boolean(window.AurumCloud?.snapshot?.().user);
          const cloudMarketBanner = cloudMarketActive
            ? `<div class="status-strip event-neu" id="cloud-market-banner" role="status"><div class="status-left"><span class="status-dot gold"></span><span><strong>Серверный рынок и портфель активны</strong> — котировки обновляются каждые 5 секунд. Графики и 24ч изменение пока без серверной истории; журнал показывает последние 100 записей, агрегаты PnL, оборота и комиссий рассчитаны сервером за всю историю.</span></div><span class="status-disclaimer" id="cloud-market-tick">Тик ${Utils.fmtCompact(cloudMarketStatus.tickCount)} · позиций ${cloudCryptoStateStatus.positions} · сделок ${cloudCryptoStateStatus.trades}/${Utils.fmtCompact(cloudCryptoStateStatus.lifetimeTrades)}</span></div>`
            : '';
          return `
            ${cloudMarketBanner}
            <div class="ticker-bar" id="ticker-bar" aria-label="Котировки рынка">${Render.tickerBarHtml()}</div>
            <div class="${strip.cls}" id="market-status-strip">${strip.html}</div>
            <div id="ex-bots-slot">${Render.exchangeBotsBarHtml()}</div>

            <section class="exchange-top">
              <div class="panel chart-panel">
                <div class="panel-head">
                  <div class="seg-group" role="tablist" aria-label="Режим графика">
                    <button type="button" class="seg-btn ${state.prefs.chartMode === 'price' ? 'active-gold' : ''}" data-action="chart-mode" data-mode="price">Цена (${Utils.escapeHtml(coin ? coin.ticker : 'BTC')})</button>
                    <button type="button" class="seg-btn ${state.prefs.chartMode === 'portfolio' ? 'active-gold' : ''}" data-action="chart-mode" data-mode="portfolio">Портфель</button>
                    <button type="button" class="seg-btn ${state.prefs.chartMode === 'balance' ? 'active-gold' : ''}" data-action="chart-mode" data-mode="balance">Баланс</button>
                  </div>
                  <div class="chart-tools" id="chart-tools" data-sig="${Render.chartToolsSig()}">${Render.chartToolsHtml()}</div>
                </div>
                <div class="chart-meta" id="chart-meta">${Render.renderChartMetaHtml()}</div>
                <div class="chart-canvas-wrap">
                  <canvas id="main-chart-canvas" aria-label="Основной финансовый график"></canvas>
                </div>
              </div>

              <div class="panel ob-panel" id="ob-panel">
                <div class="panel-head">
                  <span class="panel-title">Стакан <span class="pill pill-neu mono" id="ob-pair">${Utils.escapeHtml(coin ? coin.ticker : 'BTC')}/USD</span></span>
                  <span class="text-muted" style="font-size:10.5px;">Игровая ликвидность</span>
                </div>
                <div class="ob-wrap">
                  <div class="ob-col">
                    <div class="ob-head"><span>Цена (USD)</span><span>Кол-во</span><span>Сумма</span></div>
                    <div class="ob-body" id="ob-body">${Render.orderBookHtml()}</div>
                  </div>
                  <div class="ob-col tape-col">
                    <div class="ob-head"><span>Лента сделок</span><span>Кол-во</span><span>Время</span></div>
                    <div class="tape-body" id="tape-body">${Render.tapeHtml()}</div>
                  </div>
                </div>
              </div>

              <div class="panel" id="terminal-panel">
                <div class="panel-head">
                  <span class="panel-title">Терминал</span>
                  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                    <button type="button" class="btn btn-info btn-sm" data-action="open-onboarding">Как продать</button>
                    <div class="seg-group">
                      <button type="button" class="seg-btn ${ui.orderType === 'market' ? 'active-gold' : ''}" data-action="order-type" data-type="market">Рыночный</button>
                      <button type="button" class="seg-btn ${ui.orderType === 'limit' ? 'active-gold' : ''}" data-action="order-type" data-type="limit">Лимит${state.limitOrders.length ? ` (${state.limitOrders.length})` : ''}</button>
                    </div>
                  </div>
                </div>
                <div class="terminal-body" id="terminal-body">
                  ${Render.renderTerminalFormHtml('term', state.prefs.selectedCoin, ui.tradeSide, ui.tradeQty, ui.tradeUsd, ui.tradeError)}
                  ${Render.terminalHintHtml()}
                </div>
                ${state.limitOrders.length ? `
                  <div class="limit-list" aria-label="Активные лимитные ордера">
                    ${state.limitOrders.map((o) => `
                      <div class="limit-row">
                        <div style="min-width:0;">
                          <span class="${o.side === 'buy' ? 'text-pos' : 'text-neg'}" style="font-weight:700;">${o.side === 'buy' ? 'BUY' : 'SELL'}</span>
                          <span class="mono"> ${Utils.fmtQty(o.qty)} ${Utils.escapeHtml(o.ticker)}</span>
                          <span class="text-muted mono"> ${o.side === 'buy' ? '≤' : '≥'} ${Utils.fmtPrice(o.targetPrice)}</span>
                        </div>
                        <button type="button" class="link-danger" data-action="cancel-limit" data-id="${Utils.escapeHtml(o.id)}">Снять</button>
                      </div>
                    `).join('')}
                  </div>
                ` : ''}
              </div>
            </section>

            <section style="display:flex;flex-direction:column;gap:10px;">
              <div class="coins-toolbar">
                <div class="coins-toolbar-left">
                  <h2 style="font-size:15.5px;font-weight:700;">Рынок криптовалют</h2>
                  <span class="pill pill-neu mono" id="coins-count-pill">${filtered.length} из ${state.coins.length}</span>
                  <div class="seg-group">
                    <button type="button" class="seg-btn ${ui.coinFilter === 'all' ? 'active' : ''}" data-action="coin-filter" data-filter="all">Все</button>
                    <button type="button" class="seg-btn ${ui.coinFilter === 'owned' ? 'active' : ''}" data-action="coin-filter" data-filter="owned">В портфеле</button>
                    <button type="button" class="seg-btn ${ui.coinFilter === 'custom' ? 'active' : ''}" data-action="coin-filter" data-filter="custom">Мои</button>
                  </div>
                </div>
                <div class="coins-toolbar-right">
                  <input type="search" class="input search-input" id="coin-search-input" placeholder="Поиск по названию или тикеру..." value="${Utils.escapeHtml(ui.coinSearch)}">
                  <select class="select" id="coin-sort-select" style="width:auto;height:34px;font-size:12px;">
                    <option value="default" ${ui.coinSort === 'default' ? 'selected' : ''}>По порядку</option>
                    <option value="change_desc" ${ui.coinSort === 'change_desc' ? 'selected' : ''}>Лидеры роста</option>
                    <option value="change_asc" ${ui.coinSort === 'change_asc' ? 'selected' : ''}>Лидеры падения</option>
                    <option value="price_desc" ${ui.coinSort === 'price_desc' ? 'selected' : ''}>Цена: убывание</option>
                    <option value="price_asc" ${ui.coinSort === 'price_asc' ? 'selected' : ''}>Цена: возрастание</option>
                    <option value="vol_desc" ${ui.coinSort === 'vol_desc' ? 'selected' : ''}>Объём 24ч</option>
                  </select>
                  <button type="button" class="btn btn-gold-outline btn-sm" data-nav="coins">+ Создать монету</button>
                </div>
              </div>
              <div id="coins-grid-container">
                ${filtered.length
                  ? `<div class="coins-grid">${filtered.map((c) => Render.coinCard(c)).join('')}</div>`
                  : `<div class="panel"><div class="empty-state"><div class="empty-title">Монеты не найдены</div><div class="empty-desc">Измените параметры фильтрации или создайте собственную криптовалюту.</div><button type="button" class="btn btn-ghost btn-sm" data-action="reset-coin-filter">Сбросить фильтр</button></div></div>`}
              </div>
            </section>

            <section class="exchange-bottom">
              <div class="panel" id="portfolio-panel">
                <div class="panel-head">
                  <span class="panel-title">Портфель пользователя <span class="pill pill-neu mono">${holdings.length}</span></span>
                  <button type="button" class="btn btn-ghost btn-sm" data-action="chart-mode" data-mode="portfolio" data-scroll="chart">Развернуть график</button>
                </div>
                <div class="portfolio-summary-bar">
                  <div>
                    <div class="ps-item-label">Стоимость активов</div>
                    <div class="ps-item-val" id="pf-assets">${Utils.fmtMoney(sum.assetsValue)}</div>
                  </div>
                  <div>
                    <div class="ps-item-label">Нереализ. PnL</div>
                    <div class="ps-item-val ${sum.unrealizedPnl >= 0 ? 'text-pos' : 'text-neg'}" id="pf-upnl">${Utils.fmtMoney(sum.unrealizedPnl, true)} (${Utils.fmtPct(sum.unrealizedPct)})</div>
                  </div>
                  <div>
                    <div class="ps-item-label">Реализ. PnL</div>
                    <div class="ps-item-val ${sum.realizedPnl >= 0 ? 'text-pos' : 'text-neg'}" id="pf-rpnl">${Utils.fmtMoney(sum.realizedPnl, true)}</div>
                  </div>
                </div>
                <div class="mini-equity-wrap" title="Динамика общего капитала">
                  <canvas id="mini-equity-canvas" aria-label="График стоимости портфеля"></canvas>
                </div>
                <div class="panel-body flush">
                  ${holdings.length ? `
                    <div class="table-wrap portfolio-desktop-table">
                      <table class="data-table">
                        <thead>
                          <tr>
                            <th>Актив</th>
                            <th class="num">Кол-во</th>
                            <th class="num">Ср. цена</th>
                            <th class="num">Текущая</th>
                            <th class="num">Стоимость</th>
                            <th class="num">PnL</th>
                            <th class="num">Действия</th>
                          </tr>
                        </thead>
                        <tbody>
                          ${holdings.map((h) => `
                            <tr>
                              <td>
                                <div style="display:flex;align-items:center;gap:7px;">
                                  <div class="coin-icon sm">${Utils.escapeHtml(h.coin.symbol)}</div>
                                  <div>
                                    <div style="font-weight:700;line-height:1.2;">${Utils.escapeHtml(h.ticker)}</div>
                                    <div class="text-muted" style="font-size:11px;">${Utils.escapeHtml(h.coin.name)}</div>
                                  </div>
                                </div>
                              </td>
                              <td class="num mono">${Utils.fmtQty(h.qty)}</td>
                              <td class="num mono text-sec">${Utils.fmtPrice(h.avgPrice)}</td>
                              <td class="num mono" data-pf-price="${Utils.escapeHtml(h.ticker)}">${Utils.fmtPrice(h.price)}</td>
                              <td class="num mono" style="font-weight:600;" data-pf-val="${Utils.escapeHtml(h.ticker)}">${Utils.fmtMoney(h.value)}</td>
                              <td class="num mono ${h.pnl >= 0 ? 'text-pos' : 'text-neg'}" data-pf-pnl="${Utils.escapeHtml(h.ticker)}">
                                ${Utils.fmtMoney(h.pnl, true)}<div style="font-size:10.5px;">${Utils.fmtPct(h.pnlPct)}</div>
                              </td>
                              <td class="num" style="white-space:nowrap;">
                                <button type="button" class="btn btn-buy btn-sm" style="height:26px;padding:0 8px;font-size:11px;" data-action="select-trade" data-side="buy" data-ticker="${Utils.escapeHtml(h.ticker)}">+</button>
                                <button type="button" class="btn btn-sell btn-sm" style="height:26px;padding:0 8px;font-size:11px;" data-action="select-trade" data-side="sell" data-ticker="${Utils.escapeHtml(h.ticker)}">Продать</button>
                              </td>
                            </tr>
                          `).join('')}
                        </tbody>
                      </table>
                    </div>
                    <div class="portfolio-mobile-list">
                      ${holdings.map((h) => `
                        <div class="pm-item">
                          <div class="pm-top">
                            <div style="display:flex;align-items:center;gap:8px;">
                              <div class="coin-icon sm">${Utils.escapeHtml(h.coin.symbol)}</div>
                              <div><strong>${Utils.escapeHtml(h.ticker)}</strong> <span class="text-muted" style="font-size:12px;">${Utils.escapeHtml(h.coin.name)}</span></div>
                            </div>
                            <span class="mono ${h.pnl >= 0 ? 'text-pos' : 'text-neg'}" style="font-size:12px;font-weight:600;" data-pf-pnl-m="${Utils.escapeHtml(h.ticker)}">${Utils.fmtMoney(h.pnl, true)} (${Utils.fmtPct(h.pnlPct)})</span>
                          </div>
                          <div class="pm-grid">
                            <div><span>Кол-во</span><strong>${Utils.fmtQty(h.qty)}</strong></div>
                            <div><span>Ср. цена</span><strong>${Utils.fmtPrice(h.avgPrice)}</strong></div>
                            <div><span>Стоимость</span><strong data-pf-val-m="${Utils.escapeHtml(h.ticker)}">${Utils.fmtMoney(h.value)}</strong></div>
                          </div>
                          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
                            <button type="button" class="btn btn-buy btn-sm" data-action="select-trade" data-side="buy" data-ticker="${Utils.escapeHtml(h.ticker)}">Докупить</button>
                            <button type="button" class="btn btn-sell btn-sm" data-action="select-trade" data-side="sell" data-ticker="${Utils.escapeHtml(h.ticker)}">Продать</button>
                          </div>
                        </div>
                      `).join('')}
                    </div>
                  ` : `
                    <div class="empty-state">
                      <div class="empty-title">Портфель пуст</div>
                      <div class="empty-desc">У вас пока нет криптовалют. Выберите любой актив выше и оформите рыночную покупку.</div>
                      <button type="button" class="btn btn-buy btn-sm" data-action="select-trade" data-side="buy" data-ticker="BTC">Купить Bitcoin</button>
                    </div>
                  `}
                </div>
              </div>

              <div class="panel" id="trades-panel">
                <div class="panel-head">
                  <span class="panel-title">История сделок <span class="pill pill-neu mono">${state.stats.tradesCount}</span></span>
                  <div class="seg-group">
                    <button type="button" class="seg-btn ${ui.tradeFilter === 'all' ? 'active' : ''}" data-action="trade-filter" data-filter="all">Все</button>
                    <button type="button" class="seg-btn ${ui.tradeFilter === 'buy' ? 'active' : ''}" data-action="trade-filter" data-filter="buy">Покупки</button>
                    <button type="button" class="seg-btn ${ui.tradeFilter === 'sell' ? 'active' : ''}" data-action="trade-filter" data-filter="sell">Продажи</button>
                  </div>
                </div>
                <div class="panel-body flush">
                  ${trades.length ? `
                    <div class="trades-list">
                      ${trades.map((t) => {
                        const isBuy = t.side === 'buy';
                        return `
                          <div class="trade-row">
                            <div class="trade-left">
                              <span class="pill ${isBuy ? 'pill-pos' : 'pill-neg'}">${isBuy ? 'КУПЛЯ' : 'ПРОДАЖА'}</span>
                              <div class="trade-main">
                                <div class="trade-title mono">${Utils.fmtQty(t.qty)} ${Utils.escapeHtml(t.ticker)}</div>
                                <div class="trade-sub">@ ${Utils.fmtPrice(t.price)} · ком. ${Utils.fmtMoney(t.fee)} · ${Utils.fmtTime(t.t)}</div>
                              </div>
                            </div>
                            <div class="trade-right">
                              <div class="mono" style="font-weight:600;">${Utils.fmtMoney(t.total)}</div>
                              ${!isBuy && t.realizedPnl !== null ? `<div class="mono ${t.realizedPnl >= 0 ? 'text-pos' : 'text-neg'}" style="font-size:11px;">${Utils.fmtMoney(t.realizedPnl, true)}</div>` : `<div class="text-muted" style="font-size:10.5px;">Исполнено</div>`}
                            </div>
                          </div>
                        `;
                      }).join('')}
                    </div>
                  ` : `
                    <div class="empty-state">
                      <div class="empty-title">Сделок пока нет</div>
                      <div class="empty-desc">Здесь будет отображаться журнал всех рыночных покупок и продаж с комиссиями и финансовым результатом.</div>
                    </div>
                  `}
                </div>
              </div>
            </section>
          `;
        },

        renderCoins() {
          const filtered = Render.getFilteredCoins();
          const customCount = state.coins.filter((c) => c.isCustom).length;
          const previewCoin = {
            name: 'Новая монета',
            ticker: 'NEW',
            symbol: '✦',
            price: 10,
            change24h: 0,
            vol24h: 350000,
            isCustom: true
          };
          const glyphs = ['✦', '⬡', 'Ω', 'Σ', 'Ψ', '❖', '✧', '⟐', '⟁', '★'];

          return `
            <div class="section-head">
              <div>
                <h1 class="section-title">Монеты и эмиссия</h1>
                <p class="section-subtitle">Всего активов на бирже: ${state.coins.length} (собственных: ${customCount}). Созданные монеты сразу участвуют в торгах.</p>
              </div>
            </div>

            <section class="panel panel-gold">
              <div class="panel-head">
                <span class="panel-title">Создать собственную криптовалюту</span>
                <span class="pill pill-gold mono">Листинг: ${Utils.fmtCost(Market.getListingFee())}</span>
              </div>
              <div class="panel-body">
                <div class="creator-grid">
                  <form id="coin-creator-form" style="display:flex;flex-direction:column;gap:11px;" novalidate>
                    <div class="form-grid-3">
                      <div class="field">
                        <label class="field-label" for="cc-name">Название</label>
                        <input type="text" class="input" id="cc-name" maxlength="32" placeholder="Например, Aurum Gold" required>
                      </div>
                      <div class="field">
                        <label class="field-label" for="cc-ticker">Тикер (уникальный)</label>
                        <input type="text" class="input mono" id="cc-ticker" maxlength="10" placeholder="AUR" style="text-transform:uppercase;" required>
                      </div>
                      <div class="field">
                        <label class="field-label" for="cc-symbol">Символ (1–2 знака)</label>
                        <input type="text" class="input mono" id="cc-symbol" maxlength="2" placeholder="✦" value="✦">
                      </div>
                    </div>
                    <div class="glyph-row" aria-label="Быстрый выбор символа">
                      ${glyphs.map((g) => `<button type="button" class="glyph-btn" data-action="pick-glyph" data-glyph="${g}">${g}</button>`).join('')}
                    </div>
                    <div class="form-grid-2">
                      <div class="field">
                        <label class="field-label" for="cc-price">Начальная стоимость (USD)</label>
                        <div class="input-wrap">
                          <span class="input-prefix">$</span>
                          <input type="text" inputmode="decimal" class="input mono with-prefix" id="cc-price" placeholder="10.00" value="10">
                        </div>
                      </div>
                      <div class="field">
                        <label class="field-label" for="cc-supply">Общее количество монет</label>
                        <input type="text" inputmode="numeric" class="input mono" id="cc-supply" placeholder="1000000" value="1000000">
                      </div>
                    </div>
                    <div class="order-summary" style="flex-direction:row;justify-content:space-between;flex-wrap:wrap;">
                      <span>Расчётная капитализация: <strong class="mono text-gold" id="cc-mcap">$10.00 млн</strong></span>
                      <span>Волатильность: <strong class="mono" id="cc-vol">Средняя</strong></span>
                    </div>
                    <div class="field-error" id="cc-error"></div>
                    <div>
                      <button type="submit" class="btn btn-gold" id="cc-submit-btn">Разместить на бирже · ${Utils.fmtCost(Market.getListingFee())}</button>
                    </div>
                  </form>

                  <div style="display:flex;flex-direction:column;gap:8px;">
                    <span class="field-label">Предпросмотр карточки</span>
                    <div id="cc-preview">${Render.coinCard(previewCoin, { preview: true })}</div>
                  </div>
                </div>
              </div>
            </section>

            ${Render.coinBotsSectionHtml()}

            <section style="display:flex;flex-direction:column;gap:10px;">
              <div class="coins-toolbar">
                <div class="coins-toolbar-left">
                  <div class="seg-group">
                    <button type="button" class="seg-btn ${ui.coinFilter === 'all' ? 'active' : ''}" data-action="coin-filter" data-filter="all">Все (${state.coins.length})</button>
                    <button type="button" class="seg-btn ${ui.coinFilter === 'system' ? 'active' : ''}" data-action="coin-filter" data-filter="system">Базовые (${state.coins.length - customCount})</button>
                    <button type="button" class="seg-btn ${ui.coinFilter === 'custom' ? 'active' : ''}" data-action="coin-filter" data-filter="custom">Мои (${customCount})</button>
                    <button type="button" class="seg-btn ${ui.coinFilter === 'owned' ? 'active' : ''}" data-action="coin-filter" data-filter="owned">В портфеле</button>
                  </div>
                </div>
                <div class="coins-toolbar-right">
                  <input type="search" class="input search-input" id="coin-search-input" placeholder="Поиск монеты..." value="${Utils.escapeHtml(ui.coinSearch)}">
                  <select class="select" id="coin-sort-select" style="width:auto;height:34px;font-size:12px;">
                    <option value="default" ${ui.coinSort === 'default' ? 'selected' : ''}>По порядку</option>
                    <option value="change_desc" ${ui.coinSort === 'change_desc' ? 'selected' : ''}>Лидеры роста</option>
                    <option value="change_asc" ${ui.coinSort === 'change_asc' ? 'selected' : ''}>Лидеры падения</option>
                    <option value="price_desc" ${ui.coinSort === 'price_desc' ? 'selected' : ''}>Цена: убывание</option>
                    <option value="vol_desc" ${ui.coinSort === 'vol_desc' ? 'selected' : ''}>Объём 24ч</option>
                  </select>
                </div>
              </div>
              <div id="coins-grid-container">
                ${filtered.length
                  ? `<div class="coins-grid">${filtered.map((c) => Render.coinCard(c, { showDelete: true, modalTrade: true })).join('')}</div>`
                  : `<div class="panel"><div class="empty-state"><div class="empty-title">Нет подходящих активов</div><div class="empty-desc">Сбросьте фильтр или создайте собственную монету в форме выше.</div></div></div>`}
              </div>
            </section>
          `;
        },

        renderUpgrades() {
          const totalLvl = Object.values(state.upgrades).reduce((a, b) => a + b, 0);
          const maxTotal = CATALOG.UPGRADES.reduce((a, u) => a + u.max, 0);
          return `
            <div class="section-head">
              <div>
                <h1 class="section-title">Улучшения</h1>
                <p class="section-subtitle">Технологические и управленческие модули, усиливающие доходность, комиссии и эффективность бизнеса.</p>
              </div>
            </div>

            <div class="stats-grid">
              <div class="stat-box"><div class="stat-box-label">Изучено уровней</div><div class="stat-box-value">${totalLvl} / ${maxTotal}</div><div class="stat-box-hint">Общий прогресс</div></div>
              <div class="stat-box"><div class="stat-box-label">Комиссия биржи</div><div class="stat-box-value text-gold">${(Economy.getFeeRate() * 100).toFixed(2)}%</div><div class="stat-box-hint">Базовая: ${(CONFIG.BASE_FEE_RATE * 100).toFixed(2)}%</div></div>
              <div class="stat-box"><div class="stat-box-label">Множитель опыта</div><div class="stat-box-value">${(Economy.getXpMultiplier() * 100).toFixed(0)}%</div><div class="stat-box-hint">Учёба: ×${Economy.getStudySpeedMultiplier().toFixed(2)}</div></div>
              <div class="stat-box"><div class="stat-box-label">Налоговая ставка</div><div class="stat-box-value">${(Economy.getTaxRate() * 100).toFixed(1)}%</div><div class="stat-box-hint">Минимум: ${(CONFIG.MIN_TAX_RATE * 100).toFixed(1)}%</div></div>
            </div>

            <div class="cards-grid">
              ${CATALOG.UPGRADES.map((u) => {
                const lvl = state.upgrades[u.id] || 0;
                const isMax = lvl >= u.max;
                const cost = Upgrades.getCost(u);
                const canAfford = state.player.balance >= cost - 1e-9;
                const pct = (lvl / u.max) * 100;
                return `
                  <article class="item-card ${lvl > 0 ? 'owned' : ''}">
                    <div class="item-card-head">
                      <div>
                        <div class="item-card-title">${Utils.escapeHtml(u.name)}</div>
                        <div class="item-card-desc">${Utils.escapeHtml(u.desc)}</div>
                      </div>
                      <span class="pill ${isMax ? 'pill-pos' : 'pill-gold'} mono">${lvl}/${u.max}</span>
                    </div>
                    <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
                    <div class="item-metrics">
                      <div class="item-metric-row"><span>Текущий эффект</span><span class="text-gold">${u.effectLabel(lvl)}</span></div>
                      <div class="item-metric-row"><span>За следующий ур.</span><span>${isMax ? 'Максимум' : u.stepLabel}</span></div>
                    </div>
                    <div class="item-card-foot">
                      <button type="button" class="btn btn-block ${isMax ? 'btn-ghost' : 'btn-gold-outline'}" data-action="buy-upgrade" data-id="${u.id}" ${isMax || !canAfford ? 'disabled' : ''}>
                        ${isMax ? 'Максимальный уровень' : `Улучшить · ${Utils.fmtCost(cost)}`}
                      </button>
                    </div>
                  </article>
                `;
              }).join('')}
            </div>
          `;
        },

        renderCompanies() {
          const totalOwned = Object.values(state.companies).reduce((a, b) => a + b, 0);
          const pb = Economy.getPassiveBreakdown();
          const staffFromComp = CATALOG.COMPANIES.reduce((s, c) => s + (state.companies[c.id] || 0) * c.staff, 0);
          const effMult = pb.companyMult * pb.globalMult;

          return `
            <div class="section-head">
              <div>
                <h1 class="section-title">Компании</h1>
                <p class="section-subtitle">Открывайте и масштабируйте подразделения для стабильного пассивного дохода и расширения штата.</p>
                <p class="asset-note">Фотографии иллюстрируют бизнес-подразделения.</p>
              </div>
              <div class="section-actions">
                <button type="button" class="btn btn-ghost btn-sm" data-action="open-wealth">Денежный поток</button>
              </div>
            </div>

            <div class="stats-grid">
              <div class="stat-box"><div class="stat-box-label">Всего уровней</div><div class="stat-box-value">${totalOwned}</div><div class="stat-box-hint">Активные подразделения</div></div>
              <div class="stat-box"><div class="stat-box-label">Выручка компаний</div><div class="stat-box-value text-pos">${Utils.fmtCost(pb.companiesIncome)}/с</div><div class="stat-box-hint">Общий множ. ×${effMult.toFixed(2)}</div></div>
              <div class="stat-box"><div class="stat-box-label">Мест в штате</div><div class="stat-box-value">+${staffFromComp}</div><div class="stat-box-hint">От открытых компаний</div></div>
              <div class="stat-box"><div class="stat-box-label">Чистый пассив. доход</div><div class="stat-box-value ${pb.netBeforeTax >= 0 ? 'text-gold' : 'text-neg'}">${pb.netBeforeTax >= 0 ? '+' : '−'}${Utils.fmtCost(Math.abs(pb.netBeforeTax))}/с</div><div class="stat-box-hint">До уплаты налога</div></div>
            </div>

            <div class="cards-grid">
              ${CATALOG.COMPANIES.map((c, idx) => {
                const lvl = state.companies[c.id] || 0;
                const unlock = Business.canUnlockCompany(c);
                const locked = !unlock.ok;
                const cost = Business.getCompanyCost(c);
                const canAfford = !locked && state.player.balance >= cost - 1e-9;
                const unitInc = c.income * effMult;
                return `
                  <article class="item-card asset-card ${lvl > 0 ? 'owned' : ''} ${locked ? 'locked' : ''}">
                    ${Render.assetImage(c, ICONS.companies, {
                      src: COMPANY_IMAGES[c.id],
                      variant: 'company',
                      idx,
                      w: 640,
                      h: 330,
                      chip: `+${c.staff} мест в штате`,
                      pill: locked ? `С ур. ${c.reqLevel}` : (lvl > 0 ? `Уровень ${lvl}` : 'Открыто'),
                      pillTone: lvl > 0 ? 'gold' : ''
                    })}
                    <div class="item-card-head">
                      <div style="min-width:0;">
                        <div class="item-card-title">${Utils.escapeHtml(c.name)}</div>
                        <div class="item-card-desc">${Utils.escapeHtml(c.desc)}</div>
                      </div>
                    </div>
                    <div class="item-metrics">
                      <div class="item-metric-row"><span>Доход за уровень</span><span class="text-pos">+${Utils.fmtCost(unitInc)}/с</span></div>
                      <div class="item-metric-row"><span>Текущий доход</span><span>${Utils.fmtCost(unitInc * lvl)}/с</span></div>
                      <div class="item-metric-row"><span>Мест в штате / ур.</span><span>+${c.staff}</span></div>
                      ${locked ? `<div class="item-metric-row"><span>Требование</span><span class="text-warn" style="text-align:right;">${Utils.escapeHtml(unlock.reason)}</span></div>` : ''}
                    </div>
                    <div class="item-card-foot">
                      <button type="button" class="btn btn-block ${locked ? 'btn-ghost' : 'btn-gold-outline'}" data-action="buy-company" data-id="${c.id}" ${!canAfford ? 'disabled' : ''}>
                        ${locked ? Utils.escapeHtml(unlock.reason) : `${lvl === 0 ? 'Открыть' : 'Расширить'} · ${Utils.fmtCost(cost)}`}
                      </button>
                    </div>
                  </article>
                `;
              }).join('')}
            </div>
          `;
        },

        staffCardHtml(emp, isHired, trainMult) {
          const role = Staff.getRole(emp.roleId) || CATALOG.EMPLOYEES[0];
          const edu = Staff.getEdu(emp.eduId);
          const trait = Staff.getTrait(emp.traitId);
          const grade = Staff.GRADES[emp.grade] || Staff.GRADES.junior;
          const av = Staff.avatarUrl(emp);
          const effects = Staff.formatEffects(emp, trainMult);
          const initials = emp.name.split(' ').map((w) => w.charAt(0)).join('').slice(0, 2).toUpperCase();
          const chk = !isHired ? Staff.canHire(emp) : { ok: true, reason: '' };
          const locked = !isHired && state.player.level < role.reqLevel;
          const trainCost = isHired ? Staff.getTrainCost(emp) : 0;
          const trainMax = isHired && (emp.trainLevel || 0) >= Staff.MAX_TRAIN;
          const trainPips = isHired
            ? Array.from({ length: Staff.MAX_TRAIN }, (_, i) => `<span class="tier-pip ${i < (emp.trainLevel || 0) ? 'pos' : ''}"></span>`).join('')
            : '';

          return `
            <article class="item-card staff-card grade-${grade.id} ${isHired ? 'owned' : ''} ${locked ? 'locked' : ''}">
              <div class="staff-head">
                <div class="staff-id">
                  <div class="staff-avatar">
                    ${Utils.escapeHtml(initials)}
                    ${av ? `<img data-fade-img src="${av}" alt="${Utils.escapeHtml(emp.name)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : ''}
                  </div>
                  <div style="min-width:0;">
                    <div class="item-card-kicker">${Utils.escapeHtml(role.name)}${emp.headhunted ? ' · Подбор' : ''}</div>
                    <div class="item-card-title" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${Utils.escapeHtml(emp.name)}</div>
                    <div class="text-muted" style="font-size:11px;margin-top:1px;">${Staff.fmtYears(emp.age)} · опыт ${Staff.fmtYears(emp.expYears)}</div>
                  </div>
                </div>
                <div class="staff-score-pill ${grade.id}" title="Общий рейтинг кандидата (0–99)">
                  <span class="staff-score-num">${emp.rating}</span>
                  <span class="staff-score-tag">${grade.label}</span>
                </div>
              </div>

              <div class="staff-edu-box">
                ${ICONS.education}
                <div style="min-width:0;">
                  <div class="staff-edu-title" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${Utils.escapeHtml(edu.label)} · ${Utils.escapeHtml(emp.school)}</div>
                  <div class="staff-edu-sub" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${Utils.escapeHtml(emp.faculty)}</div>
                </div>
              </div>

              <div class="skill-bars" aria-label="Навыки сотрудника">
                <div class="skill-row">
                  <span>Аналитика</span>
                  <div class="skill-track"><div class="skill-fill an" style="width:${emp.skills.analytics}%"></div></div>
                  <strong>${emp.skills.analytics}</strong>
                </div>
                <div class="skill-row">
                  <span>Управление</span>
                  <div class="skill-track"><div class="skill-fill mg" style="width:${emp.skills.management}%"></div></div>
                  <strong>${emp.skills.management}</strong>
                </div>
                <div class="skill-row">
                  <span>Эффективность</span>
                  <div class="skill-track"><div class="skill-fill ex" style="width:${emp.skills.execution}%"></div></div>
                  <strong>${emp.skills.execution}</strong>
                </div>
              </div>

              <div class="know-chips" aria-label="Знания и характер">
                ${emp.knowledge.map((kid) => {
                  const k = Staff.getKnowledge(kid);
                  return k ? `<span class="know-chip" title="${Utils.escapeHtml(k.hint)}">${Utils.escapeHtml(k.label)}</span>` : '';
                }).join('')}
                <span class="know-chip trait" title="${Utils.escapeHtml(trait.hint)}">✦ ${Utils.escapeHtml(trait.label)}</span>
              </div>

              <div class="item-metrics">
                <div class="item-metric-row"><span>Вклад</span><span class="text-pos" style="text-align:right;font-size:11.5px;">${effects.slice(0, 3).join(' · ') || '—'}${effects.length > 3 ? ` +${effects.length - 3}` : ''}</span></div>
                <div class="item-metric-row"><span>Зарплата</span><span class="text-neg">−${Utils.fmtMoney(emp.stats.salary)}/с</span></div>
                ${isHired ? `<div class="item-metric-row"><span>Квалификация (${emp.trainLevel || 0}/${Staff.MAX_TRAIN})</span><span class="tier-pips">${trainPips}</span></div>` : `<div class="item-metric-row"><span>В штате на роли</span><span>${Staff.getRoleCount(role.id)} / ${role.max}</span></div>`}
              </div>

              <div class="item-card-foot">
                ${isHired ? `
                  <button type="button" class="btn ${trainMax ? 'btn-ghost' : 'btn-gold-outline'} btn-sm" style="flex:1;" data-action="train-staff" data-id="${Utils.escapeHtml(emp.id)}" ${trainMax || state.player.balance < trainCost - 1e-9 ? 'disabled' : ''}>
                    ${trainMax ? 'Макс. разряд' : `Обучить · ${Utils.fmtCost(trainCost)}`}
                  </button>
                  <button type="button" class="btn btn-ghost btn-sm" data-action="open-cv" data-id="${Utils.escapeHtml(emp.id)}">Резюме</button>
                  <button type="button" class="btn btn-danger-outline btn-sm" data-action="fire-staff" data-id="${Utils.escapeHtml(emp.id)}" title="Уволить сотрудника">Уволить</button>
                ` : `
                  <button type="button" class="btn ${chk.ok ? 'btn-gold-outline' : 'btn-ghost'} btn-sm" style="flex:1;" data-action="hire-candidate" data-id="${Utils.escapeHtml(emp.id)}" ${!chk.ok ? 'disabled' : ''}>
                    ${!chk.ok && !chk.needCash ? Utils.escapeHtml(chk.reason) : `Нанять · ${Utils.fmtCost(emp.hireCost)}`}
                  </button>
                  <button type="button" class="btn btn-ghost btn-sm" data-action="open-cv" data-id="${Utils.escapeHtml(emp.id)}">Резюме</button>
                `}
              </div>
            </article>
          `;
        },

        renderEmployees() {
          Staff.ensurePool();
          const isMarket = ui.staffTab !== 'roster';
          if (isMarket) Staff.ensureMatches();
          const used = Economy.getStaffUsed();
          const cap = Economy.getStaffCapacity();
          const pb = Economy.getPassiveBreakdown();
          const trainMult = Economy.getStaffMultiplier();
          const roster = state.staff.roster;
          const candidates = state.staff.candidates;
          const avgRating = roster.length ? Math.round(roster.reduce((s, m) => s + m.rating, 0) / roster.length) : 0;

          const criteria = Staff.searchCriteria();
          const source = isMarket ? candidates : roster;
          const filtered = source.filter((m) => Staff.matchesFilters(m, criteria));

          if (ui.staffSort === 'rating') filtered.sort((a, b) => (b.headhunted ? 1 : 0) - (a.headhunted ? 1 : 0) || b.rating - a.rating);
          else if (ui.staffSort === 'value') filtered.sort((a, b) => (b.rating / Math.max(1, b.stats.salary)) - (a.rating / Math.max(1, a.stats.salary)));
          else if (ui.staffSort === 'cost_asc') filtered.sort((a, b) => a.hireCost - b.hireCost);
          else if (ui.staffSort === 'salary_asc') filtered.sort((a, b) => a.stats.salary - b.stats.salary);
          else if (ui.staffSort === 'edu_desc') filtered.sort((a, b) => Staff.getEdu(b.eduId).rank - Staff.getEdu(a.eduId).rank || b.rating - a.rating);

          return `
            <div class="section-head">
              <div>
                <h1 class="section-title">Сотрудники и подбор</h1>
                <p class="section-subtitle">Каждый кандидат генерируется со своим образованием, навыками, знаниями и характером. Сравнивайте резюме и собирайте сильную команду.</p>
              </div>
              <div class="section-actions">
                <button type="button" class="btn btn-info btn-sm" data-action="open-headhunt">Точный подбор (HR)</button>
                <button type="button" class="btn btn-gold btn-sm" id="staff-refresh-btn" data-action="staff-refresh">
                  Найти кандидатов
                </button>
              </div>
            </div>

            <div class="stats-grid">
              <div class="stat-box"><div class="stat-box-label">Занято мест</div><div class="stat-box-value ${used >= cap ? 'text-warn' : ''}">${used} / ${cap}</div><div class="stat-box-hint">${avgRating ? `Средний рейтинг: ${avgRating}` : 'База: 2 + компании + офисы'}</div></div>
              <div class="stat-box"><div class="stat-box-label">Прямой доход штата</div><div class="stat-box-value text-pos">${Utils.fmtMoney(pb.staffDirect, true)}/с</div><div class="stat-box-hint">Обучение ×${trainMult.toFixed(2)}</div></div>
              <div class="stat-box"><div class="stat-box-label">Фонд оплаты труда</div><div class="stat-box-value text-neg">−${Utils.fmtMoney(pb.payroll)}/с</div><div class="stat-box-hint">${Utils.fmtMoney(pb.payroll * 60)}/мин</div></div>
              <div class="stat-box"><div class="stat-box-label">Операционный итог</div><div class="stat-box-value ${pb.businessOp >= 0 ? 'text-pos' : 'text-neg'}">${pb.businessOp >= 0 ? '+' : '−'}${Utils.fmtCost(Math.abs(pb.businessOp))}/с</div><div class="stat-box-hint">Бизнес минус зарплаты</div></div>
            </div>

            ${pb.businessOp < 0 ? `<div class="notice danger">Фонд оплаты труда превышает текущую выручку бизнеса. Откройте компании или сократите часть штата.</div>` : ''}
            ${used >= cap ? `<div class="notice warn">Свободные рабочие места закончились. Расширьте компании или купите улучшение «Расширение офисов».</div>` : ''}

            <section class="hr-toolbar liquid-glass" aria-label="Фильтры сотрудников">
              <div class="hr-toolbar-row">
                <div class="seg-group">
                  <button type="button" class="seg-btn ${isMarket ? 'active-gold' : ''}" data-action="staff-tab" data-tab="market">Кандидаты (${candidates.length})</button>
                  <button type="button" class="seg-btn ${!isMarket ? 'active-gold' : ''}" data-action="staff-tab" data-tab="roster">Мой штат (${roster.length}/${cap})</button>
                </div>
                <span class="text-muted" style="font-size:12px;">
                  Показано: <strong class="mono text-sec">${filtered.length}</strong> из <strong class="mono text-sec">${source.length}</strong>
                  ${(ui.staffRole !== 'all' || ui.staffEdu !== 'all' || ui.staffGrade !== 'all') ? ` · <button type="button" class="text-gold" style="font-size:12px;text-decoration:underline;" data-action="staff-reset-filters">Сбросить</button>` : ''}
                </span>
              </div>
              <div class="hr-filters">
                <select class="select" id="staff-role-select" aria-label="Должность">
                  <option value="all" ${ui.staffRole === 'all' ? 'selected' : ''}>Все должности</option>
                  ${CATALOG.EMPLOYEES.map((r) => `<option value="${r.id}" ${ui.staffRole === r.id ? 'selected' : ''}>${Utils.escapeHtml(r.name)}${state.player.level < r.reqLevel ? ` (Ур.${r.reqLevel})` : ''}</option>`).join('')}
                </select>
                <select class="select" id="staff-edu-select" aria-label="Образование">
                  <option value="all" ${ui.staffEdu === 'all' ? 'selected' : ''}>Любое образование</option>
                  ${Staff.EDU_TIERS.slice(1).map((e) => `<option value="${e.id}" ${ui.staffEdu === e.id ? 'selected' : ''}>${e.label}${e.rank < 5 ? ' и выше' : ''}</option>`).join('')}
                </select>
                <select class="select" id="staff-grade-select" aria-label="Грейд">
                  <option value="all" ${ui.staffGrade === 'all' ? 'selected' : ''}>Любой грейд</option>
                  <option value="middle" ${ui.staffGrade === 'middle' ? 'selected' : ''}>Middle и выше (52+)</option>
                  <option value="senior" ${ui.staffGrade === 'senior' ? 'selected' : ''}>Senior и выше (66+)</option>
                  <option value="lead" ${ui.staffGrade === 'lead' ? 'selected' : ''}>Lead и выше (78+)</option>
                  <option value="star" ${ui.staffGrade === 'star' ? 'selected' : ''}>Только Элита (88+)</option>
                </select>
                <select class="select" id="staff-sort-select" aria-label="Сортировка">
                  <option value="rating" ${ui.staffSort === 'rating' ? 'selected' : ''}>По рейтингу</option>
                  <option value="value" ${ui.staffSort === 'value' ? 'selected' : ''}>Лучшая выгода</option>
                  <option value="edu_desc" ${ui.staffSort === 'edu_desc' ? 'selected' : ''}>По образованию</option>
                  <option value="cost_asc" ${ui.staffSort === 'cost_asc' ? 'selected' : ''}>Дешевле наём</option>
                  <option value="salary_asc" ${ui.staffSort === 'salary_asc' ? 'selected' : ''}>Ниже зарплата</option>
                </select>
              </div>
            </section>

            ${filtered.length ? `
              <div class="cards-grid">
                ${filtered.map((m) => Render.staffCardHtml(m, !isMarket, trainMult)).join('')}
              </div>
            ` : `
              <div class="panel">
                <div class="empty-state">
                  <div class="empty-icon">${ICONS.employees}</div>
                  <div class="empty-title">${isMarket ? 'Подходящих кандидатов нет' : (roster.length ? 'Никто не попал под фильтр' : 'В штате пока никого нет')}</div>
                  <div class="empty-desc">${isMarket ? 'Сбросьте фильтры, обновите перечень или закажите точный подбор специалиста по нужным параметрам.' : (roster.length ? 'Сбросьте фильтры, чтобы увидеть всю вашу команду.' : 'Перейдите во вкладку «Кандидаты» и выберите первого специалиста по скиллам и образованию.')}</div>
                  <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:4px;">
                    ${(ui.staffRole !== 'all' || ui.staffEdu !== 'all' || ui.staffGrade !== 'all') ? `<button type="button" class="btn btn-ghost btn-sm" data-action="staff-reset-filters">Сбросить фильтры</button>` : ''}
                    ${isMarket
                      ? `<button type="button" class="btn btn-gold btn-sm" data-action="staff-refresh">Найти кандидатов</button>`
                      : `<button type="button" class="btn btn-gold btn-sm" data-action="staff-tab" data-tab="market">Выбрать кандидата</button>`}
                  </div>
                </div>
              </div>
            `}
          `;
        },

        renderInvestors() {
          const totalEq = Investors.getTotalEquity();
          const pb = Economy.getPassiveBreakdown();
          return `
            <div class="section-head">
              <div>
                <h1 class="section-title">Инвесторы</h1>
                <p class="section-subtitle">Привлекайте игровой капитал в обмен на долю пассивного дохода. Долю можно выкупить обратно в любой момент.</p>
              </div>
            </div>

            <div class="stats-grid">
              <div class="stat-box"><div class="stat-box-label">Активных фондов</div><div class="stat-box-value">${state.investors.active.length} / ${CATALOG.INVESTORS.length}</div><div class="stat-box-hint">Ваш престиж: ${Utils.fmtGrouped(Economy.getPrestige(), 0)} ★</div></div>
              <div class="stat-box"><div class="stat-box-label">Переданная доля</div><div class="stat-box-value text-gold">${(totalEq * 100).toFixed(0)}% / 65%</div><div class="stat-box-hint">От операционной прибыли</div></div>
              <div class="stat-box"><div class="stat-box-label">Привлечено капитала</div><div class="stat-box-value">${Utils.fmtCompact(state.stats.totalInvestorCapital)}</div><div class="stat-box-hint">За всё время</div></div>
              <div class="stat-box"><div class="stat-box-label">Выплата инвесторам</div><div class="stat-box-value text-neg">−${Utils.fmtMoney(pb.investorCut)}/с</div><div class="stat-box-hint">Только при положительном доходе</div></div>
            </div>

            <div class="notice gold">Все фонды и частные инвесторы в этом разделе являются вымышленными игровыми контрагентами симуляции и не связаны с реальными лицами или сетевыми игроками.</div>

            <div class="cards-grid">
              ${CATALOG.INVESTORS.map((inv) => {
                const isActive = state.investors.active.includes(inv.id);
                const isBoughtOut = state.investors.boughtOut.includes(inv.id);
                const elig = Investors.checkEligibility(inv);
                const extras = [];
                if (inv.companyMult) extras.push(`+${Math.round(inv.companyMult * 100)}% к компаниям`);
                if (inv.feeRed) extras.push(`−${Math.round(inv.feeRed * 100)}% к комиссии`);
                return `
                  <article class="item-card ${isActive ? 'owned' : ''} ${!isActive && !isBoughtOut && !elig.ok ? 'locked' : ''}">
                    <div class="item-card-head">
                      <div>
                        <div class="item-card-title">${Utils.escapeHtml(inv.name)}</div>
                        <div class="item-card-desc">${Utils.escapeHtml(inv.desc)}</div>
                      </div>
                      <span class="pill ${isActive ? 'pill-gold' : (isBoughtOut ? 'pill-pos' : 'pill-neu')}">${isActive ? 'Активен' : (isBoughtOut ? 'Выкуплен' : inv.tier)}</span>
                    </div>
                    <div class="item-metrics">
                      <div class="item-metric-row"><span>Инвестиция</span><span class="text-pos">+${Utils.fmtMoney(inv.capital)}</span></div>
                      <div class="item-metric-row"><span>Доля пассив. дохода</span><span class="text-warn">${Math.round(inv.equity * 100)}%</span></div>
                      <div class="item-metric-row"><span>Цена выкупа</span><span>${Utils.fmtMoney(inv.buyout)}</span></div>
                      ${extras.length ? `<div class="item-metric-row"><span>Бонус (пока активен)</span><span class="text-gold">${extras.join(', ')}</span></div>` : ''}
                      ${!isActive && !isBoughtOut && !elig.ok ? `<div class="item-metric-row"><span>Требуется</span><span class="text-neg" style="text-align:right;">${elig.reasons.join(', ')}</span></div>` : ''}
                    </div>
                    <div class="item-card-foot">
                      ${isBoughtOut
                        ? `<button type="button" class="btn btn-ghost btn-block" disabled>Доля полностью выкуплена</button>`
                        : isActive
                          ? `<button type="button" class="btn btn-danger-outline btn-block" data-action="buyout-investor" data-id="${inv.id}" ${state.player.balance < inv.buyout - 1e-9 ? 'disabled' : ''}>Выкупить долю · ${Utils.fmtCost(inv.buyout)}</button>`
                          : `<button type="button" class="btn btn-gold btn-block" data-action="attract-investor" data-id="${inv.id}" ${!elig.ok ? 'disabled' : ''}>Привлечь · +${Utils.fmtCompact(inv.capital)}</button>`}
                    </div>
                  </article>
                `;
              }).join('')}
            </div>
          `;
        },

        assetImage(item, icon, { src: customSrc = '', fallback = '', variant = '', idx = 4, chip = '', pill = '', pillTone = '', w = 640, h = 360, previewKind = '' } = {}) {
          const src = customSrc || ASSET_IMAGES[item.id];
          const fb = fallback || (!customSrc ? (ASSET_FALLBACKS[item.id] || '') : '');
          const eager = idx < 6;
          const vCls = [variant ? `is-${variant}` : '', previewKind ? 'is-clickable' : ''].filter(Boolean).join(' ');
          const clickAttrs = previewKind ? `data-action="preview-asset" data-kind="${previewKind}" data-id="${Utils.escapeHtml(item.id)}" title="Открыть фото и подробности"` : '';
          return `
            <div class="asset-visual ${vCls}" ${clickAttrs}>
              <div class="asset-fallback" aria-hidden="true">${icon}</div>
              ${src ? `<img data-fade-img src="${src}" ${fb ? `data-fallback-src="${fb}"` : ''} alt="${Utils.escapeHtml(item.name)}" loading="${eager ? 'eager' : 'lazy'}" ${idx < 3 ? 'fetchpriority="high"' : ''} decoding="async" referrerpolicy="no-referrer" width="${w}" height="${h}">` : ''}
              ${pill ? `<span class="asset-photo-pill ${pillTone}">${Utils.escapeHtml(pill)}</span>` : ''}
              ${chip ? `<span class="asset-photo-chip">${Utils.escapeHtml(chip)}</span>` : ''}
              ${previewKind ? `<span class="asset-photo-zoom" aria-hidden="true">⤢</span>` : ''}
            </div>
          `;
        },

        ownedAssetsShowcaseHtml(limit = 0) {
          const items = [];
          for (const [id, rec] of Object.entries(state.realEstate.owned)) {
            const spec = RealEstate.getSpec(id);
            if (!spec) continue;
            items.push({ kind: 'estate', id, name: spec.name, val: RealEstate.getOwnedValue(spec, rec), src: ASSET_THUMBS[id] || ASSET_IMAGES[id], fb: ASSET_FALLBACKS[id] || '' });
          }
          for (const [id, rec] of Object.entries(state.property)) {
            const spec = Property.getSpec(id);
            if (!spec) continue;
            items.push({ kind: 'property', id, name: spec.name, val: Property.getCurrentValue(spec, rec), src: ASSET_THUMBS[id] || ASSET_IMAGES[id], fb: ASSET_FALLBACKS[id] || '' });
          }
          if (!items.length) return '';
          items.sort((a, b) => b.val - a.val);
          const shown = limit > 0 ? items.slice(0, limit) : items;
          return `
            <div style="display:flex;flex-direction:column;gap:8px;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span class="stat-box-label">Недвижимость и имущество (${items.length})</span>
                ${limit > 0 && items.length > limit ? `<span class="text-muted" style="font-size:11px;">Показаны топ-${limit}</span>` : ''}
              </div>
              <div class="showcase-strip">
                ${shown.map((it) => `
                  <button type="button" class="showcase-tile" data-action="preview-asset" data-kind="${it.kind}" data-id="${Utils.escapeHtml(it.id)}">
                    ${it.src ? `<img data-fade-img src="${it.src}" ${it.fb ? `data-fallback-src="${it.fb}"` : ''} alt="${Utils.escapeHtml(it.name)}" loading="eager" decoding="async" referrerpolicy="no-referrer">` : ''}
                    <div class="showcase-tile-meta">
                      <div class="showcase-tile-name">${Utils.escapeHtml(it.name)}</div>
                      <div class="showcase-tile-val">${Utils.fmtCost(it.val)}</div>
                    </div>
                  </button>
                `).join('')}
              </div>
            </div>
          `;
        },

        assetGoal(kind, item, cost, showToggle = true) {
          const progress = cost > 0 ? Utils.clamp(state.player.balance / cost * 100, 0, 100) : 0;
          const missing = Math.max(0, cost - state.player.balance);
          const selected = state.prefs.assetGoal?.kind === kind && state.prefs.assetGoal.id === item.id;
          const label = state.player.level < item.reqLevel
            ? `Откроется на уровне ${item.reqLevel}`
            : missing > 0 ? `Не хватает ${Utils.fmtCost(missing)}` : 'Можно приобрести';
          return `
            <div class="asset-goal" data-asset-goal="${kind}" data-asset-id="${item.id}">
              <div class="asset-goal-head">
                ${showToggle ? `<button type="button" class="asset-goal-toggle" data-action="asset-goal-toggle" data-kind="${kind}" data-id="${item.id}" aria-pressed="${selected}">${selected ? 'Убрать цель' : 'Сделать целью'}</button>` : '<span>На счёте</span>'}
                <strong data-goal-label>${label}</strong>
              </div>
              <div class="asset-goal-track" role="progressbar" aria-label="Сбережения на покупку ${Utils.escapeHtml(item.name)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(progress)}">
                <div class="asset-goal-fill ${missing <= 0 && state.player.level >= item.reqLevel ? 'ready' : ''}" style="width:${progress}%"></div>
              </div>
            </div>
          `;
        },

        assetGoalBanner() {
          const goal = state.prefs.assetGoal;
          if (!goal) return '';
          const item = goal.kind === 'estate' ? RealEstate.getSpec(goal.id) : Property.getSpec(goal.id);
          if (!item) return '';
          const cost = goal.kind === 'estate' ? RealEstate.getMarketPrice(item) : item.price;
          const thumb = ASSET_THUMBS[item.id] || ASSET_IMAGES[item.id];
          const fb = ASSET_FALLBACKS[item.id] || '';
          return `
            <section class="asset-focus liquid-glass" aria-label="Цель покупки">
              <div class="asset-focus-thumb" data-action="preview-asset" data-kind="${goal.kind}" data-id="${Utils.escapeHtml(item.id)}" title="Посмотреть объект">
                ${goal.kind === 'estate' ? ICONS.realestate : ICONS.property}
                ${thumb ? `<img data-fade-img src="${thumb}" ${fb ? `data-fallback-src="${fb}"` : ''} alt="${Utils.escapeHtml(item.name)}" loading="eager" decoding="async" referrerpolicy="no-referrer">` : ''}
              </div>
              <div class="asset-focus-copy">
                <div class="item-card-kicker">Ваша цель · ${Utils.fmtCost(cost)}</div>
                <strong>${Utils.escapeHtml(item.name)}</strong>
                <small>Баланс не резервируется. Покупка выполняется вручную.</small>
              </div>
              ${Render.assetGoal(goal.kind, item, cost, false)}
              <div class="asset-focus-actions">
                <button type="button" class="btn btn-ghost btn-sm" data-action="asset-goal-view">К цели</button>
                <button type="button" class="btn btn-ghost btn-sm" data-action="asset-goal-clear">Убрать</button>
              </div>
            </section>
          `;
        },

        updateAssetGoals() {
          document.querySelectorAll('[data-asset-goal]').forEach((goal) => {
            const kind = goal.getAttribute('data-asset-goal');
            const id = goal.getAttribute('data-asset-id');
            const item = kind === 'estate' ? RealEstate.getSpec(id) : Property.getSpec(id);
            if (!item) return;
            const cost = kind === 'estate' ? RealEstate.getMarketPrice(item) : item.price;
            const progress = cost > 0 ? Utils.clamp(state.player.balance / cost * 100, 0, 100) : 0;
            const missing = Math.max(0, cost - state.player.balance);
            const locked = state.player.level < item.reqLevel;
            const label = goal.querySelector('[data-goal-label]');
            const track = goal.querySelector('[role="progressbar"]');
            const fill = goal.querySelector('.asset-goal-fill');
            if (label) label.textContent = locked ? `Откроется на уровне ${item.reqLevel}` : missing > 0 ? `Не хватает ${Utils.fmtCost(missing)}` : 'Можно приобрести';
            if (track) track.setAttribute('aria-valuenow', String(Math.round(progress)));
            if (fill) {
              fill.style.width = `${progress}%`;
              fill.classList.toggle('ready', missing <= 0 && !locked);
            }
          });
        },

        renderRealEstate() {
          const ownedIds = Object.keys(state.realEstate.owned);
          const totalVal = RealEstate.getTotalValue();
          const pb = Economy.getPassiveBreakdown();
          const idxPct = (state.realEstate.index - 1) * 100;
          const res = RealEstate.getResidence();
          const list = CATALOG.REAL_ESTATE.filter((item) => {
            if (ui.estateFilter === 'res') return item.type === 'res';
            if (ui.estateFilter === 'com') return item.type === 'com';
            if (ui.estateFilter === 'owned') return Boolean(state.realEstate.owned[item.id]);
            return true;
          });

          return `
            <div class="section-head">
              <div>
                <h1 class="section-title">Недвижимость</h1>
                <p class="section-subtitle">Покупайте жилые и коммерческие объекты, делайте реновацию, сдавайте в аренду или назначайте личной резиденцией для семьи.</p>
                <p class="asset-note">Фотографии иллюстрируют игровые объекты.</p>
              </div>
              <div class="section-actions">
                <div class="seg-group wrap">
                  <button type="button" class="seg-btn ${ui.estateFilter === 'all' ? 'active' : ''}" data-action="estate-filter" data-filter="all">Все (${CATALOG.REAL_ESTATE.length})</button>
                  <button type="button" class="seg-btn ${ui.estateFilter === 'res' ? 'active' : ''}" data-action="estate-filter" data-filter="res">Жилая</button>
                  <button type="button" class="seg-btn ${ui.estateFilter === 'com' ? 'active' : ''}" data-action="estate-filter" data-filter="com">Коммерческая</button>
                  <button type="button" class="seg-btn ${ui.estateFilter === 'owned' ? 'active' : ''}" data-action="estate-filter" data-filter="owned">Мои (${ownedIds.length})</button>
                </div>
              </div>
            </div>

            <div class="stats-grid">
              <div class="stat-box"><div class="stat-box-label">Стоимость портфеля</div><div class="stat-box-value text-gold" id="re-total-val">${Utils.fmtCost(totalVal)}</div><div class="stat-box-hint">Объектов: ${ownedIds.length} / ${CATALOG.REAL_ESTATE.length}</div></div>
              <div class="stat-box"><div class="stat-box-label">Арендный доход</div><div class="stat-box-value text-pos">+${Utils.fmtCost(pb.rentIncome)}/с</div><div class="stat-box-hint">Множ. ×${pb.rentMult.toFixed(2)} · Содерж. −${Utils.fmtCost(pb.estateUpkeep)}/с</div></div>
              <div class="stat-box"><div class="stat-box-label">Индекс рынка</div><div class="stat-box-value ${idxPct >= 0 ? 'text-pos' : 'text-neg'}" id="re-index-val">${(state.realEstate.index * 100).toFixed(1)}</div><div class="stat-box-hint" id="re-index-chg">${Utils.fmtPct(idxPct)} от базы</div></div>
              <div class="stat-box"><div class="stat-box-label">Личная резиденция</div><div class="stat-box-value" style="font-family:var(--font-sans);font-size:14.5px;">${res ? Utils.escapeHtml(res.name) : 'Аренда'}</div><div class="stat-box-hint">Престиж: +${Utils.fmtGrouped(RealEstate.getPrestige(), 0)} ★</div></div>
            </div>

            ${Render.assetGoalBanner()}

            ${list.length ? `
              <div class="cards-grid">
                ${list.map((item, idx) => {
                  const rec = state.realEstate.owned[item.id];
                  const isOwned = Boolean(rec);
                  const isRes = state.realEstate.residenceId === item.id;
                  const locked = !isOwned && state.player.level < item.reqLevel;
                  const marketPrice = RealEstate.getMarketPrice(item);
                  const ownedVal = isOwned ? RealEstate.getOwnedValue(item, rec) : 0;
                  const sellVal = isOwned ? RealEstate.getSellValue(item, rec) : 0;
                  const reno = isOwned ? rec.reno : 0;
                  const renoMax = reno >= CONFIG.MAX_ESTATE_RENO;
                  const renoCost = isOwned && !renoMax ? RealEstate.getRenoCost(item, rec) : 0;
                  const rentEff = (isOwned ? item.rent * (1 + reno * 0.28) : item.rent) * pb.rentMult;
                  const upkeep = item.upkeep * (1 + reno * 0.12);
                  const pips = Array.from({ length: CONFIG.MAX_ESTATE_RENO }, (_, i) => `<span class="tier-pip ${i < reno ? 'on' : ''}"></span>`).join('');
                  return `
                    <article class="item-card asset-card ${isOwned ? 'owned' : ''} ${locked ? 'locked' : ''} ${state.prefs.assetGoal?.kind === 'estate' && state.prefs.assetGoal.id === item.id ? 'asset-card-target' : ''}" data-asset-card="estate" data-asset-id="${item.id}">
                      ${Render.assetImage(item, item.type === 'res' ? ICONS.realestate : ICONS.companies, {
                        idx,
                        chip: item.location,
                        pill: isRes ? 'Мой дом' : (isOwned ? 'В аренде' : ''),
                        pillTone: isRes ? 'pos' : 'gold',
                        previewKind: 'estate'
                      })}
                      <div class="item-card-head">
                        <div class="item-card-head-left">
                          <div style="min-width:0;">
                            <div class="item-card-kicker">${item.type === 'res' ? 'Жилая' : 'Коммерческая'} · ${Utils.escapeHtml(item.location)}</div>
                            <div class="item-card-title">${Utils.escapeHtml(item.name)}</div>
                            <div class="item-card-desc">${Utils.escapeHtml(item.desc)}</div>
                          </div>
                        </div>
                        ${!isOwned ? `<span class="pill pill-neu">Ур. ${item.reqLevel}</span>` : ''}
                      </div>

                      <div class="item-metrics">
                        <div class="item-metric-row">
                          <span>${isOwned ? 'Оценка / продажа' : 'Рыночная цена'}</span>
                          <span class="text-gold">${isOwned ? `${Utils.fmtCost(ownedVal)} / ${Utils.fmtCost(sellVal)}` : Utils.fmtCost(marketPrice)}</span>
                        </div>
                        <div class="item-metric-row">
                          <span>Аренда</span>
                          <span class="${isRes ? 'text-muted' : 'text-pos'}">${isRes ? 'Проживание (0/с)' : `+${Utils.fmtCost(rentEff)}/с`}</span>
                        </div>
                        <div class="item-metric-row"><span>Содержание</span><span class="text-neg">−${Utils.fmtCost(upkeep)}/с</span></div>
                        <div class="item-metric-row"><span>Престиж</span><span>+${Math.floor(item.prestige * (1 + reno * 0.15) * (isRes ? 1.25 : 1))} ★</span></div>
                        ${item.type === 'res' ? `<div class="item-metric-row"><span>Для семьи</span><span>до ${item.childCap} дет. · мин. ${item.happyFloor}%</span></div>` : ''}
                        ${isOwned ? `<div class="item-metric-row"><span>Реновация (${reno}/${CONFIG.MAX_ESTATE_RENO})</span><span class="tier-pips">${pips}</span></div>` : ''}
                      </div>

                      ${!isOwned ? Render.assetGoal('estate', item, marketPrice) : ''}
                      <div class="item-card-foot col">
                        ${!isOwned ? `
                          <button type="button" class="btn btn-gold-outline btn-block" data-action="buy-estate" data-id="${item.id}" ${locked || state.player.balance < marketPrice - 1e-9 ? 'disabled' : ''}>
                            ${locked ? `Откроется на уровне ${item.reqLevel}` : `Купить · ${Utils.fmtCost(marketPrice)}`}
                          </button>
                        ` : `
                          <button type="button" class="btn ${renoMax ? 'btn-ghost' : 'btn-gold-outline'} btn-block btn-sm" data-action="reno-estate" data-id="${item.id}" ${renoMax || state.player.balance < renoCost - 1e-9 ? 'disabled' : ''}>
                            ${renoMax ? 'Максимальная реновация' : `Реновация (+28% аренды) · ${Utils.fmtCost(renoCost)}`}
                          </button>
                          <div class="btn-row">
                            ${item.type === 'res' ? `<button type="button" class="btn btn-ghost btn-sm" data-action="toggle-residence" data-id="${item.id}">${isRes ? 'Сдать в аренду' : 'Жить здесь'}</button>` : ''}
                            <button type="button" class="btn btn-danger-outline btn-sm" data-action="sell-estate" data-id="${item.id}">Продать · ${Utils.fmtCost(sellVal)}</button>
                          </div>
                        `}
                      </div>
                    </article>
                  `;
                }).join('')}
              </div>
            ` : `<div class="panel"><div class="empty-state"><div class="empty-icon">${ICONS.realestate}</div><div class="empty-title">Объектов в этой категории нет</div><div class="empty-desc">Приобретите первую недвижимость, чтобы получать арендный доход и открыть семейную резиденцию.</div></div></div>`}
          `;
        },

        renderProperty() {
          const ownedCount = Object.keys(state.property).length;
          const totalVal = Property.getTotalValue();
          const upkeep = Property.getUpkeep();
          const pr = Property.getPrestige();
          const catMeta = {
            watches: { label: 'Часы и ценности', icon: ICONS.watch },
            cars: { label: 'Автомобили', icon: ICONS.car },
            aviation: { label: 'Авиация и яхты', icon: ICONS.jet },
            art: { label: 'Искусство', icon: ICONS.art }
          };
          const list = CATALOG.PROPERTY.filter((item) => {
            if (ui.propFilter === 'owned') return Boolean(state.property[item.id]);
            if (ui.propFilter !== 'all') return item.cat === ui.propFilter;
            return true;
          });

          return `
            <div class="section-head">
              <div>
                <h1 class="section-title">Имущество и коллекции</h1>
                <p class="section-subtitle">Статусные активы повышают престиж, открывают доступ к элитным фондам и дают постоянные бонусы. Коллекционные предметы растут в цене.</p>
                <p class="asset-note">Фотографии иллюстрируют игровые предметы.</p>
              </div>
              <div class="section-actions">
                <div class="seg-group wrap">
                  <button type="button" class="seg-btn ${ui.propFilter === 'all' ? 'active' : ''}" data-action="prop-filter" data-filter="all">Все (${CATALOG.PROPERTY.length})</button>
                  <button type="button" class="seg-btn ${ui.propFilter === 'watches' ? 'active' : ''}" data-action="prop-filter" data-filter="watches">Ценности</button>
                  <button type="button" class="seg-btn ${ui.propFilter === 'cars' ? 'active' : ''}" data-action="prop-filter" data-filter="cars">Авто</button>
                  <button type="button" class="seg-btn ${ui.propFilter === 'aviation' ? 'active' : ''}" data-action="prop-filter" data-filter="aviation">Авиа / Яхты</button>
                  <button type="button" class="seg-btn ${ui.propFilter === 'art' ? 'active' : ''}" data-action="prop-filter" data-filter="art">Искусство</button>
                  <button type="button" class="seg-btn ${ui.propFilter === 'owned' ? 'active' : ''}" data-action="prop-filter" data-filter="owned">Моё (${ownedCount})</button>
                </div>
              </div>
            </div>

            <div class="stats-grid">
              <div class="stat-box"><div class="stat-box-label">Оценка имущества</div><div class="stat-box-value text-gold" id="prop-total-val">${Utils.fmtCost(totalVal)}</div><div class="stat-box-hint">Предметов: ${ownedCount} / ${CATALOG.PROPERTY.length}</div></div>
              <div class="stat-box"><div class="stat-box-label">Престиж коллекции</div><div class="stat-box-value">+${Utils.fmtGrouped(pr, 0)} ★</div><div class="stat-box-hint">Всего: ${Utils.fmtGrouped(Economy.getPrestige(), 0)} ★</div></div>
              <div class="stat-box"><div class="stat-box-label">Бонус от престижа</div><div class="stat-box-value text-pos">+${(Economy.getPrestigeIncomeBonus() * 100).toFixed(1)}%</div><div class="stat-box-hint">К бизнес-доходу (макс. +120%)</div></div>
              <div class="stat-box"><div class="stat-box-label">Обслуживание</div><div class="stat-box-value ${upkeep > 0 ? 'text-neg' : ''}">−${Utils.fmtCost(upkeep)}/с</div><div class="stat-box-hint">Страховка и экипаж</div></div>
            </div>

            ${Render.assetGoalBanner()}

            ${list.length ? `
              <div class="cards-grid">
                ${list.map((item, idx) => {
                  const rec = state.property[item.id];
                  const isOwned = Boolean(rec);
                  const locked = !isOwned && state.player.level < item.reqLevel;
                  const meta = catMeta[item.cat] || { label: 'Актив', icon: ICONS.property };
                  const curVal = isOwned ? Property.getCurrentValue(item, rec) : 0;
                  const diffPct = isOwned ? ((curVal - rec.buyCost) / rec.buyCost) * 100 : 0;
                  return `
                    <article class="item-card asset-card ${isOwned ? 'owned' : ''} ${locked ? 'locked' : ''} ${state.prefs.assetGoal?.kind === 'property' && state.prefs.assetGoal.id === item.id ? 'asset-card-target' : ''}" data-asset-card="property" data-asset-id="${item.id}">
                      ${Render.assetImage(item, meta.icon, {
                        idx,
                        chip: meta.label,
                        pill: isOwned ? 'В коллекции' : (item.appreciates ? 'Рост цены' : ''),
                        pillTone: isOwned ? 'gold' : 'pos',
                        previewKind: 'property'
                      })}
                      <div class="item-card-head">
                        <div class="item-card-head-left">
                          <div style="min-width:0;">
                            <div class="item-card-kicker">${meta.label}${item.appreciates ? ' · Растёт в цене' : ''}</div>
                            <div class="item-card-title">${Utils.escapeHtml(item.name)}</div>
                            <div class="item-card-desc">${Utils.escapeHtml(item.desc)}</div>
                          </div>
                        </div>
                        ${!isOwned ? `<span class="pill pill-neu">Ур. ${item.reqLevel}</span>` : ''}
                      </div>
                      <div class="item-metrics">
                        <div class="item-metric-row">
                          <span>${isOwned ? 'Цена продажи' : 'Стоимость'}</span>
                          <span class="${isOwned ? (diffPct >= 0 ? 'text-pos' : 'text-sec') : 'text-gold'}">${isOwned ? `${Utils.fmtCost(curVal)} (${Utils.fmtPct(diffPct, true, 1)})` : Utils.fmtCost(item.price)}</span>
                        </div>
                        <div class="item-metric-row"><span>Престиж</span><span class="text-gold">+${Utils.fmtGrouped(item.prestige, 0)} ★</span></div>
                        <div class="item-metric-row"><span>Бонус</span><span class="text-pos">${Utils.escapeHtml(item.bonusLabel)}</span></div>
                        <div class="item-metric-row"><span>Содержание</span><span class="${item.upkeep ? 'text-neg' : 'text-muted'}">${item.upkeep ? `−${Utils.fmtCost(item.upkeep)}/с` : 'Нет'}</span></div>
                      </div>
                      ${!isOwned ? Render.assetGoal('property', item, item.price) : ''}
                      <div class="item-card-foot">
                        ${isOwned ? `
                          <button type="button" class="btn btn-danger-outline btn-block" data-action="sell-prop" data-id="${item.id}">Продать · ${Utils.fmtCost(curVal)}</button>
                        ` : `
                          <button type="button" class="btn btn-gold-outline btn-block" data-action="buy-prop" data-id="${item.id}" ${locked || state.player.balance < item.price - 1e-9 ? 'disabled' : ''}>
                            ${locked ? `Откроется на уровне ${item.reqLevel}` : `Приобрести · ${Utils.fmtCost(item.price)}`}
                          </button>
                        `}
                      </div>
                    </article>
                  `;
                }).join('')}
              </div>
            ` : `<div class="panel"><div class="empty-state"><div class="empty-icon">${ICONS.property}</div><div class="empty-title">Коллекция пока пуста</div><div class="empty-desc">Выберите предмет в каталоге, чтобы укрепить репутацию и получить постоянные бонусы.</div></div></div>`}
          `;
        },

        renderEducation() {
          const doneCount = state.education.completed.length;
          const act = state.education.active;
          const actCourse = act ? Education.getCourse(act.id) : null;
          const spd = Economy.getStudySpeedMultiplier();
          const b = Education.getBonuses();
          const list = CATALOG.EDUCATION.filter((c) => {
            if (ui.eduFilter === 'done') return Education.isCompleted(c.id);
            if (ui.eduFilter !== 'all') return c.cat === ui.eduFilter;
            return true;
          });
          const catNames = { finance: 'Финансы', business: 'Бизнес и право', tech: 'Технологии' };

          let activeHtml = '';
          if (act && actCourse) {
            const pct = Utils.clamp((1 - act.remainingSec / Math.max(1, act.totalSec)) * 100, 0, 100);
            const eta = act.remainingSec / Math.max(0.1, spd);
            const rushCost = Education.getRushCost(actCourse);
            activeHtml = `
              <section class="hero-panel liquid-glass">
                <div class="hero-panel-top">
                  <div class="item-card-head-left" style="align-items:center;">
                    <div class="media-thumb wide" style="border-color:var(--buy-border);">
                      ${ICONS.education}
                      ${EDU_IMAGES[actCourse.id] ? `<img data-fade-img src="${EDU_IMAGES[actCourse.id]}" alt="${Utils.escapeHtml(EDU_SCHOOLS[actCourse.id] || actCourse.name)}" loading="eager" decoding="async" referrerpolicy="no-referrer">` : ''}
                    </div>
                    <div>
                      <div class="item-card-kicker">Идёт обучение · ${Utils.escapeHtml(EDU_SCHOOLS[actCourse.id] || actCourse.degree)}</div>
                      <div style="font-size:16px;font-weight:700;">${Utils.escapeHtml(actCourse.name)}</div>
                      <div class="text-sec" style="font-size:12.5px;margin-top:2px;">Награда: <span class="text-pos">${Utils.escapeHtml(actCourse.bonusLabel)}</span> · +${actCourse.prestige} ★ · +${actCourse.xp} XP</div>
                    </div>
                  </div>
                  <div class="hero-actions">
                    <button type="button" class="btn btn-gold btn-sm" id="edu-rush-btn" data-action="rush-edu" ${state.player.balance < rushCost - 1e-9 ? 'disabled' : ''}>Интенсив · ${Utils.fmtCost(rushCost)}</button>
                    <button type="button" class="btn btn-danger-outline btn-sm" data-action="cancel-edu">Прервать (50%)</button>
                  </div>
                </div>
                <div style="display:flex;justify-content:space-between;font-size:12px;">
                  <span class="text-sec">Прогресс программы (скорость ×${spd.toFixed(2)})</span>
                  <span class="mono text-gold" id="edu-active-text">${Math.round(pct)}% · осталось ${Utils.fmtDuration(eta)}</span>
                </div>
                <div class="progress-track thick"><div class="progress-fill pos" id="edu-active-fill" style="width:${pct.toFixed(1)}%"></div></div>
              </section>
            `;
          }

          return `
            <div class="section-head">
              <div>
                <h1 class="section-title">Обучение и дипломы</h1>
                <p class="section-subtitle">Получайте сертификаты и академические степени — они дают постоянные бонусы и открывают элитные компании, фонды и саммиты.</p>
                <p class="asset-note">Фотографии иллюстрируют учебные заведения.</p>
              </div>
              <div class="section-actions">
                <div class="seg-group wrap">
                  <button type="button" class="seg-btn ${ui.eduFilter === 'all' ? 'active' : ''}" data-action="edu-filter" data-filter="all">Все</button>
                  <button type="button" class="seg-btn ${ui.eduFilter === 'finance' ? 'active' : ''}" data-action="edu-filter" data-filter="finance">Финансы</button>
                  <button type="button" class="seg-btn ${ui.eduFilter === 'business' ? 'active' : ''}" data-action="edu-filter" data-filter="business">Бизнес</button>
                  <button type="button" class="seg-btn ${ui.eduFilter === 'tech' ? 'active' : ''}" data-action="edu-filter" data-filter="tech">Технологии</button>
                  <button type="button" class="seg-btn ${ui.eduFilter === 'done' ? 'active' : ''}" data-action="edu-filter" data-filter="done">Дипломы (${doneCount})</button>
                </div>
              </div>
            </div>

            <div class="stats-grid">
              <div class="stat-box"><div class="stat-box-label">Получено дипломов</div><div class="stat-box-value text-gold">${doneCount} / ${CATALOG.EDUCATION.length}</div><div class="stat-box-hint">Престиж: +${Utils.fmtGrouped(Education.getPrestige(), 0)} ★</div></div>
              <div class="stat-box"><div class="stat-box-label">Скорость обучения</div><div class="stat-box-value">×${spd.toFixed(2)}</div><div class="stat-box-hint">Ускоряется в «Улучшениях»</div></div>
              <div class="stat-box"><div class="stat-box-label">К компаниям / доходу</div><div class="stat-box-value text-pos">+${Math.round(b.companyMult * 100)}% / +${Math.round(b.passiveMult * 100)}%</div><div class="stat-box-hint">Аренда: +${Math.round(b.rentMult * 100)}%</div></div>
              <div class="stat-box"><div class="stat-box-label">Скидки от дипломов</div><div class="stat-box-value">−${(b.taxRed * 100).toFixed(1)} п.п.</div><div class="stat-box-hint">Налог · комиссия −${Math.round(b.feeRed * 100)}%</div></div>
            </div>

            ${activeHtml}

            ${list.length ? `
              <div class="cards-grid">
                ${list.map((c, idx) => {
                  const done = Education.isCompleted(c.id);
                  const isCur = act && act.id === c.id;
                  const el = Education.checkEligibility(c);
                  const pre = c.reqEdu ? Education.getCourse(c.reqEdu) : null;
                  const effDur = c.durationSec / Math.max(0.1, spd);
                  const canStart = !done && !isCur && el.ok && state.player.balance >= c.cost - 1e-9;
                  const school = EDU_SCHOOLS[c.id] || 'Академия';
                  return `
                    <article class="item-card asset-card ${done || isCur ? 'owned' : ''} ${!done && !isCur && !el.ok ? 'locked' : ''}">
                      ${Render.assetImage(c, done ? ICONS.award : ICONS.education, {
                        src: EDU_IMAGES[c.id],
                        variant: 'edu',
                        idx,
                        w: 640,
                        h: 352,
                        chip: school,
                        pill: done ? 'Диплом' : (isCur ? 'Идёт учёба' : c.degree),
                        pillTone: done ? 'pos' : (isCur ? 'gold' : '')
                      })}
                      <div class="item-card-head">
                        <div class="item-card-head-left">
                          <div style="min-width:0;">
                            <div class="item-card-kicker">${catNames[c.cat] || 'Курс'} · ${Utils.escapeHtml(school)}</div>
                            <div class="item-card-title">${Utils.escapeHtml(c.name)}</div>
                            <div class="item-card-desc">${Utils.escapeHtml(c.desc)}</div>
                          </div>
                        </div>
                        ${!done && !isCur ? `<span class="pill pill-neu">Ур. ${c.reqLevel}</span>` : ''}
                      </div>
                      <div class="item-metrics">
                        <div class="item-metric-row"><span>Постоянный бонус</span><span class="text-pos" style="text-align:right;">${Utils.escapeHtml(c.bonusLabel)}</span></div>
                        <div class="item-metric-row"><span>Престиж / опыт</span><span class="text-gold">+${c.prestige} ★ · +${c.xp} XP</span></div>
                        <div class="item-metric-row"><span>Длительность</span><span>${Utils.fmtDuration(effDur)}</span></div>
                        ${pre ? `<div class="item-metric-row"><span>База</span><span class="${Education.isCompleted(pre.id) ? 'text-pos' : 'text-warn'}" style="text-align:right;">${Utils.escapeHtml(pre.name)}</span></div>` : ''}
                      </div>
                      <div class="item-card-foot">
                        ${done
                          ? `<button type="button" class="btn btn-ghost btn-block" disabled>Диплом от ${Utils.fmtDateTime(Education.getCompletedAt(c.id))}</button>`
                          : isCur
                            ? `<button type="button" class="btn btn-gold-outline btn-block" disabled>Обучение в процессе...</button>`
                            : `<button type="button" class="btn btn-gold-outline btn-block" data-action="start-edu" data-id="${c.id}" ${!canStart ? 'disabled' : ''}>${!el.ok ? Utils.escapeHtml(el.reasons[0]) : `Поступить · ${Utils.fmtCost(c.cost)}`}</button>`}
                      </div>
                    </article>
                  `;
                }).join('')}
              </div>
            ` : `<div class="panel"><div class="empty-state"><div class="empty-icon">${ICONS.education}</div><div class="empty-title">Дипломов пока нет</div><div class="empty-desc">Завершите первую образовательную программу, чтобы она появилась в вашей коллекции.</div></div></div>`}
          `;
        },

        renderEvents() {
          const pr = Economy.getPrestige();
          return `
            <div class="section-head">
              <div>
                <h1 class="section-title">Мероприятия и нетворкинг</h1>
                <p class="section-subtitle">Посещайте форумы, аукционы и закрытые приёмы ради престижа, временных бонусов, контрактов и рыночных инсайдов.</p>
              </div>
            </div>

            <div class="stats-grid">
              <div class="stat-box"><div class="stat-box-label">Посещено событий</div><div class="stat-box-value">${state.stats.eventsAttended}</div><div class="stat-box-hint">За всю карьеру</div></div>
              <div class="stat-box"><div class="stat-box-label">Престиж со встреч</div><div class="stat-box-value text-gold">+${Utils.fmtGrouped(state.socialEvents.bonusPrestige, 0)} ★</div><div class="stat-box-hint">Всего: ${Utils.fmtGrouped(pr, 0)} ★</div></div>
              <div class="stat-box"><div class="stat-box-label">Активных эффектов</div><div class="stat-box-value text-pos">${state.buffs.length}</div><div class="stat-box-hint">Суммируются друг с другом</div></div>
              <div class="stat-box"><div class="stat-box-label">Бонус к доходу</div><div class="stat-box-value text-pos">+${Math.round(Economy.getBuffBonuses().passiveMult * 100)}%</div><div class="stat-box-hint">От текущих эффектов</div></div>
            </div>

            ${state.buffs.length ? `
              <div class="panel panel-gold">
                <div class="panel-head"><span class="panel-title">Активные эффекты</span><span class="pill pill-gold mono">${state.buffs.length}</span></div>
                <div class="panel-body tight" style="display:flex;gap:8px;flex-wrap:wrap;" id="ev-active-buffs">
                  ${state.buffs.map((b) => `<span class="pill pill-gold" style="padding:5px 10px;font-size:12px;">${Utils.escapeHtml(b.source)}: <strong>${Utils.escapeHtml(b.label)}</strong> · <span class="mono" data-buff-rem="${Utils.escapeHtml(b.id)}">${Utils.fmtDuration(b.remainingSec)}</span></span>`).join('')}
                </div>
              </div>
            ` : ''}

            <div class="cards-grid">
              ${CATALOG.EVENTS.map((ev) => {
                const el = SocialEvents.checkEligibility(ev);
                const lockedReq = state.player.level < ev.reqLevel || pr < ev.reqPrestige || (ev.reqEdu && !Education.isCompleted(ev.reqEdu));
                const canGo = el.ok && state.player.balance >= ev.cost - 1e-9;
                return `
                  <article class="item-card ${lockedReq ? 'locked' : ''}">
                    <div class="item-card-head">
                      <div class="item-card-head-left">
                        <div class="card-emblem">${ICONS.events}</div>
                        <div style="min-width:0;">
                          <div class="item-card-kicker">${Utils.escapeHtml(ev.cat)} · ${Utils.escapeHtml(ev.location)}</div>
                          <div class="item-card-title">${Utils.escapeHtml(ev.name)}</div>
                          <div class="item-card-desc">${Utils.escapeHtml(ev.desc)}</div>
                        </div>
                      </div>
                      <span class="pill ${el.cd > 0 ? 'pill-neu' : 'pill-gold'} mono">${el.cd > 0 ? 'Пауза' : `Ур. ${ev.reqLevel}`}</span>
                    </div>
                    <div class="item-metrics">
                      <div class="item-metric-row"><span>Эффект (${Utils.fmtDuration(ev.buff.durationSec)})</span><span class="text-pos" style="text-align:right;">${Utils.escapeHtml(ev.buff.label)}</span></div>
                      <div class="item-metric-row"><span>Награда</span><span class="text-gold">+${ev.prestige} ★ · +${ev.xp} XP</span></div>
                      <div class="item-metric-row"><span>Шанс сделки / инсайда</span><span>${Math.round(ev.dealChance * 100)}% / ${Math.round(ev.insightChance * 100)}%</span></div>
                      ${ev.reqPrestige > 0 || ev.reqEdu ? `<div class="item-metric-row"><span>Допуск</span><span class="${lockedReq ? 'text-warn' : 'text-sec'}">${ev.reqPrestige ? `${ev.reqPrestige} ★` : ''}${ev.reqEdu ? ` · ${Education.getCourse(ev.reqEdu)?.degree || ev.reqEdu}` : ''}</span></div>` : ''}
                    </div>
                    <div class="item-card-foot">
                      <button type="button" class="btn ${el.cd > 0 || lockedReq ? 'btn-ghost' : 'btn-gold-outline'} btn-block" data-action="attend-event" data-id="${ev.id}" ${!canGo ? 'disabled' : ''}>
                        ${el.cd > 0 ? `Доступно через ${Utils.fmtDuration(el.cd)}` : (lockedReq ? Utils.escapeHtml(el.reasons[0]) : `Посетить · ${Utils.fmtCost(ev.cost)}`)}
                      </button>
                    </div>
                  </article>
                `;
              }).join('')}
            </div>

            <div class="panel">
              <div class="panel-head"><span class="panel-title">Журнал посещений</span><span class="pill pill-neu mono">${state.socialEvents.log.length}</span></div>
              <div class="panel-body flush">
                ${state.socialEvents.log.length ? `
                  <div class="trades-list">
                    ${state.socialEvents.log.map((item) => `
                      <div class="trade-row">
                        <div class="trade-left">
                          <span class="pill ${item.tone === 'pos' ? 'pill-pos' : 'pill-gold'}">${item.tone === 'pos' ? 'УСПЕХ' : 'ВИЗИТ'}</span>
                          <div class="trade-main">
                            <div class="trade-title">${Utils.escapeHtml(item.name)}</div>
                            <div class="trade-sub" style="font-family:var(--font-sans);">${Utils.escapeHtml(item.outcome)}</div>
                          </div>
                        </div>
                        <div class="trade-right mono text-muted" style="font-size:11px;">${Utils.fmtDateTime(item.t)}</div>
                      </div>
                    `).join('')}
                  </div>
                ` : `<div class="empty-state"><div class="empty-title">Журнал пуст</div><div class="empty-desc">Посетите любое мероприятие выше — здесь будут сохраняться итоги встреч, контракты и инсайды.</div></div>`}
              </div>
            </div>
          `;
        },

        renderFamily() {
          const fm = state.family;
          const res = Family.getResidenceInfo();
          const famBon = Family.getBonuses();
          const upkeep = Family.getUpkeep();
          const heirsInc = Family.getHeirsIncome();
          const pr = Economy.getPrestige();
          const ownedResList = CATALOG.REAL_ESTATE.filter((x) => x.type === 'res' && state.realEstate.owned[x.id]);
          const singleText = Account.singleLabel(state.account?.gender);
          const statusLabel = fm.status === 'married' ? `В браке${fm.surname ? ` · ${fm.surname}` : ''}` : (fm.status === 'dating' ? 'В отношениях' : singleText);
          const fCount = CATALOG.PARTNERS.filter((p) => p.gender === 'female').length;
          const mCount = CATALOG.PARTNERS.filter((p) => p.gender === 'male').length;
          const visiblePartners = CATALOG.PARTNERS.filter((p) => {
            if (ui.partnerFilter !== 'all' && p.gender !== ui.partnerFilter) return false;
            if (ui.partnerOnlyAvail && (state.player.level < p.reqLevel || pr < p.reqPrestige)) return false;
            return true;
          });

          const childrenSection = (fm.status === 'married' || fm.children.length > 0) ? `
            <div class="panel">
              <div class="panel-head">
                <span class="panel-title">Дети и наследники <span class="pill pill-gold mono">${fm.children.length} / ${res.childCap}</span></span>
                ${fm.status === 'married' ? `
                  <button type="button" class="btn btn-gold btn-sm" data-action="open-add-child" ${fm.children.length >= res.childCap ? 'disabled' : ''}>
                    + Пополнение · ${Utils.fmtCost(Family.getNextChildCost())}
                  </button>
                ` : ''}
              </div>
              <div class="panel-body">
                ${fm.children.length ? `
                  <div class="cards-grid">
                    ${fm.children.map((ch) => {
                      const st = CATALOG.CHILD_STAGES[ch.stage] || CATALOG.CHILD_STAGES[0];
                      const next = CATALOG.CHILD_STAGES[ch.stage + 1] || null;
                      const pips = CATALOG.CHILD_STAGES.map((_, i) => `<span class="tier-pip ${i <= ch.stage ? 'pos' : ''}"></span>`).join('');
                      return `
                        <article class="item-card owned">
                          <div class="item-card-head">
                            <div class="item-card-head-left" style="align-items:center;">
                              <div class="card-emblem pos">${Utils.escapeHtml(ch.name.charAt(0).toUpperCase())}</div>
                              <div>
                                <div class="item-card-title">${Utils.escapeHtml(ch.name)}</div>
                                <div class="item-card-kicker" style="margin-top:2px;">${Utils.escapeHtml(st.name)}</div>
                              </div>
                            </div>
                            <span class="tier-pips">${pips}</span>
                          </div>
                          <div class="item-metrics">
                            <div class="item-metric-row"><span>Бонус династии</span><span class="text-pos">+${Math.round(st.xpMult * 100)}% XP${st.companyMult ? `, +${Math.round(st.companyMult * 100)}% комп.` : ''}</span></div>
                            <div class="item-metric-row"><span>Престиж</span><span class="text-gold">+${st.prestige} ★</span></div>
                            <div class="item-metric-row"><span>${st.income > 0 ? 'Вклад / расходы' : 'Содержание'}</span><span class="${st.income > st.upkeep ? 'text-pos' : 'text-neg'}">${st.income > 0 ? `+${Utils.fmtCost(st.income)}/с` : ''}${st.upkeep > 0 ? `${st.income > 0 ? ' · ' : ''}−${Utils.fmtCost(st.upkeep)}/с` : ''}</span></div>
                          </div>
                          <div class="item-card-foot">
                            ${next ? `
                              <button type="button" class="btn btn-gold-outline btn-block btn-sm" data-action="upgrade-child" data-id="${Utils.escapeHtml(ch.id)}" ${state.player.balance < st.nextCost - 1e-9 ? 'disabled' : ''}>
                                ${Utils.escapeHtml(next.name)} · ${Utils.fmtCost(st.nextCost)}
                              </button>
                            ` : `<button type="button" class="btn btn-ghost btn-block btn-sm" disabled>Высшая ступень династии</button>`}
                          </div>
                        </article>
                      `;
                    }).join('')}
                  </div>
                ` : `<div class="empty-state" style="padding:20px;"><div class="empty-title">В семье пока нет детей</div><div class="empty-desc">Каждый ребёнок даёт налоговый вычет (−0.5 п.п.), престиж и может вырасти до наследника вашей империи. Текущий дом вмещает: ${res.childCap}.</div></div>`}
              </div>
            </div>
          ` : '';

          return `
            <div class="section-head">
              <div>
                <h1 class="section-title">Семья и династия</h1>
                <p class="section-subtitle">Постройте отношения, сыграйте свадьбу, выберите семейную резиденцию и воспитайте наследников. Все персонажи вымышленные.</p>
                <p class="asset-note">Портреты вымышленных персонажей иллюстративные.</p>
              </div>
              ${fm.status === 'single' ? `
                <div class="section-actions">
                  <div class="seg-group wrap">
                    <button type="button" class="seg-btn ${ui.partnerFilter === 'all' ? 'active' : ''}" data-action="partner-filter" data-filter="all">Все (${CATALOG.PARTNERS.length})</button>
                    <button type="button" class="seg-btn ${ui.partnerFilter === 'female' ? 'active' : ''}" data-action="partner-filter" data-filter="female">Женщины (${fCount})</button>
                    <button type="button" class="seg-btn ${ui.partnerFilter === 'male' ? 'active' : ''}" data-action="partner-filter" data-filter="male">Мужчины (${mCount})</button>
                  </div>
                  <button type="button" class="btn ${ui.partnerOnlyAvail ? 'btn-info' : 'btn-ghost'} btn-sm" data-action="partner-avail" aria-pressed="${ui.partnerOnlyAvail}">Только доступные</button>
                  <button type="button" class="btn btn-gold-outline btn-sm" data-action="open-custom-partner">+ Свой партнёр</button>
                </div>
              ` : ''}
            </div>

            <div class="stats-grid">
              <div class="stat-box"><div class="stat-box-label">Статус</div><div class="stat-box-value" style="font-family:var(--font-sans);font-size:15px;">${Utils.escapeHtml(statusLabel)}</div><div class="stat-box-hint">${fm.status === 'single' ? 'Выберите партнёра' : `Гармония: ${Math.round(fm.harmony)}%`}</div></div>
              <div class="stat-box"><div class="stat-box-label">Налоговый вычет</div><div class="stat-box-value text-pos">−${(famBon.taxRed * 100).toFixed(1)} п.п.</div><div class="stat-box-hint">Брак, партнёр и дети</div></div>
              <div class="stat-box"><div class="stat-box-label">Семейный бюджет</div><div class="stat-box-value ${heirsInc - upkeep >= 0 ? 'text-pos' : 'text-neg'}">${heirsInc - upkeep >= 0 ? '+' : '−'}${Utils.fmtCost(Math.abs(heirsInc - upkeep))}/с</div><div class="stat-box-hint">Расходы: −${Utils.fmtCost(upkeep)}/с</div></div>
              <div class="stat-box"><div class="stat-box-label">Престиж династии</div><div class="stat-box-value text-gold">+${Utils.fmtGrouped(Family.getPrestige(), 0)} ★</div><div class="stat-box-hint">Дом: ${Utils.escapeHtml(res.name)}</div></div>
            </div>

            ${fm.status === 'single' ? `
              <div class="cards-grid">
                ${visiblePartners.map((p, idx) => {
                  const locked = state.player.level < p.reqLevel || pr < p.reqPrestige;
                  return `
                    <article class="item-card asset-card ${locked ? 'locked' : ''}">
                      ${Render.assetImage(p, `<span style="font-family:var(--font-display);font-size:32px;">${Utils.escapeHtml(p.name.charAt(0))}</span>`, {
                        src: PARTNER_IMAGES[p.id],
                        variant: 'partner',
                        idx,
                        w: 480,
                        h: 560,
                        chip: p.role,
                        pill: locked ? `Ур.${p.reqLevel} · ${p.reqPrestige}★` : 'Доступно',
                        pillTone: locked ? '' : 'gold'
                      })}
                      <div class="item-card-head">
                        <div style="min-width:0;">
                          <div class="item-card-kicker">${Utils.escapeHtml(p.city || 'Международный')}${p.age ? ` · ${Staff.fmtYears(p.age)}` : ''}</div>
                          <div class="item-card-title">${Utils.escapeHtml(p.name)}</div>
                        </div>
                        ${p.trait ? `<span class="know-chip trait">${Utils.escapeHtml(p.trait)}</span>` : ''}
                      </div>
                      <div class="item-card-desc">${Utils.escapeHtml(p.desc)}</div>
                      <div class="item-metrics">
                        <div class="item-metric-row"><span>Бонус в браке</span><span class="text-pos" style="text-align:right;">${Utils.escapeHtml(p.bonusLabel)}</span></div>
                        <div class="item-metric-row"><span>Семейные расходы</span><span class="text-neg">−${Utils.fmtCost(p.upkeep)}/с</span></div>
                      </div>
                      <div class="item-card-foot">
                        <button type="button" class="btn btn-gold-outline btn-block" data-action="start-dating" data-id="${p.id}" ${locked ? 'disabled' : ''}>
                          ${locked ? `Нужно: Ур. ${p.reqLevel}, ${p.reqPrestige} ★` : 'Начать отношения'}
                        </button>
                      </div>
                    </article>
                  `;
                }).join('')}
              </div>
            ` : `
              <div class="two-col-grid">
                <section class="hero-panel liquid-glass">
                  <div class="hero-panel-top">
                    <div class="item-card-head-left" style="align-items:center;">
                      <div class="media-thumb">
                        ${Utils.escapeHtml(fm.partner.name.charAt(0).toUpperCase())}
                        ${PARTNER_THUMBS[fm.partner.id] ? `<img data-fade-img src="${PARTNER_THUMBS[fm.partner.id]}" alt="${Utils.escapeHtml(fm.partner.name)}" loading="eager" decoding="async" referrerpolicy="no-referrer">` : ''}
                      </div>
                      <div>
                        <div class="item-card-kicker">${fm.status === 'married' ? `Супруг(а) · Семья ${Utils.escapeHtml(fm.surname)}` : 'В отношениях'} · ${Utils.escapeHtml(fm.partner.role)}</div>
                        <div style="font-size:17px;font-weight:700;">${Utils.escapeHtml(fm.partner.name)}</div>
                        <div class="text-sec" style="font-size:12px;">Бонус: <span class="text-pos">${Utils.escapeHtml(fm.partner.bonusLabel)}</span> (активно ${Math.round(Family.getHarmonyFactor() * 100)}%)</div>
                      </div>
                    </div>
                    <div class="hero-actions">
                      ${fm.status === 'dating' ? `
                        <button type="button" class="btn btn-gold btn-sm" data-action="open-wedding" ${fm.harmony < 70 ? 'disabled' : ''} title="Требуется гармония не ниже 70%">
                          ${fm.harmony < 70 ? `Свадьба (нужно 70%)` : 'Сыграть свадьбу'}
                        </button>
                        <button type="button" class="btn btn-danger-outline btn-sm" data-action="break-up">Расстаться</button>
                      ` : `
                        <button type="button" class="btn btn-danger-outline btn-sm" data-action="request-divorce">Развод</button>
                      `}
                    </div>
                  </div>

                  <div>
                    <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:5px;">
                      <span class="text-sec">Гармония и счастье (мин. от дома: ${res.happyFloor}%)</span>
                      <span class="mono ${fm.harmony >= 70 ? 'text-pos' : (fm.harmony >= 45 ? 'text-gold' : 'text-neg')}" id="fam-harmony-val">${Math.round(fm.harmony)}%</span>
                    </div>
                    <div class="progress-track thick">
                      <div class="progress-fill ${fm.harmony >= 70 ? 'pos' : (fm.harmony >= 45 ? 'warn' : 'neg')}" id="fam-harmony-fill" style="width:${Utils.clamp(fm.harmony, 0, 100)}%"></div>
                    </div>
                  </div>

                  <div class="action-tile-grid">
                    ${CATALOG.FAMILY_ACTIONS.filter((a) => !a.marriedOnly || fm.status === 'married').map((a) => {
                      const onCd = a.cooldown && fm.freeDateCd > 0;
                      const disabled = onCd || (a.cost > 0 && state.player.balance < a.cost - 1e-9);
                      return `
                        <button type="button" class="action-tile" data-action="family-act" data-id="${a.id}" ${disabled ? 'disabled' : ''}>
                          <div>
                            <div class="action-tile-title">${Utils.escapeHtml(a.name)}</div>
                            <div class="action-tile-sub">+${a.harmony}% гармонии${a.prestige ? ` · +${a.prestige} ★` : ''}${a.buff ? ' · бафф' : ''}</div>
                          </div>
                          <div class="action-tile-cost" ${a.cooldown ? 'id="fam-free-cd"' : ''}>
                            ${onCd ? `Через ${Utils.fmtDuration(fm.freeDateCd)}` : (a.cost === 0 ? 'Бесплатно' : Utils.fmtCost(a.cost))}
                          </div>
                        </button>
                      `;
                    }).join('')}
                  </div>
                </section>

                <section class="panel">
                  <div class="panel-head">
                    <span class="panel-title">Семейная резиденция</span>
                    <button type="button" class="btn btn-ghost btn-sm" data-nav="realestate">Каталог</button>
                  </div>
                  <div class="panel-body" style="display:flex;flex-direction:column;gap:13px;">
                    ${res.isOwned && ASSET_IMAGES[res.id] ? `
                      <div class="residence-preview" style="cursor:zoom-in;" data-action="preview-asset" data-kind="estate" data-id="${Utils.escapeHtml(res.id)}">
                        <img data-fade-img src="${ASSET_IMAGES[res.id]}" ${ASSET_FALLBACKS[res.id] ? `data-fallback-src="${ASSET_FALLBACKS[res.id]}"` : ''} alt="${Utils.escapeHtml(res.name)}" loading="eager" decoding="async" referrerpolicy="no-referrer">
                      </div>
                    ` : ''}
                    <div class="item-metrics">
                      <div class="item-metric-row"><span>Текущий дом</span><span class="text-gold">${Utils.escapeHtml(res.name)}</span></div>
                      <div class="item-metric-row"><span>Вместимость (дети)</span><span>${fm.children.length} / ${res.childCap}</span></div>
                      <div class="item-metric-row"><span>Мин. уровень счастья</span><span class="text-pos">${res.happyFloor}%</span></div>
                      ${fm.status === 'married' ? `<div class="item-metric-row"><span>Бонус гармонии (≥80%)</span><span class="${fm.harmony >= 80 ? 'text-pos' : 'text-muted'}">${fm.harmony >= 80 ? '+5% к доходу активно' : 'Неактивно'}</span></div>` : ''}
                    </div>
                    ${ownedResList.length ? `
                      <div class="field">
                        <label class="field-label" for="fam-residence-select">Выбрать из вашей недвижимости</label>
                        <select class="select" id="fam-residence-select">
                          <option value="">Арендованное жильё (все объекты сдаются)</option>
                          ${ownedResList.map((r) => `<option value="${r.id}" ${state.realEstate.residenceId === r.id ? 'selected' : ''}>${Utils.escapeHtml(r.name)} (до ${r.childCap} дет.)</option>`).join('')}
                        </select>
                      </div>
                    ` : `<div class="notice">Купите жилой объект в разделе «Недвижимость», чтобы переселить семью, поднять минимальное счастье и увеличить число детей.</div>`}
                  </div>
                </section>
              </div>
            `}

            ${childrenSection}
          `;
        },

        renderTaxes() {
          const tb = Economy.getTaxBreakdown();
          const rate = tb.effective;
          const bracket = Economy.getTaxBracket();
          const due = state.taxes.accrued;
          const canPay = due >= 0.01 && state.player.balance >= due - 1e-9;
          const cloudTaxActive = Boolean(window.AurumCloud?.snapshot?.().user);

          return `
            <div class="section-head">
              <div>
                <h1 class="section-title">Налоги</h1>
                <p class="section-subtitle">Налог начисляется с прибыли от сделок, продажи недвижимости/коллекций и пассивного дохода. Период — 3 минуты.</p>
              </div>
            </div>

            ${state.taxes.overdue ? `<div class="notice danger">Зафиксирована просрочка налогового периода. Начислена пеня +15%, а пассивный доход снижен на 18% до полного погашения.</div>` : ''}

            <div class="stats-grid">
              <div class="stat-box"><div class="stat-box-label">Эффективная ставка</div><div class="stat-box-value text-gold" id="tax-rate-val">${(rate * 100).toFixed(1)}%</div><div class="stat-box-hint">База: ${(bracket.rate * 100).toFixed(0)}%</div></div>
              <div class="stat-box"><div class="stat-box-label">К оплате</div><div class="stat-box-value ${due > 0 ? (state.taxes.overdue ? 'text-neg' : 'text-warn') : ''}" id="tax-due-val">${Utils.fmtMoney(due)}</div><div class="stat-box-hint">${state.taxes.overdue ? 'Есть просрочка' : 'Текущий период'}</div></div>
              <div class="stat-box"><div class="stat-box-label">До конца периода</div><div class="stat-box-value" id="tax-timer-val">${Utils.fmtDuration(state.taxes.nextCycleSec)}</div><div class="stat-box-hint">${state.taxes.autoPay ? 'Включена автооплата' : 'Ручная оплата'}</div></div>
              <div class="stat-box"><div class="stat-box-label">Всего уплачено</div><div class="stat-box-value">${Utils.fmtMoney(state.taxes.totalPaid)}</div><div class="stat-box-hint">За всё время</div></div>
            </div>

            <div class="tax-grid">
              <div class="panel">
                <div class="panel-head"><span class="panel-title">Текущее начисление</span></div>
                <div class="panel-body" style="display:flex;flex-direction:column;gap:12px;">
                  <div class="item-metrics">
                    <div class="item-metric-row"><span>С прибыли от торговли</span><span id="tax-from-trade">${Utils.fmtMoney(state.taxes.fromTrading)}</span></div>
                    <div class="item-metric-row"><span>С пассивного дохода</span><span id="tax-from-passive">${Utils.fmtMoney(state.taxes.fromPassive)}</span></div>
                    <div class="item-metric-row"><span>С продажи активов</span><span id="tax-from-assets">${Utils.fmtMoney(state.taxes.fromAssets || 0)}</span></div>
                    <div class="item-metric-row"><span>Пени за просрочку</span><span class="${state.taxes.penalties > 0 ? 'text-neg' : ''}" id="tax-penalties">${Utils.fmtMoney(state.taxes.penalties)}</span></div>
                    <div class="item-metric-row" style="border-top:1px solid var(--border-subtle);padding-top:6px;margin-top:2px;"><span style="color:var(--text-primary);font-weight:700;">Итого к оплате</span><span id="tax-total-row" style="color:var(--gold);">${Utils.fmtMoney(due)}</span></div>
                  </div>
                  <button type="button" class="btn btn-gold btn-lg btn-block" id="tax-pay-btn" data-action="pay-tax" ${!canPay ? 'disabled' : ''}>
                    ${due < 0.01 ? 'Задолженность отсутствует' : `Оплатить налог · ${Utils.fmtMoney(due)}`}
                  </button>
                  <div class="toggle-row">
                    <div>
                      <div style="font-weight:600;font-size:13px;">Автоматическая оплата</div>
                      <div class="text-muted" style="font-size:11.5px;">Списывать налог в конце периода при достаточном балансе</div>
                    </div>
                    <label class="switch">
                      <input type="checkbox" id="tax-autopay-toggle" ${state.taxes.autoPay ? 'checked' : ''}>
                      <span class="switch-slider"></span>
                    </label>
                  </div>
                  <div class="item-metrics">
                    <div class="item-metric-row"><span>Базовая ставка</span><span>${(tb.base * 100).toFixed(1)}%</span></div>
                    <div class="item-metric-row"><span>Улучшения / юристы</span><span class="text-pos">−${((tb.upgRed + tb.empRed) * 100).toFixed(1)} п.п.</span></div>
                    <div class="item-metric-row"><span>Образование / семья</span><span class="text-pos">−${((tb.eduRed + tb.famRed) * 100).toFixed(1)} п.п.</span></div>
                    <div class="item-metric-row"><span>Итого (мин. ${(CONFIG.MIN_TAX_RATE * 100).toFixed(1)}%)</span><span class="text-gold">${(tb.effective * 100).toFixed(1)}%</span></div>
                  </div>
                </div>
              </div>

              <div class="panel">
                <div class="panel-head"><span class="panel-title">Прогрессивная шкала ставок</span></div>
                <div class="panel-body flush">
                  <table class="data-table">
                    <thead><tr><th>Диапазон капитала</th><th class="num">Базовая ставка</th><th class="num">Статус</th></tr></thead>
                    <tbody>
                      ${CATALOG.TAX_BRACKETS.map((b) => {
                        const active = b.min === bracket.min;
                        return `
                          <tr class="${active ? 'row-highlight' : ''}">
                            <td>${b.label}</td>
                            <td class="num mono">${(b.rate * 100).toFixed(0)}%</td>
                            <td class="num">${active ? '<span class="pill pill-gold">Текущая</span>' : '<span class="text-muted">—</span>'}</td>
                          </tr>
                        `;
                      }).join('')}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div class="panel">
              <div class="panel-head"><span class="panel-title">История налоговых платежей</span><span class="pill pill-neu mono">${state.taxes.history.length}</span></div>
              <div class="panel-body flush">
                ${state.taxes.history.length ? `
                  <div class="table-wrap">
                    <table class="data-table">
                      <thead><tr><th>Дата</th><th>Способ</th><th class="num">Ставка</th><th class="num">Сумма</th></tr></thead>
                      <tbody>
                        ${state.taxes.history.map((h) => `
                          <tr>
                            <td class="mono text-sec">${Utils.fmtDateTime(h.t)}</td>
                            <td><span class="pill ${h.type === 'auto' ? 'pill-neu' : 'pill-gold'}">${h.type === 'auto' ? 'Автооплата' : 'Вручную'}</span></td>
                            <td class="num mono">${((h.rate || 0) * 100).toFixed(1)}%</td>
                            <td class="num mono" style="font-weight:600;">${Utils.fmtMoney(h.amount)}</td>
                          </tr>
                        `).join('')}
                      </tbody>
                    </table>
                  </div>
                ` : `<div class="empty-state"><div class="empty-title">Платежей ещё не было</div><div class="empty-desc">После первой оплаты налога здесь появится квитанция.</div></div>`}
              </div>
            </div>
          `;
        },

        renderLeaderboard() {
          const list = Leaderboard.getAll();
          const profilesMap = Storage.loadProfilesMap();
          const sortKey = ui.lbSort;
          list.sort((a, b) => (Number(b[sortKey]) || 0) - (Number(a[sortKey]) || 0));
          const sum = Portfolio.getSummary();

          return `
            <div class="section-head">
              <div>
                <h1 class="section-title">Рейтинг игроков</h1>
                <p class="section-subtitle">Таблица формируется только на основе локальных профилей и сохранённых результатов этого браузера.</p>
              </div>
              <div class="section-actions">
                <button type="button" class="btn btn-gold btn-sm" data-action="lb-save">Зафиксировать результат</button>
                <button type="button" class="btn btn-ghost btn-sm" data-action="open-new-profile">+ Новый профиль</button>
              </div>
            </div>

            <div class="notice gold">Приложение работает полностью автономно без сервера и базы данных. Онлайн-игроки и боты отсутствуют — в рейтинге отображаются только реальные локальные сохранения на этом устройстве.</div>

            <div class="stats-grid">
              <div class="stat-box"><div class="stat-box-label">Активный профиль</div><div class="stat-box-value" style="font-family:var(--font-sans);font-size:16px;">${Utils.escapeHtml(state.player.name)}</div><div class="stat-box-hint">${Economy.getRank().current.name}</div></div>
              <div class="stat-box"><div class="stat-box-label">Текущий капитал</div><div class="stat-box-value text-gold" id="lb-live-nw">${Utils.fmtMoney(sum.netWorth)}</div><div class="stat-box-hint">Баланс + активы</div></div>
              <div class="stat-box"><div class="stat-box-label">Реализ. PnL</div><div class="stat-box-value ${state.stats.realizedPnl >= 0 ? 'text-pos' : 'text-neg'}">${Utils.fmtMoney(state.stats.realizedPnl, true)}</div><div class="stat-box-hint">Сделок: ${state.stats.tradesCount}</div></div>
              <div class="stat-box"><div class="stat-box-label">Записей в рейтинге</div><div class="stat-box-value">${list.length}</div><div class="stat-box-hint">На этом устройстве</div></div>
            </div>

            <div class="panel">
              <div class="panel-head">
                <span class="panel-title">Локальная таблица лидеров</span>
                <select class="select" id="lb-sort-select" style="width:auto;height:32px;font-size:12px;">
                  <option value="netWorth" ${sortKey === 'netWorth' ? 'selected' : ''}>По капиталу</option>
                  <option value="realizedPnl" ${sortKey === 'realizedPnl' ? 'selected' : ''}>По реализованному PnL</option>
                  <option value="prestige" ${sortKey === 'prestige' ? 'selected' : ''}>По престижу</option>
                  <option value="level" ${sortKey === 'level' ? 'selected' : ''}>По уровню</option>
                  <option value="passiveNet" ${sortKey === 'passiveNet' ? 'selected' : ''}>По пассивному доходу</option>
                </select>
              </div>
              <div class="panel-body flush">
                ${list.length ? `
                  <div class="table-wrap">
                    <table class="data-table">
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Игрок</th>
                          <th>Ранг</th>
                          <th class="num">Ур.</th>
                          <th class="num">Престиж</th>
                          <th class="num">Капитал</th>
                          <th class="num">Реализ. PnL</th>
                          <th class="num">Пассив./с</th>
                          <th class="num">Обновлено</th>
                          <th class="num">Управление</th>
                        </tr>
                      </thead>
                      <tbody>
                        ${list.map((r, idx) => {
                          const isCurrent = r.id === state.profileId;
                          const canSwitch = !isCurrent && Boolean(profilesMap[r.id]);
                          return `
                            <tr class="${isCurrent ? 'row-highlight' : ''}">
                              <td class="mono" style="font-weight:700;color:${idx === 0 ? 'var(--gold)' : 'var(--text-muted)'};">${idx + 1}</td>
                              <td>
                                <strong>${Utils.escapeHtml(r.name)}</strong>
                                ${isCurrent ? '<span class="pill pill-gold" style="margin-left:6px;">Вы</span>' : ''}
                              </td>
                              <td class="text-sec">${Utils.escapeHtml(r.rank || 'Стажёр')}</td>
                              <td class="num mono">${r.level}</td>
                              <td class="num mono text-gold">${Utils.fmtGrouped(r.prestige || 0, 0)} ★</td>
                              <td class="num mono" style="font-weight:600;">${Utils.fmtCost(r.netWorth)}</td>
                              <td class="num mono ${(r.realizedPnl || 0) >= 0 ? 'text-pos' : 'text-neg'}">${Utils.fmtMoney(r.realizedPnl || 0, true)}</td>
                              <td class="num mono">${Utils.fmtMoney(r.passiveNet || 0)}</td>
                              <td class="num mono text-muted" style="font-size:11px;">${Utils.fmtDateTime(r.updatedAt)}</td>
                              <td class="num" style="white-space:nowrap;">
                                ${canSwitch ? `<button type="button" class="btn btn-ghost btn-sm" style="height:26px;font-size:11px;" data-action="lb-switch" data-id="${Utils.escapeHtml(r.id)}">Открыть</button>` : ''}
                                <button type="button" class="btn btn-danger-outline btn-sm" style="height:26px;font-size:11px;" data-action="lb-delete" data-id="${Utils.escapeHtml(r.id)}">Удалить</button>
                              </td>
                            </tr>
                          `;
                        }).join('')}
                      </tbody>
                    </table>
                  </div>
                ` : `
                  <div class="empty-state">
                    <div class="empty-icon">${ICONS.leaderboard}</div>
                    <div class="empty-title">Локальный рейтинг пуст</div>
                    <div class="empty-desc">Нажмите «Зафиксировать результат», чтобы сохранить текущий прогресс, или создайте несколько локальных профилей для сравнения результатов на этом устройстве.</div>
                    <button type="button" class="btn btn-gold btn-sm" data-action="lb-save">Зафиксировать текущий результат</button>
                  </div>
                `}
              </div>
            </div>
          `;
        },

        updateCoinsGridOnly() {
          const box = document.getElementById('coins-grid-container');
          if (!box) return;
          Charts.destroyAllSparklines();
          const filtered = Render.getFilteredCoins();
          const isCoinsPage = ui.activeTab === 'coins';
          const pill = document.getElementById('coins-count-pill');
          if (pill) pill.textContent = `${filtered.length} из ${state.coins.length}`;
          box.innerHTML = filtered.length
            ? `<div class="coins-grid">${filtered.map((c) => Render.coinCard(c, { showDelete: isCoinsPage, modalTrade: isCoinsPage })).join('')}</div>`
            : `<div class="panel"><div class="empty-state"><div class="empty-title">Монеты не найдены</div><div class="empty-desc">Измените условия поиска или фильтра.</div><button type="button" class="btn btn-ghost btn-sm" data-action="reset-coin-filter">Сбросить фильтр</button></div></div>`;
          Charts.syncSparklines();
        },

        updateCoinCreatorPreview() {
          const wrap = document.getElementById('cc-preview');
          if (!wrap) return;
          const name = (document.getElementById('cc-name')?.value || '').trim() || 'Новая монета';
          const ticker = (document.getElementById('cc-ticker')?.value || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10) || 'NEW';
          const symbol = (document.getElementById('cc-symbol')?.value || '').trim().slice(0, 2) || ticker.charAt(0);
          const price = Utils.parsePositive(document.getElementById('cc-price')?.value) || 0;
          const supply = Utils.parsePositive(document.getElementById('cc-supply')?.value) || 0;
          const mcap = price * supply;
          const mcapEl = document.getElementById('cc-mcap');
          const volEl = document.getElementById('cc-vol');
          if (mcapEl) mcapEl.textContent = mcap > 0 ? Utils.fmtCompact(mcap) : '—';
          if (volEl) volEl.textContent = mcap >= 1e10 ? 'Низкая' : (mcap >= 1e8 ? 'Умеренная' : (mcap < 1e6 && mcap > 0 ? 'Повышенная' : 'Средняя'));
          wrap.innerHTML = Render.coinCard({
            name, ticker, symbol, price: price > 0 ? price : 0,
            change24h: 0, vol24h: mcap > 0 ? mcap * 0.035 : 0, isCustom: true
          }, { preview: true });
        },

        section() {
          const ws = document.getElementById('workspace');
          if (!ws) return;
          Charts.destroyAll();
          const map = {
            exchange: Render.renderExchange,
            coins: Render.renderCoins,
            upgrades: Render.renderUpgrades,
            companies: Render.renderCompanies,
            employees: Render.renderEmployees,
            investors: Render.renderInvestors,
            realestate: Render.renderRealEstate,
            property: Render.renderProperty,
            education: Render.renderEducation,
            events: Render.renderEvents,
            family: Render.renderFamily,
            taxes: Render.renderTaxes,
            leaderboard: Render.renderLeaderboard
          };
          ws.innerHTML = (map[ui.activeTab] || Render.renderExchange)();
          if (ui.activeTab === 'exchange') {
            Charts.mountMain();
            Charts.mountMiniEquity();
            Charts.syncSparklines();
          } else if (ui.activeTab === 'coins') {
            Charts.syncSparklines();
            Render.updateCoinCreatorPreview();
          }
          Media.hydrate();
        },

        // Lightweight in-place DOM patching every tick (preserves focus & inputs)
        patchTick() {
          Render.topbar();
          Render.updateTopControls();
          const cloudMarketTick = document.getElementById('cloud-market-tick');
          if (cloudMarketTick && window.AurumCloud?.snapshot?.().user) {
            cloudMarketTick.textContent = `Тик ${Utils.fmtCompact(cloudMarketStatus.tickCount)} · позиций ${cloudCryptoStateStatus.positions} · сделок ${cloudCryptoStateStatus.trades}/100`;
          }

          if (ui.activeTab === 'exchange') {
            const stripEl = document.getElementById('market-status-strip');
            if (stripEl) {
              const s = Render.renderStatusStripHtml();
              stripEl.className = s.cls;
              stripEl.innerHTML = s.html;
            }
            const metaEl = document.getElementById('chart-meta');
            if (metaEl) metaEl.innerHTML = Render.renderChartMetaHtml();
            Charts.updateMain();
            Charts.updateMiniEquity();

            // Live portfolio summary & row values
            const sum = Portfolio.getSummary();
            const pfA = document.getElementById('pf-assets');
            const pfU = document.getElementById('pf-upnl');
            const pfR = document.getElementById('pf-rpnl');
            if (pfA) pfA.textContent = Utils.fmtMoney(sum.assetsValue);
            if (pfU) {
              pfU.textContent = `${Utils.fmtMoney(sum.unrealizedPnl, true)} (${Utils.fmtPct(sum.unrealizedPct)})`;
              pfU.className = `ps-item-val ${sum.unrealizedPnl >= 0 ? 'text-pos' : 'text-neg'}`;
            }
            if (pfR) pfR.textContent = Utils.fmtMoney(sum.realizedPnl, true);

            for (const h of Portfolio.getList()) {
              const pEl = document.querySelector(`[data-pf-price="${CSS.escape(h.ticker)}"]`);
              const vEl = document.querySelector(`[data-pf-val="${CSS.escape(h.ticker)}"]`);
              const vmEl = document.querySelector(`[data-pf-val-m="${CSS.escape(h.ticker)}"]`);
              const pnlEl = document.querySelector(`[data-pf-pnl="${CSS.escape(h.ticker)}"]`);
              const pnlmEl = document.querySelector(`[data-pf-pnl-m="${CSS.escape(h.ticker)}"]`);
              if (pEl) pEl.textContent = Utils.fmtPrice(h.price);
              if (vEl) vEl.textContent = Utils.fmtMoney(h.value);
              if (vmEl) vmEl.textContent = Utils.fmtMoney(h.value);
              if (pnlEl) {
                pnlEl.className = `num mono ${h.pnl >= 0 ? 'text-pos' : 'text-neg'}`;
                pnlEl.innerHTML = `${Utils.fmtMoney(h.pnl, true)}<div style="font-size:10.5px;">${Utils.fmtPct(h.pnlPct)}</div>`;
              }
              if (pnlmEl) {
                pnlmEl.className = `mono ${h.pnl >= 0 ? 'text-pos' : 'text-neg'}`;
                pnlmEl.textContent = `${Utils.fmtMoney(h.pnl, true)} (${Utils.fmtPct(h.pnlPct)})`;
              }
            }

            // Keep synchronized USD/qty when user edits qty
            if (ui.tradeLastEdited === 'qty' && ui.tradeQty) {
              const q = Utils.parsePositive(ui.tradeQty);
              const c = Market.getCoin(state.prefs.selectedCoin);
              const usdInp = document.getElementById('term-usd');
              if (c && Number.isFinite(q) && usdInp && document.activeElement !== usdInp) {
                ui.tradeUsd = Utils.roundMoney(q * c.price).toFixed(2);
                usdInp.value = ui.tradeUsd;
              }
            }
            Render.updateTerminalQuote('term');
          }

          if (ui.activeTab === 'exchange' || ui.activeTab === 'coins') {
            for (const c of state.coins) {
              const esc = CSS.escape(c.ticker);
              const prEl = document.querySelector(`[data-coin-price="${esc}"]`);
              const chEl = document.querySelector(`[data-coin-chg="${esc}"]`);
              const voEl = document.querySelector(`[data-coin-vol="${esc}"]`);
              if (prEl) {
                const nextTxt = Utils.fmtPrice(c.price);
                if (prEl.textContent !== nextTxt) {
                  prEl.textContent = nextTxt;
                  if (c.price !== c.prevPrice) {
                    const cls = c.price > c.prevPrice ? 'tick-up' : 'tick-down';
                    prEl.classList.remove('tick-up', 'tick-down');
                    void prEl.offsetWidth;
                    prEl.classList.add(cls);
                  }
                }
              }
              if (chEl) {
                const cloudMarketActive = Boolean(window.AurumCloud?.snapshot?.().user);
                chEl.textContent = cloudMarketActive ? '—' : Utils.fmtPct(c.change24h);
                chEl.className = `coin-change ${cloudMarketActive ? 'neu' : (c.change24h >= 0 ? 'pos' : 'neg')}`;
              }
              if (voEl) voEl.textContent = Utils.fmtCompact(c.vol24h);
            }
            Charts.syncSparklines();
          }

          if (ui.activeTab === 'taxes') {
            const due = state.taxes.accrued;
            const dEl = document.getElementById('tax-due-val');
            const tEl = document.getElementById('tax-timer-val');
            const rEl = document.getElementById('tax-rate-val');
            const ft = document.getElementById('tax-from-trade');
            const fp = document.getElementById('tax-from-passive');
            const fa = document.getElementById('tax-from-assets');
            const pn = document.getElementById('tax-penalties');
            if (fa) fa.textContent = Utils.fmtMoney(state.taxes.fromAssets || 0);
            const tr = document.getElementById('tax-total-row');
            const btn = document.getElementById('tax-pay-btn');
            if (dEl) dEl.textContent = Utils.fmtMoney(due);
            if (tEl) tEl.textContent = Utils.fmtDuration(state.taxes.nextCycleSec);
            if (rEl) rEl.textContent = `${(Economy.getTaxRate() * 100).toFixed(1)}%`;
            if (ft) ft.textContent = Utils.fmtMoney(state.taxes.fromTrading);
            if (fp) fp.textContent = Utils.fmtMoney(state.taxes.fromPassive);
            if (pn) pn.textContent = Utils.fmtMoney(state.taxes.penalties);
            if (tr) tr.textContent = Utils.fmtMoney(due);
            if (btn) {
              btn.disabled = !(due >= 0.01 && state.player.balance >= due - 1e-9);
              btn.textContent = due < 0.01 ? 'Задолженность отсутствует' : `Оплатить налог · ${Utils.fmtMoney(due)}`;
            }
          }

          if (ui.activeTab === 'upgrades') {
            for (const u of CATALOG.UPGRADES) {
              const btn = document.querySelector(`[data-action="buy-upgrade"][data-id="${u.id}"]`);
              if (!btn) continue;
              const lvl = state.upgrades[u.id] || 0;
              btn.disabled = lvl >= u.max || state.player.balance < Upgrades.getCost(u) - 1e-9;
            }
          } else if (ui.activeTab === 'companies') {
            for (const c of CATALOG.COMPANIES) {
              const btn = document.querySelector(`[data-action="buy-company"][data-id="${c.id}"]`);
              if (!btn) continue;
              btn.disabled = !Business.canUnlockCompany(c).ok || state.player.balance < Business.getCompanyCost(c) - 1e-9;
            }
          } else if (ui.activeTab === 'employees') {
            for (const c of (state.staff?.candidates || [])) {
              const btn = document.querySelector(`#workspace [data-action="hire-candidate"][data-id="${CSS.escape(c.id)}"]`);
              if (!btn) continue;
              const chk = Staff.canHire(c);
              btn.disabled = !chk.ok;
              btn.className = `btn ${chk.ok ? 'btn-gold-outline' : 'btn-ghost'} btn-sm`;
              btn.textContent = !chk.ok && !chk.needCash ? chk.reason : `Нанять · ${Utils.fmtCost(c.hireCost)}`;
            }
            for (const m of (state.staff?.roster || [])) {
              const btn = document.querySelector(`#workspace [data-action="train-staff"][data-id="${CSS.escape(m.id)}"]`);
              if (!btn || (m.trainLevel || 0) >= Staff.MAX_TRAIN) continue;
              btn.disabled = state.player.balance < Staff.getTrainCost(m) - 1e-9;
            }
          } else if (ui.activeTab === 'investors') {
            for (const inv of CATALOG.INVESTORS) {
              const aBtn = document.querySelector(`[data-action="attract-investor"][data-id="${inv.id}"]`);
              if (aBtn) aBtn.disabled = !Investors.checkEligibility(inv).ok;
              const bBtn = document.querySelector(`[data-action="buyout-investor"][data-id="${inv.id}"]`);
              if (bBtn) bBtn.disabled = state.player.balance < inv.buyout - 1e-9;
            }
          } else if (ui.activeTab === 'realestate') {
            const tv = document.getElementById('re-total-val');
            const iv = document.getElementById('re-index-val');
            const ic = document.getElementById('re-index-chg');
            const idxPct = (state.realEstate.index - 1) * 100;
            if (tv) tv.textContent = Utils.fmtCost(RealEstate.getTotalValue());
            if (iv) {
              iv.textContent = (state.realEstate.index * 100).toFixed(1);
              iv.className = `stat-box-value ${idxPct >= 0 ? 'text-pos' : 'text-neg'}`;
            }
            if (ic) ic.textContent = `${Utils.fmtPct(idxPct)} от базы`;
            for (const item of CATALOG.REAL_ESTATE) {
              const bBtn = document.querySelector(`[data-action="buy-estate"][data-id="${item.id}"]`);
              if (bBtn) {
                const p = RealEstate.getMarketPrice(item);
                const locked = state.player.level < item.reqLevel;
                bBtn.disabled = locked || state.player.balance < p - 1e-9;
                if (!locked) bBtn.textContent = `Купить · ${Utils.fmtCost(p)}`;
              }
              const rBtn = document.querySelector(`[data-action="reno-estate"][data-id="${item.id}"]`);
              const rec = state.realEstate.owned[item.id];
              if (rBtn && rec && rec.reno < CONFIG.MAX_ESTATE_RENO) {
                rBtn.disabled = state.player.balance < RealEstate.getRenoCost(item, rec) - 1e-9;
              }
            }
          } else if (ui.activeTab === 'property') {
            const pv = document.getElementById('prop-total-val');
            if (pv) pv.textContent = Utils.fmtCost(Property.getTotalValue());
            for (const item of CATALOG.PROPERTY) {
              const btn = document.querySelector(`[data-action="buy-prop"][data-id="${item.id}"]`);
              if (btn) btn.disabled = state.player.level < item.reqLevel || state.player.balance < item.price - 1e-9;
            }
          } else if (ui.activeTab === 'education') {
            const act = state.education.active;
            if (act) {
              const pct = Utils.clamp((1 - act.remainingSec / Math.max(1, act.totalSec)) * 100, 0, 100);
              const eta = act.remainingSec / Math.max(0.1, Economy.getStudySpeedMultiplier());
              const txt = document.getElementById('edu-active-text');
              const fill = document.getElementById('edu-active-fill');
              const rBtn = document.getElementById('edu-rush-btn');
              const c = Education.getCourse(act.id);
              if (txt) txt.textContent = `${Math.round(pct)}% · осталось ${Utils.fmtDuration(eta)}`;
              if (fill) fill.style.width = `${pct.toFixed(1)}%`;
              if (rBtn && c) rBtn.disabled = state.player.balance < Education.getRushCost(c) - 1e-9;
            }
            for (const c of CATALOG.EDUCATION) {
              const btn = document.querySelector(`[data-action="start-edu"][data-id="${c.id}"]`);
              if (btn) btn.disabled = !Education.checkEligibility(c).ok || state.player.balance < c.cost - 1e-9;
            }
          } else if (ui.activeTab === 'events') {
            const pr = Economy.getPrestige();
            for (const ev of CATALOG.EVENTS) {
              const btn = document.querySelector(`[data-action="attend-event"][data-id="${ev.id}"]`);
              if (!btn) continue;
              const el = SocialEvents.checkEligibility(ev);
              const lockedReq = state.player.level < ev.reqLevel || pr < ev.reqPrestige || (ev.reqEdu && !Education.isCompleted(ev.reqEdu));
              btn.disabled = !el.ok || state.player.balance < ev.cost - 1e-9;
              if (el.cd > 0) btn.textContent = `Доступно через ${Utils.fmtDuration(el.cd)}`;
              else if (!lockedReq) btn.textContent = `Посетить · ${Utils.fmtCost(ev.cost)}`;
            }
            for (const b of state.buffs) {
              const el = document.querySelector(`[data-buff-rem="${CSS.escape(b.id)}"]`);
              if (el) el.textContent = Utils.fmtDuration(b.remainingSec);
            }
          } else if (ui.activeTab === 'family') {
            const hv = document.getElementById('fam-harmony-val');
            const hf = document.getElementById('fam-harmony-fill');
            if (hv) hv.textContent = `${Math.round(state.family.harmony)}%`;
            if (hf) hf.style.width = `${Utils.clamp(state.family.harmony, 0, 100)}%`;
            const cdEl = document.getElementById('fam-free-cd');
            if (cdEl) cdEl.textContent = state.family.freeDateCd > 0 ? `Через ${Utils.fmtDuration(state.family.freeDateCd)}` : 'Бесплатно';
            for (const a of CATALOG.FAMILY_ACTIONS) {
              const btn = document.querySelector(`[data-action="family-act"][data-id="${a.id}"]`);
              if (!btn) continue;
              btn.disabled = (a.cooldown && state.family.freeDateCd > 0) || (a.cost > 0 && state.player.balance < a.cost - 1e-9);
            }
            for (const ch of state.family.children) {
              const st = CATALOG.CHILD_STAGES[ch.stage];
              const btn = document.querySelector(`[data-action="upgrade-child"][data-id="${CSS.escape(ch.id)}"]`);
              if (btn && st && st.nextCost > 0) btn.disabled = state.player.balance < st.nextCost - 1e-9;
            }
            const wBtn = document.querySelector('[data-action="open-wedding"]');
            if (wBtn) wBtn.disabled = state.family.harmony < 70;
          } else if (ui.activeTab === 'leaderboard') {
            const nw = document.getElementById('lb-live-nw');
            if (nw) nw.textContent = Utils.fmtMoney(Portfolio.getNetWorth());
          }

          if (ui.activeTab === 'realestate' || ui.activeTab === 'property') Render.updateAssetGoals();

          const sbEdu = document.getElementById('sb-edu-badge');
          if (sbEdu && state.education.active) {
            const a = state.education.active;
            sbEdu.textContent = `${Math.round((1 - a.remainingSec / Math.max(1, a.totalSec)) * 100)}%`;
          }

          if (ui.activeModal === 'quick-trade') {
            if (ui.quickQty) {
              const q = Utils.parsePositive(ui.quickQty);
              const c = Market.getCoin(ui.quickModalCoin);
              const usdInp = document.getElementById('quick-usd');
              if (c && Number.isFinite(q) && usdInp && document.activeElement !== usdInp) {
                ui.quickUsd = Utils.roundMoney(q * c.price).toFixed(2);
                usdInp.value = ui.quickUsd;
              }
            }
            Render.updateTerminalQuote('quick');
          }
          if (ui.activeModal === 'daily') {
            const cd = document.getElementById('daily-countdown');
            const st = Economy.getDailyStatus();
            if (cd) cd.textContent = st.ready ? 'Доступно сейчас' : `До следующей награды: ${Utils.fmtDuration(st.remainingMs / 1000)}`;
          } else if (ui.activeModal === 'headhunt') {
            const rId = document.getElementById('hh-role')?.value;
            const eId = document.getElementById('hh-edu')?.value;
            const sb = document.getElementById('hh-submit-btn');
            if (rId && eId && sb) sb.disabled = state.player.balance < Staff.getHeadhuntCost(rId, eId) - 1e-9;
          } else if (ui.activeModal === 'staff-cv') {
            const hireButton = document.querySelector('#modal-foot [data-action="hire-candidate"]');
            if (hireButton) {
              const candidate = state.staff.candidates.find((c) => c.id === hireButton.dataset.id);
              hireButton.disabled = !candidate || !Staff.canHire(candidate).ok;
            }
          }
          Media.hydrate();
        },

        all() {
          Render.nav();
          Render.topbar();
          Render.updateTopControls();
          Render.section();
        },

        // ---------------- Modals ----------------
        openModal(id, title, bodyHtml, footHtml = '', wide = false) {
          ui.activeModal = id;
          const bd = document.getElementById('modal-backdrop');
          const box = document.getElementById('modal-box');
          const ttl = document.getElementById('modal-title');
          const body = document.getElementById('modal-body');
          const foot = document.getElementById('modal-foot');
          box.classList.toggle('wide', Boolean(wide));
          ttl.textContent = title;
          body.innerHTML = bodyHtml;
          if (footHtml) {
            foot.innerHTML = footHtml;
            foot.style.display = 'flex';
          } else {
            foot.innerHTML = '';
            foot.style.display = 'none';
          }
          bd.classList.add('open');
          bd.setAttribute('aria-hidden', 'false');
          Media.hydrate();
        },

        closeModal() {
          ui.activeModal = null;
          ui.confirmCb = null;
          ui.confirmKeyword = '';
          const bd = document.getElementById('modal-backdrop');
          if (bd) {
            bd.classList.remove('open');
            bd.setAttribute('aria-hidden', 'true');
          }
        },

        openSheet() {
          const sh = document.getElementById('mobile-sheet');
          if (!sh || sh.classList.contains('open')) return;
          ui.sheetReturnFocus = document.activeElement;
          sh.classList.add('open');
          sh.setAttribute('aria-hidden', 'false');
          document.documentElement.classList.add('sheet-open');
          requestAnimationFrame(() => {
            if (sh.classList.contains('open')) document.getElementById('sheet-dismiss')?.focus({ preventScroll: true });
          });
        },

        closeSheet() {
          const sh = document.getElementById('mobile-sheet');
          if (!sh || !sh.classList.contains('open')) return;
          const restore = sh.contains(document.activeElement);
          sh.classList.remove('open');
          sh.setAttribute('aria-hidden', 'true');
          document.documentElement.classList.remove('sheet-open');
          if (restore && ui.sheetReturnFocus?.isConnected) ui.sheetReturnFocus.focus({ preventScroll: true });
          ui.sheetReturnFocus = null;
        },

        openQuickTrade(ticker, side = 'buy') {
          const coin = Market.getCoin(ticker);
          if (!coin) return;
          ui.quickModalCoin = coin.ticker;
          ui.quickSide = side;
          ui.quickQty = '';
          ui.quickUsd = '';
          ui.quickError = '';
          const body = `<div style="display:flex;flex-direction:column;gap:11px;">${Render.renderTerminalFormHtml('quick', coin.ticker, side, '', '', '')}</div>`;
          Render.openModal('quick-trade', `Быстрая сделка · ${coin.name} (${coin.ticker})`, body);
          setTimeout(() => document.getElementById('quick-qty')?.focus(), 40);
        },

        openDaily() {
          const st = Economy.getDailyStatus();
          const body = `
            <p class="text-sec" style="font-size:13px;">Заходите каждые 24 часа, чтобы получать бонусный капитал. При пропуске более 48 часов серия начинается заново.</p>
            <div class="daily-grid">
              ${CONFIG.DAILY_REWARDS.map((_, idx) => {
                const amt = Economy.getDailyRewardAmount(idx);
                const isClaimed = idx < st.streak && !(st.ready && st.streak === 0);
                const isCurrent = idx === st.streak;
                return `
                  <div class="daily-day ${idx === 6 ? 'day-7' : ''} ${isClaimed ? 'claimed' : ''} ${isCurrent ? 'current' : ''}">
                    <span class="daily-day-num">День ${idx + 1}</span>
                    <span class="daily-day-amt">${Utils.fmtCompact(amt)}</span>
                    <span style="font-size:10.5px;color:${isClaimed ? 'var(--buy-text)' : (isCurrent ? 'var(--gold)' : 'var(--text-muted)')};">
                      ${isClaimed ? 'Получено' : (isCurrent ? (st.ready ? 'Доступно' : 'Следующий') : `+${60 + idx * 25} XP`)}
                    </span>
                  </div>
                `;
              }).join('')}
            </div>
            <div class="text-sec mono" id="daily-countdown" style="text-align:center;font-size:12px;">
              ${st.ready ? 'Награда готова к получению' : `До следующей награды: ${Utils.fmtDuration(st.remainingMs / 1000)}`}
            </div>
          `;
          const foot = `
            <button type="button" class="btn btn-ghost" data-action="close-modal">Закрыть</button>
            <button type="button" class="btn btn-gold" data-action="claim-daily" ${!st.ready ? 'disabled' : ''}>Забрать ${Utils.fmtMoney(Economy.getDailyRewardAmount(st.streak))}</button>
          `;
          Render.openModal('daily', 'Ежедневная награда', body, foot);
        },

        openAchievements() {
          Economy.checkAchievements();
          const unlocked = state.achievements.unlocked;
          const claimed = state.achievements.claimed;
          const body = `
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="text-sec" style="font-size:13px;">Выполнено: <strong class="mono text-gold">${unlocked.length} / ${CATALOG.ACHIEVEMENTS.length}</strong></span>
              <span class="text-muted" style="font-size:12px;">Ур. ${state.player.level} · ${Economy.getRank().current.name}</span>
            </div>
            <div class="ach-list">
              ${CATALOG.ACHIEVEMENTS.map((a) => {
                const isU = unlocked.includes(a.id);
                const isC = claimed.includes(a.id);
                return `
                  <div class="ach-row ${isU && !isC ? 'unlocked' : ''} ${isC ? 'claimed' : ''}">
                    <div style="min-width:0;">
                      <div style="font-weight:700;font-size:13px;">${Utils.escapeHtml(a.name)}</div>
                      <div class="text-sec" style="font-size:12px;">${Utils.escapeHtml(a.desc)}</div>
                      <div class="mono text-gold" style="font-size:11px;margin-top:2px;">+${Utils.fmtMoney(a.reward)} · +${a.xp} XP</div>
                    </div>
                    <div style="flex-shrink:0;">
                      ${isC
                        ? '<span class="pill pill-pos">Получено</span>'
                        : isU
                          ? `<button type="button" class="btn btn-gold btn-sm" data-action="claim-ach" data-id="${a.id}">Забрать</button>`
                          : '<span class="pill pill-neu">Закрыто</span>'}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          `;
          const claimable = Economy.getClaimableAchCount();
          const foot = `
            ${claimable > 0 ? `<button type="button" class="btn btn-gold" data-action="claim-all-ach">Забрать все (${claimable})</button>` : ''}
            <button type="button" class="btn btn-ghost" data-action="close-modal">Закрыть</button>
          `;
          Render.openModal('achievements', 'Достижения', body, foot, true);
        },

        openWealth() {
          const sum = Portfolio.getSummary();
          const pb = Economy.getPassiveBreakdown();
          const pr = Economy.getPrestigeBreakdown();
          const nw = Math.max(1, sum.netWorth);
          const parts = [
            { label: 'Свободный баланс', val: sum.balance, color: '#C6AB62' },
            { label: 'Криптовалюты',     val: sum.assetsValue, color: '#7DD3A0' },
            { label: 'Недвижимость',     val: sum.realEstateValue, color: '#6FA3D2' },
            { label: 'Имущество',        val: sum.propertyValue, color: '#B78CD6' }
          ];
          const body = `
            <div>
              <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px;">
                <span class="text-sec" style="font-size:12.5px;">Общий чистый капитал</span>
                <strong class="mono text-gold" style="font-size:22px;">${Utils.fmtMoney(sum.netWorth)}</strong>
              </div>
              <div class="alloc-bar">
                ${parts.map((p) => `<div class="alloc-seg" style="width:${((p.val / nw) * 100).toFixed(2)}%;background:${p.color};" title="${p.label}: ${Utils.fmtMoney(p.val)}"></div>`).join('')}
              </div>
              <div class="alloc-legend">
                ${parts.map((p) => `
                  <div class="alloc-item">
                    <span style="display:flex;align-items:center;gap:7px;"><span class="alloc-dot" style="background:${p.color};"></span>${p.label}</span>
                    <span class="mono" style="font-weight:600;">${Utils.fmtCost(p.val)} <span class="text-muted" style="font-size:10.5px;">(${((p.val / nw) * 100).toFixed(0)}%)</span></span>
                  </div>
                `).join('')}
              </div>
            </div>

            ${Render.ownedAssetsShowcaseHtml()}

            <div class="item-metrics">
              <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:var(--text-muted);margin-bottom:2px;">Денежный поток (в секунду)</div>
              <div class="item-metric-row"><span>Компании (с множ. ×${(pb.companyMult * pb.globalMult).toFixed(2)})</span><span class="text-pos">+${Utils.fmtMoney(pb.companiesIncome)}/с</span></div>
              <div class="item-metric-row"><span>Прямой доход сотрудников</span><span class="text-pos">+${Utils.fmtMoney(pb.staffDirect)}/с</span></div>
              <div class="item-metric-row"><span>Аренда недвижимости (×${pb.rentMult.toFixed(2)})</span><span class="text-pos">+${Utils.fmtMoney(pb.rentIncome)}/с</span></div>
              ${pb.heirsIncome > 0 ? `<div class="item-metric-row"><span>Вклад наследников</span><span class="text-pos">+${Utils.fmtMoney(pb.heirsIncome)}/с</span></div>` : ''}
              <div class="item-metric-row"><span>Зарплаты штата</span><span class="text-neg">−${Utils.fmtMoney(pb.payroll)}/с</span></div>
              <div class="item-metric-row"><span>Содержание недвижимости</span><span class="text-neg">−${Utils.fmtMoney(pb.estateUpkeep)}/с</span></div>
              <div class="item-metric-row"><span>Обслуживание имущества</span><span class="text-neg">−${Utils.fmtMoney(pb.propUpkeep)}/с</span></div>
              <div class="item-metric-row"><span>Семейные расходы</span><span class="text-neg">−${Utils.fmtMoney(pb.familyUpkeep)}/с</span></div>
              <div class="item-metric-row"><span>Доля инвесторов (${Math.round(pb.equityShare * 100)}%)</span><span class="text-neg">−${Utils.fmtMoney(pb.investorCut)}/с</span></div>
              <div class="item-metric-row" style="border-top:1px solid var(--border-subtle);padding-top:6px;margin-top:2px;"><span style="color:var(--text-primary);font-weight:700;">Чистый поток (до налога)</span><span class="${pb.netBeforeTax >= 0 ? 'text-pos' : 'text-neg'}">${Utils.fmtMoney(pb.netBeforeTax, true)}/с</span></div>
              <div class="item-metric-row"><span>Налог на поток (${(Economy.getTaxRate() * 100).toFixed(1)}%)</span><span class="text-warn">−${Utils.fmtMoney(pb.taxPerSec)}/с</span></div>
            </div>

            <div class="item-metrics">
              <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:var(--text-muted);margin-bottom:2px;">Престиж и репутация · ${Utils.fmtGrouped(pr.total, 0)} ★ (+${(pb.prestigeBonus * 100).toFixed(1)}% к бизнесу)</div>
              <div class="item-metric-row"><span>Недвижимость / Имущество</span><span>${pr.realEstate} ★ / ${pr.property} ★</span></div>
              <div class="item-metric-row"><span>Обучение / Мероприятия</span><span>${pr.education} ★ / ${pr.events} ★</span></div>
              <div class="item-metric-row"><span>Семья / Штат</span><span>${pr.family} ★ / ${pr.staff} ★</span></div>
            </div>
          `;
          Render.openModal('wealth', 'Структура капитала и P&L', body, '<button type="button" class="btn btn-ghost" data-action="close-modal">Закрыть</button>', true);
        },

        openEventOutcome(res) {
          const { ev, dealCash, insightCoin, familyBoost } = res;
          const body = `
            <p class="text-sec" style="font-size:13px;">Вы посетили «<strong style="color:var(--text-primary);">${Utils.escapeHtml(ev.name)}</strong>» (${Utils.escapeHtml(ev.location)}).</p>
            <div class="item-metrics">
              <div class="item-metric-row"><span>Престиж</span><span class="text-gold">+${ev.prestige} ★</span></div>
              <div class="item-metric-row"><span>Опыт (база)</span><span class="text-pos">+${ev.xp} XP</span></div>
              <div class="item-metric-row"><span>Активный эффект</span><span class="text-pos">${Utils.escapeHtml(ev.buff.label)} (${Utils.fmtDuration(ev.buff.durationSec)})</span></div>
              ${dealCash > 0 ? `<div class="item-metric-row"><span>Заключён контракт</span><span class="text-pos">+${Utils.fmtMoney(dealCash)}</span></div>` : ''}
              ${familyBoost > 0 ? `<div class="item-metric-row"><span>Гармония в семье</span><span class="text-pos">+${familyBoost}%</span></div>` : ''}
              ${insightCoin ? `<div class="item-metric-row"><span>Рыночный инсайд</span><span class="text-gold">Рост спроса на ${Utils.escapeHtml(insightCoin)} (36 с)</span></div>` : ''}
            </div>
            ${insightCoin ? `<div class="notice gold">На бирже запущено игровое событие по <strong>${Utils.escapeHtml(insightCoin)}</strong>. Вы можете сразу перейти к торговле.</div>` : ''}
          `;
          const foot = `
            ${insightCoin ? `<button type="button" class="btn btn-buy" data-action="jump-insight" data-ticker="${Utils.escapeHtml(insightCoin)}">Торговать ${Utils.escapeHtml(insightCoin)}</button>` : ''}
            <button type="button" class="btn btn-gold" data-action="close-modal">Отлично</button>
          `;
          Render.openModal('event-outcome', 'Итоги мероприятия', body, foot);
        },

        openWedding() {
          if (state.family.status !== 'dating' || !state.family.partner) return;
          const body = `
            <p class="text-sec" style="font-size:13px;">Свадьба с <strong>${Utils.escapeHtml(state.family.partner.name)}</strong> активирует 100% бонуса партнёра, даёт налоговый вычет <strong>−1.0 п.п.</strong> и открывает возможность завести детей.</p>
            <div class="field">
              <label class="field-label" for="wedding-surname">Фамилия вашей семьи / династии</label>
              <input type="text" class="input" id="wedding-surname" maxlength="24" value="${Utils.escapeHtml(state.player.name)}" placeholder="Например, Орловы">
            </div>
            <div class="ach-list">
              ${CATALOG.WEDDINGS.map((w) => {
                const can = state.player.balance >= w.cost - 1e-9;
                return `
                  <div class="ach-row ${can ? 'unlocked' : ''}">
                    <div style="min-width:0;">
                      <div style="font-weight:700;font-size:13.5px;">${Utils.escapeHtml(w.name)}</div>
                      <div class="text-sec" style="font-size:12px;">${Utils.escapeHtml(w.desc)}</div>
                      <div class="mono text-gold" style="font-size:11px;margin-top:2px;">+${w.prestige} ★ · +${w.xp} XP</div>
                    </div>
                    <button type="button" class="btn btn-gold btn-sm" data-action="confirm-wedding" data-id="${w.id}" ${!can ? 'disabled' : ''}>${Utils.fmtCost(w.cost)}</button>
                  </div>
                `;
              }).join('')}
            </div>
          `;
          Render.openModal('wedding', 'Выбор формата свадьбы', body, '<button type="button" class="btn btn-ghost" data-action="close-modal">Отмена</button>', true);
        },

        openCustomPartner() {
          const body = `
            <div class="field">
              <label class="field-label" for="cp-name">Имя партнёра</label>
              <input type="text" class="input" id="cp-name" maxlength="32" placeholder="Введите имя">
            </div>
            <div class="field">
              <label class="field-label" for="cp-role">Сфера деятельности (определяет бонус)</label>
              <select class="select" id="cp-role">
                ${Object.entries(Family.CUSTOM_ROLES).map(([k, r]) => `<option value="${k}">${r.role} — ${r.bonusLabel} (−$${r.upkeep}/с)</option>`).join('')}
              </select>
            </div>
          `;
          const foot = `
            <button type="button" class="btn btn-ghost" data-action="close-modal">Отмена</button>
            <button type="button" class="btn btn-gold" data-action="confirm-custom-partner">Начать отношения</button>
          `;
          Render.openModal('custom-partner', 'Создать партнёра', body, foot);
          setTimeout(() => document.getElementById('cp-name')?.focus(), 40);
        },

        openAddChild() {
          const cost = Family.getNextChildCost();
          const can = state.player.balance >= cost - 1e-9;
          const body = `
            <p class="text-sec" style="font-size:13px;">Расходы на подготовку и заботу составят <strong class="mono text-gold">${Utils.fmtMoney(cost)}</strong>. Вы получите +20 ★ престижа, +3% к опыту и дополнительный налоговый вычет −0.5 п.п.</p>
            <div class="field">
              <label class="field-label" for="child-name-input">Имя ребёнка</label>
              <input type="text" class="input" id="child-name-input" maxlength="24" placeholder="Например, Александр или Алиса">
            </div>
          `;
          const foot = `
            <button type="button" class="btn btn-ghost" data-action="close-modal">Отмена</button>
            <button type="button" class="btn btn-gold" data-action="confirm-add-child" ${!can ? 'disabled' : ''}>Подтвердить · ${Utils.fmtCost(cost)}</button>
          `;
          Render.openModal('add-child', 'Пополнение в семье', body, foot);
          setTimeout(() => document.getElementById('child-name-input')?.focus(), 40);
        },

        openSettings() {
          const backup = Storage.getBackupInfo();
          const body = `
            <div class="field">
              <label class="field-label" for="set-player-name">Имя игрока</label>
              <div style="display:flex;gap:8px;">
                <input type="text" class="input" id="set-player-name" maxlength="24" value="${Utils.escapeHtml(state.player.name)}">
                <button type="button" class="btn btn-gold" data-action="save-player-name">Сохранить</button>
              </div>
            </div>

            <div class="item-metrics">
              <div class="item-metric-row"><span>ID профиля</span><span class="text-muted" style="font-size:11px;">${Utils.escapeHtml(state.profileId)}</span></div>
              <div class="item-metric-row"><span>Последнее сохранение</span><span>${Utils.fmtDateTime(state.savedAt)}</span></div>
              <div class="item-metric-row"><span>Резервная копия</span><span>${backup ? `${Utils.fmtDateTime(backup.savedAt)} (${Utils.fmtCompact(backup.balance)})` : 'Не создана'}</span></div>
            </div>

            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <button type="button" class="btn btn-ghost" data-action="manual-save">Сохранить сейчас</button>
              <button type="button" class="btn btn-ghost" data-action="create-backup">Создать бэкап</button>
              <button type="button" class="btn btn-ghost" data-action="restore-backup" ${!backup ? 'disabled' : ''}>Восстановить бэкап</button>
              <button type="button" class="btn btn-ghost" data-action="export-json">Экспорт JSON</button>
            </div>

            <div class="field">
              <label class="field-label" for="import-json-input">Импорт прогресса из файла JSON</label>
              <input type="file" id="import-json-input" accept=".json,application/json" class="input" style="padding-top:8px;height:40px;font-size:12px;">
            </div>

            <div class="notice">Данные хранятся исключительно в localStorage вашего браузера. Поскольку это одиночная игра, локальное хранилище не защищено от ручного редактирования.</div>

            <div style="border-top:1px solid var(--border-subtle);padding-top:12px;">
              <button type="button" class="btn btn-danger-outline btn-block" data-action="request-reset">Сбросить весь прогресс</button>
            </div>
          `;
          Render.openModal('settings', 'Профиль и сохранения', body, '<button type="button" class="btn btn-ghost" data-action="close-modal">Закрыть</button>');
        },

        openNewProfile() {
          ui.regModalStep = 1;
          ui.regModalGender = '';
          Account.openModal('accounts');
        },

        openAssetPreview(kind, id) {
          const isEstate = kind === 'estate';
          const item = isEstate ? RealEstate.getSpec(id) : Property.getSpec(id);
          if (!item) return;
          const rec = isEstate ? state.realEstate.owned[id] : state.property[id];
          const isOwned = Boolean(rec);
          const locked = !isOwned && state.player.level < item.reqLevel;
          const src = ASSET_LARGE[id] || ASSET_IMAGES[id];
          const fb = ASSET_FALLBACKS[id] || ASSET_IMAGES[id] || '';
          const price = isEstate ? RealEstate.getMarketPrice(item) : item.price;
          const curVal = isOwned ? (isEstate ? RealEstate.getOwnedValue(item, rec) : Property.getCurrentValue(item, rec)) : 0;
          const sellVal = isOwned ? (isEstate ? RealEstate.getSellValue(item, rec) : curVal) : 0;
          const pb = Economy.getPassiveBreakdown();
          const isRes = isEstate && state.realEstate.residenceId === id;
          const catNames = { watches: 'Часы и ценности', cars: 'Автомобили', aviation: 'Авиация и яхты', art: 'Искусство' };
          const chip = isEstate ? `${item.type === 'res' ? 'Жилая' : 'Коммерческая'} · ${item.location}` : (catNames[item.cat] || 'Имущество');

          const body = `
            <div class="modal-photo-banner">
              ${src ? `<img data-fade-img src="${src}" ${fb ? `data-fallback-src="${fb}"` : ''} alt="${Utils.escapeHtml(item.name)}" loading="eager" decoding="async" referrerpolicy="no-referrer">` : ''}
              <span class="asset-photo-chip">${Utils.escapeHtml(chip)}</span>
              <span class="asset-photo-pill ${isRes ? 'pos' : (isOwned ? 'gold' : '')}">${isRes ? 'Мой дом' : (isOwned ? 'В собственности' : `Ур. ${item.reqLevel}`)}</span>
            </div>
            <p class="text-sec" style="font-size:13.5px;line-height:1.5;">${Utils.escapeHtml(item.desc)}</p>
            <div class="item-metrics">
              <div class="item-metric-row"><span>${isOwned ? 'Текущая оценка' : 'Стоимость'}</span><span class="text-gold">${Utils.fmtMoney(isOwned ? curVal : price)}</span></div>
              ${isOwned ? `<div class="item-metric-row"><span>Цена продажи</span><span>${Utils.fmtMoney(sellVal)}</span></div>` : ''}
              ${isEstate
                ? `<div class="item-metric-row"><span>Арендный доход</span><span class="text-pos">+${Utils.fmtCost(item.rent * (1 + (rec?.reno || 0) * 0.28) * pb.rentMult)}/с</span></div>`
                : `<div class="item-metric-row"><span>Постоянный бонус</span><span class="text-pos">${Utils.escapeHtml(item.bonusLabel)}</span></div>`}
              <div class="item-metric-row"><span>Престиж</span><span class="text-gold">+${Utils.fmtGrouped(item.prestige, 0)} ★</span></div>
              <div class="item-metric-row"><span>Содержание</span><span class="${item.upkeep ? 'text-neg' : 'text-muted'}">${item.upkeep ? `−${Utils.fmtCost(item.upkeep)}/с` : 'Нет'}</span></div>
              ${!isEstate && item.appreciates ? `<div class="item-metric-row"><span>Динамика</span><span class="text-pos">Коллекционный рост цены</span></div>` : ''}
            </div>
          `;
          const foot = `
            <button type="button" class="btn btn-ghost" data-action="close-modal">Закрыть</button>
            ${isOwned
              ? `<button type="button" class="btn btn-danger-outline" data-action="${isEstate ? 'sell-estate' : 'sell-prop'}" data-id="${Utils.escapeHtml(id)}">Продать · ${Utils.fmtCost(sellVal)}</button>`
              : `<button type="button" class="btn btn-gold" data-action="${isEstate ? 'buy-estate' : 'buy-prop'}" data-id="${Utils.escapeHtml(id)}" data-close-modal="1" ${locked || state.player.balance < price - 1e-9 ? 'disabled' : ''}>${locked ? `Нужен уровень ${item.reqLevel}` : `Купить · ${Utils.fmtCost(price)}`}</button>`}
          `;
          Render.openModal('asset-preview', item.name, body, foot, true);
        },

        openCandidateCV(id) {
          Staff.ensurePool();
          let isHired = false;
          let emp = state.staff.candidates.find((c) => c.id === id);
          if (!emp) {
            emp = state.staff.roster.find((m) => m.id === id);
            isHired = Boolean(emp);
          }
          if (!emp) return;
          const role = Staff.getRole(emp.roleId) || CATALOG.EMPLOYEES[0];
          const edu = Staff.getEdu(emp.eduId);
          const trait = Staff.getTrait(emp.traitId);
          const grade = Staff.GRADES[emp.grade] || Staff.GRADES.junior;
          const av = Staff.avatarUrl(emp);
          const initials = emp.name.split(' ').map((w) => w.charAt(0)).join('').slice(0, 2).toUpperCase();
          const effects = Staff.formatEffects(emp, Economy.getStaffMultiplier());
          const chk = !isHired ? Staff.canHire(emp) : { ok: true };
          const trainCost = isHired ? Staff.getTrainCost(emp) : 0;
          const trainMax = isHired && (emp.trainLevel || 0) >= Staff.MAX_TRAIN;

          const body = `
            <div class="acc-hero" style="padding:15px;">
              <div class="staff-avatar lg">
                ${Utils.escapeHtml(initials)}
                ${av ? `<img data-fade-img src="${av}" alt="${Utils.escapeHtml(emp.name)}" loading="eager" decoding="async" referrerpolicy="no-referrer">` : ''}
              </div>
              <div class="acc-hero-meta">
                <div class="item-card-kicker">${Utils.escapeHtml(role.name)} · ${isHired ? 'В вашем штате' : 'Кандидат'}</div>
                <div class="acc-name" style="font-size:20px;">${Utils.escapeHtml(emp.name)}</div>
                <div class="text-sec" style="font-size:12.5px;margin-top:3px;">${Staff.fmtYears(emp.age)} · опыт работы ${Staff.fmtYears(emp.expYears)}</div>
              </div>
              <div class="staff-score-pill ${grade.id}">
                <span class="staff-score-num">${emp.rating}</span>
                <span class="staff-score-tag">${grade.label}</span>
              </div>
            </div>

            <div class="staff-edu-box" style="padding:11px 13px;">
              ${ICONS.education}
              <div>
                <div class="staff-edu-title">${Utils.escapeHtml(edu.label)} — ${Utils.escapeHtml(emp.school)}</div>
                <div class="staff-edu-sub">Направление: ${Utils.escapeHtml(emp.faculty)} · множитель диплома ×${edu.mult.toFixed(2)}</div>
              </div>
            </div>

            <div class="skill-bars">
              <div class="skill-row"><span>Аналитика</span><div class="skill-track"><div class="skill-fill an" style="width:${emp.skills.analytics}%"></div></div><strong>${emp.skills.analytics}</strong></div>
              <div class="skill-row"><span>Управление</span><div class="skill-track"><div class="skill-fill mg" style="width:${emp.skills.management}%"></div></div><strong>${emp.skills.management}</strong></div>
              <div class="skill-row"><span>Эффективность</span><div class="skill-track"><div class="skill-fill ex" style="width:${emp.skills.execution}%"></div></div><strong>${emp.skills.execution}</strong></div>
            </div>

            <div class="item-metrics">
              <div class="stat-box-label" style="margin-bottom:2px;">Знания и компетенции</div>
              ${emp.knowledge.map((kid) => {
                const k = Staff.getKnowledge(kid);
                return k ? `<div class="item-metric-row"><span>${Utils.escapeHtml(k.label)}</span><span class="text-pos">${Utils.escapeHtml(k.hint)}</span></div>` : '';
              }).join('')}
              <div class="item-metric-row" style="border-top:1px solid var(--border-subtle);padding-top:6px;margin-top:2px;">
                <span class="text-gold">✦ Характер: ${Utils.escapeHtml(trait.label)}</span>
                <span class="text-gold">${Utils.escapeHtml(trait.hint)}</span>
              </div>
            </div>

            <div class="item-metrics">
              <div class="stat-box-label" style="margin-bottom:2px;">Итоговые показатели (с учётом обучения штата)</div>
              <div class="item-metric-row"><span>Все бонусы</span><span class="text-pos" style="text-align:right;">${effects.join(' · ') || '—'}</span></div>
              <div class="item-metric-row"><span>Зарплата</span><span class="text-neg">−${Utils.fmtMoney(emp.stats.salary)}/с (${Utils.fmtCost(emp.stats.salary * 60)}/мин)</span></div>
              ${isHired
                ? `<div class="item-metric-row"><span>Повышение квалификации</span><span>${emp.trainLevel || 0} / ${Staff.MAX_TRAIN}</span></div>`
                : `<div class="item-metric-row"><span>Стоимость найма</span><span class="text-gold">${Utils.fmtMoney(emp.hireCost)}</span></div>`}
            </div>
          `;
          const foot = `
            <button type="button" class="btn btn-ghost" data-action="close-modal">Закрыть</button>
            ${isHired
              ? `<button type="button" class="btn btn-danger-outline" data-action="fire-staff" data-id="${Utils.escapeHtml(emp.id)}">Уволить</button>
                 <button type="button" class="btn btn-gold" data-action="train-staff" data-id="${Utils.escapeHtml(emp.id)}" data-reopen-cv="1" ${trainMax || state.player.balance < trainCost - 1e-9 ? 'disabled' : ''}>${trainMax ? 'Макс. разряд' : `Обучить · ${Utils.fmtCost(trainCost)}`}</button>`
              : `<button type="button" class="btn btn-gold" data-action="hire-candidate" data-id="${Utils.escapeHtml(emp.id)}" data-close-modal="1" ${!chk.ok ? 'disabled' : ''}>${!chk.ok && !chk.needCash ? Utils.escapeHtml(chk.reason) : `Нанять · ${Utils.fmtCost(emp.hireCost)}`}</button>`}
          `;
          Render.openModal('staff-cv', 'Резюме специалиста', body, foot, true);
        },

        openHeadhunt() {
          const unlocked = CATALOG.EMPLOYEES.filter((r) => r.reqLevel <= state.player.level);
          const defRole = unlocked[unlocked.length - 1] || CATALOG.EMPLOYEES[0];
          const defEdu = 'master';
          const cost = Staff.getHeadhuntCost(defRole.id, defEdu);
          const body = `
            <p class="text-sec" style="font-size:13px;">HR-агентство подберёт <strong>3 сильных кандидатов</strong> по выбранной должности, минимальному образованию и ключевому навыку и добавит их в начало вашего перечня.</p>
            <div class="field">
              <label class="field-label" for="hh-role">Должность</label>
              <select class="select" id="hh-role">
                ${unlocked.map((r) => `<option value="${r.id}" ${r.id === defRole.id ? 'selected' : ''}>${Utils.escapeHtml(r.name)} — ${Utils.escapeHtml(r.role)}</option>`).join('')}
              </select>
            </div>
            <div class="form-grid-2">
              <div class="field">
                <label class="field-label" for="hh-edu">Мин. образование</label>
                <select class="select" id="hh-edu">
                  ${Staff.EDU_TIERS.map((e) => `<option value="${e.id}" ${e.id === defEdu ? 'selected' : ''}>${e.label} (×${e.mult.toFixed(2)})</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label class="field-label" for="hh-focus">Упор на навык</label>
                <select class="select" id="hh-focus">
                  <option value="analytics">Аналитика (доход, налоги, комиссии)</option>
                  <option value="management">Управление (компании, аренда, ★)</option>
                  <option value="execution">Эффективность (отдача и ниже ФОТ)</option>
                </select>
              </div>
            </div>
            <div class="order-summary">
              <div class="summary-row"><span>Кандидатов в подборке</span><span class="mono text-pos">3 резюме</span></div>
              <div class="summary-row total"><span>Гонорар за подбор</span><span class="mono text-gold" id="hh-cost-val">${Utils.fmtMoney(cost)}</span></div>
            </div>
          `;
          const foot = `
            <button type="button" class="btn btn-ghost" data-action="close-modal">Отмена</button>
            <button type="button" class="btn btn-gold" id="hh-submit-btn" data-action="run-headhunt" ${state.player.balance < cost - 1e-9 ? 'disabled' : ''}>Подобрать · ${Utils.fmtCost(cost)}</button>
          `;
          Render.openModal('headhunt', 'Точный подбор сотрудников', body, foot);
        },

        openConfirm({ title, message, confirmText = 'Подтвердить', danger = false, keyword = '', image = '', imageFallback = '', imageCaption = '', onConfirm }) {
          ui.confirmCb = onConfirm;
          ui.confirmKeyword = keyword;
          const body = `
            ${image ? `
              <div class="modal-photo-banner compact">
                <img data-fade-img src="${image}" ${imageFallback ? `data-fallback-src="${imageFallback}"` : ''} alt="${Utils.escapeHtml(imageCaption || title)}" loading="eager" decoding="async" referrerpolicy="no-referrer">
                ${imageCaption ? `<span class="asset-photo-chip">${Utils.escapeHtml(imageCaption)}</span>` : ''}
              </div>
            ` : ''}
            <p style="font-size:13.5px;color:var(--text-secondary);line-height:1.5;">${Utils.escapeHtml(message)}</p>
            ${keyword ? `
              <div class="field">
                <label class="field-label" for="confirm-keyword-input">Введите <strong class="mono text-neg">${Utils.escapeHtml(keyword)}</strong> для подтверждения</label>
                <input type="text" class="input mono" id="confirm-keyword-input" autocomplete="off" placeholder="${Utils.escapeHtml(keyword)}">
              </div>
            ` : ''}
          `;
          const foot = `
            <button type="button" class="btn btn-ghost" data-action="close-modal">Отмена</button>
            <button type="button" class="btn ${danger ? 'btn-sell' : 'btn-gold'}" id="confirm-ok-btn" data-action="confirm-ok" ${keyword ? 'disabled' : ''}>${Utils.escapeHtml(confirmText)}</button>
          `;
          Render.openModal('confirm', title, body, foot);
          if (keyword) setTimeout(() => document.getElementById('confirm-keyword-input')?.focus(), 40);
        }
      };

      // =========================================================================
      // 14. EVENTS — Централизованные обработчики пользовательских действий
      // =========================================================================
      const Events = {
        syncTerminalDOM(prefix) {
          const isQuick = prefix === 'quick';
          const ticker = isQuick ? ui.quickModalCoin : state.prefs.selectedCoin;
          const side = isQuick ? ui.quickSide : ui.tradeSide;
          const qtyVal = isQuick ? ui.quickQty : ui.tradeQty;
          const usdVal = isQuick ? ui.quickUsd : ui.tradeUsd;
          const err = isQuick ? ui.quickError : ui.tradeError;
          const container = isQuick
            ? document.querySelector('#modal-body > div')
            : document.getElementById('terminal-body');
          if (container) {
            container.innerHTML = Render.renderTerminalFormHtml(prefix, ticker, side, qtyVal, usdVal, err) + (isQuick ? '' : Render.terminalHintHtml());
          }
        },

        applyPct(prefix, pct) {
          const isQuick = prefix === 'quick';
          const ticker = isQuick ? ui.quickModalCoin : state.prefs.selectedCoin;
          const side = isQuick ? ui.quickSide : ui.tradeSide;
          const coin = Market.getCoin(ticker);
          if (!coin) return;
          let qty = 0;
          if (side === 'buy') {
            const maxQ = Trading.maxBuyQty(coin.ticker);
            qty = pct >= 1 ? maxQ : Utils.floorQty(maxQ * pct, 8);
          } else {
            const h = state.portfolio[coin.ticker];
            qty = h ? (pct >= 1 ? h.qty : Utils.floorQty(h.qty * pct, 8)) : 0;
          }
          const qtyStr = Utils.qtyToInput(qty, 8);
          const usdStr = qty > 0 ? Utils.roundMoney(qty * coin.price).toFixed(2) : '';
          if (isQuick) {
            ui.quickQty = qtyStr; ui.quickUsd = usdStr; ui.quickError = '';
          } else {
            ui.tradeQty = qtyStr; ui.tradeUsd = usdStr; ui.tradeError = ''; ui.tradeLastEdited = 'qty';
          }
          const qi = document.getElementById(`${prefix}-qty`);
          const uiInp = document.getElementById(`${prefix}-usd`);
          if (qi) qi.value = qtyStr;
          if (uiInp) uiInp.value = usdStr;
          Render.updateTerminalQuote(prefix);
        },

        submitTrade(prefix) {
          // Cloud trading is deliberately fail-closed until the exchange UI,
          // server tax accounting and authenticated trade flow are fully wired.
          if (window.AurumCloud?.snapshot?.().user) {
            const message = 'Облачная торговля временно отключена до завершения серверной синхронизации.';
            if (prefix === 'quick') ui.quickError = message;
            else ui.tradeError = message;
            Render.updateTerminalQuote(prefix);
            return { ok: false, error: message };
          }
          const isQuick = prefix === 'quick';
          const ticker = isQuick ? ui.quickModalCoin : state.prefs.selectedCoin;
          const side = isQuick ? ui.quickSide : ui.tradeSide;
          const qtyVal = isQuick ? ui.quickQty : ui.tradeQty;
          const res = (!isQuick && ui.orderType === 'limit')
            ? Trading.placeLimitOrder(ticker, side, qtyVal, ui.tradeLimitPrice)
            : Trading.execute(ticker, side, qtyVal);
          if (!res.ok) {
            if (isQuick) ui.quickError = res.error;
            else ui.tradeError = res.error;
            Render.updateTerminalQuote(prefix);
            return res;
          }
          if (isQuick) {
            Render.closeModal();
          } else {
            ui.tradeQty = '';
            ui.tradeUsd = '';
            ui.tradeLimitPrice = '';
            ui.tradeError = '';
          }
          Render.all();
          if (!isQuick && side === 'sell' && Onboarding.isActive() && Onboarding.getSteps()[ui.onboardStep]?.target === '#term-submit') {
            requestAnimationFrame(() => { if (Onboarding.isActive()) Onboarding.next(); });
          }
          return res;
        },

        bind() {
          document.addEventListener('click', async (e) => {
            const navEl = e.target.closest('[data-nav]');
            if (navEl) {
              const target = navEl.getAttribute('data-nav');
              if (NAV_ITEMS.some((n) => n.id === target)) {
                ui.activeTab = target;
                ui.coinSearch = '';
                if (target === 'exchange' && ui.coinFilter === 'system') ui.coinFilter = 'all';
                Render.closeSheet();
                Render.nav();
                Render.section();
                window.scrollTo(0, 0);
              }
              return;
            }

            const actEl = e.target.closest('[data-action]');
            if (!actEl) {
              if (e.target.id === 'modal-backdrop') Render.closeModal();
              if (e.target.id === 'mobile-sheet') Render.closeSheet();
              return;
            }

            const action = actEl.getAttribute('data-action');
            const ticker = actEl.getAttribute('data-ticker');
            const id = actEl.getAttribute('data-id');

            switch (action) {
              case 'toggle-pause':
                Market.togglePause();
                break;
              case 'open-sheet':
                Render.openSheet();
                break;
              case 'close-sheet':
                Render.closeSheet();
                break;
              case 'close-modal':
                Render.closeModal();
                break;
              case 'open-daily':
                Render.closeSheet();
                Render.openDaily();
                break;
              case 'open-achievements':
                Render.closeSheet();
                Render.openAchievements();
                break;
              case 'open-settings':
                Render.closeSheet();
                Render.openSettings();
                break;
              case 'open-new-profile':
                Render.openNewProfile();
                break;

              case 'chart-mode': {
                const mode = actEl.getAttribute('data-mode');
                if (['price', 'portfolio', 'balance'].includes(mode)) {
                  state.prefs.chartMode = mode;
                  Storage.save(true);
                  Render.section();
                  if (actEl.getAttribute('data-scroll') === 'chart') {
                    document.querySelector('.exchange-top')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }
                }
                break;
              }
              case 'chart-range': {
                const range = actEl.getAttribute('data-range');
                if (['1h', '24h', '7d', '30d', 'all'].includes(range)) {
                  state.prefs.chartRange = range;
                  Storage.save(true);
                  Render.section();
                }
                break;
              }

              case 'select-coin': {
                if (!ticker) break;
                state.prefs.selectedCoin = ticker;
                state.prefs.chartMode = 'price';
                Storage.save(true);
                if (ui.activeTab === 'exchange') {
                  document.querySelectorAll('.coin-card').forEach((card) => {
                    card.classList.toggle('selected', card.getAttribute('data-ticker') === ticker);
                  });
                  const priceTab = document.querySelector('[data-action="chart-mode"][data-mode="price"]');
                  if (priceTab) priceTab.textContent = `Цена (${ticker})`;
                  document.querySelectorAll('[data-action="chart-mode"]').forEach((b) => {
                    b.classList.toggle('active-gold', b.getAttribute('data-mode') === 'price');
                  });
                  const meta = document.getElementById('chart-meta');
                  if (meta) meta.innerHTML = Render.renderChartMetaHtml();
                  Charts.updateMain();
                  ui.tradeLimitPrice = '';
                  ui.tradeError = '';
                  Events.syncTerminalDOM('term');
                } else {
                  ui.activeTab = 'exchange';
                  if (ui.coinFilter === 'system') ui.coinFilter = 'all';
                  Render.nav();
                  Render.section();
                  window.scrollTo(0, 0);
                }
                break;
              }

              case 'select-trade': {
                e.stopPropagation();
                if (!ticker) break;
                const side = actEl.getAttribute('data-side') === 'sell' ? 'sell' : 'buy';
                state.prefs.selectedCoin = ticker;
                ui.tradeSide = side;
                ui.tradeQty = '';
                ui.tradeUsd = '';
                ui.tradeLimitPrice = '';
                ui.tradeError = '';
                Storage.save(true);
                if (ui.activeTab !== 'exchange') {
                  ui.activeTab = 'exchange';
                  Render.nav();
                  Render.section();
                } else {
                  document.querySelectorAll('.coin-card').forEach((card) => {
                    card.classList.toggle('selected', card.getAttribute('data-ticker') === ticker);
                  });
                  Events.syncTerminalDOM('term');
                  const priceTab = document.querySelector('[data-action="chart-mode"][data-mode="price"]');
                  if (priceTab) priceTab.textContent = `Цена (${ticker})`;
                  if (state.prefs.chartMode === 'price') {
                    const meta = document.getElementById('chart-meta');
                    if (meta) meta.innerHTML = Render.renderChartMetaHtml();
                    Charts.updateMain();
                  }
                }
                const tp = document.getElementById('terminal-panel');
                if (tp) {
                  tp.classList.remove('pulse-focus');
                  void tp.offsetWidth;
                  tp.classList.add('pulse-focus');
                  if (window.innerWidth < 1220) {
                    tp.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }
                }
                setTimeout(() => document.getElementById('term-qty')?.focus(), 120);
                break;
              }

              case 'quick-trade': {
                e.stopPropagation();
                if (!ticker) break;
                Render.openQuickTrade(ticker, actEl.getAttribute('data-side') === 'sell' ? 'sell' : 'buy');
                break;
              }

              case 'delete-coin': {
                e.stopPropagation();
                if (!ticker) break;
                const h = state.portfolio[ticker];
                if (h && h.qty > 1e-8) {
                  Render.toast('Невозможно удалить', `Сначала продайте ${Utils.fmtQty(h.qty)} ${ticker} из портфеля.`, 'warn');
                  break;
                }
                Render.openConfirm({
                  title: `Удалить монету ${ticker}?`,
                  message: `Актив ${ticker} будет снят с торгов без возможности восстановления. История прошлых сделок сохранится.`,
                  confirmText: 'Удалить',
                  danger: true,
                  onConfirm: () => {
                    Market.deleteCustomCoin(ticker);
                    Render.closeModal();
                    Render.all();
                  }
                });
                break;
              }

              case 'term-side':
              case 'quick-side': {
                const prefix = action === 'quick-side' ? 'quick' : 'term';
                const side = actEl.getAttribute('data-side') === 'sell' ? 'sell' : 'buy';
                if (prefix === 'quick') {
                  ui.quickSide = side;
                  ui.quickError = '';
                } else {
                  ui.tradeSide = side;
                  ui.tradeError = '';
                  if (ui.orderType === 'limit') {
                    const c = Market.getCoin(state.prefs.selectedCoin);
                    ui.tradeLimitPrice = c ? String(Utils.roundPrice(c.price * (side === 'buy' ? 0.97 : 1.03))) : '';
                  }
                }
                Events.syncTerminalDOM(prefix);
                break;
              }

              case 'term-pct':
              case 'quick-pct': {
                const prefix = action === 'quick-pct' ? 'quick' : 'term';
                const pct = Number(actEl.getAttribute('data-pct')) || 0;
                Events.applyPct(prefix, pct);
                break;
              }

              case 'term-submit':
              case 'quick-submit': {
                Events.submitTrade(action === 'quick-submit' ? 'quick' : 'term');
                break;
              }

              case 'coin-filter': {
                ui.coinFilter = actEl.getAttribute('data-filter') || 'all';
                document.querySelectorAll('[data-action="coin-filter"]').forEach((b) => {
                  b.classList.toggle('active', b.getAttribute('data-filter') === ui.coinFilter);
                });
                Render.updateCoinsGridOnly();
                break;
              }

              case 'reset-coin-filter': {
                ui.coinFilter = 'all';
                ui.coinSearch = '';
                ui.coinSort = 'default';
                Render.section();
                break;
              }

              case 'trade-filter': {
                ui.tradeFilter = actEl.getAttribute('data-filter') || 'all';
                Render.section();
                break;
              }

              case 'pick-glyph': {
                const g = actEl.getAttribute('data-glyph') || '✦';
                const inp = document.getElementById('cc-symbol');
                if (inp) { inp.value = g; Render.updateCoinCreatorPreview(); }
                break;
              }

              case 'buy-upgrade':
                if (window.AurumCloud?.snapshot?.().user) void runCloudBusinessAction('upgrade', id);
                else if (Upgrades.buy(id)) Render.all();
                break;
              case 'buy-company':
                if (window.AurumCloud?.snapshot?.().user) void runCloudBusinessAction('company', id);
                else if (Business.buyCompany(id)) Render.all();
                break;
              case 'staff-tab':
                ui.staffTab = actEl.getAttribute('data-tab') === 'roster' ? 'roster' : 'market';
                Render.section();
                break;
              case 'staff-reset-filters':
                ui.staffRole = 'all';
                ui.staffEdu = 'all';
                ui.staffGrade = 'all';
                Render.section();
                break;
              case 'staff-refresh':
                if (window.AurumCloud?.snapshot?.().user) {
                  void runCloudStaffAction('refresh');
                } else if (Staff.refreshPool()) Render.all();
                break;
              case 'open-headhunt':
                Render.openHeadhunt();
                break;
              case 'run-headhunt': {
                if (window.AurumCloud?.snapshot?.().user) {
                  Render.toast('Подбор сотрудников', 'Серверный подбор персонала ещё не подключён. Локальный найм отключён для облачного аккаунта.', 'warn');
                  break;
                }
                const roleId = document.getElementById('hh-role')?.value;
                const eduId = document.getElementById('hh-edu')?.value;
                const focus = document.getElementById('hh-focus')?.value;
                if (Staff.headhunt({ roleId, eduId, focus })) {
                  Render.closeModal();
                  Render.all();
                }
                break;
              }
              case 'hire-candidate':
                if (window.AurumCloud?.snapshot?.().user) {
                  void runCloudStaffAction('hire', id).then((ok) => {
                    if (ok && actEl.getAttribute('data-close-modal') === '1') Render.closeModal();
                  });
                  break;
                }
                if (Staff.hire(id)) {
                  if (actEl.getAttribute('data-close-modal') === '1') Render.closeModal();
                  Render.all();
                }
                break;
              case 'train-staff':
                if (window.AurumCloud?.snapshot?.().user) {
                  const reopen = actEl.getAttribute('data-reopen-cv') === '1';
                  void runCloudStaffAction('train', id).then((ok) => {
                    if (ok && reopen) Render.openCandidateCV(id);
                  });
                  break;
                }
                if (Staff.train(id)) {
                  const reopen = actEl.getAttribute('data-reopen-cv') === '1';
                  Render.all();
                  if (reopen) Render.openCandidateCV(id);
                }
                break;
              case 'open-cv':
                if (id) Render.openCandidateCV(id);
                break;
              case 'fire-staff': {
                const emp = state.staff?.roster?.find((m) => m.id === id);
                if (!emp) break;
                const role = Staff.getRole(emp.roleId);
                Render.openConfirm({
                  title: `Уволить ${emp.name}?`,
                  message: `${role ? role.name : 'Сотрудник'} (рейтинг ${emp.rating}) покинет команду. Освободится 1 рабочее место, а фонд оплаты труда снизится на ${Utils.fmtMoney(emp.stats.salary)}/с.`,
                  confirmText: 'Уволить',
                  danger: true,
                  onConfirm: () => {
                    if (window.AurumCloud?.snapshot?.().user) {
                      void runCloudStaffAction('fire', id);
                    } else if (Staff.fire(id)) {
                      Render.all();
                    }
                    Render.closeModal();
                  }
                });
                break;
              }
              case 'preview-asset': {
                const kind = actEl.getAttribute('data-kind');
                if ((kind === 'estate' || kind === 'property') && id) Render.openAssetPreview(kind, id);
                break;
              }
              case 'partner-avail':
                ui.partnerOnlyAvail = !ui.partnerOnlyAvail;
                if (ui.activeTab === 'family') Render.section();
                break;
              case 'attract-investor':
                if (Investors.attract(id)) Render.all();
                break;
              case 'buyout-investor': {
                const inv = CATALOG.INVESTORS.find((i) => i.id === id);
                if (!inv) break;
                Render.openConfirm({
                  title: 'Выкуп доли инвестора',
                  message: `Выкупить ${Math.round(inv.equity * 100)}% у «${inv.name}» за ${Utils.fmtMoney(inv.buyout)}? Выплаты дивидендов прекратятся, а временный бонус инвестора также перестанет действовать.`,
                  confirmText: `Выкупить · ${Utils.fmtMoney(inv.buyout)}`,
                  onConfirm: () => {
                    if (Investors.buyout(id)) Render.all();
                    Render.closeModal();
                  }
                });
                break;
              }
              case 'pay-tax': {
                if (window.AurumCloud?.snapshot?.().user) {
                  const payment = await window.AurumCloud.payTaxes();
                  if (!payment.ok) {
                    Render.toast('Не удалось оплатить налог', payment.error || 'Ошибка серверной оплаты.', 'error');
                    break;
                  }
                  const cloudSnapshot = window.AurumCloud.snapshot();
                  if (cloudSnapshot.wallet) state.player.balance = cloudSnapshot.wallet.cash;
                  const paidAmount = Number(payment.receipt?.amount || payment.data?.amount || 0);
                  state.taxes.totalPaid = Utils.roundMoney((state.taxes.totalPaid || 0) + paidAmount);
                  state.taxes.history.unshift({id:Utils.uid('tax'),type:'manual',amount:paidAmount,rate:Economy.getTaxRate(),t:Date.now()});
                  if (state.taxes.history.length > CONFIG.MAX_TAX_HISTORY) state.taxes.history.length = CONFIG.MAX_TAX_HISTORY;
                  const taxState = await window.AurumCloud.getTaxState();
                  if (taxState.ok && taxState.data) {
                    state.taxes.accrued = Utils.roundMoney(Number(taxState.data.accrued_tax || 0) + Number(taxState.data.penalties || 0));
                    state.taxes.penalties = Utils.roundMoney(Number(taxState.data.penalties || 0));
                    state.taxes.overdue = Boolean(taxState.data.overdue);
                    state.taxes.nextCycleSec = Utils.clamp(Math.ceil(Number(taxState.data.remaining_game_seconds || CONFIG.TAX_CYCLE_SECONDS)), 1, CONFIG.TAX_CYCLE_SECONDS);
                  }
                  Render.all();
                  Render.toast('Налог оплачен', `Оплачено ${Utils.fmtMoney(Number(payment.receipt?.amount || payment.data?.amount || 0))}.`, 'success');
                } else if (Taxes.pay(false)) {
                  Render.all();
                }
                break;
              }

              case 'claim-daily':
                if (Economy.claimDaily()) {
                  Render.all();
                  Render.openDaily();
                }
                break;
              case 'claim-ach':
                if (Economy.claimAchievement(id)) {
                  Render.all();
                  Render.openAchievements();
                }
                break;
              case 'claim-all-ach':
                if (Economy.claimAllAchievements()) {
                  Render.all();
                  Render.openAchievements();
                }
                break;

              case 'open-wealth':
                Render.closeSheet();
                Render.openWealth();
                break;

              case 'order-type': {
                const tp = actEl.getAttribute('data-type') === 'limit' ? 'limit' : 'market';
                ui.orderType = tp;
                ui.tradeError = '';
                if (tp === 'limit' && !ui.tradeLimitPrice) {
                  const c = Market.getCoin(state.prefs.selectedCoin);
                  if (c) ui.tradeLimitPrice = String(Utils.roundPrice(c.price * (ui.tradeSide === 'buy' ? 0.97 : 1.03)));
                }
                Render.section();
                break;
              }
              case 'fill-limit-hint': {
                const c = Market.getCoin(state.prefs.selectedCoin);
                if (c) {
                  ui.tradeLimitPrice = String(Utils.roundPrice(c.price * (ui.tradeSide === 'buy' ? 0.97 : 1.03)));
                  const inp = document.getElementById('term-limit-price');
                  if (inp) inp.value = ui.tradeLimitPrice;
                  ui.tradeError = '';
                  Render.updateTerminalQuote('term');
                }
                break;
              }
              case 'cancel-limit':
                if (id && Trading.cancelLimitOrder(id)) Render.section();
                break;

              // Real Estate
              case 'estate-filter':
                ui.estateFilter = actEl.getAttribute('data-filter') || 'all';
                Render.section();
                break;
              case 'asset-goal-toggle': {
                const kind = actEl.getAttribute('data-kind');
                const item = kind === 'estate' ? RealEstate.getSpec(id) : kind === 'property' ? Property.getSpec(id) : null;
                const owned = kind === 'estate' ? state.realEstate.owned : state.property;
                if (!item || owned[id]) break;
                const current = state.prefs.assetGoal;
                state.prefs.assetGoal = current && current.kind === kind && current.id === id ? null : { kind, id };
                Storage.save(true);
                Render.section();
                break;
              }
              case 'asset-goal-clear':
                state.prefs.assetGoal = null;
                Storage.save(true);
                Render.section();
                break;
              case 'asset-goal-view': {
                const goal = state.prefs.assetGoal;
                if (!goal) break;
                ui.activeTab = goal.kind === 'estate' ? 'realestate' : 'property';
                if (goal.kind === 'estate') ui.estateFilter = 'all';
                else ui.propFilter = 'all';
                Render.nav();
                Render.section();
                requestAnimationFrame(() => {
                  const card = document.querySelector(`.asset-card[data-asset-card="${goal.kind}"][data-asset-id="${CSS.escape(goal.id)}"]`);
                  if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
                });
                break;
              }
              case 'buy-estate':
                if (window.AurumCloud?.snapshot?.().user) {
                  if (await runCloudAssetAction('purchase','real_estate',id) && actEl.getAttribute('data-close-modal') === '1') Render.closeModal();
                } else if (RealEstate.buy(id)) {
                  if (actEl.getAttribute('data-close-modal') === '1') Render.closeModal();
                  Render.all();
                }
                break;
              case 'reno-estate':
                if (window.AurumCloud?.snapshot?.().user) await runCloudAssetAction('renovate','real_estate',id);
                else if (RealEstate.renovate(id)) Render.all();
                break;
              case 'toggle-residence':
                if (window.AurumCloud?.snapshot?.().user) {
                  const targetResidence = state.realEstate.residenceId === id ? null : id;
                  await runCloudAssetAction('residence','real_estate',targetResidence);
                } else if (RealEstate.toggleResidence(id)) Render.all();
                break;
              case 'sell-estate': {
                const item = RealEstate.getSpec(id);
                const rec = state.realEstate.owned[id];
                if (!item || !rec) break;
                const val = RealEstate.getSellValue(item, rec);
                const profit = Utils.roundMoney(val - rec.buyCost);
                Render.openConfirm({
                  title: `Продать «${item.name}»?`,
                  message: window.AurumCloud?.snapshot?.().user
                    ? `Серверная оценка выплаты: ${Utils.fmtMoney(val)}. Налоговый учёт продажи будет подключён отдельным этапом.`
                    : `Вы получите ${Utils.fmtMoney(val)} (с учётом комиссии сделки 6%). Результат: ${Utils.fmtMoney(profit, true)}. Прибыль облагается налогом.`,
                  image: ASSET_IMAGES[item.id],
                  imageFallback: ASSET_FALLBACKS[item.id],
                  imageCaption: `${item.name} · ${item.location}`,
                  confirmText: `Продать · ${Utils.fmtCost(val)}`,
                  danger: true,
                  onConfirm: async () => {
                    if (window.AurumCloud?.snapshot?.().user) await runCloudAssetAction('sell','real_estate',id);
                    else if (RealEstate.sell(id)) Render.all();
                    Render.closeModal();
                  }
                });
                break;
              }

              // Property / Luxury
              case 'prop-filter':
                ui.propFilter = actEl.getAttribute('data-filter') || 'all';
                Render.section();
                break;
              case 'buy-prop':
                if (window.AurumCloud?.snapshot?.().user) {
                  if (await runCloudAssetAction('purchase','property',id) && actEl.getAttribute('data-close-modal') === '1') Render.closeModal();
                } else if (Property.buy(id)) {
                  if (actEl.getAttribute('data-close-modal') === '1') Render.closeModal();
                  Render.all();
                }
                break;
              case 'sell-prop': {
                const item = Property.getSpec(id);
                const rec = state.property[id];
                if (!item || !rec) break;
                const val = Property.getCurrentValue(item, rec);
                Render.openConfirm({
                  title: `Продать «${item.name}»?`,
                  message: `За предмет будет зачислено ${Utils.fmtMoney(val)}. Вы потеряете +${item.prestige} ★ престижа и бонус «${item.bonusLabel}».` + (window.AurumCloud?.snapshot?.().user ? ' Налоговый учёт продажи пока не подключён.' : ''),
                  image: ASSET_IMAGES[item.id],
                  imageFallback: ASSET_FALLBACKS[item.id],
                  imageCaption: `${item.name} · +${item.prestige} ★`,
                  confirmText: `Продать · ${Utils.fmtCost(val)}`,
                  danger: true,
                  onConfirm: async () => {
                    if (window.AurumCloud?.snapshot?.().user) await runCloudAssetAction('sell','property',id);
                    else if (Property.sell(id)) Render.all();
                    Render.closeModal();
                  }
                });
                break;
              }

              // Education
              case 'edu-filter':
                ui.eduFilter = actEl.getAttribute('data-filter') || 'all';
                Render.section();
                break;
              case 'start-edu':
                if (Education.start(id)) Render.all();
                break;
              case 'rush-edu':
                if (Education.rush()) Render.all();
                break;
              case 'cancel-edu': {
                const act = state.education.active;
                if (!act) break;
                const refund = Utils.roundMoney((act.paidCost || 0) * 0.5);
                Render.openConfirm({
                  title: 'Прервать обучение?',
                  message: `Текущий прогресс курса будет потерян. На баланс вернётся 50% оплаты — ${Utils.fmtMoney(refund)}.`,
                  confirmText: 'Прервать',
                  danger: true,
                  onConfirm: () => {
                    if (Education.cancel()) Render.all();
                    Render.closeModal();
                  }
                });
                break;
              }

              // Social Events
              case 'attend-event': {
                const res = SocialEvents.attend(id);
                if (res) {
                  Render.all();
                  Render.openEventOutcome(res);
                }
                break;
              }
              case 'jump-insight': {
                if (!ticker) break;
                Render.closeModal();
                state.prefs.selectedCoin = ticker;
                state.prefs.chartMode = 'price';
                ui.tradeSide = 'buy';
                ui.orderType = 'market';
                ui.activeTab = 'exchange';
                Storage.save(true);
                Render.all();
                window.scrollTo(0, 0);
                break;
              }

              // Family
              case 'start-dating':
                if (Family.startDating(id)) Render.all();
                break;
              case 'open-custom-partner':
                Render.openCustomPartner();
                break;
              case 'confirm-custom-partner': {
                const nm = document.getElementById('cp-name')?.value || '';
                const rl = document.getElementById('cp-role')?.value || 'finance';
                if (Family.startCustomDating(nm, rl)) {
                  Render.closeModal();
                  Render.all();
                }
                break;
              }
              case 'family-act':
                if (Family.doAction(id)) Render.all();
                break;
              case 'open-wedding':
                Render.openWedding();
                break;
              case 'confirm-wedding': {
                const sn = document.getElementById('wedding-surname')?.value || '';
                if (Family.marry(id, sn)) {
                  Render.closeModal();
                  Render.all();
                }
                break;
              }
              case 'break-up':
                Render.openConfirm({
                  title: 'Завершить отношения?',
                  message: `Вы действительно хотите расстаться с ${state.family.partner?.name || 'партнёром'}?`,
                  confirmText: 'Расстаться',
                  danger: true,
                  onConfirm: () => {
                    if (Family.breakUp()) Render.all();
                    Render.closeModal();
                  }
                });
                break;
              case 'request-divorce': {
                const fee = Utils.roundMoney(state.player.balance * CONFIG.DIVORCE_FEE_RATE);
                Render.openConfirm({
                  title: 'Расторгнуть брак?',
                  message: `При разводе будет удержано 15% свободного баланса (${Utils.fmtMoney(fee)}). Бонус супруга и вычет за брак отключатся, а дети останутся с вами.`,
                  confirmText: 'Оформить развод',
                  danger: true,
                  onConfirm: () => {
                    if (Family.divorce()) Render.all();
                    Render.closeModal();
                  }
                });
                break;
              }
              case 'open-add-child':
                Render.openAddChild();
                break;
              case 'confirm-add-child': {
                const nm = document.getElementById('child-name-input')?.value || '';
                if (Family.addChild(nm)) {
                  Render.closeModal();
                  Render.all();
                }
                break;
              }
              case 'upgrade-child':
                if (Family.upgradeChild(id)) Render.all();
                break;

              case 'lb-save':
                Leaderboard.saveCurrentRecord();
                if (ui.activeTab === 'leaderboard') Render.section();
                break;
              case 'lb-switch':
                if (id) Leaderboard.switchProfile(id);
                break;
              case 'lb-delete':
                if (!id) break;
                Render.openConfirm({
                  title: 'Удалить запись рейтинга?',
                  message: 'Запись и связанный с ней резервный снимок профиля будут удалены из локального рейтинга. Активная игра не пострадает.',
                  confirmText: 'Удалить',
                  danger: true,
                  onConfirm: () => {
                    Leaderboard.deleteRecord(id);
                    Render.closeModal();
                    Render.section();
                  }
                });
                break;

              case 'confirm-new-profile': {
                const val = document.getElementById('new-profile-name')?.value || '';
                if (Leaderboard.createNewProfile(val)) Render.closeModal();
                break;
              }

              case 'save-player-name': {
                const val = (document.getElementById('set-player-name')?.value || '').trim().slice(0, 24);
                if (val.length < 2) {
                  Render.toast('Некорректное имя', 'Имя должно содержать от 2 до 24 символов.', 'error');
                  break;
                }
                state.player.name = val;
                Storage.save(true);
                Render.updateTopControls();
                if (ui.activeTab === 'leaderboard') Render.section();
                Render.toast('Имя обновлено', `Новое имя профиля: ${val}.`, 'success');
                break;
              }
              case 'manual-save':
                Storage.save(false);
                Render.openSettings();
                break;
              case 'create-backup':
                Storage.createBackup(false);
                Render.openSettings();
                break;
              case 'restore-backup':
                Render.openConfirm({
                  title: 'Восстановить резервную копию?',
                  message: 'Текущий несохранённый в бэкапе прогресс будет заменён состоянием из последней резервной копии.',
                  confirmText: 'Восстановить',
                  danger: true,
                  onConfirm: () => {
                    Storage.restoreBackup();
                    Render.closeModal();
                  }
                });
                break;
              case 'export-json':
                Storage.exportJSON();
                break;
              case 'request-reset':
                Render.openConfirm({
                  title: 'Сброс игрового прогресса',
                  message: 'Будет начата новая игра с капиталом $25 000. Все позиции, компании, улучшения, недвижимость, имущество, дипломы и семья текущей сессии сбросятся (перед сбросом автоматически создастся резервная копия).',
                  confirmText: 'Сбросить прогресс',
                  danger: true,
                  keyword: 'СБРОС',
                  onConfirm: () => {
                    Storage.resetProgress();
                    Render.closeModal();
                  }
                });
                break;
              case 'confirm-ok':
                if (typeof ui.confirmCb === 'function') ui.confirmCb();
                break;
            }
          });

          document.addEventListener('input', (e) => {
            const t = e.target;
            if (!t || !t.id) return;

            if (t.id === 'term-qty' || t.id === 'quick-qty') {
              const isQuick = t.id === 'quick-qty';
              const prefix = isQuick ? 'quick' : 'term';
              const val = t.value;
              const coin = Market.getCoin(isQuick ? ui.quickModalCoin : state.prefs.selectedCoin);
              const q = Utils.parsePositive(val);
              const usdStr = coin && Number.isFinite(q) ? Utils.roundMoney(q * coin.price).toFixed(2) : '';
              if (isQuick) { ui.quickQty = val; ui.quickUsd = usdStr; ui.quickError = ''; }
              else { ui.tradeQty = val; ui.tradeUsd = usdStr; ui.tradeError = ''; ui.tradeLastEdited = 'qty'; }
              const usdInp = document.getElementById(`${prefix}-usd`);
              if (usdInp) usdInp.value = usdStr;
              Render.updateTerminalQuote(prefix);
            } else if (t.id === 'term-usd' || t.id === 'quick-usd') {
              const isQuick = t.id === 'quick-usd';
              const prefix = isQuick ? 'quick' : 'term';
              const val = t.value;
              const coin = Market.getCoin(isQuick ? ui.quickModalCoin : state.prefs.selectedCoin);
              const usd = Utils.parsePositive(val);
              const qtyStr = coin && coin.price > 0 && Number.isFinite(usd)
                ? Utils.qtyToInput(Utils.roundQty(usd / coin.price, 8), 8) : '';
              if (isQuick) { ui.quickUsd = val; ui.quickQty = qtyStr; ui.quickError = ''; }
              else { ui.tradeUsd = val; ui.tradeQty = qtyStr; ui.tradeError = ''; ui.tradeLastEdited = 'usd'; }
              const qtyInp = document.getElementById(`${prefix}-qty`);
              if (qtyInp) qtyInp.value = qtyStr;
              Render.updateTerminalQuote(prefix);
            } else if (t.id === 'term-limit-price') {
              ui.tradeLimitPrice = t.value;
              ui.tradeError = '';
              Render.updateTerminalQuote('term');
            } else if (t.id === 'coin-search-input') {
              ui.coinSearch = t.value;
              Render.updateCoinsGridOnly();
            } else if (['cc-name', 'cc-ticker', 'cc-symbol', 'cc-price', 'cc-supply'].includes(t.id)) {
              const errEl = document.getElementById('cc-error');
              if (errEl) errEl.textContent = '';
              Render.updateCoinCreatorPreview();
            } else if (t.id === 'confirm-keyword-input') {
              const btn = document.getElementById('confirm-ok-btn');
              if (btn) btn.disabled = t.value.trim().toUpperCase() !== ui.confirmKeyword.toUpperCase();
            }
          });

          document.addEventListener('change', (e) => {
            const t = e.target;
            if (!t || !t.id) return;

            if (t.id === 'top-speed-select' || t.id === 'mob-speed-select') {
              Market.setSpeed(t.value);
            } else if (t.id === 'term-coin' || t.id === 'quick-coin') {
              const isQuick = t.id === 'quick-coin';
              const prefix = isQuick ? 'quick' : 'term';
              if (isQuick) {
                ui.quickModalCoin = t.value;
                ui.quickQty = ''; ui.quickUsd = ''; ui.quickError = '';
                const c = Market.getCoin(t.value);
                const ttl = document.getElementById('modal-title');
                if (c && ttl) ttl.textContent = `Быстрая сделка · ${c.name} (${c.ticker})`;
              } else {
                state.prefs.selectedCoin = t.value;
                ui.tradeQty = ''; ui.tradeUsd = ''; ui.tradeLimitPrice = ''; ui.tradeError = '';
                Storage.save(true);
                const priceTab = document.querySelector('[data-action="chart-mode"][data-mode="price"]');
                if (priceTab) priceTab.textContent = `Цена (${t.value})`;
                document.querySelectorAll('.coin-card').forEach((card) => {
                  card.classList.toggle('selected', card.getAttribute('data-ticker') === t.value);
                });
                if (state.prefs.chartMode === 'price') {
                  const meta = document.getElementById('chart-meta');
                  if (meta) meta.innerHTML = Render.renderChartMetaHtml();
                  Charts.updateMain();
                }
              }
              Events.syncTerminalDOM(prefix);
            } else if (t.id === 'coin-sort-select') {
              ui.coinSort = t.value;
              Render.updateCoinsGridOnly();
            } else if (t.id === 'staff-role-select') {
              ui.staffRole = t.value;
              Render.section();
            } else if (t.id === 'staff-edu-select') {
              ui.staffEdu = t.value;
              Render.section();
            } else if (t.id === 'staff-grade-select') {
              ui.staffGrade = t.value;
              Render.section();
            } else if (t.id === 'staff-sort-select') {
              ui.staffSort = t.value;
              Render.section();
            } else if (t.id === 'hh-role' || t.id === 'hh-edu') {
              const rId = document.getElementById('hh-role')?.value;
              const eId = document.getElementById('hh-edu')?.value;
              const cost = Staff.getHeadhuntCost(rId, eId);
              const cv = document.getElementById('hh-cost-val');
              const sb = document.getElementById('hh-submit-btn');
              if (cv) cv.textContent = Utils.fmtMoney(cost);
              if (sb) {
                sb.disabled = state.player.balance < cost - 1e-9;
                sb.textContent = `Подобрать · ${Utils.fmtCost(cost)}`;
              }
            } else if (t.id === 'lb-sort-select') {
              ui.lbSort = t.value;
              Render.section();
            } else if (t.id === 'tax-autopay-toggle') {
              if (window.AurumCloud?.snapshot?.().user) {
                const desired = t.checked;
                t.disabled = true;
                void window.AurumCloud.setTaxAutoPay(desired).then((result) => {
                  t.disabled = false;
                  if (!result?.ok) {
                    Render.toast('Не удалось изменить автооплату', result?.error || 'Ошибка сервера.', 'error');
                    t.checked = !desired;
                  } else {
                    state.taxes.autoPay = Boolean(result.data?.auto_pay);
                    Render.toast(state.taxes.autoPay ? 'Автооплата включена' : 'Автооплата отключена',
                      'Настройка сохранена на сервере.', 'success');
                  }
                  if (ui.activeTab === 'taxes') Render.section();
                });
              } else {
                Taxes.toggleAutoPay(t.checked);
                if (ui.activeTab === 'taxes') Render.section();
              }
            } else if (t.id === 'fam-residence-select') {
              if (!t.value) {
                state.realEstate.residenceId = null;
                Storage.save(true);
                Render.toast('Резиденция снята', 'Все жилые объекты переведены в аренду.', 'info');
                Render.all();
              } else if (state.realEstate.residenceId !== t.value && RealEstate.toggleResidence(t.value)) {
                Render.all();
              }
            } else if (t.id === 'import-json-input') {
              const file = t.files && t.files[0];
              if (!file) return;
              if (file.size > 4 * 1024 * 1024) {
                Render.toast('Файл слишком большой', 'Максимальный размер файла сохранения — 4 МБ.', 'error');
                t.value = '';
                return;
              }
              const reader = new FileReader();
              reader.onload = () => {
                const ok = Storage.importJSON(String(reader.result || ''));
                if (ok) Render.closeModal();
                t.value = '';
              };
              reader.onerror = () => {
                Render.toast('Ошибка чтения файла', 'Не удалось открыть выбранный файл.', 'error');
                t.value = '';
              };
              reader.readAsText(file, 'utf-8');
            }
          });

          document.addEventListener('submit', (e) => {
            if (e.target && e.target.id === 'coin-creator-form') {
              e.preventDefault();
              const res = Market.createCustomCoin({
                name: document.getElementById('cc-name')?.value,
                ticker: document.getElementById('cc-ticker')?.value,
                symbol: document.getElementById('cc-symbol')?.value,
                price: document.getElementById('cc-price')?.value,
                supply: document.getElementById('cc-supply')?.value
              });
              if (!res.ok) {
                const err = document.getElementById('cc-error');
                if (err) err.textContent = res.error;
                return;
              }
              Render.all();
            }
          });

          document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
              Render.closeModal();
              Render.closeSheet();
            } else if (e.key === 'Enter' && e.target && (e.target.id === 'term-qty' || e.target.id === 'term-usd' || e.target.id === 'term-limit-price')) {
              e.preventDefault();
              Events.submitTrade('term');
            } else if (e.key === 'Enter' && e.target && (e.target.id === 'quick-qty' || e.target.id === 'quick-usd')) {
              e.preventDefault();
              Events.submitTrade('quick');
            }
          });

          const sheet = document.getElementById('mobile-sheet');
          const handle = document.getElementById('sheet-dismiss');
          let dragStart = null;
          handle?.addEventListener('pointerdown', (event) => {
            if (event.button !== 0) return;
            dragStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
            handle.setPointerCapture(event.pointerId);
          });
          handle?.addEventListener('pointerup', (event) => {
            if (dragStart && event.pointerId === dragStart.id
              && event.clientY - dragStart.y > 36
              && Math.abs(event.clientX - dragStart.x) < 100) Render.closeSheet();
            dragStart = null;
          });
          handle?.addEventListener('pointercancel', () => { dragStart = null; });
          sheet?.addEventListener('keydown', (event) => {
            if (event.key !== 'Tab' || !sheet.classList.contains('open')) return;
            const controls = Array.from(sheet.querySelectorAll('button:not(:disabled), select:not(:disabled), input:not(:disabled), a[href]'))
              .filter((el) => el.getClientRects().length > 0);
            const first = controls[0];
            const last = controls[controls.length - 1];
            if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
            else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
          });

          window.addEventListener('beforeunload', () => {
            Storage.save(true);
          });
        }
      };

      // =========================================================================
      // 14A. EXCHANGE ENGINE — Модель цены, OHLCV-свечи, стакан, исполнение по ликвидности
      // =========================================================================
      Object.assign(ui, {
        tf: '1m',
        chartStyle: 'candles',
        ind: { ma7: true, ma25: true, bb: false, vol: true }
      });

      const EX = {
        TF: { '1m': 4, '5m': 20, '15m': 60, '1h': 240 }, // тиков в одной свече
        TF_KEYS: ['1m', '5m', '15m', '1h'],
        TF_MIN: { '1m': 1, '5m': 5, '15m': 15, '1h': 60 },
        CAP: 96,          // свечей на таймфрейм (96 × 15m = 24 часа)
        DAY_TICKS: 5760,  // тиков в игровых сутках
        GARCH_A: 0.09,    // реакция волатильности на шок
        GARCH_B: 0.88,    // память волатильности
        KAPPA: 0.006,     // скорость возврата к среднему (OU)
        JUMP_P: 0.0035,   // интенсивность пуассоновских скачков
        books: new Map(),
        tapes: new Map(),
        pointerDown: false
      };

      // Классические формулы технического анализа
      const TA = {
        sma(a, n) {
          const out = new Array(a.length).fill(null);
          let s = 0;
          for (let i = 0; i < a.length; i++) {
            s += a[i];
            if (i >= n) s -= a[i - n];
            if (i >= n - 1) out[i] = s / n;
          }
          return out;
        },
        bollinger(a, n = 20, k = 2) {
          const upper = new Array(a.length).fill(null);
          const lower = new Array(a.length).fill(null);
          for (let i = n - 1; i < a.length; i++) {
            let s = 0;
            for (let j = i - n + 1; j <= i; j++) s += a[j];
            const m = s / n;
            let v = 0;
            for (let j = i - n + 1; j <= i; j++) v += (a[j] - m) * (a[j] - m);
            const sd = Math.sqrt(v / n);
            upper[i] = m + k * sd;
            lower[i] = m - k * sd;
          }
          return { upper, lower };
        },
        rsi(a, n = 14) {
          if (a.length <= n) return 50;
          let g = 0, l = 0;
          for (let i = 1; i <= n; i++) {
            const d = a[i] - a[i - 1];
            if (d >= 0) g += d; else l -= d;
          }
          g /= n; l /= n;
          for (let i = n + 1; i < a.length; i++) {
            const d = a[i] - a[i - 1];
            g = (g * (n - 1) + Math.max(d, 0)) / n;   // сглаживание Уайлдера
            l = (l * (n - 1) + Math.max(-d, 0)) / n;
          }
          if (l === 0) return g === 0 ? 50 : 100;
          return 100 - 100 / (1 + g / l);
        }
      };

      Object.assign(Market, {
        // Оценка суточной ликвидности актива в USD (≈3% капитализации)
        baseVol24(coin) {
          return Utils.clamp(coin.initialPrice * Math.min(coin.supply, 1e13) * 0.03, 25000, 6e10);
        },
        // Объём за тик растёт с модулем доходности (эмпирическая связь объёма и волатильности)
        tickVolume(coin, r) {
          const base = Market.baseVol24(coin) / Math.max(coin.price, 1e-12) / EX.DAY_TICKS / 1.44;
          return base * (0.45 + 1.1 * Math.abs(r) / coin.vol) * Math.exp(0.4 * Utils.randNorm());
        },
        stepReturn(coin, zMarket, volMult, drift) {
          const v0 = coin.vol * volMult;
          const longVar = v0 * v0;
          if (!(coin.sigma2 > 0)) coin.sigma2 = longVar;
          const sigma = Math.sqrt(coin.sigma2);
          const rho = coin.ticker === 'BTC' ? 0.86 : (coin.isCustom ? 0.35 : 0.62);
          const z = rho * zMarket + Math.sqrt(1 - rho * rho) * Utils.randNorm();
          // Геометрическое броуновское движение: d ln S = (μ − σ²/2) dt + σ dW
          let r = drift - 0.5 * coin.sigma2 + sigma * z;
          // Процесс Орнштейна—Уленбека по лог-цене вокруг медленного якоря
          r += EX.KAPPA * Math.log(coin.basePrice / coin.price);
          // Скачки Мертона: редкие крупные движения
          if (Math.random() < EX.JUMP_P) r += sigma * 3.5 * Utils.randNorm();
          // Затухающее ценовое влияние сделок игрока
          if (coin.flow) {
            r += coin.flow;
            coin.flow *= 0.5;
            if (Math.abs(coin.flow) < 1e-6) coin.flow = 0;
          }
          r = Utils.clamp(r, -v0 * 9, v0 * 9);
          // GARCH(1,1): σ²(t+1) = ω + α·r² + β·σ²(t) — кластеризация волатильности
          const omega = longVar * (1 - EX.GARCH_A - EX.GARCH_B);
          coin.sigma2 = Utils.clamp(omega + EX.GARCH_A * r * r + EX.GARCH_B * coin.sigma2, longVar * 0.25, longVar * 9);
          return r;
        },
        seedCandles(coin) {
          const keys = EX.TF_KEYS;
          const sizes = keys.map((k) => EX.TF[k]);
          const total = EX.CAP * 240;
          const starts = sizes.map((n) => total - EX.CAP * n);
          const out = keys.map(() => []);
          const cur = keys.map(() => null);
          const v0 = coin.vol;
          const longVar = v0 * v0;
          const omega = longVar * (1 - EX.GARCH_A - EX.GARCH_B);
          const volBase = Market.baseVol24(coin) / Math.max(coin.price, 1e-12) / EX.DAY_TICKS / 1.44;
          let s2 = longVar;
          let lp = 0;
          for (let t = 0; t < total; t++) {
            const sig = Math.sqrt(s2);
            let r = sig * Utils.randNorm() - 0.5 * s2 - EX.KAPPA * lp;
            if (Math.random() < EX.JUMP_P) r += sig * 3.5 * Utils.randNorm();
            r = Utils.clamp(r, -v0 * 9, v0 * 9);
            s2 = Utils.clamp(omega + EX.GARCH_A * r * r + EX.GARCH_B * s2, longVar * 0.25, longVar * 9);
            const pPrev = Math.exp(lp);
            lp += r;
            const p = Math.exp(lp);
            const vol = volBase * (0.45 + 1.1 * Math.abs(r) / v0) * Math.exp(0.4 * Utils.randNorm());
            for (let i = 0; i < sizes.length; i++) {
              if (t < starts[i]) continue;
              if ((t - starts[i]) % sizes[i] === 0) {
                cur[i] = [pPrev, Math.max(pPrev, p), Math.min(pPrev, p), p, vol];
                out[i].push(cur[i]);
              } else {
                const k = cur[i];
                if (p > k[1]) k[1] = p;
                if (p < k[2]) k[2] = p;
                k[3] = p;
                k[4] += vol;
              }
            }
          }
          const scale = coin.price / Math.exp(lp);
          const candles = {};
          keys.forEach((key, i) => {
            candles[key] = out[i].map((k) => [
              Utils.roundPrice(k[0] * scale) || coin.price,
              Utils.roundPrice(k[1] * scale) || coin.price,
              Utils.roundPrice(k[2] * scale) || coin.price,
              Utils.roundPrice(k[3] * scale) || coin.price,
              Number(k[4].toPrecision(7))
            ]);
            const last = candles[key][candles[key].length - 1];
            last[3] = coin.price;
            last[1] = Math.max(last[1], coin.price);
            last[2] = Math.min(last[2], coin.price);
          });
          coin.candles = candles;
          return candles;
        },
        ensureCandles(coin) {
          const c = coin.candles;
          if (c && EX.TF_KEYS.every((k) => Array.isArray(c[k]) && c[k].length > 0)) return c;
          return Market.seedCandles(coin);
        },
        restoreCandles(coin, raw) {
          if (!raw || typeof raw !== 'object') return false;
          const out = {};
          for (const key of EX.TF_KEYS) {
            if (!Array.isArray(raw[key])) return false;
            const arr = [];
            for (const k of raw[key].slice(-EX.CAP)) {
              if (!Array.isArray(k) || k.length < 5) continue;
              const o = Number(k[0]), c = Number(k[3]), v = Number(k[4]);
              if (!(o > 0) || !(c > 0) || !Number.isFinite(o) || !Number.isFinite(c) || !Number.isFinite(v) || v < 0) continue;
              const h = Math.max(Number(k[1]) || 0, o, c);
              const l = Math.min(Number(k[2]) > 0 ? Number(k[2]) : o, o, c);
              if (!Number.isFinite(h) || !(l > 0)) continue;
              arr.push([o, h, l, c, v]);
            }
            if (arr.length < 30) return false;
            const last = arr[arr.length - 1];
            last[3] = coin.price;
            last[1] = Math.max(last[1], coin.price);
            last[2] = Math.min(last[2], coin.price);
            out[key] = arr;
          }
          coin.candles = out;
          return true;
        },
        getCandles(coin, tf) {
          return Market.ensureCandles(coin)[EX.TF[tf] ? tf : '1m'];
        },
        getCloses(coin, tf) {
          return Market.getCandles(coin, tf).map((k) => k[3]);
        },
        pushTick(coin, r, tc) {
          const cs = Market.ensureCandles(coin);
          const p = coin.price;
          const pPrev = coin.prevPrice > 0 ? coin.prevPrice : p;
          const vol = Market.tickVolume(coin, r) + (coin.extraVol || 0);
          coin.extraVol = 0;
          for (const key of EX.TF_KEYS) {
            const arr = cs[key];
            if (tc % EX.TF[key] === 0 || !arr.length) {
              arr.push([pPrev, Math.max(pPrev, p), Math.min(pPrev, p), p, Number(vol.toPrecision(7))]);
              if (arr.length > EX.CAP) arr.shift();
            } else {
              const k = arr[arr.length - 1];
              if (p > k[1]) k[1] = p;
              if (p < k[2]) k[2] = p;
              k[3] = p;
              k[4] = Number((k[4] + vol).toPrecision(7));
            }
          }
          Market.refresh24h(coin);
          if (coin.ticker === state.prefs.selectedCoin && !(coin.isCustom && coin.botConfig?.enabled)) Market.genPrints(coin, r, vol);
        },
        stats24(coin) {
          const d = Market.ensureCandles(coin)['15m'];
          let high = coin.price, low = coin.price, vol = 0;
          for (const k of d) {
            if (k[1] > high) high = k[1];
            if (k[2] < low) low = k[2];
            vol += k[4];
          }
          const open = d.length ? d[0][0] : coin.price;
          return { high, low, vol, volUsd: vol * coin.price, open, change: open > 0 ? (coin.price / open - 1) * 100 : 0 };
        },
        refresh24h(coin) {
          const s = Market.stats24(coin);
          coin.change24h = s.change;
          coin.vol24h = Math.max(1, s.volUsd);
        },
        // Синтетический стакан: спред растёт с волатильностью и падает с ликвидностью
        getBook(coin) {
          const tcNow = state.market.tickCount;
          const hit = EX.books.get(coin.ticker);
          if (hit && hit.t === tcNow && hit.p === coin.price) return hit.book;
          const mid = coin.price;
          const sig = Math.sqrt(coin.sigma2 > 0 ? coin.sigma2 : coin.vol * coin.vol);
          const liq = Market.baseVol24(coin);
          const half = mid * Utils.clamp(sig * 0.06 + 2.2 / Math.sqrt(liq), 0.00004, 0.006);
          const step = mid * Utils.clamp(sig * 0.11, 0.00008, 0.004);
          const unit = (liq / EX.DAY_TICKS) * 0.9;
          const side = (dir) => {
            const rows = [];
            let cum = 0;
            for (let i = 0; i < 14; i++) {
              const price = mid + dir * (half + step * i * (1 + 0.06 * i));
              if (!(price > 0)) break;
              const qty = (unit * (0.55 + 0.32 * i) * (0.6 + Math.random() * 0.9)) / price;
              cum += qty;
              rows.push({ price, qty, cum });
            }
            return rows;
          };
          const book = { asks: side(1), bids: side(-1), mid, liq };
          book.spread = book.asks.length && book.bids.length ? book.asks[0].price - book.bids[0].price : 0;
          EX.books.set(coin.ticker, { t: tcNow, p: mid, book });
          return book;
        },
        genPrints(coin, r, vol) {
          const book = Market.getBook(coin);
          if (!book.asks.length || !book.bids.length) return;
          const tape = EX.tapes.get(coin.ticker) || [];
          const n = 1 + Math.floor(Math.random() * 3);
          const pBuy = Utils.clamp(0.5 + (r / coin.vol) * 0.22, 0.12, 0.88);
          for (let i = 0; i < n; i++) {
            const buy = Math.random() < pBuy;
            const lv = (buy ? book.asks : book.bids)[Math.random() < 0.75 ? 0 : 1];
            tape.unshift({ p: lv.price, q: (vol / n) * (0.1 + Math.random() * 0.5), buy, t: Date.now(), me: false });
          }
          if (tape.length > 22) tape.length = 22;
          EX.tapes.set(coin.ticker, tape);
        },
        addPlayerPrint(coin, side, qty, px) {
          const tape = EX.tapes.get(coin.ticker) || [];
          tape.unshift({ p: px, q: qty, buy: side === 'buy', t: Date.now(), me: true });
          if (tape.length > 22) tape.length = 22;
          EX.tapes.set(coin.ticker, tape);
          coin.extraVol = (coin.extraVol || 0) + qty;
        },
        getTape(ticker) {
          return EX.tapes.get(ticker) || [];
        }
      });

      // Исполнение по стакану: рыночный ордер «съедает» уровни → VWAP и проскальзывание
      Object.assign(Trading, {
        MAKER_K: 0.6, // лимитные (maker) ордера платят 60% от комиссии taker
        _maker: false,
        getExecPrice(coin, side, qty) {
          const book = Market.getBook(coin);
          const levels = side === 'buy' ? book.asks : book.bids;
          if (!levels.length) return coin.price;
          if (!(qty > 0)) return Utils.roundPrice(levels[0].price) || coin.price;
          let remain = qty;
          let cost = 0;
          for (const lv of levels) {
            const take = Math.min(remain, lv.qty);
            cost += take * lv.price;
            remain -= take;
            if (remain <= 0) break;
          }
          if (remain > 0) {
            const last = levels[levels.length - 1].price;
            const ext = Math.min(0.12, (remain * last) / (book.liq * 0.05));
            cost += remain * last * (side === 'buy' ? 1 + ext : 1 - ext);
          }
          return Utils.roundPrice(cost / qty) || coin.price;
        }
      });

      const _baseFeeRate = Economy.getFeeRate;
      Economy.getFeeRate = function () {
        const r = _baseFeeRate.call(Economy);
        return Trading._maker ? r * Trading.MAKER_K : r;
      };

      const _quoteAtMid = Trading.quote;
      Trading.quote = function (ticker, side, rawQty) {
        const coin = Market.getCoin(ticker);
        const qty = Utils.parsePositive(rawQty);
        if (!coin || !Number.isFinite(qty)) {
          const q0 = _quoteAtMid.call(Trading, ticker, side, rawQty);
          q0.px = coin ? coin.price : 0;
          q0.slip = 0;
          return q0;
        }
        const mid = coin.price;
        const px = Trading.getExecPrice(coin, side, qty);
        let q;
        coin.price = px;
        try {
          q = _quoteAtMid.call(Trading, ticker, side, rawQty);
        } finally {
          coin.price = mid;
        }
        q.px = px;
        q.slip = mid > 0 ? Math.abs(px / mid - 1) * 100 : 0;
        return q;
      };

      const _executeAtPrice = Trading.execute;
      Trading.execute = function (ticker, side, rawQty, opts = {}) {
        const coin = Market.getCoin(ticker);
        const qty = Utils.parsePositive(rawQty);
        if (!coin || coin.ticker !== ticker || !Number.isFinite(qty) || (side !== 'buy' && side !== 'sell')) {
          return _executeAtPrice.call(Trading, ticker, side, rawQty);
        }
        const mid = coin.price;
        const isMaker = Number.isFinite(opts.limitPrice) && opts.limitPrice > 0;
        const px = isMaker ? Utils.roundPrice(opts.limitPrice) : Trading.getExecPrice(coin, side, qty);
        if (!(px > 0)) return _executeAtPrice.call(Trading, ticker, side, rawQty);
        let res;
        coin.price = px;
        Trading._maker = isMaker;
        try {
          res = _executeAtPrice.call(Trading, ticker, side, rawQty);
        } finally {
          coin.price = mid;
          Trading._maker = false;
        }
        if (res && res.ok) {
          // Половина проскальзывания остаётся в цене как затухающий импульс (без арбитража на себе)
          if (!isMaker && mid > 0) {
            coin.flow = Utils.clamp((coin.flow || 0) + (px / mid - 1) * 0.25, -0.01, 0.01);
          }
          Market.addPlayerPrint(coin, side, res.tx.qty, px);
        }
        return res;
      };

      Trading.maxBuyQty = function (ticker) {
        const coin = Market.getCoin(ticker);
        if (!coin || coin.price <= 0 || state.player.balance <= 0) return 0;
        const fee = Economy.getFeeRate();
        const bal = state.player.balance * 0.996; // запас на изменение стакана к моменту отправки
        let px = Trading.getExecPrice(coin, 'buy', 0);
        let qty = 0;
        for (let i = 0; i < 6; i++) {
          qty = Utils.floorQty(bal / (px * (1 + fee)), 8);
          if (!(qty > 0)) return 0;
          px = Trading.getExecPrice(coin, 'buy', qty);
        }
        let guard = 0;
        while (qty > 0 && guard < 80) {
          const gross = qty * Trading.getExecPrice(coin, 'buy', qty);
          if (Utils.roundMoney(gross + Utils.roundMoney(gross * fee)) <= bal + 1e-9) break;
          qty = Utils.floorQty(qty * 0.9985, 8);
          guard++;
        }
        return Math.max(0, qty);
      };

      // ---- Свечной график (Chart.js: плавающие бары + плагины теней, цены и перекрестия) ----
      const CANDLE_UP = '#5FCB94';
      const CANDLE_DN = '#E0646F';
      const CHART_FONT = { family: 'JetBrains Mono', size: 10.5 };

      const CandlePlugins = [
        {
          id: 'aurumWicks',
          beforeDatasetsDraw(chart) {
            const meta = chart.getDatasetMeta(0);
            const y = chart.scales.y;
            const view = Charts.candleView;
            const ctx = chart.ctx;
            ctx.save();
            ctx.lineWidth = 1;
            for (let i = 0; i < meta.data.length && i < view.length; i++) {
              const k = view[i];
              const x = Math.round(meta.data[i].x) + 0.5;
              ctx.strokeStyle = k[3] >= k[0] ? CANDLE_UP : CANDLE_DN;
              ctx.beginPath();
              ctx.moveTo(x, y.getPixelForValue(k[1]));
              ctx.lineTo(x, y.getPixelForValue(k[2]));
              ctx.stroke();
            }
            ctx.restore();
          }
        },
        {
          id: 'aurumLastPrice',
          afterDatasetsDraw(chart) {
            const view = Charts.candleView;
            if (!view.length) return;
            const k = view[view.length - 1];
            const yy = chart.scales.y.getPixelForValue(k[3]);
            const { left, right } = chart.chartArea;
            const color = k[3] >= k[0] ? CANDLE_UP : CANDLE_DN;
            const ctx = chart.ctx;
            ctx.save();
            ctx.setLineDash([3, 3]);
            ctx.lineWidth = 1;
            ctx.globalAlpha = 0.75;
            ctx.strokeStyle = color;
            ctx.beginPath();
            ctx.moveTo(left, yy);
            ctx.lineTo(right, yy);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.globalAlpha = 1;
            const txt = Utils.fmtPrice(k[3]).slice(1);
            ctx.font = '600 10.5px "JetBrains Mono", monospace';
            const w = ctx.measureText(txt).width + 10;
            ctx.fillStyle = color;
            ctx.fillRect(right + 1, yy - 9, w, 18);
            ctx.fillStyle = '#0A0C0F';
            ctx.textBaseline = 'middle';
            ctx.fillText(txt, right + 6, yy);
            ctx.restore();
          }
        },
        {
          id: 'aurumCrosshair',
          afterEvent(chart, args) {
            const e = args.event;
            chart.$cross = (e.type === 'mouseout' || !args.inChartArea) ? null : { x: e.x, y: e.y };
            args.changed = true;
          },
          afterDraw(chart) {
            const c = chart.$cross;
            if (!c) return;
            const { left, right, top, bottom } = chart.chartArea;
            const act = chart.getActiveElements();
            const x = act.length ? act[0].element.x : c.x;
            const ctx = chart.ctx;
            ctx.save();
            ctx.setLineDash([3, 3]);
            ctx.lineWidth = 1;
            ctx.strokeStyle = 'rgba(205, 176, 106, 0.45)';
            ctx.beginPath();
            ctx.moveTo(x, top);
            ctx.lineTo(x, bottom);
            ctx.moveTo(left, c.y);
            ctx.lineTo(right, c.y);
            ctx.stroke();
            ctx.setLineDash([]);
            const txt = Utils.fmtPrice(chart.scales.y.getValueForPixel(c.y)).slice(1);
            ctx.font = '600 10.5px "JetBrains Mono", monospace';
            const w = ctx.measureText(txt).width + 10;
            ctx.fillStyle = '#2A3038';
            ctx.fillRect(right + 1, c.y - 9, w, 18);
            ctx.fillStyle = '#ECEEF0';
            ctx.textBaseline = 'middle';
            ctx.fillText(txt, right + 6, c.y);
            ctx.restore();
          }
        }
      ];

      Object.assign(Charts, {
        mainKind: 'line',
        candleView: [],
        isCandleMode() {
          return state.prefs.chartMode === 'price' && ui.chartStyle === 'candles';
        },
        tfLabels(n, tf) {
          const stepMs = (EX.TF_MIN[tf] || 1) * 60000;
          const now = Date.now();
          const out = [];
          for (let i = 0; i < n; i++) {
            out.push(new Date(now - (n - 1 - i) * stepMs).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }));
          }
          return out;
        },
        buildCandleData() {
          const coin = Market.getCoin(state.prefs.selectedCoin);
          const all = Market.getCandles(coin, ui.tf);
          const closes = all.map((k) => k[3]);
          const show = Math.min(all.length, window.innerWidth < 720 ? 42 : 72);
          const off = all.length - show;
          const view = all.slice(off);
          const bb = TA.bollinger(closes, 20, 2);
          const hi = Math.max(...view.map((k) => k[1]));
          const lo = Math.min(...view.map((k) => k[2]));
          const span = Math.max(hi - lo, hi * 0.0005);
          const maxV = Math.max(...view.map((k) => k[4]), 1e-12);
          return {
            view,
            labels: Charts.tfLabels(show, ui.tf),
            bodies: view.map((k) => [k[0], k[3]]),
            colors: view.map((k) => (k[3] >= k[0] ? CANDLE_UP : CANDLE_DN)),
            vols: view.map((k) => k[4]),
            volColors: view.map((k) => (k[3] >= k[0] ? 'rgba(95, 203, 148, 0.26)' : 'rgba(224, 100, 111, 0.26)')),
            ma7: TA.sma(closes, 7).slice(off),
            ma25: TA.sma(closes, 25).slice(off),
            bbU: bb.upper.slice(off),
            bbL: bb.lower.slice(off),
            yMin: lo - span * (ui.ind.vol ? 0.3 : 0.08),
            yMax: hi + span * 0.1,
            vMax: maxV * 4.6
          };
        },
        mountCandles() {
          const canvas = document.getElementById('main-chart-canvas');
          if (!canvas) return;
          if (typeof Chart === 'undefined') {
            _mountMainLine.call(Charts);
            return;
          }
          if (Charts.main) { Charts.main.destroy(); Charts.main = null; }
          const d = Charts.buildCandleData();
          Charts.candleView = d.view;
          Charts.mainKind = 'candles';
          const line = (label, data, color, hidden, extra = {}) => ({
            type: 'line', label, data, borderColor: color, borderWidth: 1.15, pointRadius: 0, pointHoverRadius: 0,
            tension: 0.15, fill: false, yAxisID: 'y', order: 1, hidden, ...extra
          });
          Charts.main = new Chart(canvas.getContext('2d'), {
            type: 'bar',
            data: {
              labels: d.labels,
              datasets: [
                { label: 'OHLC', data: d.bodies, backgroundColor: d.colors, borderColor: d.colors, borderWidth: 1, borderSkipped: false, grouped: false, barPercentage: 0.68, categoryPercentage: 1, minBarLength: 1, yAxisID: 'y', order: 2 },
                { label: 'Объём', data: d.vols, backgroundColor: d.volColors, borderWidth: 0, grouped: false, barPercentage: 0.68, categoryPercentage: 1, yAxisID: 'yVol', order: 3, hidden: !ui.ind.vol },
                line('MA 7', d.ma7, '#E3B341', !ui.ind.ma7),
                line('MA 25', d.ma25, '#B48EF0', !ui.ind.ma25),
                line('BB верх', d.bbU, 'rgba(111, 163, 210, 0.8)', !ui.ind.bb, { borderDash: [4, 3] }),
                line('BB низ', d.bbL, 'rgba(111, 163, 210, 0.8)', !ui.ind.bb, { borderDash: [4, 3], fill: '-1', backgroundColor: 'rgba(111, 163, 210, 0.05)' })
              ]
            },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              animation: false,
              interaction: { mode: 'index', intersect: false },
              layout: { padding: { top: 4, right: 2 } },
              plugins: {
                legend: { display: false },
                tooltip: {
                  backgroundColor: '#14181D',
                  borderColor: '#2E343C',
                  borderWidth: 1,
                  titleColor: '#9CA4B0',
                  bodyColor: '#ECEEF0',
                  padding: 10,
                  displayColors: false,
                  titleFont: { family: 'JetBrains Mono', size: 11 },
                  bodyFont: { family: 'JetBrains Mono', size: 11.5 },
                  filter: (item) => item.datasetIndex === 0 || item.datasetIndex === 2 || item.datasetIndex === 3,
                  callbacks: {
                    label: (ctx) => {
                      if (ctx.datasetIndex !== 0) {
                        return ctx.parsed.y == null ? '' : `${ctx.dataset.label}: ${Utils.fmtPrice(ctx.parsed.y)}`;
                      }
                      const k = Charts.candleView[ctx.dataIndex];
                      if (!k) return '';
                      const chg = k[0] > 0 ? (k[3] / k[0] - 1) * 100 : 0;
                      return [
                        `O ${Utils.fmtPrice(k[0])}   H ${Utils.fmtPrice(k[1])}`,
                        `L ${Utils.fmtPrice(k[2])}   C ${Utils.fmtPrice(k[3])}`,
                        `Изм. ${Utils.fmtPct(chg)}   Объём ${Utils.fmtQty(k[4])}`
                      ];
                    }
                  }
                }
              },
              scales: {
                x: {
                  grid: { color: 'rgba(255, 255, 255, 0.025)', drawTicks: false },
                  border: { color: '#1D2228' },
                  ticks: { color: '#69727F', maxTicksLimit: 8, maxRotation: 0, autoSkip: true, font: CHART_FONT }
                },
                y: {
                  position: 'right',
                  beginAtZero: false,
                  min: d.yMin,
                  max: d.yMax,
                  grid: { color: 'rgba(255, 255, 255, 0.035)' },
                  border: { display: false },
                  afterFit: (axis) => { axis.width = 78; },
                  ticks: { color: '#69727F', maxTicksLimit: 7, font: CHART_FONT, callback: (v) => Utils.fmtPrice(Number(v)).slice(1) }
                },
                yVol: { display: false, beginAtZero: true, min: 0, max: d.vMax }
              }
            },
            plugins: CandlePlugins
          });
        },
        updateCandles() {
          if (!Charts.main || Charts.mainKind !== 'candles') {
            Charts.mountCandles();
            return;
          }
          const d = Charts.buildCandleData();
          Charts.candleView = d.view;
          const ch = Charts.main;
          const ds = ch.data.datasets;
          ch.data.labels = d.labels;
          ds[0].data = d.bodies; ds[0].backgroundColor = d.colors; ds[0].borderColor = d.colors;
          ds[1].data = d.vols; ds[1].backgroundColor = d.volColors; ds[1].hidden = !ui.ind.vol;
          ds[2].data = d.ma7; ds[2].hidden = !ui.ind.ma7;
          ds[3].data = d.ma25; ds[3].hidden = !ui.ind.ma25;
          ds[4].data = d.bbU; ds[4].hidden = !ui.ind.bb;
          ds[5].data = d.bbL; ds[5].hidden = !ui.ind.bb;
          ch.options.scales.y.min = d.yMin;
          ch.options.scales.y.max = d.yMax;
          ch.options.scales.yVol.max = d.vMax;
          ch.update('none');
        }
      });

      const _mountMainLine = Charts.mountMain;
      Charts.mountMain = function () {
        if (Charts.isCandleMode()) {
          Charts.mountCandles();
          return;
        }
        Charts.mainKind = 'line';
        _mountMainLine.call(Charts);
      };
      const _updateMainLine = Charts.updateMain;
      Charts.updateMain = function () {
        if (Charts.isCandleMode()) {
          Charts.updateCandles();
          return;
        }
        if (Charts.main && Charts.mainKind !== 'line') {
          Charts.mountMain();
          return;
        }
        _updateMainLine.call(Charts);
      };
      // Линейный режим цены строится по закрытиям свечей выбранного таймфрейма
      Market.getCoinHistory = function (coin) {
        return coin ? Market.getCloses(coin, ui.tf).slice(-72) : [];
      };
      Charts.makeTimeLabels = function (count) {
        return Charts.tfLabels(count, ui.tf);
      };

      // ---- Биржевые компоненты интерфейса ----
      Object.assign(Render, {
        chartToolsSig() {
          return state.prefs.chartMode === 'price'
            ? `p|${ui.tf}|${ui.chartStyle}|${ui.ind.ma7}${ui.ind.ma25}${ui.ind.bb}${ui.ind.vol}`
            : `r|${state.prefs.chartRange}`;
        },
        chartToolsHtml() {
          if (state.prefs.chartMode !== 'price') {
            const ranges = [['1h', '1Ч'], ['24h', '24Ч'], ['7d', '7Д'], ['30d', '30Д'], ['all', 'Всё']];
            return `<div class="seg-group" role="tablist" aria-label="Период графика">${ranges.map(([id, label]) => `<button type="button" class="seg-btn mono ${state.prefs.chartRange === id ? 'active' : ''}" data-action="chart-range" data-range="${id}">${label}</button>`).join('')}</div>`;
          }
          const inds = [['ma7', 'MA 7', '#E3B341'], ['ma25', 'MA 25', '#B48EF0'], ['bb', 'BB 20', '#6FA3D2'], ['vol', 'VOL', '#69727F']];
          return `
            <div class="seg-group" role="tablist" aria-label="Таймфрейм">
              ${EX.TF_KEYS.map((k) => `<button type="button" class="seg-btn mono ${ui.tf === k ? 'active' : ''}" data-action="x-tf" data-tf="${k}">${k === '1h' ? '1H' : k}</button>`).join('')}
            </div>
            <div class="seg-group" role="tablist" aria-label="Тип графика">
              <button type="button" class="seg-btn ${ui.chartStyle === 'candles' ? 'active' : ''}" data-action="x-style" data-style="candles">Свечи</button>
              <button type="button" class="seg-btn ${ui.chartStyle === 'line' ? 'active' : ''}" data-action="x-style" data-style="line">Линия</button>
            </div>
            ${ui.chartStyle === 'candles' ? `<div class="ind-group" aria-label="Индикаторы">${inds.map(([key, label, color]) => `<button type="button" class="ind-chip ${ui.ind[key] ? 'on' : ''}" data-action="x-ind" data-ind="${key}"><i style="background:${color}"></i>${label}</button>`).join('')}</div>` : ''}
          `;
        },
        syncChartTools() {
          const el = document.getElementById('chart-tools');
          if (!el) return;
          const sig = Render.chartToolsSig();
          if (el.dataset.sig !== sig) {
            el.dataset.sig = sig;
            el.innerHTML = Render.chartToolsHtml();
          }
        },
        tickerBarHtml() {
          return state.coins.map((c) => `
            <button type="button" class="tk-item ${c.ticker === state.prefs.selectedCoin ? 'sel' : ''}" data-action="select-coin" data-ticker="${Utils.escapeHtml(c.ticker)}">
              <span class="tk-sym">${Utils.escapeHtml(c.ticker)}</span>
              <span class="mono">${Utils.fmtPrice(c.price).slice(1)}</span>
              <span class="mono ${c.change24h >= 0 ? 'text-pos' : 'text-neg'}">${Utils.fmtPct(c.change24h)}</span>
            </button>
          `).join('');
        },
        orderBookHtml() {
          const coin = Market.getCoin(state.prefs.selectedCoin);
          if (!coin) return '';
          const book = Market.getBook(coin);
          const asks = book.asks.slice(0, 8);
          const bids = book.bids.slice(0, 8);
          if (!asks.length || !bids.length) return '<div class="tape-empty">Нет ликвидности</div>';
          const maxCum = Math.max(asks[asks.length - 1].cum, bids[bids.length - 1].cum, 1e-12);
          const row = (lv, cls) => `
            <button type="button" class="ob-row ${cls}" data-action="x-ob" data-price="${Utils.roundPrice(lv.price)}" title="Подставить цену в лимитный ордер">
              <span class="ob-bar" style="width:${Math.min(100, (lv.cum / maxCum) * 100).toFixed(1)}%"></span>
              <span class="ob-p">${Utils.fmtPrice(lv.price).slice(1)}</span>
              <span>${Utils.fmtQty(lv.qty)}</span>
              <span>${Utils.fmtQty(lv.cum)}</span>
            </button>`;
          const up = coin.price >= coin.prevPrice;
          const spreadPct = book.mid > 0 ? (book.spread / book.mid) * 100 : 0;
          return `
            ${asks.slice().reverse().map((a) => row(a, 'ask')).join('')}
            <div class="ob-mid">
              <span class="ob-last ${up ? 'text-pos' : 'text-neg'}">${Utils.fmtPrice(coin.price).slice(1)} ${up ? '↑' : '↓'}</span>
              <span class="ob-spread">Спред ${Utils.fmtPrice(book.spread).slice(1)} · ${spreadPct.toFixed(3)}%</span>
            </div>
            ${bids.map((b) => row(b, 'bid')).join('')}
          `;
        },
        tapeHtml() {
          const tape = Market.getTape(state.prefs.selectedCoin);
          if (!tape.length) return '<div class="tape-empty">Ожидание сделок…</div>';
          return tape.slice(0, 18).map((t) => {
            const cls = t.me ? 'me' : (t.bot ? 'bot-trade' : '');
            const tag = t.me
              ? '<span class="tape-bot-badge whale">ВЫ</span>'
              : (t.botTag ? `<span class="tape-bot-badge ${t.botTag === 'WHALE' ? 'whale' : ''}">${Utils.escapeHtml(t.botTag)}</span>` : '');
            const title = t.me ? 'Ваша сделка' : (t.botName ? `Бот: ${t.botName}` : '');
            return `
              <div class="tape-row ${cls}" ${title ? `title="${Utils.escapeHtml(title)}"` : ''}>
                <span class="${t.buy ? 'text-pos' : 'text-neg'}">${Utils.fmtPrice(t.p).slice(1)}${tag}</span>
                <span>${Utils.fmtQty(t.q)}</span>
                <span class="text-muted">${Utils.fmtTime(t.t)}</span>
              </div>`;
          }).join('');
        },
        patchExchangeLive() {
          Render.syncChartTools();
          const pair = document.getElementById('ob-pair');
          if (pair) pair.textContent = `${state.prefs.selectedCoin}/USD`;
          const tp = document.getElementById('tape-body');
          if (tp) tp.innerHTML = Render.tapeHtml();
          if (EX.pointerDown) return; // не перерисовываем кликабельные строки во время нажатия
          const ob = document.getElementById('ob-body');
          if (ob) ob.innerHTML = Render.orderBookHtml();
          const tk = document.getElementById('ticker-bar');
          if (tk) tk.innerHTML = Render.tickerBarHtml();
          const eb = document.getElementById('ex-bots-slot');
          if (eb) {
            const c = Market.getCoin(state.prefs.selectedCoin);
            if (c && c.isCustom) eb.innerHTML = Render.exchangeBotsBarHtml();
          }
        }
      });

      const _sectionBase = Render.section;
      Render.section = function () {
        for (const c of state.coins) {
          Market.ensureCandles(c);
          Market.refresh24h(c);
        }
        _sectionBase.call(Render);
        if (ui.activeTab === 'exchange') {
          Render.updateTerminalQuote('term');
          Render.patchExchangeLive();
        }
        if (Onboarding.isActive()) {
          const step = ui.onboardStep;
          requestAnimationFrame(() => {
            if (Onboarding.isActive() && ui.onboardStep === step) Onboarding.position(true);
          });
        }
      };
      const _patchTickBase = Render.patchTick;
      Render.patchTick = function () {
        _patchTickBase.call(Render);
        if (ui.activeTab === 'exchange') Render.patchExchangeLive();
      };
      const _syncTerminalBase = Events.syncTerminalDOM;
      Events.syncTerminalDOM = function (prefix) {
        _syncTerminalBase.call(Events, prefix);
        Render.updateTerminalQuote(prefix);
        if (prefix === 'term' && ui.activeTab === 'exchange') Render.patchExchangeLive();
        if (Onboarding.isActive()) Onboarding.schedulePosition();
      };

      document.addEventListener('pointerdown', () => { EX.pointerDown = true; });
      document.addEventListener('pointerup', () => { EX.pointerDown = false; });
      document.addEventListener('pointercancel', () => { EX.pointerDown = false; });

      document.addEventListener('click', (e) => {
        const el = e.target.closest('[data-action^="x-"]');
        if (!el) return;
        const act = el.getAttribute('data-action');
        if (act === 'x-ob') {
          const p = Utils.parsePositive(el.getAttribute('data-price'));
          if (!Number.isFinite(p)) return;
          ui.orderType = 'limit';
          ui.tradeSide = el.classList.contains('ask') ? 'sell' : 'buy';
          ui.tradeLimitPrice = String(p);
          ui.tradeError = '';
          Render.section();
          document.getElementById('term-qty')?.focus();
          return;
        }
        if (act === 'x-tf') {
          const tf = el.getAttribute('data-tf');
          if (EX.TF[tf]) ui.tf = tf;
        } else if (act === 'x-style') {
          ui.chartStyle = el.getAttribute('data-style') === 'line' ? 'line' : 'candles';
        } else if (act === 'x-ind') {
          const key = el.getAttribute('data-ind');
          if (key in ui.ind) ui.ind[key] = !ui.ind[key];
        } else {
          return;
        }
        Render.syncChartTools();
        const meta = document.getElementById('chart-meta');
        if (meta) meta.innerHTML = Render.renderChartMetaHtml();
        Charts.mountMain();
      });

      // =========================================================================
      // 14B. COIN BOTS — Автономные торговые боты для ваших собственных монет
      // =========================================================================
      const CoinBots = {
        ARCHETYPES: [
          { key: 'MM',     name: 'Маркет-мейкер' },
          { key: 'TREND',  name: 'Тренд-фолловер' },
          { key: 'ARB',    name: 'Арбитражёр' },
          { key: 'RETAIL', name: 'Розница / Киты' }
        ],
        ACTIVITY: {
          low:    { label: 'Низкая',  prob: 0.48, maxPerTick: 1, sizeMult: 0.7 },
          medium: { label: 'Средняя', prob: 0.85, maxPerTick: 2, sizeMult: 1.0 },
          high:   { label: 'Высокая', prob: 1.00, maxPerTick: 3, sizeMult: 1.45 }
        },
        STRATEGIES: {
          balanced:   { label: 'Баланс',        buyBias: 0.00, volMult: 1.0, feeLabel: '0.05%' },
          bullish:    { label: 'Бычий спрос',   buyBias: 0.14, volMult: 1.15, feeLabel: '0.05%' },
          volatile:   { label: 'Волатильность', buyBias: 0.00, volMult: 1.75, feeLabel: '0.05%' },
          accumulate: { label: 'Накопление',    buyBias: 0.08, volMult: 0.82, feeLabel: '0.05%' }
        },
        ensure(coin) {
          if (!coin || !coin.isCustom) return null;
          if (!coin.botConfig || typeof coin.botConfig !== 'object') {
            coin.botConfig = { enabled: true, activity: 'medium', strategy: 'balanced', feeRate: 0.0005 };
          }
          if (!['low', 'medium', 'high'].includes(coin.botConfig.activity)) coin.botConfig.activity = 'medium';
          if (!CoinBots.STRATEGIES[coin.botConfig.strategy]) coin.botConfig.strategy = 'balanced';
          if (typeof coin.botConfig.enabled !== 'boolean') coin.botConfig.enabled = true;
          coin.botConfig.feeRate = 0.0005;

          if (!coin.botStats || typeof coin.botStats !== 'object') {
            coin.botStats = { trades: 0, buys: 0, sells: 0, volumeUsd: 0, issuerFees: 0, lastAction: null };
          }
          return coin.botConfig;
        },
        restore(coin, rawCfg, rawStats) {
          CoinBots.ensure(coin);
          if (rawCfg && typeof rawCfg === 'object') {
            coin.botConfig.enabled = rawCfg.enabled !== false;
            if (['low', 'medium', 'high'].includes(rawCfg.activity)) coin.botConfig.activity = rawCfg.activity;
            if (CoinBots.STRATEGIES[rawCfg.strategy]) coin.botConfig.strategy = rawCfg.strategy;
          }
          if (rawStats && typeof rawStats === 'object') {
            coin.botStats.trades = Utils.isFiniteNum(rawStats.trades) && rawStats.trades >= 0 ? Math.floor(rawStats.trades) : 0;
            coin.botStats.buys = Utils.isFiniteNum(rawStats.buys) && rawStats.buys >= 0 ? Math.floor(rawStats.buys) : 0;
            coin.botStats.sells = Utils.isFiniteNum(rawStats.sells) && rawStats.sells >= 0 ? Math.floor(rawStats.sells) : 0;
            coin.botStats.volumeUsd = Utils.isFiniteNum(rawStats.volumeUsd) && rawStats.volumeUsd >= 0 ? Utils.roundMoney(rawStats.volumeUsd) : 0;
            coin.botStats.issuerFees = Utils.isFiniteNum(rawStats.issuerFees) && rawStats.issuerFees >= 0 ? Utils.roundMoney(rawStats.issuerFees) : 0;
            if (rawStats.lastAction && typeof rawStats.lastAction === 'object') {
              coin.botStats.lastAction = {
                bot: String(rawStats.lastAction.bot || 'MM').slice(0, 24),
                tag: String(rawStats.lastAction.tag || 'MM').slice(0, 8),
                side: rawStats.lastAction.side === 'sell' ? 'sell' : 'buy',
                qty: Utils.roundQty(rawStats.lastAction.qty || 0, 8),
                price: Utils.roundPrice(rawStats.lastAction.price || coin.price),
                t: Utils.isFiniteNum(rawStats.lastAction.t) ? rawStats.lastAction.t : Date.now()
              };
            }
          }
        },
        pickBotTrade(coin, forceWhale = false) {
          const cfg = CoinBots.ensure(coin);
          const strat = CoinBots.STRATEGIES[cfg.strategy] || CoinBots.STRATEGIES.balanced;
          const act = CoinBots.ACTIVITY[cfg.activity] || CoinBots.ACTIVITY.medium;

          // Choose archetype mathematically
          const roll = Math.random();
          let tag = 'RETAIL';
          let name = 'Розничный бот';
          let buyProb = 0.50 + strat.buyBias;
          let sizeUsd = 0;
          const baseLiq = Market.baseVol24(coin);
          const baseOrderUsd = Utils.clamp(baseLiq / 2200, 12, 18000) * act.sizeMult * strat.volMult;

          const closes = Market.getCloses(coin, '1m');
          const lastMove = coin.prevPrice > 0 ? Math.log(coin.price / coin.prevPrice) / Math.max(coin.vol, 0.002) : 0;

          if (forceWhale || roll < 0.045) {
            tag = 'WHALE';
            name = 'Кит-трейдер';
            buyProb = 0.50 + strat.buyBias * 1.3 + (Math.random() < 0.5 ? 0.08 : -0.08);
            sizeUsd = baseOrderUsd * (3.2 + Math.random() * 2.8);
          } else if (roll < 0.34) {
            tag = 'MM';
            name = 'Маркет-мейкер';
            // Mild contrarian lean keeps spreads tight
            buyProb = Utils.clamp(0.50 - lastMove * 0.14 + strat.buyBias * 0.5, 0.22, 0.78);
            sizeUsd = baseOrderUsd * (0.75 + Math.random() * 0.75);
          } else if (roll < 0.60) {
            tag = 'TREND';
            name = 'Тренд-фолловер';
            const ma7Arr = TA.sma(closes, 7);
            const ma25Arr = TA.sma(closes, 25);
            const ma7 = ma7Arr[ma7Arr.length - 1] || coin.price;
            const ma25 = ma25Arr[ma25Arr.length - 1] || coin.price;
            const rsi = TA.rsi(closes, 14);
            if (ma7 > ma25 && rsi < 70) buyProb = 0.74 + strat.buyBias;
            else if (ma7 < ma25 || rsi > 76) buyProb = 0.28 + strat.buyBias;
            sizeUsd = baseOrderUsd * (1.05 + Math.random() * 0.85);
          } else if (roll < 0.82) {
            tag = 'ARB';
            name = 'Арбитражёр';
            const bb = TA.bollinger(closes, 20, 2);
            const hi = bb.upper[bb.upper.length - 1];
            const lo = bb.lower[bb.lower.length - 1];
            if (lo && coin.price <= lo * 1.01) buyProb = 0.80 + strat.buyBias;
            else if (hi && coin.price >= hi * 0.99) buyProb = 0.22 + strat.buyBias;
            else buyProb = 0.50 - lastMove * 0.10 + strat.buyBias * 0.5;
            sizeUsd = baseOrderUsd * (0.9 + Math.random() * 0.8);
          } else {
            sizeUsd = baseOrderUsd * (0.25 + Math.random() * 0.65);
          }

          buyProb = Utils.clamp(buyProb, 0.12, 0.88);
          const isBuy = Math.random() < buyProb;
          const book = Market.getBook(coin);
          const px = isBuy
            ? (book.asks.length ? book.asks[Math.min(1, book.asks.length - 1)].price : coin.price)
            : (book.bids.length ? book.bids[Math.min(1, book.bids.length - 1)].price : coin.price);
          if (!(px > 0)) return null;

          const qty = Utils.roundQty(Math.max(1e-6, sizeUsd / px), 8);
          const volUsd = qty * px;

          // Push directly to exchange tape with bot tag
          const tape = EX.tapes.get(coin.ticker) || [];
          tape.unshift({ p: px, q: qty, buy: isBuy, t: Date.now(), me: false, bot: true, botTag: tag, botName: name });
          if (tape.length > 22) tape.length = 22;
          EX.tapes.set(coin.ticker, tape);

          // Real candle volume & signed order flow impact
          coin.extraVol = (coin.extraVol || 0) + qty;
          const flowScale = tag === 'WHALE' ? 0.0028 : 0.00075;
          const flowDir = isBuy ? 1 : -1;
          const flowImp = flowDir * flowScale * strat.volMult * (0.6 + Math.random() * 0.8);
          coin.flow = Utils.clamp((coin.flow || 0) + flowImp, -0.012, 0.012);

          // Stats & capped realistic issuer protocol fee (0.05% of bot volume)
          const bs = coin.botStats;
          bs.trades += 1;
          if (isBuy) bs.buys += 1; else bs.sells += 1;
          bs.volumeUsd = Utils.roundMoney(bs.volumeUsd + volUsd);
          const rawFee = volUsd * cfg.feeRate;
          const cappedFee = Math.min(rawFee, 12); // balanced per-trade cap
          bs.issuerFees = Utils.roundMoney(bs.issuerFees + cappedFee);
          bs.lastAction = { bot: name, tag, side: isBuy ? 'buy' : 'sell', qty, price: Utils.roundPrice(px), t: Date.now() };
          return cappedFee;
        },
        tick() {
          for (const [k, v] of Object.entries(ui.burstCd)) {
            if (v <= 1) delete ui.burstCd[k];
            else ui.burstCd[k] = v - 1;
          }
          let totalIssuerFee = 0;
          for (const coin of state.coins) {
            if (!coin.isCustom) continue;
            const cfg = CoinBots.ensure(coin);
            if (!cfg.enabled) continue;
            const act = CoinBots.ACTIVITY[cfg.activity] || CoinBots.ACTIVITY.medium;
            if (Math.random() > act.prob) continue;
            const count = 1 + (Math.random() < (act.maxPerTick - 1) * 0.45 ? 1 : 0);
            for (let i = 0; i < count; i++) {
              const fee = CoinBots.pickBotTrade(coin, false);
              if (fee) totalIssuerFee += fee;
            }
          }
          if (totalIssuerFee > 0) {
            // Add smoothly through TickLoop accumulator so sub-cent sums aren't lost
            TickLoop.cashFrac += Math.min(totalIssuerFee, 25);
          }
        },
        toggle(ticker) {
          const coin = state.coins.find((c) => c.ticker === ticker && c.isCustom);
          if (!coin) return false;
          const cfg = CoinBots.ensure(coin);
          cfg.enabled = !cfg.enabled;
          Storage.save(true);
          Render.toast(
            cfg.enabled ? `Боты ${ticker} включены` : `Боты ${ticker} на паузе`,
            cfg.enabled ? 'Автономные алгоритмы снова покупают и продают вашу монету.' : 'Автоторговля по этой монете приостановлена.',
            'info'
          );
          return true;
        },
        setConfig(ticker, key, value) {
          const coin = state.coins.find((c) => c.ticker === ticker && c.isCustom);
          if (!coin) return false;
          const cfg = CoinBots.ensure(coin);
          if (key === 'activity' && CoinBots.ACTIVITY[value]) cfg.activity = value;
          else if (key === 'strategy' && CoinBots.STRATEGIES[value]) cfg.strategy = value;
          else return false;
          Storage.save(true);
          return true;
        },
        burst(ticker) {
          const coin = state.coins.find((c) => c.ticker === ticker && c.isCustom);
          if (!coin) return false;
          if ((ui.burstCd[ticker] || 0) > 0) {
            Render.toast('Подождите', `Следующий импульс доступен через ${ui.burstCd[ticker]} с.`, 'warn');
            return false;
          }
          const cost = CONFIG.BOT_BURST_COST;
          if (state.player.balance < cost - 1e-9) {
            Render.toast('Недостаточно средств', `Маркетинг-импульс стоит ${Utils.fmtMoney(cost)}.`, 'error');
            return false;
          }
          state.player.balance = Math.max(0, Utils.roundMoney(state.player.balance - cost));
          ui.burstCd[ticker] = CONFIG.BOT_BURST_CD_SEC;
          const cfg = CoinBots.ensure(coin);
          cfg.enabled = true;
          let earned = 0;
          for (let i = 0; i < 7; i++) {
            const fee = CoinBots.pickBotTrade(coin, i === 6);
            if (fee) earned += fee;
          }
          if (earned > 0) state.player.balance = Utils.roundMoney(state.player.balance + Math.min(earned, 80));
          Economy.addXP(25);
          Portfolio.recordSnapshot();
          Storage.save(true);
          Render.toast(`Импульс торгов · ${ticker}`, 'Боты провели серию из 7 сделок (включая кита). Проверьте ленту сделок и свечи!', 'success');
          return true;
        },
        getTotals() {
          let trades = 0, buys = 0, sells = 0, volumeUsd = 0, issuerFees = 0;
          for (const c of state.coins) {
            if (!c.isCustom || !c.botStats) continue;
            trades += c.botStats.trades || 0;
            buys += c.botStats.buys || 0;
            sells += c.botStats.sells || 0;
            volumeUsd += c.botStats.volumeUsd || 0;
            issuerFees += c.botStats.issuerFees || 0;
          }
          return { trades, buys, sells, volumeUsd, issuerFees };
        }
      };

      // =========================================================================
      // 14C. ACCOUNT — Локальный аккаунт, PIN-блокировка, переключение, выход
      // =========================================================================
      const Account = {
        COLORS: [
          { id: 'gold',     label: 'Золото',   hex: '#E2B94F' },
          { id: 'emerald',  label: 'Изумруд',  hex: '#2FD08C' },
          { id: 'azure',    label: 'Лазурь',   hex: '#4D9EF8' },
          { id: 'amethyst', label: 'Аметист',  hex: '#A986F2' }
        ],
        SPECS: ['Универсал', 'Трейдер', 'Девелопер', 'Эмитент', 'Стратег'],
        GENDERS: [
          { id: 'male',   label: 'Мужской',      glyph: '♂', sub: 'Профиль трейдера',   single: 'Свободен' },
          { id: 'female', label: 'Женский',      glyph: '♀', sub: 'Профиль трейдера',   single: 'Свободна' },
          { id: 'other',  label: 'Не указывать', glyph: '◇', sub: 'Нейтральный статус', single: 'Без пары' }
        ],
        genderMeta(id) {
          return Account.GENDERS.find((g) => g.id === id) || null;
        },
        genderLabel(id) {
          const m = Account.genderMeta(id);
          return m ? `${m.glyph} ${m.label}` : 'Не указан';
        },
        singleLabel(id) {
          const m = Account.genderMeta(id);
          return m ? m.single : 'Свободен';
        },
        renderGenderPicker(scope, selected, compact = false) {
          return `
            <div class="gender-grid ${compact ? 'compact' : ''}" role="radiogroup" aria-label="Выбор пола">
              ${Account.GENDERS.map((g) => `
                <button type="button" class="gender-card ${selected === g.id ? 'active' : ''}" role="radio" aria-checked="${selected === g.id}" data-action="pick-gender" data-scope="${scope}" data-gender="${g.id}">
                  <span class="gender-glyph" aria-hidden="true">${g.glyph}</span>
                  <div>
                    <span class="gender-label">${g.label}</span>
                    <span class="gender-sub">${g.sub}</span>
                  </div>
                </button>
              `).join('')}
            </div>
          `;
        },
        hashPin(pin) {
          return Utils.checksum(`aurum_pin_${String(pin || '').trim()}`);
        },
        isLoggedOut() {
          try { return localStorage.getItem(CONFIG.KEYS.LOGGED_OUT) === '1'; } catch { return false; }
        },
        setLoggedOut(flag) {
          try {
            if (flag) localStorage.setItem(CONFIG.KEYS.LOGGED_OUT, '1');
            else localStorage.removeItem(CONFIG.KEYS.LOGGED_OUT);
          } catch {}
        },
        getTradeStats() {
          const sells = state.trades.filter((t) => t.side === 'sell' && t.realizedPnl !== null);
          const wins = sells.filter((t) => t.realizedPnl > 0).length;
          const best = sells.reduce((m, t) => Math.max(m, t.realizedPnl || 0), 0);
          return {
            winRate: sells.length ? (wins / sells.length) * 100 : null,
            closedCount: sells.length,
            bestTrade: best
          };
        },
        listAccounts() {
          const map = Storage.loadProfilesMap();
          const out = [];
          const seen = new Set();
          // Always include current active account first
          out.push({
            id: state.profileId,
            name: state.player.name,
            handle: state.account?.handle || '@trader',
            avatarColor: state.account?.avatarColor || 'gold',
            gender: state.account?.gender || '',
            level: state.player.level,
            netWorth: Portfolio.getNetWorth(),
            hasPin: Boolean(state.account?.pinHash),
            savedAt: state.savedAt,
            isCurrent: true
          });
          seen.add(state.profileId);

          for (const [id, raw] of Object.entries(map)) {
            if (seen.has(id)) continue;
            const p = Storage.parseEnvelope(raw);
            if (!p.ok || !p.data || !p.data.player) continue;
            const d = p.data;
            let nw = Number(d.player.balance || 0);
            if (Array.isArray(d.portfolioHistory) && d.portfolioHistory.length) {
              nw = Number(d.portfolioHistory[d.portfolioHistory.length - 1].equity || nw);
            }
            out.push({
              id,
              name: String(d.player.name || 'Трейдер').slice(0, 24),
              handle: String(d.account?.handle || '@trader'),
              avatarColor: ['gold', 'emerald', 'azure', 'amethyst'].includes(d.account?.avatarColor) ? d.account.avatarColor : 'gold',
              gender: ['male', 'female', 'other'].includes(d.account?.gender) ? d.account.gender : '',
              level: Number(d.player.level || 1),
              netWorth: nw,
              hasPin: Boolean(d.account?.pinHash),
              savedAt: Number(d.savedAt || Date.now()),
              isCurrent: false
            });
          }
          return out;
        },
        saveProfile({ name, handle, bio, specialization, avatarColor, gender }) {
          const cleanName = String(name ?? '').trim().slice(0, 24);
          if (cleanName.length < 2) {
            Render.toast('Некорректное имя', 'Имя должно содержать от 2 до 24 символов.', 'error');
            return false;
          }
          const cleanH = String(handle ?? '').replace(/^@+/, '').replace(/[^a-zA-Z0-9_]/g, '').toLowerCase().slice(0, 16) || 'trader';
          state.player.name = cleanName;
          state.account.handle = '@' + cleanH;
          state.account.bio = String(bio ?? '').trim().slice(0, 100);
          if (Account.SPECS.includes(specialization)) state.account.specialization = specialization;
          if (Account.COLORS.some((c) => c.id === avatarColor)) state.account.avatarColor = avatarColor;
          if (['male', 'female', 'other'].includes(gender)) state.account.gender = gender;
          Storage.save(true);
          Storage.saveProfileSnapshot(state);
          Render.updateTopControls();
          if (ui.activeTab === 'leaderboard' || ui.activeTab === 'family') Render.section();
          Render.toast('Аккаунт обновлён', `Данные профиля ${state.account.handle} сохранены.`, 'success');
          return true;
        },
        setPin(rawPin) {
          const clean = String(rawPin ?? '').trim();
          if (!/^\d{4,6}$/.test(clean)) {
            Render.toast('Неверный формат PIN', 'Используйте от 4 до 6 цифр.', 'error');
            return false;
          }
          state.account.pinHash = Account.hashPin(clean);
          Storage.save(true);
          Storage.saveProfileSnapshot(state);
          Render.toast('PIN установлен', 'Локальная блокировка включена для входа в этот аккаунт.', 'success');
          return true;
        },
        removePin() {
          state.account.pinHash = '';
          Storage.save(true);
          Storage.saveProfileSnapshot(state);
          Render.toast('PIN отключён', 'Вход в аккаунт теперь доступен без кода.', 'info');
          return true;
        },
        createNew({ name, handle, color, pin, gender, isFirst = false }) {
          if (!['male', 'female', 'other'].includes(gender)) {
            Render.toast('Выберите пол', 'Перед регистрацией укажите ваш пол.', 'warn');
            return false;
          }
          const cleanName = String(name ?? '').trim().slice(0, 24);
          if (cleanName.length < 2) {
            Render.toast('Некорректное имя', 'Введите имя от 2 до 24 символов.', 'error');
            return false;
          }
          const cleanPin = String(pin ?? '').trim();
          if (cleanPin && !/^\d{4,6}$/.test(cleanPin)) {
            Render.toast('Неверный PIN', 'Оставьте пустым или введите 4–6 цифр.', 'error');
            return false;
          }
          const cleanH = String(handle ?? '').replace(/^@+/, '').replace(/[^a-zA-Z0-9_]/g, '').toLowerCase().slice(0, 16) || cleanName.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 14) || 'trader';
          if (isFirst) {
            state.player.name = cleanName;
            state.account.handle = '@' + cleanH;
            state.account.gender = gender;
            if (Account.COLORS.some((c) => c.id === color)) state.account.avatarColor = color;
            if (cleanPin) state.account.pinHash = Account.hashPin(cleanPin);
            state.prefs.welcomeDone = true;
          } else {
            Storage.saveProfileSnapshot(state);
            Leaderboard.saveCurrentRecord();
            Storage.createBackup(true);
            Charts.destroyAll();
            state = createDefaultState(cleanName);
            state.account.handle = '@' + cleanH;
            state.account.gender = gender;
            state.prefs.welcomeDone = true;
            if (Account.COLORS.some((c) => c.id === color)) state.account.avatarColor = color;
            if (cleanPin) state.account.pinHash = Account.hashPin(cleanPin);
            ui.lastBalance = state.player.balance;
            TickLoop.resetAccumulators();
          }
          ui.gateGender = '';
          ui.gateIsFirst = false;
          ui.gateMode = 'login';
          ui.regModalStep = 1;
          ui.regModalGender = '';
          ui.partnerFilter = gender === 'male' ? 'female' : (gender === 'female' ? 'male' : 'all');
          Account.setLoggedOut(false);
          Storage.save(true);
          Storage.saveProfileSnapshot(state);
          Account.closeAuthGate();
          Render.all();
          Render.toast('Аккаунт создан', `Добро пожаловать, ${cleanName} (${state.account.handle}).`, 'success');
          if (!state.prefs.tutorialDone) Onboarding.open(0);
          return true;
        },
        switchTo(profileId, pinInput = '') {
          if (profileId === state.profileId) {
            Account.setLoggedOut(false);
            Account.closeAuthGate();
            return true;
          }
          const map = Storage.loadProfilesMap();
          const raw = map[profileId];
          if (!raw) {
            Render.toast('Снимок не найден', 'Локальный профиль отсутствует в памяти браузера.', 'warn');
            return false;
          }
          const parsed = Storage.parseEnvelope(raw);
          if (!parsed.ok) {
            Render.toast('Ошибка загрузки', 'Снимок аккаунта повреждён.', 'error');
            return false;
          }
          const expectedPin = parsed.data?.account?.pinHash || '';
          if (expectedPin && Account.hashPin(pinInput) !== expectedPin) {
            ui.authError = 'Неверный PIN-код.';
            if (Account.isLoggedOut()) Account.openAuthGate();
            else Render.toast('Неверный PIN-код', 'Проверьте введённый код и попробуйте снова.', 'error');
            return false;
          }
          const clean = Storage.sanitizeState(parsed.data);
          if (!clean) return false;
          Storage.saveProfileSnapshot(state);
          Charts.destroyAll();
          state = clean;
          ui.lastBalance = state.player.balance;
          ui.authError = '';
          ui.authPinFor = null;
          TickLoop.resetAccumulators();
          Account.setLoggedOut(false);
          Storage.save(true);
          Account.closeAuthGate();
          Render.all();
          Render.toast('Вход выполнен', `Активный аккаунт: ${state.player.name} (${state.account.handle}).`, 'success');
          return true;
        },
        logout() {
          Storage.save(true);
          Storage.saveProfileSnapshot(state);
          Account.setLoggedOut(true);
          ui.authError = '';
          ui.authPinFor = null;
          ui.gateMode = 'login';
          ui.gateIsFirst = false;
          ui.gateGender = '';
          Render.closeModal();
          Account.openAuthGate();
        },
        deleteAccount(profileId) {
          if (profileId === state.profileId) {
            Render.toast('Нельзя удалить активный', 'Сначала переключитесь на другой аккаунт.', 'warn');
            return false;
          }
          Storage.deleteProfileSnapshot(profileId);
          Leaderboard.deleteRecord(profileId);
          return true;
        },
        openModal(tab = 'profile') {
          ui.accTab = tab;
          const acc = state.account;
          const sum = Portfolio.getSummary();
          const ts = Account.getTradeStats();
          const bt = CoinBots.getTotals();
          const backup = Storage.getBackupInfo();
          const accounts = Account.listAccounts();
          const cloud = window.AurumCloud?.snapshot?.() || { user: null, profile: null, wallet: null, loading: false };

          let content = '';
          if (tab === 'profile') {
            content = `
              <div class="acc-hero">
                <div class="acc-avatar" data-color="${Utils.escapeHtml(acc.avatarColor)}">${Utils.escapeHtml(state.player.name.charAt(0).toUpperCase() || 'T')}</div>
                <div class="acc-hero-meta">
                  <div class="acc-name">${Utils.escapeHtml(state.player.name)}</div>
                  <div class="acc-handle">${Utils.escapeHtml(acc.handle)} · ${Utils.escapeHtml(acc.specialization)}${acc.gender ? ` · ${Account.genderLabel(acc.gender)}` : ''}${acc.pinHash ? ' · 🔒 PIN' : ''}</div>
                  <div class="text-sec" style="font-size:12px;margin-top:4px;">${Utils.escapeHtml(acc.bio || 'Частный трейдер терминала AURUM')}</div>
                </div>
                <span class="pill pill-gold">${Utils.escapeHtml(Economy.getRank().current.name)}</span>
              </div>

              <div class="stats-grid">
                <div class="stat-box"><div class="stat-box-label">Чистый капитал</div><div class="stat-box-value text-gold" style="font-size:15px;">${Utils.fmtCost(sum.netWorth)}</div></div>
                <div class="stat-box"><div class="stat-box-label">Win Rate</div><div class="stat-box-value ${ts.winRate === null ? '' : (ts.winRate >= 50 ? 'text-pos' : 'text-neg')}" style="font-size:15px;">${ts.winRate === null ? '—' : `${ts.winRate.toFixed(0)}%`}</div></div>
                <div class="stat-box"><div class="stat-box-label">Лучшая сделка</div><div class="stat-box-value text-pos" style="font-size:15px;">${Utils.fmtCost(ts.bestTrade)}</div></div>
                <div class="stat-box"><div class="stat-box-label">Доход с ботов</div><div class="stat-box-value text-gold" style="font-size:15px;">${Utils.fmtCost(bt.issuerFees)}</div></div>
              </div>

              ${Render.ownedAssetsShowcaseHtml(6)}

              <div class="form-grid-2">
                <div class="field">
                  <label class="field-label" for="acc-name">Отображаемое имя</label>
                  <input type="text" class="input" id="acc-name" maxlength="24" value="${Utils.escapeHtml(state.player.name)}">
                </div>
                <div class="field">
                  <label class="field-label" for="acc-handle">Никнейм (@handle)</label>
                  <input type="text" class="input mono" id="acc-handle" maxlength="17" value="${Utils.escapeHtml(acc.handle)}">
                </div>
              </div>

              <div class="form-grid-2">
                <div class="field">
                  <label class="field-label" for="acc-spec">Специализация</label>
                  <select class="select" id="acc-spec">
                    ${Account.SPECS.map((s) => `<option value="${s}" ${acc.specialization === s ? 'selected' : ''}>${s}</option>`).join('')}
                  </select>
                </div>
                <div class="field">
                  <label class="field-label">Цвет аватара</label>
                  <div class="acc-swatches" style="height:38px;">
                    ${Account.COLORS.map((c) => `<button type="button" class="acc-swatch ${acc.avatarColor === c.id ? 'active' : ''}" data-action="acc-pick-color" data-color="${c.id}" style="background:${c.hex};" title="${c.label}"></button>`).join('')}
                  </div>
                  <input type="hidden" id="acc-color" value="${Utils.escapeHtml(acc.avatarColor)}">
                </div>
              </div>

              <div class="field">
                <label class="field-label">Пол профиля</label>
                ${Account.renderGenderPicker('profile', acc.gender || '', true)}
                <input type="hidden" id="acc-gender" value="${Utils.escapeHtml(acc.gender || '')}">
              </div>

              <div class="field">
                <label class="field-label" for="acc-bio">Статус / о себе</label>
                <input type="text" class="input" id="acc-bio" maxlength="100" value="${Utils.escapeHtml(acc.bio)}" placeholder="Например, Строю портфель из L1 и недвижимости">
              </div>

              <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:space-between;">
                <button type="button" class="btn btn-gold" data-action="acc-save">Сохранить профиль</button>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  <button type="button" class="btn btn-info" data-action="open-onboarding">Как продать</button>
                  <button type="button" class="btn btn-danger-outline" data-action="acc-logout">Выйти из аккаунта</button>
                </div>
              </div>
            `;
          } else if (tab === 'accounts') {
            content = `
              <div class="notice gold">Все аккаунты хранятся локально на этом устройстве (без сервера и email). У каждого аккаунта свой баланс, монеты, боты, недвижимость и семья.</div>
              <div style="display:flex;flex-direction:column;gap:8px;">
                ${accounts.map((a) => `
                  <div class="acc-slot ${a.isCurrent ? 'current' : ''}">
                    <div style="display:flex;align-items:center;gap:11px;min-width:0;">
                      <div class="acc-avatar" data-color="${a.avatarColor}" style="width:38px;height:38px;font-size:16px;border-radius:10px;">${Utils.escapeHtml(a.name.charAt(0).toUpperCase())}</div>
                      <div style="min-width:0;">
                        <div style="font-weight:700;font-size:13.5px;">${Utils.escapeHtml(a.name)} ${a.isCurrent ? '<span class="pill pill-gold" style="margin-left:5px;">Активен</span>' : ''} ${a.hasPin ? '<span class="pill pill-info" style="margin-left:4px;">PIN</span>' : ''}</div>
                        <div class="mono text-muted" style="font-size:11px;">${Utils.escapeHtml(a.handle)} · Ур. ${a.level} · ${Utils.fmtCost(a.netWorth)}</div>
                      </div>
                    </div>
                    <div style="display:flex;gap:6px;">
                      ${a.isCurrent
                        ? `<button type="button" class="btn btn-ghost btn-sm" data-action="acc-logout">Выйти</button>`
                        : `<button type="button" class="btn btn-info btn-sm" data-action="acc-switch-req" data-id="${Utils.escapeHtml(a.id)}">Войти</button>
                           <button type="button" class="btn btn-danger-outline btn-sm" data-action="acc-delete" data-id="${Utils.escapeHtml(a.id)}">Удалить</button>`}
                    </div>
                  </div>
                `).join('')}
              </div>

              <div class="panel" style="padding:16px;display:flex;flex-direction:column;gap:13px;background:rgba(10,13,18,0.68);">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
                  <strong style="font-size:14px;">Регистрация нового локального аккаунта</strong>
                  <span class="reg-step-pill">Шаг ${ui.regModalStep} из 2</span>
                </div>
                ${ui.regModalStep === 1 ? `
                  <p class="text-sec" style="font-size:12.5px;">Сначала выберите пол — затем откроется форма с именем и настройками аккаунта.</p>
                  ${Account.renderGenderPicker('reg-modal', ui.regModalGender, false)}
                  <div style="display:flex;justify-content:flex-end;">
                    <button type="button" class="btn btn-gold btn-sm" id="reg-modal-next" data-action="reg-to-step2" ${!ui.regModalGender ? 'disabled' : ''}>Далее к регистрации →</button>
                  </div>
                ` : `
                  <div class="reg-gender-summary">
                    <span>Выбран пол: <strong class="text-gold">${Utils.escapeHtml(Account.genderLabel(ui.regModalGender))}</strong></span>
                    <button type="button" class="btn btn-ghost btn-sm" style="height:26px;font-size:11px;" data-action="reg-back-gender">Изменить</button>
                  </div>
                  <div class="form-grid-3">
                    <div class="field">
                      <label class="field-label" for="new-acc-name">Имя</label>
                      <input type="text" class="input" id="new-acc-name" maxlength="24" placeholder="Имя трейдера">
                    </div>
                    <div class="field">
                      <label class="field-label" for="new-acc-handle">Никнейм</label>
                      <input type="text" class="input mono" id="new-acc-handle" maxlength="16" placeholder="alpha_trader">
                    </div>
                    <div class="field">
                      <label class="field-label" for="new-acc-pin">PIN (необяз., 4–6)</label>
                      <input type="password" inputmode="numeric" class="input mono" id="new-acc-pin" maxlength="6" placeholder="••••">
                    </div>
                  </div>
                  <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                    <button type="button" class="btn btn-ghost btn-sm" data-action="reg-back-gender">← Назад</button>
                    <button type="button" class="btn btn-gold btn-sm" data-action="acc-create">Создать и войти</button>
                  </div>
                `}
              </div>
            `;
          } else {
            content = `
              <div class="panel" style="padding:14px;display:flex;flex-direction:column;gap:12px;background:var(--bg-input);">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                  <strong style="font-size:14px;">Облачный аккаунт Supabase</strong>
                  <span class="pill ${cloud.user ? 'pill-pos' : 'pill-neu'}">${cloud.user ? 'Подключён' : 'Не подключён'}</span>
                </div>
                ${cloud.user ? `
                  <div class="item-metrics">
                    <div class="item-metric-row"><span>Email</span><span>${Utils.escapeHtml(cloud.user.email || '')}</span></div>
                    <div class="item-metric-row"><span>Облачный ник</span><span>${Utils.escapeHtml(cloud.profile?.username || '—')}</span></div>
                    <div class="item-metric-row"><span>Серверный баланс</span><strong class="text-gold">${cloud.wallet ? Utils.fmtCost(cloud.wallet.cash) : 'Не загружен'}</strong></div>
                    <div class="item-metric-row"><span>Зарезервировано</span><span>${cloud.wallet ? Utils.fmtCost(cloud.wallet.locked_cash) : '—'}</span></div>
                    <div class="item-metric-row"><span>Синхронизация</span><strong>${cloudSaveConflict ? 'Конфликт версий' : cloudSyncStatus}</strong></div>
                    <div class="item-metric-row"><span>Последнее облачное сохранение</span><span>${cloud.cloudSavedAt ? Utils.fmtDateTime(new Date(cloud.cloudSavedAt).getTime()) : 'Ещё не сохранялось'}</span></div>
                  </div>
                  <p class="text-sec" style="font-size:11.5px;">В облако попадают только имя профиля и настройки графика. Баланс, сделки, монеты, недвижимость, имущество, образование и прочие экономические данные не синхронизируются и не принимаются как достоверные.</p>
                  <div style="display:flex;gap:8px;flex-wrap:wrap;">
                    <button type="button" class="btn btn-gold btn-sm" data-action="cloud-sync">Сохранить в облако</button>
                    <button type="button" class="btn btn-ghost btn-sm" data-action="cloud-load">Загрузить из облака</button>
                    <button type="button" class="btn btn-ghost btn-sm" data-action="cloud-refresh">Обновить данные</button>
                    <button type="button" class="btn btn-danger-outline btn-sm" data-action="cloud-signout">Выйти из облака</button>
                  </div>
                ` : `
                  <p class="text-sec" style="font-size:12px;">Создайте облачный аккаунт или войдите по email. Пароль обрабатывает Supabase Auth; в игровом localStorage он не сохраняется.</p>
                  <div class="field">
                    <label class="field-label" for="cloud-email">Email</label>
                    <input type="email" class="input" id="cloud-email" autocomplete="email" maxlength="254" placeholder="name@example.com">
                  </div>
                  <div class="field">
                    <label class="field-label" for="cloud-password">Пароль (минимум 8 символов)</label>
                    <input type="password" class="input" id="cloud-password" autocomplete="current-password" minlength="8" maxlength="128" placeholder="Введите пароль">
                  </div>
                  <div style="display:flex;gap:8px;flex-wrap:wrap;">
                    <button type="button" class="btn btn-gold" data-action="cloud-signin">Войти</button>
                    <button type="button" class="btn btn-info" data-action="cloud-signup">Создать облачный аккаунт</button>
                  </div>
                  <p class="text-muted" style="font-size:11px;">Новый облачный кошелёк получает $25 000. Существующее локальное сохранение не переносится автоматически.</p>
                `}
              </div>

              <div class="panel" style="padding:14px;display:flex;flex-direction:column;gap:10px;background:var(--bg-input);">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                  <strong style="font-size:13.5px;">Локальный PIN-код</strong>
                  <span class="pill ${acc.pinHash ? 'pill-pos' : 'pill-neu'}">${acc.pinHash ? 'Включён' : 'Отключён'}</span>
                </div>
                <p class="text-sec" style="font-size:12px;">Защищает переключение на этот аккаунт на общем устройстве (локальная проверка в браузере, не серверное шифрование).</p>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  <input type="password" inputmode="numeric" class="input mono" id="acc-pin-input" maxlength="6" placeholder="4–6 цифр" style="max-width:170px;">
                  <button type="button" class="btn btn-info btn-sm" data-action="acc-set-pin">${acc.pinHash ? 'Сменить PIN' : 'Установить PIN'}</button>
                  ${acc.pinHash ? `<button type="button" class="btn btn-danger-outline btn-sm" data-action="acc-clear-pin">Убрать PIN</button>` : ''}
                </div>
              </div>

              <div class="item-metrics">
                <div class="item-metric-row"><span>ID профиля</span><span class="text-muted" style="font-size:11px;">${Utils.escapeHtml(state.profileId)}</span></div>
                <div class="item-metric-row"><span>Последнее сохранение</span><span>${Utils.fmtDateTime(state.savedAt)}</span></div>
                <div class="item-metric-row"><span>Резервная копия</span><span>${backup ? `${Utils.fmtDateTime(backup.savedAt)} (${Utils.fmtCompact(backup.balance)})` : 'Не создана'}</span></div>
              </div>

              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                <button type="button" class="btn btn-ghost" data-action="manual-save">Сохранить сейчас</button>
                <button type="button" class="btn btn-ghost" data-action="create-backup">Создать бэкап</button>
                <button type="button" class="btn btn-ghost" data-action="restore-backup" ${!backup ? 'disabled' : ''}>Восстановить бэкап</button>
                <button type="button" class="btn btn-gold-outline" data-action="export-json">Экспорт JSON</button>
              </div>

              <div class="field">
                <label class="field-label" for="import-json-input">Импорт прогресса из файла JSON</label>
                <input type="file" id="import-json-input" accept=".json,application/json" class="input" style="padding-top:8px;height:40px;font-size:12px;">
              </div>

              <div style="border-top:1px solid var(--border-subtle);padding-top:12px;">
                <button type="button" class="btn btn-danger-outline btn-block" data-action="request-reset">Сбросить прогресс текущего аккаунта</button>
              </div>
            `;
          }

          const body = `
            <div class="acc-tabs" role="tablist">
              <button type="button" class="acc-tab ${tab === 'profile' ? 'active' : ''}" data-action="acc-tab" data-tab="profile">Профиль</button>
              <button type="button" class="acc-tab ${tab === 'accounts' ? 'active' : ''}" data-action="acc-tab" data-tab="accounts">Аккаунты (${accounts.length})</button>
              <button type="button" class="acc-tab ${tab === 'saves' ? 'active' : ''}" data-action="acc-tab" data-tab="saves">Безопасность и сохранения</button>
            </div>
            ${content}
          `;
          Render.openModal('account', 'Мой аккаунт AURUM', body, '<button type="button" class="btn btn-ghost" data-action="close-modal">Закрыть</button>', true);
        },
        openAuthGate() {
          const bd = document.getElementById('auth-backdrop');
          const card = document.getElementById('auth-card');
          if (!bd || !card) return;
          const accounts = Account.listAccounts();
          const pinTarget = ui.authPinFor ? accounts.find((a) => a.id === ui.authPinFor) : null;
          const mode = ui.gateMode || 'login';

          let inner = '';
          if (pinTarget) {
            inner = `
              <div class="onboard-progress"><div class="onboard-progress-fill" style="width:100%"></div></div>
              <div class="onboard-head"><span class="onboard-step-tag">Защита аккаунта</span></div>
              <div class="onboard-body">
                <div style="display:flex;align-items:center;gap:14px;">
                  <div class="acc-avatar" data-color="${pinTarget.avatarColor}">${Utils.escapeHtml(pinTarget.name.charAt(0).toUpperCase())}</div>
                  <div>
                    <div class="acc-name">${Utils.escapeHtml(pinTarget.name)}</div>
                    <div class="acc-handle">${Utils.escapeHtml(pinTarget.handle)}</div>
                  </div>
                </div>
                <div class="field">
                  <label class="field-label" for="auth-pin-field">Введите локальный PIN-код</label>
                  <input type="password" inputmode="numeric" maxlength="6" class="input mono" id="auth-pin-field" placeholder="••••">
                  <div class="field-error">${Utils.escapeHtml(ui.authError || '')}</div>
                </div>
              </div>
              <div class="onboard-foot">
                <button type="button" class="btn btn-ghost" data-action="auth-back">← Назад</button>
                <button type="button" class="btn btn-gold" data-action="auth-submit-pin" data-id="${Utils.escapeHtml(pinTarget.id)}">Войти</button>
              </div>
            `;
          } else if (mode === 'reg-gender') {
            inner = `
              <div class="onboard-progress"><div class="onboard-progress-fill" style="width:50%"></div></div>
              <div class="onboard-head">
                <span class="reg-step-pill">Шаг 1 из 2 · Перед регистрацией</span>
                ${ui.gateIsFirst ? `<button type="button" class="btn btn-ghost btn-sm" data-action="gate-guest">Как гость</button>` : ''}
              </div>
              <div class="onboard-body">
                <div>
                  <h2 class="onboard-title" style="font-size:27px;">${ui.gateIsFirst ? 'Добро пожаловать в AURUM' : 'Новый локальный аккаунт'}</h2>
                  <p class="onboard-lead" style="font-size:13.5px;margin-top:6px;">
                    Выберите пол перед регистрацией профиля. Это настроит формулировки в разделе «Семья» и подборку партнёров — позже можно изменить в профиле.
                  </p>
                </div>
                ${Account.renderGenderPicker('gate', ui.gateGender, false)}
                <p class="text-muted" style="font-size:11.5px;">Без почты и сервера — данные сохраняются локально в браузере. Стартовый баланс: $25 000.</p>
              </div>
              <div class="onboard-foot">
                ${ui.gateIsFirst
                  ? `<button type="button" class="btn btn-ghost" data-action="gate-guest">Пропустить</button>`
                  : `<button type="button" class="btn btn-ghost" data-action="auth-back">← К аккаунтам</button>`}
                <button type="button" class="btn btn-gold" id="gate-gender-next" data-action="gate-to-step2" ${!ui.gateGender ? 'disabled' : ''}>Продолжить →</button>
              </div>
            `;
          } else if (mode === 'reg-form') {
            const pickColor = ui.onboardColor || 'gold';
            inner = `
              <div class="onboard-progress"><div class="onboard-progress-fill" style="width:100%"></div></div>
              <div class="onboard-head">
                <span class="reg-step-pill">Шаг 2 из 2 · Регистрация</span>
                ${ui.gateIsFirst ? `<button type="button" class="btn btn-ghost btn-sm" data-action="gate-guest">Как гость</button>` : ''}
              </div>
              <div class="onboard-body">
                <div>
                  <h2 class="onboard-title" style="font-size:26px;">Создайте профиль</h2>
                  <p class="onboard-lead" style="font-size:13.5px;margin-top:4px;">Укажите имя, никнейм и цвет аватара для вашего локального аккаунта.</p>
                </div>
                <div class="reg-gender-summary">
                  <span>Выбран пол: <strong class="text-gold">${Utils.escapeHtml(Account.genderLabel(ui.gateGender))}</strong></span>
                  <button type="button" class="btn btn-ghost btn-sm" style="height:26px;font-size:11px;" data-action="gate-back-gender">Изменить</button>
                </div>
                <div class="form-grid-2">
                  <div class="field">
                    <label class="field-label" for="gate-acc-name">Имя</label>
                    <input type="text" class="input" id="gate-acc-name" maxlength="24" placeholder="Например, Александр">
                  </div>
                  <div class="field">
                    <label class="field-label" for="gate-acc-handle">Никнейм</label>
                    <input type="text" class="input mono" id="gate-acc-handle" maxlength="16" placeholder="@nickname">
                  </div>
                </div>
                <div class="form-grid-2">
                  <div class="field">
                    <label class="field-label" for="gate-acc-pin">PIN-код (необяз., 4–6)</label>
                    <input type="password" inputmode="numeric" class="input mono" id="gate-acc-pin" maxlength="6" placeholder="••••">
                  </div>
                  <div class="field">
                    <label class="field-label">Цвет аватара</label>
                    <div class="acc-swatches" style="height:38px;">
                      ${Account.COLORS.map((c) => `<button type="button" class="acc-swatch ${pickColor === c.id ? 'active' : ''}" data-action="gate-pick-color" data-color="${c.id}" style="background:${c.hex};" title="${c.label}"></button>`).join('')}
                    </div>
                  </div>
                </div>
              </div>
              <div class="onboard-foot">
                <button type="button" class="btn btn-ghost" data-action="gate-back-gender">← Назад</button>
                <button type="button" class="btn btn-gold" data-action="gate-create">Создать аккаунт</button>
              </div>
            `;
          } else {
            inner = `
              <div class="onboard-progress"><div class="onboard-progress-fill" style="width:100%"></div></div>
              <div class="onboard-head">
                <span class="onboard-step-tag">AURUM · Локальный вход</span>
              </div>
              <div class="onboard-body">
                <div>
                  <h2 class="onboard-title" style="font-size:26px;">Выберите аккаунт</h2>
                  <p class="onboard-lead" style="font-size:13.5px;margin-top:4px;">Данные хранятся исключительно в вашем браузере — без сервера и почты.</p>
                </div>
                <div style="display:flex;flex-direction:column;gap:10px;max-height:240px;overflow-y:auto;">
                  ${accounts.map((a) => `
                    <div class="acc-slot">
                      <div style="display:flex;align-items:center;gap:11px;min-width:0;">
                        <div class="acc-avatar" data-color="${a.avatarColor}" style="width:38px;height:38px;font-size:16px;border-radius:10px;">${Utils.escapeHtml(a.name.charAt(0).toUpperCase())}</div>
                        <div style="min-width:0;">
                          <div style="font-weight:700;font-size:13.5px;">${Utils.escapeHtml(a.name)} ${a.hasPin ? '<span class="pill pill-info" style="margin-left:4px;">PIN</span>' : ''}</div>
                          <div class="mono text-muted" style="font-size:11px;">${Utils.escapeHtml(a.handle)} · Ур. ${a.level} · ${Utils.fmtCost(a.netWorth)}</div>
                        </div>
                      </div>
                      <button type="button" class="btn btn-info btn-sm" data-action="auth-enter" data-id="${Utils.escapeHtml(a.id)}">Войти</button>
                    </div>
                  `).join('')}
                </div>
              </div>
              <div class="onboard-foot" style="justify-content:stretch;">
                <button type="button" class="btn btn-gold btn-block" data-action="gate-start-reg">Создать новый аккаунт →</button>
              </div>
            `;
          }
          card.innerHTML = inner;
          bd.classList.add('open');
          bd.setAttribute('aria-hidden', 'false');
          if (pinTarget) setTimeout(() => document.getElementById('auth-pin-field')?.focus(), 40);
          else if (mode === 'reg-form') setTimeout(() => document.getElementById('gate-acc-name')?.focus(), 40);
        },
        closeAuthGate() {
          const bd = document.getElementById('auth-backdrop');
          if (bd) { bd.classList.remove('open'); bd.setAttribute('aria-hidden', 'true'); }
        }
      };

      // =========================================================================
      // 14D. ONBOARDING — Интерактивное обучение перед стартом
      // =========================================================================
      const Onboarding = {
        TOTAL: 4,
        open(step = 0) {
          ui.onboardStep = Utils.clamp(step, 0, Onboarding.TOTAL - 1);
          if (!ui.onboardName) ui.onboardName = state.player.name === 'Трейдер' ? '' : state.player.name;
          if (!ui.onboardHandle) ui.onboardHandle = state.account?.handle || '';
          ui.onboardColor = state.account?.avatarColor || 'gold';
          Render.closeModal();
          Onboarding.render();
          const bd = document.getElementById('onboard-backdrop');
          if (bd) { bd.classList.add('open'); bd.setAttribute('aria-hidden', 'false'); }
        },
        close(markDone = true, grantBonus = false) {
          const bd = document.getElementById('onboard-backdrop');
          if (bd) { bd.classList.remove('open'); bd.setAttribute('aria-hidden', 'true'); }
          if (ui.onboardName && ui.onboardName.trim().length >= 2) {
            state.player.name = ui.onboardName.trim().slice(0, 24);
            const hClean = String(ui.onboardHandle || '').replace(/^@+/, '').replace(/[^a-zA-Z0-9_]/g, '').toLowerCase().slice(0, 16);
            if (hClean) state.account.handle = '@' + hClean;
            state.account.avatarColor = ui.onboardColor || 'gold';
          }
          if (markDone) {
            state.prefs.tutorialDone = true;
            if (grantBonus && !state.prefs.tutorialRewarded) {
              state.prefs.tutorialRewarded = true;
              state.player.balance = Utils.roundMoney(state.player.balance + CONFIG.TUTORIAL_BONUS);
              Portfolio.recordSnapshot();
              Render.toast('Стартовый бонус получен!', `Обучение пройдено: на баланс зачислено ${Utils.fmtMoney(CONFIG.TUTORIAL_BONUS)}.`, 'success');
            }
          }
          Storage.save(true);
          Storage.saveProfileSnapshot(state);
          Render.all();
        },
        render() {
          const card = document.getElementById('onboard-card');
          if (!card) return;
          const s = ui.onboardStep;
          const pct = ((s + 1) / Onboarding.TOTAL) * 100;
          const isRewardReady = !state.prefs.tutorialRewarded;

          let body = '';
          if (s === 0) {
            body = `
              <div>
                <h1 class="onboard-title">Добро пожаловать в AURUM</h1>
                <p class="onboard-lead" style="margin-top:8px;">
                  Локальный симулятор криптовалютной биржи и финансовой империи. Все котировки — игровые (модель GBM + GARCH), прогресс хранится прямо в браузере.
                </p>
              </div>
              <div class="onboard-grid">
                <div class="onboard-tile"><span class="onboard-tile-k gold">Стартовый капитал</span><strong class="mono">$25 000.00</strong><span>Покупайте монеты, запускайте свою криптовалюту и стройте бизнес без регистрации по почте.</span></div>
                <div class="onboard-tile"><span class="onboard-tile-k green">Бонус за обучение</span><strong class="mono">+${Utils.fmtMoney(CONFIG.TUTORIAL_BONUS)}</strong><span>Пройдите 4 коротких шага и получите приветственный грант на счёт.</span></div>
              </div>
              <div class="onboard-setup">
                <div class="field">
                  <label class="field-label" for="ob-name">Имя вашего аккаунта</label>
                  <input type="text" class="input" id="ob-name" maxlength="24" placeholder="Например, Александр" value="${Utils.escapeHtml(ui.onboardName)}">
                </div>
                <div class="field">
                  <label class="field-label" for="ob-handle">Никнейм (@handle)</label>
                  <input type="text" class="input mono" id="ob-handle" maxlength="16" placeholder="alex_trader" value="${Utils.escapeHtml(ui.onboardHandle.replace(/^@/, ''))}">
                </div>
              </div>
            `;
          } else if (s === 1) {
            body = `
              <div>
                <h2 class="onboard-title">Биржа, свечи и стакан</h2>
                <p class="onboard-lead" style="margin-top:8px;">
                  Торгуйте максимально приближено к реальной криптобирже: выбирайте таймфреймы, следите за индикаторами и ловите выгодную цену в стакане.
                </p>
              </div>
              <div class="onboard-grid">
                <div class="onboard-tile"><span class="onboard-tile-k green">Свечи OHLCV</span><strong>1m · 5m · 15m · 1H</strong><span>Включайте MA 7, MA 25, Bollinger Bands и объёмы одним кликом.</span></div>
                <div class="onboard-tile"><span class="onboard-tile-k gold">Ликвидность и стакан</span><strong>Кликните по цене</strong><span>Цена из стакана сразу подставится в лимитный ордер с комиссией maker (−40%).</span></div>
                <div class="onboard-tile"><span class="onboard-tile-k red">Рыночный ордер</span><strong>С учётом спреда</strong><span>Крупная сделка проходит по уровням стакана — терминал заранее покажет проскальзывание.</span></div>
                <div class="onboard-tile"><span class="onboard-tile-k">Учёт сделок</span><strong>Средняя цена и PnL</strong><span>Фиксируйте прибыль и не забывайте про прогрессивный налог.</span></div>
              </div>
            `;
          } else if (s === 2) {
            body = `
              <div>
                <h2 class="onboard-title">Ваша монета и торговые боты</h2>
                <p class="onboard-lead" style="margin-top:8px;">
                  В разделе <strong>«Монеты»</strong> вы можете выпустить собственную криптовалюту. Сразу после листинга её начинают покупать и продавать <strong>автономные боты</strong>.
                </p>
              </div>
              <div class="onboard-grid">
                <div class="onboard-tile"><span class="onboard-tile-k">Маркет-мейкер</span><strong>Ликвидность и спред</strong><span>Балансирует покупки и продажи и удерживает активность в стакане.</span></div>
                <div class="onboard-tile"><span class="onboard-tile-k green">Тренд-фолловер</span><strong>MA7 / MA25 и RSI</strong><span>Покупает на восходящих импульсах и фиксирует позиции при перегреве.</span></div>
                <div class="onboard-tile"><span class="onboard-tile-k gold">Арбитражёр</span><strong>Полосы Боллинджера</strong><span>Выкупает просадки ниже нижней границы и продаёт на пиках.</span></div>
                <div class="onboard-tile"><span class="onboard-tile-k red">Розница и Киты</span><strong>Доход эмитента 0.05%</strong><span>Создают живую ленту сделок с пометкой BOT и приносят вам комиссию с оборота!</span></div>
              </div>
            `;
          } else {
            body = `
              <div>
                <h2 class="onboard-title">Империя, жизнь и аккаунт</h2>
                <p class="onboard-lead" style="margin-top:8px;">
                  Трейдинг — лишь начало. Стройте компании, инвестируйте в недвижимость, учитесь, заводите семью и управляйте локальными аккаунтами.
                </p>
              </div>
              <div class="onboard-grid">
                <div class="onboard-tile"><span class="onboard-tile-k gold">Бизнес и капитал</span><strong>Компании и объекты</strong><span>Открывайте компании, нанимайте штат, покупайте недвижимость и коллекции для престижа.</span></div>
                <div class="onboard-tile"><span class="onboard-tile-k green">Обучение и события</span><strong>Дипломы и инсайды</strong><span>Учитесь ради постоянных бонусов и ходите на форумы за контрактами и рыночными импульсами.</span></div>
                <div class="onboard-tile"><span class="onboard-tile-k red">Семья и налоги</span><strong>Династия AURUM</strong><span>Свадьба, выбор резиденции и дети дают налоговые вычеты и долгосрочные бонусы.</span></div>
                <div class="onboard-tile"><span class="onboard-tile-k">Локальный аккаунт</span><strong>PIN и резервные копии</strong><span>Переключайте профили, ставьте PIN-код и экспортируйте сохранения в JSON в меню «Аккаунт».</span></div>
              </div>
            `;
          }

          card.innerHTML = `
            <div class="onboard-progress"><div class="onboard-progress-fill" style="width:${pct}%"></div></div>
            <div class="onboard-head">
              <span class="onboard-step-tag">Шаг ${s + 1} из ${Onboarding.TOTAL}</span>
              <button type="button" class="btn btn-ghost btn-sm" data-action="ob-skip">Пропустить</button>
            </div>
            <div class="onboard-body">${body}</div>
            <div class="onboard-foot">
              <div class="onboard-dots" role="tablist">
                ${Array.from({ length: Onboarding.TOTAL }, (_, i) => `<button type="button" class="onboard-dot ${i === s ? 'active' : ''}" data-action="ob-goto" data-step="${i}" aria-label="Шаг ${i + 1}"></button>`).join('')}
              </div>
              <div style="display:flex;gap:8px;">
                ${s > 0 ? `<button type="button" class="btn btn-ghost" data-action="ob-prev">← Назад</button>` : ''}
                ${s < Onboarding.TOTAL - 1
                  ? `<button type="button" class="btn btn-gold" data-action="ob-next">Далее →</button>`
                  : `<button type="button" class="btn btn-buy" data-action="ob-finish">${isRewardReady ? `Начать торговлю (+${Utils.fmtMoney(CONFIG.TUTORIAL_BONUS)})` : 'Вернуться на биржу'}</button>`}
              </div>
            </div>
          `;
        }
      };

      // ---- Guided sell tutorial: outline on the real exchange UI (no modal window) ----
      Object.assign(Onboarding, {
        TOTAL: 7,
        _bound: false,
        _frame: 0,
        _target: null,
        isActive() {
          const bd = document.getElementById('onboard-backdrop');
          return Boolean(bd && bd.classList.contains('open'));
        },
        getSteps() {
          const coin = Market.getCoin(state.prefs.selectedCoin) || state.coins[0];
          const holding = coin ? state.portfolio[coin.ticker] : null;
          return [
            {
              target: '#terminal-panel .panel-title',
              title: 'Продажа криптовалюты',
              text: 'Это <strong>торговый терминал</strong>. Здесь вы выбираете монету, указываете количество и нажимаете кнопку продажи. Дальше покажу по шагам.',
              advance: null
            },
            {
              target: '#term-coin',
              title: '1. Выберите монету',
              text: `Откройте список и выберите актив, который хотите продать. Сейчас выбрана <strong>${coin ? Utils.escapeHtml(coin.ticker) : 'BTC'}</strong>.`,
              advance: '#term-coin'
            },
            {
              target: '#terminal-body [data-action="term-side"][data-side="sell"]',
              title: '2. Нажмите «Продать»',
              text: 'Переключитесь с покупки на продажу. Кнопка станет <strong>красной</strong> — это главный ориентир: красная кнопка всегда означает продажу.',
              advance: '#terminal-body [data-action="term-side"][data-side="sell"]'
            },
            {
              target: '#term-qty',
              title: '3. Укажите количество',
              text: holding && holding.qty > 0
                ? `Введите, сколько монет продать, или нажмите <strong>25% / 50% / 75% / 100%</strong>. В портфеле сейчас: <strong>${Utils.fmtQty(holding.qty)} ${Utils.escapeHtml(coin.ticker)}</strong>.`
                : 'Введите количество или выберите долю кнопками ниже. Если монет пока нет, сначала купите выбранный актив и вернитесь к продаже.',
              advance: '#terminal-body [data-action="term-pct"]'
            },
            {
              target: '#term-summary',
              title: '4. Проверьте итог',
              text: 'Проверьте <strong>сумму, комиссию и строку «К получению»</strong>. Оценка обновляется вместе с ценой.',
              advance: null
            },
            {
              target: '#term-submit',
              title: '5. Подтвердите продажу',
              text: 'Нажмите <strong>«Продать»</strong>. При рыночной продаже деньги поступят на баланс. При лимитной сначала создастся заявка, которая исполнится при достижении цены.',
              advance: null
            },
            {
              target: '#portfolio-panel .panel-title',
              title: '6. Проверьте результат',
              text: 'После исполнения сделки обновится <strong>портфель</strong>, а запись появится в истории сделок. Открытые лимитные заявки находятся в терминале.',
              advance: null
            }
          ];
        },
        open(step = 0) {
          ui.onboardStep = Utils.clamp(step, 0, Onboarding.TOTAL - 1);
          Render.closeModal();
          Render.closeSheet();
          if (ui.activeTab !== 'exchange') {
            ui.activeTab = 'exchange';
            if (ui.coinFilter === 'system') ui.coinFilter = 'all';
            Render.nav();
            Render.section();
          }
          if (ui.onboardStep >= 3 && ui.tradeSide !== 'sell') {
            ui.tradeSide = 'sell';
            ui.tradeError = '';
            Events.syncTerminalDOM('term');
          }
          if (!Onboarding._bound) {
            Onboarding._bound = true;
            window.addEventListener('resize', () => {
              if (Onboarding.isActive()) requestAnimationFrame(() => Onboarding.position(true));
            }, { passive: true });
            window.addEventListener('scroll', () => Onboarding.schedulePosition(), { passive: true, capture: true });
            if (window.visualViewport) {
              window.visualViewport.addEventListener('resize', () => {
                if (Onboarding.isActive()) requestAnimationFrame(() => Onboarding.position(true));
              }, { passive: true });
              window.visualViewport.addEventListener('scroll', () => Onboarding.schedulePosition(), { passive: true });
            }
          }
          const bd = document.getElementById('onboard-backdrop');
          if (bd) { bd.classList.add('open'); bd.setAttribute('aria-hidden', 'false'); }
          Onboarding.render();
        },
        close(markDone = true, grantBonus = false) {
          const bd = document.getElementById('onboard-backdrop');
          if (bd) { bd.classList.remove('open'); bd.setAttribute('aria-hidden', 'true'); }
          Onboarding.clearTarget();
          const callout = document.getElementById('onboard-card');
          if (callout) { callout.classList.remove('visible'); callout.innerHTML = ''; }
          if (markDone) {
            state.prefs.tutorialDone = true;
            if (grantBonus && !state.prefs.tutorialRewarded) {
              state.prefs.tutorialRewarded = true;
              state.player.balance = Utils.roundMoney(state.player.balance + CONFIG.TUTORIAL_BONUS);
              Portfolio.recordSnapshot();
              Render.toast('Стартовый бонус получен', `Обучение пройдено: на баланс зачислено ${Utils.fmtMoney(CONFIG.TUTORIAL_BONUS)}.`, 'success');
            }
          }
          Storage.save(true);
          Storage.saveProfileSnapshot(state);
          Render.all();
        },
        clearTarget() {
          if (Onboarding._target) Onboarding._target.classList.remove('guide-target');
          Onboarding._target = null;
          const hi = document.getElementById('guide-highlight');
          if (hi) hi.classList.remove('visible');
        },
        render() {
          const card = document.getElementById('onboard-card');
          if (!card) return;
          const steps = Onboarding.getSteps();
          const s = Utils.clamp(ui.onboardStep, 0, steps.length - 1);
          ui.onboardStep = s;
          const step = steps[s];
          const isLast = s === steps.length - 1;
          const isRewardReady = !state.prefs.tutorialRewarded;
          card.innerHTML = `
            <div class="guide-kicker">Как продать · шаг ${s + 1} из ${steps.length}</div>
            <div class="guide-title">${Utils.escapeHtml(step.title)}</div>
            <div class="guide-text">${step.text}</div>
            <button type="button" id="guide-locate" class="btn btn-info btn-sm guide-locate" data-action="ob-locate" hidden>Вернуться к элементу</button>
            <div class="guide-actions">
              <div class="guide-dots" role="tablist">
                ${steps.map((_, i) => `<button type="button" class="guide-dot ${i === s ? 'active' : ''}" data-action="ob-goto" data-step="${i}" aria-label="Шаг ${i + 1}"></button>`).join('')}
              </div>
              <div class="guide-actions-right">
                <button type="button" class="btn btn-ghost btn-sm" data-action="ob-skip">Пропустить</button>
                ${s > 0 ? `<button type="button" class="btn btn-ghost btn-sm" data-action="ob-prev">Назад</button>` : ''}
                ${!isLast
                  ? `<button type="button" class="btn btn-gold btn-sm" data-action="ob-next">Далее</button>`
                  : `<button type="button" class="btn btn-buy btn-sm" data-action="ob-finish">${isRewardReady ? `Готово (+${Utils.fmtMoney(CONFIG.TUTORIAL_BONUS)})` : 'Готово'}</button>`}
              </div>
            </div>
          `;
          requestAnimationFrame(() => Onboarding.position(true));
        },
        schedulePosition() {
          if (!Onboarding.isActive() || Onboarding._frame) return;
          Onboarding._frame = requestAnimationFrame(() => {
            Onboarding._frame = 0;
            if (Onboarding.isActive()) Onboarding.position(false);
          });
        },
        viewportBounds(callout) {
          const width = window.innerWidth;
          const height = window.visualViewport ? window.visualViewport.height : window.innerHeight;
          const offsetTop = window.visualViewport ? window.visualViewport.offsetTop : 0;
          const lowerEdge = offsetTop + height;
          const mobile = width <= 719;
          let top = offsetTop + 12;
          for (const selector of ['.mobile-brand', '.topbar']) {
            const el = document.querySelector(selector);
            if (!el) continue;
            const style = window.getComputedStyle(el);
            if (style.display === 'none' || !['sticky', 'fixed'].includes(style.position)) continue;
            const rect = el.getBoundingClientRect();
            if (rect.top < offsetTop + 20 && rect.bottom > offsetTop) top = Math.max(top, rect.bottom + 12);
          }
          const calloutHeight = callout.offsetHeight || 190;
          const bottom = mobile ? Math.max(top + 48, lowerEdge - calloutHeight - 96) : lowerEdge - 18;
          return { width, height, lowerEdge, mobile, top, bottom, calloutHeight };
        },
        position(scroll = true) {
          if (!Onboarding.isActive()) return;
          const steps = Onboarding.getSteps();
          const step = steps[Utils.clamp(ui.onboardStep, 0, steps.length - 1)];
          const target = step ? document.querySelector(step.target) : null;
          const hi = document.getElementById('guide-highlight');
          const callout = document.getElementById('onboard-card');
          if (!callout || !hi) return;
          if (!target) {
            Onboarding.clearTarget();
            callout.style.left = '12px';
            callout.style.top = '12px';
            callout.classList.add('visible');
            return;
          }
          if (Onboarding._target && Onboarding._target !== target) Onboarding._target.classList.remove('guide-target');
          Onboarding._target = target;
          target.classList.add('guide-target');
          const bounds = Onboarding.viewportBounds(callout);
          const rect = target.getBoundingClientRect();
          if (scroll) {
            const usable = Math.max(48, bounds.bottom - bounds.top);
            const desired = bounds.top + Math.max(0, (usable - Math.min(rect.height, usable)) / 2);
            const maximum = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
            const destination = Utils.clamp(window.scrollY + rect.top - desired, 0, maximum);
            const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            window.scrollTo({ top: destination, behavior: reduceMotion ? 'auto' : 'smooth' });
          }
          const visible = rect.bottom > bounds.top && rect.top < bounds.bottom && rect.right > 0 && rect.left < bounds.width;
          hi.style.left = `${rect.left - 5}px`;
          hi.style.top = `${rect.top - 5}px`;
          hi.style.width = `${rect.width + 10}px`;
          hi.style.height = `${rect.height + 10}px`;
          hi.classList.toggle('visible', visible);
          const locate = document.getElementById('guide-locate');
          if (locate) locate.hidden = visible;
          if (!bounds.mobile) {
            const cardWidth = Math.min(348, bounds.width - 24);
            const cardHeight = callout.offsetHeight || bounds.calloutHeight;
            let left;
            let top;
            if (rect.right + cardWidth + 24 < bounds.width) {
              left = rect.right + 16;
              top = rect.top + rect.height / 2 - cardHeight / 2;
            } else if (rect.left - cardWidth - 24 > 0) {
              left = rect.left - cardWidth - 16;
              top = rect.top + rect.height / 2 - cardHeight / 2;
            } else if (rect.bottom + cardHeight + 16 < bounds.lowerEdge) {
              left = rect.left;
              top = rect.bottom + 16;
            } else {
              left = rect.left;
              top = rect.top - cardHeight - 16;
            }
            callout.style.left = `${Utils.clamp(left, 12, Math.max(12, bounds.width - cardWidth - 12))}px`;
            callout.style.top = `${Utils.clamp(top, Math.min(bounds.top, bounds.lowerEdge - cardHeight - 12), Math.max(12, bounds.lowerEdge - cardHeight - 12))}px`;
          }
          callout.classList.add('visible');
        },
        matchesAdvance(el) {
          const steps = Onboarding.getSteps();
          const step = steps[Utils.clamp(ui.onboardStep, 0, steps.length - 1)];
          if (!step || !step.advance) return false;
          return Boolean(el.closest(step.advance));
        },
        next() {
          if (ui.onboardStep >= Onboarding.TOTAL - 1) {
            Onboarding.close(true, true);
          } else {
            Onboarding.open(ui.onboardStep + 1);
          }
        }
      });

      // ---- Render helpers for Custom Coin Bots ----
      Object.assign(Render, {
        exchangeBotsBarHtml() {
          const coin = Market.getCoin(state.prefs.selectedCoin);
          if (!coin || !coin.isCustom) return '';
          const cfg = CoinBots.ensure(coin);
          const bs = coin.botStats;
          const total = Math.max(1, bs.buys + bs.sells);
          const buyPct = bs.trades ? Math.round((bs.buys / total) * 100) : 50;
          const cd = ui.burstCd[coin.ticker] || 0;
          return `
            <div class="bots-bar">
              <div class="bots-bar-left">
                <span class="bot-live-dot ${cfg.enabled ? '' : 'off'}"></span>
                <div>
                  <strong style="font-size:13px;">Боты ${Utils.escapeHtml(coin.ticker)}</strong>
                  <span class="pill pill-info" style="margin-left:6px;">${cfg.enabled ? 'Активны' : 'Пауза'}</span>
                  <div class="mono text-sec" style="font-size:11px;margin-top:2px;">
                    Сделок: <strong>${bs.trades}</strong> (покупки <span class="text-pos">${buyPct}%</span> / продажи <span class="text-neg">${100 - buyPct}%</span>) · Оборот: <strong>${Utils.fmtCost(bs.volumeUsd)}</strong> · Доход эмитента: <strong class="text-gold">+${Utils.fmtMoney(bs.issuerFees)}</strong>
                  </div>
                </div>
              </div>
              <div class="bots-bar-right">
                <button type="button" class="btn btn-sm ${cfg.enabled ? 'btn-ghost' : 'btn-buy'}" data-action="bot-toggle" data-ticker="${Utils.escapeHtml(coin.ticker)}">${cfg.enabled ? 'Пауза' : 'Запустить'}</button>
                <button type="button" class="btn btn-sm btn-gold" data-action="bot-burst" data-ticker="${Utils.escapeHtml(coin.ticker)}" ${cd > 0 || state.player.balance < CONFIG.BOT_BURST_COST ? 'disabled' : ''}>
                  ${cd > 0 ? `Импульс (${cd}с)` : `Импульс · ${Utils.fmtCost(CONFIG.BOT_BURST_COST)}`}
                </button>
                <button type="button" class="btn btn-sm btn-info" data-nav="coins">Настроить</button>
              </div>
            </div>
          `;
        },
        coinBotsSectionHtml() {
          const customCoins = state.coins.filter((c) => c.isCustom);
          if (!customCoins.length) {
            return `
              <section class="panel" style="border-color:var(--info-border);background:linear-gradient(90deg, rgba(77,158,248,0.06), rgba(226,185,79,0.03));">
                <div class="panel-body" style="display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;">
                  <div>
                    <div class="item-card-kicker" style="color:var(--info-bright);">Автономные торговые боты</div>
                    <strong style="font-size:15px;">Создайте свою монету — боты сразу начнут её покупать и продавать</strong>
                    <div class="text-sec" style="font-size:12.5px;margin-top:2px;">Маркет-мейкер, тренд-фолловер, арбитражёр и розница создают реальные сделки, объём и комиссию эмитента (0.05%).</div>
                  </div>
                  <button type="button" class="btn btn-gold btn-sm" onclick="document.getElementById('cc-name')?.focus()">Создать первую монету ↑</button>
                </div>
              </section>
            `;
          }
          const totals = CoinBots.getTotals();
          return `
            <section style="display:flex;flex-direction:column;gap:11px;">
              <div class="section-head">
                <div>
                  <h2 style="font-family:var(--font-display);font-size:20px;font-weight:700;">Боты ваших монет</h2>
                  <p class="section-subtitle">Всего сделок ботов: <strong class="mono text-primary">${totals.trades}</strong> · оборот <strong class="mono">${Utils.fmtCost(totals.volumeUsd)}</strong> · заработано комиссий: <strong class="mono text-gold">+${Utils.fmtMoney(totals.issuerFees)}</strong></p>
                </div>
              </div>
              <div class="cards-grid">
                ${customCoins.map((c) => {
                  const cfg = CoinBots.ensure(c);
                  const bs = c.botStats;
                  const total = Math.max(1, bs.buys + bs.sells);
                  const buyPct = bs.trades ? Math.round((bs.buys / total) * 100) : 50;
                  const cd = ui.burstCd[c.ticker] || 0;
                  const last = bs.lastAction;
                  return `
                    <article class="bot-card ${cfg.enabled ? '' : 'paused'}">
                      <div class="item-card-head">
                        <div class="item-card-head-left" style="align-items:center;">
                          <div class="coin-icon">${Utils.escapeHtml(c.symbol)}</div>
                          <div style="min-width:0;">
                            <div class="item-card-title">${Utils.escapeHtml(c.name)} <span class="mono text-muted" style="font-size:12px;">${Utils.escapeHtml(c.ticker)}</span></div>
                            <div class="mono text-gold" style="font-size:12px;">${Utils.fmtPrice(c.price)} <span class="${c.change24h >= 0 ? 'text-pos' : 'text-neg'}">${Utils.fmtPct(c.change24h)}</span></div>
                          </div>
                        </div>
                        <span class="pill ${cfg.enabled ? 'pill-pos' : 'pill-neu'}">${cfg.enabled ? 'Онлайн' : 'Пауза'}</span>
                      </div>

                      <div class="bot-archetypes">
                        ${CoinBots.ARCHETYPES.map((a) => `<span class="bot-arch ${cfg.enabled ? 'active' : ''}">${a.name}</span>`).join('')}
                      </div>

                      <div class="bot-ratio-wrap">
                        <div style="display:flex;justify-content:space-between;font-size:11px;" class="mono">
                          <span class="text-pos" data-bot-buys="${Utils.escapeHtml(c.ticker)}">Покупки: ${bs.buys} (${buyPct}%)</span>
                          <span class="text-neg" data-bot-sells="${Utils.escapeHtml(c.ticker)}">Продажи: ${bs.sells} (${100 - buyPct}%)</span>
                        </div>
                        <div class="bot-ratio-bar">
                          <div class="bot-ratio-buy" data-bot-bar-buy="${Utils.escapeHtml(c.ticker)}" style="width:${buyPct}%"></div>
                          <div class="bot-ratio-sell" data-bot-bar-sell="${Utils.escapeHtml(c.ticker)}" style="width:${100 - buyPct}%"></div>
                        </div>
                      </div>

                      <div class="item-metrics">
                        <div class="item-metric-row"><span>Оборот ботов</span><span data-bot-vol="${Utils.escapeHtml(c.ticker)}">${Utils.fmtCost(bs.volumeUsd)}</span></div>
                        <div class="item-metric-row"><span>Комиссия эмитента (0.05%)</span><span class="text-gold" data-bot-fee="${Utils.escapeHtml(c.ticker)}">+${Utils.fmtMoney(bs.issuerFees)}</span></div>
                        <div class="item-metric-row"><span>Последняя сделка</span><span style="font-size:11px;" data-bot-last="${Utils.escapeHtml(c.ticker)}">${last ? `<span class="${last.side === 'buy' ? 'text-pos' : 'text-neg'}">${last.side === 'buy' ? 'BUY' : 'SELL'}</span> ${Utils.fmtQty(last.qty)} (${Utils.escapeHtml(last.tag)})` : 'Ожидание…'}</span></div>
                      </div>

                      <div class="form-grid-2">
                        <div class="field">
                          <label class="field-label">Активность</label>
                          <select class="select" data-bot-cfg="activity" data-ticker="${Utils.escapeHtml(c.ticker)}" style="height:32px;font-size:12px;">
                            ${Object.entries(CoinBots.ACTIVITY).map(([k, v]) => `<option value="${k}" ${cfg.activity === k ? 'selected' : ''}>${v.label}</option>`).join('')}
                          </select>
                        </div>
                        <div class="field">
                          <label class="field-label">Стратегия</label>
                          <select class="select" data-bot-cfg="strategy" data-ticker="${Utils.escapeHtml(c.ticker)}" style="height:32px;font-size:12px;">
                            ${Object.entries(CoinBots.STRATEGIES).map(([k, v]) => `<option value="${k}" ${cfg.strategy === k ? 'selected' : ''}>${v.label}</option>`).join('')}
                          </select>
                        </div>
                      </div>

                      <div class="item-card-foot col">
                        <div class="btn-row">
                          <button type="button" class="btn btn-sm ${cfg.enabled ? 'btn-ghost' : 'btn-buy'}" data-action="bot-toggle" data-ticker="${Utils.escapeHtml(c.ticker)}">${cfg.enabled ? 'Пауза' : 'Запустить'}</button>
                          <button type="button" class="btn btn-sm btn-gold" data-action="bot-burst" data-ticker="${Utils.escapeHtml(c.ticker)}" ${cd > 0 || state.player.balance < CONFIG.BOT_BURST_COST ? 'disabled' : ''}>
                            ${cd > 0 ? `Через ${cd}с` : `Импульс · ${Utils.fmtCost(CONFIG.BOT_BURST_COST)}`}
                          </button>
                        </div>
                        <button type="button" class="btn btn-sm btn-info btn-block" data-action="select-coin" data-ticker="${Utils.escapeHtml(c.ticker)}">Открыть график и ленту сделок →</button>
                      </div>
                    </article>
                  `;
                }).join('')}
              </div>
            </section>
          `;
        }
      });

      // Keep existing openSettings() pointed to the richer Account modal
      Render.openSettings = function () { Account.openModal('saves'); };

      // Event handlers for Onboarding, Account & Coin Bots
      document.addEventListener('click', (e) => {
        const el = e.target.closest('[data-action]');
        if (!el) return;
        const act = el.getAttribute('data-action');
        const id = el.getAttribute('data-id');
        const ticker = el.getAttribute('data-ticker');

        switch (act) {
          // Onboarding
          case 'open-onboarding':
            Render.closeSheet();
            Onboarding.open(0);
            break;
          case 'ob-next':
            Onboarding.open(ui.onboardStep + 1);
            break;
          case 'ob-prev':
            Onboarding.open(ui.onboardStep - 1);
            break;
          case 'ob-goto':
            Onboarding.open(Number(el.getAttribute('data-step')) || 0);
            break;
          case 'ob-locate':
            Onboarding.position(true);
            break;
          case 'ob-skip':
            Onboarding.close(true, false);
            break;
          case 'ob-finish':
            Onboarding.close(true, true);
            break;

          // Account
          case 'open-account':
            Render.closeSheet();
            ui.regModalStep = 1;
            ui.regModalGender = '';
            Account.openModal('profile');
            break;
          case 'acc-tab':
            Account.openModal(el.getAttribute('data-tab') || 'profile');
            break;
          case 'acc-pick-color': {
            const c = el.getAttribute('data-color') || 'gold';
            const hid = document.getElementById('acc-color');
            if (hid) hid.value = c;
            document.querySelectorAll('.acc-swatch').forEach((s) => s.classList.toggle('active', s.getAttribute('data-color') === c));
            const av = document.querySelector('#modal-body .acc-avatar');
            if (av) av.setAttribute('data-color', c);
            break;
          }
          case 'pick-gender': {
            const scope = el.getAttribute('data-scope');
            const g = el.getAttribute('data-gender') || '';
            if (!['male', 'female', 'other'].includes(g)) break;
            if (scope === 'profile') {
              const hid = document.getElementById('acc-gender');
              if (hid) hid.value = g;
              document.querySelectorAll('[data-action="pick-gender"][data-scope="profile"]').forEach((b) => {
                const on = b.getAttribute('data-gender') === g;
                b.classList.toggle('active', on);
                b.setAttribute('aria-checked', String(on));
              });
            } else if (scope === 'reg-modal') {
              ui.regModalGender = g;
              document.querySelectorAll('[data-action="pick-gender"][data-scope="reg-modal"]').forEach((b) => {
                const on = b.getAttribute('data-gender') === g;
                b.classList.toggle('active', on);
                b.setAttribute('aria-checked', String(on));
              });
              const nxt = document.getElementById('reg-modal-next');
              if (nxt) nxt.disabled = false;
            } else if (scope === 'gate') {
              ui.gateGender = g;
              document.querySelectorAll('[data-action="pick-gender"][data-scope="gate"]').forEach((b) => {
                const on = b.getAttribute('data-gender') === g;
                b.classList.toggle('active', on);
                b.setAttribute('aria-checked', String(on));
              });
              const nxt = document.getElementById('gate-gender-next');
              if (nxt) nxt.disabled = false;
            }
            break;
          }
          case 'reg-to-step2':
            if (!ui.regModalGender) {
              Render.toast('Выберите пол', 'Сначала выберите пол, затем перейдите к регистрации.', 'warn');
              break;
            }
            ui.regModalStep = 2;
            Account.openModal('accounts');
            setTimeout(() => document.getElementById('new-acc-name')?.focus(), 40);
            break;
          case 'reg-back-gender':
            ui.regModalStep = 1;
            Account.openModal('accounts');
            break;
          case 'acc-save': {
            const ok = Account.saveProfile({
              name: document.getElementById('acc-name')?.value,
              handle: document.getElementById('acc-handle')?.value,
              bio: document.getElementById('acc-bio')?.value,
              specialization: document.getElementById('acc-spec')?.value,
              avatarColor: document.getElementById('acc-color')?.value,
              gender: document.getElementById('acc-gender')?.value
            });
            if (ok) Account.openModal('profile');
            break;
          }
          case 'acc-set-pin': {
            if (Account.setPin(document.getElementById('acc-pin-input')?.value)) Account.openModal('saves');
            break;
          }
          case 'acc-clear-pin':
            Account.removePin();
            Account.openModal('saves');
            break;
          case 'acc-create': {
            const ok = Account.createNew({
              name: document.getElementById('new-acc-name')?.value,
              handle: document.getElementById('new-acc-handle')?.value,
              pin: document.getElementById('new-acc-pin')?.value,
              gender: ui.regModalGender
            });
            if (ok) Render.closeModal();
            break;
          }
          case 'acc-switch-req': {
            const accList = Account.listAccounts();
            const target = accList.find((a) => a.id === id);
            if (!target) break;
            if (target.hasPin) {
              Account.setLoggedOut(true);
              ui.authPinFor = target.id;
              ui.authError = '';
              Render.closeModal();
              Account.openAuthGate();
            } else {
              if (Account.switchTo(id)) Render.closeModal();
            }
            break;
          }
          case 'acc-delete':
            if (!id) break;
            Render.openConfirm({
              title: 'Удалить локальный аккаунт?',
              message: 'Все сохранения этого аккаунта на данном устройстве будут удалены. Активный аккаунт не пострадает.',
              confirmText: 'Удалить',
              danger: true,
              onConfirm: () => {
                Account.deleteAccount(id);
                Account.openModal('accounts');
              }
            });
            break;
          case 'acc-logout':
            Account.logout();
            break;
          case 'cloud-signup':
            void (async () => {
              const result = await window.AurumCloud?.signUp(
                document.getElementById('cloud-email')?.value,
                document.getElementById('cloud-password')?.value,
                state.account?.handle || state.player?.name || 'trader'
              );
              if (!result?.ok) {
                Render.toast('Регистрация не выполнена', Utils.escapeHtml(result?.error || 'Supabase Auth недоступен.'), 'error');
                return;
              }
              if (window.AurumCloud?.snapshot?.().user) {
                await loadCloudSave(false);
                await loadServerEconomy(false);
                Render.all();
              }
              Render.toast('Облачный аккаунт', Utils.escapeHtml(result.message), 'success');
              Account.openModal('saves');
            })();
            break;
          case 'cloud-signin':
            void (async () => {
              const result = await window.AurumCloud?.signIn(
                document.getElementById('cloud-email')?.value,
                document.getElementById('cloud-password')?.value
              );
              if (!result?.ok) {
                Render.toast('Вход не выполнен', Utils.escapeHtml(result?.error || 'Supabase Auth недоступен.'), 'error');
                return;
              }
              await loadCloudSave(false);
              await loadServerEconomy(false);
              Render.all();
              Render.toast('Облачный аккаунт', Utils.escapeHtml(result.message), 'success');
              Account.openModal('saves');
            })();
            break;
          case 'cloud-refresh':
            void (async () => {
              const result = await window.AurumCloud?.refreshProfile();
              if (!result?.ok) {
                Render.toast('Не удалось обновить облачные данные', Utils.escapeHtml(result?.error || 'Ошибка соединения.'), 'error');
                return;
              }
              await loadCloudSave(false);
              await loadServerEconomy(false);
              Account.openModal('saves');
              Render.toast('Облачные данные обновлены', 'Профиль, настройки, серверный кошелёк и активы загружены.', 'success');
            })();
            break;
          case 'cloud-sync':
            void (async () => {
              const result = await pushCloudSave(true);
              Account.openModal('saves');
              if (result?.conflict) Render.toast('Обнаружен конфликт', 'Загрузите последнюю облачную версию перед дальнейшей синхронизацией.', 'warn');
            })();
            break;
          case 'cloud-load':
            void (async () => {
              const result = await loadCloudSave(true);
              Account.openModal('saves');
            })();
            break;
          case 'cloud-signout':
            void (async () => {
              const result = await window.AurumCloud?.signOut();
              if (!result?.ok) {
                Render.toast('Выход не выполнен', Utils.escapeHtml(result?.error || 'Ошибка соединения.'), 'error');
                return;
              }
              Account.openModal('saves');
              Render.toast('Вы вышли из облачного аккаунта', 'Локальная игра и её сохранение не изменены.', 'info');
            })();
            break;

          // Auth gate
          case 'auth-enter': {
            const accList = Account.listAccounts();
            const target = accList.find((a) => a.id === id);
            if (!target) break;
            if (target.hasPin) {
              ui.authPinFor = target.id;
              ui.authError = '';
              Account.openAuthGate();
            } else {
              Account.switchTo(id);
            }
            break;
          }
          case 'auth-back':
            ui.authPinFor = null;
            ui.authError = '';
            ui.gateMode = 'login';
            Account.openAuthGate();
            break;
          case 'gate-start-reg':
            ui.authPinFor = null;
            ui.authError = '';
            ui.gateGender = '';
            ui.gateIsFirst = false;
            ui.gateMode = 'reg-gender';
            Account.openAuthGate();
            break;
          case 'gate-to-step2':
            if (!ui.gateGender) {
              Render.toast('Выберите пол', 'Перед регистрацией укажите ваш пол.', 'warn');
              break;
            }
            ui.gateMode = 'reg-form';
            Account.openAuthGate();
            break;
          case 'gate-back-gender':
            ui.gateMode = 'reg-gender';
            Account.openAuthGate();
            break;
          case 'gate-pick-color': {
            const c = el.getAttribute('data-color') || 'gold';
            ui.onboardColor = c;
            document.querySelectorAll('[data-action="gate-pick-color"]').forEach((s) => s.classList.toggle('active', s.getAttribute('data-color') === c));
            break;
          }
          case 'gate-guest':
            state.prefs.welcomeDone = true;
            ui.gateIsFirst = false;
            ui.gateMode = 'login';
            Account.setLoggedOut(false);
            Storage.save(true);
            Account.closeAuthGate();
            Render.all();
            if (!state.prefs.tutorialDone) Onboarding.open(0);
            break;
          case 'auth-submit-pin':
            Account.switchTo(id, document.getElementById('auth-pin-field')?.value || '');
            break;
          case 'gate-create':
            Account.createNew({
              name: document.getElementById('gate-acc-name')?.value,
              handle: document.getElementById('gate-acc-handle')?.value,
              pin: document.getElementById('gate-acc-pin')?.value,
              color: ui.onboardColor || 'gold',
              gender: ui.gateGender,
              isFirst: ui.gateIsFirst
            });
            break;
          case 'partner-filter':
            ui.partnerFilter = el.getAttribute('data-filter') || 'all';
            if (ui.activeTab === 'family') Render.section();
            break;

          // Custom Coin Bots
          case 'bot-toggle':
            if (ticker && CoinBots.toggle(ticker)) Render.section();
            break;
          case 'bot-burst':
            if (ticker && CoinBots.burst(ticker)) {
              Render.topbar();
              if (ui.activeTab === 'exchange') Render.patchExchangeLive();
              else Render.section();
            }
            break;
        }
      });

      document.addEventListener('input', (e) => {
        const t = e.target;
        if (t && t.id === 'ob-name') ui.onboardName = t.value;
        else if (t && t.id === 'ob-handle') ui.onboardHandle = t.value;
      });

      document.addEventListener('change', (e) => {
        const t = e.target;
        if (!t) return;
        const cfgKey = t.getAttribute('data-bot-cfg');
        const ticker = t.getAttribute('data-ticker');
        if (cfgKey && ticker) {
          CoinBots.setConfig(ticker, cfgKey, t.value);
          Render.toast('Настройка ботов обновлена', `${ticker}: ${cfgKey === 'activity' ? CoinBots.ACTIVITY[t.value]?.label : CoinBots.STRATEGIES[t.value]?.label}.`, 'info');
        }
      });

      // Keep custom coin bots bar in sync when switching coins on Exchange
      const _patchLiveOrig = Render.patchExchangeLive;
      Render.patchExchangeLive = function () {
        _patchLiveOrig.call(Render);
        const eb = document.getElementById('ex-bots-slot');
        if (eb && !EX.pointerDown) {
          const c = Market.getCoin(state.prefs.selectedCoin);
          eb.innerHTML = (c && c.isCustom) ? Render.exchangeBotsBarHtml() : '';
        }
      };

      // Also refresh Coins bots cards live when viewing Coins tab
      const _patchTickV4 = Render.patchTick;
      Render.patchTick = function () {
        _patchTickV4.call(Render);
        if (ui.activeTab === 'coins' && !EX.pointerDown) {
          for (const c of state.coins) {
            if (!c.isCustom || !c.botStats) continue;
            const esc = CSS.escape(c.ticker);
            const bs = c.botStats;
            const total = Math.max(1, bs.buys + bs.sells);
            const buyPct = bs.trades ? Math.round((bs.buys / total) * 100) : 50;
            const bEl = document.querySelector(`[data-bot-buys="${esc}"]`);
            const sEl = document.querySelector(`[data-bot-sells="${esc}"]`);
            const bbEl = document.querySelector(`[data-bot-bar-buy="${esc}"]`);
            const bsEl = document.querySelector(`[data-bot-bar-sell="${esc}"]`);
            const vEl = document.querySelector(`[data-bot-vol="${esc}"]`);
            const fEl = document.querySelector(`[data-bot-fee="${esc}"]`);
            const lEl = document.querySelector(`[data-bot-last="${esc}"]`);
            if (bEl) bEl.textContent = `Покупки: ${bs.buys} (${buyPct}%)`;
            if (sEl) sEl.textContent = `Продажи: ${bs.sells} (${100 - buyPct}%)`;
            if (bbEl) bbEl.style.width = `${buyPct}%`;
            if (bsEl) bsEl.style.width = `${100 - buyPct}%`;
            if (vEl) vEl.textContent = Utils.fmtCost(bs.volumeUsd);
            if (fEl) fEl.textContent = `+${Utils.fmtMoney(bs.issuerFees)}`;
            if (lEl && bs.lastAction) {
              const last = bs.lastAction;
              lEl.innerHTML = `<span class="${last.side === 'buy' ? 'text-pos' : 'text-neg'}">${last.side === 'buy' ? 'BUY' : 'SELL'}</span> ${Utils.fmtQty(last.qty)} (${Utils.escapeHtml(last.tag)})`;
            }
            const cd = ui.burstCd[c.ticker] || 0;
            const btn = document.querySelector(`.bot-card [data-action="bot-burst"][data-ticker="${esc}"]`);
            if (btn) {
              btn.disabled = cd > 0 || state.player.balance < CONFIG.BOT_BURST_COST;
              btn.textContent = cd > 0 ? `Через ${cd}с` : `Импульс · ${Utils.fmtCost(CONFIG.BOT_BURST_COST)}`;
            }
          }
        }
      };

      // Guided tutorial: advance when the highlighted control is used; close on navigation/modals
      document.addEventListener('click', (e) => {
        if (!Onboarding.isActive()) return;
        if (e.target.closest('#onboard-card')) return;

        const navEl = e.target.closest('[data-nav]');
        const actEl = e.target.closest('[data-action]');
        const action = actEl ? actEl.getAttribute('data-action') : '';
        const modalActions = ['open-account', 'open-daily', 'open-achievements', 'open-settings', 'open-sheet', 'close-modal', 'quick-trade', 'open-wealth', 'open-new-profile', 'open-custom-partner', 'open-wedding', 'open-add-child', 'preview-asset', 'open-cv', 'open-headhunt'];
        if (navEl || modalActions.includes(action)) {
          Onboarding.close(false, false);
          return;
        }
        if (action === 'open-onboarding') return;
        const steps = Onboarding.getSteps();
        const cur = steps[Utils.clamp(ui.onboardStep, 0, steps.length - 1)];
        if (cur && cur.target === '#term-coin') return; // advance on change, not on opening the dropdown
        if (Onboarding.matchesAdvance(e.target)) {
          const currentStep = ui.onboardStep;
          setTimeout(() => {
            if (!Onboarding.isActive() || ui.onboardStep !== currentStep) return;
            if (currentStep === 3 && !Number.isFinite(Utils.parsePositive(ui.tradeQty))) return;
            Onboarding.next();
          }, 260);
        }
      });

      document.addEventListener('change', (e) => {
        if (!Onboarding.isActive()) return;
        if (e.target && e.target.id === 'term-coin' && ui.onboardStep === 1) {
          setTimeout(() => { if (Onboarding.isActive() && ui.onboardStep === 1) Onboarding.next(); }, 260);
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && Onboarding.isActive()) {
          Onboarding.close(true, false);
          return;
        }
        if (e.key === 'Enter' && e.target && e.target.id === 'auth-pin-field' && ui.authPinFor) {
          e.preventDefault();
          Account.switchTo(ui.authPinFor, e.target.value);
        } else if (e.key === 'Enter' && e.target && ['gate-acc-name', 'gate-acc-handle', 'gate-acc-pin'].includes(e.target.id)) {
          e.preventDefault();
          Account.createNew({
            name: document.getElementById('gate-acc-name')?.value,
            handle: document.getElementById('gate-acc-handle')?.value,
            pin: document.getElementById('gate-acc-pin')?.value,
            color: ui.onboardColor || 'gold',
            gender: ui.gateGender,
            isFirst: ui.gateIsFirst
          });
        }
      });

      // =========================================================================
      // 15. TICK-LOOP — Игровой цикл и инициализация приложения
      // =========================================================================
      const TickLoop = {
        timer: null,
        realSec: 0,
        cashFrac: 0,
        taxFrac: 0,
        resetAccumulators() {
          TickLoop.cashFrac = 0;
          TickLoop.taxFrac = 0;
        },
        step() {
          TickLoop.realSec += 1;
          if (window.AurumCloud?.snapshot?.().user && window.AurumCloud?.advanceTaxClock) {
            void window.AurumCloud.advanceTaxClock(state.prefs.speed || 1, state.market.paused)
              .then((result) => {
                if (!result?.ok || !result.data) return;
                const tax = result.data;
                state.taxes.accrued = Utils.roundMoney(Number(tax.accrued_tax || 0) + Number(tax.penalties || 0));
                state.taxes.penalties = Utils.roundMoney(Number(tax.penalties || 0));
                state.taxes.overdue = Boolean(tax.overdue);
                state.taxes.autoPay = Boolean(tax.auto_pay);
                state.taxes.nextCycleSec = Utils.clamp(Math.ceil(Number(tax.remaining_game_seconds || CONFIG.TAX_CYCLE_SECONDS)), 1, CONFIG.TAX_CYCLE_SECONDS);
                if (Number(tax.auto_paid || 0) > 0) {
                  state.taxes.totalPaid = Utils.roundMoney((state.taxes.totalPaid || 0) + Number(tax.auto_paid));
                  state.taxes.history.unshift({id:Utils.uid('tax'),type:'auto',amount:Number(tax.auto_paid),rate:Economy.getTaxRate(),t:Date.now()});
                  if (state.taxes.history.length > CONFIG.MAX_TAX_HISTORY) state.taxes.history.length = CONFIG.MAX_TAX_HISTORY;
                  void window.AurumCloud.refreshProfile().then((profile) => {
                    if (profile?.ok) {
                      const wallet = window.AurumCloud.snapshot().wallet;
                      if (wallet) state.player.balance = wallet.cash;
                      Render.nav();
                      if (ui.activeTab === 'taxes') Render.section();
                    }
                  });
                  Render.toast('Автооплата налогов', `Списано ${Utils.fmtMoney(Number(tax.auto_paid))}.`, 'success');
                }
                if (Number(tax.periods_completed || 0) > 0) {
                  Render.nav();
                  if (ui.activeTab === 'taxes') Render.section();
                }
              })
              .catch(() => {});
          }
          if (cloudEconomyReady && TickLoop.realSec % 60 === 0) {
            void claimServerCashflow(false);
          }

          if (!state.market.paused) {
            const steps = state.prefs.speed || 1;
            let taxCycleChanged = false;
            let limitChanged = false;
            let eduCompleted = false;
            let evChanged = false;
            let buffChanged = false;
            const prevOverdue = state.taxes.overdue;

            for (let i = 0; i < steps; i++) {
              // The server owns cloud quotes and fills. Never advance the
              // local market, run local bots or execute local limit orders
              // while an authenticated cloud session is active.
              const cloudTradingSession = Boolean(window.AurumCloud?.snapshot?.().user);
              if (!cloudTradingSession) {
                Market.tick();
                CoinBots.tick();
                if (Trading.checkLimitOrders()) limitChanged = true;
              }
              RealEstate.tick();
              Property.tick();
              if (Education.tick()) eduCompleted = true;
              if (SocialEvents.tick()) evChanged = true;
              if (Economy.tickBuffs()) buffChanged = true;
              Family.tick();

              // Cloud accounts settle supported passive cashflow on the server.
              // Local passive balance/tax mutation remains active only for local-only profiles.
              const cloudCashflowActive = Boolean(window.AurumCloud?.snapshot?.().user);
              if (!cloudCashflowActive) {
                const pb = Economy.getPassiveBreakdown();
                if (pb.netBeforeTax !== 0) {
                  TickLoop.cashFrac += pb.netBeforeTax;
                  const wholeCents = Math.trunc(TickLoop.cashFrac * 100) / 100;
                  if (wholeCents !== 0) {
                    TickLoop.cashFrac -= wholeCents;
                    if (wholeCents > 0) {
                      state.player.balance = Utils.roundMoney(state.player.balance + wholeCents);
                      state.stats.totalPassiveEarned = Utils.roundMoney(state.stats.totalPassiveEarned + wholeCents);
                    } else {
                      // Never allow negative balance from payroll
                      state.player.balance = Math.max(0, Utils.roundMoney(state.player.balance + wholeCents));
                    }
                  }
                }

                if (pb.taxPerSec > 0) {
                  TickLoop.taxFrac += pb.taxPerSec;
                  const wholeTax = Math.floor(TickLoop.taxFrac * 100) / 100;
                  if (wholeTax >= 0.01) {
                    TickLoop.taxFrac -= wholeTax;
                    Taxes.accrue(wholeTax, 'passive');
                  }
                }

                const beforeCycle = state.taxes.nextCycleSec;
                Taxes.tickCycle();
                if (state.taxes.nextCycleSec > beforeCycle || state.taxes.overdue !== prevOverdue) {
                  taxCycleChanged = true;
                }
              }
            }

            if (TickLoop.realSec % 8 === 0) {
              Portfolio.recordSnapshot();
              Economy.checkAchievements();
            }

            if (taxCycleChanged || eduCompleted || buffChanged || limitChanged || evChanged) {
              Render.nav();
              if (taxCycleChanged && ui.activeTab === 'taxes') Render.section();
              if (limitChanged && ui.activeTab === 'exchange') Render.section();
              if (eduCompleted && ['education', 'companies', 'events', 'investors'].includes(ui.activeTab)) Render.section();
              if ((evChanged || buffChanged) && ui.activeTab === 'events') Render.section();
            }
          }

          if (TickLoop.realSec % CONFIG.AUTOSAVE_INTERVAL_SEC === 0) {
            Storage.save(true);
            Render.nav();
          }

          Render.patchTick();
        },
        start() {
          if (TickLoop.timer) clearInterval(TickLoop.timer);
          TickLoop.timer = setInterval(TickLoop.step, 1000);
        }
      };

      // Pre-warm section photos on hover/pointerover so tabs feel instantaneous
      document.addEventListener('pointerover', (e) => {
        const navEl = e.target.closest('[data-nav]');
        if (!navEl) return;
        const tab = navEl.getAttribute('data-nav');
        if (['realestate', 'property', 'companies', 'education', 'family', 'employees'].includes(tab)) {
          Media.prefetchTab(tab);
        }
      }, { passive: true });

      // Subtle pointer-following specular highlight for Liquid Glass surfaces
      document.addEventListener('pointermove', (e) => {
        const el = e.target.closest?.('.liquid-glass');
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) return;
        el.style.setProperty('--gx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
        el.style.setProperty('--gy', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
      }, { passive: true });

      let cloudSaveTimer = null;
      let cloudSaveInFlight = false;
      let cloudSaveConflict = false;
      let cloudSyncStatus = 'Ожидание';

      function buildCloudSavePayload() {
        const handle = String(state.account?.handle || '@trader')
          .replace(/^@+/, '').replace(/[^a-zA-Z0-9_]/g, '').toLowerCase().slice(0, 16);
        return {
          schemaVersion: 1,
          profile: {
            name: String(state.player?.name || 'Трейдер').trim().slice(0, 24),
            handle: '@' + (handle || 'trader'),
            bio: String(state.account?.bio || '').trim().slice(0, 100),
            avatarColor: ['gold','emerald','azure','amethyst'].includes(state.account?.avatarColor) ? state.account.avatarColor : 'gold',
            specialization: ['Универсал','Трейдер','Девелопер','Эмитент','Стратег'].includes(state.account?.specialization) ? state.account.specialization : 'Универсал',
            gender: ['male','female','other'].includes(state.account?.gender) ? state.account.gender : ''
          },
          preferences: {
            chartMode: ['price','portfolio','balance'].includes(state.prefs?.chartMode) ? state.prefs.chartMode : 'price',
            chartRange: ['1h','24h','7d','30d','all'].includes(state.prefs?.chartRange) ? state.prefs.chartRange : '24h',
            selectedCoin: String(state.prefs?.selectedCoin || '').slice(0, 10)
          },
          savedAt: Date.now()
        };
      }

      function applyCloudSavePayload(payload) {
        if (!payload || payload.schemaVersion !== 1) return false;
        const profile = payload.profile && typeof payload.profile === 'object' ? payload.profile : {};
        const prefs = payload.preferences && typeof payload.preferences === 'object' ? payload.preferences : {};

        if (typeof profile.name === 'string' && profile.name.trim()) {
          state.player.name = profile.name.trim().slice(0, 24);
        }
        if (typeof profile.handle === 'string') {
          const handle = profile.handle.replace(/^@+/, '').replace(/[^a-zA-Z0-9_]/g, '').toLowerCase().slice(0, 16);
          state.account.handle = '@' + (handle || 'trader');
        }
        if (typeof profile.bio === 'string') state.account.bio = profile.bio.slice(0, 100);
        if (['gold','emerald','azure','amethyst'].includes(profile.avatarColor)) state.account.avatarColor = profile.avatarColor;
        if (['Универсал','Трейдер','Девелопер','Эмитент','Стратег'].includes(profile.specialization)) state.account.specialization = profile.specialization;
        if (['male','female','other'].includes(profile.gender)) state.account.gender = profile.gender;

        if (['price','portfolio','balance'].includes(prefs.chartMode)) state.prefs.chartMode = prefs.chartMode;
        if (['1h','24h','7d','30d','all'].includes(prefs.chartRange)) state.prefs.chartRange = prefs.chartRange;
        if (typeof prefs.selectedCoin === 'string' && state.coins.some((coin) => coin.ticker === prefs.selectedCoin)) {
          state.prefs.selectedCoin = prefs.selectedCoin;
        }
        return true;
      }

      async function loadCloudSave(notify = false) {
        if (!window.AurumCloud?.snapshot?.().user) return { ok: false, error: 'Сначала войдите в облачный аккаунт.' };
        cloudSyncStatus = 'Загрузка';
        const result = await window.AurumCloud.loadSave();
        if (!result?.ok) {
          cloudSyncStatus = 'Ошибка загрузки';
          if (notify) Render.toast('Облачное сохранение', Utils.escapeHtml(result?.error || 'Не удалось загрузить сохранение.'), 'error');
          return result || { ok: false, error: 'Облачное сохранение недоступно.' };
        }
        cloudSaveConflict = false;
        const applied = applyCloudSavePayload(result.data);
        if (applied) {
          Storage.save(true);
          Render.all();
        }
        cloudSyncStatus = 'Синхронизировано';
        if (notify) Render.toast('Облачное сохранение загружено', 'Профиль и настройки обновлены. Экономические данные не затронуты.', 'success');
        return { ok: true, applied, revision: result.revision };
      }

      async function pushCloudSave(manual = false) {
        if (!window.AurumCloud?.snapshot?.().user) return { ok: false, error: 'Нет облачной сессии.' };
        if (cloudSaveConflict) {
          cloudSyncStatus = 'Нужна загрузка';
          return { ok: false, conflict: true, error: 'Сначала загрузите актуальную облачную версию.' };
        }
        if (cloudSaveInFlight) return { ok: false, busy: true };
        cloudSaveInFlight = true;
        cloudSyncStatus = 'Сохранение';
        try {
          const result = await window.AurumCloud.saveSave(buildCloudSavePayload());
          if (!result?.ok) {
            cloudSaveConflict = Boolean(result?.conflict);
            cloudSyncStatus = cloudSaveConflict ? 'Конфликт версий' : 'Ошибка сохранения';
            if (manual) Render.toast('Облачное сохранение', Utils.escapeHtml(result?.error || 'Не удалось сохранить.'), 'error');
            return result || { ok: false, error: 'Не удалось сохранить.' };
          }
          cloudSyncStatus = 'Синхронизировано';
          if (manual) Render.toast('Облачное сохранение', 'Профиль и настройки отправлены в облако.', 'success');
          return result;
        } finally {
          cloudSaveInFlight = false;
        }
      }

      function scheduleCloudSave() {
        if (!window.AurumCloud?.snapshot?.().user || cloudSaveConflict) return;
        if (cloudSaveTimer) return;
        cloudSaveTimer = setTimeout(() => {
          cloudSaveTimer = null;
          void pushCloudSave(false);
        }, 15000);
      }


      let cloudEconomyReady = false;
      let cloudEconomyLoading = false;
      let cloudCashflowClaimInFlight = false;
      let cloudLocalStateBackup = null;
      let cloudMarketSyncInFlight = false;
      let cloudMarketTimer = null;
      let cloudMarketStatus = { updatedAt: 0, serverTime: null, tickCount: 0, error: '' };

      let cloudCryptoStateLoading = false;
      let cloudCryptoStateStatus = { loadedAt: 0, positions: 0, trades: 0, lifetimeTrades: 0, error: '' };
      let cloudCryptoAggregates = null;

      function prepareCloudSessionState() {
        if (!cloudLocalStateBackup) cloudLocalStateBackup = JSON.parse(JSON.stringify(state));
        state.player.balance = 0;
        state.player.level = 1;
        state.player.xp = 0;
        state.portfolio = {};
        state.trades = [];
        state.realEstate.owned = {};
        state.realEstate.residenceId = null;
        state.property = {};
        state.upgrades = {};
        state.companies = {};
        state.stats.realizedPnl = 0;
        state.staff = Staff.sanitize({ roster: [], candidates: [], totalHired: 0 }, {}, state.player.level);
        Staff.syncCounts();
        cloudCryptoStateStatus = { loadedAt: 0, positions: 0, trades: 0, lifetimeTrades: 0, error: '' };
        cloudCryptoAggregates = null;
      }

      async function loadServerCryptoState(notify = false) {
        const cloud = window.AurumCloud?.snapshot?.();
        if (!cloud?.user) return { ok: false, error: 'Нет облачной сессии.' };
        if (cloudCryptoStateLoading) return { ok: false, busy: true };
        cloudCryptoStateLoading = true;
        const userId = cloud.user.id;
        // Never carry another account's/local portfolio into this cloud view.
        // The local-only state is preserved separately in cloudLocalStateBackup.
        state.portfolio = {};
        state.trades = [];
        cloudCryptoAggregates = null;
        try {
          const result = await window.AurumCloud.getCryptoState();
          if (window.AurumCloud?.snapshot?.().user?.id !== userId) return { ok: false, stale: true };
          if (!result?.ok || !Array.isArray(result.positions) || !Array.isArray(result.trades) || !result.aggregates || result.aggregates.scope !== 'lifetime') {
            const message = result?.error || 'Не удалось загрузить облачный криптопортфель.';
            cloudCryptoStateStatus.error = message;
            if (notify) Render.toast('Облачный портфель', message, 'error');
            return { ok: false, error: message };
          }

          const portfolio = {};
          for (const row of result.positions) {
            const ticker = String(row.ticker || '').toUpperCase();
            const quantity = Number(row.quantity);
            const avgPrice = Number(row.avg_price);
            if (!state.coins.some((coin) => coin.ticker === ticker)) continue;
            if (!Number.isFinite(quantity) || quantity <= 0 || !Number.isFinite(avgPrice) || avgPrice < 0) continue;
            portfolio[ticker] = { qty: quantity, avgPrice };
          }

          const trades = result.trades.map((row) => {
            const realized = row.realized_pnl === null || row.realized_pnl === undefined ? null : Number(row.realized_pnl);
            return {
              id: String(row.request_id || row.id || ''),
              side: row.side === 'sell' ? 'sell' : 'buy',
              ticker: String(row.ticker || '').toUpperCase(),
              qty: Number(row.quantity || 0),
              price: Number(row.execution_price || 0),
              gross: Number(row.gross_amount || 0),
              fee: Number(row.fee_amount || 0),
              total: Number(row.net_amount || 0),
              realizedPnl: Number.isFinite(realized) ? realized : null,
              t: Date.parse(row.created_at) || Date.now()
            };
          }).filter((trade) => trade.ticker && trade.qty > 0 && trade.price > 0);

          state.portfolio = portfolio;
          state.trades = trades.slice(0, CONFIG.MAX_TRADES_STORED);
          cloudCryptoAggregates = result.aggregates;
          cloudCryptoStateStatus = {
            loadedAt: Date.now(),
            positions: Object.keys(portfolio).length,
            trades: state.trades.length,
            lifetimeTrades: Number(result.aggregates.trade_count || 0),
            error: ''
          };
          Render.patchTick();
          return { ok: true, positions: cloudCryptoStateStatus.positions, trades: cloudCryptoStateStatus.trades };
        } catch (err) {
          const message = String(err?.message || err || 'Ошибка загрузки облачного портфеля');
          cloudCryptoStateStatus.error = message;
          if (notify) Render.toast('Облачный портфель', message, 'error');
          return { ok: false, error: message };
        } finally {
          cloudCryptoStateLoading = false;
        }
      }

      async function syncCloudMarketSnapshot(notify = false) {
        const cloud = window.AurumCloud?.snapshot?.();
        if (!cloud?.user) return { ok: false, error: 'Нет облачной сессии.' };
        if (cloudMarketSyncInFlight) return { ok: false, busy: true };
        cloudMarketSyncInFlight = true;
        const userId = cloud.user.id;
        try {
          const result = await window.AurumCloud.getMarketSnapshot();
          if (window.AurumCloud?.snapshot?.().user?.id !== userId) return { ok: false, stale: true };
          if (!result?.ok || !result.data || !Array.isArray(result.data.assets)) {
            const message = result?.error || 'Сервер вернул некорректный снимок рынка.';
            cloudMarketStatus.error = message;
            if (notify) Render.toast('Серверный рынок', message, 'error');
            return { ok: false, error: message };
          }

          const data = result.data;
          let applied = 0;
          for (const asset of data.assets) {
            const ticker = String(asset.ticker || '').toUpperCase();
            const coin = state.coins.find((item) => item.ticker === ticker) || null;
            const price = Number(asset.price);
            if (!coin || !Number.isFinite(price) || price <= 0) continue;
            const previousPrice = Number(asset.previous_price);
            const initialPrice = Number(asset.initial_price);
            const volatility = Number(asset.volatility);
            const supply = Number(asset.supply);
            const volume24h = Number(asset.volume_24h);
            coin.price = price;
            if (Number.isFinite(previousPrice) && previousPrice > 0) coin.prevPrice = previousPrice;
            if (Number.isFinite(initialPrice) && initialPrice > 0) coin.initialPrice = initialPrice;
            if (Number.isFinite(volatility) && volatility > 0) coin.vol = Utils.clamp(volatility, 0.0015, 0.02);
            if (Number.isFinite(supply) && supply > 0) coin.supply = supply;
            if (Number.isFinite(volume24h) && volume24h >= 0) coin.vol24h = volume24h;
            applied++;
          }
          if (!applied) {
            const message = 'В серверном снимке нет известных активов.';
            cloudMarketStatus.error = message;
            if (notify) Render.toast('Серверный рынок', message, 'error');
            return { ok: false, error: message };
          }

          state.market.tickCount = Math.max(0, Math.floor(Number(data.tick_count) || 0));
          const event = data.event;
          if (event && typeof event === 'object' && Number(event.remainingSec) > 0) {
            state.market.event = {
              title: String(event.title || 'Рыночное событие').slice(0, 60),
              desc: String(event.desc || '').slice(0, 140),
              targets: event.targets === 'ALL' ? 'ALL' : (Array.isArray(event.targets) ? event.targets.slice(0, 20) : 'ALL'),
              drift: Number.isFinite(Number(event.drift)) ? Utils.clamp(Number(event.drift), -0.005, 0.005) : 0,
              volMult: Number.isFinite(Number(event.volMult)) ? Utils.clamp(Number(event.volMult), 0.5, 2) : 1,
              tone: ['pos', 'neg', 'neu'].includes(event.tone) ? event.tone : 'neu',
              remainingSec: Utils.clamp(Math.floor(Number(event.remainingSec)), 1, 120)
            };
          } else {
            state.market.event = null;
          }

          cloudMarketStatus = {
            updatedAt: Date.now(),
            serverTime: data.server_time || null,
            tickCount: state.market.tickCount,
            error: ''
          };
          Render.patchTick();
          return { ok: true, assets: applied, tickCount: state.market.tickCount };
        } catch (err) {
          const message = String(err?.message || err || 'Ошибка синхронизации серверного рынка');
          cloudMarketStatus.error = message;
          if (notify) Render.toast('Серверный рынок', message, 'error');
          return { ok: false, error: message };
        } finally {
          cloudMarketSyncInFlight = false;
        }
      }

      function startCloudMarketPolling() {
        if (cloudMarketTimer) clearInterval(cloudMarketTimer);
        cloudMarketTimer = null;
        if (!window.AurumCloud?.snapshot?.().user) return;
        void syncCloudMarketSnapshot(false);
        cloudMarketTimer = setInterval(() => {
          if (window.AurumCloud?.snapshot?.().user) void syncCloudMarketSnapshot(false);
        }, 5000);
      }

      async function loadServerEconomy(notify = false) {
        const cloud = window.AurumCloud?.snapshot?.();
        if (!cloud?.user) { cloudEconomyReady = false; return {ok:false,error:'Нет облачной сессии.'}; }
        if (cloudEconomyLoading) return {ok:false,busy:true};
        cloudEconomyLoading = true;
        try {
          const result = await window.AurumCloud.getEconomyState();
          if (!result?.ok || !result.data?.ok) {
            cloudEconomyReady = false;
            if (notify) Render.toast('Серверная экономика', Utils.escapeHtml(result?.error || 'Не удалось загрузить состояние.'), 'error');
            return result || {ok:false,error:'Не удалось загрузить серверное состояние.'};
          }
          const data = result.data;
          if (!cloudLocalStateBackup) cloudLocalStateBackup = JSON.parse(JSON.stringify(state));
          state.player.balance = Number(data.wallet?.cash || 0);
          state.player.level = Number(data.progress?.level || 1);
          state.player.xp = Number(data.progress?.xp || 0);
          state.realEstate.index = 1;
          state.realEstate.owned = {};
          state.realEstate.residenceId = null;
          state.property = {};
          for (const row of (data.owned_assets || [])) {
            const acquiredAt = row.acquired_at ? Date.parse(row.acquired_at) : Date.now();
            if (row.asset_type === 'real_estate') {
              state.realEstate.owned[row.asset_id] = {
                reno: Number(row.renovation_level || 0),
                buyCost: Number(row.acquisition_price || 0),
                boughtAt: Number.isFinite(acquiredAt) ? acquiredAt : Date.now()
              };
              if (row.is_residence) state.realEstate.residenceId = row.asset_id;
            } else if (row.asset_type === 'property') {
              state.property[row.asset_id] = {
                buyCost: Number(row.acquisition_price || 0),
                valueMult: Number(row.value_multiplier || 1),
                boughtAt: Number.isFinite(acquiredAt) ? acquiredAt : Date.now()
              };
            }
          }
          state.upgrades = {};
          state.companies = {};
          for (const item of (data.business_items || [])) {
            const quantity = Number(item.quantity || 0);
            if (item.item_type === 'upgrade') state.upgrades[item.item_id] = quantity;
            if (item.item_type === 'company') state.companies[item.item_id] = quantity;
          }
          const staffResult = await window.AurumCloud.getStaffState();
          if (!staffResult?.ok || !staffResult.data?.ok) {
            cloudEconomyReady = false;
            if (notify) Render.toast('Серверный штат', Utils.escapeHtml(staffResult?.error || 'Не удалось загрузить штат.'), 'error');
            return staffResult || {ok:false,error:'Не удалось загрузить серверный штат.'};
          }
          state.staff = Staff.sanitize({
            roster: staffResult.data.roster || [],
            candidates: staffResult.data.candidates || [],
            totalHired: Number(staffResult.data.total_hired || 0)
          }, {}, state.player.level);
          Staff.syncCounts();
          cloudEconomyReady = true;
          if (notify) Render.toast('Серверная экономика', 'Баланс, уровень и активы загружены из Supabase.', 'success');
          return {ok:true,data};
        } catch (err) {
          cloudEconomyReady = false;
          const message = String(err?.message || err || 'Ошибка загрузки экономики');
          if (notify) Render.toast('Серверная экономика', Utils.escapeHtml(message), 'error');
          return {ok:false,error:message};
        } finally {
          cloudEconomyLoading = false;
        }
      }

      async function claimServerCashflow(notify = false) {
        if (!cloudEconomyReady || !window.AurumCloud?.snapshot?.().user) {
          return { ok: false, error: 'Серверная экономика ещё не готова.' };
        }
        if (cloudCashflowClaimInFlight) return { ok: false, busy: true };
        cloudCashflowClaimInFlight = true;
        const claimUserId = window.AurumCloud.snapshot().user.id;
        try {
          const result = await window.AurumCloud.claimCashflow();
          if (window.AurumCloud?.snapshot?.().user?.id !== claimUserId) {
            return { ok: false, stale: true };
          }
          if (!result?.ok || !result.data?.ok) {
            const message = result?.error || result?.data?.error || 'Сервер не подтвердил начисление.';
            if (notify) Render.toast('Серверный денежный поток', Utils.escapeHtml(message), 'error');
            return result || { ok: false, error: message };
          }
          const receipt = result.data;
          const appliedDelta = Number(receipt.applied_delta || 0);
          state.player.balance = Number(receipt.cash || 0);
          ui.lastBalance = state.player.balance;
          if (appliedDelta > 0) {
            state.stats.totalPassiveEarned = Utils.roundMoney(state.stats.totalPassiveEarned + appliedDelta);
          }
          if (notify && appliedDelta !== 0) {
            Render.toast(
              'Серверный денежный поток',
              (appliedDelta > 0 ? 'Начислено ' : 'Списано ') + Utils.fmtMoney(Math.abs(appliedDelta)) +
                '. Баланс подтверждён Supabase.',
              appliedDelta > 0 ? 'success' : 'warn'
            );
          }
          Render.patchTick();
          return { ok: true, data: receipt };
        } catch (err) {
          const message = String(err?.message || err || 'Ошибка начисления');
          if (notify) Render.toast('Серверный денежный поток', Utils.escapeHtml(message), 'error');
          return { ok: false, error: message };
        } finally {
          cloudCashflowClaimInFlight = false;
        }
      }

      async function runCloudAssetAction(action, assetType, assetId) {
        const cloud = window.AurumCloud?.snapshot?.();
        if (!cloud?.user) return false;
        if (!cloudEconomyReady) {
          Render.toast('Синхронизация', 'Дождитесь загрузки серверного состояния и повторите действие.', 'warn');
          return false;
        }
        let result;
        if (action === 'purchase') result = await window.AurumCloud.purchaseAsset(assetType, assetId);
        else if (action === 'sell') result = await window.AurumCloud.sellAsset(assetType, assetId);
        else if (action === 'renovate') result = await window.AurumCloud.renovateAsset(assetId);
        else if (action === 'residence') result = await window.AurumCloud.setResidence(assetId);
        else return false;
        if (!result?.ok) {
          Render.toast('Операция отклонена сервером', Utils.escapeHtml(result?.error || 'Не удалось выполнить операцию.'), 'error');
          return false;
        }
        const refreshed = await loadServerEconomy(false);
        if (!refreshed.ok) {
          Render.toast('Нужна синхронизация', 'Операция прошла, но обновить состояние не удалось. Перезагрузите серверное состояние.', 'warn');
          return false;
        }
        const receipt = result.data || {};
        const messages = {
          purchase: 'Актив куплен. Баланс и собственность подтверждены сервером.',
          sell: 'Актив продан. Зачислено ' + Utils.fmtMoney(Number(receipt.proceeds || 0)) + '.',
          renovate: 'Реновация завершена: уровень ' + Number(receipt.renovation_level || 0) + '.',
          residence: 'Личная резиденция обновлена.'
        };
        Render.all();
        Render.toast('Серверная операция выполнена', messages[action], 'success');
        return true;
      }

      async function runCloudBusinessAction(itemType, itemId) {
        const cloud = window.AurumCloud?.snapshot?.();
        if (!cloud?.user) return false;
        if (!cloudEconomyReady) {
          Render.toast('Синхронизация', 'Дождитесь загрузки серверного состояния и повторите действие.', 'warn');
          return false;
        }
        const result = await window.AurumCloud.purchaseBusinessItem(itemType, itemId);
        if (!result?.ok) {
          Render.toast('Операция отклонена сервером', Utils.escapeHtml(result?.error || 'Не удалось выполнить покупку.'), 'error');
          return false;
        }
        const refreshed = await loadServerEconomy(false);
        if (!refreshed.ok) {
          Render.toast('Нужна синхронизация', 'Покупка прошла, но обновить состояние не удалось. Перезагрузите серверное состояние.', 'warn');
          return false;
        }
        const receipt = result.data || {};
        Render.all();
        Render.toast('Серверная покупка выполнена',
          (itemType === 'company' ? 'Компания' : 'Улучшение') + ' · уровень ' + Number(receipt.quantity || 0) +
          ' · списано ' + Utils.fmtMoney(Number(receipt.price || 0)) + '.', 'success');
        return true;
      }

      async function runCloudStaffAction(action, employeeId = null) {
        const cloud = window.AurumCloud?.snapshot?.();
        if (!cloud?.user) return false;
        if (!cloudEconomyReady) {
          Render.toast('Синхронизация', 'Дождитесь загрузки серверного состояния и повторите действие.', 'warn');
          return false;
        }
        let result;
        if (action === 'refresh') result = await window.AurumCloud.refreshStaffCandidates();
        else if (action === 'hire') result = await window.AurumCloud.hireStaff(employeeId);
        else if (action === 'fire') result = await window.AurumCloud.fireStaff(employeeId);
        else if (action === 'train') result = await window.AurumCloud.trainStaff(employeeId);
        else return false;
        if (!result?.ok) {
          Render.toast('Операция со штатом отклонена', Utils.escapeHtml(result?.error || 'Не удалось выполнить действие.'), 'error');
          return false;
        }
        const refreshed = await loadServerEconomy(false);
        if (!refreshed.ok) {
          Render.toast('Нужна синхронизация', 'Операция выполнена, но штат не удалось обновить. Повторно загрузите серверное состояние.', 'warn');
          return false;
        }
        Render.all();
        const messages = {
          refresh: 'Сервер обновил пул кандидатов.',
          hire: 'Сотрудник принят в штат. Баланс и опыт обновлены сервером.',
          fire: 'Сотрудник уволен. Освобождено рабочее место.',
          train: 'Обучение сотрудника оплачено и сохранено сервером.'
        };
        Render.toast('Управление персоналом', messages[action], 'success');
        return true;
      }

      window.addEventListener('aurum:auth-changed', () => {
        const cloud = window.AurumCloud?.snapshot?.();
        cloudEconomyReady = false;
        TickLoop.resetAccumulators();
        if (!cloud?.user) {
          if (cloudMarketTimer) clearInterval(cloudMarketTimer);
          cloudMarketTimer = null;
          cloudMarketStatus = { updatedAt: 0, serverTime: null, tickCount: 0, error: '' };
          cloudCryptoStateStatus = { loadedAt: 0, positions: 0, trades: 0, error: '' };
          if (cloudLocalStateBackup) {
            state = cloudLocalStateBackup;
            ui.lastBalance = state.player.balance;
            cloudLocalStateBackup = null;
            Render.all();
          }
          return;
        }
        prepareCloudSessionState();
        setTimeout(() => {
          void loadServerEconomy(false).then(async (loaded) => {
            if (loaded?.ok) {
              await claimServerCashflow(false);
              await loadServerCryptoState(false);
            }
            startCloudMarketPolling();
            Render.all();
          });
        }, 0);
      });

      // Bootstrap
      function init() {
        Storage.load();
        window.AurumCloud?.init?.().then(async () => {
          if (window.AurumCloud?.snapshot?.().user) {
            prepareCloudSessionState();
            await loadCloudSave(false);
            const economyLoaded = await loadServerEconomy(false);
            if (economyLoaded?.ok) {
              await claimServerCashflow(false);
              await loadServerCryptoState(false);
            }
            startCloudMarketPolling();
            Render.all();
          }
        }).catch((err) => console.warn('AURUM cloud init error:', err));
        Staff.ensurePool();
        for (const c of state.coins) {
          if (c.isCustom) CoinBots.ensure(c);
        }
        Events.bind();
        Render.all();
        const el = document.getElementById('save-status-text');
        if (el) el.textContent = `Сохранено в ${Utils.fmtTime(state.savedAt)}`;
        TickLoop.start();
        if (Account.isLoggedOut()) {
          ui.gateMode = 'login';
          ui.gateIsFirst = false;
          Account.openAuthGate();
        } else if (!state.prefs.welcomeDone) {
          ui.gateMode = 'reg-gender';
          ui.gateIsFirst = true;
          ui.gateGender = '';
          Account.openAuthGate();
        } else if (!state.prefs.tutorialDone) {
          Onboarding.open(0);
        }
      }

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
      } else {
        init();
      }
    })();
  