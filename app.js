/* =====================================================================
   La Nostra Compra — Lògica de l'app (PWA + Supabase Realtime)
   ===================================================================== */
(() => {
  'use strict';

  const LOCAL_STORAGE_KEY = 'la_nostra_compra_local_v2';
  const PREFS_KEY = 'la_nostra_compra_prefs_v2';
  const SB_CONFIG_KEY = 'la_nostra_compra_sb_v2';

  const CATEGORIES = [
    { id: 'fruita', name: 'Fruita i verdura', emoji: '🥬' },
    { id: 'carn', name: 'Carn i peix', emoji: '🐟' },
    { id: 'lactis', name: 'Lactis i ous', emoji: '🥛' },
    { id: 'forn', name: 'Forn i pa', emoji: '🥖' },
    { id: 'rebost', name: 'Rebost', emoji: '🫙' },
    { id: 'begudes', name: 'Begudes', emoji: '🥤' },
    { id: 'llar', name: 'Neteja i llar', emoji: '🧼' },
    { id: 'altres', name: 'Altres', emoji: '🛒' },
  ];

  const KEYWORDS = {
    fruita: [
      'poma', 'pomes', 'platan', 'plàtan', 'tomaquet', 'tomàquet', 'ceba', 'all', 'patata',
      'enciam', 'pastanaga', 'alvocat', 'llimona', 'taronja', 'maduixa', 'pera', 'kiwi',
      'raim', 'raïm', 'pebrot', 'carbassó', 'carbasso', 'albergínia', 'alberginia', 'cogombre',
      'espinac', 'brocoli', 'bròquil', 'moniato', 'sindria', 'síndria', 'meló', 'melo',
      'bolet', 'xampinyó', 'fruita', 'verdura', 'julivert', 'rúcula', 'rucula', 'porro', 'api',
      'coliflor', 'mandarina', 'préssec', 'pressec', 'cirera', 'mango', 'pinya'
    ],
    carn: [
      'pollastre', 'vedella', 'porc', 'carn', 'salsitxa', 'hamburguesa', 'pernil', 'fuet',
      'xoriço', 'bacó', 'baco', 'tonyina', 'salmó', 'salmo', 'lluç', 'lluc', 'gamba', 'peix',
      'calamar', 'sípia', 'sipia', 'musclo', 'cloïssa', 'gall dindi', 'lomo', 'botifarra', 'filet',
      'llonguissa', 'embotit'
    ],
    lactis: [
      'llet', 'iogurt', 'formatge', 'mantega', 'nata', 'kefir', 'quèfir',
      'mató', 'mato', 'brie', 'mozzarella', 'parmesà', 'parmesa', 'beguda de civada', 'soja'
    ],
    forn: [
      'pa de', 'barra', 'baguet', 'croissant', 'magdalena', 'brioix', 'tortilla',
      'coques', 'coca', 'galeta', 'cereals', 'muesli', 'torrada', 'panet', 'ensaïmada'
    ],
    rebost: [
      'arròs', 'arros', 'pasta', 'macarrons', 'espaguetis', 'oli', 'sal', 'sucre', 'farina',
      'cafè', 'cafe', 'infusió', 'cacao', 'xocolata', 'mel', 'melmelada', 'tomàquet fregit',
      'llenties', 'cigrons', 'mongeta', 'tonyina en llauna', 'oliva', 'vinagre', 'espècia',
      'pebre', 'nou', 'ametlla', 'avellana', 'conserva', 'sopa', 'brou', 'ketchup', 'maionesa',
      'mostassa', 'pizza', 'gelat', 'congelat'
    ],
    begudes: [
      'aigua', 'vi negre', 'vi blanc', 'cava', 'cervesa', 'suc', 'refresc', 'cola',
      'tònica', 'tonica', 'kombutxa', 'batut', 'licor', 'vermut'
    ],
    llar: [
      'paper', 'higiènic', 'higienic', 'sabó', 'sabo', 'detergent', 'rentaplats', 'suavitzant',
      'lleixiu', 'fregona', 'esponja', 'bossa', 'brossa', 'xampú', 'xampu', 'gel de bany',
      'dentífric', 'pasta de dents', 'raspall', 'desodorant', 'tovalloleta', 'mocador',
      'paper de cuina', 'alumini', 'film', 'netejador', 'pastilla', 'rentavaixelles'
    ],
  };

  const HABITUALS = [
    { name: 'Llet', category: 'lactis', unit: 'bric' },
    { name: 'Ous', category: 'lactis', unit: 'dotzena' },
    { name: 'Pa', category: 'forn', unit: 'barra' },
    { name: 'Plàtans', category: 'fruita', unit: '' },
    { name: 'Tomàquets', category: 'fruita', unit: '' },
    { name: 'Iogurts', category: 'lactis', unit: 'pack' },
    { name: 'Cafè', category: 'rebost', unit: 'paquet' },
    { name: 'Aigua', category: 'begudes', unit: 'ampolla' },
    { name: 'Paper higiènic', category: 'llar', unit: 'paquet' },
    { name: "Oli d'oliva", category: 'rebost', unit: 'ampolla' },
    { name: 'Cebes', category: 'fruita', unit: '' },
    { name: 'Pollastre', category: 'carn', unit: '' },
  ];

  // Utilitats generals
  function makeUuid() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  function makeListCode() {
    const chars = 'abcdefghijkmnpqrstuvwxyz23456789';
    let out = 'compra-';
    for (let i = 0; i < 8; i++) {
      out += chars[Math.floor(Math.random() * chars.length)];
    }
    return out;
  }

  function normalize(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }

  function detectCategory(text) {
    const clean = ' ' + normalize(text) + ' ';
    if (clean.trim().length < 2) return null;
    if (/\bpa\b/.test(clean)) return 'forn';
    if (/\bvi\b/.test(clean)) return 'begudes';
    if (/\bte\b/.test(clean)) return 'rebost';
    if (/\bous?\b/.test(clean)) return 'lactis';

    for (const [catId, words] of Object.entries(KEYWORDS)) {
      for (const word of words) {
        if (clean.includes(normalize(word))) return catId;
      }
    }
    return null;
  }

  function getCategory(id) {
    return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function createSampleItems(listCode = 'local') {
    const now = Date.now();
    return [
      { id: makeUuid(), list_code: listCode, name: 'Tomàquets de sucar', qty: 6, unit: 'unitats', category: 'fruita', added_by: 'a', bought: false, created_at: new Date(now - 3600000 * 6).toISOString() },
      { id: makeUuid(), list_code: listCode, name: 'Plàtans', qty: 1, unit: 'manoll', category: 'fruita', added_by: 'b', bought: false, created_at: new Date(now - 3600000 * 5).toISOString() },
      { id: makeUuid(), list_code: listCode, name: 'Llet semidesnatada', qty: 2, unit: 'brics', category: 'lactis', added_by: 'a', bought: false, created_at: new Date(now - 3600000 * 4).toISOString() },
      { id: makeUuid(), list_code: listCode, name: 'Ous ecològics', qty: 1, unit: 'dotzena', category: 'lactis', added_by: 'a', bought: false, created_at: new Date(now - 3600000 * 3).toISOString() },
      { id: makeUuid(), list_code: listCode, name: 'Pa de pagès', qty: 1, unit: 'barra', category: 'forn', added_by: 'b', bought: false, created_at: new Date(now - 3600000 * 2).toISOString() },
      { id: makeUuid(), list_code: listCode, name: 'Cafè molt', qty: 1, unit: 'paquet', category: 'rebost', added_by: 'a', bought: false, created_at: new Date(now - 3600000 * 1).toISOString() },
      { id: makeUuid(), list_code: listCode, name: "Oli d'oliva verge extra", qty: 1, unit: 'ampolla', category: 'rebost', added_by: 'a', bought: true, created_at: new Date(now - 3600000 * 8).toISOString() },
    ];
  }

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // Ignora errors de quota
    }
  }

  // Estat de l'app
  const urlParams = new URLSearchParams(window.location.search);
  const urlListCode = (urlParams.get('llista') || '').trim().toLowerCase();

  const fileCfg = window.APP_CONFIG || {};
  const savedSb = loadJson(SB_CONFIG_KEY, null);
  const prefs = loadJson(PREFS_KEY, {
    activePerson: 'a',
    filter: 'all',
    groupByCategory: true,
    habitualsOpen: true,
    theme: 'auto',
    names: { a: 'Jo', b: 'Parella' },
  });

  // Configuració efectiva de Supabase (prioritat: fitxer config.js si està ple, o localStorage)
  const sbConfig = {
    url: (savedSb?.url || fileCfg.SUPABASE_URL || '').trim().replace(/\/+$/, ''),
    key: (savedSb?.key || fileCfg.SUPABASE_KEY || '').trim(),
    listCode: (urlListCode || savedSb?.listCode || fileCfg.DEFAULT_LIST_CODE || '').trim().toLowerCase(),
  };

  if (urlListCode && urlListCode.length >= 4) {
    saveJson(SB_CONFIG_KEY, {
      url: sbConfig.url,
      key: sbConfig.key,
      listCode: urlListCode,
    });
  }

  let sbClient = null;
  let realtimeChannel = null;
  let mode = 'local'; // 'local' | 'supabase'
  let syncStatus = 'local'; // 'local' | 'connecting' | 'live' | 'error'
  let syncErrorMsg = '';

  let items = [];
  let trips = [];
  let historyItems = [];
  let historyTablesReady = true;
  let activeTab = 'list'; // 'list' | 'history'
  let historyPeriod = 'month'; // 'month' | '3m' | 'all'
  const expandedTripIds = new Set();

  const HISTORY_LOCAL_KEY = 'la_nostra_compra_history_v2';
  const DEFAULT_SUPERMARKETS = [
    'Bonpreu / Esclat',
    'Mercadona',
    'Lidl',
    'Ametller',
    'Caprabo',
    'Carrefour',
    'Condis',
    'Aldi',
    'Veritas',
  ];

  let names = { a: prefs.names?.a || 'Jo', b: prefs.names?.b || 'Parella' };
  let activePerson = prefs.activePerson === 'b' ? 'b' : 'a';
  let filter = ['all', 'pending', 'done'].includes(prefs.filter) ? prefs.filter : 'all';
  let groupByCategory = typeof prefs.groupByCategory === 'boolean' ? prefs.groupByCategory : true;
  let habitualsOpen = typeof prefs.habitualsOpen === 'boolean' ? prefs.habitualsOpen : true;
  let theme = ['auto', 'light', 'dark'].includes(prefs.theme) ? prefs.theme : 'auto';
  let searchQuery = '';
  let manualCategorySelected = false;
  let lastUndoAction = null;
  let toastTimer = null;

  // Referències DOM
  const el = {
    subtitleStatus: document.getElementById('subtitle-status'),
    btnSyncPill: document.getElementById('btn-sync-pill'),
    syncLabel: document.getElementById('sync-label'),
    setupBanner: document.getElementById('setup-banner'),
    btnBannerConnect: document.getElementById('btn-banner-connect'),
    progressWrap: document.getElementById('progress-wrap'),
    progressBar: document.getElementById('progress-bar'),
    tabList: document.getElementById('tab-list'),
    tabHistory: document.getElementById('tab-history'),
    tabListBadge: document.getElementById('tab-list-badge'),
    tabHistoryBadge: document.getElementById('tab-history-badge'),
    viewList: document.getElementById('view-list'),
    viewHistory: document.getElementById('view-history'),
    historyContent: document.getElementById('history-content'),
    searchWrap: document.getElementById('search-wrap'),
    searchInput: document.getElementById('search-input'),
    btnToggleSearch: document.getElementById('btn-toggle-search'),
    btnClearSearch: document.getElementById('btn-clear-search'),
    addForm: document.getElementById('add-form'),
    itemInput: document.getElementById('item-input'),
    categorySelect: document.getElementById('category-select'),
    qtyInput: document.getElementById('qty-input'),
    btnQtyMinus: document.getElementById('btn-qty-minus'),
    btnQtyPlus: document.getElementById('btn-qty-plus'),
    unitInput: document.getElementById('unit-input'),
    personSwitcher: document.getElementById('person-switcher'),
    autoCatHint: document.getElementById('auto-cat-hint'),
    btnMarkAll: document.getElementById('btn-mark-all'),
    btnGroupToggle: document.getElementById('btn-group-toggle'),
    groupToggleLabel: document.getElementById('group-toggle-label'),
    listContainer: document.getElementById('list-container'),
    boughtActions: document.getElementById('bought-actions'),
    boughtSummary: document.getElementById('bought-summary'),
    btnFinishTrip: document.getElementById('btn-finish-trip'),
    btnToggleHabituals: document.getElementById('btn-toggle-habituals'),
    habitualsChevron: document.getElementById('habituals-chevron'),
    habitualsList: document.getElementById('habituals-list'),
    footerInfo: document.getElementById('footer-info'),
    btnFooterSupabase: document.getElementById('btn-footer-supabase'),
    toast: document.getElementById('toast'),
    toastMsg: document.getElementById('toast-msg'),
    toastUndo: document.getElementById('toast-undo'),
    btnShare: document.getElementById('btn-share'),
    btnSettings: document.getElementById('btn-settings'),
    // Checkout modal
    checkoutForm: document.getElementById('checkout-form'),
    coSummaryBox: document.getElementById('co-summary-box'),
    coSuperChips: document.getElementById('co-super-chips'),
    coSupermarket: document.getElementById('co-supermarket'),
    coSuperReq: document.getElementById('co-super-req'),
    coSuperOpt: document.getElementById('co-super-opt'),
    coAmount: document.getElementById('co-amount'),
    coError: document.getElementById('co-error'),
    btnCoSave: document.getElementById('btn-co-save'),
    btnCoDeleteOnly: document.getElementById('btn-co-delete-only'),
    // Supabase modal
    supabaseForm: document.getElementById('supabase-form'),
    sbUrl: document.getElementById('sb-url'),
    sbKey: document.getElementById('sb-key'),
    sbListCode: document.getElementById('sb-list-code'),
    btnGenCode: document.getElementById('btn-gen-code'),
    sbErrorBox: document.getElementById('sb-error-box'),
    btnSbDisconnect: document.getElementById('btn-sb-disconnect'),
    btnSbSave: document.getElementById('btn-sb-save'),
    // Share modal
    shareInviteBlock: document.getElementById('share-invite-block'),
    shareInviteUrl: document.getElementById('share-invite-url'),
    btnCopyInvite: document.getElementById('btn-copy-invite'),
    shareLocalNote: document.getElementById('share-local-note'),
    shareText: document.getElementById('share-text'),
    btnCopyText: document.getElementById('btn-copy-text'),
    btnExportJson: document.getElementById('btn-export-json'),
    inputImportJson: document.getElementById('input-import-json'),
    // Settings modal
    inputNameA: document.getElementById('input-name-a'),
    inputNameB: document.getElementById('input-name-b'),
    btnSaveNames: document.getElementById('btn-save-names'),
    btnOpenSbFromSettings: document.getElementById('btn-open-supabase-from-settings'),
    btnResetDemo: document.getElementById('btn-reset-demo'),
    btnClearAll: document.getElementById('btn-clear-all'),
    // Edit modal
    editForm: document.getElementById('edit-form'),
    editId: document.getElementById('edit-id'),
    editName: document.getElementById('edit-name'),
    editQty: document.getElementById('edit-qty'),
    editUnit: document.getElementById('edit-unit'),
    editCategory: document.getElementById('edit-category'),
    btnEditDelete: document.getElementById('btn-edit-delete'),
  };

  // Tema clar / fosc / auto
  function applyTheme(t) {
    theme = ['auto', 'light', 'dark'].includes(t) ? t : 'auto';
    if (theme === 'auto') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', theme);
    }
    document.querySelectorAll('[data-theme-opt]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.themeOpt === theme);
    });
    savePrefs();
  }

  function savePrefs() {
    saveJson(PREFS_KEY, {
      activePerson,
      filter,
      groupByCategory,
      habitualsOpen,
      theme,
      names,
    });
  }

  function saveLocalItems() {
    saveJson(LOCAL_STORAGE_KEY, items);
  }

  function loadLocalItems() {
    const stored = loadJson(LOCAL_STORAGE_KEY, null);
    if (Array.isArray(stored)) return stored;
    const sample = createSampleItems('local');
    saveJson(LOCAL_STORAGE_KEY, sample);
    return sample;
  }

  function loadLocalHistory() {
    const stored = loadJson(HISTORY_LOCAL_KEY, null);
    if (stored && Array.isArray(stored.trips) && Array.isArray(stored.items)) {
      return stored;
    }
    return { trips: [], items: [] };
  }

  function saveLocalHistory() {
    saveJson(HISTORY_LOCAL_KEY, { trips, items: historyItems });
  }

  function sortTrips(arr) {
    return arr.sort((a, b) => new Date(b.purchased_at) - new Date(a.purchased_at));
  }

  function formatEuro(val) {
    if (val === null || val === undefined || Number.isNaN(Number(val))) return '—';
    return new Intl.NumberFormat('ca-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(val));
  }

  function formatTripDate(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return new Intl.DateTimeFormat('ca-ES', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  }

  function parseDecimalAmount(raw) {
    const cleaned = String(raw || '').trim().replace(/\s+/g, '').replace(',', '.');
    if (!cleaned) return { empty: true, valid: true, value: null };
    if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return { empty: false, valid: false, value: null };
    const num = Number(cleaned);
    if (!Number.isFinite(num) || num < 0) return { empty: false, valid: false, value: null };
    return { empty: false, valid: true, value: Math.round(num * 100) / 100 };
  }

  // Toast / Undo
  function showToast(message, undoFn = null) {
    clearTimeout(toastTimer);
    lastUndoAction = undoFn;
    el.toastMsg.textContent = message;
    el.toastUndo.classList.toggle('hidden', !undoFn);
    el.toast.classList.remove('hidden');
    el.toast.style.animation = 'none';
    void el.toast.offsetWidth;
    el.toast.style.animation = '';

    toastTimer = setTimeout(() => {
      el.toast.classList.add('hidden');
      lastUndoAction = null;
    }, undoFn ? 5000 : 2500);
  }

  el.toastUndo.addEventListener('click', () => {
    if (typeof lastUndoAction === 'function') {
      lastUndoAction();
      lastUndoAction = null;
    }
    clearTimeout(toastTimer);
    el.toast.classList.add('hidden');
  });

  // Modals
  function openModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    m.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    m.classList.add('hidden');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });
  document.querySelectorAll('.modal-backdrop').forEach((m) => {
    m.addEventListener('click', (e) => {
      if (e.target === m) closeModal(m.id);
    });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-backdrop').forEach((m) => closeModal(m.id));
    }
  });

  // Sincronització Supabase
  function setSyncStatus(status, labelText, err = '') {
    syncStatus = status;
    syncErrorMsg = err;
    el.btnSyncPill.className = 'sync-pill';
    if (status === 'live') {
      el.btnSyncPill.classList.add('live');
      el.syncLabel.textContent = labelText || 'En directe';
    } else if (status === 'connecting') {
      el.btnSyncPill.classList.add('connecting');
      el.syncLabel.textContent = labelText || 'Connectant...';
    } else if (status === 'error') {
      el.btnSyncPill.classList.add('error');
      el.syncLabel.textContent = labelText || 'Error de connexió';
    } else {
      el.syncLabel.textContent = labelText || 'Mode local';
    }

    el.setupBanner.classList.toggle('hidden', status !== 'local');
    el.footerInfo.textContent =
      status === 'live'
        ? `Sincronitzat amb Supabase (${sbConfig.listCode}) · `
        : 'Fet amb codi obert + Supabase · ';
  }

  async function teardownRealtime() {
    if (realtimeChannel && sbClient) {
      try {
        await sbClient.removeChannel(realtimeChannel);
      } catch {
        // Ignora
      }
      realtimeChannel = null;
    }
  }

  function sortItems(arr) {
    return arr.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }

  async function connectSupabase({ url, key, listCode }, { showSuccessToast = false } = {}) {
    await teardownRealtime();

    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
      mode = 'local';
      items = loadLocalItems();
      setSyncStatus('error', 'Sense SDK');
      renderAll();
      return { ok: false, error: 'No s’ha pogut carregar la llibreria de Supabase. Revisa la connexió a internet.' };
    }

    setSyncStatus('connecting', 'Connectant...');
    const client = window.supabase.createClient(url, key, {
      realtime: { params: { eventsPerSecond: 10 } },
    });

    try {
      const { data: rows, error } = await client
        .from('shopping_items')
        .select('*')
        .eq('list_code', listCode)
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      // Carregar noms compartits si existeixen
      const { data: settingsRow } = await client
        .from('list_settings')
        .select('name_a, name_b')
        .eq('list_code', listCode)
        .maybeSingle();

      sbClient = client;
      mode = 'supabase';
      items = Array.isArray(rows) ? sortItems(rows) : [];

      if (settingsRow) {
        names = {
          a: settingsRow.name_a || 'Jo',
          b: settingsRow.name_b || 'Parella',
        };
        savePrefs();
      } else {
        // Creem la fila de noms inicial en segon pla
        client.from('list_settings').upsert({
          list_code: listCode,
          name_a: names.a,
          name_b: names.b,
        }).then(() => {});
      }

      subscribeRealtime(listCode);
      await fetchHistoryFromSupabase(client, listCode);
      setSyncStatus('live', 'En directe');
      renderAll();
      if (showSuccessToast) {
        showToast('Connectat a Supabase en directe!');
      }
      return { ok: true };
    } catch (err) {
      console.error('Error Supabase:', err);
      const msg = err?.message || String(err);
      let friendly = msg;
      if (msg.includes('relation') && msg.includes('does not exist')) {
        friendly = 'Falten les taules a Supabase. Executa el fitxer supabase_setup.sql a l’SQL Editor del teu projecte.';
      } else if (msg.toLowerCase().includes('invalid api key') || msg.toLowerCase().includes('jwt')) {
        friendly = 'La clau pública (Publishable/Anon key) no sembla vàlida.';
      }
      mode = 'local';
      items = loadLocalItems();
      const lh = loadLocalHistory();
      trips = sortTrips(lh.trips);
      historyItems = lh.items;
      setSyncStatus('error', 'Error Supabase', friendly);
      renderAll();
      return { ok: false, error: friendly };
    }
  }

  async function fetchHistoryFromSupabase(client, listCode) {
    if (!client || !listCode) return;
    try {
      const [tripsRes, histItemsRes] = await Promise.all([
        client
          .from('purchase_trips')
          .select('*')
          .eq('list_code', listCode)
          .order('purchased_at', { ascending: false })
          .limit(200),
        client
          .from('purchase_history_items')
          .select('*')
          .eq('list_code', listCode)
          .order('purchased_at', { ascending: false })
          .limit(1500),
      ]);

      if (tripsRes.error || histItemsRes.error) {
        const msg = (tripsRes.error?.message || histItemsRes.error?.message || '').toLowerCase();
        if (msg.includes('does not exist') || msg.includes('could not find the table') || msg.includes('pgrst205')) {
          historyTablesReady = false;
        }
        return;
      }

      historyTablesReady = true;
      trips = Array.isArray(tripsRes.data) ? sortTrips(tripsRes.data) : [];
      historyItems = Array.isArray(histItemsRes.data) ? histItemsRes.data : [];
    } catch {
      // Manté l'estat anterior si falla puntualment
    }
  }

  function subscribeRealtime(listCode) {
    if (!sbClient) return;
    realtimeChannel = sbClient
      .channel(`compra-${listCode}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'shopping_items',
          filter: `list_code=eq.${listCode}`,
        },
        (payload) => {
          const ev = payload.eventType;
          if (ev === 'INSERT' && payload.new) {
            const idx = items.findIndex((i) => i.id === payload.new.id);
            if (idx === -1) {
              items.unshift(payload.new);
            } else {
              items[idx] = payload.new;
            }
            sortItems(items);
            renderAll();
          } else if (ev === 'UPDATE' && payload.new) {
            const idx = items.findIndex((i) => i.id === payload.new.id);
            if (idx !== -1) {
              items[idx] = payload.new;
            } else {
              items.unshift(payload.new);
              sortItems(items);
            }
            renderAll();
          } else if (ev === 'DELETE' && payload.old?.id) {
            items = items.filter((i) => i.id !== payload.old.id);
            renderAll();
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'list_settings',
          filter: `list_code=eq.${listCode}`,
        },
        (payload) => {
          if (payload.new && (payload.new.name_a || payload.new.name_b)) {
            names = {
              a: payload.new.name_a || names.a,
              b: payload.new.name_b || names.b,
            };
            savePrefs();
            renderPersonSwitcher();
            renderList();
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'purchase_trips',
          filter: `list_code=eq.${listCode}`,
        },
        (payload) => {
          const ev = payload.eventType;
          if (ev === 'INSERT' && payload.new) {
            const idx = trips.findIndex((t) => t.id === payload.new.id);
            if (idx === -1) trips.unshift(payload.new);
            else trips[idx] = payload.new;
            sortTrips(trips);
            historyTablesReady = true;
            renderTabBadges();
            if (activeTab === 'history') renderHistory();
          } else if (ev === 'UPDATE' && payload.new) {
            const idx = trips.findIndex((t) => t.id === payload.new.id);
            if (idx !== -1) trips[idx] = payload.new;
            if (activeTab === 'history') renderHistory();
          } else if (ev === 'DELETE' && payload.old?.id) {
            trips = trips.filter((t) => t.id !== payload.old.id);
            historyItems = historyItems.filter((hi) => hi.trip_id !== payload.old.id);
            renderTabBadges();
            if (activeTab === 'history') renderHistory();
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'purchase_history_items',
          filter: `list_code=eq.${listCode}`,
        },
        (payload) => {
          const ev = payload.eventType;
          if (ev === 'INSERT' && payload.new) {
            if (!historyItems.some((hi) => hi.id === payload.new.id)) {
              historyItems.unshift(payload.new);
            }
            if (activeTab === 'history') renderHistory();
          } else if (ev === 'DELETE' && payload.old?.id) {
            historyItems = historyItems.filter((hi) => hi.id !== payload.old.id);
            if (activeTab === 'history') renderHistory();
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setSyncStatus('live', 'En directe');
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          setSyncStatus('connecting', 'Reconnectant...');
        }
      });
  }

  async function refreshFromServer() {
    if (mode !== 'supabase' || !sbClient || !sbConfig.listCode) return;
    try {
      const { data: rows, error } = await sbClient
        .from('shopping_items')
        .select('*')
        .eq('list_code', sbConfig.listCode)
        .order('created_at', { ascending: false });
      await fetchHistoryFromSupabase(sbClient, sbConfig.listCode);
      if (!error && Array.isArray(rows)) {
        items = sortItems(rows);
        renderAll();
        setSyncStatus('live', 'En directe');
      }
    } catch {
      setSyncStatus('connecting', 'Sense connexió');
    }
  }

  // Re-sincronitza quan tornes a l'app o recuperes cobertura al súper
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') refreshFromServer();
  });
  window.addEventListener('online', () => {
    if (mode === 'supabase') refreshFromServer();
  });

  // Renderització
  function populateCategorySelects() {
    const html = CATEGORIES.map((c) => `<option value="${c.id}">${c.emoji} ${escapeHtml(c.name)}</option>`).join('');
    el.categorySelect.innerHTML = html;
    el.editCategory.innerHTML = html;
    el.categorySelect.value = 'altres';
  }

  function renderPersonSwitcher() {
    const persons = [
      { key: 'a', name: names.a || 'Jo' },
      { key: 'b', name: names.b || 'Parella' },
    ];
    el.personSwitcher.innerHTML = persons
      .map(
        (p) =>
          `<button type="button" data-person="${p.key}" class="person-btn ${activePerson === p.key ? 'active' : ''}">${escapeHtml(p.name)}</button>`
      )
      .join('');

    el.personSwitcher.querySelectorAll('[data-person]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activePerson = btn.dataset.person;
        savePrefs();
        renderPersonSwitcher();
      });
    });
  }

  function renderFilters() {
    const total = items.length;
    const pending = items.filter((i) => !i.bought).length;
    const done = total - pending;

    const labels = {
      all: `Tot (${total})`,
      pending: `Pendents (${pending})`,
      done: `Comprats (${done})`,
    };

    document.querySelectorAll('.filter-pill').forEach((btn) => {
      const f = btn.dataset.filter;
      btn.textContent = labels[f];
      btn.classList.toggle('active', filter === f);
    });

    el.groupToggleLabel.textContent = groupByCategory ? 'Per secció' : 'Simple';

    if (total === 0) {
      el.subtitleStatus.textContent = 'Llista buida';
      el.progressWrap.classList.add('hidden');
    } else if (pending === 0) {
      el.subtitleStatus.textContent = 'Tot comprat!';
      el.progressWrap.classList.remove('hidden');
      el.progressBar.style.width = '100%';
    } else {
      el.subtitleStatus.textContent = `${pending} ${pending === 1 ? 'pendent' : 'pendents'} · ${done} ${done === 1 ? 'comprat' : 'comprats'}`;
      el.progressWrap.classList.remove('hidden');
      el.progressBar.style.width = `${Math.round((done / total) * 100)}%`;
    }

    el.btnMarkAll.classList.toggle('hidden', pending === 0);

    if (done > 0) {
      el.boughtActions.classList.remove('hidden');
      el.boughtSummary.textContent = `${done} ${done === 1 ? 'producte comprat' : 'productes comprats'}`;
    } else {
      el.boughtActions.classList.add('hidden');
    }

    renderTabBadges();
  }

  function renderTabBadges() {
    const pending = items.filter((i) => !i.bought).length;
    el.tabListBadge.textContent = String(pending);
    el.tabListBadge.classList.toggle('hidden', pending === 0);

    el.tabHistoryBadge.textContent = String(trips.length);
    el.tabHistoryBadge.classList.toggle('hidden', trips.length === 0);
  }

  function getFilteredItems() {
    const q = normalize(searchQuery);
    return items.filter((item) => {
      if (filter === 'pending' && item.bought) return false;
      if (filter === 'done' && !item.bought) return false;
      if (q && !normalize(item.name).includes(q) && !normalize(getCategory(item.category).name).includes(q)) {
        return false;
      }
      return true;
    });
  }

  function renderItemRow(item) {
    const personKey = item.added_by === 'b' ? 'b' : 'a';
    const personName = personKey === 'b' ? (names.b || 'Parella') : (names.a || 'Jo');
    const initial = personName.charAt(0).toUpperCase();
    const qtyText = item.unit ? `${item.qty} ${escapeHtml(item.unit)}` : `${item.qty}`;
    const showQty = item.qty > 1 || Boolean(item.unit);
    const cat = getCategory(item.category);

    return `
      <div class="item-row ${item.bought ? 'bought' : ''}" data-id="${escapeHtml(item.id)}">
        <button type="button" data-action="toggle" data-id="${escapeHtml(item.id)}" class="check-btn ${item.bought ? 'checked' : ''}" aria-label="${item.bought ? 'Marcar pendent' : 'Marcar comprat'}">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </button>

        <button type="button" data-action="edit" data-id="${escapeHtml(item.id)}" class="item-main">
          <div class="item-top">
            <span class="item-name">${escapeHtml(item.name)}</span>
            ${showQty ? `<span class="item-qty-badge">${qtyText}</span>` : ''}
          </div>
          <div class="item-sub">
            ${!groupByCategory ? `<span>${cat.emoji} ${escapeHtml(cat.name)}</span><span>·</span>` : ''}
            <span class="person-tag">
              <span class="avatar-dot ${personKey}">${escapeHtml(initial)}</span>
              <span>${escapeHtml(personName)}</span>
            </span>
          </div>
        </button>

        ${
          !item.bought
            ? `<div class="row-stepper">
                <button type="button" data-action="dec" data-id="${escapeHtml(item.id)}" aria-label="Restar 1">−</button>
                <span>${item.qty}</span>
                <button type="button" data-action="inc" data-id="${escapeHtml(item.id)}" aria-label="Sumar 1">+</button>
              </div>`
            : ''
        }

        <button type="button" data-action="delete" data-id="${escapeHtml(item.id)}" class="del-btn" aria-label="Esborrar ${escapeHtml(item.name)}" title="Esborrar">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/>
            <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
          </svg>
        </button>
      </div>
    `;
  }

  function renderList() {
    const visible = getFilteredItems();

    if (visible.length === 0) {
      const isSearching = Boolean(searchQuery.trim());
      let emoji = '🧺';
      let title = 'No hi ha res pendent!';
      let desc = 'Anota aquí dalt el que us vagi faltant durant la setmana.';
      if (isSearching) {
        emoji = '🔍';
        title = 'Cap coincidència';
        desc = `No hem trobat «${searchQuery.trim()}» a la llista.`;
      } else if (filter === 'done') {
        emoji = '🛒';
        title = 'Encara no heu comprat res';
        desc = 'Marca el cercle d’un producte quan el posis al carret.';
      } else if (filter === 'pending' && items.length > 0) {
        emoji = '🎉';
        title = 'Ho teniu tot comprat!';
        desc = 'Pots esborrar els productes comprats amb un toc.';
      }
      el.listContainer.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">${emoji}</div>
          <p class="empty-title">${escapeHtml(title)}</p>
          <p class="empty-desc">${escapeHtml(desc)}</p>
        </div>
      `;
      return;
    }

    const pendingItems = visible.filter((i) => !i.bought);
    const boughtItems = visible.filter((i) => i.bought);
    let html = '';

    if (groupByCategory && pendingItems.length > 0) {
      for (const cat of CATEGORIES) {
        const catItems = pendingItems.filter((i) => i.category === cat.id);
        if (catItems.length === 0) continue;
        html += `
          <section class="section-card">
            <div class="section-header">
              <h2 class="section-title"><span>${cat.emoji}</span><span>${escapeHtml(cat.name)}</span></h2>
              <span class="section-count">${catItems.length}</span>
            </div>
            <div class="item-list">${catItems.map(renderItemRow).join('')}</div>
          </section>
        `;
      }
    } else if (pendingItems.length > 0) {
      html += `
        <section class="section-card">
          <div class="item-list">${pendingItems.map(renderItemRow).join('')}</div>
        </section>
      `;
    }

    if (boughtItems.length > 0) {
      html += `
        <section class="section-card bought-card">
          <div class="section-header">
            <h2 class="section-title"><span>✓</span><span>Comprats</span></h2>
            <span class="section-count">${boughtItems.length}</span>
          </div>
          <div class="item-list">${boughtItems.map(renderItemRow).join('')}</div>
        </section>
      `;
    }

    el.listContainer.innerHTML = html;

    el.listContainer.querySelectorAll('[data-action]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const { action, id } = btn.dataset;
        if (action === 'toggle') toggleBought(id);
        else if (action === 'delete') deleteItem(id);
        else if (action === 'edit') openEditModal(id);
        else if (action === 'inc') changeQty(id, 1);
        else if (action === 'dec') changeQty(id, -1);
      });
    });
  }

  function renderHabituals() {
    el.habitualsChevron.style.transform = habitualsOpen ? 'rotate(0deg)' : 'rotate(-90deg)';
    el.habitualsList.classList.toggle('hidden', !habitualsOpen);
    if (!habitualsOpen) return;

    el.habitualsList.innerHTML = HABITUALS.map((h) => {
      const exists = items.some((i) => !i.bought && normalize(i.name) === normalize(h.name));
      return `
        <button type="button" data-habitual="${escapeHtml(h.name)}" class="hab-chip ${exists ? 'in-list' : ''}">
          <span>${exists ? '✓' : '+'}</span>
          <span>${escapeHtml(h.name)}</span>
        </button>
      `;
    }).join('');

    el.habitualsList.querySelectorAll('[data-habitual]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const h = HABITUALS.find((x) => x.name === btn.dataset.habitual);
        if (h) addItem({ name: h.name, qty: 1, unit: h.unit, category: h.category });
      });
    });
  }

  function renderAll() {
    renderPersonSwitcher();
    renderFilters();
    renderList();
    renderHabituals();
    renderTabBadges();
    if (activeTab === 'history') renderHistory();
  }

  function setActiveTab(tab) {
    activeTab = tab === 'history' ? 'history' : 'list';
    el.tabList.classList.toggle('active', activeTab === 'list');
    el.tabHistory.classList.toggle('active', activeTab === 'history');
    el.viewList.classList.toggle('hidden', activeTab !== 'list');
    el.viewHistory.classList.toggle('hidden', activeTab !== 'history');
    if (activeTab === 'history') {
      renderHistory();
      if (mode === 'supabase' && sbClient && sbConfig.listCode) {
        fetchHistoryFromSupabase(sbClient, sbConfig.listCode).then(() => {
          renderTabBadges();
          if (activeTab === 'history') renderHistory();
        });
      }
    }
  }

  async function markAllPendingAsBought() {
    const pending = items.filter((i) => !i.bought);
    if (pending.length === 0) return;
    const pendingIds = pending.map((i) => i.id);
    pending.forEach((i) => { i.bought = true; });
    renderAll();

    showToast(`${pending.length} ${pending.length === 1 ? 'marcat com a comprat' : 'marcats com a comprats'}!`, async () => {
      pendingIds.forEach((id) => {
        const it = items.find((x) => x.id === id);
        if (it) it.bought = false;
      });
      renderAll();
      if (mode === 'supabase' && sbClient) {
        await sbClient.from('shopping_items').update({ bought: false }).in('id', pendingIds);
      } else {
        saveLocalItems();
      }
    });

    if (mode === 'supabase' && sbClient) {
      const { error } = await sbClient.from('shopping_items').update({ bought: true }).in('id', pendingIds);
      if (error) {
        pendingIds.forEach((id) => {
          const it = items.find((x) => x.id === id);
          if (it) it.bought = false;
        });
        renderAll();
        showToast('Error actualitzant els productes a Supabase');
      }
    } else {
      saveLocalItems();
    }
  }

  function getKnownSupermarkets() {
    const map = new Map();
    for (const s of DEFAULT_SUPERMARKETS) map.set(normalize(s), s);
    for (const t of trips) {
      const name = String(t.supermarket || '').trim();
      if (name && !map.has(normalize(name))) {
        map.set(normalize(name), name);
      }
    }
    return Array.from(map.values());
  }

  function updateCheckoutRequirementUI() {
    const hasAmount = el.coAmount.value.trim().length > 0;
    el.coSuperReq.classList.toggle('hidden', !hasAmount);
    el.coSuperOpt.classList.toggle('hidden', hasAmount);
    if (!hasAmount || el.coSupermarket.value.trim()) {
      el.coSupermarket.classList.remove('invalid');
    }
  }

  function renderCheckoutSuperChips() {
    const currentNorm = normalize(el.coSupermarket.value);
    const list = getKnownSupermarkets();
    el.coSuperChips.innerHTML = list
      .map(
        (name) =>
          `<button type="button" data-super-chip="${escapeHtml(name)}" class="super-chip ${
            currentNorm && normalize(name) === currentNorm ? 'selected' : ''
          }">${escapeHtml(name)}</button>`
      )
      .join('');

    el.coSuperChips.querySelectorAll('[data-super-chip]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const picked = btn.dataset.superChip;
        if (normalize(el.coSupermarket.value) === normalize(picked)) {
          el.coSupermarket.value = '';
        } else {
          el.coSupermarket.value = picked;
        }
        el.coSupermarket.classList.remove('invalid');
        el.coError.classList.add('hidden');
        renderCheckoutSuperChips();
      });
    });
  }

  function openCheckoutModal() {
    const bought = items.filter((i) => i.bought);
    if (bought.length === 0) return;

    el.coSummaryBox.textContent = `Es desaran ${bought.length} ${
      bought.length === 1 ? 'producte comprat' : 'productes comprats'
    } a l’històric i s’esborraran de la llista activa.`;
    el.coSupermarket.value = '';
    el.coAmount.value = '';
    el.coSupermarket.classList.remove('invalid');
    el.coError.classList.add('hidden');
    updateCheckoutRequirementUI();
    renderCheckoutSuperChips();
    openModal('modal-checkout');
  }

  async function savePurchaseTrip({ supermarket, totalAmount }) {
    const bought = items.filter((i) => i.bought);
    if (bought.length === 0) return { ok: false, error: 'No hi ha productes comprats.' };

    const nowIso = new Date().toISOString();
    const trip = {
      id: makeUuid(),
      list_code: mode === 'supabase' ? sbConfig.listCode : 'local',
      supermarket: supermarket || null,
      total_amount: totalAmount,
      items_count: bought.length,
      purchased_by: activePerson,
      purchased_at: nowIso,
    };

    const archivedRows = bought.map((b) => ({
      id: makeUuid(),
      trip_id: trip.id,
      list_code: trip.list_code,
      name: b.name,
      qty: b.qty,
      unit: b.unit || '',
      category: b.category || 'altres',
      added_by: b.added_by || 'a',
      purchased_at: nowIso,
    }));

    if (mode === 'supabase' && sbClient) {
      const { error: tripErr } = await sbClient.from('purchase_trips').insert(trip);
      if (tripErr) {
        const msg = (tripErr.message || '').toLowerCase();
        if (msg.includes('does not exist') || msg.includes('could not find the table') || msg.includes('pgrst205')) {
          historyTablesReady = false;
          return {
            ok: false,
            error: 'Encara falten les taules d’històric a Supabase. Executa supabase_history_migration.sql a l’SQL Editor (només 1 cop).',
          };
        }
        return { ok: false, error: tripErr.message || 'No s’ha pogut desar la compra.' };
      }

      const { error: itemsErr } = await sbClient.from('purchase_history_items').insert(archivedRows);
      if (itemsErr) {
        return { ok: false, error: itemsErr.message || 'No s’han pogut arxivar els productes.' };
      }

      const ids = bought.map((b) => b.id);
      const { error: delErr } = await sbClient.from('shopping_items').delete().in('id', ids);
      if (delErr) {
        return { ok: false, error: 'Compra desada, però no s’han pogut netejar els productes comprats.' };
      }

      historyTablesReady = true;
    }

    trips.unshift(trip);
    sortTrips(trips);
    historyItems = [...archivedRows, ...historyItems];
    items = items.filter((i) => !i.bought);
    expandedTripIds.add(trip.id);

    if (mode !== 'supabase') {
      saveLocalItems();
      saveLocalHistory();
    }

    renderAll();
    return { ok: true, trip };
  }

  async function deleteTrip(tripId) {
    const idx = trips.findIndex((t) => t.id === tripId);
    if (idx === -1) return;
    const removedTrip = trips[idx];
    const removedItems = historyItems.filter((hi) => hi.trip_id === tripId);

    trips = trips.filter((t) => t.id !== tripId);
    historyItems = historyItems.filter((hi) => hi.trip_id !== tripId);
    expandedTripIds.delete(tripId);
    renderTabBadges();
    renderHistory();

    if (mode === 'supabase' && sbClient) {
      const { error } = await sbClient.from('purchase_trips').delete().eq('id', tripId);
      if (error) {
        trips.splice(Math.min(idx, trips.length), 0, removedTrip);
        historyItems = [...removedItems, ...historyItems];
        renderTabBadges();
        renderHistory();
        showToast('Error esborrant la compra de Supabase');
        return;
      }
      showToast('Compra esborrada de l’històric');
    } else {
      saveLocalHistory();
      showToast('Compra esborrada de l’històric', () => {
        trips.splice(Math.min(idx, trips.length), 0, removedTrip);
        historyItems = [...removedItems, ...historyItems];
        saveLocalHistory();
        renderTabBadges();
        renderHistory();
      });
    }
  }

  function getPeriodTrips() {
    const now = new Date();
    if (historyPeriod === 'month') {
      const start = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
      return trips.filter((t) => new Date(t.purchased_at).getTime() >= start);
    }
    if (historyPeriod === '3m') {
      const start = now.getTime() - 90 * 24 * 3600 * 1000;
      return trips.filter((t) => new Date(t.purchased_at).getTime() >= start);
    }
    return [...trips];
  }

  function renderHistory() {
    if (mode === 'supabase' && !historyTablesReady) {
      el.historyContent.innerHTML = `
        <div class="stats-card" style="display:flex;flex-direction:column;gap:12px;">
          <h2 class="stats-card-title" style="margin:0;">Activa l’històric a Supabase</h2>
          <p style="margin:0;font-size:0.84rem;color:var(--text-muted);line-height:1.5;">
            Només cal executar el fitxer <code>supabase_history_migration.sql</code> un sol cop a l’<strong>SQL Editor</strong> de Supabase per crear les taules de compres, supermercats i imports.
          </p>
          <button id="btn-retry-history" type="button" class="btn-primary btn-full" style="height:40px;">
            Tornar a comprovar
          </button>
        </div>
      `;
      const retryBtn = document.getElementById('btn-retry-history');
      if (retryBtn) {
        retryBtn.addEventListener('click', async () => {
          retryBtn.disabled = true;
          retryBtn.textContent = 'Comprovant...';
          await fetchHistoryFromSupabase(sbClient, sbConfig.listCode);
          renderTabBadges();
          renderHistory();
          if (historyTablesReady) showToast('Històric activat!');
        });
      }
      return;
    }

    const periodTrips = getPeriodTrips();
    const tripIdSet = new Set(periodTrips.map((t) => t.id));
    const periodItems = historyItems.filter((hi) => tripIdSet.has(hi.trip_id));

    const periodBarHtml = `
      <div class="period-bar">
        <div class="filter-bar">
          <button type="button" data-period="month" class="filter-pill ${historyPeriod === 'month' ? 'active' : ''}">Aquest mes</button>
          <button type="button" data-period="3m" class="filter-pill ${historyPeriod === '3m' ? 'active' : ''}">3 mesos</button>
          <button type="button" data-period="all" class="filter-pill ${historyPeriod === 'all' ? 'active' : ''}">Tot</button>
        </div>
      </div>
    `;

    if (trips.length === 0) {
      el.historyContent.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">🧾</div>
          <p class="empty-title">Encara no hi ha cap compra desada</p>
          <p class="empty-desc">Quan vagis al súper i marquis els productes com a comprats, prem <strong>Desar compra</strong> per guardar-la aquí amb supermercat i import opcional.</p>
        </div>
      `;
      return;
    }

    // Estadístiques
    const tripsWithAmount = periodTrips.filter((t) => t.total_amount !== null && t.total_amount !== undefined);
    const totalSpent = tripsWithAmount.reduce((sum, t) => sum + Number(t.total_amount || 0), 0);
    const avgSpent = tripsWithAmount.length > 0 ? totalSpent / tripsWithAmount.length : null;

    // Agrupació per supermercat
    const superMap = new Map();
    for (const t of periodTrips) {
      const label = (t.supermarket || '').trim() || 'Sense supermercat';
      const cur = superMap.get(label) || { name: label, spent: 0, visits: 0, ratedVisits: 0 };
      cur.visits += 1;
      if (t.total_amount !== null && t.total_amount !== undefined) {
        cur.spent += Number(t.total_amount || 0);
        cur.ratedVisits += 1;
      }
      superMap.set(label, cur);
    }
    const superStats = Array.from(superMap.values()).sort((a, b) => {
      if (b.spent !== a.spent) return b.spent - a.spent;
      return b.visits - a.visits;
    });
    const maxSpent = Math.max(0, ...superStats.map((s) => s.spent));
    const maxVisits = Math.max(1, ...superStats.map((s) => s.visits));

    // Productes més comprats
    const freqMap = new Map();
    for (const hi of periodItems) {
      const key = normalize(hi.name);
      if (!key) continue;
      const cur = freqMap.get(key) || { name: hi.name, count: 0, category: hi.category, unit: hi.unit };
      cur.count += 1;
      freqMap.set(key, cur);
    }
    const topProducts = Array.from(freqMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    const statsHtml =
      periodTrips.length === 0
        ? `
          <div class="empty-state">
            <div class="empty-icon">📅</div>
            <p class="empty-title">Cap compra en aquest període</p>
            <p class="empty-desc">Prova de seleccionar <strong>3 mesos</strong> o <strong>Tot</strong> per veure les compres anteriors.</p>
          </div>
        `
        : `
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-label">Total gastat</div>
              <div class="stat-value">${tripsWithAmount.length > 0 ? formatEuro(totalSpent) : '—'}</div>
              <div class="stat-sub">${tripsWithAmount.length} ${tripsWithAmount.length === 1 ? 'tiquet amb import' : 'tiquets amb import'}</div>
            </div>
            <div class="stat-card">
              <div class="stat-label">Compres</div>
              <div class="stat-value">${periodTrips.length}</div>
              <div class="stat-sub">${periodItems.length} productes</div>
            </div>
            <div class="stat-card">
              <div class="stat-label">Mitjana</div>
              <div class="stat-value">${avgSpent !== null ? formatEuro(avgSpent) : '—'}</div>
              <div class="stat-sub">per tiquet</div>
            </div>
          </div>

          <section class="stats-card">
            <h2 class="stats-card-title">
              <span>Per supermercat</span>
              <span style="font-size:0.74rem;font-weight:500;color:var(--text-muted);">${superStats.length} ${superStats.length === 1 ? 'lloc' : 'llocs'}</span>
            </h2>
            <div class="super-bars">
              ${superStats
                .map((s) => {
                  const pct = maxSpent > 0 && s.spent > 0 ? Math.round((s.spent / maxSpent) * 100) : Math.round((s.visits / maxVisits) * 100);
                  const rightTxt = s.ratedVisits > 0 ? formatEuro(s.spent) : `${s.visits} ${s.visits === 1 ? 'visita' : 'visites'}`;
                  const shareTxt = totalSpent > 0 && s.spent > 0 ? ` · ${Math.round((s.spent / totalSpent) * 100)}%` : '';
                  return `
                    <div class="super-bar-row">
                      <div class="super-bar-top">
                        <span class="super-bar-name">
                          <span>${escapeHtml(s.name)}</span>
                          <span class="super-bar-meta">(${s.visits} ${s.visits === 1 ? 'compra' : 'compres'}${shareTxt})</span>
                        </span>
                        <span class="super-bar-amount">${rightTxt}</span>
                      </div>
                      <div class="super-bar-track">
                        <div class="super-bar-fill" style="width:${pct}%;${s.name === 'Sense supermercat' ? 'opacity:0.45;' : ''}"></div>
                      </div>
                    </div>
                  `;
                })
                .join('')}
            </div>
          </section>

          ${
            topProducts.length > 0
              ? `
            <section class="stats-card">
              <h2 class="stats-card-title">
                <span>Més comprats</span>
                <span style="font-size:0.74rem;font-weight:500;color:var(--text-muted);">1 toc per afegir</span>
              </h2>
              <div class="freq-chips">
                ${topProducts
                  .map(
                    (p) => `
                  <button type="button" data-readd-name="${escapeHtml(p.name)}" data-readd-cat="${escapeHtml(p.category || 'altres')}" data-readd-unit="${escapeHtml(p.unit || '')}" class="hab-chip">
                    <span>+</span>
                    <span>${escapeHtml(p.name)}</span>
                    <span style="color:var(--text-muted);font-size:0.72rem;">×${p.count}</span>
                  </button>
                `
                  )
                  .join('')}
              </div>
            </section>
          `
              : ''
          }

          <section class="trips-list">
            ${periodTrips
              .map((t) => {
                const isOpen = expandedTripIds.has(t.id);
                const tItems = historyItems.filter((hi) => hi.trip_id === t.id);
                const personName = t.purchased_by === 'b' ? (names.b || 'Parella') : (names.a || 'Jo');
                const hasSuper = Boolean((t.supermarket || '').trim());
                const hasAmount = t.total_amount !== null && t.total_amount !== undefined;
                return `
                  <article class="trip-card ${isOpen ? 'open' : ''}">
                    <button type="button" data-toggle-trip="${escapeHtml(t.id)}" class="trip-head">
                      <div class="trip-head-left">
                        <div class="trip-title-row">
                          <span class="trip-super-badge ${hasSuper ? '' : 'empty'}">
                            ${hasSuper ? escapeHtml(t.supermarket) : 'Sense supermercat'}
                          </span>
                          <span class="trip-date">${escapeHtml(formatTripDate(t.purchased_at))}</span>
                        </div>
                        <span class="trip-date">${tItems.length || t.items_count} ${(tItems.length || t.items_count) === 1 ? 'producte' : 'productes'} · ${escapeHtml(personName)}</span>
                      </div>
                      <div class="trip-head-right">
                        <span class="trip-amount ${hasAmount ? '' : 'none'}">${hasAmount ? formatEuro(t.total_amount) : 'Sense import'}</span>
                        <svg class="trip-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                          <path d="m6 9 6 6 6-6"/>
                        </svg>
                      </div>
                    </button>
                    ${
                      isOpen
                        ? `
                      <div class="trip-body">
                        <ul class="trip-items-ul">
                          ${tItems
                            .map((ti) => {
                              const qtyTxt = ti.unit ? `${ti.qty} ${ti.unit}` : ti.qty > 1 ? `×${ti.qty}` : '';
                              const cat = getCategory(ti.category);
                              return `
                                <li class="trip-item-li">
                                  <span class="trip-item-name">${cat.emoji} ${escapeHtml(ti.name)}${qtyTxt ? ` <span style="color:var(--text-muted);font-size:0.75rem;">(${escapeHtml(qtyTxt)})</span>` : ''}</span>
                                  <button type="button" data-readd-name="${escapeHtml(ti.name)}" data-readd-cat="${escapeHtml(ti.category || 'altres')}" data-readd-unit="${escapeHtml(ti.unit || '')}" data-readd-qty="${ti.qty || 1}" class="trip-readd-btn">+ Afegir</button>
                                </li>
                              `;
                            })
                            .join('')}
                        </ul>
                        <div class="trip-actions">
                          <button type="button" data-readd-trip="${escapeHtml(t.id)}" class="btn-secondary" style="height:32px;font-size:0.78rem;">Afegir tota a la llista</button>
                          <button type="button" data-delete-trip="${escapeHtml(t.id)}" class="btn-danger-soft" style="height:32px;font-size:0.78rem;">Esborrar registre</button>
                        </div>
                      </div>
                    `
                        : ''
                    }
                  </article>
                `;
              })
              .join('')}
          </section>
        `;

    el.historyContent.innerHTML = `<div style="display:flex;flex-direction:column;gap:14px;">${periodBarHtml}${statsHtml}</div>`;

    // Wire events
    el.historyContent.querySelectorAll('[data-period]').forEach((btn) => {
      btn.addEventListener('click', () => {
        historyPeriod = btn.dataset.period;
        renderHistory();
      });
    });

    el.historyContent.querySelectorAll('[data-toggle-trip]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.toggleTrip;
        if (expandedTripIds.has(id)) expandedTripIds.delete(id);
        else expandedTripIds.add(id);
        renderHistory();
      });
    });

    el.historyContent.querySelectorAll('[data-readd-name]').forEach((btn) => {
      btn.addEventListener('click', () => {
        addItem({
          name: btn.dataset.readdName,
          qty: Number(btn.dataset.readdQty) || 1,
          unit: btn.dataset.readdUnit || '',
          category: btn.dataset.readdCat || 'altres',
        });
      });
    });

    el.historyContent.querySelectorAll('[data-readd-trip]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const tItems = historyItems.filter((hi) => hi.trip_id === btn.dataset.readdTrip);
        for (const ti of tItems) {
          await addItem({
            name: ti.name,
            qty: Number(ti.qty) || 1,
            unit: ti.unit || '',
            category: ti.category || 'altres',
          });
        }
        setActiveTab('list');
        showToast(`${tItems.length} productes tornats a afegir!`);
      });
    });

    el.historyContent.querySelectorAll('[data-delete-trip]').forEach((btn) => {
      btn.addEventListener('click', () => {
        deleteTrip(btn.dataset.deleteTrip);
      });
    });
  }

  // Operacions CRUD (optimistes + Supabase)
  async function addItem({ name, qty = 1, unit = '', category = 'altres' }) {
    const cleanName = name.trim();
    if (!cleanName) return;

    const existing = items.find((i) => !i.bought && normalize(i.name) === normalize(cleanName));
    if (existing) {
      const newQty = Math.min(999, existing.qty + Math.max(1, qty));
      const newUnit = unit.trim() || existing.unit || '';
      existing.qty = newQty;
      existing.unit = newUnit;
      renderAll();
      showToast(`Actualitzat: ${existing.name} (${newQty})`);
      if (mode === 'supabase' && sbClient) {
        const { error } = await sbClient
          .from('shopping_items')
          .update({ qty: newQty, unit: newUnit })
          .eq('id', existing.id);
        if (error) showToast('Error desant a Supabase');
      } else {
        saveLocalItems();
      }
      return;
    }

    const row = {
      id: makeUuid(),
      list_code: mode === 'supabase' ? sbConfig.listCode : 'local',
      name: cleanName.charAt(0).toUpperCase() + cleanName.slice(1),
      qty: Math.max(1, Math.min(999, Number(qty) || 1)),
      unit: unit.trim(),
      category: category || detectCategory(cleanName) || 'altres',
      added_by: activePerson,
      bought: false,
      created_at: new Date().toISOString(),
    };

    items.unshift(row);
    renderAll();
    const rowEl = el.listContainer.querySelector(`[data-id="${row.id}"]`);
    if (rowEl) rowEl.classList.add('enter');
    showToast(`Afegit: ${row.name}`);

    if (mode === 'supabase' && sbClient) {
      const { error } = await sbClient.from('shopping_items').insert({
        id: row.id,
        list_code: row.list_code,
        name: row.name,
        qty: row.qty,
        unit: row.unit,
        category: row.category,
        added_by: row.added_by,
        bought: row.bought,
        created_at: row.created_at,
      });
      if (error) {
        items = items.filter((i) => i.id !== row.id);
        renderAll();
        showToast('Error: no s’ha pogut desar a Supabase');
      }
    } else {
      saveLocalItems();
    }
  }

  async function toggleBought(id) {
    const item = items.find((i) => i.id === id);
    if (!item) return;
    item.bought = !item.bought;
    renderAll();

    if (mode === 'supabase' && sbClient) {
      const { error } = await sbClient
        .from('shopping_items')
        .update({ bought: item.bought })
        .eq('id', id);
      if (error) {
        item.bought = !item.bought;
        renderAll();
        showToast('Error actualitzant el producte');
      }
    } else {
      saveLocalItems();
    }
  }

  async function changeQty(id, delta) {
    const item = items.find((i) => i.id === id);
    if (!item) return;
    const next = item.qty + delta;
    if (next < 1) {
      deleteItem(id);
      return;
    }
    const prev = item.qty;
    item.qty = Math.min(999, next);
    renderAll();

    if (mode === 'supabase' && sbClient) {
      const { error } = await sbClient
        .from('shopping_items')
        .update({ qty: item.qty })
        .eq('id', id);
      if (error) {
        item.qty = prev;
        renderAll();
        showToast('Error actualitzant la quantitat');
      }
    } else {
      saveLocalItems();
    }
  }

  async function deleteItem(id) {
    const idx = items.findIndex((i) => i.id === id);
    if (idx === -1) return;
    const [removed] = items.splice(idx, 1);
    renderAll();

    showToast(`Esborrat: ${removed.name}`, async () => {
      items.splice(Math.min(idx, items.length), 0, removed);
      renderAll();
      if (mode === 'supabase' && sbClient) {
        await sbClient.from('shopping_items').insert({
          id: removed.id,
          list_code: sbConfig.listCode,
          name: removed.name,
          qty: removed.qty,
          unit: removed.unit || '',
          category: removed.category || 'altres',
          added_by: removed.added_by || 'a',
          bought: Boolean(removed.bought),
          created_at: removed.created_at,
        });
      } else {
        saveLocalItems();
      }
    });

    if (mode === 'supabase' && sbClient) {
      const { error } = await sbClient.from('shopping_items').delete().eq('id', id);
      if (error) {
        items.splice(Math.min(idx, items.length), 0, removed);
        renderAll();
        showToast('Error esborrant a Supabase');
      }
    } else {
      saveLocalItems();
    }
  }

  async function clearBought() {
    const bought = items.filter((i) => i.bought);
    if (bought.length === 0) return;
    const backup = [...items];
    items = items.filter((i) => !i.bought);
    renderAll();

    showToast(`${bought.length} ${bought.length === 1 ? 'esborrat' : 'esborrats'}`, async () => {
      items = backup;
      renderAll();
      if (mode === 'supabase' && sbClient) {
        await sbClient.from('shopping_items').insert(
          bought.map((b) => ({
            id: b.id,
            list_code: sbConfig.listCode,
            name: b.name,
            qty: b.qty,
            unit: b.unit || '',
            category: b.category || 'altres',
            added_by: b.added_by || 'a',
            bought: true,
            created_at: b.created_at,
          }))
        );
      } else {
        saveLocalItems();
      }
    });

    if (mode === 'supabase' && sbClient) {
      const ids = bought.map((b) => b.id);
      const { error } = await sbClient.from('shopping_items').delete().in('id', ids);
      if (error) {
        items = backup;
        renderAll();
        showToast('Error esborrant comprats a Supabase');
      }
    } else {
      saveLocalItems();
    }
  }

  // Modals helpers
  function openSupabaseModal() {
    el.sbUrl.value = sbConfig.url || '';
    el.sbKey.value = sbConfig.key || '';
    el.sbListCode.value = sbConfig.listCode || makeListCode();
    el.sbErrorBox.style.display = 'none';
    if (syncStatus === 'error' && syncErrorMsg) {
      el.sbErrorBox.textContent = syncErrorMsg;
      el.sbErrorBox.className = 'callout error';
      el.sbErrorBox.style.display = 'block';
    }
    el.btnSbDisconnect.classList.toggle('hidden', mode !== 'supabase');
    openModal('modal-supabase');
  }

  function buildShareText() {
    const pending = items.filter((i) => !i.bought);
    if (pending.length === 0) return 'La llista de la compra està buida! Ho tenim tot.';
    const lines = ['🛒 *Piset SuperCompres*', ''];
    for (const cat of CATEGORIES) {
      const catItems = pending.filter((i) => i.category === cat.id);
      if (catItems.length === 0) continue;
      lines.push(`${cat.emoji} *${cat.name}*`);
      for (const item of catItems) {
        const qty = item.unit ? ` (${item.qty} ${item.unit})` : item.qty > 1 ? ` (x${item.qty})` : '';
        lines.push(`• ${item.name}${qty}`);
      }
      lines.push('');
    }
    return lines.join('\n').trim();
  }

  function openShareModal() {
    el.shareText.value = buildShareText();
    if (mode === 'supabase' && sbConfig.listCode) {
      const u = new URL(window.location.href);
      u.search = '';
      u.hash = '';
      u.searchParams.set('llista', sbConfig.listCode);
      el.shareInviteUrl.value = u.toString();
      el.shareInviteBlock.classList.remove('hidden');
      el.shareLocalNote.classList.add('hidden');
    } else {
      el.shareInviteBlock.classList.add('hidden');
      el.shareLocalNote.classList.remove('hidden');
    }
    openModal('modal-share');
  }

  function openSettingsModal() {
    el.inputNameA.value = names.a || 'Jo';
    el.inputNameB.value = names.b || 'Parella';
    document.querySelectorAll('[data-theme-opt]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.themeOpt === theme);
    });
    openModal('modal-settings');
  }

  function openEditModal(id) {
    const item = items.find((i) => i.id === id);
    if (!item) return;
    el.editId.value = item.id;
    el.editName.value = item.name;
    el.editQty.value = item.qty;
    el.editUnit.value = item.unit || '';
    el.editCategory.value = item.category || 'altres';
    openModal('modal-edit');
    setTimeout(() => el.editName.focus(), 60);
  }

  async function copyText(text, okMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(okMsg);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast(okMsg);
    }
  }

  // Esdeveniments
  el.btnSyncPill.addEventListener('click', openSupabaseModal);
  el.btnBannerConnect.addEventListener('click', openSupabaseModal);
  el.btnFooterSupabase.addEventListener('click', openSupabaseModal);
  el.btnShare.addEventListener('click', openShareModal);
  el.btnSettings.addEventListener('click', openSettingsModal);

  el.btnOpenSbFromSettings.addEventListener('click', () => {
    closeModal('modal-settings');
    openSupabaseModal();
  });

  el.btnGenCode.addEventListener('click', () => {
    el.sbListCode.value = makeListCode();
  });

  el.supabaseForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const url = el.sbUrl.value.trim().replace(/\/+$/, '');
    const key = el.sbKey.value.trim();
    const listCode = el.sbListCode.value.trim().toLowerCase();

    el.sbErrorBox.style.display = 'none';

    if (!url || !url.startsWith('http')) {
      el.sbErrorBox.textContent = 'Introdueix una Project URL vàlida (ex: https://xxxx.supabase.co).';
      el.sbErrorBox.className = 'callout error';
      el.sbErrorBox.style.display = 'block';
      return;
    }
    if (!key || key.length < 15) {
      el.sbErrorBox.textContent = 'Introdueix la clau pública (Publishable o Anon key) de Supabase.';
      el.sbErrorBox.className = 'callout error';
      el.sbErrorBox.style.display = 'block';
      return;
    }
    if (!listCode || listCode.length < 4) {
      el.sbErrorBox.textContent = 'El codi de la llista ha de tenir com a mínim 4 caràcters.';
      el.sbErrorBox.className = 'callout error';
      el.sbErrorBox.style.display = 'block';
      return;
    }

    el.btnSbSave.disabled = true;
    el.btnSbSave.textContent = 'Connectant...';

    const res = await connectSupabase({ url, key, listCode }, { showSuccessToast: true });

    el.btnSbSave.disabled = false;
    el.btnSbSave.textContent = 'Connectar i sincronitzar';

    if (res.ok) {
      sbConfig.url = url;
      sbConfig.key = key;
      sbConfig.listCode = listCode;
      saveJson(SB_CONFIG_KEY, sbConfig);
      closeModal('modal-supabase');
    } else {
      el.sbErrorBox.textContent = res.error;
      el.sbErrorBox.className = 'callout error';
      el.sbErrorBox.style.display = 'block';
    }
  });

  el.btnSbDisconnect.addEventListener('click', async () => {
    await teardownRealtime();
    sbClient = null;
    mode = 'local';
    try {
      localStorage.removeItem(SB_CONFIG_KEY);
    } catch {}
    sbConfig.url = fileCfg.SUPABASE_URL || '';
    sbConfig.key = fileCfg.SUPABASE_KEY || '';
    sbConfig.listCode = '';
    items = loadLocalItems();
    const lh = loadLocalHistory();
    trips = sortTrips(lh.trips);
    historyItems = lh.items;
    historyTablesReady = true;
    setSyncStatus('local', 'Mode local');
    renderAll();
    closeModal('modal-supabase');
    showToast('Has tornat al mode local');
  });

  el.itemInput.addEventListener('input', () => {
    if (manualCategorySelected) return;
    const detected = detectCategory(el.itemInput.value);
    if (detected) {
      el.categorySelect.value = detected;
      const cat = getCategory(detected);
      el.autoCatHint.textContent = `Secció detectada: ${cat.emoji} ${cat.name}`;
      el.autoCatHint.classList.remove('hidden');
    } else {
      el.autoCatHint.classList.add('hidden');
    }
  });

  el.categorySelect.addEventListener('change', () => {
    manualCategorySelected = true;
    el.autoCatHint.classList.add('hidden');
  });

  el.btnQtyMinus.addEventListener('click', () => {
    el.qtyInput.value = Math.max(1, (Number(el.qtyInput.value) || 1) - 1);
  });
  el.btnQtyPlus.addEventListener('click', () => {
    el.qtyInput.value = Math.min(99, (Number(el.qtyInput.value) || 1) + 1);
  });

  el.addForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = el.itemInput.value.trim();
    if (!name) {
      el.itemInput.focus();
      return;
    }
    const qty = Number(el.qtyInput.value) || 1;
    const unit = el.unitInput.value.trim();
    const category = manualCategorySelected
      ? el.categorySelect.value
      : (detectCategory(name) || el.categorySelect.value || 'altres');

    addItem({ name, qty, unit, category });
    el.itemInput.value = '';
    el.qtyInput.value = '1';
    el.unitInput.value = '';
    el.categorySelect.value = 'altres';
    manualCategorySelected = false;
    el.autoCatHint.classList.add('hidden');
    el.itemInput.focus();
  });

  document.querySelectorAll('.filter-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      filter = btn.dataset.filter;
      savePrefs();
      renderFilters();
      renderList();
    });
  });

  el.btnGroupToggle.addEventListener('click', () => {
    groupByCategory = !groupByCategory;
    savePrefs();
    renderFilters();
    renderList();
  });

  el.tabList.addEventListener('click', () => setActiveTab('list'));
  el.tabHistory.addEventListener('click', () => setActiveTab('history'));
  el.btnMarkAll.addEventListener('click', markAllPendingAsBought);
  el.btnFinishTrip.addEventListener('click', openCheckoutModal);

  el.coAmount.addEventListener('input', () => {
    updateCheckoutRequirementUI();
    el.coError.classList.add('hidden');
  });

  el.coSupermarket.addEventListener('input', () => {
    el.coSupermarket.classList.remove('invalid');
    el.coError.classList.add('hidden');
    renderCheckoutSuperChips();
  });

  el.btnCoDeleteOnly.addEventListener('click', () => {
    closeModal('modal-checkout');
    clearBought();
  });

  el.checkoutForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    el.coError.classList.add('hidden');
    el.coSupermarket.classList.remove('invalid');

    const supermarket = el.coSupermarket.value.trim();
    const parsed = parseDecimalAmount(el.coAmount.value);

    if (!parsed.valid) {
      el.coError.textContent = 'Introdueix un import vàlid (ex: 48,75).';
      el.coError.classList.remove('hidden');
      el.coAmount.focus();
      return;
    }

    if (parsed.value !== null && !supermarket) {
      el.coError.textContent = 'Si introdueixes l’import total, cal indicar el supermercat.';
      el.coError.classList.remove('hidden');
      el.coSupermarket.classList.add('invalid');
      el.coSupermarket.focus();
      return;
    }

    el.btnCoSave.disabled = true;
    el.btnCoSave.textContent = 'Desant compra...';

    const res = await savePurchaseTrip({
      supermarket,
      totalAmount: parsed.value,
    });

    el.btnCoSave.disabled = false;
    el.btnCoSave.textContent = 'Desar compra i netejar comprats';

    if (res.ok) {
      closeModal('modal-checkout');
      showToast('Compra desada a l’històric!');
    } else {
      el.coError.textContent = res.error;
      el.coError.classList.remove('hidden');
    }
  });

  el.btnToggleSearch.addEventListener('click', () => {
    const isHidden = el.searchWrap.classList.contains('hidden');
    el.searchWrap.classList.toggle('hidden', !isHidden);
    if (isHidden) {
      el.searchInput.focus();
    } else {
      searchQuery = '';
      el.searchInput.value = '';
      el.btnClearSearch.classList.add('hidden');
      renderList();
    }
  });

  el.searchInput.addEventListener('input', () => {
    searchQuery = el.searchInput.value;
    el.btnClearSearch.classList.toggle('hidden', !searchQuery);
    renderList();
  });

  el.btnClearSearch.addEventListener('click', () => {
    searchQuery = '';
    el.searchInput.value = '';
    el.btnClearSearch.classList.add('hidden');
    el.searchInput.focus();
    renderList();
  });

  el.btnToggleHabituals.addEventListener('click', () => {
    habitualsOpen = !habitualsOpen;
    savePrefs();
    renderHabituals();
  });

  el.btnCopyInvite.addEventListener('click', () => {
    copyText(el.shareInviteUrl.value, 'Enllaç d’invitació copiat!');
  });

  el.btnCopyText.addEventListener('click', () => {
    copyText(el.shareText.value, 'Llista copiada per WhatsApp!');
  });

  el.btnExportJson.addEventListener('click', () => {
    const payload = { names, items };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'piset-supercompres.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Arxiu exportat');
  });

  el.inputImportJson.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || !Array.isArray(parsed.items)) throw new Error('Invalid');
        const imported = parsed.items.map((it) => ({
          id: makeUuid(),
          list_code: mode === 'supabase' ? sbConfig.listCode : 'local',
          name: String(it.name || '').trim(),
          qty: Math.max(1, Number(it.qty) || 1),
          unit: String(it.unit || ''),
          category: it.category || 'altres',
          added_by: it.added_by === 'b' || it.addedBy === 'b' ? 'b' : 'a',
          bought: Boolean(it.bought),
          created_at: it.created_at || new Date().toISOString(),
        })).filter((x) => x.name);

        if (mode === 'supabase' && sbClient) {
          const { error } = await sbClient.from('shopping_items').insert(imported);
          if (error) throw error;
          await refreshFromServer();
        } else {
          items = sortItems([...imported, ...items]);
          saveLocalItems();
          renderAll();
        }
        closeModal('modal-share');
        showToast(`${imported.length} productes importats`);
      } catch {
        showToast('Error: arxiu JSON no vàlid');
      } finally {
        el.inputImportJson.value = '';
      }
    };
    reader.readAsText(file);
  });

  el.btnSaveNames.addEventListener('click', async () => {
    names = {
      a: el.inputNameA.value.trim() || 'Jo',
      b: el.inputNameB.value.trim() || 'Parella',
    };
    savePrefs();
    renderPersonSwitcher();
    renderList();
    closeModal('modal-settings');
    showToast('Noms actualitzats');
    if (mode === 'supabase' && sbClient) {
      await sbClient.from('list_settings').upsert({
        list_code: sbConfig.listCode,
        name_a: names.a,
        name_b: names.b,
      });
    }
  });

  document.querySelectorAll('[data-theme-opt]').forEach((btn) => {
    btn.addEventListener('click', () => applyTheme(btn.dataset.themeOpt));
  });

  el.btnResetDemo.addEventListener('click', async () => {
    const sample = createSampleItems(mode === 'supabase' ? sbConfig.listCode : 'local');
    if (mode === 'supabase' && sbClient) {
      const { error } = await sbClient.from('shopping_items').insert(sample);
      if (error) {
        showToast('Error afegint exemples');
        return;
      }
      await refreshFromServer();
    } else {
      items = sortItems([...sample, ...items]);
      saveLocalItems();
      renderAll();
    }
    closeModal('modal-settings');
    showToast('Productes d’exemple afegits');
  });

  el.btnClearAll.addEventListener('click', async () => {
    if (items.length === 0) {
      closeModal('modal-settings');
      return;
    }
    const backup = [...items];
    items = [];
    renderAll();
    closeModal('modal-settings');
    showToast('Tota la llista s’ha buidat', async () => {
      items = backup;
      renderAll();
      if (mode === 'supabase' && sbClient) {
        await sbClient.from('shopping_items').insert(
          backup.map((b) => ({
            id: b.id,
            list_code: sbConfig.listCode,
            name: b.name,
            qty: b.qty,
            unit: b.unit || '',
            category: b.category || 'altres',
            added_by: b.added_by || 'a',
            bought: Boolean(b.bought),
            created_at: b.created_at,
          }))
        );
      } else {
        saveLocalItems();
      }
    });

    if (mode === 'supabase' && sbClient) {
      await sbClient.from('shopping_items').delete().eq('list_code', sbConfig.listCode);
    } else {
      saveLocalItems();
    }
  });

  el.editForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = el.editId.value;
    const item = items.find((i) => i.id === id);
    if (!item) return;
    const next = {
      name: el.editName.value.trim(),
      qty: Math.max(1, Math.min(999, Number(el.editQty.value) || 1)),
      unit: el.editUnit.value.trim(),
      category: el.editCategory.value || 'altres',
    };
    if (!next.name) return;

    const prev = { name: item.name, qty: item.qty, unit: item.unit, category: item.category };
    Object.assign(item, next);
    renderAll();
    closeModal('modal-edit');
    showToast('Producte actualitzat');

    if (mode === 'supabase' && sbClient) {
      const { error } = await sbClient.from('shopping_items').update(next).eq('id', id);
      if (error) {
        Object.assign(item, prev);
        renderAll();
        showToast('Error desant canvis a Supabase');
      }
    } else {
      saveLocalItems();
    }
  });

  el.btnEditDelete.addEventListener('click', () => {
    const id = el.editId.value;
    closeModal('modal-edit');
    deleteItem(id);
  });

  // Service Worker (PWA)
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  // Inicialització
  async function init() {
    populateCategorySelects();
    applyTheme(theme);

    if (sbConfig.url && sbConfig.key && sbConfig.listCode.length >= 4) {
      await connectSupabase(sbConfig);
    } else {
      mode = 'local';
      items = loadLocalItems();
      const lh = loadLocalHistory();
      trips = sortTrips(lh.trips);
      historyItems = lh.items;
      setSyncStatus('local', 'Mode local');
      renderAll();
    }
  }

  init();
})();
