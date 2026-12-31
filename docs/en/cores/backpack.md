# BackPack

**BackPack** carries traffic over several transports (for example KCP and NaiveProxy) with **fallback** between them.

| | |
|---|---|
| Pinned | v2.0.0 (`AminMGMT/BackPack`) |
| Config | TOML, `/etc/backpack-tunnels/NAME.toml` |
| Unit | `backpack-NAME.service` |
| Check | `backpack check -c FILE` before save |

The form shows BackPack's defaults (fallback dwell 60 s, KCP interval 20, send/receive window 1024, MTU 1350); long sections fold under "More options". Both sides are created from one dialog, with reverse as an option.

Upstream: [github.com/AminMGMT/BackPack](https://github.com/AminMGMT/BackPack)


## Transports

`tcp` = plain, `tcpmux` = many streams per connection, `ws`/`wss` (and `wsmux`/`wssmux`) = behind a CDN, `udp`/`kcp`/`quic` = over UDP, `stealth` = TLS camouflage, `xdi` = ICMP, `pck` = raw TCP packets. The server is the Iran end (it listens and exposes the forwarded ports), the client is the kharej end that dials it. `fallback_transports` lists transports to try when the main one fails. Presets: `balance`, `turbo`, `aggressive` (fastest, more resources). Source: BackPack v2.0.0 README and docs/config-reference.md.


## Panel form, field by field

The tunnel editor groups the config into these sections (in this order). Labels and hints are the ones the panel shows; **Advanced** fields sit under the section's advanced toggle. Keys a section does not name are still editable under its "more options".

::: v-pre


### Server (Iran side) (`server`)

Iran side: waits for the client and exposes the forwarded ports.

_shown only when it applies._

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `bind_addr` | Listen address | e.g. `0.0.0.0:3080` |  | For example 0.0.0.0:2333 for every interface. |
| `transport` | Transport (Required) |  |  | tcp = plain, tcpmux = many streams per connection, ws/wss = behind a CDN, udp/kcp/quic = over UDP, stealth = TLS camouflage, xdi = ICMP, pck = raw TCP packets. |
| `token` | Token (secret) |  |  | Both ends must have the same token. |
| `preset` | Performance preset |  | `balance`, `turbo`, `aggressive` | balance = balanced, turbo = faster, aggressive = fastest, more resources. |
| `log_level` | Log level (Advanced) | `info` |  |  |
| `peer_auth` | Peer auth (Advanced) |  | `required` | required = refuse a peer older than v2.0.0 on the plain transports. |

### Forwarded ports (`server`)

One port per row: "443", "8443=127.0.0.1:443" or a range "10000-10009".

_shown only when it applies._

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `ports` | Forwarded ports | e.g. `8443=127.0.0.1:443` |  | One port per row. |
| `accept_udp` | Forward UDP too |  |  | By default only TCP is forwarded. |
| `proxy_protocol` | PROXY protocol (Advanced) |  |  | The service behind the tunnel sees the user's real IP; it must accept PROXY protocol. |
| `max_connections` | Max connections (Advanced) |  |  |  |
| `bandwidth_mbps` | Bandwidth cap (Mbps) (Advanced) |  |  |  |

### Certificate and TLS (`server`)

_shown only when it applies._

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `tls_cert` | TLS certificate |  |  | Empty = a self-signed certificate. |
| `tls_key` | TLS key |  |  |  |
| `acme_domain` | Let's Encrypt domain (Advanced) |  |  |  |
| `acme_email` | ACME email (Advanced) |  |  |  |
| `simple_auth` | Simple auth (Advanced) |  |  |  |

### Performance (`server`)

_shown only when it applies._

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `nodelay` | No delay |  |  | Less latency for a little bandwidth. |
| `heartbeat` | Heartbeat (s) |  |  | The control channel beats at least every 10 s. |
| `keepalive_period` | Keepalive (s) |  |  | Too low makes a tunnel on a bad path flap. |
| `mss` | MSS (Advanced) |  |  | For a path that cannot carry full-size packets. |
| `channel_size` | Accept queue size (Advanced) |  |  |  |
| `so_rcvbuf` | Socket receive buffer (Advanced) |  |  | Empty = the kernel's default. |
| `so_sndbuf` | Socket send buffer (Advanced) |  |  | Empty = the kernel's default. |
| `so_pin_tcp` | Pin TCP buffers (Advanced) |  |  |  |
| `zero_copy` | Zero copy (Advanced) |  |  | Faster, but less proven. |
| `skip_optz` | Skip tuning (Advanced) |  |  |  |

### Mux settings (`server`)

Only the mux transports (tcpmux, wsmux, wssmux) read these. A preset fills them in.

_shown only when it applies._

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `mux_con` | Streams per session |  |  |  |
| `mux_session` | Mux sessions |  |  |  |
| `mux_version` | smux version |  | `1`, `2` | The two ends may differ; the lower wins. |
| `mux_framesize` | Mux frame size (Advanced) |  |  |  |
| `mux_recievebuffer` | Mux receive buffer (Advanced) |  |  |  |
| `mux_streambuffer` | Mux stream buffer (Advanced) |  |  |  |

### kcp settings (`server`)

_shown only when it applies._

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `kcp_nodelay` | No-delay |  | `0`, `1` |  |
| `kcp_interval` | Interval (ms) | `20` |  |  |
| `kcp_resend` | Fast resend |  |  |  |
| `kcp_nocongestion` | No congestion |  | `0`, `1` |  |
| `kcp_sndwnd` | Send window | `1024` |  |  |
| `kcp_rcvwnd` | Receive window | `1024` |  |  |
| `kcp_mtu` | MTU | `1350` |  | Below the path MTU minus the carrier overhead. |
| `kcp_datashards` | Data shards (Advanced) |  |  |  |
| `kcp_parityshards` | Parity shards (Advanced) |  |  | 0 = no FEC. |
| `kcp_acknodelay` | Ack no-delay (Advanced) |  |  |  |

### pck settings (`server`)

_shown only when it applies._

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `pck_flags` | TCP flags | e.g. `PA` |  | TCP flags as in tcpdump, such as PA. |
| `pck_interface` | Egress interface |  |  | Empty = the route's interface. |
| `pck_gateway_mac` | Gateway MAC (Advanced) |  |  |  |

### Fallback transports (`server`)

Tried in order when the main transport is blocked. Both ends must list the same ones.

_shown only when it applies._

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `fallback_transports` | Fallback transports | e.g. `tcp, wss` |  | Both ends must list the same ones. |
| `fallback_dwell` | Fallback dwell (s) | `60` |  |  |

### Client (foreign side) (`client`)

Foreign side: dials the server and delivers connections to the service behind it.

_shown only when it applies._

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `remote_addr` | Server address | e.g. `203.0.113.10:3080` |  | The Iran server's address and port (the server's bind_addr port). |
| `transport` | Transport (Required) |  |  | tcp = plain, tcpmux = many streams per connection, ws/wss = behind a CDN, udp/kcp/quic = over UDP, stealth = TLS camouflage, xdi = ICMP, pck = raw TCP packets. |
| `token` | Token (secret) |  |  | Both ends must have the same token. |
| `preset` | Performance preset |  | `balance`, `turbo`, `aggressive` | balance = balanced, turbo = faster, aggressive = fastest, more resources. |
| `log_level` | Log level (Advanced) | `info` |  |  |
| `peer_auth` | Peer auth (Advanced) |  | `required` | required = refuse a peer older than v2.0.0 on the plain transports. |

