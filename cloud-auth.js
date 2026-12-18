/* AURUM Cloud Auth — Supabase Auth only; no game-state import or balance writes. */
(() => {
  'use strict';

  const SUPABASE_URL = 'https://cqvjdspcahblvpiqugcv.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_zvphrXMmni27BQHJ5JZk5Q_ABNr7SvD';

  const state = {
    client: null,
    user: null,
    profile: null,
    wallet: null,
    loading: false,
    error: ''
  };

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
    if (state.user) await refreshProfile();
    state.client.auth.onAuthStateChange((event, session) => {
      state.user = session?.user || null;
      if (!state.user) {
        state.profile = null;
        state.wallet = null;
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
    if (state.user) await refreshProfile();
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
    return { ok: true, message: 'Вход в облачный аккаунт выполнен.' };
  }

  async function signOut() {
    await init();
    if (!state.client) return { ok: false, error: state.error || 'Supabase client недоступен.' };
    const { error } = await state.client.auth.signOut();
    if (error) return { ok: false, error: normalizeError(error) };
    state.user = null;
    state.profile = null;
    state.wallet = null;
    return { ok: true };
  }

  window.AurumCloud = {
    init,
    snapshot,
    refreshProfile,
    signUp,
    signIn,
    signOut
  };
})();