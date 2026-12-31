# Concepts

| Term | Meaning |
|---|---|
| **Panel host** | The server running `paqet-panel`. It also manages its own tunnels directly, no agent needed. In forms it is "This panel host" (node `0` in the API). |
| **Node** | Any other server running the `paqet-node` agent, enrolled into the panel. |
| **Core** | A tunnel program (paqet, gost3, gost2, waterwall, backpack, rakhsh, wattun, ctunnel, rathole). |
| **Tunnel** | One config file plus one systemd unit of one core on one server. A tunnel exists exactly when its config file exists. |
| **Pair** | The two sides of one link (usually Iran client + foreign server) managed as one object. |
| **Direct / reverse** | Who opens the connection. Direct: Iran dials abroad. Reverse: the foreign server dials Iran. |
| **Template** | A ready layout (for example "Iran client → foreign server") that renders one or both sides with fresh keys. |
| **Fallback group** | Several tunnels behind one entry port; the panel keeps the entry on the healthiest one. |
| **Join token** | A one-hour, single-use secret (`pqn1.…`) that proves a new node belongs to this panel during enrollment. |
| **Enroll** | The handshake where the panel issues the node its mTLS certificate. |
| **Core version** | Each server keeps many versions of each core under `/opt/paqet/cores/<core>/<version>/`. A default per core, an override per tunnel. |

## Tunnel names and files

Names match `^[a-z0-9][a-z0-9_-]{0,31}$`, unique per core. They become file and unit names:

| Core | Config | Unit |
|---|---|---|
| paqet | `/etc/paqet/NAME.yaml` | `paqet@NAME.service` (or the existing `paqet-NAME.service`) |
| gost3 | `/etc/gost3/NAME.yaml` | `gost3@NAME.service` |
| gost2 | `/etc/gost2/NAME.json` | `gost2@NAME.service` |
| waterwall | `/etc/waterwall-tunnels/NAME.json` | `waterwall@NAME.service` |
| backpack | `/etc/backpack-tunnels/NAME.toml` | `backpack-NAME.service` |
| rakhsh | `/etc/rakhsh-tunnels/NAME.toml` | `rakhsh-NAME.service` |
| wattun | `/etc/wattun-tunnels/NAME.yaml` | `wattun@NAME.service` |
| ctunnel | `/etc/ctunnel-tunnels/NAME` (KEY="value") | `ctunnel-engine@NAME.service` |
| rathole | `/etc/rathole-tunnels/NAME.toml` | `rathole@NAME.service` |

**Start** = `systemctl enable --now` (survives reboot), **Stop** = `disable --now`.

## Roles and permissions

Admins have a role: **sudo** (everything), **admin** (daily work) or **viewer** (read only). Permissions such as `tunnels:edit` or `nodes:write` decide what each role and each API token can do; see [API](/en/reference/api#scopes).

## Why reverse?

Between Iran and foreign servers a direct TCP flow is often cut after the first 10 to 20 KB: the handshake passes, real traffic does not. Flows opened **from abroad towards Iran** pass far more reliably. That is why carrier pairs start in reverse. Details in [Pairs](/en/guide/pairs).
