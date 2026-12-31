# paqet: every core option

This page lists every key of the paqet core config (YAML v1) that the panel reads, writes and shows under **All options** in the tunnel editor. Descriptions come from the core's own documentation; defaults come from the panel's default table for the core; **Since** is the first core version that reads the key. Keys without a version exist in every supported core. The panel refuses a key that the selected core version does not support, and the version gates move with core updates.

Read [paqet](./paqet) and [paqet protocols](./paqet-protocols) first: most tunnels only need the fields of the create form. Use this page when you need one specific knob.

::: v-pre


## Top level

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `role` | string |  |  |  |
| `strict` | bool |  |  | Strict turns the warnings about unknown/misspelled YAML keys and about insecure settings into load errors. Default false: both are only logged, so configs carrying keys of other versions or lab settings keep working. New configs get strict: true from the shipped examples (4.26.0). |
| `log_format` | string |  |  | V3.9.0 alias of log.format |

## `api`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `listen` | string |  | v4.0.1 |  |
| `token_file` | string |  | v4.1.0 |  |

## `clients[]`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `name` | string |  | v4.11.0 |  |
| `key` | string |  | v4.11.0 |  |
| `server_name` | string |  | v4.19.0 | 4.19.0: SNI for tls/quic (visible on the wire) |

## `forward[]`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `listen` | string |  |  |  |
| `target` | string |  |  |  |
| `protocol` | string |  |  | Tcp / udp / tcp+udp |
| `proxy_protocol` | bool |  |  | V3.8.0 (Backhaul names): proxy_protocol sends a PROXY v1 header with the real client address to the target; accept_udp also forwards UDP on the same port (same as protocol: tcp+udp). |
| `accept_udp` | bool |  |  |  |

## `http_inbound[]`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `listen` | string |  | v4.18.0 |  |
| `username` | string |  | v4.18.0 |  |
| `password` | string |  | v4.18.0 |  |
| `allow_from` | list |  | v4.18.0 | Client source IPs or CIDRs that may use this listener (empty = everyone who can reach it). |

## `http_inbound[].users[]`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `username` | string |  | v4.19.0 |  |
| `password` | string |  | v4.19.0 |  |

## `limits`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `memory_soft_mb` | int |  | v4.11.0 | Go soft memory limit (GC works harder near it; not a hard cap). 0 = off. |
| `max_conns` | int |  | v4.11.0 | Concurrent relayed connections (client: accepted forward / socks5 connections; server: tunnel streams to targets); more are refused at once. 0 = unlimited. |
| `queue` | int |  | v4.11.0 | Up to this many connections over max_conns wait (up to 10 s) for a free slot instead of being refused. 0 = refuse at once. [opt-in] |
| `udp` | bool |  | v4.11.0 | UDP forward flows count against max_conns too (a new flow over the cap is dropped). false = only TCP / socks5. [opt-in, client] |

## `limits.rate`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `up` | string |  | v4.28.0 |  |
| `down` | string |  | v4.28.0 |  |
| `per_conn_up` | string |  | v4.28.0 |  |
| `per_conn_down` | string |  | v4.28.0 |  |
| `burst_kb` | int |  | v4.28.0 | Bucket size; 0 = a quarter second of the rate (&gt;= 64 KB). |

## `listen`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `addr` | string |  |  |  |
| `alt_ports` | list:int |  | v4.39.0 | Extra destination ports on the same IP as addr. Empty = only addr. After a failed handshake or a health reconnect the dialer tries the next port. At most 16. [4.39.0, client, opt-in] |
| `udp_max_conns` | int | 4096 |  | Server side (listen:) only. udp_max_conns caps the relayed UDP sockets of all clients together (0: 4096). udp_max_per_client caps them per client IP so one client cannot take every slot (0: no per-client cap). |
| `udp_max_per_client` | int |  |  |  |
| `deny_private` | bool |  |  | Refuse client TCP/UDP targets that resolve to loopback, private, link-local, CGNAT or unspecified addresses. Off by default: an authenticated client may reach the server's local networks, as before. [server, default false] |
| `deny_private_allow` | list |  | v4.36.0 | IP or CIDR entries that stay reachable when deny_private is on (intentional private targets). Empty and unused while deny_private is off. At most 64 entries. [4.36.0, server, opt-in] |

## `listen.bridge`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.21.1 |  |
| `upstreams` | list |  | v4.21.1 | Client config files of the next hop(s), each one tunnel. |
| `mode` | string |  | v4.21.1 | "failover" (default) = first upstream that opens the stream; "round_robin" = start at the next upstream for each stream. |
| `direct` | list |  | v4.21.1 | Targets dialed from this server instead (IP, CIDR or host suffix such as ".ir"). |
| `auth` | string |  | v4.28.0 | "key" requires a transport key on this server so the bridge is not an open proxy; empty = unchanged (no new check). [4.28.0, opt-in] |

## `listen.bridge.health`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.28.0 |  |
| `interval` | int |  | v4.28.0 | Interval seconds between probes (default 15, 5..300). |
| `timeout_ms` | int |  | v4.28.0 | timeout_ms per probe (default 3000, 200..60000). |
| `target` | string |  | v4.28.0 | Target host:port opened through the upstream (default 1.1.1.1:443). |

## `log`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `level` | string |  |  |  |
| `rate_limit` | int | 10 |  | V3.9.0: max lines per message template per minute (log-flood guard). Default 10; set -1 to disable. |
| `format` | string |  |  | V3.9.0 CrowdSec mode: format "crowdsec" writes security events as JSON lines (crowdsec_path = separate file, reopened on SIGHUP). |
| `crowdsec_path` | string |  |  |  |

## `log.events`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `path` | string |  | v4.18.0 |  |
| `only` | list |  | v4.18.0 |  |

## `metrics`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  |  |  |
| `listen` | string |  |  |  |
| `path` | string |  |  |  |

## `network`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `interface` | string |  |  |  |
| `guid` | string |  |  |  |
| `packet_engine` | string | "afpacket" |  | V3.12.0: raw packet engine for kcp/quic/icmp/pck: "pcap" (default, libpcap) or "afpacket" (falls back to pcap if it cannot open). Replaces network.pcap.io (still accepted). |
| `port_hop` | bool |  |  | port_hop picks a random free local source port from port_range ("min-max") for every connection and every redial / rotation, instead of one fixed port. Default off (old behavior). [client only] |
| `port_range` | string | "40000-40100" |  |  |
| `rx_checksum` | bool |  | v4.34.0 | Raw roads drop a received TCP segment whose payload fails its checksum (internal/socket/rxcsum.go); false keeps the old behaviour. [4.34.0, default on] |

## `network.conn_packet`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.29.0 |  |
| `local_ip` | string |  | v4.29.0 |  |
| `peer_ip` | string |  | v4.29.0 |  |
| `mtu` | int |  | v4.29.0 |  |

## `network.firewall_guard`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.19.0 |  |
| `tag` | string |  | v4.19.0 | Comment suffix (default: the road port) |

## `network.halfduplex`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.28.0 |  |
| `down_port` | int |  | v4.28.0 | Local port the server sends to; 0 = a random free port per connection. [client] |
| `refresh` | int |  | v4.28.0 | Hello interval, default 20 (1..300). [client, seconds] |
| `key` | string |  | v4.28.0 | Shared secret (&gt;= 16 characters); empty = the transport key. |

## `network.ipv4`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `addr` | string |  |  |  |
| `router_mac` | string |  |  |  |

## `network.ipv6`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `addr` | string |  |  |  |
| `router_mac` | string |  |  |  |

## `network.pcap`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `sockbuf` | int | client: 4194304, server: 8388608 |  |  |
| `io` | string | "afpacket" |  | V3.11.0 raw I/O backend (opt-in): "pcap" (default, libpcap) or "afpacket" (Linux AF_PACKET socket, in-kernel BPF port filter, recvmmsg/sendmmsg batches, reused buffers). Same frames on the wire; falls back to pcap if the socket cannot be opened. |
| `batch` | int | 32 |  | Packets per recvmmsg/sendmmsg call (afpacket, default 32, 1-256). |
| `shared` | bool |  |  | All raw conns of the process on one interface share one AF_PACKET rx and tx socket (afpacket only, default true). Each conn keeps its own TCP port, so the wire is unchanged. |

## `network.service_reply`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.19.0 |  |
| `kind` | string |  | v4.19.0 | Http / tls / ssh / auto (default http) |
| `body` | string |  | v4.19.0 | Optional HTTP body or SSH banner |
| `full` | bool |  | v4.45.0 | Answer like the real service would: HTTP by method and path (200 / 404 / 405 / 400, HEAD without a body, h2 preface), SSH banner followed by a key exchange init. [4.45.0, opt-in] |

