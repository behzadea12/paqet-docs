# Reverse proxy (paqet-proxy)

paqet-proxy puts several **local services** (for example VLESS ws/grpc/TLS behind a paqet or gost forward) behind **one external port**, routed by host name, path prefix or TLS SNI. The tunnel's own traffic is never proxied.

The engine is a pinned Caddy (with layer-4 and Cloudflare DNS modules), installed by `install.sh` as `/usr/local/bin/paqet-caddy` and `paqet-proxy.service` (own user, only `CAP_NET_BIND_SERVICE`). It starts with no listeners; the panel or agent drives it over a local socket.

## Host states

| State | Meaning |
|---|---|
| `running` | Editor enabled. |
| `stopped` | Installed but not running: `sudo systemctl enable --now paqet-proxy`, logs `journalctl -u paqet-proxy -n 50`. |
| `not_installed` | No engine. Re-run `install.sh panel --from . --yes` (or `node`) from a release that contains `paqet-caddy`. Not available for `--root` installs. |
| `unreachable` | The node could not be asked. |

## Use it

1. Pick the host (panel or a node), add a **listener** (a free port is suggested), TLS on or off.
2. Add **routes**: host and/or path prefix → upstream (pick a tunnel forward or type `127.0.0.1:PORT`). Modes: HTTP, WebSocket, gRPC (h2c upstream), **TLS passthrough by SNI** (upstream terminates TLS, e.g. Reality). Options: strip prefix, request headers.
3. **Certificates**: ACME (HTTP-01 needs :80, TLS-ALPN-01 needs the listener on :443, **Cloudflare DNS-01 works on any port**; the token is stored encrypted) or upload a certificate and key.
4. **Save → Preview** (rendered config, secrets hidden, port check) **→ Apply**. If the engine rejects it, the old config stays; if a port does not come up, the previous config is restored.
5. If a route targets a forward that listens publicly, **Make it local** rewrites it to `127.0.0.1` and restarts only that tunnel (after confirmation).

## Sharing port 443 with Xray / PasarGuard

paqet-proxy never takes over a port. To share 443: move the Xray inbound to `127.0.0.1:8443` yourself, add listener 443 (TLS) with a passthrough route SNI → `127.0.0.1:8443`, add your other routes, Apply. To revert, remove the 443 listener and move the inbound back.

Permissions: `proxy:read` (sudo, admin), `proxy:write` (sudo). Everything is audited.
