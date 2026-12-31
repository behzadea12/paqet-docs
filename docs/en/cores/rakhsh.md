# Rakhsh

**Rakhsh** builds tunnels with an **entry** side (usually Iran) and an **exit** side (abroad) over a datagram or stream carrier.

| | |
|---|---|
| Pinned | v0.2.0 (`CluvexStudio/rakhsh`) |
| Config | TOML, `/etc/rakhsh-tunnels/NAME.toml` |
| Unit | `rakhsh-NAME.service` (rendered by the root helper from the template on first start) |
| Check | `rakhsh check -c FILE` before save |

## Main keys

`role` (entry / exit / node), `token` and secrets (generate button), `tunnel_listen` / `tunnel_connect`, `carrier`, `sni`, `ws_path`, `dial` (which side dials: exit or entry, i.e. direct or reverse), `lanes`, `congestion`, FEC (`fec_data`, `fec_parity`), `reliability`, `max_connections`. The form shows Rakhsh's defaults and ranges.

The entry side holds the forwards; the exit side lists them read only on its Advanced tab. Pairs are created from two-sided templates.


## Rakhsh fleet view and generator (v0.10.31)

Open **Rakhsh fleet** (`/tunnels/rakhsh-fleet`) to inspect entry/exit Rakhsh tunnels grouped across the panel and enrolled nodes, spot missing or mismatched peers (without exposing tokens, secrets, or private keys), and render multi-peer fleet configs (`GET /api/v1/rakhsh/fleets`, `POST /api/v1/rakhsh/fleet/render`). Fleet validation accepts dialing nodes that configure per-peer `[[peer]].connect` instead of top-level `tunnel_listen` / `tunnel_connect`.

