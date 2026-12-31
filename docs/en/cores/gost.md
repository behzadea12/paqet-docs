# GOST v2 / v3

| | GOST v3 (`gost3`) | GOST v2 (`gost2`) |
|---|---|---|
| Upstream | [go-gost/gost](https://github.com/go-gost/gost) | [ginuerzh/gost](https://github.com/ginuerzh/gost) |
| Schema | gost v3.3.0 / go-gost/x v0.16.0 | gost 2.12.0 |
| Config | `/etc/gost3/NAME.yaml` | `/etc/gost2/NAME.json` |
| Unit | `gost3@NAME.service` | `gost2@NAME.service` |
| Run | `gost -C FILE` | `gost -C FILE` |

## Editing

- **GOST v3 form**: every section of the config (services, chains, hops, authers, admissions, bypasses, resolvers, hosts, ingresses, routers, limiters, observers, loggers, tls, log, api, metrics…) with the metadata keys of each handler / listener / dialer / connector type.
- **GOST v2 form**: `ServeNodes` (-L) and `ChainNodes` (-F) built from the node URL grammar `[scheme://][user:pass@host]:port[/remote][?params]`, plus the general keys.
- **Raw editor**: YAML (v3) / JSON (v2); unknown keys and comments are kept.
- **Validation**: structural check plus a short trial run (about 1.2 s) of the real gost on loopback, not touching running tunnels. The error shown is gost's own last line.

## Templates

- Port forward (one side).
- Relay pair (both sides; v2 and v3 can be paired when they use the same relay protocol).
- **Iran ← foreign reverse relay** (v3): relay server with `bind` on Iran, the foreign client dials Iran, forwards become `rtcp` / `rudp`, connector with `nodelay: true`.

Forwards: `tcp`, `udp`, `rtcp`, `rudp`.

### Relay transports (v0.10.31)

- **GOST v3:** `tcp`, `mtcp`, `h2c` (with path), `h3`, `ohttp`, `otls`, `pht`, `phts`, and `ssh` (`insecureSkipHostKeyVerify`), alongside the existing TLS/WS/gRPC/QUIC/KCP transports.
- **GOST v2:** `tcp`, `ssh`, `h2c` (with path), `ohttp`, `otls`, and `obfs4` (node ID, private key, DRBG seed, client cert, and `iat-mode`).


## Sandboxing

gost tunnels run as user `paqet` with `CAP_NET_BIND_SERVICE CAP_NET_ADMIN CAP_NET_RAW` and only `/dev/net/tun` (for tun/tap handlers).

## Versions

Installed from the official releases, checked against `checksums.txt` (gost publishes no signatures). If GOST shows "not installed", install a version and make it the default. Fallback groups need GOST v3 on the group's server.

Upstream docs: [gost.run](https://gost.run/en/) and [v2.gost.run](https://v2.gost.run/en/).

For every protocol and data channel explained, with defaults and examples from gost.run and v2.gost.run, see [GOST reference](./gost-reference).
