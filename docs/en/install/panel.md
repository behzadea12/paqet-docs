# Install the panel

Everything is done by one script, `install.sh`. It downloads the release archive for your CPU (`paqet-release-TAG-linux-ARCH.tar.xz`), checks it against `SHA256SUMS`, and installs the panel as a sandboxed service.

## Interactive management menu (`paqet-panel`)

After installing (or directly with `sudo bash install.sh --menu`), run `paqet-panel` as root to open the interactive management menu (`/usr/local/bin/paqet-panel` → `/opt/paqet-installer/install.sh --menu`).

- **Languages:** English (`en`), Chinese (`zh`), and Russian (`ru`). On first launch it asks for a language and saves it in `/etc/paqet-installer/lang` (override anytime with `--lang en|zh|ru` or from the main menu).
- **Panel submenu (10 actions):**
  1. **Install panel** (from GitHub, direct URL, or local folder/archive).
  2. **Upgrade / downgrade panel** (shows current vs target version, saves a backup in `/var/backups/paqet-installer/`, health-checks, and automatically rolls back — including DB restore on a failed downgrade).
  3. **Manage core versions** (install/remove side-by-side versions of all 9 supported cores from GitHub, direct URL, or local file).
  4. **Create admin** (interactive username, role, and password).
  5. **Domain & HTTPS certificate** (built-in ACME or existing `certbot` certificate, automatically writing a certbot renewal deploy hook).
  6. **Change panel port** (checks for busy ports before applying, keeps `CAP_NET_BIND_SERVICE` for ports under 1024, rolls back on health-check failure).
  7. **Status & logs** (service state, version, listen address, recent journal lines).
  8. **Backup & restore** (manual backup or restore from the last 5 installer backups).
  9. **Reset admin password / TOTP**.
  10. **Uninstall panel** (keeps data/tunnels by default; requires explicit confirmation before purging data or removing tunnels).

## Option A: the wizard (recommended)

```bash
curl -fsSL https://github.com/behzadea12/Paqet-Panel/releases/latest/download/install.sh | sudo bash
# or download first:
curl -fsSLo paqet-install.sh https://github.com/behzadea12/Paqet-Panel/releases/latest/download/install.sh
sudo bash paqet-install.sh
```

The wizard asks, with defaults:

1. **Role**: panel.
2. **Domain and HTTPS** or not. With a domain it checks the name resolves to this server.
3. **TLS mode**: port 443 with TLS-ALPN-01, another port with HTTP-01 on port 80, or an existing certbot certificate.
4. **Port** and **Let's Encrypt e-mail**, or loopback / a public port without a domain.
5. **Release repository** (prefilled `behzadea12/Paqet-Panel`, Enter keeps it).
6. A **summary** to confirm.

It checks free ports, disk space, systemd and GitHub access as it goes. A busy port offers **[Y]** stop that exact service, **[N]** abort, or **[P]** choose another port. On a server that already has the panel it first offers to keep the current address and TLS, so an upgrade never changes how you reach it. A log is written to `/var/log/paqet-install-YYYYMMDD-HHMMSS.log` (mode 0600, tokens redacted).

## Option B: flags (one line)

```bash
# loopback only (default): reach it with ssh -L 8480:127.0.0.1:8480
curl -fsSL https://github.com/behzadea12/Paqet-Panel/releases/latest/download/install.sh | sudo bash -s -- panel --yes

# HTTPS on 443 with Let's Encrypt
... | sudo bash -s -- panel --domain panel.example.com --email you@example.com --yes

# HTTPS on another port (certificate via HTTP-01, port 80 must be free)
... | sudo bash -s -- panel --domain panel.example.com --email you@example.com --port 8880 --yes

# plain HTTP on a public port (not recommended)
... | sudo bash -s -- panel --port 8480 --yes
```

All flags are in [install.sh flags](/en/install/flags).

## HTTPS choices

| Setup | Flags | Needs |
|---|---|---|
| Built-in ACME on 443 | `--domain D --email E` | port 443 free; uses TLS-ALPN-01 |
| Built-in ACME on another port | `--domain D --email E --port N` | **port 80 free and reachable** for the first certificate and every renewal (HTTP-01) |
| certbot certificate | `--domain D --port N` | `/etc/letsencrypt/live/D/` exists; any port, no port 80, no e-mail |
| Your own files | `tls.cert_file` / `tls.key_file` in panel.yaml | re-read on every handshake, no restart on renewal |
| Reverse proxy (nginx, caddy…) | keep loopback + `security.behind_proxy: true` | see below |

The built-in client has no DNS-01 (no wildcards). The domain must point at the server directly: if it is behind the Cloudflare proxy (orange cloud), ACME challenges and the panel's TLS go to Cloudflare instead. Use **DNS only** for the panel name, or use your own certificate.

## Behind a reverse proxy

```yaml
# /etc/paqet-panel/panel.yaml
security:
  behind_proxy: true
  trusted_proxies: []   # empty = loopback; add the proxy's IP/CIDR if it runs elsewhere
```

Only then does the panel read the client address from `X-Forwarded-For` / `X-Real-IP` and the scheme from `X-Forwarded-Proto`, and only from trusted proxies. Restart with `systemctl restart paqet-panel`.

## After installing

1. Create the first admin (there is no default password):

   ```bash
   sudo -u "$(stat -c %U /var/lib/paqet-panel)" /opt/paqet-panel/bin/paqet-panel admin create \
     -config /etc/paqet-panel/panel.yaml --username admin
   ```
2. Log in and enable 2FA ([First login](/en/guide/first-login)).
3. Add nodes ([Install a node](/en/install/node)).

::: warning One role per server
Do not install a node agent on the panel host. The panel already manages that server's tunnels; an agent there would list them twice. install.sh warns you.
:::

## What the installer guarantees

- It **never deletes, overwrites or stops** anything without asking. Changed units are shown as "Replace existing …? [y/N]" and a timestamped `.bak` is kept. `--yes` answers yes; without a terminal and without `--yes` every answer is no.
- Existing `panel.yaml`, tunnel configs and data are never replaced.
- Every binary is checked against `SHA256SUMS` (and an ed25519 signature with `--pubkey`).
- Running tunnels are not restarted. `pkill` and `killall` are never used.
- `--dry-run` prints every command without running it.
