# paqet protocols

paqet has two "roads": **raw** (it crafts packets itself, needs the NOTRACK/RST rules and `network` settings) and **kernel** (normal sockets, called *carrier*). Some protocols exist on both.

| Protocol | Raw | Kernel (carrier) | Notes |
|---|---|---|---|
| `kcp` | ✅ `protocol: kcp` | carrier type kcp | Fast on lossy links; modes normal/fast/…; congestion bbr |
| `quic` | ✅ | carrier type quic | Congestion bbr/brutal/reno |
| `pck` | ✅ (fake-TCP) | — | KCP on the raw fake-TCP road; can look like TLS or SSH (`face`) |
| `icmp` | ✅ | — | ICMP echo; raw socket by definition |
| `dns` | — | ✅ | Through resolvers; slow but passes strict networks |
| `hysteria2` | ✅ | ✅ | core 3.16+ |
| `shadowtls` | ✅ | ✅ | core 3.16+ |
| `sshlike` | ✅ | ✅ | Looks like SSH; core 3.16+ |
| `reality` | ✅ (userspace TCP) | ✅ | Real TLS 1.3 handshake that shows a real site to probes; x25519 keys + short id |
| `tls` | via pck face | ✅ carrier tls / wss | |
| `noise` | via pck | ✅ | |
| `grpc` | — | ✅ | CDN-friendly |
| `h2` / `xhttp` | — | ✅ | CDN-friendly HTTP framings |
| `ws` | — | ✅ ws / wss | CDN-friendly |
| `tcpmux` | — | ✅ | Many streams over a few TCP connections; a good first choice in reverse |
| `udpovertcp` | — | ✅ | UDP forwards over TCP |
| `webrtc` | — | ✅ | HTTP signaling + data channel; optional TURN (core 4.23+) |
| `cloud` | — | ✅ | HTTPS or S3 mailbox channel (core 4.23+) |
| `auto` / `bond` / `failover` | policy | policy | Over any members: keep the best, spread streams, or fail over |
| `esp` | ✅ `protocol: esp` | ✅ carrier type `esp` / `base: esp` | Raw IPsec ESP (IP protocol 50); core 4.68.0+ |

## Which one?

| Situation | Try first |
|---|---|
| Iran ↔ abroad, general | reverse carrier `tcpmux` |
| Very lossy link, raw allowed | `kcp` or `quic` (with NOTRACK rules) |
| Behind a CDN | `ws` / `grpc` / `xhttp` |
| Active probing | `reality` |
| Only DNS passes | `dns` |
| Two or more links | `bond` (throughput) or `auto` / `failover` (resilience) |

Always confirm with the pair **Test** and speed test on your own route.

## Version gates

Every protocol and key has a minimum core version. In the form, keys your tunnel's core does not know are **locked** with the version they need. Change the tunnel's core version on the **Version** tab to unlock them.



## Each protocol in detail

Sources: the paqet core README (4.50.0) and its example configs, plus the panel's field catalog. Both ends must use the same protocol and key.

### kcp (default, raw)
Carries KCP+smux inside hand-made TCP packets sent through pcap. The kernel never sees a TCP connection, so conntrack and DPI that keys on real handshakes see only stray segments. KCP retransmits aggressively and can add FEC, which suits lossy Iranian mobile/ADSL links. Encryption is set by `transport.kcp.block` (`aes` by default; `none`/`null` disable authentication and should not be used). On lossy or congested links the core recommends `transport.kcp.congestion: bbr` on both ends. Needs root/CAP_NET_RAW, `network.interface`, the router MAC and the NOTRACK/RST-drop firewall rules from [paqet](./paqet).
- Pros: survives packet loss, no kernel TCP state, fast.
- Cons: needs raw-socket privileges and firewall rules; does not pass a CDN.
- Iran↔abroad: the first choice on a direct IP route.

### quic (raw)
Each tunnel connection is a QUIC connection (quic-go) over the same raw TCP layer instead of KCP. Both sides derive a pinned TLS 1.3 identity from `transport.quic.key` (≥16 chars). `obfs` (default on) XORs every packet with a keyed stream so no QUIC header is visible. Congestion `bbr` (default, profile `aggressive`), `brutal` (fixed rate, set `brutal_up`/`brutal_down` on the client to your real Mbit/s) or `reno`. `mtu` 1350 (1240-1440), `idle_timeout` 30 s, `max_streams` 4096.
- Pros: stream multiplexing without head-of-line blocking, fast reconnect after a server restart.
- Cons: same raw requirements as kcp; KCP-only shaping options do not apply.
- Use: when kcp works but you want brutal pacing on a known-capacity link.

### icmp (raw)
KCP+smux inside ICMP echo request/reply payloads. The client sends requests, the server answers with replies; `icmp.id` must match. The server sets `net.ipv4.icmp_echo_ignore_all=1` while running (`ignore_echo: true`) so the kernel does not answer the requests itself. `mtu` 1200 (200-1400).
- Use: routes where only ping gets out. Slower than kcp.

### dns
Like dnstt: the client sends queries for `<data>.<domain>` to recursive resolvers (UDP, DoT `tls://`, DoH `https://`), the paqet server is the authoritative name server for the domain (delegate it with an NS record) and answers with downstream data. KCP+smux run on top. No raw socket needed.
- Use: last resort when only DNS passes. Very low throughput.

### carrier (kernel)
The kernel (non-raw) family since 3.7.0: `base (tcp|udp) → security (none|tls|noise) → framing (raw|ws|h2) → HMAC auth → smux`. Old `tls` and `ws` configs are converted to carrier automatically (both ends must be ≥ 3.7.0). Options: connection `pool`, `mux_*`, `nodelay`/`mss`/socket buffers, `fec_*`, `fake_sni` and `transport.reverse` (the foreign side dials Iran).
- Pros: no raw socket, no firewall rules, works behind NAT, reverse mode.
- Cons: a real TCP/UDP flow that DPI can classify and throttle.
- Use: when raw modes are blocked or the server has no raw access; `tls` with `fake_sni` to look like HTTPS.

### ws / grpc / xhttp (CDN)
For domain → Cloudflare → origin. **ws**: TLS + WebSocket upgrade (`path` default `/paqet`), HMAC auth from `transport.ws.key`, then smux; `addr` pins a CDN edge IP while `host`/`sni` stay on your domain; uTLS fingerprint `chrome`. **grpc**: one bidirectional gRPC stream, the same wire shape as Xray "gun", passes Cloudflare gRPC and nginx `grpc_pass`. **xhttp**: split HTTP upload/download streams, for CDNs that buffer WebSocket.
- Pros: the server IP stays hidden behind the CDN; passes when only CDN ranges are open.
- Cons: CDN latency and limits; Cloudflare terms apply.

### reality
Anti active-probing transport: the server forwards unauthenticated visitors to a real site, and only a client with the right key gets the tunnel. Needs a real target site with TLS 1.3. Works with reverse since 3.10.0.
- Use: direct routes where the server IP gets probed and blocked.

### esp (raw IPsec ESP, core 4.68.0+)
KCP+smux carried inside raw IPsec ESP packets (IP protocol 50), either as the standalone `transport.protocol: esp` or as a carrier (`transport.carrier.type: esp` / `base: esp` with `security: noise` and `framing: raw`). Both ends share `transport.esp.key`; the SPI is `0` (derived from the key) or at least `0x100`, and ESP tunnels between the same two addresses should keep their SPIs at least 64 apart. Since panel `v0.10.42` the ESP key is shown like the keys of other transports.
- Use: routes where ESP passes and UDP or TCP flows are filtered.