### Connection (`client`)

_shown only when it applies._

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `connection_pool` | Connection pool |  |  | Spare connections kept warm so the first request does not wait. |
| `aggressive_pool` | Aggressive pool |  |  |  |
| `nodelay` | No delay |  |  | Less latency for a little bandwidth. |
| `dial_timeout` | Dial timeout (s) |  |  |  |
| `retry_interval` | Retry interval (s) |  |  |  |
| `keepalive_period` | Keepalive (s) |  |  | Too low makes a tunnel on a bad path flap. |
| `mss` | MSS (Advanced) |  |  | For a path that cannot carry full-size packets. |
| `so_rcvbuf` | Socket receive buffer (Advanced) |  |  | Empty = the kernel's default. |
| `so_sndbuf` | Socket send buffer (Advanced) |  |  | Empty = the kernel's default. |
| `so_pin_tcp` | Pin TCP buffers (Advanced) |  |  |  |
| `zero_copy` | Zero copy (Advanced) |  |  | Faster, but less proven. |
| `skip_optz` | Skip tuning (Advanced) |  |  |  |

### Addresses and egress (`client`)

Other addresses of the same server, and which path connections leave by.

_shown only when it applies._

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `fallback_addrs` | Fallback addresses | e.g. `198.51.100.7:3080` |  | Tried in order when the main address is unreachable. |
| `load_balance` | Load balance |  |  | Spreads connections over every address; all must reach the same server. |
| `health_failover` | Health failover |  |  | Keeps traffic on the healthiest address. |
| `edge_ip` | CDN edge IP (Advanced) |  |  | Dial a CDN edge address while presenting the hostname. |
| `local_addr` | Local address (Advanced) |  |  | Where the client delivers the traffic, for example 127.0.0.1:443. |
| `interface` | Interface (Advanced) |  |  |  |
| `so_mark` | fwmark (Advanced) |  |  |  |
| `proxy` | Outgoing proxy (Advanced) | e.g. `socks5://127.0.0.1:1080` |  | For example socks5://127.0.0.1:1080. Empty = direct. |

### Mux settings (`client`)

Only the mux transports (tcpmux, wsmux, wssmux) read these. A preset fills them in.

_shown only when it applies._

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `mux_session` | Mux sessions |  |  |  |
| `mux_version` | smux version |  | `1`, `2` | The two ends may differ; the lower wins. |
| `mux_framesize` | Mux frame size (Advanced) |  |  |  |
| `mux_recievebuffer` | Mux receive buffer (Advanced) |  |  |  |
| `mux_streambuffer` | Mux stream buffer (Advanced) |  |  |  |

### kcp settings (`client`)

_shown only when it applies._

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `kcp_nodelay` | No-delay |  | `0`, `1` |  |
| `kcp_interval` | Interval (ms) | `20` |  |  |
| `kcp_resend` | Fast resend |  |  |  |
| `kcp_nocongestion` | No congestion |  | `0`, `1` |  |
| `kcp_sndwnd` | Send window | `1024` |  |  |
| `kcp_rcvwnd` | Receive window | `1024` |  |  |
| `kcp_mtu` | MTU | `1350` |  | Below the path MTU minus the carrier overhead. |
| `kcp_datashards` | Data shards (Advanced) |  |  |  |
| `kcp_parityshards` | Parity shards (Advanced) |  |  | 0 = no FEC. |
| `kcp_acknodelay` | Ack no-delay (Advanced) |  |  |  |

### pck settings (`client`)

_shown only when it applies._

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `pck_flags` | TCP flags | e.g. `PA` |  | TCP flags as in tcpdump, such as PA. |
| `pck_interface` | Egress interface |  |  | Empty = the route's interface. |
| `pck_gateway_mac` | Gateway MAC (Advanced) |  |  |  |

### Fallback transports (`client`)

