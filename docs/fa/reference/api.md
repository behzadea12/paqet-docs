# REST API

هر کاری که رابط وب می‌کنه از API جیسون زیر `/api/v1` رد می‌شه.

## احراز هویت

| کلاینت | روش |
|---|---|
| مرورگر | `POST /api/v1/auth/login` ← کوکی `paqet_session`. متدهای تغییردهنده هدر `X-CSRF-Token` هم می‌خوان. |
| اسکریپت | `Authorization: Bearer pqp_…` (توکن API). بدون کوکی و CSRF. |

توکن رو از **تنظیمات ← امنیت ← توکن‌های API** یا `POST /api/v1/tokens {name, scopes[], expires_in_days}` بساز. راز یه بار برگردونده می‌شه؛ فقط SHA-256 ذخیره می‌شه. باطل کردن: `DELETE /api/v1/tokens/ID`.

## دسترسی‌ها (scope)

| scope | اجازه |
|---|---|
| `system:read` | نسخه، آمار سیستم |
| `stats:read` | آمار ترافیک، کیفیت لینک |
| `tunnels:read` | لیست تانل‌ها، وضعیت، لاگ، نسخه‌های هسته، اسکیما |
| `tunnels:config` | خوندن کانفیگ (کلید داره)، اعتبارسنجی |
| `tunnels:create` / `tunnels:edit` / `tunnels:delete` | تغییر تانل‌ها |
| `tunnels:action` | شروع / توقف / ری‌استارت، تست تانل |
| `nodes:read` / `nodes:write` | نودها |
| `proxy:read` / `proxy:write` | ریورس پروکسی |
| `system:update` | آپدیت، نسخه‌های هسته، صفحه‌ی فایروال |
| `settings:write` | هشدارها |
| `system:backup` | بکاپ (همه‌ی رازها رو داره) |
| `admins:read` / `admins:write` / `audit:read` | ادمین‌ها، لاگ ممیزی |

هر توکن **هم** با scopeهای خودش **هم** با نقش فعلی صاحبش چک می‌شه.

## قراردادها

- ورودی و خروجی JSON؛ فیلد ناشناخته رد می‌شه (`400 bad_request`).
- خطاها: `{"error":{"code","message","issues"}}`. کانفیگ نامعتبر ← 422 با `issues`، پیدا نشد ← 404، وجود داره ← 409، باینری هسته نیست ← 409 `core_binary_missing`، خطای systemctl / نود ← 502 با پیام واقعی.
- `{prefix}` برای سرور پنل خالیه و برای نود `/nodes/ID`: `/api/v1/tunnels` در برابر `/api/v1/nodes/3/tunnels`.

## مسیرهای اصلی

| متد و مسیر | دسترسی |
|---|---|
| `GET /version`, `GET /system/stats` | `system:read` |
| `GET {prefix}/cores`, `GET {prefix}/cores/CORE/schema` | `tunnels:read` |
| `POST {prefix}/cores/CORE/validate` | `tunnels:config` |
| `GET {prefix}/cores/CORE/templates`, `POST …/templates/ID/render` | `tunnels:create` |
| `GET/POST {prefix}/tunnels` | read / create |
| `GET/DELETE {prefix}/tunnels/CORE/NAME` | read / delete |
| `GET/PUT {prefix}/tunnels/CORE/NAME/config` (`raw`, `patch` or `structured`, `restart`, `dry_run`) | config / edit |
| `POST {prefix}/tunnels/CORE/NAME/actions/start` (or `stop`, `restart`) | `tunnels:action` |
| `GET {prefix}/tunnels/CORE/NAME/logs`, `…/logs/stream` (SSE), `…/diagnose` | `tunnels:read` |
| `POST {prefix}/tunnels/CORE/NAME/test` | `tunnels:action` |
| `GET/POST {prefix}/cores/CORE/versions`, `…/versions/default`, `…/versions/upload` | read / `system:update` |
| `PUT {prefix}/tunnels/CORE/NAME/version`, `…/version/rollback` | `system:update` |
| `GET/POST /nodes`, `PATCH/DELETE /nodes/ID` | `nodes:read` / `nodes:write` |
| `POST /nodes/ID/token`, `/enroll`, `/reenroll`, `/check`, `/api-key` | `nodes:write` (`check`: read) |
| `POST /paired-tunnels` | `tunnels:create` |
| `GET/POST /groups`, `GET/PUT/DELETE /groups/ID`, `POST /groups/ID/switch`, `GET /groups/ID/events` | `tunnels:*` |
| `GET /stats`, `GET /stats/traffic`, `GET /links?hours=N` | `stats:read` |
| `GET/PUT /settings/alerts`, `POST /settings/alerts/test` | `settings:write` |
| `POST /backup` | `system:backup` |
| `GET /updates`, `POST /updates/core`, `POST /updates/panel` | `system:update` |
| `POST /updates/node-local` `{node, reinstall}`: به‌روزرسانی نود از `node-dist` محلی پنل (v0.10.32) | `system:update`، ادمین sudo واردشده |
| `GET/PUT /settings/panel-host` `{name}`: نام دلخواه سرور پنل (v0.10.32) | `settings:write`، حساب‌های بدون محدودیت |
| `GET /settings/port`، `POST /settings/port` `{port}`: پورت شنود پنل (v0.10.32) | `system:update`؛ برای POST: ادمین sudo واردشده |
| `GET /audit`, `/audit/search`, `/audit/export` | `audit:read` |


## نمونه‌ها

```bash
T=pqp_xxxxxxxx; P=https://panel.example.com/api/v1
curl -s -H "Authorization: Bearer $T" $P/tunnels
curl -s -H "Authorization: Bearer $T" "$P/stats/traffic?range=24h"
curl -s -X POST -H "Authorization: Bearer $T" $P/nodes/3/tunnels/paqet/ir-fra/actions/restart
curl -s -X POST -H "Authorization: Bearer $T" -H 'Content-Type: application/json' \
  -d '{"throughput":false}' $P/tunnels/paqet/ir-fra/test
```

ساخت نود:

```bash
curl -s -X POST -H "Authorization: Bearer $T" -H 'Content-Type: application/json' \
  -d '{"name":"iran-1","address":"198.51.100.20:9443"}' $P/nodes
# → {node, token, expires_at, command, install_command}
```
