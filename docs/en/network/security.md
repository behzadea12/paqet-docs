# Security model

## Processes and privileges

1. **paqet-panel / paqet-node** run as their own system users with **no capabilities** (with ACME on 443 only `CAP_NET_BIND_SERVICE`). The units set `NoNewPrivileges`, `ProtectSystem=strict`, `ProtectHome`, `PrivateTmp`, `PrivateDevices`, kernel protections, `RestrictNamespaces`, `MemoryDenyWriteExecute`, `SystemCallFilter=@system-service` and `UMask=0077`. Writes are limited to their data, the tunnel configs, the core directory and (panel) its own binary directory.
2. They may start, stop and restart **only tunnel units** of the supported cores, through a polkit rule scoped to that user and those unit patterns. Boot enablement is a symlink in `paqet-tunnels.target.wants/`, so no unit-file rights are granted.
3. **Tunnels** run as user `paqet` with only the capabilities the core needs (paqet: `CAP_NET_RAW`, `CAP_NET_ADMIN`), `IPAccounting=yes` and read-only system protections.
4. A small **root helper** (`paqet-panel-helper`) fixes permissions and links, installs releases and applies confirmed firewall cleanups. It never stops or restarts a tunnel on its own.
5. The **installer** runs as root, once.

## Secrets

- Passwords: hashed. API tokens and join tokens: only their SHA-256 is stored.
- Stored secrets (node API keys, ACME tokens, uploaded keys, backup passphrase) are sealed with AES-256-GCM using `DATA_DIR/pki/secret.key`.
- Tunnel configs (they hold keys) are written 0600/0640, atomically.
- Logs and check output mask secrets; install logs redact join tokens.

## Panel ↔ node

mTLS with the panel's own CA, TLS 1.3, pinned certificate serial per node, node name `node-ID.paqet` (a certificate of one node cannot impersonate another). Re-enrolling or deleting clears the pin, which revokes the old certificate.

## Updates

Only from the configured repositories over HTTPS, size-capped, checked against `SHA256SUMS` (and signatures with `updates.public_key`). Third-party cores install only releases whose sha256 is pinned in the panel.

## What you should do

- Keep the panel on loopback or HTTPS with a domain.
- Firewall node ports to the panel IP.
- Enable 2FA, one account per person, smallest role.
- Encrypt backups and keep them off the server.