Tried in order when the main transport is blocked. Both ends must list the same ones.

_shown only when it applies._

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `fallback_transports` | Fallback transports | e.g. `tcp, wss` |  | Both ends must list the same ones. |
| `fallback_dwell` | Fallback dwell (s) | `60` |  |  |

### Direct layer-3 tunnel (`l3`)

A direct layer-3 tunnel with its own network interface.

_shown only when it applies._

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `mode` | Mode |  |  |  |
| `carrier` | Carrier |  |  |  |
| `addr` | Address | e.g. `0.0.0.0:3080` |  |  |
| `peer_ip` | Peer IP | e.g. `203.0.113.10` |  | The raw and shabdiz-gre/l2 carriers need it on both ends. |
| `token` | Token (secret) |  |  | Both ends must have the same token. |
| `local_ip` | Local IP | e.g. `10.10.0.1/30` |  | This server's public IP. |
| `iface` | Interface |  |  |  |
| `mtu` | MTU |  |  | Packet size on the tunnel. |
| `preset` | Performance preset |  |  | balance = balanced, turbo = faster, aggressive = fastest, more resources. |

### Forwarded ports (`l3`)

_shown only when it applies._

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `ports` | Forwarded ports | e.g. `443` |  | One port per row. |
| `accept_udp` | Forward UDP too |  |  | By default only TCP is forwarded. |
| `max_connections` | Max connections (Advanced) |  |  |  |
| `bandwidth_mbps` | Bandwidth cap (Mbps) (Advanced) |  |  |  |

### Performance (`l3`)

_shown only when it applies._

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `fec_data` | FEC data |  |  |  |
| `fec_parity` | FEC parity |  |  |  |
| `auto_mtu` | Auto MTU |  |  |  |
| `mss_clamp` | MSS clamp |  |  |  |
| `sockbuf` | Socket buffer (Advanced) |  |  |  |
| `qdisc` | qdisc (Advanced) |  |  |  |
| `txqueuelen` | txqueuelen (Advanced) |  |  |  |

:::

## Every key the pinned core reads

Generated from the panel's schema of the pinned version (itself taken from the core's own configuration and docs). The panel validates every save against it. Descriptions are from the core's upstream documentation where it has a per-key reference, otherwise from the panel hint.

::: v-pre

