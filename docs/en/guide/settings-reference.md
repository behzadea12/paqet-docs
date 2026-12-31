# Settings, tab by tab

Built from the panel's own settings screens (v0.10.46). For each tab: the cards in the order they appear, and for each card every field or option with the help text the panel shows under it. A tab or card is visible only with the permission shown. Values kept in panel.yaml are in the [panel.yaml reference](../reference/config); roles are explained in [Settings](./settings).


## General (`?tab=general`)

Account, build and panel behaviour


### Panel behaviour (schedules, updates, backup copies)

Times are server-local. The update window updates the panel only (tunnels keep running).

| Field | What it does |
|---|---|
| Daily report (hour, server time) | Hour of the day (0–23, server time) when the daily report is sent to the alert channels. Off by default. |
| Automatic panel update (hour, server time) | Hour of the day (0–23, server time) when the panel updates itself. Off by default. Running tunnels are not stopped by the panel update. |
| Reports and probes | Times are server-local. The daily report goes to the alert channels; the quality probe measures every link on this schedule. |
| Quality probe every | Minutes between quality probes of every link. 0 turns the probe off; otherwise 5–1440. Off by default. |
| Automatic updates | Section for the hour of the automatic panel update, and whether that window also updates cores. |
| Window also updates cores (opt-in) | Installs the latest core, then restarts running tunnels one at a time with a health check; the first failure is rolled back and the rollout stops. Pinned tunnels are skipped. |
| Core release source id (empty = default) | Release source used when the update window installs cores. Empty uses the default source. |
| Run update window now | Runs the update window immediately, after a confirmation. If core updates are on, running tunnels restart one by one. |
| Backup copies | Each backup is also copied to these places. |
| Copy backups to directory (second disk) | A directory on this server, for example on a second disk, where each backup is also copied. |
| Copy over SFTP | Also copies each backup to an SFTP server. |

### Panel health

Checked every 30 minutes by default; warnings go to the alert channels (Telegram, webhook, notifications).

| Field | What it does |
|---|---|
| Disk (data directory) | Free space on the disk that holds the data directory. |
| Database | Size of the panel database and its WAL file. |
| Data directory | Size and file count of the data directory, and the space used by backups. |
| counted up to 20,000 files | Shown when the file count stopped at 20,000, so the size is a lower bound. |
| HTTPS certificate | Expiry of the panel HTTPS certificate. If the panel does not serve HTTPS itself, it says so. |

### Public status page

A read-only page without login that only says whether each tunnel is up or down. No addresses, ports, servers or configurations are shown.

Requests are limited per visitor and the data is at most a few minutes old.

| Field | What it does |
|---|---|
| Enable the public status page | Turns the public status page on or off. Off by default. |
| Only with the secret link | The plain /status address answers "not found"; only the long link below works. |
| Show tunnel names | Off: tunnels are numbered unless you give them a label. |
| Page title | Title shown on the public page. The placeholder is "Service status". |
| Page language | Language of the public status page: Persian or English. |
| Persian | Shows the public status page in Persian. |
| English | Shows the public status page in English. |
| New link | Makes a new secret link. The current link stops working at once. |
| All tunnels | Includes or leaves out every tunnel on the public page. |
| Tunnel | The tunnel this row is about. |
| Label | Public label shown instead of the tunnel name when names are hidden. |
| Now | Current state of that tunnel: up, down, unstable, unknown or maintenance. |

### Panel server name (v0.10.32)