Upstream: [github.com/CluvexStudio/rakhsh](https://github.com/CluvexStudio/rakhsh)


## Carriers and roles

A Rakhsh tunnel has two ends with the same `token` (and optionally a static key pair, `static_secret` / `peer_public`). `dial: exit` (default) means the exit (foreign) end dials the entry; `entry` is the other way round. `lanes` (default 4) parallel connections; presets `balance`, `turbo`, `aggressive`, `throughput`. Carriers include `tcp`, `tls`, `ws`, `wss`, `quic`, `quic-quinn`, `quicv2` and raw datagram carriers such as `faketcp` and `icmp` (these need root). `encryption: full` by default; `resume` keeps sessions across short drops (`resume_grace` 60 s). Source: Rakhsh v0.2.0 README and src/config.rs.

### Full carrier list

Both ends must use the same `carrier`. `rakhsh doctor` tests which carriers get through a path and writes a config listing the working ones in order. Raw and shabdiz-gre/l2 carriers need `peer_ip` on both ends.

| Carrier | What it is |
|---|---|
| `tcp` | Default. Plain TCP stream lanes; works almost anywhere. |
| `tls` | TCP lanes inside TLS (uTLS client hello, `sni`, self-signed or real cert). |
| `ws` / `wss` | WebSocket (wss = over TLS) lanes with `ws_path`, optional `ws_credential` and a web decoy; can sit behind a CDN. |
| `quic` / `quicv2` | QUIC over UDP (congestion `bbr` or `cubic`); quicv2 uses QUIC version 2. |
| `kcp` | KCP reliable datagrams over UDP. |
| `faketcp` | Raw carrier: datagrams in crafted TCP packets on a port pair derived from the token. Needs root and `peer_ip` on both ends; `reliability` / `raw_lanes` apply. |
| `icmp` | Raw carrier inside ICMP echo packets. Needs root and `peer_ip` on both ends. |
| `l2tcp` | Raw carrier that sends crafted TCP frames at layer 2 (needs root, a real NIC and `peer_ip`). |
| `shabdiz-gre` | Shabdiz datagram carrier as GRE (protocol 47). The one to use between two servers: survives a UDP block, needs root and a public IP at both ends; no NAT. |
| `shabdiz-gre6` | Same on IPv6 (next-header 47); try it where v4 GRE is dropped. |
| `shabdiz-l2` | Bridged frames on a real NIC (root). Slower than gre but works where protocol 47 is blocked; must be exit-dialled. |
| `shabdiz-esp` / -ipip / -6to4 / -etherip / -l2tp / -mpls | The same Shabdiz datagrams shaped as those protocols, for paths that pass one of them. |
| `shabdiz-udp` | No root needed, crosses NAT, but very slow on the Iran border; meant for a client's own hop. |
| `shabdiz-tcp` | No root, crosses NAT, survives a UDP block; ordered, so one loss holds up what is behind it. |

Source: upstream rakhsh.example.toml and SHABDIZ.md.


## Panel form, field by field

The tunnel editor groups the config into these sections (in this order). Labels and hints are the ones the panel shows; **Advanced** fields sit under the section's advanced toggle. Keys a section does not name are still editable under its "more options".

::: v-pre


### Identity and keys

Token and encryption must match on both ends. Each side has its own private key and the other side's public key.

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `role` | Role (Required) |  |  | entry = the side users connect to (Iran), exit = the side that reaches the destination, node = a single-host proxy. |
| `token` | Token (secret) |  |  | Both ends must have the same token. |
| `static_secret` | This side's private key |  |  | base64; each side has its own. |
| `peer_public` | Peer public key |  |  | The other side's public key (base64). |
| `encryption` | Encryption | `full` | `full`, `none` | none only for traffic that is already encrypted. |
| `resume` | Resume |  |  | TCP streams survive losing a lane. Both ends must match. |
| `resume_grace` | Resume grace (s) | `60` |  |  |

### Tunnel

_shown only when it applies._

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `dial` | Dialling side | `exit` | `exit`, `entry` | The side that opens the lanes; the other listens. |
| `tunnel_listen` | Tunnel listen | e.g. `0.0.0.0:7000` |  | Read by the listening side only. |
| `tunnel_connect` | Tunnel connect | e.g. `203.0.113.9:7000` |  | Read by the dialling side only. |
| `backup_connect` | Backup addresses (Advanced) | e.g. `198.51.100.9:7000` |  |  |
| `lanes` | Lanes | `4` |  | Raw carriers always run one. |
| `preset` | Performance preset | `balance` | `balance`, `turbo`, `aggressive`, `throughput` | balance = balanced, turbo = faster, aggressive = most responsive, throughput = most bandwidth. |
| `max_connections` | Max connections (Advanced) |  |  |  |
| `heartbeat` | Heartbeat (s) (Advanced) |  |  | The control channel beats at least every 10 s. |
| `keepalive` | Keepalive (s) (Advanced) |  |  |  |
| `bind` | Bind address (Advanced) |  |  |  |

### Carrier

_shown only when it applies._

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `sni` | SNI | e.g. `www.cloudflare.com` |  | The TLS server name and Host header. |
| `ws_path` | WebSocket path | `/` |  | Both ends must match. |
| `ws_credential` | WebSocket credential (secret) |  |  |  |
| `decoy` | Decoy (Advanced) |  |  |  |
| `tls_fingerprint` | TLS fingerprint (Advanced) | `chrome` | `chrome`, `firefox`, `rustls` |  |
| `tls_frag` | TLS fragment size (Advanced) |  |  |  |
| `tls_split` | Split ClientHello (Advanced) |  |  |  |
| `edge_ip` | CDN edge IP (Advanced) | e.g. `1.1.1.1:443` |  | Dial a CDN edge address while presenting the hostname. |
| `cert_path` | Certificate file (Advanced) |  |  |  |
| `key_path` | Private key file (Advanced) |  |  |  |
| `quic_mask` | QUIC mask |  |  |  |
| `congestion` | Congestion control | `bbr` | `bbr`, `cubic` |  |
| `quic_version` | QUIC version (Advanced) | `4278190109` |  |  |
| `peer_ip` | Peer IP |  |  | The raw and shabdiz-gre/l2 carriers need it on both ends. |
| `reliability` | Reliability | `quic` | `quic`, `kcp` | Both ends must match. |
| `faketcp_header` | faketcp header | `bare` | `bare`, `linux` |  |
| `raw_lanes` | Raw lanes (Advanced) | `1` |  |  |
| `raw_window_mb` | Raw window (MiB) (Advanced) | `1` |  |  |
| `raw_congestion` | Raw congestion (Advanced) | `cubic` | `cubic`, `bbr` |  |
| `fec_data` | FEC data (Advanced) | `0` |  |  |
| `fec_parity` | FEC parity (Advanced) | `0` |  |  |
| `link_encrypt` | Link encryption (Advanced) |  |  |  |

### Extra links

More links with their own carrier for the same tunnel.

_shown only when it applies._

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `link_policy` | Link policy |  |  |  |
| `link_timeout` | Link timeout (s) |  |  |  |
| `link_probe` | Link probe (s) |  |  |  |

### Routing (`route`)

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `final` | Final outbound |  |  |  |
| `resolve` | Resolve before routing |  |  |  |

### Advanced

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `control_socket` | Control socket | `/run/rakhsh.sock` |  |  |
| `access_log` | Access log |  |  |  |
| `so_rcvbuf` | Socket receive buffer |  |  | Empty = the kernel's default. |
| `so_sndbuf` | Socket send buffer |  |  | Empty = the kernel's default. |

:::

## Every key the pinned core reads

Generated from the panel's schema of the pinned version (itself taken from the core's own configuration and docs). The panel validates every save against it. Descriptions are from the core's upstream documentation where it has a per-key reference, otherwise from the panel hint.