| Key | Type | Default | Allowed / range | Description |
|---|---|---|---|---|
| `client.aggressive_pool` | bool |  |  | AggressivePool lets the pool grow faster under load, at the cost of holding more idle connections. Worth it on a path where a handshake is expensive. |
| `client.connection_pool` | int | `8` | `0-1024` | ConnectionPool is how many spare connections the client keeps warm, so a user's first request does not wait for a handshake. The pool grows past this under load; see aggressive_pool. |
| `client.dial_timeout` | int | `10` | `0-86400` | DialTimeout is how many seconds a single connection attempt may take. It is also what a filtered address costs before the next one is tried — see fallback_addrs. |
| `client.edge_ip` | string |  | format `host` | EdgeIP dials a CDN edge address directly while still presenting the configured hostname, for the websocket transports behind a CDN. |
| `client.fallback_addrs` | []string |  |  | FallbackAddrs are additional server addresses tried in order whenever the primary cannot be reached (a filtered IP, a blocked port, a CDN edge). |
| `client.fallback_dwell` | int | `60` | `0-86400` | FallbackDwell is how many seconds one transport candidate is held before the next is tried. 0 uses DefaultFallbackDwell. |
| `client.fallback_transports` | []string |  | `tcp`, `tcpmux`, `ws`, `wss`, `wsmux`, `wssmux`, `udp`, `kcp`, `quic`, `stealth`, `xdi`, `pck` | FallbackTransports and FallbackDwell mirror the server's; see there. They must match the server's list for the two ends to meet. |
| `client.health_failover` | bool |  |  | HealthFailover scores every configured address on a timer and keeps traffic on the healthiest — the multi-exit gaming behaviour. It needs more than one address to do anything, and it overrides LoadBalance, because steering to one best exit is the opposite of spreading across all of them. |
| `client.interface` | string |  |  | Interface pins those connections to a named device, for when the source address alone does not settle the route. Linux, and needs CAP_NET_RAW. |
| `client.keepalive_period` | int | `75` | `0-86400` | Keepalive is how often, in seconds, an idle connection is probed. It also decides how long a dead peer takes to notice — too low tears down a tunnel that is merely slow, which on a bad path is the difference between a working tunnel and one that flaps. |
| `client.load_balance` | bool |  |  | LoadBalance spreads the pool's data connections over every configured address instead of putting them all on the live one. All the addresses must reach the SAME server, since the control channel — and therefore the tunnel's identity — lives on one of them. |
| `client.local_addr` | string |  |  | LocalAddr binds the connections that reach the server to a chosen source address, which on a server with more than one uplink is what decides which of them the tunnel leaves by. An address on its own is enough; the port is the kernel's to pick. Needs no privilege. |
| `client.log_format` | string |  | (empty), `json` | LogFormat is "" for human-readable output or "json" for automated parsing. |
| `client.log_level` | string | `info` | `trace`, `debug`, `info`, `warn`, `error`, `fatal` | LogLevel is one of trace, debug, info, warn, error or fatal. info is the default; trace on a busy tunnel writes a line per connection. |
| `client.mss` | int |  | `0-65535` | MSS clamps the TCP maximum segment size on the tunnel's connections. Set it when the path cannot carry full-sized packets: that failure looks like a tunnel that connects and then stalls on the first real transfer. See docs/mss-clamp.md. |
| `client.mux_framesize` | int | `32768` | `0-16777216` | MaxFrameSize caps one smux frame, in bytes. Filled from a preset. |
| `client.mux_recievebuffer` | int | `4194304` | `0-2147483647` | MaxReceiveBuffer is the per-session receive window, in bytes. Filled from a preset. (The spelling is a typo that shipped; it cannot be corrected without breaking every existing config.) |
| `client.mux_session` | int | `1` | `0-1024` | MuxSession is how many multiplexed sessions the tunnel keeps open. Only the mux transports read it; a preset fills it in. |
| `client.mux_streambuffer` | int | `65536` | `0-2147483647` | MaxStreamBuffer is the per-stream receive window, in bytes. Filled from a preset. |
| `client.mux_version` | int | `auto` | `0-2` | MuxVersion is the smux protocol version. Negotiated with the peer, so the two ends may differ and the lower wins. |
| `client.nodelay` | bool |  |  | Nodelay disables Nagle's algorithm on the tunnel's sockets. Off unless set; every preset sets it. It trades a little bandwidth for latency, which is what an interactive session wants and a bulk transfer does not notice. |
| `client.peer_auth` | string |  |  | PeerAuth is "required" to refuse a peer on the handshake before v2.0.0 on the plain transports (tcp, tcpmux, ws, wsmux, udp). That handshake sends the token as it is and lets anything on the path pose as the other end. Empty still accepts such a peer, so a tunnel keeps working while its two servers are upgraded one after the other, until the other end has once proved itself the new way; from then on the old handshake is refused anyway (remembered beside this file). Setup Links from v2.0.0 write "required". |
| `client.pprof` | bool |  |  | PPROF exposes Go's profiling endpoint on loopback. Off by default, and loopback-only on purpose: its heap dump contains this tunnel's token. |
| `client.preset` | string |  |  | Preset records which performance profile the tuning values came from — balance, turbo or aggressive. A label: the engine reads the values, never this. |
| `client.proxy` | string |  |  | Proxy routes the connection to the tunnel server through a local or nearby proxy, for a client that cannot open an arbitrary outbound connection itself. One URL: "socks5://127.0.0.1:1080" or "http://user:pass@10.0.0.1:8080". Empty means dial the server directly. |
| `client.remote_addr` | string |  | format `hostport` | RemoteAddr is the server's address and port, as the client dials it. The port must match the server's bind_addr. |
| `client.retry_interval` | int | `3` | `0-86400` | RetryInterval is how many seconds to wait before dialling again after a failed attempt. |
| `client.simple_auth` | bool |  |  | SimpleAuth authorises a wss tunnel by the raw token instead of a proof bound to the TLS session. It exists for one deployment the binding otherwise makes impossible: a TLS-terminating reverse proxy — typically NGINX — in front of the tunnel, which holds a different TLS session from the client so a bound proof can never match. It is off by default because it hands the token to whoever terminates the TLS; turn it on only when a trusted proxy is doing so, and set it on both ends. |
| `client.skip_optz` | bool |  |  | SkipOptz stops the engine applying its own socket and sysctl tuning at start, for a server whose tuning is managed elsewhere. |
| `client.sniffer` | bool |  |  | Sniffer records per-port traffic for the monitor page. Off by default: it costs a write per connection. |
| `client.sniffer_log` | string | `backpack.json` |  | SnifferLog is where the per-port traffic record is written. |
| `client.so_mark` | int |  |  | SOMark stamps an fwmark on their packets, which is what `ip rule` matches on — the way to put the tunnel on a routing table of its own without changing routing for the rest of the server. Linux, and needs CAP_NET_ADMIN. Zero means none. |
| `client.so_pin_tcp` | bool |  |  | SOPinTCP restores the old behaviour of pinning SO_RCVBUF/SO_SNDBUF on TCP sockets. Off by default: pinning them stops the kernel auto-tuning the window, which costs a large multiple of the throughput on a fast uplink. The datagram transports set their own buffers regardless. |
| `client.so_rcvbuf` | int |  | `0-2147483647` | SO_RCVBUF is the socket receive buffer in bytes. 0 leaves the kernel's default, which is right unless a measurement says otherwise. |
| `client.so_sndbuf` | int |  | `0-2147483647` | SO_SNDBUF is the socket send buffer in bytes. 0 leaves the kernel's default. |
| `client.token` | string (secret) |  |  | Token is the shared secret. Both ends must hold exactly the same one, and a mismatch is refused without saying so — a peer without the token learns nothing, not even that something is listening. |
| `client.transport` | string |  | `tcp`, `tcpmux`, `ws`, `wss`, `wsmux`, `wssmux`, `udp`, `kcp`, `quic`, `stealth`, `xdi`, `pck` | Transport is the carrier this tunnel uses. Both ends must name the same one; see docs/transports.md for what each is for. |
| `client.web_bind` | string | `127.0.0.1` | format `host` | WebBind is the address the sniffer/monitor page listens on. It has no authentication of any kind and reports the host's CPU, memory, disk and network along with the tunnel's status and per-port traffic, so it defaults to 127.0.0.1 and is reached over an SSH tunnel: ssh -L 2060:127.0.0.1:2060 root@server Set it to 0.0.0.0 to serve it on every interface as it used to be, or to one address to serve it on a private network only. |
| `client.web_port` | int | `0` | `0-65535` | WebPort is the port the per-tunnel monitor page listens on. 0 turns it off. |
| `client.zero_copy` | bool |  |  | ZeroCopy lets the kernel move the bytes of forwarded connections directly between the two sockets, without them passing through this process. It is faster and it is the least proven path here, so it is off by default and turned on per tunnel. |
| `client.kcp_acknodelay` | bool |  |  |  |
| `client.kcp_datashards` | int |  | `0-255` |  |
| `client.kcp_interval` | int | `20` | `0-10000` |  |
| `client.kcp_mtu` | int | `1350` | `0-65535` | Below the path MTU minus the carrier overhead. |
| `client.kcp_nocongestion` | int |  |  |  |
| `client.kcp_nodelay` | int |  |  |  |
| `client.kcp_parityshards` | int |  | `0-255` | 0 = no FEC. |
| `client.kcp_rcvwnd` | int | `1024` | `0-65535` |  |
| `client.kcp_resend` | int |  |  |  |
| `client.kcp_sndwnd` | int | `1024` | `0-65535` |  |
| `client.pck_flags` | []string |  |  | TCP flags as in tcpdump, such as PA. |
| `client.pck_gateway_mac` | string |  |  |  |
| `client.pck_interface` | string |  |  | Empty = the route's interface. |
| `client.naive.binary` | string |  |  | Binary is the absolute path to the official NaiveProxy client binary; Backpack never downloads or replaces it. |
| `client.naive.ca_file` | string |  |  | CAFile optionally trusts a PEM CA for this helper alone; empty uses the official client's normal certificate verification. |
| `client.naive.connections` | int | `4` | `0-64` | Connections is how many HTTP/2 connections the client spreads the tunnel's streams over (NaiveProxy's insecure-concurrency); 0 means DefaultNaiveConnections, 1 a single connection, as one browser tab opens. One connection carried at most ~120 Mbit/s up on a 70 ms path — one HTTP/2 flow-control window per round trip — and four carried four times that; on a lossy path each is its own TCP congestion window, so the gain is the same factor. More connections to one host is also something an observer can count. |
| `client.naive.password` | string (secret) |  |  | Password is the HTTP/2 proxy secret; keep the tunnel configuration readable only by its owner. |
| `client.naive.server` | string |  | format `hostport` | Server is the HTTP/2 proxy's host:port, reached from the outside client toward the Iran server. |
| `client.naive.username` | string |  |  | Username authenticates the HTTP/2 proxy independently of the reverse tunnel token. |
| `client.xray.binary` | string |  |  | Binary is the absolute path to official Xray; the managed contract is tested with v26.3.27. |
| `client.xray.ca_file` | string |  |  | CAFile optionally adds a PEM trust anchor for XHTTP; normal TLS verification remains enabled. |
| `client.xray.host` | string |  |  | Host optionally overrides the XHTTP HTTP host; empty uses server_name. |
| `client.xray.mode` | string |  |  | Mode selects xhttp (verified TLS/HTTP2) or reality (RAW, REALITY and Vision). |
| `client.xray.path` | string |  |  | Path is an explicit non-root private XHTTP path shared by both helpers; unused by REALITY. |
| `client.xray.public_key` | string |  |  | PublicKey is the server's 32-byte unpadded base64url X25519 public key for REALITY. |
| `client.xray.server` | string |  | format `hostport` | Server is the outer Xray host:port; client.remote_addr remains the Iran loopback reverse listener. |
| `client.xray.server_name` | string |  |  | ServerName is the explicit DNS name for TLS verification or REALITY authentication. |
| `client.xray.short_id` | string |  |  | ShortID is the shared 16-character hexadecimal REALITY identifier. |
| `client.xray.uuid` | string (secret) |  |  | UUID is one canonical UUID shared by the two helper accounts, separate from the reverse token. |
| `server.accept_udp` | bool |  |  | AcceptUDP turns UDP forwarding on for the exposed ports. It is off unless set: a forwarded port carries TCP only until the operator asks for UDP as well. The pointer distinguishes "not set" (off) from an explicit accept_udp = true, so a config with no line does not forward UDP. |
| `server.acme_domain` | string |  |  | ACMEDomain switches wss/wssmux to a Let's Encrypt certificate for this domain instead of the generated self-signed one. The domain must resolve to this server. Empty keeps the self-signed certificate. |
| `server.acme_email` | string |  |  | ACMEEmail is where Let's Encrypt sends expiry warnings. Optional. |
| `server.bandwidth_mbps` | int | `0` | `0-1000000` | BandwidthMbps caps total tunnel throughput in Mbit/s (0 = unlimited). |
| `server.bind_addr` | string |  | format `hostport` | BindAddr is the address and port this server listens on for the control channel — "0.0.0.0:443" for every interface, or one address to pin it to a single local IP. The client's remote_addr must name the same port. |
| `server.channel_size` | int | `2048` | `0-1000000000` | ChannelSize is how many connections may queue between the accept loop and the handlers before new ones are dropped. A larger queue absorbs a burst; it does not make the tunnel faster. |
| `server.fallback_dwell` | int | `60` | `0-86400` | FallbackDwell is how many seconds the server holds one candidate before trying the next. 0 uses DefaultFallbackDwell. |
| `server.fallback_transports` | []string |  | `tcp`, `tcpmux`, `ws`, `wss`, `wsmux`, `wssmux`, `udp`, `kcp`, `quic`, `stealth`, `xdi`, `pck` | FallbackTransports are additional carriers this tunnel may fall back to when the configured one stops getting through. Both ends carry the same list and rotate through it — see internal/tunnel/chain for how they meet without negotiating — so a filtered carrier is recovered from without an operator. Empty (the default) means one transport, exactly as before. |
| `server.heartbeat` | int | `40` | `0-86400` | Heartbeat is how often, in seconds, the server sends a liveness byte down the control channel. It is how a client notices a server that has gone away without closing the socket. The control channel beats at least every 10 seconds whatever is set here, so a client can give up on a crashed server in about 30 rather than waiting out its keepalive. The first beats on a new control channel come faster, starting a tenth of a second in, so this holds from the first moments of a connection too: 15 seconds until the steady rhythm is learnt. |
| `server.keepalive_period` | int | `75` | `0-86400` | Keepalive is how often, in seconds, an idle connection is probed. It also decides how long a dead peer takes to notice — too low tears down a tunnel that is merely slow, which on a bad path is the difference between a working tunnel and one that flaps. |
| `server.log_format` | string |  | (empty), `json` | LogFormat is "" for human-readable output or "json" for automated parsing. |
| `server.log_level` | string | `info` | `trace`, `debug`, `info`, `warn`, `error`, `fatal` | LogLevel is one of trace, debug, info, warn, error or fatal. info is the default; trace on a busy tunnel writes a line per connection. |
| `server.max_connections` | int | `0` | `0-2147483647` | MaxConnections caps simultaneous forwarded connections (0 = unlimited). |
| `server.mss` | int |  | `0-65535` | MSS clamps the TCP maximum segment size on the tunnel's connections. Set it when the path cannot carry full-sized packets: that failure looks like a tunnel that connects and then stalls on the first real transfer. See docs/mss-clamp.md. |
| `server.mux_con` | int | `8` | `0-1024` | MuxCon is how many concurrent streams one multiplexed session may carry before the next connection waits. |
| `server.mux_framesize` | int | `32768` | `0-16777216` | MaxFrameSize caps one smux frame, in bytes. Filled from a preset. |
| `server.mux_recievebuffer` | int | `4194304` | `0-2147483647` | MaxReceiveBuffer is the per-session receive window, in bytes. Filled from a preset. |
| `server.mux_session` | int | `1` | `0-1024` | MuxSession is how many multiplexed sessions the tunnel keeps open. Only the mux transports read it; a preset fills it in. |
| `server.mux_streambuffer` | int | `65536` | `0-2147483647` | MaxStreamBuffer is the per-stream receive window, in bytes. Filled from a preset. |
| `server.mux_version` | int | `auto` | `0-2` | MuxVersion is the smux protocol version. Negotiated with the peer, so the two ends may differ and the lower wins. |
| `server.nodelay` | bool |  |  | Nodelay disables Nagle's algorithm on the tunnel's sockets. Off unless set; every preset sets it. It trades a little bandwidth for latency, which is what an interactive session wants and what a bulk transfer does not notice. |
| `server.peer_auth` | string |  |  | PeerAuth is "required" to refuse a peer on the handshake before v2.0.0 on the plain transports (tcp, tcpmux, ws, wsmux, udp). That handshake sends the token as it is and lets anything on the path pose as the other end. Empty still accepts such a peer, so a tunnel keeps working while its two servers are upgraded one after the other, until the other end has once proved itself the new way; from then on the old handshake is refused anyway (remembered beside this file). Setup Links from v2.0.0 write "required". |
| `server.ports` | []string |  | format `portmap` | Ports are the forwarded ports this server exposes, as "443", "8080=127.0.0.1:80", "443-450" or "10.0.0.5:443". See docs/port-mappings.md for every form. |
| `server.pprof` | bool |  |  | PPROF exposes Go's profiling endpoint on 127.0.0.1:6060. Off by default and loopback-only: its heap dump contains this tunnel's token. |
| `server.preset` | string |  |  | Preset records which performance profile the tuning values came from — balance, turbo or aggressive. A label: the engine reads the values, never this. Set by hand only if you want the menu to stop offering to change them. |
| `server.proxy_protocol` | bool |  |  | ProxyProtocol prefixes each forwarded connection with a PROXY protocol header, so the service behind the tunnel sees the user's real address rather than the tunnel's. The service has to be configured to expect it. |
| `server.simple_auth` | bool |  |  | SimpleAuth authorises a wss tunnel by the raw token instead of a proof bound to the TLS session. It exists for one deployment the binding otherwise makes impossible: a TLS-terminating reverse proxy — typically NGINX — in front of the tunnel, which holds a different TLS session from the client so a bound proof can never match. It is off by default because it hands the token to whoever terminates the TLS; turn it on only when a trusted proxy is doing so, and set it on both ends. |
| `server.skip_optz` | bool |  |  | SkipOptz stops the engine applying its own socket and sysctl tuning at start. For a server whose tuning is managed elsewhere. |
| `server.sniffer` | bool |  |  | Sniffer records per-port traffic for the monitor page. Off by default: it costs a write per connection and the page is reachable over SSH only. |
| `server.sniffer_log` | string | `backpack.json` |  | SnifferLog is where the per-port traffic record is written. |
| `server.so_pin_tcp` | bool |  |  | SOPinTCP restores the old behaviour of pinning SO_RCVBUF/SO_SNDBUF on TCP sockets. Off by default: pinning them stops the kernel auto-tuning the window, which costs a large multiple of the throughput on a fast uplink. The datagram transports set their own buffers regardless. |
| `server.so_rcvbuf` | int |  | `0-2147483647` | SO_RCVBUF is the socket receive buffer in bytes. 0 leaves the kernel's default, which is right unless a measurement says otherwise. |
| `server.so_sndbuf` | int |  | `0-2147483647` | SO_SNDBUF is the socket send buffer in bytes. 0 leaves the kernel's default. |
| `server.tls_cert` | string |  |  | TLSCertFile is a certificate to present, for the transports that terminate TLS. Empty generates a self-signed one. |
| `server.tls_key` | string |  |  | TLSKeyFile is the private key for tls_cert. |
| `server.token` | string (secret) |  |  | Token is the shared secret. Both ends must hold exactly the same one, and a mismatch is refused without saying so — a peer without the token learns nothing, not even that something is listening. |
| `server.transport` | string |  | `tcp`, `tcpmux`, `ws`, `wss`, `wsmux`, `wssmux`, `udp`, `kcp`, `quic`, `stealth`, `xdi`, `pck` | Transport is the carrier this tunnel uses. Both ends must name the same one; see docs/transports.md for what each is for. |
| `server.web_bind` | string | `127.0.0.1` | format `host` | WebBind is the address the sniffer/monitor page listens on. It has no authentication of any kind and reports the host's CPU, memory, disk and network along with the tunnel's status and per-port traffic, so it defaults to 127.0.0.1 and is reached over an SSH tunnel: ssh -L 2060:127.0.0.1:2060 root@server Set it to 0.0.0.0 to serve it on every interface as it used to be, or to one address to serve it on a private network only. |
| `server.web_port` | int | `0` | `0-65535` | WebPort is the port the per-tunnel monitor page listens on. 0 turns it off. |
| `server.zero_copy` | bool |  |  | ZeroCopy lets the kernel move the bytes of forwarded connections directly between the two sockets, without them passing through this process. It is faster and it is the least proven path here, so it is off by default and turned on per tunnel. |
| `server.kcp_acknodelay` | bool |  |  |  |
| `server.kcp_datashards` | int |  | `0-255` |  |
| `server.kcp_interval` | int | `20` | `0-10000` |  |
| `server.kcp_mtu` | int | `1350` | `0-65535` | Below the path MTU minus the carrier overhead. |
| `server.kcp_nocongestion` | int |  |  |  |
| `server.kcp_nodelay` | int |  |  |  |
| `server.kcp_parityshards` | int |  | `0-255` | 0 = no FEC. |
| `server.kcp_rcvwnd` | int | `1024` | `0-65535` |  |
| `server.kcp_resend` | int |  |  |  |
| `server.kcp_sndwnd` | int | `1024` | `0-65535` |  |
| `server.pck_flags` | []string |  |  | TCP flags as in tcpdump, such as PA. |
| `server.pck_gateway_mac` | string |  |  |  |
| `server.pck_interface` | string |  |  | Empty = the route's interface. |
| `server.naive.binary` | string |  |  | Binary is the absolute path to the compatible sing-box server binary; the initial integration is tested with v1.14.2. |
| `server.naive.certificate` | string |  |  | Certificate is the absolute path to the PEM certificate chain. Renew externally; validated certificate/key replacements reload the tunnel automatically. |
| `server.naive.key` | string |  |  | Key is the absolute path to the certificate's PEM private key. |
| `server.naive.listen` | string |  | format `hostport` | Listen is the public TCP host:port for HTTP/2, separate from the loopback server.bind_addr. |
| `server.naive.password` | string (secret) |  |  | Password is the proxy account's secret, separate from server.token. |
| `server.naive.username` | string |  |  | Username is the proxy account accepted from the official Naive client. |
| `server.xray.binary` | string |  |  | Binary is the absolute path to official Xray, tested with v26.3.27. |
| `server.xray.certificate` | string |  |  | Certificate is the XHTTP PEM chain; externally renewed valid replacements reload automatically. |
| `server.xray.host` | string |  |  | Host is the optional shared XHTTP HTTP host; empty uses server_name. |
| `server.xray.key` | string |  |  | Key is the XHTTP PEM private key paired with certificate. |
| `server.xray.listen` | string |  | format `hostport` | Listen is the public TCP host:port, separate from the loopback server.bind_addr. |
| `server.xray.mode` | string |  |  | Mode selects xhttp or reality and must match the client. |
| `server.xray.path` | string |  |  | Path is the private XHTTP path shared with the client; unused by REALITY. |
| `server.xray.private_key` | string (secret) |  |  | PrivateKey is the secret 32-byte unpadded base64url X25519 REALITY key. |
| `server.xray.server_name` | string |  |  | ServerName is the DNS name in the XHTTP certificate or REALITY target's TLS identity. |
| `server.xray.short_id` | string |  |  | ShortID is the shared 16-character hexadecimal REALITY identifier. |
| `server.xray.target` | string |  |  | Target is an explicit reachable TLS1.3/H2 host:port used as the REALITY cover endpoint; choose one you control. |
| `server.xray.uuid` | string (secret) |  |  | UUID is the canonical VLESS account UUID shared with the client. |
| `l3.accept_udp` | bool |  |  | AcceptUDP forwards UDP as well as TCP on the mapped ports. Off unless set, matching the reverse tunnel's default and for the same reason: a tunnel should not silently start carrying every QUIC flow on port 443. |
| `l3.addr` | string |  |  | Addr is the peer's host:port when dialling, or the address to bind when listening. On the kernel GRE carriers it is the other server's real address on both sides, with no port — "203.0.113.9" — because a GRE link names both of its ends and neither of them listens. |
| `l3.auto_mtu` | bool |  |  | AutoMTU measures what the path really carries, once the tunnel is up, and sets the interface to match. |
| `l3.bandwidth_mbps` | int |  | `0-1000000` | BandwidthMbps caps total throughput across this tunnel, in megabits per second. 0 is unlimited. |
| `l3.encap` | string |  | (empty), `gre`, `ipip` | Encap is always GRE now: four bytes, or eight with gre_key. "ipip" is still accepted and read as GRE, so a file written when there was a choice keeps working. One tunnel carries both IPv4 and IPv6. |
| `l3.fec_data` | int |  |  | FECData and FECParity add forward error correction to the carrier: for every FECData datagrams, FECParity extra ones are sent, and any FECParity of the group may be lost without losing anything. Both zero — the default — is no error correction. |
| `l3.fec_parity` | int |  |  | FECParity is how many parity packets accompany each group. Both ends must agree on this and on fec_data. |
| `l3.gre_key` | uint |  |  | GREKey is the RFC 2890 key, letting more than one logical tunnel share a carrier. Zero omits the field. On the kernel GRE carriers it is the link's key, which both ends must share; the setup picks one per tunnel. |
| `l3.gre_local` | string |  |  | GRELocal is this server's own address for a kernel GRE link. Empty — the default — uses the address the route to addr leaves from, which is right unless the server has several and the other end expects another. Read only when carrier is "gre" or "ip6gre". |
| `l3.iface` | string |  |  | Iface is the interface to create. Empty makes "bp0". |
| `l3.local_ip` | string |  |  | LocalIP is this end's address on the tunnel, normally with a prefix: "10.10.0.1/30". A bare address requires PeerIP and makes a point-to-point link instead. |
| `l3.max_connections` | int |  | `0-2147483647` | MaxConnections and BandwidthMbps cap the forwarded ports above (0 = unlimited each). They do not apply to routed traffic: the tunnel carries whatever the kernel puts into the interface, which has no connections to count. |
| `l3.mode` | string |  | `dial`, `listen` | Mode is "dial" or "listen". Empty means there is no layer-3 tunnel in this configuration, which is how every pre-existing config reads. |
| `l3.mss_clamp` | int |  |  | MSSClamp caps the TCP segment size of connections crossing the tunnel, which is the fix for the failure a layer-3 tunnel produces most often and advertises least: ping works, pages load, and every large transfer stalls forever, because both endpoints negotiated a segment from their own 1500-byte interfaces and the ICMP message that would have corrected them was dropped somewhere on the way. |
| `l3.mtu` | int |  | `0-65535` | MTU is the interface MTU. Zero takes a deliberately conservative default, because a layer-3 tunnel whose packets are slightly too large does not fail loudly — it passes small flows and stalls large ones. On the kernel GRE carriers zero is worked out from the outgoing interface. |
| `l3.pck_conns` | int |  |  | PckConns is how many KCP sessions the Iran side holds open to the kharej side, each its own TCP flow. Zero takes the preset's (Balance 1, Turbo 2, Aggressive 4); at most 16. |
| `l3.pck_kcp_block` | string |  |  | PckKCPBlock is the cipher KCP encrypts with, keyed from token. Empty is "aes". Both ends must agree. "aes-128-gcm" adds authentication; "none" and "null" turn encryption off. |
| `l3.pck_kcp_mode` | string |  | (empty), `normal`, `fast`, `fast2`, `fast3` | PckKCPMode is KCP's speed mode: "normal", "fast", "fast2" or "fast3", from least CPU to lowest latency. Empty takes the preset's (Balance fast, Turbo fast2, Aggressive fast3). |
| `l3.pck_kcp_mtu` | int |  |  | PckKCPMTU is the size of one KCP packet, which is the TCP payload of one segment. Zero takes 1350, which with the headers fits a 1500-byte path. The segments are not fragmented, so a value the path cannot carry is lost without any message, not slow. |
| `l3.pck_kcp_rcvwnd` | int |  |  | PckKCPRcvWnd is KCP's receive window in packets; see pck_kcp_sndwnd. Zero takes the preset's. |
| `l3.pck_kcp_sndwnd` | int |  |  | PckKCPSndWnd is the ceiling of KCP's send window in packets. The engine moves the window below it by what it reads of the path's delay, so a larger figure does not queue more on a path that is full, but one that is too small is the speed limit: throughput is at most window x mtu / round-trip time. Zero takes the preset's. |
| `l3.pck_remote_targets` | bool |  |  | PckRemoteTargets, on the kharej side, lets the tunnel reach servers other than the kharej server itself. Off (the default), a forwarded port reaches only this server's own services — 127.0.0.1 and its own addresses — which is what the previous PCK's TUN device reached too. Turn it on only for a mapping that names another host ("443=10.0.0.5:443"). |
| `l3.peer_ip` | string |  |  | PeerIP is the other end's address on the tunnel. |
| `l3.ports` | []string |  | format `portmap` | Ports are forwarded port mappings served over the tunnel, in the same syntax as the reverse tunnel's: "443", "443=8443", "10000-10009", and "443=10.0.0.1:80\|10.0.0.2:80" for several backends. A target with no host of its own means PeerIP, which is what almost every mapping wants. |
| `l3.preset` | string |  |  | Preset is the name of the tuning profile the two keys below came from. It is a label: the engine reads the values, not this. |
| `l3.qdisc` | string |  |  | Qdisc is the queueing discipline on the interface, and is the setting that actually decides jitter. Empty takes fq_codel, which drops when packets start waiting instead of letting the queue grow into delay. |
| `l3.sni_domain` | string |  |  | SNIDomain is the server name the "sni" carrier puts in that hello. Empty uses the built-in default. It has to be a domain the path already lets through — which one that is depends on the route, so it is the operator's to choose and to test. |
| `l3.sockbuf` | int |  |  | SockBuf sizes the carrier's socket buffers in bytes. Zero takes the carrier default of 4 MiB. |
| `l3.token` | string (secret) |  |  | Token is the shared secret. It is the only credential: the handshake derives its pre-shared key from it, and a peer without it is answered with silence. The kernel GRE carriers have no handshake and no secret, and need none. |
| `l3.txqueuelen` | int |  |  | TxQueueLen is how many packets the kernel may hold for the interface while the tunnel drains it. Deeper is not better — a queue is latency, and a full one is the jitter. Zero takes the default. |
| `l3.pck_flags` | []string |  |  | TCP flags as in tcpdump, such as PA. |
| `l3.pck_gateway_mac` | string |  |  |  |
| `l3.pck_interface` | string |  |  | Empty = the route's interface. |

:::