## `network.tcp`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `mimic` | bool |  |  | V3.5.0 default true |
| `local_flag` | list | ["PA", "PA", "A"] |  |  |
| `remote_flag` | list | ["PA", "PA", "A"] |  |  |
| `flag_mode` | string |  |  | flag_mode (M3) selects how data-packet TCP flags are chosen: "auto" - traffic-driven like a real TCP stack: KCP ACK-only datagrams go out as A (pure ACK), full-size data segments as A, and short segments (the end of a write burst) as PA. "cycle" - the fixed local_flag list is cycled per packet (the previous…. |
| `syn_first` | bool |  | v3.12.18 | syn_first is network.tcp.syn_first (v3.12.18 opt-in; v3.12.19 default TRUE). pck reverse only, MUST match both ends: the reverse dialer (server, foreign) does the mimic handshake itself (S, SA, A, then data) and the reverse listener (client, Iran) answers with SA, so a flow no longer starts with a bare data packet…. |
| `skip_syn_wait` | bool |  | v4.48.0 | A server flow whose first outbound packet finds no SYN normally waits up to 200 ms for it. With this on, the wait is skipped when the peer's data already arrived on that flow (its SYN was lost or the flow was evicted, so no SYN is coming). |
| `ttl` | string | "64" |  | On-wire IP realism (H2). TTL_ is "64" (default) or "auto" to read the kernel default from /proc/sys/net/ipv4/ip_default_ttl. DF_ sets the ipv4 Don't-Fragment bit (default true, matching Linux for PMTUD). Both are resolved into TTL/DF during validate. |
| `df` | bool | true |  |  |
| `wscale` | int | 7 |  | wscale is the TCP window scale shift advertised on the mimic handshake SYN/SYN-ACK. Default 7 matches modern Linux. 0-14 per RFC 7323. |
| `mss` | int |  |  | MSS overrides the MSS advertised on the handshake SYN/SYN-ACK (536-65535), as the ipv4 value; ipv6 advertises it minus 20. 0 (default) keeps the current behaviour: interface MTU - 40 (ipv4) / - 60 (ipv6). |
| `fin` | bool | true |  | FIN_ (H4) enables the TCP-like teardown on graceful flow close: the closing side sends FIN/ACK (seq = SND.NXT, FIN consumes one), the peer ACKs and answers with its own FIN/ACK, and the final ACK completes it. Default true. Old peers simply ignore the extra packets. |
| `fin_confirm_ms` | int | 1000 | v4.49.0 | A peer FIN that would close our session (passive close) is a hint first. The session closes only if no new data arrives from the peer within this many milliseconds; new data proves the FIN was injected, and it is ignored. 0 = default (1000); -1 = off: close at once (4.48.0). |

## `network.tcp.pcap`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `sockbuf` | int |  |  |  |
| `io` | string |  |  | V3.11.0 raw I/O backend (opt-in): "pcap" (default, libpcap) or "afpacket" (Linux AF_PACKET socket, in-kernel BPF port filter, recvmmsg/sendmmsg batches, reused buffers). Same frames on the wire; falls back to pcap if the socket cannot be opened. |
| `batch` | int |  |  | Packets per recvmmsg/sendmmsg call (afpacket, default 32, 1-256). |
| `shared` | bool |  |  | All raw conns of the process on one interface share one AF_PACKET rx and tx socket (afpacket only, default true). Each conn keeps its own TCP port, so the wire is unchanged. |

## `network.tcp.syn_auth`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.7.0 |  |
| `key` | string |  | v4.7.0 | Shared secret (&gt;= 16 characters). Empty = the transport key (kcp.key / carrier.key / ...). |

## `network.tpacket`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `profile` | string |  |  | Low / balanced / throughput |
| `block_size` | int |  |  | Bytes, multiple of the page size (4096) |
| `frame_size` | int |  |  | Bytes, &gt;= 2048, power of 2 recommended |
| `block_count` | int |  |  | Blocks in the ring |
| `timeout_ms` | int |  |  | TPACKET_V3 block retire timeout (ms) |
| `version` | int |  |  | 3 (default) or 2 |
| `fanout` | bool |  |  | Join a PACKET_FANOUT group (default false) |
| `fanout_group` | int |  |  | 1-65535 (default 0x5051); unique per process! |
| `fanout_mode` | string | "hash" |  | Hash (default) / lb / cpu |

## `network.xdp`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `mode` | string |  | v4.23.0 | Auto (try native, then generic), native, or generic (skb). |
| `queue` | int |  | v4.23.0 | Queue is the NIC RX/TX queue to bind (default 0). |
| `zerocopy` | bool |  | v4.23.0 | zerocopy asks the driver for zero-copy umem (falls back to copy). |
| `frame_size` | int |  | v4.23.0 | frame_size is the umem chunk size in bytes (default 2048, 2048-4096). |
| `num_frames` | int |  | v4.23.0 | num_frames is the number of umem chunks (default 4096, 256-65536, power of two). |

## `redirect[]`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `listen` | string |  | v4.19.0 |  |
| `mode` | string |  | v4.19.0 | Redirect (default) / tproxy |
| `allow_from` | list |  | v4.19.0 |  |

## `reload`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v3.14.0 |  |

## `server`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `addr` | string |  |  |  |
| `alt_ports` | list:int |  | v4.39.0 | Extra destination ports on the same IP as addr. Empty = only addr. After a failed handshake or a health reconnect the dialer tries the next port. At most 16. [4.39.0, client, opt-in] |
| `udp_max_conns` | int | 4096 |  | Server side (listen:) only. udp_max_conns caps the relayed UDP sockets of all clients together (0: 4096). udp_max_per_client caps them per client IP so one client cannot take every slot (0: no per-client cap). |
| `udp_max_per_client` | int |  |  |  |
| `deny_private` | bool |  |  | Refuse client TCP/UDP targets that resolve to loopback, private, link-local, CGNAT or unspecified addresses. Off by default: an authenticated client may reach the server's local networks, as before. [server, default false] |
| `deny_private_allow` | list |  | v4.36.0 | IP or CIDR entries that stay reachable when deny_private is on (intentional private targets). Empty and unused while deny_private is off. At most 64 entries. [4.36.0, server, opt-in] |

## `server.bridge`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.21.1 |  |
| `upstreams` | list |  | v4.21.1 | Client config files of the next hop(s), each one tunnel. |
| `mode` | string |  | v4.21.1 | "failover" (default) = first upstream that opens the stream; "round_robin" = start at the next upstream for each stream. |
| `direct` | list |  | v4.21.1 | Targets dialed from this server instead (IP, CIDR or host suffix such as ".ir"). |
| `auth` | string |  | v4.28.0 | "key" requires a transport key on this server so the bridge is not an open proxy; empty = unchanged (no new check). [4.28.0, opt-in] |

## `server.bridge.health`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.28.0 |  |
| `interval` | int |  | v4.28.0 | Interval seconds between probes (default 15, 5..300). |
| `timeout_ms` | int |  | v4.28.0 | timeout_ms per probe (default 3000, 200..60000). |
| `target` | string |  | v4.28.0 | Target host:port opened through the upstream (default 1.1.1.1:443). |

## `socks5[]`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `listen` | string |  |  |  |
| `username` | string |  |  |  |
| `password` | string |  |  |  |
| `allow_from` | list |  | v4.0.1 | Client source IPs or CIDRs that may use this listener (empty = everyone who can reach it), and destinations it refuses (CONNECT and UDP). Each deny_to entry is an IP, a CIDR, or (4.28.0) a domain / host suffix such as "evil.example" or ".ads" (matched case-insensitively against the CONNECT host). [4.0.1 opt-in ACL] |
| `deny_to` | list |  | v4.0.1 |  |

## `socks5[].users[]`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `username` | string |  | v4.19.0 |  |
| `password` | string |  | v4.19.0 |  |

## `stats`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  |  |  |
| `interval` | int | 30 |  | Seconds, default 30, min 5 |
| `path` | string | "/var/lib/paqet/stats.json" |  | Default /var/lib/paqet/stats.json |
| `http` | string |  |  | "127.0.0.1:PORT", empty = off |
| `prometheus` | bool |  |  | V3.10.0 Prometheus (also accepted as top-level metrics:) |
| `prometheus_listen` | string |  |  | Default 127.0.0.1:9100 |
| `prometheus_path` | string |  |  | Default /metrics |
| `dashboard` | bool |  | v4.0.1 | An HTML page at &lt;http&gt;/dashboard that polls the stats JSON (needs stats.http). [4.0.1 opt-in] |
| `alert_reconnects` | int |  | v4.0.1 | Log a warning event "reconnect_alert" when this many reconnects happen within 10 min. [4.0.1 opt-in, 0 = off] |

## `transport`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `protocol` | string |  |  |  |
| `conn` | int | server/kcp: 3, client/kcp: 16, webrtc: 3, grpc: 3, sshlike: 3, carrier: 3, ws: 3, hysteria2: 4, xhttp: 3, shadowtls: 3, tls: 3, dns: 1, cloud: 3, icmp: 1, quic: 4, reality: 3 |  |  |
| `session_engine` | string |  | v4.11.0 | "new" (default since 4.6.0; the unified session manager, internal/session, with the capability hello) or "legacy" (the 3.12.27 slot/health/reconnect code, kept as an opt-out). v2: transport.session.engine. Use EngineNew, not the raw value. |
| `stagger` | bool |  |  | Stagger (M1) spreads connection setup over time: a random pause of U[stagger_min, stagger_max] ms before opening each extra connection, and before each slot redials after a failure / server FIN, so the conn:N connections never (re)connect in lockstep. |
| `stagger_min` | int | 200 |  | Ms, default 50 |
| `stagger_max` | int | 800 |  | Ms, default 400 |
| `conn_lifetime` | int |  |  | conn_lifetime (M1), seconds: rotate each connection after conn_lifetime*U[0.7,1.3] (drawn per connection and per rotation), only while it carries no stream, make-before-break (the new connection takes over before the old one closes; the old one closes only once its streams are gone). 0 (default) = never rotate. |
| `flow_age` | int |  | v4.43.0 | Move each connection to a fresh flow (new session, new source port) after flow_age*U[0.8,1.2] even while it carries streams; the old one closes 1 s later. A flow move dials fresh (warm spares are as old as their dial). For paths that throttle a flow a few seconds into its life. |
| `flow_bytes` | int |  | v4.44.0 | Move each connection to a fresh flow once its TCP streams moved about flow_bytes*U[0.8,1.2] (both directions) on it. For paths that throttle a flow after a volume. Same needs and move as flow_age; either or both. [4.44.0, opt-in, client, 64 KiB-16 GiB, 0 = off] |
| `half_close` | bool |  |  | half_close relays TCP half-close: when one side finishes sending (EOF), only that direction is closed and the reply still flows back (request, EOF, response). Default false: the first side to finish closes both directions, as before. |
| `sticky` | bool |  |  | V3.9.0 survive routing blocks (opt-in): sticky never drops a still-open session for failed health checks or rotation while new dials fail, and defaults keepalive_tolerance to 3. keepalive_tolerance multiplies all smux keepalive timeouts (1..20). |
| `keepalive_tolerance` | int | 1 |  |  |
| `zombie_fast` | bool |  |  | A health ping that got no pong within its 3 s deadline while the server's KCP kept answering (ACKs arrive) and its smux layer delivered nothing for that whole time means the server no longer knows the session: reconnect at once instead of after 2*smuxkalive (20 s) of smux silence. |
| `pool` | int | client/quic: 2, client/kcp: 4, client/hysteria2: 2 |  | Keep this many extra fully handshaked idle connections ready (0 = off, default). A slot whose connection dies, or that rotates (conn_lifetime / port_hop), takes a warm one at once instead of dialing; the pool refills in the background with a jittered stagger. Max 16. [client] |
| `standby_backup` | int |  | v4.29.0 | Keep this many fully handshaked idle connections on the first fallback member so failover is near-instant. 0 = off (default). Needs transport.fallback. Max 16. Primary warm pool (transport.pool) is unchanged. [4.29.0, opt-in, client] |
| `mux` | string | "smux" |  | V3.12.0: stream multiplexer for every smux-based transport ("smux" default / "yamux"); both ends must match. |
| `mux_small_first` | int |  | v4.20.0 | Frames of at most this many bytes (DNS, keystrokes, ACK-sized writes) are sent before queued bulk frames. 0 = off (fair round robin as before). [4.20.0, local, smux] |
| `udp_priority` | bool |  | v4.28.0 | UDP streams mark every data frame for the urgent shaper lane so latency-sensitive UDP is not stuck behind bulk TCP. No wire change. Default false. [4.28.0, opt-in, smux] |
| `tcpbuf` | int | 32768 |  |  |
| `udpbuf` | int | 16384 |  |  |
| `fallback` | string |  |  | "tls", "reality", "ws", "grpc", or "xhttp" switches new connections from kcp/quic to that transport after fallback_after consecutive failed dials (default 2; a dial counts as good once a ping got its pong), and probes the primary again every fallback_retry seconds (default 300, 30-86400). |
| `fallback_after` | int |  |  |  |
| `fallback_retry` | int |  |  |  |
| `fallback_kind` | string |  | v3.15.0 | The tunnel group. "" / "fallback" = the behaviour above (one fallback). "failover" = an ordered list: fallback first, then fallback_tunnels (same names as fallback, each with its section); after fallback_after failed dials on a member the next one is used, the primary is probed every fallback_retry s and a probe…. |
| `fallback_tunnels` | list |  | v4.11.0 |  |
| `fallback_score` | string |  | v4.34.0 | "" / "rtt" = the home moves to the member with the best moving-average race time when it is clearly better (20% and 15 ms) or the home failed the race; "first" = the first finisher of each race becomes home (before 4.34.0). v2: transport.fallback.score. [4.34.0, fallback_kind auto] |
| `probe_cache` | string |  | v4.21.1 | A `paqet probe --cache` file; with fallback_kind failover or auto the group starts on the best ranked member of this server instead of the primary (auto: instead of the first race). Ignored when older than probe_cache_ttl s (default 86400). v2: transport.fallback.probe_cache(_ttl). [4.21.1, client, opt-in] |
| `probe_cache_ttl` | int |  | v4.21.1 |  |
| `shaping` | bool |  |  | One switch for the traffic-shaping options (kcp: padding, pad_dist exp, delack jitter, light send jitter; quic: padding, size_jitter; tls: mimic). Explicitly set options still win. Default false. Note kcp padding needs peers from v2.8+. |
| `stripe` | int | 1 |  | Carry each session over this many parallel underlay connections (1-16). Default 1 = off, wire unchanged. The server needs v2.9+ (it accepts striped and plain sessions alike). [client, tls/reality/ws/grpc/xhttp and their fallback use] |
| `stripe_peers` | list |  | v4.29.0 | Underlay addresses for multi-server stripe. When non-empty, each entry is one leg (up to 16); Stripe is ignored for the count. Empty = same-addr Dial as before. All peers must land on one server process for reassembly. Default off. [4.29.0, opt-in, client] |
| `config_check` | bool |  | v4.28.0 | Compare the must-match settings with the server at connect and log the ones that differ. [4.28.0, opt-in, client] |

## `transport.app_mimic`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.20.0 |  |
| `profile` | string |  | v4.20.0 | Web (default) / video / idle / file |
| `file` | string |  | v4.29.0 | YAML profile from `paqet pcapprofile` (sizes/gaps). When set, Profile may be "file" or left as the file's name; presets ignored. [4.29.0, opt-in] |
| `budget` | int |  | v4.20.0 | Budget caps the cover traffic per session in KB/s (default 32). |

## `transport.carrier`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `type` | string | tls: "tls", ws: "wssmux", carrier: "tcpmux" |  |  |
| `base` | string | "tcp" |  |  |
| `security` | string | tls: "tls", ws: "tls", carrier: "none" |  |  |
| `framing` | string | tls: "raw", ws: "ws", carrier: "raw" |  |  |
| `service_name` | string | "paqet.Tunnel" |  | V3.8.0 grpc framing: /&lt;service_name&gt;/Tun |
| `decoy` | string |  |  | V3.9.0 (server): decoy for failed auth, see transport.reverse.decoy. forward:H:P also serves the site on tls, ws, h2, grpc and http_upgrade carriers since 4.8.0 (web fallback, tnet/carrier/webfallback.go). |
| `probe_guard` | bool |  | v4.50.0 | A connection that fails before authentication (fet_prefix, http_proxy/shadowsocks front, security handshake, http_upgrade, key auth, silent timeout) is never closed at once: with no decoy it is read and discarded for a random 3-20 s and then closed with a normal FIN (decoy "close"), so a prober sees no instant…. |
| `noise_tag` | bool |  | v4.51.0 | Security noise only, BOTH sides: the client sends a keyed tag (HMAC over a per-minute counter and its handshake key) right after its first handshake key; the server checks it (clock skew up to about two minutes) and refuses replays before it writes a byte. A missing or wrong tag gets no answer. Tag and no-tag sides do not interoperate. [4.51.0, opt-in, default false] |
| `mode` | string |  |  | "" / auto / bond / multipath (4.1.0) / hash (4.18.0) |
| `probe_interval` | int | 300 |  | Auto: seconds between re-probes (default 300) |
| `addr` | string |  |  | Client: server host:port |
| `listen` | string |  |  | Server: listen address |
| `key` | string |  |  |  |
| `auth_skew_sec` | int |  | v4.35.0 | The server rejects auth hellos whose hidden timestamp is more than 5 min off (replays across restarts) and proves the key back to the client, which then requires that proof. |
| `strict_auth` | bool |  |  |  |
| `auth_padding` | bool |  | v4.11.0 | Random-length padding after the auth hello and the server's answer (lengths derived from the key and nonce, nothing sent in clear). Not compatible with a peer that has it off. [4.8.0, BOTH sides, opt-in] |
| `replay_file` | string |  | v4.11.0 | Keep the auth hello replay cache in this file so a restart does not forget the hellos of the last minutes. |
| `quic_reset` | bool |  | v3.13.1 | The quic listener gets a stateless-reset key derived from the carrier key, so after a restart it answers the peers' old connections with a stateless reset and they redial at once instead of waiting for the 60 s QUIC idle timeout (c-quic srv-kill ~60 s, sometimes ~80 s). |
| `sni` | string | tls: "www.microsoft.com", ws: "www.bing.com", carrier: "www.bing.com" |  | Tls: ClientHello SNI (default www.bing.com) |
| `server_name` | string | tls: "www.microsoft.com", ws: "localhost", carrier: "www.bing.com" |  | Tls: key-derived cert CN (default = sni) |
| `cert` | string |  |  | Tls server: real cert (else key-derived + pinned) |
| `cert_key` | string |  |  |  |
| `fingerprint` | string | "firefox" |  | Tls client uTLS fingerprint (default firefox) |
| `host` | string | tls: "www.microsoft.com", ws: "www.bing.com", carrier: "www.bing.com" |  | Ws/h2 Host header (default = sni) |
| `path` | string | tls: "/api/v1/stream", ws: "/paqet", carrier: "/api/v1/stream" |  | Ws/h2 path (default /api/v1/stream) |
| `cipher` | string |  | v4.20.0 | Record cipher. "" keeps ChaCha20-Poly1305 only; with any value the responder accepts both ciphers and the initiator sends chacha20-poly1305, aes-256-gcm, or with auto AES-GCM on CPUs with AES instructions. [4.20.0, security noise] |
| `noise_pattern` | string |  | v4.20.0 | "ik" = Noise IKpsk2 with key-derived statics instead of NNpsk0. [4.20.0, security noise, BOTH sides] |
| `session_ticket` | bool |  | v4.20.0 | TLS 1.3 session resumption. Server ticket keys derive from the carrier key (they survive restarts); the client caches tickets. No 0-RTT data. [4.20.0, security tls / base quic] |
| `chrome_initial` | bool |  | v4.20.0 | The first Initial packets are rebuilt like Chrome's (ClientHello split into shuffled CRYPTO frames with PING and PADDING). [4.20.0, base quic, client] |
| `udp_gso` | bool |  | v4.20.0 | Batched KCP datagrams to one peer go out as one UDP_SEGMENT send (GSO) and the socket receives with UDP_GRO; local only, no wire change. [4.20.0, base udp, Linux] |
| `preset` | string | tls: "speed", ws: "speed" |  | Performance / socket preset: speed / stable / lowmem ("" = stable). |
| `smuxbuf` | int | 4194304 |  |  |
| `streambuf` | int | 2097152 |  |  |
| `smuxkalive` | int | tls: 10, ws: 10, carrier: 15 |  |  |
| `sockbuf` | int | tls: 4194304, ws: 4194304 |  | SO_SNDBUF/SO_RCVBUF bytes (0 = kernel) |
| `keepalive` | int | 15 |  | TCP keepalive seconds |
| `tcp_cc` | string |  |  |  |
| `max_age` | int |  |  | Anti-censorship: rotate (close+redial) each carrier connection after max_age seconds (pool-rotate, 0 = off; +-20% jitter). |
| `max_bytes` | int |  | v4.18.0 | Rotate a carrier connection once it has carried about this many bytes (+-20 %), the same way as max_age, so no single flow grows past a per-flow volume limit. 0 = off. [4.18.0, client, opt-in] |
| `tls_fragment` | string |  |  | tls_fragment splits the ClientHello: "" / "off" (default), "tlshello" (several TLS records in one TCP write, like xray fragment packets: tlshello), "tcp" (one record in several TCP segments), "both" (several records, each its own TCP segment). |
| `tls_fragment_size` | string | "40-120" |  | "min-max" bytes per piece (default "40-120"). |
| `tls_fragment_delay` | string | "5-15" |  | "min-max" ms between pieces for tcp/both (default "5-15"). |
| `record_min` | int |  |  | Post-handshake record shaping. Writes are cut into TLS records of random size in [record_min, record_max] and tiny writes are coalesced for up to coalesce_ms. 0 = off. [bytes] |
| `record_max` | int |  |  |  |
| `coalesce_ms` | int |  |  |  |
| `ech` | bool |  |  | Encrypted Client Hello (CDN transports; needs a CDN zone with ECH enabled, e.g. Cloudflare). The outer SNI becomes the provider's public name; sni/host stay inside the encrypted part. v3.5.0: default on for CDN clients. |
| `ech_config` | string |  |  | Static base64 ECHConfigList (skips the DNS lookup). |
| `ech_domain` | string | "crypto.cloudflare.com" |  | Name whose DNS HTTPS record carries the provider's ECH config (default "crypto.cloudflare.com"). |
| `ech_dns` | list | ["1.1.1.1:53", "208.67.222.222:53", "178.22.122.100:53"] |  | Plain-UDP DNS servers for that lookup (default 1.1.1.1, 208.67.222.222, 178.22.122.100). |
| `smuxktimeout` | int |  |  | smuxktimeout (both), seconds: smux keepalive timeout (session is closed when nothing arrives for this long). 0 = 4 x smuxkalive (the old fixed value). Raise on slow or lossy lines. |
| `tcp_cc` | string |  |  | Kernel TCP congestion control set on this transport's TCP sockets, e.g. "bbr". Empty (default) keeps the system default. Local only, wire-compatible. [both, v3.2.0, WatTunnel "tcp-cc"] |
| `pool` | int | 1 |  | ---- v3.7.0 (Backhaul-style kernel path; all opt-in, 0/"" = old behavior) Pool: smux sessions (separate TCP/UDP flows) pre-established per transport.conn slot; new streams go to the least-loaded live session, dead sessions are replaced in the background (Backhaul connection_pool / mux_con). 0/1 = one session (v3.6…. |
| `pool_max` | int | 1 |  | The server may ask the client to grow the pool up to pool_max when sessions get busy (Backhaul aggressive_pool). [needs control] |
| `control` | bool |  |  | A dedicated control stream per session (heartbeat with RTT, dead-session detection, server-driven pool growth). Both sides must enable it. |
| `heartbeat` | int | 10 |  | Control heartbeat seconds (default 10) |
| `mux_version` | int | 2 |  | Smux tuning (Backhaul mux_*). Defaults: version 2, frame 32768. |
| `mux_framesize` | int | 32768 |  |  |
| `nodelay` | bool | true |  | Socket tuning (Backhaul nodelay / mss / so_rcvbuf / so_sndbuf). default true (Go default) |
| `mss` | int |  |  |  |
| `so_rcvbuf` | int |  |  |  |
| `so_sndbuf` | int |  |  |  |
| `write_batch` | int |  |  | Coalesce small smux frames into one write of up to this many bytes (fewer TLS records/syscalls). 0 = off. |
| `dial_timeout` | int | 10 |  | Seconds (default 10) |
| `kcp_nodelay` | int |  |  | UDP base: KCP forward error correction (WatTunnel/BackPack fec). v3.11.0 KCP tuning for packet bases (udp/kcp, pck, icmp). Unset = the built-in values (nodelay 1, interval 20, resend 2, nc 1, window 1024 / preset, mtu 1350). Not negotiated: windows and interval are local; mtu must fit the path on both sides. |
| `kcp_interval` | int |  |  | Ms, 10-5000 |
| `kcp_resend` | int |  |  |  |
| `kcp_nc` | int |  |  |  |
| `kcp_sndwnd` | int |  |  |  |
| `kcp_rcvwnd` | int |  |  |  |
| `kcp_mtu` | int |  |  | KCPMTU is the largest segment this side sends; the peer accepts any size up to 1500, so the two sides may differ (directional MTU). |
| `mtu_auto` | bool |  | v4.28.0 | Probe the UDP path MTU once at dial and clamp kcp_mtu to it (min 576, max kcp_mtu or 1350). Default false = fixed kcp_mtu as today. Kernel TCP still uses Linux PMTUD. [4.28.0, opt-in] |
| `kcp_idle_interval` | int |  |  | A session with no traffic for kcp_idle_after seconds (default 5) ticks at this slower interval instead of kcp_interval; any write or received packet restores the fast interval at once. Local only (no wire change). [ms, 0 = off] |
| `kcp_idle_after` | int |  |  |  |
| `kcp_idle_quiet` | bool |  | v4.42.0 | As transport.kcp.idle_quiet; heartbeats, pings and keepalives no longer hold the session out of the idle tick, and kcp_idle_after is not raised for the heartbeat. [4.42.0, opt-in, local only] |
| `kcp_ack_delay` | bool |  |  | Batch KCP ACKs per kcp_interval instead of sending one right after every input. Fewer ACK packets under load (less wire overhead on pck/icmp/udp carriers) at the cost of up to one interval of extra ACK latency. [v3.12.4, opt-in, local only, default false] |
| `kcp_congestion` | string |  | v4.11.0 | The KCP sender's congestion control on packet bases, as transport.kcp.congestion: bbr (delay/bandwidth model with pacing), true (KCP's own cwnd) or false (none). Unset keeps kcp_nc. Only send timing changes. [4.11.0, opt-in, local only] |
| `brutal_up` | int |  | v4.28.0 | Send rate when kcp_congestion is brutal (default 100). Local only; peer needs nothing. [4.28.0, Mbps] |
| `fec_data` | int |  |  |  |
| `fec_parity` | int |  |  |  |
| `fake_sni` | string |  |  | Inject one decoy ClientHello with this SNI before the real one (needs network: section with interface + router MAC, like protocol tls fake_sni). [client, security tls, forward direction] |
| `fake_sni_mode` | string | "seq" |  | Seq (default) / ttl / overlap / synfin / blender |
| `fake_sni_ttl` | int | 3 |  | Ttl mode (default 3) |
| `verify` | string | ws: "system" |  | "" / pin = key-derived pinned cert (system CA when cert is set), system = system CA (CDN / real cert), none = skip. [client tls] |
| `face` | string |  | v4.0.0 | Packet face of the raw road: "tls" frames every packet as a TLS application-data record, "ssh" as an SSH binary packet (after one identification line). Empty / "none" = plain pck packets (the 3.16.1 wire). [4.0.0, opt-in, base pck only] |

## `transport.carrier.bgp_mimic`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.29.0 |  |

## `transport.carrier.compress`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.19.0 |  |
| `level` | int |  | v4.19.0 |  |

## `transport.carrier.dns`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `mode` | string |  | v3.12.20 | "resolver" (default) uses recursive Resolvers; "raw" (v3.11.0) sends DNS-formatted UDP straight to the foreign authoritative server (dns.addr / server.addr), no resolver hop. [client] |
| `addr` | string |  | v3.12.20 | Foreign authoritative host:port. Empty = server.addr (filled during load). [client, mode=raw] |
| `domain` | string |  | v3.12.20 | The zone delegated (NS record) to the server, e.g. "t.example.com". Every query is &lt;data&gt;.&lt;domain&gt;. [both] |
| `resolvers` | list |  | v3.12.20 | Recursive resolvers, used according to resolver_mode. |
| `resolver_mode` | string |  | v3.12.20 | "round_robin" (default) or "latency" (prefer the currently fastest up resolver; falls back to round_robin while still warming). [client] |
| `listen` | string |  | v3.12.20 | UDP address of the authoritative server (default ":53"). [server] |
| `listen_tls` | string |  | v3.12.20 | Optional DoT listen address, e.g. ":853". Needs tls_cert and tls_key. Empty: DoT off (current behaviour). [server] |
| `tls_cert` | string |  | v3.12.20 | PEM paths for listen_tls. [server] |
| `tls_key` | string |  | v3.12.20 |  |
| `key` | string |  | v3.12.20 | Shared secret, &gt;= 16 characters; keys the KCP block cipher exactly like transport.kcp.key. [both] |
| `stateless_reset` | bool |  | v3.12.20 | The server answers packets of a KCP conversation it does not know (it restarted) with an authenticated reset, and the client then redials at once instead of after 4 failed health checks (~60s). Needs an encrypting block. |
| `conv_stamp` | bool |  | v4.49.1 | As transport.kcp.conv_stamp. The dialer stamps its conversation id; the server drops stale or replayed session starts. Old peers interoperate (tnet/kcp/convstamp.go). [both, 4.49.1, default true] |
| `replay_guard` | bool |  | v4.49.1 | As transport.icmp.replay_guard. [server, 4.49.1, default false] |
| `block` | string |  | v3.12.20 | KCP cipher, same names as transport.kcp.block (default "aes"; "null"/"none" are refused). [both] |
| `rr` | string |  | v3.12.20 | Answer / query record type: "txt" (default), "null", or "cname". Both ends must match. See README for trade-offs. [both] |
| `mtu` | int |  | v3.12.20 | Max KCP datagram size in bytes. 0 (default) = the most that fits in one query name for Domain (about 138 for a 13-character domain). Must be equal on both ends; a smaller value is allowed. [both] |
| `peer_idle_sec` | int |  | v4.28.0 | Seconds a silent DNS client may stay before its queue is dropped (default 120; was a fixed 2 min). [server, 4.28.0, opt-in] |
| `inflight` | int |  | v3.12.20 | Max concurrent data queries (default 64). [client] |
| `pollers` | int |  | v3.12.20 | Long-poll queries kept open to fetch downstream data while the client has nothing to send (default 2). [client] |
| `qps` | int |  | v3.12.20 | Soft cap on queries per second across all resolvers (0 = unlimited, the previous behaviour). Use e.g. 50–200 against public resolvers so they do not rate-limit or ban the client. [client] |
| `auto` | bool |  | v3.12.20 | Adapt inflight, qps (when set, as the ceiling) and the upstream datagram size (&lt;= mtu) to the measured fail ratio and RTT. Default false: the manual knobs are used unchanged. [client] |
| `hold` | int |  | v3.12.20 | Hold (server), ms: how long an empty poll is held open waiting for downstream data before an empty answer (default 400; keep it well below resolver timeouts). |
| `timeout` | int |  | v3.12.20 | Timeout (client), ms: per-query wait for the answer (default 1500). |
| `max_response` | int |  | v3.12.20 | Cap on the UDP answer size in bytes (default 1232, the common EDNS0 size; never above the size the query offers). [server] |
| `sndwnd` | int |  | v3.12.20 | KCP windows (segments) and smux buffers. |
| `rcvwnd` | int |  | v3.12.20 |  |
| `smuxbuf` | int |  | v3.12.20 |  |
| `streambuf` | int |  | v3.12.20 |  |
| `smuxkalive` | int |  | v3.12.20 |  |
| `mux_version` | int |  | v4.11.0 | Phase 2: smux version 1/2 (0 = 2, the fixed 3.12.27 value) |
| `mux_framesize` | int |  | v4.11.0 | Phase 2: smux frame 1024-65535 (0 = 32768) |
| `reverse` | bool |  | v4.21.1 | Allow transport.reverse. The abroad server sends raw DNS queries straight to reverse.addr and the Iran client answers as the authoritative server on reverse.listen (resolvers are not used). false = the 3.12.20 rule: dns with reverse is refused. [4.21.1, carrier base dns, BOTH sides, opt-in] |
| `wire` | string |  | v4.21.1 | "v2" = 6-byte query header (3-byte client id, 3-byte nonce; v1 has 4+4) and 1-byte datagram lengths in answers (kcp engine), so each query and answer carries a little more data; the default mtu grows by 2. "" = v1 (unchanged). [4.21.1, BOTH sides, opt-in] |
| `race` | int |  | v4.21.1 | Send every query to this many different resolvers at once (2-4) and use every answer; a slow or lossy resolver no longer stalls the tunnel. 0 = off. [4.21.1, client, resolver mode, opt-in] |
| `engine` | string |  | v4.21.1 | "quic" = QUIC (TLS 1.3, key-derived identity) over the DNS packet path, with QUIC packets split into fragments that fit the queries and answers. "" = kcp (unchanged). [4.21.1, carrier base dns only, BOTH sides, opt-in] |

## `transport.carrier.dns.key_rotation`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `previous` | string |  | v3.15.0 | The key being retired |
| `until` | string |  | v3.15.0 | RFC 3339; after it only key is accepted |
| `identity` | string |  | v4.0.1 | "previous" makes the server present the identity of the previous key until Until, so clients still on it keep connecting; clients that moved to the new key accept either identity while they have the same key_rotation. "" = current key. [4.0.1, carrier with a key-derived TLS identity: tls, h2, grpc, wss, quic ...] |

## `transport.carrier.dns.mimic`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v3.12.20 |  |
| `qtypes` | list |  | v3.12.20 |  |
| `rotate_tunnel_type` | bool |  | v3.12.20 |  |
| `domains` | list |  | v3.12.20 |  |
| `decoy_ratio` | float |  | v3.12.20 |  |
| `qps` | int |  | v3.12.20 |  |
| `burst` | int |  | v3.12.20 |  |
| `max_udp` | int |  | v3.12.20 |  |
| `jitter_ms` | int |  | v3.12.20 |  |
| `edns` | bool |  | v3.12.20 |  |
| `edns_options` | list:int |  | v3.12.20 |  |
| `hold_jitter_ms` | int |  | v3.12.20 |  |
| `label_min` | int |  | v3.12.20 |  |
| `label_max` | int |  | v3.12.20 |  |

## `transport.carrier.fet_prefix`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.18.0 |  |
| `len` | int |  | v4.18.0 | Random prefix length, 6..64 (default 8) |
| `text` | string |  | v4.18.0 | Fixed prefix instead of random bytes |

## `transport.carrier.halfduplex`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.1.0 |  |
| `intro` | string |  | v4.28.0 | "" / "plain" = the 4.27.0 cleartext leg intro; "keyed" = the client sends a keyed intro that looks random and has a random length, and the server refuses plain intros. |
| `key` | string |  | v4.28.0 | Secret for keyed intros; default the block key (carrier.key, transport.&lt;p&gt;.key). reality has no shared key and needs it. [4.28.0] |
| `pair_wait` | int |  | v4.28.0 | How long a lone leg waits for its partner. 0 = 10. [server, seconds, 4.28.0] |
| `max_pending` | int |  | v4.28.0 | Legs that may wait for a partner at once; more are closed. 0 = 256. [server, 4.28.0] |

## `transport.carrier.halfduplex.down`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `base` | string |  | v4.28.0 | Udp (kcp over kernel UDP) or pck (raw fake TCP) |
| `addr` | string |  | v4.28.0 | Client: server address of the down leg |
| `listen` | string |  | v4.28.0 | Server: listen address of the down leg |

## `transport.carrier.http_mimic`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  |  |  |
| `port` | int |  |  | TCP port stamped on forged segments (0 = 80). |
| `host` | string |  |  | Host / Path / Method / user_agent / content_type for requests. |
| `path` | string |  |  |  |
| `method` | string |  |  | Default POST |
| `user_agent` | string |  |  |  |
| `content_type` | string |  |  |  |
| `chunked` | bool |  |  | Transfer-Encoding: chunked instead of Content-Length. |
| `response_style` | bool |  |  | Shape replies as HTTP responses. Default true. Client/dialer always sends requests. [server/Iran in reverse] |
| `status` | int |  |  | Status for responses (default 200). |

## `transport.carrier.http_proxy`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.4.0 |  |
| `target` | string |  | v4.4.0 | Port in the CONNECT line |
| `require_auth` | bool |  | v4.7.0 | Answer CONNECTs without the client's key-derived Proxy-Authorization with 407 like an authenticating proxy. Clients from 4.7.0 always send it; older clients do not, so turn it on only after every client is 4.7.0+. [server, 4.7.0, default false] |

## `transport.carrier.http_upgrade`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.1.0 |  |
| `host` | string |  | v4.1.0 |  |
| `path` | string |  | v4.1.0 |  |
| `method` | string |  | v4.1.0 |  |
| `upgrade` | string |  | v4.1.0 | Empty = split mode |

## `transport.carrier.hysteria2`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `key` | string |  | v3.16.0 |  |
| `road` | string |  | v3.16.0 | Faketcp (default, Iran-friendly raw TCP mimic) or udp (kernel UDP; mainly foreign-side or as a failover member). |
| `obfs` | bool |  | v3.16.0 | Salamander on (default true). Kind is informational. |
| `obfs_kind` | string |  | v3.16.0 | Salamander (only) |
| `congestion` | string |  | v3.16.0 | Congestion / bandwidth mirror transport.quic. bbr / brutal / reno |
| `brutal_up` | int |  | v3.16.0 |  |
| `brutal_down` | int |  | v3.16.0 |  |
| `alpn` | string |  | v3.16.0 |  |
| `sni` | string |  | v3.16.0 |  |
| `mtu` | int |  | v3.16.0 |  |
| `idle_timeout` | int |  | v3.16.0 |  |
| `keepalive` | int |  | v3.16.0 |  |
| `stream_window` | int |  | v3.16.0 |  |
| `conn_window` | int |  | v3.16.0 |  |
| `padding` | bool |  | v3.16.0 |  |
| `pad_max` | int |  | v3.16.0 |  |
| `masquerade` | string |  | v3.16.0 | What unauthenticated HTTP/3 requests get: "" = 404 (as hy2), http(s)://... = reverse proxy, file:///dir = static files, string:&lt;text&gt; = 200 text (v3.16.1). [server, needs http3] |
| `http3` | bool |  | v3.16.0 | Real hy2 auth (HTTP/3 POST /auth -&gt; 233, headers Hysteria-Auth/-CC-RX/-Padding) and hy2 TCPRequest stream framing. Default false = the 3.16.0 first-stream frame (wire-incompatible). [v3.16.1] |
| `port_range` | string |  | v4.19.0 | port_range + hop_interval (4.19.0, opt-in): dest port hopping. The client sends to a port in the range and rotates every hop_interval seconds (0 = pick once per dial). The server listens on every port in the range (at most 32). Format "443-460". |
| `hop_interval` | int |  | v4.19.0 |  |

## `transport.carrier.hysteria2.layout_rotate`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.29.0 |  |
| `period_sec` | int |  | v4.29.0 | Default 300 |
| `skew_sec` | int |  | v4.29.0 | Default 60 |
| `fallback` | bool |  | v4.29.0 | Default true |
| `key` | string |  | v4.29.0 | Optional; empty = use transport/carrier key |

## `transport.carrier.icmp`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `key` | string |  |  | Shared secret, &gt;= 16 characters; keys the KCP cipher. [both] |
| `block` | string |  |  | KCP cipher name (default "aes"; not none/null). [both] |
| `id` | int |  |  | ICMP echo identifier 1–65535. 0 (default) = derived from the key (pbkdf2, non-zero). Both ends must match. [both] |
| `mtu` | int |  |  | Max KCP datagram in the ICMP payload (default 1200; leave headroom for Ethernet/IP/ICMP headers on a 1500-byte link). [both] |
| `ignore_echo` | bool |  |  | If true (default), try to set net.ipv4.icmp_echo_ignore_all=1 for the process lifetime so the kernel does not auto-reply; restored on exit when we set it. [server] |
| `sndwnd` | int |  |  |  |
| `rcvwnd` | int |  |  |  |
| `smuxbuf` | int |  |  |  |
| `streambuf` | int |  |  |  |
| `smuxkalive` | int |  |  |  |
| `mux_version` | int |  | v4.11.0 | Phase 2: smux version 1/2 (0 = 2, the fixed 3.12.27 value) |
| `mux_framesize` | int |  | v4.11.0 | Phase 2: smux frame 1024-65535 (0 = 32768) |
| `stateless_reset` | bool |  |  | Same as kcp.stateless_reset — a restarted server answers packets of a session it does not know with an authenticated reset and the client redials at once instead of after the keepalive timeout. Both ends must enable it. v3.5.0 default true. [both, default true since v3.5.0] |
| `nat_ids` | bool |  |  | Accept echo requests whose id a NAT rewrote and key sessions by client IP + echo id, so several clients behind one NAT/CGNAT address coexist. Replies echo the request's id (identical to before when no NAT rewrites it). [server, default false] |
| `replay_guard` | bool |  |  | Drop replayed conversation starts, as transport.kcp.replay_guard. [server, default false] |
| `conv_stamp` | bool |  | v4.49.1 | As transport.kcp.conv_stamp. [both, 4.49.1, default true] |
| `zombie_detect` | bool |  |  | Track smux-level liveness so the client health check can drop a session the server no longer knows. v3.5.0 default true. [default false] |
| `request_type` | int |  |  | V3.12.0 precise ICMP control (both ends must agree): type/code of client-&gt;server packets (request_*, default 8/0 = echo request) and server-&gt;client packets (reply_*, default 0/0 = echo reply). |
| `request_code` | int |  |  |  |
| `reply_type` | int |  |  |  |
| `reply_code` | int |  |  |  |

## `transport.carrier.icmp.key_rotation`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `previous` | string |  | v3.15.0 | The key being retired |
| `until` | string |  | v3.15.0 | RFC 3339; after it only key is accepted |
| `identity` | string |  | v4.0.1 | "previous" makes the server present the identity of the previous key until Until, so clients still on it keep connecting; clients that moved to the new key accept either identity while they have the same key_rotation. "" = current key. [4.0.1, carrier with a key-derived TLS identity: tls, h2, grpc, wss, quic ...] |

## `transport.carrier.icmp.ping6`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.1.0 |  |
| `mode` | string |  | v4.1.0 | 6in4 / echo |
| `outer` | string |  | v4.3.0 | Icmp / proto41 (default icmp) |
| `src` | string |  | v4.1.0 | Inner ipv6 |
| `dst` | string |  | v4.1.0 |  |

## `transport.carrier.inner_pad`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.18.0 |  |
| `frames` | int |  | v4.18.0 | Padded writes per direction (default 8, max 64) |
| `min` | int |  | v4.18.0 | Smallest padded frame (default 100) |
| `max` | int |  | v4.18.0 | Largest padded frame (default 1200, max 16000) |

## `transport.carrier.layout_rotate`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.29.0 |  |
| `period_sec` | int |  | v4.29.0 | Default 300 |
| `skew_sec` | int |  | v4.29.0 | Default 60 |
| `fallback` | bool |  | v4.29.0 | Default true |
| `key` | string |  | v4.29.0 | Optional; empty = use transport/carrier key |

## `transport.carrier.ntp_mimic`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  |  |  |
| `port` | int |  |  | Default 123 |

## `transport.carrier.pipeline`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `road` | string |  | v4.0.0 | Tcp / udp / faketcp / icmp / dns / ustcp / raw |
| `reliability` | string |  | v4.0.0 | None / kcp / quic |
| `secure` | string |  | v4.0.0 | None / noise / tls / reality / shadowtls / sshlike / hysteria2 |
| `shape` | list |  | v4.0.0 | Ws / h2 / grpc / tlsrecord / sshpacket (at most one framing, one face) |
| `mux` | string |  | v4.0.0 | Smux (yamux: transport.mux) |

## `transport.carrier.reality`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `listen` | string |  | v4.0.0 | Kernel TCP address, e.g. ":443". [server] |
| `addr` | string |  | v4.0.0 | Server's reality address, e.g. "1.2.3.4:443". [client] |
| `road` | string |  | v4.0.1 | "" or "tcp" = kernel TCP (default). "raw" or "ustcp" = userspace TCP (gVisor) over the raw packet road; needs a network: block (and typically network.firewall_guard, or engine xdp so the kernel never sees the handshake). [4.0.1 / 4.23.0] |
| `dest` | string |  | v4.0.0 | Real TLS site to proxy unauthenticated clients to, host:port (e.g. "www.microsoft.com:443"). [server] |
| `server_names` | list |  | v4.0.0 | Acceptable ClientHello SNI values. [server] |
| `server_name` | string |  | v4.0.0 | SNI to send (must be in the server's list). [client] |
| `sni` | string |  | v4.0.0 | Alias of server_name |
| `sni_list` | list |  | v4.0.0 | Random SNI per connection; every entry must be in the server's server_names. Empty: server_name. [client, optional] |
| `private_key` | string |  | v4.0.0 | X25519 private key, 32 bytes as standard or raw base64 (same as `xray x25519` output). [server] |
| `public_key` | string |  | v4.0.0 | Matching x25519 public key, base64. [client] |
| `short_id` | string |  | v4.0.0 | short_id (client) / short_ids (server): 0–16 hex chars (even length). Empty short id is allowed when the server lists "". |
| `short_ids` | list |  | v4.0.0 |  |
| `fingerprint` | string |  | v4.0.0 | UTLS ClientHello: firefox (default), chrome, safari, edge, ios, or rotate/random/pinned (see tnet/fp). [client] |
| `show` | bool |  | v4.0.0 | Log REALITY debug lines (default false). |
| `detect_gap_ms` | int |  | v4.0.0 | At start the server learns the dest's post-handshake record sizes by reading a real handshake for 5s, and client connections wait for that (reality start/restart ~5.5s). With e.g. 800 the read ends once the dest has been quiet for 800ms (~1s total). |
| `smuxbuf` | int |  | v4.10.0 | Smux buffers (same defaults as tls). |
| `streambuf` | int |  | v4.10.0 |  |
| `smuxkalive` | int |  | v4.0.0 |  |
| `mux_version` | int |  | v4.0.0 | Phase 2: smux version 1/2 (0 = 2, the fixed 3.12.27 value) |
| `mux_framesize` | int |  | v4.0.0 | Phase 2: smux frame 1024-65535 (0 = 32768) |
| `tls_fragment` | string |  | v4.0.0 | tls_fragment splits the ClientHello: "" / "off" (default), "tlshello" (several TLS records in one TCP write, like xray fragment packets: tlshello), "tcp" (one record in several TCP segments), "both" (several records, each its own TCP segment). |
| `tls_fragment_size` | string |  | v4.0.0 | "min-max" bytes per piece (default "40-120"). |
| `tls_fragment_delay` | string |  | v4.0.0 | "min-max" ms between pieces for tcp/both (default "5-15"). |
| `record_min` | int |  | v4.0.0 | Post-handshake record shaping. Writes are cut into TLS records of random size in [record_min, record_max] and tiny writes are coalesced for up to coalesce_ms. 0 = off. [bytes] |
| `record_max` | int |  | v4.0.0 |  |
| `coalesce_ms` | int |  | v4.0.0 |  |
| `ech` | bool |  | v4.0.0 | Encrypted Client Hello (CDN transports; needs a CDN zone with ECH enabled, e.g. Cloudflare). The outer SNI becomes the provider's public name; sni/host stay inside the encrypted part. v3.5.0: default on for CDN clients. |
| `ech_config` | string |  | v4.0.0 | Static base64 ECHConfigList (skips the DNS lookup). |
| `ech_domain` | string |  | v4.0.0 | Name whose DNS HTTPS record carries the provider's ECH config (default "crypto.cloudflare.com"). |
| `ech_dns` | list |  | v4.0.0 | Plain-UDP DNS servers for that lookup (default 1.1.1.1, 208.67.222.222, 178.22.122.100). |
| `smuxktimeout` | int |  | v4.0.0 | smuxktimeout (both), seconds: smux keepalive timeout (session is closed when nothing arrives for this long). 0 = 4 x smuxkalive (the old fixed value). Raise on slow or lossy lines. |
| `tcp_cc` | string |  | v4.0.0 | Kernel TCP congestion control set on this transport's TCP sockets, e.g. "bbr". Empty (default) keeps the system default. Local only, wire-compatible. [both, v3.2.0, WatTunnel "tcp-cc"] |

## `transport.carrier.reality.halfduplex`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.27.0 |  |
| `intro` | string |  | v4.28.0 | "" / "plain" = the 4.27.0 cleartext leg intro; "keyed" = the client sends a keyed intro that looks random and has a random length, and the server refuses plain intros. |
| `key` | string |  | v4.28.0 | Secret for keyed intros; default the block key (carrier.key, transport.&lt;p&gt;.key). reality has no shared key and needs it. [4.28.0] |
| `pair_wait` | int |  | v4.28.0 | How long a lone leg waits for its partner. 0 = 10. [server, seconds, 4.28.0] |
| `max_pending` | int |  | v4.28.0 | Legs that may wait for a partner at once; more are closed. 0 = 256. [server, 4.28.0] |

## `transport.carrier.reality.halfduplex.down`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `base` | string |  | v4.28.0 | Udp (kcp over kernel UDP) or pck (raw fake TCP) |
| `addr` | string |  | v4.28.0 | Client: server address of the down leg |
| `listen` | string |  | v4.28.0 | Server: listen address of the down leg |

## `transport.carrier.rtmp_mimic`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.29.0 |  |
| `chunk_size` | int |  | v4.29.0 | chunk_size is the RTMP chunk size (default 128, 1-65536). |

## `transport.carrier.rtp_mimic`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  |  |  |
| `port_min` | int |  |  | Local+remote UDP port window (default 10000-20000). |
| `port_max` | int |  |  |  |
| `payload_type` | int |  |  | RTP PT (default 111 = dynamic opus-like). |
| `clock_rate` | int |  |  | clock_rate Hz for timestamp advance (default 48000). |
| `frame_ms` | int |  |  | Nominal frame duration for timestamp/pacing (default 20). |
| `payload_min` | int |  |  | SRTP-looking body size before the 10-byte auth tag. |
| `payload_max` | int |  |  |  |
| `auth_tag` | int |  |  | Trailing bytes mimicking SRTP HMAC (default 10). |
| `ssrc` | int |  |  | Fixed SSRC (0 = random per session). |
| `max_pps` | int |  |  | Soft rate limit packets/sec (0 = unlimited). |

## `transport.carrier.shadowsocks`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.4.0 |  |
| `password` | string |  | v4.4.0 | Empty = carrier key |
| `method` | string |  | v4.4.0 | Default chacha20-ietf-poly1305 |

## `transport.carrier.shadowtls`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `key` | string |  | v3.16.0 |  |
| `version` | int |  | v3.16.0 | 3 (only) |
| `sni` | string |  | v3.16.0 |  |
| `fingerprint` | string |  | v3.16.0 |  |
| `alpn` | list |  | v3.16.0 |  |
| `dest` | string |  | v3.16.0 | Server: host:port of the real site |
| `strict_auth` | bool |  | v3.16.0 |  |
| `listen` | string |  | v3.16.0 | Standalone server listen (else server.addr) |
| `addr` | string |  | v3.16.0 | Standalone client dial (else server.addr) |
| `road` | string |  | v3.16.0 | Tcp (default: kernel TCP + relayed real handshake, transport.reverse works) or faketcp (raw packet layer: KCP inside TLS application-data records; only the TLS shape, no real handshake). [v3.16.1] |

## `transport.carrier.split`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.1.0 |  |
| `size` | int |  | v4.1.0 | Bytes per fragment, default 8, range 1..8192 |
| `delay_ms` | int |  | v4.1.0 | Pause between fragments, default 0, range 0..500 |

## `transport.carrier.sshlike`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `key` | string |  | v3.16.0 |  |
| `client_banner` | string |  | v3.16.0 |  |
| `server_banner` | string |  | v3.16.0 |  |
| `listen` | string |  | v3.16.0 |  |
| `addr` | string |  | v3.16.0 |  |
| `road` | string |  | v3.16.0 | Tcp (default: kernel TCP, transport.reverse works) or faketcp (raw packet layer: KCP inside SSH binary packets, banner first). Kex (v3.16.1): "" (x/crypto defaults, as 3.16.0) or openssh (on-wire KEXINIT lists exactly as OpenSSH 9.6; both ends). [v3.16.1] |
| `kex` | string |  | v3.16.0 |  |
| `keepalive` | int |  | v4.19.0 | Send keepalive@openssh.com. [4.19.0, seconds, 0 = off] |
| `window` | int |  | v4.19.0 | SFTP profile chunk size / documented channel window. 65536-8388608. [4.19.0, bytes, 0 = default 2MiB] |
| `profile` | string |  | v4.19.0 | "" = direct-tcpip (3.16.x), "sftp" = session + subsystem sftp (FXP_INIT/VERSION then the tunnel). [4.19.0] |

## `transport.carrier.syslog_mimic`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  |  |  |
| `port` | int |  |  | Default 514 |
| `app` | string |  |  |  |
| `host` | string |  |  |  |

## `transport.carrier.turn_mimic`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  |  |  |
| `port` | int |  |  | Default 3478 |
| `channel` | int |  |  | 0x4000..0x7fff, 0 = 0x4000 |

## `transport.circuit_breaker`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.4.0 |  |
| `open_after` | int |  | v4.4.0 |  |
| `window_sec` | int |  | v4.4.0 |  |
| `cool_down_sec` | int |  | v4.4.0 |  |

## `transport.cloud`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `backend` | string | "http" | v4.23.0 | Http (default) or s3. |
| `key` | string |  | v4.23.0 | Key is the shared secret used to seal mailbox payloads. |
| `url` | string |  | v4.23.0 | Mailbox base, e.g. "https://mbox.example/v1/". [http] |
| `endpoint` | string |  | v4.23.0 | S3-compatible store (backend s3). |
| `bucket` | string |  | v4.23.0 |  |
| `region` | string |  | v4.23.0 |  |
| `prefix` | string |  | v4.23.0 |  |
| `access_key` | string |  | v4.23.0 |  |
| `secret_key` | string |  | v4.23.0 |  |
| `slot` | string |  | v4.23.0 | Slot is the mailbox id. Empty: derived from the transport key. |
| `poll_ms` | int | 400 | v4.23.0 | poll_ms is the short-poll interval when the mailbox has no long-poll (default 400, 50-10000). |
| `long_poll_ms` | int |  | v4.23.0 | long_poll_ms is the server-side wait for GET (default 0 = short poll). |
| `smuxbuf` | int | 4194304 | v4.23.0 |  |
| `streambuf` | int | 2097152 | v4.23.0 |  |
| `smuxkalive` | int | 10 | v4.23.0 |  |
| `mux_version` | int |  | v4.23.0 |  |
| `mux_framesize` | int |  | v4.23.0 |  |

## `transport.dns`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `mode` | string | "resolver" |  | "resolver" (default) uses recursive Resolvers; "raw" (v3.11.0) sends DNS-formatted UDP straight to the foreign authoritative server (dns.addr / server.addr), no resolver hop. [client] |
| `addr` | string |  |  | Foreign authoritative host:port. Empty = server.addr (filled during load). [client, mode=raw] |
| `domain` | string |  |  | The zone delegated (NS record) to the server, e.g. "t.example.com". Every query is &lt;data&gt;.&lt;domain&gt;. [both] |
| `resolvers` | list | client: ["https://1.1.1.1/dns-query", "https://8.8.8.8/dns-query"] |  | Recursive resolvers, used according to resolver_mode. |
| `resolver_mode` | string | "round_robin" |  | "round_robin" (default) or "latency" (prefer the currently fastest up resolver; falls back to round_robin while still warming). [client] |
| `listen` | string | ":53" |  | UDP address of the authoritative server (default ":53"). [server] |
| `listen_tls` | string |  |  | Optional DoT listen address, e.g. ":853". Needs tls_cert and tls_key. Empty: DoT off (current behaviour). [server] |
| `tls_cert` | string |  |  | PEM paths for listen_tls. [server] |
| `tls_key` | string |  |  |  |
| `key` | string |  |  | Shared secret, &gt;= 16 characters; keys the KCP block cipher exactly like transport.kcp.key. [both] |
| `stateless_reset` | bool |  |  | The server answers packets of a KCP conversation it does not know (it restarted) with an authenticated reset, and the client then redials at once instead of after 4 failed health checks (~60s). Needs an encrypting block. |
| `conv_stamp` | bool | true | v4.49.1 | As transport.kcp.conv_stamp. The dialer stamps its conversation id; the server drops stale or replayed session starts. Old peers interoperate (tnet/kcp/convstamp.go). [both, 4.49.1, default true] |
| `replay_guard` | bool |  | v4.49.1 | As transport.icmp.replay_guard. [server, 4.49.1, default false] |
| `block` | string | "aes" |  | KCP cipher, same names as transport.kcp.block (default "aes"; "null"/"none" are refused). [both] |
| `rr` | string | "txt" |  | Answer / query record type: "txt" (default), "null", or "cname". Both ends must match. See README for trade-offs. [both] |
| `mtu` | int | 146 |  | Max KCP datagram size in bytes. 0 (default) = the most that fits in one query name for Domain (about 138 for a 13-character domain). Must be equal on both ends; a smaller value is allowed. [both] |
| `peer_idle_sec` | int |  | v4.28.0 | Seconds a silent DNS client may stay before its queue is dropped (default 120; was a fixed 2 min). [server, 4.28.0, opt-in] |
| `inflight` | int | 64 |  | Max concurrent data queries (default 64). [client] |
| `pollers` | int | 2 |  | Long-poll queries kept open to fetch downstream data while the client has nothing to send (default 2). [client] |
| `qps` | int |  |  | Soft cap on queries per second across all resolvers (0 = unlimited, the previous behaviour). Use e.g. 50–200 against public resolvers so they do not rate-limit or ban the client. [client] |
| `auto` | bool |  |  | Adapt inflight, qps (when set, as the ceiling) and the upstream datagram size (&lt;= mtu) to the measured fail ratio and RTT. Default false: the manual knobs are used unchanged. [client] |
| `hold` | int | 400 |  | Hold (server), ms: how long an empty poll is held open waiting for downstream data before an empty answer (default 400; keep it well below resolver timeouts). |
| `timeout` | int | 1500 |  | Timeout (client), ms: per-query wait for the answer (default 1500). |
| `max_response` | int | 1232 |  | Cap on the UDP answer size in bytes (default 1232, the common EDNS0 size; never above the size the query offers). [server] |
| `sndwnd` | int | 1024 |  | KCP windows (segments) and smux buffers. |
| `rcvwnd` | int | 1024 |  |  |
| `smuxbuf` | int | 4194304 |  |  |
| `streambuf` | int | 2097152 |  |  |
| `smuxkalive` | int | 10 |  |  |
| `mux_version` | int |  | v4.11.0 | Phase 2: smux version 1/2 (0 = 2, the fixed 3.12.27 value) |
| `mux_framesize` | int |  | v4.11.0 | Phase 2: smux frame 1024-65535 (0 = 32768) |
| `reverse` | bool |  | v4.21.1 | Allow transport.reverse. The abroad server sends raw DNS queries straight to reverse.addr and the Iran client answers as the authoritative server on reverse.listen (resolvers are not used). false = the 3.12.20 rule: dns with reverse is refused. [4.21.1, carrier base dns, BOTH sides, opt-in] |
| `wire` | string |  | v4.21.1 | "v2" = 6-byte query header (3-byte client id, 3-byte nonce; v1 has 4+4) and 1-byte datagram lengths in answers (kcp engine), so each query and answer carries a little more data; the default mtu grows by 2. "" = v1 (unchanged). [4.21.1, BOTH sides, opt-in] |
| `race` | int |  | v4.21.1 | Send every query to this many different resolvers at once (2-4) and use every answer; a slow or lossy resolver no longer stalls the tunnel. 0 = off. [4.21.1, client, resolver mode, opt-in] |
| `engine` | string |  | v4.21.1 | "quic" = QUIC (TLS 1.3, key-derived identity) over the DNS packet path, with QUIC packets split into fragments that fit the queries and answers. "" = kcp (unchanged). [4.21.1, carrier base dns only, BOTH sides, opt-in] |

## `transport.dns.key_rotation`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `previous` | string |  | v3.15.0 | The key being retired |
| `until` | string |  | v3.15.0 | RFC 3339; after it only key is accepted |
| `identity` | string |  | v4.0.1 | "previous" makes the server present the identity of the previous key until Until, so clients still on it keep connecting; clients that moved to the new key accept either identity while they have the same key_rotation. "" = current key. [4.0.1, carrier with a key-derived TLS identity: tls, h2, grpc, wss, quic ...] |

## `transport.dns.mimic`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  |  |  |
| `qtypes` | list |  |  |  |
| `rotate_tunnel_type` | bool |  |  |  |
| `domains` | list |  |  |  |
| `decoy_ratio` | float |  |  |  |
| `qps` | int |  |  |  |
| `burst` | int |  |  |  |
| `max_udp` | int |  |  |  |
| `jitter_ms` | int |  |  |  |
| `edns` | bool |  |  |  |
| `edns_options` | list:int |  |  |  |
| `hold_jitter_ms` | int |  |  |  |
| `label_min` | int |  |  |  |
| `label_max` | int |  |  |  |

## `transport.grpc`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `key` | string |  |  | Shared secret, &gt;= 16 characters. Derives the HMAC auth token and, when cert is empty, the key-derived certificate. [both] |
| `listen` | string |  |  | TCP listen address, e.g. ":443" or "127.0.0.1:8443". [server] |
| `no_tls` | bool |  |  | Serve plain HTTP (h2c + HTTP/1.1) on listen. Use only behind a local reverse proxy (nginx / Caddy) that terminates TLS. [server] |
| `addr` | string |  |  | TCP dial address host:port, e.g. a Cloudflare edge IP "104.16.1.1:443". Empty: dial host:443 via DNS. [client] |
| `host` | string |  |  | HTTP Host / :authority (your CDN domain). [client] |
| `sni` | string |  |  | TLS server_name. Default: host without port. [client] |
| `sni_list` | list |  |  | Random SNI per connection (each must be valid for the certificate / CDN). Empty: sni. [client, optional] |
| `server_name` | string | "localhost" |  | CN of the key-derived certificate (server) and the name it is pinned for (client). Default: sni, then host, "localhost". [both] |
| `cert` | string |  |  | PEM certificate + key (e.g. a Cloudflare origin certificate). Empty: key-derived certificate. [server] |
| `cert_key` | string |  |  |  |
| `alpn` | list | ["h2"] |  | TLS ALPN list. The client sends exactly this list in its uTLS ClientHello; the server accepts these protocols. [both] |
| `fingerprint` | string | "firefox" |  | UTLS ClientHello: chrome, firefox, safari, edge, ios, randomized. Default chrome. [client] |
| `insecure` | bool |  |  | Skip certificate verification (lab only). [client] |
| `pin` | bool |  |  | Pin the key-derived certificate (direct, no CDN). [client] |
| `user_agent` | string | "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36" |  | User-Agent header. Default: a current Chrome UA. [client] |
| `padding_min` | int | 100 |  | Random padding length range in bytes added to every request (Referer x_padding) and response (header). Default 100-1000; 0/0 with padding_max: -1 disables. [both] |
| `padding_max` | int | 1000 |  |  |
| `dial_timeout` | int | 10 |  | dial_timeout (client), seconds: TCP connect timeout (default 10). |
| `handshake_timeout` | int | 15 |  | handshake_timeout (both), seconds: TLS + HTTP + auth exchange (default 15). |
| `ping_interval` | int |  |  | ping_interval (client), seconds: HTTP/2 PING when the connection is idle; a missing reply within ping_timeout closes it. 0 = off (default; smux keepalive already detects dead links). |
| `ping_timeout` | int |  |  |  |
| `h2_window` | int | 4194304 |  | HTTP/2 connection/stream receive window in bytes (default 4 MiB, the net/http maximum; 65536-4194304). [server] |
| `smuxbuf` | int | 4194304 |  | Smux tuning (both). |
| `streambuf` | int | 2097152 |  |  |
| `smuxkalive` | int | 10 |  |  |
| `smux_frame` | int | 32768 |  | Max smux frame size in bytes (default 32768). |
| `domain_rotation` | string |  | v4.21.1 | "per_conn" = each new connection takes the next healthy front in turn; "failover" = the first healthy front in order (main first). A front whose dial fails sits out domain_cooldown seconds. "" = main front only (unchanged). [4.21.1, client, opt-in] |
| `domain_cooldown` | int |  | v4.21.1 | Rest after a failed dial (default 60 with domain_rotation). [4.21.1, client, s] |
| `tls_fragment` | string |  |  | tls_fragment splits the ClientHello: "" / "off" (default), "tlshello" (several TLS records in one TCP write, like xray fragment packets: tlshello), "tcp" (one record in several TCP segments), "both" (several records, each its own TCP segment). |
| `tls_fragment_size` | string | "40-120" |  | "min-max" bytes per piece (default "40-120"). |
| `tls_fragment_delay` | string | "5-15" |  | "min-max" ms between pieces for tcp/both (default "5-15"). |
| `record_min` | int |  |  | Post-handshake record shaping. Writes are cut into TLS records of random size in [record_min, record_max] and tiny writes are coalesced for up to coalesce_ms. 0 = off. [bytes] |
| `record_max` | int |  |  |  |
| `coalesce_ms` | int |  |  |  |
| `ech` | bool |  |  | Encrypted Client Hello (CDN transports; needs a CDN zone with ECH enabled, e.g. Cloudflare). The outer SNI becomes the provider's public name; sni/host stay inside the encrypted part. v3.5.0: default on for CDN clients. |
| `ech_config` | string |  |  | Static base64 ECHConfigList (skips the DNS lookup). |
| `ech_domain` | string | "crypto.cloudflare.com" |  | Name whose DNS HTTPS record carries the provider's ECH config (default "crypto.cloudflare.com"). |
| `ech_dns` | list | ["1.1.1.1:53", "208.67.222.222:53", "178.22.122.100:53"] |  | Plain-UDP DNS servers for that lookup (default 1.1.1.1, 208.67.222.222, 178.22.122.100). |
| `smuxktimeout` | int |  |  | smuxktimeout (both), seconds: smux keepalive timeout (session is closed when nothing arrives for this long). 0 = 4 x smuxkalive (the old fixed value). Raise on slow or lossy lines. |
| `tcp_cc` | string |  |  | Kernel TCP congestion control set on this transport's TCP sockets, e.g. "bbr". Empty (default) keeps the system default. Local only, wire-compatible. [both, v3.2.0, WatTunnel "tcp-cc"] |
| `service_name` | string | "paqet.Tunnel" |  | GRPC service; the request path is /&lt;service_name&gt;/&lt;method&gt;. Default "paqet.Tunnel". Xray-style names such as "mygrpc" work too. [both] |
| `method` | string | "Tun" |  | GRPC method name (default "Tun"). [both] |

## `transport.grpc.domains[]`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `host` | string |  | v4.21.1 | HTTP Host / :authority. [required] |
| `sni` | string |  | v4.21.1 | TLS server_name. Default: host without port. |
| `addr` | string |  | v4.21.1 | TCP dial address host:port. Default: host:443 via DNS. |

## `transport.grpc.halfduplex`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.27.0 |  |
| `intro` | string |  | v4.28.0 | "" / "plain" = the 4.27.0 cleartext leg intro; "keyed" = the client sends a keyed intro that looks random and has a random length, and the server refuses plain intros. |
| `key` | string |  | v4.28.0 | Secret for keyed intros; default the block key (carrier.key, transport.&lt;p&gt;.key). reality has no shared key and needs it. [4.28.0] |
| `pair_wait` | int |  | v4.28.0 | How long a lone leg waits for its partner. 0 = 10. [server, seconds, 4.28.0] |
| `max_pending` | int |  | v4.28.0 | Legs that may wait for a partner at once; more are closed. 0 = 256. [server, 4.28.0] |

## `transport.grpc.halfduplex.down`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `base` | string |  | v4.28.0 | Udp (kcp over kernel UDP) or pck (raw fake TCP) |
| `addr` | string |  | v4.28.0 | Client: server address of the down leg |
| `listen` | string |  | v4.28.0 | Server: listen address of the down leg |

## `transport.heartbeat`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `interval` | int | client: 15 |  | Mean seconds between health pings per connection (1-3600, 0 = 15). |
| `timeout` | int | client: 3 |  | Seconds a ping waits for its pong (1-60, 0 = 3; must be below interval). |
| `fails` | int | client: 4 |  | Consecutive failed pings before reconnecting (1-20, 0 = 4). Lower reacts faster to a dead link but survives shorter flaps. |
| `jitter` | float |  |  | Random fraction j for the ping interval, U[1-j,1+j] (0-0.9; unset = kcp.kalive_jitter on kcp, 0 on quic). |
| `max_rtt_ms` | int |  | v4.0.1 | A health ping that succeeds but takes longer than this counts as a quality strike; rtt_strikes (0 = 3) strikes in a row replace the session (make-before-break), at most once per 2 minutes per connection. A ping that waited behind our own unacked data is not counted. [4.0.1 opt-in, client, 0 = off] |
| `rtt_strikes` | int | client: 3 | v4.0.1 |  |

## `transport.hysteria2`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `key` | string |  | v3.16.0 |  |
| `road` | string | "faketcp" | v3.16.0 | Faketcp (default, Iran-friendly raw TCP mimic) or udp (kernel UDP; mainly foreign-side or as a failover member). |
| `obfs` | bool |  | v3.16.0 | Salamander on (default true). Kind is informational. |
| `obfs_kind` | string | "salamander" | v3.16.0 | Salamander (only) |
| `congestion` | string | "brutal" | v3.16.0 | Congestion / bandwidth mirror transport.quic. bbr / brutal / reno |
| `brutal_up` | int |  | v3.16.0 |  |
| `brutal_down` | int |  | v3.16.0 |  |
| `alpn` | string | "h3" | v3.16.0 |  |
| `sni` | string |  | v3.16.0 |  |
| `mtu` | int | 1350 | v3.16.0 |  |
| `idle_timeout` | int | 30 | v3.16.0 |  |
| `keepalive` | int |  | v3.16.0 |  |
| `stream_window` | int | 8388608 | v3.16.0 |  |
| `conn_window` | int | 33554432 | v3.16.0 |  |
| `padding` | bool |  | v3.16.0 |  |
| `pad_max` | int | 128 | v3.16.0 |  |
| `masquerade` | string |  | v3.16.0 | What unauthenticated HTTP/3 requests get: "" = 404 (as hy2), http(s)://... = reverse proxy, file:///dir = static files, string:&lt;text&gt; = 200 text (v3.16.1). [server, needs http3] |
| `http3` | bool |  | v3.16.0 | Real hy2 auth (HTTP/3 POST /auth -&gt; 233, headers Hysteria-Auth/-CC-RX/-Padding) and hy2 TCPRequest stream framing. Default false = the 3.16.0 first-stream frame (wire-incompatible). [v3.16.1] |
| `port_range` | string |  | v4.19.0 | port_range + hop_interval (4.19.0, opt-in): dest port hopping. The client sends to a port in the range and rotates every hop_interval seconds (0 = pick once per dial). The server listens on every port in the range (at most 32). Format "443-460". |
| `hop_interval` | int |  | v4.19.0 |  |

## `transport.hysteria2.layout_rotate`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.29.0 |  |
| `period_sec` | int |  | v4.29.0 | Default 300 |
| `skew_sec` | int |  | v4.29.0 | Default 60 |
| `fallback` | bool |  | v4.29.0 | Default true |
| `key` | string |  | v4.29.0 | Optional; empty = use transport/carrier key |

## `transport.icmp`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `key` | string |  |  | Shared secret, &gt;= 16 characters; keys the KCP cipher. [both] |
| `block` | string | "aes" |  | KCP cipher name (default "aes"; not none/null). [both] |
| `id` | int |  |  | ICMP echo identifier 1–65535. 0 (default) = derived from the key (pbkdf2, non-zero). Both ends must match. [both] |
| `mtu` | int | 1400 |  | Max KCP datagram in the ICMP payload (default 1200; leave headroom for Ethernet/IP/ICMP headers on a 1500-byte link). [both] |
| `ignore_echo` | bool | true |  | If true (default), try to set net.ipv4.icmp_echo_ignore_all=1 for the process lifetime so the kernel does not auto-reply; restored on exit when we set it. [server] |
| `sndwnd` | int | 1024 |  |  |
| `rcvwnd` | int | 1024 |  |  |
| `smuxbuf` | int | 4194304 |  |  |
| `streambuf` | int | 2097152 |  |  |
| `smuxkalive` | int | 10 |  |  |
| `mux_version` | int |  | v4.11.0 | Phase 2: smux version 1/2 (0 = 2, the fixed 3.12.27 value) |
| `mux_framesize` | int |  | v4.11.0 | Phase 2: smux frame 1024-65535 (0 = 32768) |
| `stateless_reset` | bool |  |  | Same as kcp.stateless_reset — a restarted server answers packets of a session it does not know with an authenticated reset and the client redials at once instead of after the keepalive timeout. Both ends must enable it. v3.5.0 default true. [both, default true since v3.5.0] |
| `nat_ids` | bool |  |  | Accept echo requests whose id a NAT rewrote and key sessions by client IP + echo id, so several clients behind one NAT/CGNAT address coexist. Replies echo the request's id (identical to before when no NAT rewrites it). [server, default false] |
| `replay_guard` | bool |  |  | Drop replayed conversation starts, as transport.kcp.replay_guard. [server, default false] |
| `conv_stamp` | bool | true | v4.49.1 | As transport.kcp.conv_stamp. [both, 4.49.1, default true] |
| `zombie_detect` | bool |  |  | Track smux-level liveness so the client health check can drop a session the server no longer knows. v3.5.0 default true. [default false] |
| `request_type` | int |  |  | V3.12.0 precise ICMP control (both ends must agree): type/code of client-&gt;server packets (request_*, default 8/0 = echo request) and server-&gt;client packets (reply_*, default 0/0 = echo reply). |
| `request_code` | int |  |  |  |
| `reply_type` | int |  |  |  |
| `reply_code` | int |  |  |  |

## `transport.icmp.key_rotation`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `previous` | string |  | v3.15.0 | The key being retired |
| `until` | string |  | v3.15.0 | RFC 3339; after it only key is accepted |
| `identity` | string |  | v4.0.1 | "previous" makes the server present the identity of the previous key until Until, so clients still on it keep connecting; clients that moved to the new key accept either identity while they have the same key_rotation. "" = current key. [4.0.1, carrier with a key-derived TLS identity: tls, h2, grpc, wss, quic ...] |

## `transport.icmp.ping6`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.1.0 |  |
| `mode` | string |  | v4.1.0 | 6in4 / echo |
| `outer` | string |  | v4.3.0 | Icmp / proto41 (default icmp) |
| `src` | string |  | v4.1.0 | Inner ipv6 |
| `dst` | string |  | v4.1.0 |  |

## `transport.kcp`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `mode` | string | "fast" |  |  |
| `nodelay` | int |  |  |  |
| `interval` | int |  |  |  |
| `resend` | int |  |  |  |
| `nocongestion` | int |  |  |  |
| `wdelay` | bool |  |  |  |
| `acknodelay` | bool |  |  |  |
| `mtu` | int | 1350 |  |  |
| `rcvwnd` | int | client: 2048, server: 4096 |  |  |
| `sndwnd` | int | client: 2048, server: 4096 |  |  |
| `adaptive` | bool |  |  | Move sndwnd between sndwnd/2 and 2*sndwnd from the measured retransmission ratio. Off = fixed window. [both, default false] |
| `dshard` | int |  |  |  |
| `pshard` | int |  |  |  |
| `block` | string | "aes-128-gcm" |  |  |
| `key` | string |  |  |  |
| `smuxbuf` | int | 4194304 |  |  |
| `streambuf` | int | 2097152 |  |  |
| `smuxkalive` | int | 15 |  | Seconds. Zero uses the optimized defaults (10s interval, 40s timeout). |
| `smuxktimeout` | int | 60 |  |  |
| `mux_version` | int |  | v4.11.0 | Phase 2: smux version 1/2 (0 = 2, the fixed 3.12.27 value) |
| `mux_framesize` | int |  | v4.11.0 | Phase 2: smux frame 1024-65535 (0 = 32768) |
| `kalive_jitter` | float |  |  | Random jitter fraction j for the periodic control traffic: the smux keepalive (sent after smuxkalive*U[1-j,1+j] of send idleness) and the client's health ping (every 15s*U[1-j,1+j], per connection). 0 restores the strictly periodic smux keepalive and the fixed 15s ping. |
| `congestion` | string | 3 |  | Congestion, when set, overrides the congestion-control switch of the selected mode (presets and manual's nocongestion). true enables KCP congestion control (nocongestion=0): the send rate backs off on loss, which is closer to real TCP and wastes less bandwidth on lossy links, at some throughput cost under loss.…. |
| `seqreuse` | bool |  |  | When KCP retransmits a segment, the TCP header carries the same seq as the original transmission, like real TCP, instead of a fresh forward seq. Wire bytes are otherwise identical and the receiver ignores TCP seq, so peers interoperate either way. Default (unset) = on. |
| `idle_interval` | int |  | v4.11.0 | A session with no traffic for idle_after seconds (default 5) ticks at this slower interval instead of the mode's interval; any write or received packet restores the fast interval at once. Local only (no wire change); cuts the idle wakeups of conn: N sessions. Not with adaptive. [ms, 4.7.0, opt-in, 0 = off, 20-1000] |
| `idle_after` | int |  | v4.7.0 |  |
| `idle_cpu` | bool |  | v4.19.0 | If idle_interval is unset, use 200 ms after 5 s quiet, and stretch the health ping while the mux is idle. [4.19.0, opt-in] |
| `idle_quiet` | bool |  | v4.42.0 | Small control traffic (ACKs, smux keepalive NOPs, health pings; at most 64 payload bytes per write or input) no longer counts as activity, so the idle tick engages on a session that carries only keepalives. Needs idle_interval or idle_cpu. [4.42.0, opt-in, local only] |
| `delack` | bool |  |  | Shape KCP ACK-only datagrams like TCP delayed ACKs. Without it, fast mode emits ACKs once per KCP tick (or every 56 segments), so a download's reverse direction is a few large ACK-carrying packets, and acknodelay modes emit one tiny packet per received packet. |
| `delack_ms` | int |  |  | delack_ms is the delayed-ACK timer in ms (1-200). 0 = 2/3 of the selected mode's KCP interval, capped at 20 (fast: 20, fast2: 13, fast3: 6, normal: 20). Keep it clearly below the peer's KCP interval: the peer's RTO is only srtt + interval, so a longer delay causes spurious retransmits. |
| `delack_jitter` | float |  |  | delack_jitter (0-0.9, default 0 = fixed timer as before) draws each delayed-ACK hold from delack_ms * U[1-j, 1]: never longer than delack_ms (so the peer's RTO margin is unchanged), but no longer one fixed delay a timing classifier could match. No wire change. |
| `ackevery` | int |  |  | ackevery is the number of new in-order segments per immediate ACK (1-16, 0 = 2 like TCP). 1 acks every data packet at once. |
| `padding` | bool | true |  | Pad small outgoing datagrams (KCP ACKs, control frames, short data) by a random 0..pad_max bytes plus a keyed 8-byte trailer, so TCP payload sizes no longer cluster at the fixed values KCP/smux framing produces. Full-size datagrams are untouched and nothing ever exceeds the KCP MTU. |
| `pad_max` | int |  |  | pad_max is the largest random pad in bytes (1-1024, 0 = 128). The pad is uniform in 0..pad_max (mean pad_max/2 + 8 trailer bytes per small datagram); larger spreads sizes wider but costs more upload bytes on ACK-heavy (download) traffic. Datagrams longer than mtu - pad_max - 8 are sent unpadded. |
| `pad_dist` | string |  |  | pad_dist is the pad length distribution: "uniform" (default, as before: U[0,pad_max]) or "exp": mostly small pads with a long tail up to pad_max (mean pad_max/4), so padded sizes have no flat histogram. Sender-only choice (the receiver reads the length from the trailer); no wire format change. |
| `pad_fit` | bool |  | v4.39.0 | When padding is on, datagrams that are too close to the MTU for a full pad_max are still padded with whatever room remains (never exceeding the MTU). Receivers already strip trailers; older peers that pad only small packets interoperate. Off keeps the previous "near-MTU untouched" rule. [4.39.0, opt-in, default off] |
| `auto_mtu` | bool |  | v4.39.0 | After health-check failures the next dial uses a smaller KCP MTU (steps of 200, floor 256). A successful health check steps back up. Local only. [4.39.0, client, opt-in, default off] |
| `pace_mbps` | int |  | v4.51.0 | Token-bucket send pacing per KCP session (burst 8 segments) on top of the congestion controller, so a window does not leave as one line-rate burst. 0 = off, 1-10000 Mbps. Local only, wire unchanged. [4.51.0, opt-in, default 0] |
| `replay_guard` | bool |  |  | replay_guard (server only) drops a conversation-start packet (sn 0) that would reset or re-open a session with a conversation id already seen from the same address. Default true; no wire change. |
| `conv_stamp` | bool | true | v4.34.0 | The dialer hides the minute and a key-derived tag in the random conversation id; a server refuses a stamped start older than 10 minutes or seen before (kept across restarts in the state directory), so a recorded session replayed to it later opens nothing. |
| `stateless_reset` | bool |  |  | A server that gets a packet of a conversation it does not know (it restarted, or the session expired) answers with an encrypted, HMAC-authenticated reset (rate-limited, small random size, sent through the normal mimic path) and the client redials at once instead of waiting for its health check (~1 s instead of…. |

## `transport.kcp.key_rotation`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `previous` | string |  | v3.15.0 | The key being retired |
| `until` | string |  | v3.15.0 | RFC 3339; after it only key is accepted |
| `identity` | string |  | v4.0.1 | "previous" makes the server present the identity of the previous key until Until, so clients still on it keep connecting; clients that moved to the new key accept either identity while they have the same key_rotation. "" = current key. [4.0.1, carrier with a key-derived TLS identity: tls, h2, grpc, wss, quic ...] |

## `transport.key_rotation`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `previous` | string |  | v4.0.1 | The key being retired |
| `until` | string |  | v4.0.1 | RFC 3339; after it only key is accepted |
| `identity` | string |  | v4.0.1 | "previous" makes the server present the identity of the previous key until Until, so clients still on it keep connecting; clients that moved to the new key accept either identity while they have the same key_rotation. "" = current key. [4.0.1, carrier with a key-derived TLS identity: tls, h2, grpc, wss, quic ...] |

## `transport.layout_rotate`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.29.0 |  |
| `period_sec` | int |  | v4.29.0 | Default 300 |
| `skew_sec` | int |  | v4.29.0 | Default 60 |
| `fallback` | bool |  | v4.29.0 | Default true |
| `key` | string |  | v4.29.0 | Optional; empty = use transport/carrier key |

## `transport.path_probe`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.28.0 |  |
| `min_kb` | int |  | v4.28.0 |  |
| `max_kb` | int |  | v4.28.0 |  |
| `timeout_ms` | int |  | v4.28.0 |  |

## `transport.path_quality`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.5.0 |  |
| `window` | int |  | v4.5.0 | Window is how many recent health pings each slot keeps (default 20). |
| `min_samples` | int |  | v4.5.0 | min_samples pings are needed before a slot is judged (default 10). |
| `max_loss_pct` | int |  | v4.5.0 | A slot losing at least this share of its pings gets a new session (make-before-break). 0 = off. |
| `max_jitter_ms` | int |  | v4.5.0 | A slot whose mean ping-to-ping RTT change reaches this gets a new session. 0 = off. |
| `degrade_factor` | float |  | v4.5.0 | The path is reported degraded (log, stats path_state, paqet health) when the recent median RTT exceeds this many times the learned baseline, or loss reaches half of max_loss_pct. 0 = off. |

## `transport.quic`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `key` | string |  |  | Key is the shared secret (&gt;= 16 characters). It derives the TLS 1.3 certificates both sides pin (no public CA involved), the packet obfuscation key and the stateless-reset key. |
| `mtu` | int | 1350 |  | MTU is the largest TCP payload a QUIC datagram may use, obfuscation header included (default 1350, 1240-1440). QUIC never grows past it (path MTU discovery is off), so nothing fragments. |
| `congestion` | string | "bbr" |  | Bbr (default), brutal (fixed rate, needs brutal_up and brutal_down on the client), or reno (quic-go's built-in). |
| `bbr_profile` | string | "aggressive" |  | Aggressive (default), standard, conservative |
| `adaptive` | bool |  |  | Adapt the congestion controller to the measured loss (bbr profile switch / brutal rate scaling). [both, default false] |
| `brutal_up` | int |  |  | brutal_up / brutal_down, Mbit/s, client: our upload rate and the rate the server should send to us. Server: optional cap on what it sends (brutal_up; 0 = whatever the client asks). |
| `brutal_down` | int |  |  |  |
| `alpn` | string | "h3" |  | Default "h3" |
| `sni` | string |  |  | Client: TLS server name (default none) |
| `obfs` | bool |  |  | Obfs (default true) XORs every datagram with a keyed ChaCha20 keystream behind a random 12-byte nonce, so no QUIC header is visible in the TCP payload. Both sides must agree. |
| `silent` | bool |  | v4.34.0 | The raw quic road answers no packet it cannot place. |
| `idle_timeout` | int | 30 |  | The connection closes after this long without any packet. Keepalive (s, default 0 = off): QUIC PINGs; the client's jittered health ping (~15 s) already keeps it alive. [s, default 30] |
| `keepalive` | int |  |  |  |
| `stream_window` | int | 8388608 |  | Receive windows in bytes (defaults 8 MB per stream, 32 MB per conn). |
| `conn_window` | int | 33554432 |  |  |
| `max_streams` | int | 4096 |  | Default 4096 |
| `size_jitter` | int | 100 |  | Small datagrams get 0..pad_max random bytes plus a keyed trailer (same mechanism as kcp padding). |
| `padding` | bool |  |  | V3.5.0 default true |
| `pad_max` | int | 64 |  |  |
| `pad_fit` | bool |  | v4.39.0 | See transport.kcp.pad_fit. [4.39.0, opt-in, default off] |
| `cert_mode` | string |  | v4.20.0 | "" = key-derived 10-year self-signed ed25519 certificate; web = ECDSA P-256 leaf for the SNI signed by a key-derived intermediate, 90-day validity; short = the web chain with a 7-day leaf that renews every day. Both sides pin the key. [4.20.0] |
| `client_auth` | string |  | v4.20.0 | Cert (default) = TLS client certificate; stream = no CertificateRequest, the client proves the key on its first stream with an HMAC over the TLS exporter. [4.20.0, BOTH sides] |
| `chrome_initial` | bool |  | v4.20.0 | Chrome-like first Initial packets. [4.20.0, client] |

## `transport.quic.key_rotation`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `previous` | string |  | v4.20.0 | The key being retired |
| `until` | string |  | v4.20.0 | RFC 3339; after it only key is accepted |
| `identity` | string |  | v4.20.0 | "previous" makes the server present the identity of the previous key until Until, so clients still on it keep connecting; clients that moved to the new key accept either identity while they have the same key_rotation. "" = current key. [4.0.1, carrier with a key-derived TLS identity: tls, h2, grpc, wss, quic ...] |

## `transport.reality`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `listen` | string |  |  | Kernel TCP address, e.g. ":443". [server] |
| `addr` | string |  |  | Server's reality address, e.g. "1.2.3.4:443". [client] |
| `road` | string |  | v4.0.1 | "" or "tcp" = kernel TCP (default). "raw" or "ustcp" = userspace TCP (gVisor) over the raw packet road; needs a network: block (and typically network.firewall_guard, or engine xdp so the kernel never sees the handshake). [4.0.1 / 4.23.0] |
| `dest` | string |  |  | Real TLS site to proxy unauthenticated clients to, host:port (e.g. "www.microsoft.com:443"). [server] |
| `server_names` | list |  |  | Acceptable ClientHello SNI values. [server] |
| `server_name` | string |  |  | SNI to send (must be in the server's list). [client] |
| `sni` | string |  |  | Alias of server_name |
| `sni_list` | list |  |  | Random SNI per connection; every entry must be in the server's server_names. Empty: server_name. [client, optional] |
| `private_key` | string |  |  | X25519 private key, 32 bytes as standard or raw base64 (same as `xray x25519` output). [server] |
| `public_key` | string |  |  | Matching x25519 public key, base64. [client] |
| `short_id` | string |  |  | short_id (client) / short_ids (server): 0–16 hex chars (even length). Empty short id is allowed when the server lists "". |
| `short_ids` | list |  |  |  |
| `fingerprint` | string | "firefox" |  | UTLS ClientHello: firefox (default), chrome, safari, edge, ios, or rotate/random/pinned (see tnet/fp). [client] |
| `show` | bool |  |  | Log REALITY debug lines (default false). |
| `detect_gap_ms` | int |  |  | At start the server learns the dest's post-handshake record sizes by reading a real handshake for 5s, and client connections wait for that (reality start/restart ~5.5s). With e.g. 800 the read ends once the dest has been quiet for 800ms (~1s total). |
| `smuxbuf` | int | 4194304 |  | Smux buffers (same defaults as tls). |
| `streambuf` | int | 2097152 |  |  |
| `smuxkalive` | int | 10 |  |  |
| `mux_version` | int |  | v4.11.0 | Phase 2: smux version 1/2 (0 = 2, the fixed 3.12.27 value) |
| `mux_framesize` | int |  | v4.11.0 | Phase 2: smux frame 1024-65535 (0 = 32768) |
| `tls_fragment` | string |  |  | tls_fragment splits the ClientHello: "" / "off" (default), "tlshello" (several TLS records in one TCP write, like xray fragment packets: tlshello), "tcp" (one record in several TCP segments), "both" (several records, each its own TCP segment). |
| `tls_fragment_size` | string | "40-120" |  | "min-max" bytes per piece (default "40-120"). |
| `tls_fragment_delay` | string | "5-15" |  | "min-max" ms between pieces for tcp/both (default "5-15"). |
| `record_min` | int |  |  | Post-handshake record shaping. Writes are cut into TLS records of random size in [record_min, record_max] and tiny writes are coalesced for up to coalesce_ms. 0 = off. [bytes] |
| `record_max` | int |  |  |  |
| `coalesce_ms` | int |  |  |  |
| `ech` | bool |  |  | Encrypted Client Hello (CDN transports; needs a CDN zone with ECH enabled, e.g. Cloudflare). The outer SNI becomes the provider's public name; sni/host stay inside the encrypted part. v3.5.0: default on for CDN clients. |
| `ech_config` | string |  |  | Static base64 ECHConfigList (skips the DNS lookup). |
| `ech_domain` | string | "crypto.cloudflare.com" |  | Name whose DNS HTTPS record carries the provider's ECH config (default "crypto.cloudflare.com"). |
| `ech_dns` | list | ["1.1.1.1:53", "208.67.222.222:53", "178.22.122.100:53"] |  | Plain-UDP DNS servers for that lookup (default 1.1.1.1, 208.67.222.222, 178.22.122.100). |
| `smuxktimeout` | int |  |  | smuxktimeout (both), seconds: smux keepalive timeout (session is closed when nothing arrives for this long). 0 = 4 x smuxkalive (the old fixed value). Raise on slow or lossy lines. |
| `tcp_cc` | string |  |  | Kernel TCP congestion control set on this transport's TCP sockets, e.g. "bbr". Empty (default) keeps the system default. Local only, wire-compatible. [both, v3.2.0, WatTunnel "tcp-cc"] |

## `transport.reality.halfduplex`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.27.0 |  |
| `intro` | string |  | v4.28.0 | "" / "plain" = the 4.27.0 cleartext leg intro; "keyed" = the client sends a keyed intro that looks random and has a random length, and the server refuses plain intros. |
| `key` | string |  | v4.28.0 | Secret for keyed intros; default the block key (carrier.key, transport.&lt;p&gt;.key). reality has no shared key and needs it. [4.28.0] |
| `pair_wait` | int |  | v4.28.0 | How long a lone leg waits for its partner. 0 = 10. [server, seconds, 4.28.0] |
| `max_pending` | int |  | v4.28.0 | Legs that may wait for a partner at once; more are closed. 0 = 256. [server, 4.28.0] |

## `transport.reality.halfduplex.down`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `base` | string |  | v4.28.0 | Udp (kcp over kernel UDP) or pck (raw fake TCP) |
| `addr` | string |  | v4.28.0 | Client: server address of the down leg |
| `listen` | string |  | v4.28.0 | Server: listen address of the down leg |

## `transport.reconnect`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `min_backoff` | int | 250 |  | Ms, default 250 |
| `max_backoff` | int | 2000 |  | Ms, default 2000 |
| `parallel` | int | 1 |  | Default 1, max 4 |
| `fast` | bool |  | v3.12.22 | Fast (v3.12.22 opt-in; v3.12.23 default TRUE, explicit "fast: false" is honoured; client and server; read it via FastOn()): while the peer is unreachable, redial at once, then 100 ms doubling to a 1 s cap (±30% jitter) for every transport (kcp, quic, icmp, dns too), the warm pool and the server's reverse dialers…. |
| `fast_window` | int | 60 | v3.12.22 | How long one outage gets the fast schedule; after it the normal backoff applies (no endless hammering). [s, default 60, 5-600] |
| `stall_reopen` | int |  | v3.12.25 | A KCP-based session (raw kcp, carrier pck/udp/icmp) that has unacknowledged data but received nothing from its peer for this long is replaced at once on a fresh flow (warm pool first, make-before- break) when another flow to the peer still receives, or after 3x the time regardless. |
| `fast_health` | bool |  | v3.12.25 | Faster health checks and earlier reopen. v3.12.27: every 1 s (was 5 s in 3.12.25, 15 s default), pong wait 1.2 s for stream transports (was 4 s / 8 s), reopen after 2 failed checks (was 4), and a failed check is repeated after 400 ms (was 1 s) so a ~5 s outage is already in redial when the path returns. v3.12.26…. |

## `transport.resume`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.34.0 |  |
| `buffer_kb` | int |  | v4.34.0 |  |
| `wait_sec` | int |  | v4.34.0 |  |

## `transport.reverse`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  |  |  |
| `tls_role` | string |  | v4.20.0 | "dialer" = the side that opens the reverse TCP connection (abroad) is the TLS client and the listening side (Iran) the TLS server, as on a normal connection. "" = the carrier client (Iran) sends the ClientHello, as before. [4.20.0, BOTH sides] |
| `listen` | string |  |  | Where the abroad server's connections arrive. [client/Iran] |
| `addr` | string |  |  | Iran address to dial, "IP:port". [server/abroad] |
| `key` | string |  |  | Authenticates the dialed connections (HMAC hello). [both] |
| `pool` | int |  |  | Idle connections kept ready at the client (default 8). [server] |
| `decoy` | string |  |  | V3.9.0 (client/Iran): what a wrong-key / probing connection on the reverse listener gets: "" close at once, "close"/"rst" after a random 3-20 s, "forward:HOST:PORT" proxied to a real web server. |
| `probe_guard` | bool |  | v4.50.0 | With no decoy, a wrong-key / probing connection on the reverse listener gets decoy "close" (random 3-20 s, then FIN) instead of an instant close. [4.50.0, listener side, opt-in, default false] |
| `dead_timeout` | int |  |  | V3.9.0 (server): packet-base (kcp/icmp) reverse sessions that received nothing for this many seconds are closed and replaced (0 = off, then smux keepalive decides). |
| `redial_ms` | int |  |  | First redial backoff after a failed dial, doubled up to 30 s, jittered ±30% (default 150; v3.12.4, was 500: a client restart cost a failed dial plus 0.35-0.65 s). [server] |
| `idle_timeout` | int |  |  | An unused pooled connection is replaced after this long (default 90). [both, s] |
| `keepalive` | int |  |  | TCP keepalive period on reverse sockets (default 15). [both, s] |
| `wait_timeout` | int |  |  | How long a dial waits for a pooled connection (default 20). [client, s] |
| `strict_hello` | bool |  |  | V3.12.4 replay protection. A v3.12.4 server always hides its send time in the hello nonce (same 32-byte layout, a v3.12.3 client still accepts it) and a v3.12.4 client always drops a hello nonce it saw in the last 15 min (1 h since 4.49.0). |
| `max_skew` | int |  |  | Allowed clock difference for strict_hello (default 300). [client, s] |
| `mutual_auth` | bool |  |  | The client answers the hello with a 16-byte HMAC proof and the server drops connections without it, so a fake listener at reverse.addr cannot hold the server's pool. Changes the wire: set it on both sides or on neither. [BOTH sides, v3.12.4+ only] |
| `spare_rotate` | bool |  | v4.11.0 | Unused pooled connections are replaced one at a time and make-before-break. |
| `spare_ttl` | int |  | v3.13.1 | spare_ttl (v3.13.1, server/abroad, seconds; valid 3-600, -1 = off, 0 = auto since 4.1.0: max(10, 2*pool sessions) capped at 60): packet-base reverse only (udp, quic, pck, icmp). An unused pooled spare gets a make-before-break replacement once it is this old, and the old spare is closed a few seconds later. |
| `eager` | bool |  | v4.0.1 | Open the reverse listener at start instead of on the first dial. For a fallback/failover member the server's pool is then already connected when the primary fails, so the first failover dial does not wait for the redial. Wire unchanged. [4.0.1 opt-in, client/Iran side] |
| `standalone` | bool |  | v4.31.0 | Honor transport.reverse on a standalone raw primary (kcp, quic, icmp, dns), reusing the carrier packet-base reverse path. Off: ReverseViaGroup still arms fallback members only. Both sides must set it; the hello and ack are the same as carrier raw-base reverse. [opt-in, default false] |

## `transport.reverse.fet_prefix`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.19.0 |  |
| `len` | int |  | v4.19.0 | Random prefix length, 6..64 (default 8) |
| `text` | string |  | v4.19.0 | Fixed prefix instead of random bytes |

## `transport.reverse.key_rotation`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `previous` | string |  | v3.15.0 | The key being retired |
| `until` | string |  | v3.15.0 | RFC 3339; after it only key is accepted |
| `identity` | string |  | v4.0.1 | "previous" makes the server present the identity of the previous key until Until, so clients still on it keep connecting; clients that moved to the new key accept either identity while they have the same key_rotation. "" = current key. [4.0.1, carrier with a key-derived TLS identity: tls, h2, grpc, wss, quic ...] |

## `transport.shadowtls`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `key` | string |  | v3.16.0 |  |
| `version` | int | 3 | v3.16.0 | 3 (only) |
| `sni` | string | "www.microsoft.com" | v3.16.0 |  |
| `fingerprint` | string | "firefox" | v3.16.0 |  |
| `alpn` | list | ["h2", "http/1.1"] | v3.16.0 |  |
| `dest` | string |  | v3.16.0 | Server: host:port of the real site |
| `strict_auth` | bool |  | v3.16.0 |  |
| `listen` | string |  | v3.16.0 | Standalone server listen (else server.addr) |
| `addr` | string |  | v3.16.0 | Standalone client dial (else server.addr) |
| `road` | string | "tcp" | v3.16.0 | Tcp (default: kernel TCP + relayed real handshake, transport.reverse works) or faketcp (raw packet layer: KCP inside TLS application-data records; only the TLS shape, no real handshake). [v3.16.1] |

## `transport.sshlike`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `key` | string |  | v3.16.0 |  |
| `client_banner` | string | "SSH-2.0-OpenSSH_9.6" | v3.16.0 |  |
| `server_banner` | string | "SSH-2.0-OpenSSH_9.6" | v3.16.0 |  |
| `listen` | string |  | v3.16.0 |  |
| `addr` | string |  | v3.16.0 |  |
| `road` | string | "tcp" | v3.16.0 | Tcp (default: kernel TCP, transport.reverse works) or faketcp (raw packet layer: KCP inside SSH binary packets, banner first). Kex (v3.16.1): "" (x/crypto defaults, as 3.16.0) or openssh (on-wire KEXINIT lists exactly as OpenSSH 9.6; both ends). [v3.16.1] |
| `kex` | string |  | v3.16.0 |  |
| `keepalive` | int |  | v4.19.0 | Send keepalive@openssh.com. [4.19.0, seconds, 0 = off] |
| `window` | int |  | v4.19.0 | SFTP profile chunk size / documented channel window. 65536-8388608. [4.19.0, bytes, 0 = default 2MiB] |
| `profile` | string |  | v4.19.0 | "" = direct-tcpip (3.16.x), "sftp" = session + subsystem sftp (FXP_INIT/VERSION then the tunnel). [4.19.0] |

## `transport.tls`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `key` | string |  |  | Key is the shared secret (&gt;= 16 characters). It authenticates the client inside the ClientHello session id and derives the server's certificate, which the client pins. |
| `listen` | string |  |  | Kernel TCP address, e.g. ":443". [server] |
| `addr` | string |  |  | The server's tls address, e.g. "1.2.3.4:443". [client] |
| `sni` | string | "www.microsoft.com" |  | Server name sent in the ClientHello and the server certificate's name (default "www.microsoft.com"). With a decoy, use the decoy's name. [client] |
| `sni_list` | list |  |  | Pick one of these SNIs at random per connection instead of sni. Empty (default): always sni. [client, optional] |
| `alpn` | list | ["h2", "http/1.1"] |  | Offered protocols (default ["h2", "http/1.1"]). [client] |
| `fingerprint` | string | "firefox" |  | ClientHello to imitate: firefox (default), firefox_pq, chrome, chrome_nopq, safari, edge, ios, randomized, or rotate/random/pinned (see tnet/fp). [client] |
| `decoy` | string |  |  | Host:port of a real HTTPS site. A client whose ClientHello does not carry a valid key tag (active probe, scanner, replay) is forwarded there byte for byte and sees that site's real certificate and content. Empty: such clients get a self-signed TLS handshake and a generic web server 404. [server] |
| `mimic` | bool |  |  | Shape TLS records like HTTPS (a realistic first flight after the handshake, varied record sizes). Default false. |
| `half_duplex` | bool |  |  | Carry upload and download on two separate TCP connections paired by an authenticated session id. Default false. Parsed but not carried since v3.7.0; see HalfDuplexLegs. [client] |
| `smuxbuf` | int | 4194304 |  | Smux settings reused from kcp defaults. |
| `streambuf` | int | 2097152 |  |  |
| `smuxkalive` | int | 10 |  |  |
| `fake_sni` | string |  |  | When non-empty, one decoy TLS ClientHello carrying this SNI is injected through a raw pcap handle after the TCP handshake and before the real ClientHello. It is crafted so the server never accepts it (see fake_sni_mode). Default "" = off. |
| `fake_sni_mode` | string | "seq" |  |  |
| `fake_sni_ttl` | int | 3 |  | IP TTL of the decoy in ttl mode (default 3). Must be large enough to pass the censor's DPI box, smaller than the hop count to the server. |
| `reverse` | bool |  |  | Reverse connection direction, like WaterWall's Reverse tunnel / WatTunnel reverse mode. The CLIENT (Iran) listens on listen and the SERVER (abroad) dials the client's addr, i.e. the TCP and TLS handshakes go abroad -&gt; Iran. Tunnel roles do not change: users still connect to the client's forward ports. |
| `reverse_conns` | int | 2 |  | Connections kept open to the client (default 2, 1-16). The client uses up to transport.conn of them. [server, reverse] |
| `noise` | bool |  |  | Replace the TLS handshake with a TLS-less X25519/ChaCha20-Poly1305 PSK handshake (internal/tnet/noisex). No ClientHello/SNI/cert on the wire. Works with reverse. Both ends must set it. Default false. [both, v3.3.0, BackPack "TCP+Stealth"] |
| `tls_fragment` | string |  |  | tls_fragment splits the ClientHello: "" / "off" (default), "tlshello" (several TLS records in one TCP write, like xray fragment packets: tlshello), "tcp" (one record in several TCP segments), "both" (several records, each its own TCP segment). |
| `tls_fragment_size` | string | "40-120" |  | "min-max" bytes per piece (default "40-120"). |
| `tls_fragment_delay` | string | "5-15" |  | "min-max" ms between pieces for tcp/both (default "5-15"). |
| `record_min` | int |  |  | Post-handshake record shaping. Writes are cut into TLS records of random size in [record_min, record_max] and tiny writes are coalesced for up to coalesce_ms. 0 = off. [bytes] |
| `record_max` | int |  |  |  |
| `coalesce_ms` | int |  |  |  |
| `ech` | bool |  |  | Encrypted Client Hello (CDN transports; needs a CDN zone with ECH enabled, e.g. Cloudflare). The outer SNI becomes the provider's public name; sni/host stay inside the encrypted part. v3.5.0: default on for CDN clients. |
| `ech_config` | string |  |  | Static base64 ECHConfigList (skips the DNS lookup). |
| `ech_domain` | string | "crypto.cloudflare.com" |  | Name whose DNS HTTPS record carries the provider's ECH config (default "crypto.cloudflare.com"). |
| `ech_dns` | list | ["1.1.1.1:53", "208.67.222.222:53", "178.22.122.100:53"] |  | Plain-UDP DNS servers for that lookup (default 1.1.1.1, 208.67.222.222, 178.22.122.100). |
| `smuxktimeout` | int |  |  | smuxktimeout (both), seconds: smux keepalive timeout (session is closed when nothing arrives for this long). 0 = 4 x smuxkalive (the old fixed value). Raise on slow or lossy lines. |
| `tcp_cc` | string |  |  | Kernel TCP congestion control set on this transport's TCP sockets, e.g. "bbr". Empty (default) keeps the system default. Local only, wire-compatible. [both, v3.2.0, WatTunnel "tcp-cc"] |

## `transport.tls.halfduplex`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.27.0 |  |
| `intro` | string |  | v4.28.0 | "" / "plain" = the 4.27.0 cleartext leg intro; "keyed" = the client sends a keyed intro that looks random and has a random length, and the server refuses plain intros. |
| `key` | string |  | v4.28.0 | Secret for keyed intros; default the block key (carrier.key, transport.&lt;p&gt;.key). reality has no shared key and needs it. [4.28.0] |
| `pair_wait` | int |  | v4.28.0 | How long a lone leg waits for its partner. 0 = 10. [server, seconds, 4.28.0] |
| `max_pending` | int |  | v4.28.0 | Legs that may wait for a partner at once; more are closed. 0 = 256. [server, 4.28.0] |

## `transport.tls.halfduplex.down`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `base` | string |  | v4.28.0 | Udp (kcp over kernel UDP) or pck (raw fake TCP) |
| `addr` | string |  | v4.28.0 | Client: server address of the down leg |
| `listen` | string |  | v4.28.0 | Server: listen address of the down leg |

## `transport.webrtc`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `listen` | string |  | v4.23.0 | Signaling address, e.g. ":8443". [server] |
| `key` | string |  | v4.23.0 | Key is the shared secret (also accepted at transport.key in v2). |
| `addr` | string |  | v4.23.0 | Signaling URL or host:port of the server. [client] |
| `path` | string | "/webrtc" | v4.23.0 | Path of the signaling endpoint (default /webrtc). |
| `cert_file` | string |  | v4.23.0 | Optional TLS for signaling. Empty = plain HTTP. |
| `key_file` | string |  | v4.23.0 |  |
| `ordered` | bool |  | v4.23.0 | Reliable, ordered data channel. [default true] |
| `smuxbuf` | int | 4194304 | v4.23.0 |  |
| `streambuf` | int | 2097152 | v4.23.0 |  |
| `smuxkalive` | int | 10 | v4.23.0 |  |
| `mux_version` | int |  | v4.23.0 |  |
| `mux_framesize` | int |  | v4.23.0 |  |

## `transport.webrtc.ice_servers[]`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `urls` | list |  | v4.23.0 |  |
| `username` | string |  | v4.23.0 |  |
| `credential` | string |  | v4.23.0 |  |

## `transport.webrtc.turn`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.23.0 |  |
| `listen` | string |  | v4.23.0 |  |
| `realm` | string |  | v4.23.0 |  |

## `transport.webrtc.turn.users[]`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `username` | string |  | v4.23.0 |  |
| `password` | string |  | v4.23.0 |  |

## `transport.ws`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `key` | string |  |  |  |
| `listen` | string |  |  | Server listen address (e.g. ":443" or "127.0.0.1:8443"). |
| `path` | string | "/paqet" |  | Path is the HTTP path for the WebSocket upgrade (default "/paqet"). |
| `addr` | string |  |  | Client dial address host:port. When set (e.g. a CDN edge IP), the TCP/TLS connection goes there while Host/SNI stay on the domain. Empty: dial Host:443 (or Host with a port if Host contains one). |
| `host` | string |  |  | Host is the HTTP Host header (CDN domain). Required on the client. |
| `sni` | string |  |  | SNI is the TLS server_name. Default: Host (without port). |
| `sni_list` | list |  |  | Random SNI per connection. Empty: sni. [client, optional] |
| `server_name` | string | "localhost" |  | server_name is an alias used as the CN for a key-derived certificate when Cert/cert_key are empty (direct / lab mode). Default: SNI or Host. |
| `cert` | string |  |  | PEM paths for the server's TLS certificate. Empty: derive a cert from Key+server_name (same idea as protocol tls; use client pin: true or insecure: true). For Cloudflare Full (strict), put the origin certificate here. |
| `cert_key` | string |  |  |  |
| `alpn` | list | ["http/1.1"] |  |  |
| `fingerprint` | string | "firefox" |  | Client uTLS: chrome/firefox/... |
| `insecure` | bool |  |  | Skip TLS certificate verification (lab only). |
| `pin` | bool |  |  | Client pins the key-derived certificate (direct mode, no CDN). Ignored when Insecure is set. Default false (system CA / CDN). |
| `half_duplex` | bool |  |  | Upload and download on two WS connections. Parsed but not carried since v3.7.0; see HalfDuplexLegs. [client] |
| `smuxbuf` | int | 4194304 |  |  |
| `streambuf` | int | 2097152 |  |  |
| `smuxkalive` | int | 10 |  |  |
| `tls_fragment` | string |  |  | tls_fragment splits the ClientHello: "" / "off" (default), "tlshello" (several TLS records in one TCP write, like xray fragment packets: tlshello), "tcp" (one record in several TCP segments), "both" (several records, each its own TCP segment). |
| `tls_fragment_size` | string | "40-120" |  | "min-max" bytes per piece (default "40-120"). |
| `tls_fragment_delay` | string | "5-15" |  | "min-max" ms between pieces for tcp/both (default "5-15"). |
| `record_min` | int |  |  | Post-handshake record shaping. Writes are cut into TLS records of random size in [record_min, record_max] and tiny writes are coalesced for up to coalesce_ms. 0 = off. [bytes] |
| `record_max` | int |  |  |  |
| `coalesce_ms` | int |  |  |  |
| `ech` | bool |  |  | Encrypted Client Hello (CDN transports; needs a CDN zone with ECH enabled, e.g. Cloudflare). The outer SNI becomes the provider's public name; sni/host stay inside the encrypted part. v3.5.0: default on for CDN clients. |
| `ech_config` | string |  |  | Static base64 ECHConfigList (skips the DNS lookup). |
| `ech_domain` | string | "crypto.cloudflare.com" |  | Name whose DNS HTTPS record carries the provider's ECH config (default "crypto.cloudflare.com"). |
| `ech_dns` | list | ["1.1.1.1:53", "208.67.222.222:53", "178.22.122.100:53"] |  | Plain-UDP DNS servers for that lookup (default 1.1.1.1, 208.67.222.222, 178.22.122.100). |
| `smuxktimeout` | int |  |  | smuxktimeout (both), seconds: smux keepalive timeout (session is closed when nothing arrives for this long). 0 = 4 x smuxkalive (the old fixed value). Raise on slow or lossy lines. |
| `tcp_cc` | string |  |  | Kernel TCP congestion control set on this transport's TCP sockets, e.g. "bbr". Empty (default) keeps the system default. Local only, wire-compatible. [both, v3.2.0, WatTunnel "tcp-cc"] |

## `transport.ws.halfduplex`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.27.0 |  |
| `intro` | string |  | v4.28.0 | "" / "plain" = the 4.27.0 cleartext leg intro; "keyed" = the client sends a keyed intro that looks random and has a random length, and the server refuses plain intros. |
| `key` | string |  | v4.28.0 | Secret for keyed intros; default the block key (carrier.key, transport.&lt;p&gt;.key). reality has no shared key and needs it. [4.28.0] |
| `pair_wait` | int |  | v4.28.0 | How long a lone leg waits for its partner. 0 = 10. [server, seconds, 4.28.0] |
| `max_pending` | int |  | v4.28.0 | Legs that may wait for a partner at once; more are closed. 0 = 256. [server, 4.28.0] |

## `transport.ws.halfduplex.down`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `base` | string |  | v4.28.0 | Udp (kcp over kernel UDP) or pck (raw fake TCP) |
| `addr` | string |  | v4.28.0 | Client: server address of the down leg |
| `listen` | string |  | v4.28.0 | Server: listen address of the down leg |

## `transport.xhttp`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `key` | string |  |  | Shared secret, &gt;= 16 characters. Derives the HMAC auth token and, when cert is empty, the key-derived certificate. [both] |
| `listen` | string |  |  | TCP listen address, e.g. ":443" or "127.0.0.1:8443". [server] |
| `no_tls` | bool |  |  | Serve plain HTTP (h2c + HTTP/1.1) on listen. Use only behind a local reverse proxy (nginx / Caddy) that terminates TLS. [server] |
| `addr` | string |  |  | TCP dial address host:port, e.g. a Cloudflare edge IP "104.16.1.1:443". Empty: dial host:443 via DNS. [client] |
| `host` | string |  |  | HTTP Host / :authority (your CDN domain). [client] |
| `sni` | string |  |  | TLS server_name. Default: host without port. [client] |
| `sni_list` | list |  |  | Random SNI per connection (each must be valid for the certificate / CDN). Empty: sni. [client, optional] |
| `server_name` | string | "localhost" |  | CN of the key-derived certificate (server) and the name it is pinned for (client). Default: sni, then host, "localhost". [both] |
| `cert` | string |  |  | PEM certificate + key (e.g. a Cloudflare origin certificate). Empty: key-derived certificate. [server] |
| `cert_key` | string |  |  |  |
| `alpn` | list | ["h2"] |  | TLS ALPN list. The client sends exactly this list in its uTLS ClientHello; the server accepts these protocols. [both] |
| `fingerprint` | string | "firefox" |  | UTLS ClientHello: chrome, firefox, safari, edge, ios, randomized. Default chrome. [client] |
| `insecure` | bool |  |  | Skip certificate verification (lab only). [client] |
| `pin` | bool |  |  | Pin the key-derived certificate (direct, no CDN). [client] |
| `user_agent` | string | "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36" |  | User-Agent header. Default: a current Chrome UA. [client] |
| `padding_min` | int | 100 |  | Random padding length range in bytes added to every request (Referer x_padding) and response (header). Default 100-1000; 0/0 with padding_max: -1 disables. [both] |
| `padding_max` | int | 1000 |  |  |
| `dial_timeout` | int | 10 |  | dial_timeout (client), seconds: TCP connect timeout (default 10). |
| `handshake_timeout` | int | 15 |  | handshake_timeout (both), seconds: TLS + HTTP + auth exchange (default 15). |
| `ping_interval` | int |  |  | ping_interval (client), seconds: HTTP/2 PING when the connection is idle; a missing reply within ping_timeout closes it. 0 = off (default; smux keepalive already detects dead links). |
| `ping_timeout` | int |  |  |  |
| `h2_window` | int | 4194304 |  | HTTP/2 connection/stream receive window in bytes (default 4 MiB, the net/http maximum; 65536-4194304). [server] |
| `smuxbuf` | int | 4194304 |  | Smux tuning (both). |
| `streambuf` | int | 2097152 |  |  |
| `smuxkalive` | int | 10 |  |  |
| `smux_frame` | int | 32768 |  | Max smux frame size in bytes (default 32768). |
| `domain_rotation` | string |  | v4.21.1 | "per_conn" = each new connection takes the next healthy front in turn; "failover" = the first healthy front in order (main first). A front whose dial fails sits out domain_cooldown seconds. "" = main front only (unchanged). [4.21.1, client, opt-in] |
| `domain_cooldown` | int |  | v4.21.1 | Rest after a failed dial (default 60 with domain_rotation). [4.21.1, client, s] |
| `tls_fragment` | string |  |  | tls_fragment splits the ClientHello: "" / "off" (default), "tlshello" (several TLS records in one TCP write, like xray fragment packets: tlshello), "tcp" (one record in several TCP segments), "both" (several records, each its own TCP segment). |
| `tls_fragment_size` | string | "40-120" |  | "min-max" bytes per piece (default "40-120"). |
| `tls_fragment_delay` | string | "5-15" |  | "min-max" ms between pieces for tcp/both (default "5-15"). |
| `record_min` | int |  |  | Post-handshake record shaping. Writes are cut into TLS records of random size in [record_min, record_max] and tiny writes are coalesced for up to coalesce_ms. 0 = off. [bytes] |
| `record_max` | int |  |  |  |
| `coalesce_ms` | int |  |  |  |
| `ech` | bool |  |  | Encrypted Client Hello (CDN transports; needs a CDN zone with ECH enabled, e.g. Cloudflare). The outer SNI becomes the provider's public name; sni/host stay inside the encrypted part. v3.5.0: default on for CDN clients. |
| `ech_config` | string |  |  | Static base64 ECHConfigList (skips the DNS lookup). |
| `ech_domain` | string | "crypto.cloudflare.com" |  | Name whose DNS HTTPS record carries the provider's ECH config (default "crypto.cloudflare.com"). |
| `ech_dns` | list | ["1.1.1.1:53", "208.67.222.222:53", "178.22.122.100:53"] |  | Plain-UDP DNS servers for that lookup (default 1.1.1.1, 208.67.222.222, 178.22.122.100). |
| `smuxktimeout` | int |  |  | smuxktimeout (both), seconds: smux keepalive timeout (session is closed when nothing arrives for this long). 0 = 4 x smuxkalive (the old fixed value). Raise on slow or lossy lines. |
| `tcp_cc` | string |  |  | Kernel TCP congestion control set on this transport's TCP sockets, e.g. "bbr". Empty (default) keeps the system default. Local only, wire-compatible. [both, v3.2.0, WatTunnel "tcp-cc"] |
| `path` | string | "/xhttp" |  | Base HTTP path (default "/xhttp"). Requests go to &lt;path&gt;/&lt;session&gt;[/&lt;seq&gt;]. [both] |
| `mode` | string | "packet-up" |  | "packet-up" (default; sequenced POSTs, works through every CDN) or "stream-up" (one long streaming POST; lower overhead, needs a path that streams request bodies, e.g. direct or h2 to a CDN that supports it). The server accepts both. [client] |
| `max_upload_size` | int | 1000000 |  | Max bytes per upload POST (default 1000000). The server rejects larger POST bodies. [both] |
| `upload_concurrency` | int | 4 |  | Max POSTs in flight (default 4). [client] |
| `min_upload_interval` | int | 10 |  | min_upload_interval (client), ms: minimum gap between POST starts (default 10; raise to look less bursty). |
| `max_buffered_posts` | int | 64 |  | Out-of-order POSTs buffered per session before the session is dropped (default 64). [server] |
| `session_timeout` | int | 30 |  | session_timeout (server), seconds: a session that received no upload POST this long after its download GET opened is dropped (default 30; keep it above the client's smuxkalive, which always sends uploads). |
| `upload_retries` | int | 3 |  | Retries of a failed POST (same seq) before the connection is closed (default 3). [client] |
| `upload_timeout` | int | 15 |  | upload_timeout (client), seconds: one POST attempt that has not completed in this time is aborted (its HTTP/1.1 connection is closed) and retried on a fresh connection. Iran blackholes some upload flows mid-transfer; without a timeout the POST (and the tunnel) hangs. Default 15; -1 = no timeout (old behaviour). |
| `upload_conn_posts` | int |  |  | Close the connection after every Nth POST so no single TCP flow carries more than about N x max_upload_size bytes of upload (seamless rotation). 0 = off. [client, HTTP/1.1] |
| `sid_pad` | bool |  |  | Append 0-24 random bytes to the session id so its URL length varies per connection. Needs a server from v2.9 round AG or newer (older servers reject padded ids). [client, default false] |

## `transport.xhttp.domains[]`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `host` | string |  | v4.21.1 | HTTP Host / :authority. [required] |
| `sni` | string |  | v4.21.1 | TLS server_name. Default: host without port. |
| `addr` | string |  | v4.21.1 | TCP dial address host:port. Default: host:443 via DNS. |

## `transport.xhttp.halfduplex`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `enabled` | bool |  | v4.27.0 |  |
| `intro` | string |  | v4.28.0 | "" / "plain" = the 4.27.0 cleartext leg intro; "keyed" = the client sends a keyed intro that looks random and has a random length, and the server refuses plain intros. |
| `key` | string |  | v4.28.0 | Secret for keyed intros; default the block key (carrier.key, transport.&lt;p&gt;.key). reality has no shared key and needs it. [4.28.0] |
| `pair_wait` | int |  | v4.28.0 | How long a lone leg waits for its partner. 0 = 10. [server, seconds, 4.28.0] |
| `max_pending` | int |  | v4.28.0 | Legs that may wait for a partner at once; more are closed. 0 = 256. [server, 4.28.0] |

## `transport.xhttp.halfduplex.down`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `base` | string |  | v4.28.0 | Udp (kcp over kernel UDP) or pck (raw fake TCP) |
| `addr` | string |  | v4.28.0 | Client: server address of the down leg |
| `listen` | string |  | v4.28.0 | Server: listen address of the down leg |

## `transport.yamux`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `window` | int |  |  | Bytes per stream window, 256 KiB-64 MiB (default: streambuf) |
| `keepalive` | bool |  |  | Default true |
| `keepalive_interval` | int |  |  | Seconds (default: smuxkalive of the transport) |
| `write_timeout` | int |  |  | Seconds (default: smux keepalive timeout) |
| `accept_backlog` | int |  |  | Default 256 |

## `tun[]`

| Key | Type | Default | Since | Description |
|---|---|---|---|---|
| `name` | string |  | v4.3.0 |  |
| `mtu` | int |  | v4.3.0 |  |
| `addrs` | list |  | v4.3.0 | CIDR prefixes (operator applies; documented) |
| `routes` | list |  | v4.3.0 | Optional route hints for docs/lab scripts |

:::

## Options added in cores 4.53.0 – 4.68.0

The table above was built for cores up to 4.52. Later cores added the options below. All of them are opt-in. In the forms they stay visible and **locked** on a core older than the version in **Since**, and the panel checks them like the core does.

| Key | Since | Notes |
|---|---|---|
| `transport.carrier.https_shape` | v4.53.0 | |
| `transport.autoscale_max`, `transport.autoscale_streams` (v2 `transport.session.*`) | v4.53.0 | `autoscale_max` above `conn` and at most 64; `autoscale_streams` 0-1024, only with `autoscale_max`, not with the legacy session engine. |
| `transport.carrier.noise_elligator` | v4.54.0 | Needs security noise. |
| `network.packet_engine: tcbpf` (also `network.pcap.io`, v2 `network.engine.kind`) | v4.55.0 | |
| `transport.stripe_shape` (v2 `transport.session.stripe_shape`) | v4.56.0 | |
| `transport.carrier.hop_bind` | v4.56.0 | With security tls or reality from 4.57.0. |
| `network.prefer_ipv6` | v4.57.0 | Dial IPv6 first for a name with A and AAAA records. |
| `transport.icmp.ipv6` | v4.57.0 | A dual-stack server also over ICMPv6. |
| `transport.carrier.http_poll`, carrier type `httppoll` | v4.57.0 | No reverse mode. |
| `transport.conn_auto`, `lifetime_jitter`, `per_stream`; kcp `window_auto` / `pace_auto` / `kalive_auto`; the `auto` values (`conn: auto`, `window: auto`, ...) | v4.58.0 | |
| `throttle_detect` / `throttle_ratio` / `throttle_window` / `throttle_switch`, `server.alt_failback`, reverse `hello_pad` / `alt_ports` / `alt_failback`, `sni_rotate` (reality / grpc / xhttp), reality `dest_check`, `fake_sni` lists | v4.59.0 | |
| Outage mode: `transport.outage` (v2 `session.outage`) | v4.60.0 | |
| `transport.conn_spare` | v4.60.0 | 0-2; new session engine only. |
| Flow resume: `transport.flow_resume` | v4.60.0 | kcp and standalone reverse only; `mode: auto` and the short `flow_resume: auto` from 4.60.1. |
| `transport.shaping: light` / `strong` / `off` | v4.61.0 | Next to `true` / `false`. The form shows a select: on, light, strong, off. |
| kcp `pad_dist` profiles `profile` / `web` / `video` / `quic` | v4.61.0 | |
| Pace stage `auto` / `auto_kbps` | v4.61.0 | |
| Carrier `noise_shape`, `rev_tag_mac`; syslog mimic `structured`; webrtc `stamped_token`, `require_tls` | v4.62.0 | `noise_shape`, `rev_tag_mac` and syslog `structured` must match on both sides of a pair. |

| `limits.stream_idle_sec` | v4.63.0 | 0 = off, or 30-86400 seconds. |
| `bond_scheduler` | v4.64.0 | Bonding scheduler: `stream` (default) or `stripe`. |
| `kcp_queue_limit` | v4.64.0 | 0 = default, or 64–16384 queued KCP packets. |
| `hysteria2.udp_buf` | v4.64.0 | 0 = default, or 65536–67108864 bytes UDP socket buffer. |
| `kcp.congestion.kind: brutal` | v4.64.0 | Adds the `brutal` congestion control option in v2 configs. |
| `sni_list` (v2 `carrier.tls.sni_list`) | v4.65.0 | Optional list of SNI hostnames for TLS/HTTP-poll rotation. |
| `sni_rotate` (v2 `carrier.tls.sni_rotate`) | v4.65.0 | SNI rotation mode: `random` or `round_robin`. |
| `syslog_mimic.legacy_marker` (v2 `carrier.mimic.syslog.legacy_marker`) | v4.65.0 | Use legacy syslog mimic framing marker when enabled. |

| Key | Since | Notes |
|---|---|---|
| `transport.protocol: esp` with `transport.esp`, or carrier `esp` (`transport.carrier.esp`) | v4.68.0 | Raw IPsec ESP (IP protocol 50), standalone or as a carrier base (`base: esp`, with `security: noise` and `framing: raw`). `quic` and `hysteria2` are not allowed on `base: esp`. |
| `transport.esp.key` | v4.68.0 | Shared ESP key, at least 16 characters, the same on both sides. Generated on the server for new tunnels. Shown like other tunnel keys since panel `v0.10.42`. |
| `transport.esp.block` | v4.68.0 | KCP cipher, default `aes-128-gcm`; `none` and `null` are rejected. |
| `transport.esp.spi` (carrier: `transport.carrier.esp.spi`) | v4.68.0 | RFC 4303 SPI: `0` = derived from the key, otherwise at least `256` (`0x100`). The panel picks SPIs at least 64 apart on the same node and rejects closer manual values. |
| `transport.esp.mtu` (carrier: `transport.carrier.esp.mtu`) | v4.68.0 | KCP datagram MTU inside ESP, default `1340`, range `200..1380`. |
| `transport.esp.ipv6` (carrier: `transport.carrier.esp.ipv6`) | v4.68.0 | Server: also accept ESP over IPv6 next header 50. |
| `transport.esp.sndwnd`, `rcvwnd`, `smuxbuf`, `streambuf`, `smuxkalive`, `mux_version`, `mux_framesize` | v4.68.0 | KCP windows and smux buffers, as for the other transports. |
| `transport.esp.conv_stamp`, `stateless_reset`, `zombie_detect` | v4.68.0 | Default `true`. |
| `transport.esp.replay_guard` | v4.68.0 | Server: drop replayed conversation starts. |
| `transport.esp.key_rotation.previous`, `key_rotation.until` | v4.68.0 | Server, opt-in: accept a retiring key until an RFC 3339 deadline. |

4.59.1, 4.59.2, 4.59.3, 4.62.1, 4.62.2, 4.62.3 and 4.67.1 added no new keys.
