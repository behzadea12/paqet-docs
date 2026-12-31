# REST API

Everything the web UI does goes through the JSON API under `/api/v1`.

## Authentication

| Client | How |
|---|---|
| Browser | `POST /api/v1/auth/login` → `paqet_session` cookie. Unsafe methods also need `X-CSRF-Token`. |
| Scripts | `Authorization: Bearer pqp_…` (an API token). No cookie, no CSRF. |

Create tokens in **Settings → Security → API tokens** or `POST /api/v1/tokens {name, scopes[], expires_in_days}`. The secret is returned once; only its SHA-256 is stored. Revoke with `DELETE /api/v1/tokens/ID`.

## Scopes

| Scope | Allows |
|---|---|
| `system:read` | version, system stats |
| `stats:read` | traffic statistics, link quality |
| `tunnels:read` | list tunnels, status, logs, core versions, schemas |
| `tunnels:config` | read configs (contain keys), validate |
| `tunnels:create` / `tunnels:edit` / `tunnels:delete` | change tunnels |
| `tunnels:action` | start / stop / restart, tunnel test |
| `nodes:read` / `nodes:write` | nodes |
| `proxy:read` / `proxy:write` | reverse proxy |
| `system:update` | updates, core versions, firewall page |
| `settings:write` | alerts |
| `system:backup` | backups (contain every secret) |
| `admins:read` / `admins:write` / `audit:read` | admins, audit log |

A token is checked against **both** its scopes and its owner's current role.

## Conventions

- JSON in and out; unknown fields are rejected (`400 bad_request`).
- Errors: `{"error":{"code","message","issues"}}`. Invalid config → 422 with `issues`, not found → 404, exists → 409, missing core binary → 409 `core_binary_missing`, systemctl / node errors → 502 with the real message.
- `{prefix}` is empty for the panel host and `/nodes/ID` for a node: `/api/v1/tunnels` vs `/api/v1/nodes/3/tunnels`.

## Main endpoints

| Method & path | Permission |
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
| `POST /updates/node-local` `{node, reinstall}`: update a node from the panel's local `node-dist` (v0.10.32) | `system:update`, signed-in sudo admin |
| `GET/PUT /settings/panel-host` `{name}`: custom name of the panel server (v0.10.32) | `settings:write`, unscoped accounts |
| `GET /settings/port`, `POST /settings/port` `{port}`: panel listen port (v0.10.32) | `system:update`; POST: signed-in sudo admin |
| `GET /audit`, `/audit/search`, `/audit/export` | `audit:read` |

## Examples

```bash
T=pqp_xxxxxxxx; P=https://panel.example.com/api/v1
curl -s -H "Authorization: Bearer $T" $P/tunnels
curl -s -H "Authorization: Bearer $T" "$P/stats/traffic?range=24h"
curl -s -X POST -H "Authorization: Bearer $T" $P/nodes/3/tunnels/paqet/ir-fra/actions/restart
curl -s -X POST -H "Authorization: Bearer $T" -H 'Content-Type: application/json' \
  -d '{"throughput":false}' $P/tunnels/paqet/ir-fra/test
```

Create a node:

```bash
curl -s -X POST -H "Authorization: Bearer $T" -H 'Content-Type: application/json' \
  -d '{"name":"iran-1","address":"198.51.100.20:9443"}' $P/nodes
# → {node, token, expires_at, command, install_command}
```
