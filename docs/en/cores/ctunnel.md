# C-Tunnel

**C-Tunnel** is supported for its **layer-4 methods**: `tcp`, `tcpmux`, `pck`, `ws`, `wsmux`, `wss`, `wssmux`, `udp`, `udpmux`, `game-kcp`, `quic-datagram`.

| | |
|---|---|
| Pinned | v2.2.0 (`CIAUB/C-Tunnel`) |
| Config | `KEY="value"` env file, `/etc/ctunnel-tunnels/NAME` |
| Unit | `ctunnel-engine@NAME.service` |

Pinned stream TLS (`STREAM_TLS`, `STREAM_PIN`, `STREAM_PADDING`, `STREAM_JITTER_MS`, `STREAM_EDGE`) is supported; `quic-datagram` always uses pinned TLS 1.3. The form shows only what the selected method uses. Kernel / layer-3 methods (GRE, VXLAN, WireGuard…) are refused for now.

Upstream: [github.com/CIAUB/C-Tunnel](https://github.com/CIAUB/C-Tunnel)


## Methods (KIND), from the C-Tunnel README

| Family | Methods | How it travels | Best for |
|---|---|---|---|
| Kernel L3 | `gre`, `ipip`, `6to4`, `eoip`, `vxlan`, `bareudp` | kernel tunnel, lowest CPU | GRE/IPIP not filtered; `bareudp` when only plain UDP passes (Linux 5.7+) |
| Encrypted UDP | `dtls-1.3`, `quic-v1`, `wireguard`, `stun-turn`, `gtp-u`, `esp-udp`, `rudp-fec` | AES/TLS over UDP; look-alikes of WebRTC, mobile core, IPsec | raw IP protocols filtered, lossy links (`rudp-fec`) |
| Kernel crypto | `xfrm-ipsec`, `wireguard` | encryption at kernel speed | encrypted L3 |
| Stealth | `faketcp`, `icmp`, `stealth-tcp`, `stealth-ws` | hand-built TCP, ICMP echo, multi-stream AES-GCM | UDP blocked (`faketcp`), only ping passes (`icmp`) |
| Layer 4 reverse | `tcp`, `tcpmux`, `pck`, `ws`, `wsmux`, `wss`, `wssmux`, `udp`, `udpmux`, `quic-datagram` | the kharej side dials the Iran side, one stream per user connection, no tunnel IP | TCP services (VLESS, Trojan) without TCP-in-TCP, links that pass only WebSocket |
| Gaming | `game-udp`, `game-fec`, `game-dup`, `game-kcp` | low-overhead UDP, FEC, dual-send | lowest ping |

In REVERSE mode the Iran server only listens, so it never opens a connection to a foreign IP. With stream encryption off, `tcp`, `tcpmux`, `ws` and `wsmux` carry user data in plaintext: turn on stream TLS for them. `udp`/`udpmux` need the tunnel port open for UDP on the Iran server.


## Panel form, field by field

The tunnel editor groups the config into these sections (in this order). Labels and hints are the ones the panel shows; **Advanced** fields sit under the section's advanced toggle. Keys a section does not name are still editable under its "more options".

::: v-pre


### General

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `NAME` |  | e.g. `t1` |  |  |
| `ROLE` |  (Required) |  |  |  |
| `KIND` |  (Required) |  | `tcp`, `tcpmux`, `pck`, `ws`, `wsmux`, `wss`, `wssmux`, `udp`, `udpmux`, `game-kcp`, `quic-datagram` |  |
| `PROFILE` |  | `eco` | `eco`, `balanced`, `turbo`, `hyper` |  |
| `DEV` |  (Advanced) | e.g. `ct-t1` |  |  |
| `INDEX` |  (Advanced) |  |  |  |

### Connection

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `LOCAL_IP` |  | e.g. `203.0.113.10` |  |  |
| `REMOTE_IP` |  | e.g. `198.51.100.20` |  |  |
| `PORT` |  |  |  |  |
| `REVERSE` |  |  |  |  |
| `MULTIPATH` |  (Advanced) |  |  |  |
| `CARRIER` |  (Advanced) |  |  |  |
| `CARRIER_LOCAL6` |  (Advanced) |  |  |  |
| `CARRIER_REMOTE6` |  (Advanced) |  |  |  |

### Security and keys

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `SECRET` |  (secret) |  |  |  |
| `SNI` |  | e.g. `www.cloudflare.com` |  |  |
| `STREAM_TLS` |  |  |  |  |
| `STREAM_PIN` |  |  |  |  |
| `STREAM_PADDING` |  (Advanced) | `0` |  |  |
| `STREAM_JITTER_MS` |  (Advanced) | `0` |  |  |
| `STREAM_EDGE` |  (Advanced) |  |  |  |

### Forwards

One port per row: "443" or "8443=443" (Iran port = target port abroad).

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `FORWARDS` |  | e.g. `8443=443` |  |  |
| `DIRECT_L4` |  (Advanced) |  |  |  |
| `SEND_REAL_CLIENT_IP` |  (Advanced) |  |  |  |
| `NO_INTERFACE` |  (Advanced) |  |  |  |

### Performance

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `MTU` |  |  |  |  |
| `LANES` |  |  |  |  |
| `RATE_MBIT` |  | `0` |  |  |
| `PADDING` |  (Advanced) |  |  |  |
| `FEC_MODE` |  (Advanced) |  |  |  |
| `QUIC_OBFUSCATE` |  (Advanced) |  |  |  |
| `QUIC_CONGESTION` |  (Advanced) |  |  |  |
| `FAKETCP_HANDSHAKE` |  (Advanced) |  |  |  |
| `FAKETCP_RST_GUARD` |  (Advanced) |  |  |  |

### Kernel methods

This panel version runs the layer-4 methods only; these values are kept for the kernel methods.

_shown only when it applies._

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `TUN_LOCAL4` |  |  |  |  |
| `TUN_REMOTE4` |  |  |  |  |
| `GRE_KEY` |  |  |  |  |
| `VNI` |  |  |  |  |
| `TUNNEL_ID` |  |  |  |  |
| `WG_PRIVATE` |  |  |  |  |
| `WG_PEER_PUBLIC` |  |  |  |  |
| `IPSEC_SPI_OUT` |  |  |  |  |
| `IPSEC_KEY_OUT` |  (secret) |  |  |  |
| `IPSEC_SPI_IN` |  |  |  |  |
| `IPSEC_KEY_IN` |  (secret) |  |  |  |

:::

## Every key the pinned core reads

Generated from the panel's schema of the pinned version (itself taken from the core's own configuration and docs). The panel validates every save against it. Descriptions are from the core's upstream documentation where it has a per-key reference, otherwise from the panel hint.

