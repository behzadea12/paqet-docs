# Tools, audit log and firewall

## Tools

Utility pages: network info of each server, port checks and helpers used by the forms.

## Audit log

**Tools → Audit log** records every change: who, when, from which address, what (for example `node.enroll`, `core.update`, `tunnel.edit` with target `node:3/paqet/fra`), and whether it worked. Filter by user, action, target, text, result and date; export CSV. Needs `audit:read`.

## Firewall

**Tools → Firewall** (`system:update`) shows the **live paqet-* iptables rules** on each server and who keeps them:

| Owner | Meaning |
|---|---|
| tunnel (managed) | A rule a panel tunnel needs. |
| hand-made | Named in its comment; the tunnel may not exist. |
| core | Kept by the paqet core's own scripts; read only here. |
| unknown | No owner found. |

Rules **no tunnel keeps** can be removed. The page shows the exact commands the root helper will run. After removing, check SSH, the panel and the tunnels, then **confirm**; if you don't confirm in time (or the panel loses contact) the rules are **put back automatically**. Other rules (docker, xray, SSH…) are only counted, never touched.

::: tip
Rules a raw paqet tunnel needs (NOTRACK, RST drop) are added by you or the core's scripts as root. The panel never adds rules on its own.
:::
