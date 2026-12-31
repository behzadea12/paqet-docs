# Cores overview

A **core** is the program that carries the traffic. The panel installs and updates cores, keeps several versions side by side, writes their configs, runs each tunnel as a sandboxed systemd unit, and reads logs and traffic back. The same cores work on the panel host and on every node.

| Core | id | Config format | Upstream | Pinned / schema version | Good for |
|---|---|---|---|---|---|
| [paqet](/en/cores/paqet) | `paqet` | YAML | custom cores / [hanselime/paqet](https://github.com/hanselime/paqet) | panel knows cores up to 4.68.0 | The default: raw-packet and kernel transports, reverse carriers, many protocols |
| [GOST v3](/en/cores/gost) | `gost3` | YAML | [go-gost/gost](https://github.com/go-gost/gost) | v3.3.0 | Proxies, forwards, relay chains, reverse relay, fallback-group entries |
| [GOST v2](/en/cores/gost) | `gost2` | JSON | [ginuerzh/gost](https://github.com/ginuerzh/gost) | 2.12.0 | Classic gost node URLs (-L / -F) |
| [WaterWall](/en/cores/waterwall) | `waterwall` | JSON | [radkesvat/WaterWall](https://github.com/radkesvat/WaterWall) | v1.6.2 | Node chains (TLS, Reality, KCP, mux, reverse, load balancing…) |
| [BackPack](/en/cores/backpack) | `backpack` | TOML | [AminMGMT/BackPack](https://github.com/AminMGMT/BackPack) | v2.0.0 | Several transports with fallback between them |
| [Rakhsh](/en/cores/rakhsh) | `rakhsh` | TOML | [CluvexStudio/rakhsh](https://github.com/CluvexStudio/rakhsh) | v0.2.0 | Entry/exit tunnels over datagram or stream carriers |
| [WatTunnel](/en/cores/wattunnel) | `wattun` | YAML | [JohnWatsoon/WatTunnel](https://github.com/JohnWatsoon/WatTunnel) | v4.6.2 | Carrier legs, reverse legs, bonds |
| [C-Tunnel](/en/cores/ctunnel) | `ctunnel` | KEY="value" | [CIAUB/C-Tunnel](https://github.com/CIAUB/C-Tunnel) | v2.2.0 | Layer-4 methods (tcp, mux, ws/wss, udp, quic-datagram…) |
| [rathole](/en/cores/rathole) | `rathole` | TOML | [rathole-org/rathole](https://github.com/rathole-org/rathole) | v0.5.0 | Simple reverse port forwarding (NAT traversal) |

## What every core gets

- **Form and raw editor** built from the core's real config schema; unknown keys and comments are kept.
- **Validation before save**; gost, BackPack and Rakhsh are also checked by their own binary, WaterWall by a trial run on loopback.
- **Templates**, most of them two-sided (both servers in one step).
- **Side-by-side versions** with a default per server and an override per tunnel. Third-party cores install only releases whose sha256 is pinned in the panel.
- **Tunnels made outside the panel** are found and managed in place, using the projects' own unit names.
- Logs, traffic (IP accounting), status, start/stop/restart, tunnel test.

## Installing a core

**Settings → Updates** (panel host) or the node page → core → **Install** a version → **Make default**. The installer does not install gost or the third-party cores; install them from the UI. Cards for missing cores say "not installed" and where the panel looked.

The panel never presets a default core (v0.10.16): a fresh install has none, and you set, change or clear it per server on the versions page. With a default set, new tunnels preselect it; without one, you pick a version each time. A default binary that was removed later is reported as missing and nothing follows it silently.