::: v-pre

| Key | Type | Default | Allowed / range | Description |
|---|---|---|---|---|
| `role` | string (required) |  | `entry`, `exit`, `node` | Required. One of: entry  the side users connect to. It holds the lanes, and can also proxy and route. exit   the side that answers the entry and reaches the destination network. node   a standalone proxy and router on one host, with no peer. |
| `token` | string (secret) |  |  | The pre-shared key, 32 bytes in base64. It is mixed into every handshake, and the raw carriers derive their port pair from it. Both ends must use the same value. Required for entry and exit; node does not use it. |
| `static_secret` | string (secret) |  |  | This node's private key, 32 bytes in base64. Every node has its own, and it should never leave the host. `rakhsh keygen` prints a new key pair. |
| `peer_public` | string |  |  | The other end's public key, 32 bytes in base64. Leave it out if the peers are listed in [[peer]] blocks instead. One or the other is required. The three values above are placeholders (the bytes 0x11, 0x22 and 0x33, repeated) and authenticate nobody. Use `rakhsh init` or `rakhsh keygen` to get real ones. |
| `tunnel_listen` | string |  | format `hostport` | The address:port to accept lanes on. Only the listening side reads it. |
| `tunnel_connect` | string |  | format `hostport` | The peer's public address:port. Only the dialling side reads it, which is the side whose role `dial` names. Datagram carriers also accept it in place of peer_ip. |
| `sni` | string |  |  | The TLS server name and the WebSocket Host header, for tls, ws and wss. The listening side also derives its self-signed certificate from it. |
| `ws_path` | string |  |  | The path the WebSocket upgrade must request. Default "/". Both ends must match. The listening side rejects any other path, or answers it with the decoy. |
| `dial` | string |  | `exit`, `entry` | Which side opens the lanes: exit (the default) or entry. The other side listens. Here the entry leaves dialling to the exit, so this config listens: it reads tunnel_listen and ignores tunnel_connect. On a filtered path, keep the default for datagram carriers, so that the exit opens the flow. |
| `lanes` | uint | `4` |  | The total number of lanes the dialling side opens, across all links. Default 4. `rakhsh status` on either end treats it as the expected count. A raw carrier always runs one lane and ignores this. |
| `peer_ip` | string |  |  | The peer's address on the wire. The raw carriers need it on both ends, because a forged packet has no connection the kernel could learn it from. shabdiz-gre, shabdiz-gre6, shabdiz-esp, shabdiz-ipip, shabdiz-6to4 and shabdiz-l2 need it too. shabdiz-gre6 takes an IPv6 address here, and every other carrier an IPv4 one. A host name works as well as an address. It is resolved to its A record each time the carrier opens, so if the peer's address changes, the next reconnect picks it up without a config edit. The name must have an A record, because these carriers run over IPv4. |
| `max_connections` | uint | `0` |  | The most concurrent streams the tunnel carries. Unlimited by default. |
| `l3_addr` | string |  |  |  |
| `l3_mtu` | uint |  | `0-65535` |  |
| `quic_mask` | bool |  |  | Default false. XOR every QUIC datagram with a keystream derived from the token, so the packets do not look like QUIC. For quic and quicv2 only, and both ends must set it. |
| `quic_version` | uint | `4278190109` |  | The QUIC version the dialling side offers first. Default 4278190109, which is 0xff00001d (draft-29). For quic and quicv2 only. |
| `bind` | string |  |  | The source address for outgoing lanes. It must already exist on this host. If unset, the kernel picks one. |
| `congestion` | string |  |  | The QUIC congestion controller: bbr (the default) or cubic. For quic and quicv2 only. The QUIC inside a raw carrier uses raw_congestion instead. |
| `fec_data` | uint |  |  |  |
| `fec_parity` | uint |  |  | Forward error correction: for each group of fec_data payload packets, send fec_parity recovery packets. Both default to 0, which turns it off. Parity costs bandwidth on every packet, so it only pays off on a lossy path. Check the loss before you turn it on. Both ends must match. |
| `reliability` | string |  |  | What runs over the forged packets to recover from loss: quic (the default) or kcp. The other end must match. |
| `faketcp_header` | string |  |  | For faketcp only. Either bare (the default) or linux. bare sends a plain 20-byte TCP header. linux adds the options a Linux stack puts on every data segment: MSS, window scale and a running timestamp, the same set l2tcp sends. The receiver accepts either, so the two ends need not match. Try linux if the tunnel stalls under parallel load. |
| `raw_window_mb` | uint | `1` |  | The flow-control window of the QUIC inside a raw carrier, used when reliability is quic. In MiB, default 1, range 1 to 64. A lane is a single stream, so it can never move more than one window per round trip. Raise it on long or fast paths. |
| `raw_congestion` | string |  | `cubic`, `bbr` | The congestion controller of that inner QUIC: cubic (the default) or bbr. Try bbr together with a larger raw_window_mb. |
| `raw_lanes` | uint | `1` |  | How many flows a raw carrier opens, each on its own port pair derived from the token. Default 1, range 1 to 8. Raw carriers use it in place of `lanes`. The other end must match. Raise it if uploads are slow. |
| `link_encrypt` | bool | `true` |  | Default true. Encrypt the raw link layer with the session's own encryption. Both ends must match. |
| `ws_credential` | string (secret) |  |  | A shared string the upgrade request must carry. Unset by default. Without it, any client that guesses ws_path gets as far as a lane attempt. |
| `decoy` | bool |  |  | Answer a request that is not a lane with an ordinary web response, instead of closing the connection. Defaults to true for ws and wss, false for every other carrier. |
| `cert_path` | string |  |  |  |
| `key_path` | string |  |  | A real PEM certificate and key for the listening side, used instead of the self-signed pair derived from `sni`. Set both or neither. They are commented out here because `rakhsh check` fails when the files cannot be read. |
| `acme_domain` | string |  |  | Get a certificate for this name from Let's Encrypt and keep it renewed, instead of supplying cert_path and key_path by hand. Set one or the other, never both. The name must already resolve to this host. Read by the listening side of tls and wss. The listener starts at once with a self-signed certificate and switches to the real one as soon as it is issued, so a slow or failed issuance never stops the tunnel. Renewal runs in the background 30 days before expiry and needs no restart. |
| `acme_email` | string |  |  | The address the certificate authority sends expiry warnings to. Optional, but worth setting. |
| `acme_dir` | string |  |  | Where the account key, the certificate and its private key are stored, with mode 0700. The certificate is kept across restarts, so a host that reboots does not request a new one each time and run into the authority's rate limits. |
| `acme_port` | uint |  | `0-65535` | The port that answers the http-01 challenge. It must be free on this host and reachable from the internet for the few seconds an issuance takes. The authority always connects to port 80 first, so another port only works behind something that forwards port 80 to it. |
| `acme_staging` | bool |  |  | Use the Let's Encrypt staging authority instead of the production one. Its certificates are not trusted by anything, but its rate limits are much higher. Test a new setup with this on, then turn it off. |
| `tls_fingerprint` | string |  |  | Which TLS client hello to imitate: chrome (the default), firefox or rustls. Read by the dialling side only. |
| `tls_frag` | uint | `0` |  | Split the first 2048 bytes of the TLS handshake into pieces of this many bytes, so the server name does not arrive in one segment. Unset by default. Read by the dialling side only. |
| `tls_split` | bool |  |  | Cut the TLS ClientHello once, in the middle of the server name, so the name arrives split across two TCP segments. Combines with tls_frag, which then cuts the rest. Off by default. Read by the dialling side only. |
| `pace_burst` | uint |  |  | How many datagrams to send back to back before each gap. If unset, nothing is shaped. |
| `pace_gap_us` | uint |  |  | The gap between bursts, in microseconds. |
| `pace_pps` | uint |  |  | A rate in datagrams per second, converted into a burst and a gap. It overrides pace_burst and pace_gap_us, and is the only pacing key you need once you know what the path can carry. |
| `pace_auto` | bool |  |  | Default false. Let the carrier find its own rate from the loss the peer reports, instead of holding the configured one. |
| `edge_ip` | string |  |  | Connect to this address, such as a CDN edge in front of the exit, while still presenting `sni` as the server name. Read by the dialling side only. |
| `backup_connect` | []string |  |  | More addresses for the same carrier, tried in order after tunnel_connect. Read by the dialling side only. For a different carrier, use a [[link]]. |
| `peer.[].name` | string |  |  | The name this peer goes by in the log and in `rakhsh status`. Defaults to peer1, peer2 and so on, in file order. |
| `peer.[].public` | string |  |  | The peer's static public key, 32 bytes in base64. Required, and it must be unique: two [[peer]] blocks with the same key are rejected. |
| `peer.[].connect` | string |  |  | Where to dial this peer. Only the dialling side reads it, so it is left out here. A peer without it can still connect inbound. |
| `limit` | string |  |  | A rate cap for both directions. limit_up and limit_down override it for their own direction. |
| `limit_up` | string |  |  |  |
| `limit_down` | string |  |  | Rate caps for each direction. A unit is required: bit, kbit, mbit or gbit for bits, or B, kB, MB or GB for bytes. It may end in /s or ps, as in "20mbit", "1.5gbit/s" or "5MB/s". A bare number is rejected rather than guessed at. |
| `limit_per_stream` | string |  |  | The same kind of cap, applied to each connection separately. |
| `quota` | string |  |  | Total traffic per period, both directions combined. kb, mb, gb and tb are powers of 1000; kib, mib, gib and tib are powers of 1024. A bare number means bytes. |
| `quota_period` | string |  | `day`, `week`, `month`, `never` | When the counter resets: day, week, month (the default) or never. |
| `quota_state` | string |  |  | Where the counters are saved, so a restart does not lose them. Defaults to rakhsh-quota.json next to the config file. |
| `dns.listen` | string |  | format `hostport` | The address:port to answer queries on. Required. |
| `dns.local` | []string |  |  | Resolvers reached directly from this host. The default is whatever /etc/resolv.conf lists, minus this server. If that leaves none, the config is rejected rather than started with no way to resolve names. |
| `dns.remote` | []string |  |  | Resolvers reached through the tunnel. Default 1.1.1.1 and 8.8.8.8. A name whose route is the tunnel is resolved here, so the answer matches where the traffic will go. |
| `dns.cache` | uint |  |  | The cache size, in entries. Default 4096; 0 turns the cache off. |
| `dns.cache_min_ttl` | uint |  |  |  |
| `dns.cache_max_ttl` | uint |  |  | Lower and upper bounds, in seconds, on how long an answer stays cached. The defaults are 30 and 3600. |
| `dns.timeout` | uint |  |  | How long one upstream may take to answer, in seconds. Default 3, minimum 1. |
| `dns.allow` | []string |  |  | The clients allowed to query. If empty, anyone who can reach `listen` may query, and rakhsh warns about that unless `listen` is a loopback address. |
| `link.[].addr` | string |  |  | These keys can also be set per link, with the same meaning as above: sni, ws_path, ws_credential, decoy, edge_ip, tls_fingerprint, tls_frag, cert_path, key_path, quic_mask, quic_version, reliability, faketcp_header, acme_domain, acme_email, acme_dir, acme_port, acme_staging, pace_burst, pace_gap_us, pace_pps and pace_auto. |
| `link.[].sni` | string |  |  | The TLS server name and the WebSocket Host header, for tls, ws and wss. The listening side also derives its self-signed certificate from it. |
| `link.[].ws_path` | string |  |  | The path the WebSocket upgrade must request. Default "/". Both ends must match. The listening side rejects any other path, or answers it with the decoy. |
| `link.[].ws_credential` | string (secret) |  |  | A shared string the upgrade request must carry. Unset by default. Without it, any client that guesses ws_path gets as far as a lane attempt. |
| `link.[].decoy` | bool |  |  | Answer a request that is not a lane with an ordinary web response, instead of closing the connection. Defaults to true for ws and wss, false for every other carrier. |
| `link.[].edge_ip` | string |  |  | Connect to this address, such as a CDN edge in front of the exit, while still presenting `sni` as the server name. Read by the dialling side only. |
| `link.[].tls_fingerprint` | string |  |  | Which TLS client hello to imitate: chrome (the default), firefox or rustls. Read by the dialling side only. |
| `link.[].tls_frag` | uint |  |  | Split the first 2048 bytes of the TLS handshake into pieces of this many bytes, so the server name does not arrive in one segment. Unset by default. Read by the dialling side only. |
| `link.[].pace_burst` | uint |  |  | How many datagrams to send back to back before each gap. If unset, nothing is shaped. |
| `link.[].pace_gap_us` | uint |  |  | The gap between bursts, in microseconds. |
| `link.[].pace_pps` | uint |  |  | A rate in datagrams per second, converted into a burst and a gap. It overrides pace_burst and pace_gap_us, and is the only pacing key you need once you know what the path can carry. |
| `link.[].pace_auto` | bool |  |  | Default false. Let the carrier find its own rate from the loss the peer reports, instead of holding the configured one. |
| `link.[].cert_path` | string |  |  |  |
| `link.[].key_path` | string |  |  | A real PEM certificate and key for the listening side, used instead of the self-signed pair derived from `sni`. Set both or neither. They are commented out here because `rakhsh check` fails when the files cannot be read. |
| `link.[].acme_domain` | string |  |  | Get a certificate for this name from Let's Encrypt and keep it renewed, instead of supplying cert_path and key_path by hand. Set one or the other, never both. The name must already resolve to this host. Read by the listening side of tls and wss. The listener starts at once with a self-signed certificate and switches to the real one as soon as it is issued, so a slow or failed issuance never stops the tunnel. Renewal runs in the background 30 days before expiry and needs no restart. |
| `link.[].acme_email` | string |  |  | The address the certificate authority sends expiry warnings to. Optional, but worth setting. |
| `link.[].acme_dir` | string |  |  | Where the account key, the certificate and its private key are stored, with mode 0700. The certificate is kept across restarts, so a host that reboots does not request a new one each time and run into the authority's rate limits. |
| `link.[].acme_port` | uint |  | `0-65535` | The port that answers the http-01 challenge. It must be free on this host and reachable from the internet for the few seconds an issuance takes. The authority always connects to port 80 first, so another port only works behind something that forwards port 80 to it. |
| `link.[].acme_staging` | bool |  |  | Use the Let's Encrypt staging authority instead of the production one. Its certificates are not trusted by anything, but its rate limits are much higher. Test a new setup with this on, then turn it off. |
| `link.[].quic_mask` | bool |  |  | Default false. XOR every QUIC datagram with a keystream derived from the token, so the packets do not look like QUIC. For quic and quicv2 only, and both ends must set it. |
| `link.[].quic_version` | uint |  |  | The QUIC version the dialling side offers first. Default 4278190109, which is 0xff00001d (draft-29). For quic and quicv2 only. |
| `link.[].reliability` | string |  |  | What runs over the forged packets to recover from loss: quic (the default) or kcp. The other end must match. |
| `link.[].faketcp_header` | string |  |  | For faketcp only. Either bare (the default) or linux. bare sends a plain 20-byte TCP header. linux adds the options a Linux stack puts on every data segment: MSS, window scale and a running timestamp, the same set l2tcp sends. The receiver accepts either, so the two ends need not match. Try linux if the tunnel stalls under parallel load. |
| `link_policy` | string |  | `failover`, `spread` | How lanes pick among several links: failover (the default) or spread. failover  every lane prefers the first link, and moves back to it once it recovers. spread    lane n starts its attempts at link n, so the lanes end up spread across the links that work. |
| `link_timeout` | uint | `10` |  | How long, in seconds, one attempt on one link may take before the next link is tried. Default 10, minimum 2. |
| `link_probe` | uint | `30` |  | How often, in seconds, to check whether a better link has come back. Default 30. With 0, lanes never move back on their own. |
| `heartbeat` | uint | `10` |  | Seconds between lane heartbeats. Overrides the preset. |
| `keepalive` | uint | `30` |  | How long, in seconds, a lane socket may sit idle before TCP keepalive probes start (minimum 5). Probes then repeat every third of that time. Overrides the preset. Stream carriers only: tcp, tls, ws and wss. |
| `mss_clamp` | uint |  |  | Rewrite the MSS that TCP handshakes inside the tunnel announce, so neither side asks for segments the device would drop. In bytes, unset by default. The largest value that fits is the device MTU minus 40. Layer 3 only: nothing else reads it, and `rakhsh check` says so if it is set without l3_addr. |
| `encryption` | string |  | `full`, `none` | Either full (the default) or none. Both ends must match. full  encrypts every record with AES-256-GCM. none  still runs and authenticates the handshake, but sends records in the clear. Use it only for traffic that is already encrypted end to end. |
| `resume` | bool |  |  | Default false. When on, TCP streams survive the loss of a lane instead of being closed with it. Both ends must match. |
| `resume_grace` | uint | `60` |  | How long, in seconds, a stream can wait with no lane at all before it is closed. Default 60. |
| `control_socket` | string |  |  | Default /run/rakhsh.sock. The Unix socket that `rakhsh status` and the control center read. Two configs on the same host each need their own. |
| `preset` | string | `balance` |  | Sets heartbeat and keepalive together. One of balance (the default), turbo, aggressive or throughput. The values, in seconds: heartbeat   keepalive aggressive        5           15 turbo             8           20 balance          10           30 throughput       15           30 |
| `so_rcvbuf` | uint |  |  | Empty = the kernel's default. |
| `so_sndbuf` | uint |  |  | SO_RCVBUF and SO_SNDBUF for the lane sockets, in bytes. Unset by default, which leaves the sizes to the kernel. Stream carriers only. |
| `l3_gre` | bool |  |  |  |
| `gre_key` | uint |  |  | The GRE key used when l3_gre is on. Default 0. Both ends must match. |
| `l3_auto_mtu` | bool |  |  |  |
| `l3_qdisc` | string |  |  |  |
| `l3_txqueuelen` | uint |  |  |  |
| `l3_paths` | uint |  |  |  |
| `forward.[].listen` | string |  | format `hostport` | Where the entry accepts clients. Default 0.0.0.0:&lt;port&gt;. It must be the same as the listen address of the matching [[forward]]. |
| `forward.[].target` | string |  | format `hostport` | The host:port the exit connects to. Required. |
| `forward.[].udp` | bool |  |  | Default false. Set it to true to carry datagrams instead of a stream. |
| `forward.[].limit` | string |  |  | A rate cap for both directions. limit_up and limit_down override it for their own direction. |
| `forward.[].limit_up` | string |  |  |  |
| `forward.[].limit_down` | string |  |  | Rate caps for each direction. A unit is required: bit, kbit, mbit or gbit for bits, or B, kB, MB or GB for bytes. It may end in /s or ps, as in "20mbit", "1.5gbit/s" or "5MB/s". A bare number is rejected rather than guessed at. |
| `forward.[].limit_per_stream` | string |  |  | The same kind of cap, applied to each connection separately. |
| `forward.[].quota` | string |  |  | Total traffic per period, both directions combined. kb, mb, gb and tb are powers of 1000; kib, mib, gib and tib are powers of 1024. A bare number means bytes. |
| `forward.[].quota_period` | string |  | `day`, `week`, `month`, `never` | When the counter resets: day, week, month (the default) or never. |
| `forward.[].proxy_protocol` | bool |  |  | Default false. Send a PROXY protocol v1 header first, so the service behind the forward sees the real client address. |
| `inbound.[].tag` | string |  |  | Optional. The name the router's `inbound` matcher uses for this inbound. |
| `inbound.[].type` | string |  | `socks`, `http`, `mixed` | Required. One of mixed, socks or http. mixed detects SOCKS5 or HTTP CONNECT on each connection. |
| `inbound.[].listen` | string |  |  | Where the entry accepts clients. Default 0.0.0.0:&lt;port&gt;. It must be the same as the listen address of the matching [[forward]]. |
| `inbound.[].username` | string |  |  |  |
| `inbound.[].password` | string (secret) |  |  | An inbound on a non-loopback address is refused unless both are set. |
| `inbound.[].limit` | string |  |  | A rate cap for both directions. limit_up and limit_down override it for their own direction. |
| `inbound.[].limit_up` | string |  |  |  |
| `inbound.[].limit_down` | string |  |  | Rate caps for each direction. A unit is required: bit, kbit, mbit or gbit for bits, or B, kB, MB or GB for bytes. It may end in /s or ps, as in "20mbit", "1.5gbit/s" or "5MB/s". A bare number is rejected rather than guessed at. |
| `inbound.[].limit_per_stream` | string |  |  | The same kind of cap, applied to each connection separately. |
| `inbound.[].quota` | string |  |  | Total traffic per period, both directions combined. kb, mb, gb and tb are powers of 1000; kib, mib, gib and tib are powers of 1024. A bare number means bytes. |
| `inbound.[].quota_period` | string |  | `day`, `week`, `month`, `never` | When the counter resets: day, week, month (the default) or never. |
| `outbound.[].tag` | string |  |  | Optional. The name the router's `inbound` matcher uses for this inbound. |
| `outbound.[].type` | string |  |  | Required. One of mixed, socks or http. mixed detects SOCKS5 or HTTP CONNECT on each connection. |
| `outbound.[].server` | string |  |  | Where the OpenVPN server is, as seen from the exit. Defaults to 127.0.0.1:&lt;port&gt;. |
| `outbound.[].username` | string |  |  |  |
| `outbound.[].password` | string (secret) |  |  | An inbound on a non-loopback address is refused unless both are set. |
| `route.final` | string |  |  | The outbound for connections that no rule matches. Defaults to the first outbound in the file. |
| `route.resolve` | bool |  |  | Default false. Resolve the destination name before matching ip_cidr, so a name that resolves into a listed range matches it. This costs a lookup. |
| `route.rule.[].outbound` | string |  |  | Required. Must be one of the outbound tags above. |
| `route.rule.[].inbound` | []string |  |  | Only connections that arrived on these inbounds. |
| `route.rule.[].domain` | []string |  |  | Exact domain names. |
| `route.rule.[].domain_suffix` | []string |  |  | Names that end in one of these. |
| `route.rule.[].domain_keyword` | []string |  |  | Names that contain one of these. |
| `route.rule.[].ip_cidr` | []string |  |  | Destination addresses in these ranges. |
| `route.rule.[].port` | []string |  |  | The port clients connect to, which is also the port the server listens on. Default 1194. |
| `route.rule.[].rule_file` | string |  |  | A file of matchers, one per line, added to this rule at startup. Lines look like `domain:example.com`, `suffix:.ir`, `keyword:internal` or `cidr:10.0.0.0/8`, and `#` starts a comment. A bare network counts as a range and anything else as a suffix, so a plain list of names works. A file that cannot be read is a warning, not a failure, and the rule keeps its inline matchers. `rakhsh rules` writes such a file. |
| `access_log` | bool |  |  | Default false. Log every connection accepted by the proxy or a forward. |
| `xui_panel` | string |  |  | The panel's base URL. Read by the exit. Setting it turns polling on. |
| `xui_token` | string (secret) |  |  | The panel session to poll with. Read by the exit. |
| `xui_interval` | uint | `10` |  | How often to poll, in seconds. Default 10, minimum 2. |
| `xui_target_host` | string |  |  | The host the exit connects to for a panel port, when the service does not run on the exit itself. Default 127.0.0.1. |
| `xui_proxy_protocol` | bool |  |  | Default false. Send a PROXY protocol v1 header at the start of those connections. |
| `accept_sync` | bool |  |  | Default false. Read by the entry. Accept the port list the exit pushes and open those ports. When it is off, the push is ignored. |
| `sync_ports` | []string |  |  | The ports a push may open, as single ports or ranges. The default is 1024-65535. The tunnel's own port and every static [[forward]] port are reserved, whatever this list says. |
| `sync_listen` | string |  | format `host` | The address the pushed ports are opened on. Give the address only, with no port: the port comes from the panel, so "0.0.0.0:7777" here would be taken as a host named "0.0.0.0:7777" and fail to bind. Default 0.0.0.0. |
| `openvpn.proto` | string |  |  | For a UDP server, use a shabdiz-* carrier. Inside a reliable carrier every lost packet is retransmitted in order, which is the opposite of what a VPN wants. See examples/openvpn-entry.toml. |
| `openvpn.port` | uint |  | `0-65535` | The port clients connect to, which is also the port the server listens on. Default 1194. |
| `openvpn.device` | string |  |  | Either tun (the default) or tap. tap bridges Ethernet frames and costs 14 more bytes per packet. |
| `openvpn.crypto` | string |  |  | Which OpenVPN cipher the overhead is computed for: aead (the default, meaning AES-GCM or ChaCha20-Poly1305), cbc-sha1, cbc-sha256 or cbc-sha512. |
| `openvpn.server` | string |  |  | Where the OpenVPN server is, as seen from the exit. Defaults to 127.0.0.1:&lt;port&gt;. |
| `openvpn.compress` | bool |  |  | Default false. When on, every packet carries one extra framing byte, even if nothing is compressed. |
| `openvpn.peer_id` | bool |  |  | Default true. OpenVPN 2.4 and later negotiate a 3-byte peer id. |
| `openvpn.overhead` | uint |  |  | Override the computed per-packet overhead, in bytes. Unset by default. Only needed for a build whose framing is not covered by the keys above. |
| `openvpn.listen` | string |  | format `hostport` | Where the entry accepts clients. Default 0.0.0.0:&lt;port&gt;. It must be the same as the listen address of the matching [[forward]]. |
| `openvpn.epoch` | bool |  |  | Default true. OpenVPN 2.7 negotiates the AEAD epoch format, which uses 8 bytes of epoch and counter instead of the 4-byte packet id. Set it to false for 2.6 and earlier, or every derived tun-mtu will be 4 bytes too high. |

:::