Permission: `settings:write`. Not shown to accounts limited to some nodes or tunnels. See [Settings](./settings#panel-server-name-v0-10-32).

Give this panel server a custom name (for example eu-panel). It appears with a Panel badge instead of "This server". Leave blank for the default label.

| Field | What it does |
|---|---|
| Custom name | Up to 64 characters. |
| Preview | Shows the name with the blue Panel badge, or the default label when empty. |
| Save | Saves the custom name. |
| Reset to default | Clears the custom name. |

### Panel listen port (v0.10.32)

Permission: `system:update` (signed-in sudo admin). Not shown to accounts limited to some nodes or tunnels. See [Settings](./settings#panel-listen-port-v0-10-32).

Change the TCP port this panel listens on. The root helper backs up panel.yaml, restarts only the panel service, verifies /healthz, and rolls back automatically on failure. Running tunnels are not touched.

| Field | What it does |
|---|---|
| Current listen address | With an HTTPS badge when TLS is on. |
| Warning | Make sure the new port is open in your server firewall before applying. If you lose access, run paqet-panel in SSH to change or restore the port. |
| New port (1–65535) | The TCP port to switch the panel to. |
| Change port | Asks for confirmation first. |

## Telegram (`?tab=telegram`)

Telegram bot, alerts and backups sent to Telegram. Options that need the bot stay greyed out while it is off.

Permission: `settings:write`


### Telegram alerts

Send a Telegram message when a tunnel goes down, fallback activates or a node goes offline. The bot token is stored encrypted.

| Field | What it does |
|---|---|
| Alerts enabled | Turns Telegram alerts on or off. |
| Bot token | Token of the Telegram bot, stored encrypted. Leave empty to keep a token that is already stored. |
| Chat ID | Private chat ID the bot can message. Group and channel ids are refused (v0.10.13). |
| Telegram API base URL | Leave empty for https://api.telegram.org (set a mirror if Telegram is blocked). |
| Send test message | Sends a test message so you can check the bot token and chat. |

### Telegram bot (redesigned in v0.10.13)

The bot uses the alert bot token and asks Telegram for new messages (outbound only). Each Telegram account is linked to one panel account and gets exactly that account's permissions and access scope. Every read and change goes through the same checks, reconfirm rule and audit log as the web panel; the audit log names the actor as `NAME (telegram ID)`.

- **Private chats only**: messages and buttons from groups and channels are ignored without a reply, and nothing is sent to groups.
- **Linking**: **Settings → Security** (or **Telegram**) makes a one-time code, valid for 10 minutes, with a `t.me` link. Links do not expire; the account can unlink itself and a sudo admin can revoke any link. Five wrong codes lock a Telegram account for an hour.
- **Menu**: a reply keyboard with eight sections (Dashboard, Tunnels, Servers, Tests, Alerts, Backups, Admins, Settings), shown by the account's permissions, plus buttons inside the messages. Tunnel actions that change something ask for confirmation; start / stop / restart have a 30-second undo; delete asks to type the name back, and the two-factor code when reconfirm is on. Logs shown in the bot mask addresses and long tokens.
- **Language**: the bot uses the account's web panel language (all 8 languages).
- **Alerts** go to every linked account that may see the event, in its language, with mute options (1 hour, or one tunnel until it recovers). A daily digest is sent at the time set here; each account can turn it off.
- The old extra chat list and allowed users list are gone.

| Field | What it does |
|---|---|
| Telegram bot | Turns the bot on or off. |
| Allow changes from Telegram | Off by default. While off, the bot only shows information. Confirm buttons work only for the account that got them, once, and expire after 2 minutes. |
| Daily digest time | `HH:MM` in panel server time; empty means no digest. |
| Bot username | Shown for the link. |
| Linked accounts | Which Telegram account is linked to which panel account, with revoke. |

### Backups to Telegram

Scheduled backups are off: turn them on under Backups to send them to Telegram

| Field | What it does |
|---|---|
| Send to Telegram | Uploads each archive to the alert chat. Only for encrypted backups. |
| Scheduled backups must be encrypted with a saved passphrase | Message shown when the sending switch is unavailable (when scheduled-backup encryption is off or no encryption passphrase is stored). |
| Backups | Link shown when scheduled backups are not encrypted or no encryption passphrase is stored. The sending switch is unavailable until both are set. Clicking this link opens Settings → Backups (`/settings?tab=backups`), where you enable encryption and store the passphrase. |

## Notifications (`?tab=notifications`)

Alerts via Telegram and webhook

Permission: `settings:write`


### Panel health alerts

An alert is sent when a check gets worse, again after the repeat time while it stays bad, and once when it is back to normal.

| Field | What it does |
|---|---|
| Send alerts for panel health and the certificate | Turns alerts for panel health and the HTTPS certificate on or off. On by default. |
| Disk warning below (% free) | Warning when free disk space falls below this percentage. Default 15. Range 0–90. |
| Disk critical below (% free) | Critical when free disk space falls below this percentage. Default 5. It cannot be above the warning percentage. |
| Database warning above (MiB, with WAL) | Warning when the database plus its WAL is larger than this size. Default 1024 MiB. |
| Certificate warning (days before expiry) | Warning this many days before the HTTPS certificate expires. Default 14. |
| Certificate critical (days before expiry) | Critical this many days before the HTTPS certificate expires. Default 3. |
| Repeat a still-open alert after (hours) | If a problem is still open, the alert is sent again after this many hours. Default 24. Range 1–168. |
| Check every (minutes) | How often panel health is checked. Default 30. Range 5–1440. |

## Security (`?tab=security`)

Two-factor, passkeys, sessions and API tokens


### Two-factor authentication (TOTP)

Two-factor disabled.

Unavailable: the panel has no secret key configured.

Scan this QR code with your authenticator app, or enter the key below, then type the current code.

| Field | What it does |
|---|---|
| Current password | Your current password, required before two-factor can be set up. |
| Set up two-factor | Starts two-factor setup and shows the QR code and key. |
| Authenticator code | The 6-digit code from the authenticator app, or a recovery code. |
| Verify and enable | Checks the code and turns two-factor on. |
| New recovery codes | Replaces the recovery codes. Each code works once, and they are shown only then. |
| Disable two-factor | Turns two-factor off. Asks for your password. |

### Security policy

| Field | What it does |
|---|---|
| Require two-factor for every admin | Admins without two-factor can only enroll until they do. You must have it enabled yourself. |

### Security keys (WebAuthn)

Use a hardware key or passkey instead of a 2FA code. Needs the panel opened by its domain over HTTPS.

| Field | What it does |
|---|---|
| Name for this key | A name so you can recognize this security key later. |
| Security key added | Confirmation shown after a security key is registered. |
| Add security key | Registers a hardware key or passkey for this account. |

### API tokens

Scoped tokens for the public API (Authorization: Bearer). Effective permissions never exceed your role.

No API tokens yet.

| Field | What it does |
|---|---|
| Token name | A name for the API token. |
| Scopes | Permissions the token may use. They never exceed your role. |
| Expires | When the token expires, or that it never expires. |
| Last used | When the token was last used. |
| Revoke | Deletes the token so it can no longer be used. |
| Expires in (days) | 0 = never |
| Allowed IPs (optional) | IPs or CIDRs separated by space; empty = any |
| Create token | Creates the token. Copy it now; it is not shown again. |

## Admins (`?tab=admins`)

Administrators, roles and access

Permission: `admins:read`


### Admins

Panel administrator accounts.

You do not have permission for this.

Two-factor removed.

| Field | What it does |
|---|---|
| Admins | The list of panel administrator accounts. |
| Disable | Disables the account so it cannot sign in. The same control can enable it again. |
| New admin | The new administrator can sign in immediately. |
| Username | Login name of the administrator. |
| Role | Role of the administrator. |
| Status | Whether the account is enabled or disabled. |
| Last login | When the administrator last signed in. |
| Sessions | Number of signed-in sessions of this administrator. |
| Created | When the administrator account was created. |
| Change role | Changing the role signs &#123;&#123;username&#125;&#125; out everywhere. |
| Custom role &amp; scope | Gives the account a custom role and limits it to selected nodes or tunnels. |
| Sessions | Opens this administrator's sessions, where a session can be signed out. |
| Reset password | Set a new password for &#123;&#123;username&#125;&#125;. Their sessions will be revoked. |
| Reset two-factor | Removes two-factor from the administrator and signs out their sessions. |
| Delete administrator? | Asks before the administrator is removed permanently. |

## Updates (`?tab=updates`)

Panel, node and core updates

Permission: `system:update`


### Updates

No release repository configured (updates section of panel.yaml).

Each update downloads the release asset, checks it against SHA256SUMS (and its signature when a public key is configured), runs the new binary's version check, swaps it in atomically, restarts the tunnels that were running and checks them. If anything fails the previous binary is restored automatically. Every attempt is in the audit log.

Update the paqet core on every server and the panel itself, only from your own release repositories.

Self-update needs the panel to run as the systemd service installed by install.sh.

No release found in the configured repository yet; press "Check now" again later.

Already up to date, nothing to install.

Node is offline; it can be updated when it reconnects.

Update paqet-node on this node first: its agent is too old to report the CPU architecture.

| Field | What it does |
|---|---|
| signed releases only | Shown when a public key is configured, so only signed releases are accepted. |
| Latest: | The latest release found in the configured repository. |
| Release notes | Notes published with that release. |
| Update failed; the previous version was restored | The update failed and the previous version was put back. |
| Update failed | The update failed. |
| Update on all servers | Updates the core on the panel server and every node. |
| Server | The server this row is about. |
| Current | Version currently installed on that server. |
| Arch | CPU architecture of that server. |
| Status / last result | Current status or the result of the last update. |
| This panel host | The server that runs the panel. |
| not installed | The core is not installed on that server. |
| up to date | The installed version is the latest release. |
| newer than the release | This server runs a newer (custom or pre-release) build than the latest release &#123;&#123;latest&#125;&#125; of the configured core repository; it is not downgraded. |
| update available | A newer release is available. |
| rolled back | The last update failed and the previous version was restored. |
| Update | Updates this server to the latest release. |
| Install | Installs the core on a server where it is not installed. |
| Updates | Link in the Release sources card at the bottom of this tab. Clicking it opens Settings → Updates (`/settings?tab=updates`), where you update the panel, cores and node agents. The same name is the Settings tab label. |
| Check now | Looks again for a newer release. |
| Panel | The panel's own update. |
| Node agents | The agent on each node is updated to the panel's release. |
| Update agent | Updates the agent on this node to the panel's release. |
| Update from panel (version) | v0.10.32: sends the panel's own version to this node from the panel's local files in `/opt/paqet-panel/node-dist`, without GitHub. Disabled when the node is offline, already up to date, or the files for its architecture are missing. |
| Release install | Read-only status card that appears after you confirm an update of the panel or a node agent (from the release or from the panel's local files). It refreshes every 3 seconds while the install is queued or running, and shows queued, installing, installed, rolled back or failed, the old and new versions, the current step, messages and the log. If the server is restarting, it says it is waiting for the server. |
| Upload a release file | Installs from a release file you upload, instead of downloading it. |
| Installed: | The version installed now. |
| latest release: | The latest release available. |

## Backups (`?tab=backups`)

Database backups and restores

Permission: `system:backup`


### Backup

Download the database, panel.yaml, PKI and tunnel configs as a tar.gz.

Restore with: sudo paqet-panel restore -in backup.tar.gz (panel stopped).

| Field | What it does |
|---|---|
| Include node configs | Also includes the tunnel configs stored on the nodes. |
| Encryption passphrase | Optional. Encrypts the archive with AES-256-GCM (scrypt key). Keep it safe – it cannot be recovered. |
| Download | Downloads the backup archive. |

### Scheduled backups

At least 8 characters. Leave empty to keep the stored one. Without it the archives cannot be restored.

No stored backups.

| Field | What it does |
|---|---|
| Run backups automatically | Turns scheduled backups on or off. |
| Every (hours) | Hours between scheduled backups, 1–168. Default 24. |
| Keep (archives) | How many scheduled archives to keep, 1–100. Older ones are deleted. Default 7. |
| Include node configs | Also includes the tunnel configs stored on the nodes. |
| Encrypt archives | Encrypts scheduled archives with the passphrase below. |
| Encryption passphrase | Optional. Encrypts the archive with AES-256-GCM (scrypt key). Keep it safe – it cannot be recovered. |
| Sending backups to Telegram moved to the Telegram tab | Note that sending backups to Telegram is set on the Telegram tab. |
| Telegram | Whether scheduled backups are also sent to Telegram. This is set on the Telegram tab. |
| Last run | When the scheduled backup last ran. |
| Next run | When the next scheduled backup will run. |
| Back up now | Runs a scheduled-style backup immediately. |
| encrypted | Badge on a stored archive that is encrypted. |
| File | File name of the stored archive. |
| Size | Size of the stored archive. |
| Created | When the stored archive was created. |
| Download | Downloads the backup archive. |

### Selective restore

Restore only part of a backup. Configs are written; running tunnels are not restarted. Admins: password and role only (no 2FA); your own account is skipped.

| Field | What it does |
|---|---|
| Restore | Restores the selected part of the backup. |
| Type RESTORE-2FA to confirm | Type RESTORE-2FA to also restore two-factor secrets and security keys. This only works on the same panel. |
| Backup passphrase | Passphrase of an encrypted backup, needed to restore it. |

## Snapshots (`?tab=snapshots`)

Automatic snapshots before major changes

Permission: `system:read`


### Snapshots

Automatic backups taken before every major change. Restore goes back to that state (the current state is snapshotted first).

Removes snapshots identical to the previous one of the same server (same tunnels and settings).

No snapshots yet.

| Field | What it does |
|---|---|
| Restore | Puts tunnel configs and settings back to this snapshot. The current state is snapshotted first. |
| Snapshots | The list of automatic snapshots. |
| Delete duplicates | Removes snapshots that are identical to the previous snapshot of the same server. |
| Select all | Selects every snapshot, so several can be deleted together. |
| Delete | Deletes the selected snapshot. |
| Retention | How many snapshots are kept, and for how long. |
| Keep at most | Maximum number of snapshots to keep, 1–1000. Default 50. |
| Days to keep | How many days a snapshot is kept, 1–3650. Default 30. |
| Save | Saves the snapshot retention. |

## Data retention (`?tab=retention`)

How long statistics history is kept

Permission: `stats:read`


### Data retention

| Field | What it does |
|---|---|
| Raw (hours) | How many hours of raw, one-minute statistics are kept, 1–744. Default 48. |
| Hourly (days) | How many days of hourly statistics are kept, 1–3650. Default 90. |
| Daily (days) | How many days of daily statistics are kept, 1–7300. Default 730. |
| Save | Saves the statistics retention. Changing it needs the settings write permission. |

## Theme (`?tab=theme`)

Appearance and language


### Mode

Every timestamp in the panel is shown in this zone and labelled with it.

Unknown zone; using the browser zone.

| Field | What it does |
|---|---|
| Light | Always use the light appearance. |
| Dark | Always use the dark appearance. |
| System | Follow the light or dark setting of this browser. |
| Style | Overall layout feel: density and roundness. |
| Base color | Neutral foundation for backgrounds, borders and muted surfaces. |
| Theme color | Primary accent layered on top of the base color. |
| Border radius | Adjust the roundness of UI elements. |
| Date display | Show dates in Gregorian, Jalali (Persian), or follow the language (Persian shows both). |
| Follow language | Use the calendar that matches the interface language. |
| Gregorian | Always show Gregorian dates. |
| Jalali | Always show Jalali dates. |
| Digits | Persian shows ۰–۹ by default; addresses, ports, ids and versions always stay Latin. |
| Language default | Use the digits of the interface language. |
| Always Latin (123) | Always show Latin digits. |
| Language | Language of the panel interface. |
| Time zone | Every timestamp in the panel is shown in this zone and labelled with it. |
| This browser | Use the time zone of this browser. |
| Tehran | Use the Tehran time zone. |
| Other (IANA name) | Use another time zone, entered as an IANA name. |
| Now | The current time in the selected zone, so you can check it. |
| Chart view | Default chart style for statistics. |
| Bars | Show statistics charts as bars. |
| Area | Show statistics charts as an area. |
| Reset to defaults | Restore all appearance settings to their default values. |
| Reset | The button that restores the appearance defaults. |
| Live preview | See how your settings look in real time. |
| Dashboard preview | A sample dashboard card in the preview. |
| Sample input | A sample field in the preview. |
| Primary button | A sample primary button in the preview. |
| Secondary | A sample secondary button in the preview. |
| Show config keys | Show the config file key next to each form field (for advanced users). Off by default (v0.10.12). |
