# First login and security

## Create admins

There is no default user. On the panel server:

```bash
P=/opt/paqet-panel/bin/paqet-panel; U="$(stat -c %U /var/lib/paqet-panel)"; C=/etc/paqet-panel/panel.yaml
sudo -u "$U" $P admin create -config $C --username admin            # first admin is always sudo
sudo -u "$U" $P admin create -config $C --username ops --role admin # roles: sudo | admin | viewer
sudo -u "$U" $P admin list -config $C
echo "$NEWPW" | sudo -u "$U" $P admin reset-password -config $C --username ops --password-stdin
sudo -u "$U" $P admin reset-totp -config $C --username ops          # lost 2FA phone
sudo -u "$U" $P admin delete -config $C --username ops --yes
```

The order matters: `admin create -config … --username …`. Passwords need at least 10 characters (`security.password_min_length`).

## Reaching the panel

| Install | Address |
|---|---|
| default (loopback) | `ssh -L 8480:127.0.0.1:8480 root@SERVER`, then `http://127.0.0.1:8480` |
| `--domain D` | `https://D` |
| `--domain D --port N` | `https://D:N` |
| behind your own proxy | your proxy's URL (set `behind_proxy`) |

## Two-factor login (TOTP)

**Settings → Security → Two-factor**: enter your password, scan the QR code with an authenticator app, enter the code. You get **10 one-time recovery codes**; keep them. A sudo admin can **require 2FA for everyone** (they must have it themselves). API tokens are not affected.

Security keys (WebAuthn) work only over HTTPS with a domain name, not on an IP or plain HTTP; otherwise the button is hidden with the reason.

## Sessions

Sessions end after 30 minutes idle and 12 hours at most (`security.session_idle_timeout`, `session_max_age`). Cookies are Secure on HTTPS. Changing or resetting a password also revokes that account's API tokens.

## Good practice

- One account per person, with the smallest role that works.
- Keep the panel on loopback or HTTPS; never plain HTTP on a public port.
- Encrypt backups.
- Check **Tools → Audit log** now and then; every change is recorded.
