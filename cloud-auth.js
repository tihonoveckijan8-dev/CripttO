/* AURUM Cloud Auth + allowlisted profile/preferences sync; never writes economic state. */
(() => {
  'use strict';

  const SUPABASE_URL = 'https://hjxradulaovqkkfdggfd.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_75FokG8raoylNnttizjxvQ_GRis2qK2';

  const state = {
    client: null,
    user: null,
    profile: null,
    wallet: null,
    cloudRevision: null,
    cloudSavedAt: null,
    cloudError: '',
    loading: false,
    error: ''
  };

  let taxClockPending = false;

  function normalizeError(error) {
    const message = String(error?.message || error || 'Неизвестная ошибка');
    if (/invalid login credentials/i.test(message)) return 'Неверный email или пароль.';
    if (/email not confirmed/i.test(message)) return 'Подтвердите email по ссылке из письма.';
    if (/user already registered/i.test(message)) return 'Этот email уже зарегистрирован. Выполните вход.';
    if (/password/i.test(message) && /least|short|weak/i.test(message)) return 'Пароль не соответствует требованиям безопасности.';
    return message.slice(0, 220);
  }

  function snapshot() {
    return {
      user: state.user ? { id: state.user.id, email: state.user.email } : null,
      profile: state.profile ? { username: state.profile.username } : null,
      wallet: state.wallet ? { cash: Number(state.wallet.cash), locked_cash: Number(state.wallet.locked_cash) } : null,
      cloudRevision: state.cloudRevision,
      cloudSavedAt: state.cloudSavedAt,
      cloudError: state.cloudError,
      loading: state.loading,
      error: state.error
    };
  }

  async function refreshProfile() {
    if (!state.client || !state.user) {
      state.profile = null;
      state.wallet = null;
      return { ok: false, error: 'Нет активной облачной сессии.' };
    }
    const userId = state.user.id;
    const [profileResult, walletResult] = await Promise.all([
      state.client.from('aurum_profiles').select('username').eq('user_id', userId).maybeSingle(),
      state.client.from('aurum_wallets').select('cash,locked_cash').eq('user_id', userId).maybeSingle()
    ]);
    if (profileResult.error) return { ok: false, error: normalizeError(profileResult.error) };
    if (walletResult.error) return { ok: false, error: normalizeError(walletResult.error) };
    state.profile = profileResult.data;
    state.wallet = walletResult.data;
    return { ok: true, snapshot: snapshot() };
  }

  async function loadSave() {
    if (!state.client || !state.user) return { ok: false, error: 'Нет активной облачной сессии.' };
    const { data, error } = await state.client
      .from('aurum_game_saves')
      .select('cloud_state,cloud_revision,cloud_saved_at')
      .eq('user_id', state.user.id)
      .maybeSingle();
    if (error) {
      state.cloudError = normalizeError(error);
      return { ok: false, error: state.cloudError };
    }
    if (!data) {
      state.cloudError = 'Облачная запись не найдена. Перезайдите в аккаунт.';
      return { ok: false, error: state.cloudError };
    }
    state.cloudRevision = Number(data.cloud_revision || 0);
    state.cloudSavedAt = data.cloud_saved_at || null;
    state.cloudError = '';
    return { ok: true, data: data.cloud_state, revision: state.cloudRevision, savedAt: state.cloudSavedAt };
  }

  async function saveSave(payload) {
    if (!state.client || !state.user) return { ok: false, error: 'Нет активной облачной сессии.' };
    if (!payload || payload.schemaVersion !== 1) return { ok: false, error: 'Неверная версия облачного сохранения.' };
    if (state.cloudRevision === null) {
      const loaded = await loadSave();
      if (!loaded.ok) return loaded;
    }
    const expectedRevision = state.cloudRevision;
    const { data, error } = await state.client
      .from('aurum_game_saves')
      .update({ cloud_state: payload })
      .eq('user_id', state.user.id)
      .eq('cloud_revision', expectedRevision)
      .select('cloud_revision,cloud_saved_at')
      .maybeSingle();
    if (error) {
      state.cloudError = normalizeError(error);
      return { ok: false, error: state.cloudError };
    }
    if (!data) {
      const latest = await loadSave();
      state.cloudError = 'Облачное сохранение изменилось в другой вкладке или на другом устройстве. Загрузите последнюю версию перед продолжением.';
      return { ok: false, conflict: true, latest, error: state.cloudError };
    }
    state.cloudRevision = Number(data.cloud_revision);
    state.cloudSavedAt = data.cloud_saved_at || null;
    state.cloudError = '';
    return { ok: true, revision: state.cloudRevision, savedAt: state.cloudSavedAt };
  }


  function newRequestId() {
    if (window.crypto?.randomUUID) return window.crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, ch => {
      const r=Math.random()*16|0; return (ch==='x'?r:(r&3|8)).toString(16);
    });
  }

  async function callEconomyRpc(name,args={}) {
    if (!state.client || !state.user) return { ok:false,error:'Нет активной облачной сессии.' };
    const {data,error}=await state.client.rpc(name,args);
    if (error) return {ok:false,error:normalizeError(error)};
    await refreshProfile();
    return {ok:true,data};
  }

  async function getEconomyState() {
    return callEconomyRpc('aurum_get_economy_state');
  }

  async function getCashflowPreview() {
    return callEconomyRpc('aurum_get_cashflow_preview');
  }

  async function getMarketSnapshot() {
    if (!state.client || !state.user) return { ok:false,error:'Нет активной облачной сессии.' };
    const {data,error}=await state.client.rpc('aurum_get_market_snapshot');
    if (error) return {ok:false,error:normalizeError(error)};
    return {ok:true,data};
  }

  async function getCryptoState() {
    if (!state.client || !state.user) return { ok:false,error:'Нет активной облачной сессии.' };
    const [positionsResult,tradesResult,aggregatesResult]=await Promise.all([
      state.client.from('aurum_crypto_positions')
        .select('ticker,quantity,avg_price,updated_at')
        .eq('user_id',state.user.id),
      state.client.from('aurum_crypto_trades')
        .select('id,request_id,side,ticker,quantity,execution_price,gross_amount,fee_amount,fee_rate,net_amount,realized_pnl,receipt,created_at')
        .eq('user_id',state.user.id)
        .order('created_at',{ascending:false})
        .limit(100),
      state.client.rpc('aurum_get_crypto_aggregates')
    ]);
    if (positionsResult.error) return {ok:false,error:normalizeError(positionsResult.error)};
    if (tradesResult.error) return {ok:false,error:normalizeError(tradesResult.error)};
    if (aggregatesResult.error) return {ok:false,error:normalizeError(aggregatesResult.error)};
    return {
      ok:true,
      positions:positionsResult.data || [],
      trades:tradesResult.data || [],
      aggregates:aggregatesResult.data || null
    };
  }

  async function executeCryptoTrade(ticker,side,quantity,requestId=newRequestId()) {
    if (!requestId) return {ok:false,error:'Не удалось создать ID операции.'};
    const result=await callEconomyRpc('aurum_execute_crypto_trade',{
      p_ticker:String(ticker || '').toUpperCase(),
      p_side:side,
      p_quantity:quantity,
      p_request_id:requestId
    });
    if (!result.ok) return {...result,requestId};
    return {...result,requestId,receipt:result.data};
  }

  async function advanceTaxClock(speed, paused) {
    if (!state.client || !state.user) return {ok:false,error:'Нет активной облачной сессии.'};
    if (taxClockPending) return {ok:false,skipped:true};
    taxClockPending = true;
    try {
      const {data,error}=await state.client.rpc('aurum_advance_tax_clock',{
        p_speed:Number(speed),p_paused:Boolean(paused)
      });
      if (error) return {ok:false,error:normalizeError(error)};
      return {ok:true,data};
    } finally {
      taxClockPending = false;
    }
  }

  async function setTaxAutoPay(enabled) {
    if (!state.client || !state.user) return {ok:false,error:'Нет активной облачной сессии.'};
    const {data,error}=await state.client.rpc('aurum_set_tax_auto_pay',{p_enabled:Boolean(enabled)});
    if (error) return {ok:false,error:normalizeError(error)};
    return {ok:true,data};
  }

  async function getTaxState() {
    if (!state.client || !state.user) return {ok:false,error:'Нет активной облачной сессии.'};
    const {data,error}=await state.client.rpc('aurum_get_tax_state');
    if (error) return {ok:false,error:normalizeError(error)};
    return {ok:true,data};
  }

  async function payTaxes(requestId=newRequestId()) {
    if (!requestId) return {ok:false,error:'Не удалось создать ID операции.'};
    const result=await callEconomyRpc('aurum_pay_taxes',{p_request_id:requestId});
    if (!result.ok) return {...result,requestId};
    return {...result,requestId,receipt:result.data};
  }

  async function claimCashflow() {
    return callEconomyRpc('aurum_claim_cashflow', { p_request_id: newRequestId() });
  }

  async function purchaseAsset(assetType,assetId) {
    return callEconomyRpc('aurum_purchase_asset',{
      p_asset_type:assetType,p_asset_id:assetId,p_request_id:newRequestId()
    });
  }

  async function purchaseBusinessItem(itemType,itemId) {
    return callEconomyRpc('aurum_purchase_business_item',{
      p_item_type:itemType,p_item_id:itemId,p_request_id:newRequestId()
    });
  }

  async function getStaffState() {
    return callEconomyRpc('aurum_get_staff_state');
  }

  async function refreshStaffCandidates() {
    return callEconomyRpc('aurum_refresh_staff_candidates');
  }

  async function hireStaff(candidateId) {
    return callEconomyRpc('aurum_staff_hire',{
      p_candidate_id:candidateId,p_request_id:newRequestId()
    });
  }

  async function fireStaff(employeeId) {
    return callEconomyRpc('aurum_staff_fire',{
      p_employee_id:employeeId,p_request_id:newRequestId()
    });
  }

  async function trainStaff(employeeId) {
    return callEconomyRpc('aurum_staff_train',{
      p_employee_id:employeeId,p_request_id:newRequestId()
    });
  }

  async function sellAsset(assetType,assetId) {
    return callEconomyRpc('aurum_sell_asset',{
      p_asset_type:assetType,p_asset_id:assetId,p_request_id:newRequestId()
    });
  }

  async function renovateAsset(assetId) {
    return callEconomyRpc('aurum_renovate_asset',{
      p_asset_id:assetId,p_request_id:newRequestId()
    });
  }

  async function setResidence(assetId) {
    return callEconomyRpc('aurum_set_residence',{p_asset_id:assetId || null});
  }

  async function init() {
    if (state.client) return;
    if (!window.supabase?.createClient) {
      state.error = 'Не удалось загрузить библиотеку Supabase.';
      return;
    }
    state.client = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true }
    });
    const { data, error } = await state.client.auth.getSession();
    if (error) state.error = normalizeError(error);
    state.user = data?.session?.user || null;
    if (state.user) {
      await refreshProfile();
      await loadSave();
    }
    state.client.auth.onAuthStateChange((event, session) => {
      state.user = session?.user || null;
      window.dispatchEvent(new CustomEvent('aurum:auth-changed'));
      if (!state.user) {
        state.profile = null;
        state.wallet = null;
        state.cloudRevision = null;
        state.cloudSavedAt = null;
        state.cloudError = '';
      } else {
        // Defer DB reads until the auth callback has returned.
        setTimeout(() => { refreshProfile().catch(() => {}); }, 0);
      }
    });
  }

  async function signUp(email, password, username) {
    await init();
    if (!state.client) return { ok: false, error: state.error || 'Supabase client недоступен.' };
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPassword = String(password || '');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return { ok: false, error: 'Введите корректный email.' };
    if (cleanPassword.length < 8) return { ok: false, error: 'Пароль должен содержать минимум 8 символов.' };
    const cleanUsername = String(username || 'trader').replace(/^@+/, '').replace(/[^a-zA-Z0-9_]/g, '').toLowerCase().slice(0, 20) || 'trader';
    const { data, error } = await state.client.auth.signUp({
      email: cleanEmail,
      password: cleanPassword,
      options: { data: { username: cleanUsername } }
    });
    if (error) return { ok: false, error: normalizeError(error) };
    state.user = data?.session?.user || null;
    if (state.user) {
      await refreshProfile();
      await loadSave();
    }
    return {
      ok: true,
      needsEmailConfirmation: !data?.session,
      message: data?.session ? 'Облачный аккаунт создан, вы вошли.' : 'Аккаунт создан. Подтвердите email по ссылке из письма.'
    };
  }

  async function signIn(email, password) {
    await init();
    if (!state.client) return { ok: false, error: state.error || 'Supabase client недоступен.' };
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPassword = String(password || '');
    if (!cleanEmail || !cleanPassword) return { ok: false, error: 'Введите email и пароль.' };
    const { data, error } = await state.client.auth.signInWithPassword({ email: cleanEmail, password: cleanPassword });
    if (error) return { ok: false, error: normalizeError(error) };
    state.user = data.user || data.session?.user || null;
    const profileResult = await refreshProfile();
    if (!profileResult.ok) return { ok: false, error: profileResult.error };
    const saveResult = await loadSave();
    if (!saveResult.ok) return { ok: false, error: saveResult.error };
    return { ok: true, cloudSave: saveResult.data, message: 'Вход в облачный аккаунт выполнен.' };
  }

  async function signOut() {
    await init();
    if (!state.client) return { ok: false, error: state.error || 'Supabase client недоступен.' };
    const { error } = await state.client.auth.signOut();
    if (error) return { ok: false, error: normalizeError(error) };
    state.user = null;
    state.profile = null;
    state.wallet = null;
    state.cloudRevision = null;
    state.cloudSavedAt = null;
    state.cloudError = '';
    return { ok: true };
  }

  window.AurumCloud = {
    init,
    snapshot,
    refreshProfile,
    loadSave,
    saveSave,
    getEconomyState,
    getCashflowPreview,
    getMarketSnapshot,
    getCryptoState,
    executeCryptoTrade,
    claimCashflow,
    getTaxState,
    payTaxes,
    purchaseAsset,
    purchaseBusinessItem,
    getStaffState,
    refreshStaffCandidates,
    hireStaff,
    fireStaff,
    trainStaff,
    sellAsset,
    renovateAsset,
    setResidence,
    signUp,
    signIn,
    signOut
  };
})();