::: v-pre

| Key | Type | Default | Allowed / range | Description |
|---|---|---|---|---|
| `NAME` | string (required) |  |  |  |
| `INDEX` | string |  | `0-255` |  |
| `DEV` | string (required) |  |  |  |
| `ROLE` | string (required) |  | `iran`, `kharej` |  |
| `KIND` | string (required) |  |  |  |
| `LOCAL_IP` | string (required) |  | format `ip` |  |
| `REMOTE_IP` | string (required) |  | format `ip` |  |
| `MULTIPATH` | string |  |  |  |
| `TUN_LOCAL4` | string |  | format `ipv4` |  |
| `TUN_REMOTE4` | string |  | format `ipv4` |  |
| `CARRIER_LOCAL6` | string |  | format `ip` |  |
| `CARRIER_REMOTE6` | string |  | format `ip` |  |
| `PORT` | string |  | `0-65535` |  |
| `MTU` | string (required) |  | `0 / 576-9000` |  |
| `SECRET` | string (secret) |  |  |  |
| `GRE_KEY` | string |  | `0-4294967295` |  |
| `VNI` | string |  | `0-16777215` |  |
| `TUNNEL_ID` | string |  | `0-65535` |  |
| `LANES` | string | `1` | `1-16` |  |
| `RATE_MBIT` | string | `0` | `0-1000000` |  |
| `PADDING` | string | `16` | `0-64` |  |
| `REVERSE` | string | `0` | `0-1` |  |
| `CARRIER` | string |  |  |  |
| `DIRECT_L4` | string |  |  |  |
| `NO_INTERFACE` | string |  |  |  |
| `SEND_REAL_CLIENT_IP` | string |  |  |  |
| `PROFILE` | string | `eco` |  |  |
| `FORWARDS` | string |  |  |  |
| `FEC_MODE` | string | `fixed` | `fixed`, `adaptive` |  |
| `SNI` | string |  | format `host` |  |
| `STREAM_TLS` | string |  |  |  |
| `STREAM_PIN` | string |  | format `hex64` |  |
| `STREAM_PADDING` | string | `0` | `0-256` |  |
| `STREAM_JITTER_MS` | string | `0` | `0-25` |  |
| `STREAM_EDGE` | string |  |  |  |
| `QUIC_OBFUSCATE` | string |  |  |  |
| `QUIC_CONGESTION` | string | `reno` |  |  |
| `FAKETCP_HANDSHAKE` | string |  |  |  |
| `FAKETCP_RST_GUARD` | string |  |  |  |
| `WG_PRIVATE` | string (secret) |  |  |  |
| `WG_PEER_PUBLIC` | string |  |  |  |
| `IPSEC_SPI_OUT` | string |  |  |  |
| `IPSEC_KEY_OUT` | string (secret) |  |  |  |
| `IPSEC_SPI_IN` | string |  |  |  |
| `IPSEC_KEY_IN` | string (secret) |  |  |  |

:::
