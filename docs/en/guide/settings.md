# Settings

**Settings** is the last sidebar item. Its tabs (shown by permission):

| Tab | What's there |
|---|---|
| **General** | Panel name, time zone and schedule of the daily report and quality probe, defaults. Since v0.10.32 also **Panel server name** and **Panel listen port** (see below). |
| **Telegram** | Bot token and alert chat id, **Send test**, which events to send, backups to Telegram, and the Telegram bot: on/off, **Allow changes from Telegram**, daily digest time, the bot username, and the linked accounts with revoke (v0.10.13). Messages go to `api.telegram.org` or a mirror you set. The alert chat must be a private chat; group and channel ids are refused. |
| **Notifications** | Other alert channels (webhook), muting rules. |
| **Security** | Your password, two-factor (TOTP), security keys, **API tokens**, and (sudo) the policy that requires 2FA for everyone. |
| **Admins** | Admins and roles: create, disable, reset password, reset 2FA, limit an admin to some nodes or tunnels. |
| **Updates** | Panel and agent updates, one row per core with default version, release sources. See [Update](/en/install/update). |
| **Backups** | Download now, scheduled backups, encryption, restore. |
| **Snapshots** | Automatic snapshots before big changes; restore. |
| **Retention** | How long traffic, link and health data are kept. |
| **Theme** | Light / dark and colors. |

## Panel server name (v0.10.32)

The **Panel server name** card in **Settings → General** gives the panel's own server a custom display name. The name is shown with a small blue **Panel** badge wherever the panel server is listed: the dashboard, tunnels, the nodes and servers lists, Updates, Statistics, the reverse proxy pages and the Tester. Drop-downs and other plain-text places show `<name> (Panel)`. The card shows a preview.

- Up to 64 characters; control characters are refused. Spaces at the start and end are removed.
- Leave it empty, or press **Reset to default**, to show the default label again.
- Needs `settings:write`. Accounts limited to some nodes or tunnels do not see the card.

## Panel listen port (v0.10.32)

The **Panel listen port** card in **Settings → General** shows the current listen address (with an HTTPS badge when TLS is on) and changes the panel's port:

1. Open the new port in the server firewall first. The panel does not change firewall rules, and the card warns about this.
2. Enter the **New port (1–65535)** and press **Change port**, then confirm. The dialog says the panel restarts and moves from the old port to the new one; tunnels keep running.
3. The root helper checks the port again, backs up `panel.yaml`, writes the new port (the listen address stays the same), and for a port below 1024 adds `CAP_NET_BIND_SERVICE` to the panel service. It restarts **only** the panel, checks `/healthz` on the new port for up to 15 seconds, and if the panel does not answer, puts the old `panel.yaml` back and restarts the panel on the old port.
4. The browser waits for the new port and then opens the same page there. A link **Open new address** is shown meanwhile. If the new port does not answer in time, the card says so; check the firewall, or the change may have been rolled back.

- A port that is already in use, the current port, a port outside 1–65535, or a change while another port change or release install is queued is refused with a message.
- If the last change was rolled back, the card shows the reason. Since v0.10.33 a change that failed without a rollback is shown as **Last port change failed** with its reason.
- Since v0.10.33, after a timeout **Try again** resets the card so it reads the current port again.
- Since v0.10.33, if the panel is opened through a reverse proxy (the port in the browser differs from the panel listen port), the card does not try to move the browser to the new port. It says the panel appears to be behind a reverse proxy and reminds you to update the reverse proxy upstream to the new port.
- Since v0.10.33 the health check after a port change detects TLS and ACME certificates correctly and works when the panel listens on a non-loopback address; IPv6 addresses are shown with one pair of brackets.
- If the root helper is not available, the card says so and the fields stay disabled. Change the port with the `paqet-panel` menu over SSH instead.
- Only a signed-in sudo admin without a node or tunnel limit can change the port; API tokens cannot. If the security setting asks for it, the password (and 2FA code) is confirmed first.
- Nodes keep their enrollment; the panel reaches nodes by outgoing connections, so changing the panel port does not affect them.

## API tokens

Create them under **Settings → Security → API tokens**: name, scopes (only scopes your role holds), expiry (0 = never, up to 3650 days). The secret (`pqp_…`) is shown **once**. Every request is checked against both the token's scopes and the owner's current role, so demoting the owner narrows the token immediately. See [API](/en/reference/api).

## Roles

| Role | Can |
|---|---|
| `sudo` | Everything, including admins, updates, backups, firewall. |
| `admin` | Daily work on tunnels, nodes (read), proxy (read), stats. |
| `viewer` | Read only. |

Custom roles and per-admin scope (some nodes/tunnels only) are managed by an unrestricted sudo admin.



## Roles and permissions (from the code)

| Permission | Allows | sudo | admin | viewer |
|---|---|---|---|---|
| `system:read` | dashboard, version | ✓ | ✓ | ✓ |
| `tunnels:read` | list tunnels, status, logs | ✓ | ✓ | ✓ |
| `nodes:read` | list nodes and health | ✓ | ✓ | ✓ |
| `stats:read` | traffic statistics | ✓ | ✓ | ✓ |
| `tunnels:config` | read configs (they hold keys) | ✓ | ✓ | |
| `tunnels:create` / `edit` / `delete` / `action` | create, edit, delete, start/stop | ✓ | ✓ | |
| `proxy:read` | view the reverse proxy | ✓ | ✓ | |
| `proxy:write` | change the reverse proxy (can bind public ports) | ✓ | | |
| `nodes:write` | add, edit, delete, enroll nodes | ✓ | | |
| `admins:read` / `admins:write` | administrators | ✓ | | |
| `audit:read` | audit log | ✓ | | |
| `system:update` | update cores and the panel | ✓ | | |
| `settings:write` | alert and notification settings | ✓ | | |
| `system:backup` | download backups (hold every secret) | ✓ | | |

API token scopes are a subset of these permissions. Every card and field of every tab is listed in [Settings, tab by tab](./settings-reference).
