# AURUM / CripttO — этап 2: аудит безопасности Supabase

Дата: 2026-12-18  
Supabase project: `CRIPTO` (`cqvjdspcahblvpiqugcv`)  
Repository: `tihonoveckijan8-dev/CripttO`

## 1. Фактическая архитектура клиента

Клиент — одностраничная браузерная игра на чистом HTML/CSS/JavaScript:
- `index.html`
- `script.js` (~642 KB)
- `style.css` (~154 KB)

В `index.html` не обнаружен Supabase JS SDK. В `script.js` нет вызовов Supabase/Auth/RPC. Игра сохраняет состояние через `localStorage`:
- `aurum_state_v1`
- `aurum_backup_v1`
- `aurum_leaderboard_v1`
- `aurum_profiles_v1`

Автосохранение выполняется раз в 10 секунд (`CONFIG.AUTOSAVE_INTERVAL_SEC`).

Текущий локальный профиль/PIN — не серверная аутентификация. PIN хранится как `account.pinHash` внутри локального save и формируется через `Utils.checksum`; он не обеспечивает идентификацию пользователя или защиту облачных данных. В `createDefaultState` стартовый баланс равен 25 000, тогда как серверная `aurum_wallets` создаётся с 2 000. Это расхождение необходимо разрешить до включения синхронизации.

## 2. Экономическая модель клиента

Ключевые поля текущего состояния:
- `state.player.balance`, `state.player.level`, `state.player.xp`
- `state.realEstate.owned`, `state.realEstate.residenceId`
- `state.property`
- `state.education.completed`, `state.education.active`
- `state.upgrades`, `state.companies`, `state.employees`, `state.investors`
- `state.family`, `state.taxes`, `state.achievements`
- `state.trades`, `state.portfolio`, `state.coins`

`Storage.sanitizeState` ограничивает формат и диапазоны при чтении локального save, но это не серверная защита: пользователь контролирует localStorage и JavaScript runtime. Следовательно, нельзя считать `state.player.balance`, покупки, XP или прогресс доказанными сервером. Полный JSONB save не должен быть источником истины для денег/активов/покупок после включения облачной игры.

## 3. Проверенные политики и grants

RLS включён на существующих таблицах. Проверенные политики:
- `aurum_wallets`: authenticated SELECT только своей строки.
- `aurum_positions`: authenticated SELECT только своих позиций.
- `aurum_asset_positions`: authenticated SELECT только своих позиций.
- `aurum_game_saves`: authenticated SELECT/INSERT/UPDATE только своей строки.
- `aurum_profiles`: публичный SELECT; INSERT/UPDATE только своей строки.
- публичные справочники/ленты рынка имеют SELECT-политики.

У `aurum_wallets`, `aurum_positions`, `aurum_asset_positions` нет пользовательских INSERT/UPDATE-политик в проверенном наборе, поэтому прямые записи блокируются RLS несмотря на более широкие SQL table grants.

Важно: `aurum_game_saves` разрешает владельцу полностью менять собственный JSONB. Это допустимо только для некритичного состояния/снимков UI; никогда не использовать JSONB save как канонический баланс, подтверждение покупки или право собственности.

## 4. Найденные уязвимые RPC и выполненное исправление

До исправления роли authenticated были доступны:
1. `public.aurum_adjust_wallet(p_delta, p_reason, p_request_id)` — принимала произвольный положительный/отрицательный delta; private-реализация ограничивала размер и reason, но не происхождение награды.
2. `public.aurum_get_wallet(p_initial_cash)` — позволяла клиенту выбрать начальный баланс при первом создании кошелька.
3. `public.aurum_import_legacy_positions(p_positions)` — принимала клиентский JSON с количествами активов; одноразовость не делает локальные данные достоверными.
4. `public.aurum_tick_builtin_assets()` — позволяла авторизованным игрокам запускать рыночный tick.

Миграции применены к Supabase и добавлены в репозиторий:
- `20261218000100_harden_aurum_wallet_rpc.sql` — отозван EXECUTE у authenticated/anon/PUBLIC для опасных public/private функций; параметризованный wallet initializer отключён; `public.aurum_get_wallet()` сохранён как SECURITY DEFINER с фиксированным стартовым балансом 2 000 и пустым search_path.
- `20261218000200_secure_market_tick_service_entrypoint.sql` — public market tick wrapper переведён в SECURITY DEFINER для вызова доверенным сервисом; права authenticated/anon на вызов по-прежнему отозваны.

Проверка после первой миграции: для отключённых функций `has_function_privilege('authenticated', ..., 'EXECUTE') = false`; для no-arg `public.aurum_get_wallet()` authenticated EXECUTE остаётся true. Отдельно проверено, что служебная роль сохраняет доступ к public market tick entrypoint.

## 5. Данные и регистрация

На момент аудита: `auth.users` — 3, `aurum_profiles` — 2, `aurum_wallets` — 2, `aurum_game_saves` — 2. Auth-триггер `on_cripto_user_created` создаёт `profiles` и `wallets`, но не создаёт AURUM-профиль/кошелёк/save. Это нужно согласовать в следующей миграции с сохранением текущих пользователей.

## 6. Что ещё требует реализации

- Supabase Auth в клиенте отсутствует. Нужно заменить локальный псевдо-аккаунт реальной Auth-сессией, не ломая UI профиля.
- Серверная экономика AURUM ещё не реализована. Нельзя просто загружать клиентский JSONB и считать его правдой.
- Требуются authoritative RPC для каждого типа денежного события/покупки, где цена и награда берутся из серверного каталога/таблицы, а не из параметров браузера.
- Требуется модель облачного сохранения с разделением authoritative economy и некритичного game state.
- Требуется безопасный процесс миграции существующих localStorage-сохранений. Клиентский save можно импортировать только как недоверенные данные; нельзя выдавать из него валюту/активы без отдельной политики компенсации/верификации.
- Realtime leaderboard и публичная проекция профиля должны раскрывать только whitelist-поля.
- Не проверялись вручную все бизнес-инварианты всех торговых RPC и фактический список PostgREST exposed schemas; необходим отдельный тестовый проход до запуска multiplayer.

## 7. Следующий технический этап

Следующий этап — спроектировать и реализовать облачный профиль AURUM:
1. Supabase Auth и связка auth.uid() с существующим игровым профилем.
2. Публичная таблица leaderboard с whitelist-полями (username, net_worth, level).
3. Приватная запись состояния игрока.
4. Нормализованные таблицы недвижимости, имущества, образования и прогресса по фактическим каталогам AURUM.
5. Серверные RPC для покупок по catalog ID, с ценой на стороне БД, проверкой баланса, уникальности, идемпотентностью и транзакционностью.
6. Только после этого — клиентская синхронизация и Realtime.

Не переносить в облако PIN/hash, не использовать `service_role` в браузере и не принимать от клиента произвольные суммы баланса.
