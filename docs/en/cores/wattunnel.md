# WatTunnel

**WatTunnel** connects an entry and an exit server over carrier **legs**.

| | |
|---|---|
| Pinned | v4.6.2 (`JohnWatsoon/WatTunnel`) |
| Config | flat YAML (strict), `/etc/wattun-tunnels/NAME.yaml` |
| Unit | `wattun@NAME.service` |

## Legs

- **Direct legs**: `udp` (fastest), `tcp` and `tls` (pass strict filters better), `ws` / `wss` (work behind a CDN), `h2`, `h2c`, `grpc`.
- **Reverse legs**: `tcp-rev`, `tls-rev`, `ws-rev`, `wss-rev`, `h2-rev`, `h2c-rev`, `grpc-rev`: the foreign side dials Iran.
- **Bonds** mix direct and reverse legs, with a peer check per leg.

Both sides are created together from the pair template.

Upstream: [github.com/JohnWatsoon/WatTunnel](https://github.com/JohnWatsoon/WatTunnel)


## Carriers, from the WatTunnel README

The panel offers these carriers: `icmp`, `udp`, `tcp`, `tls`, `ws`, `wss`, `h2`, `h2c`, `grpc`, `gre`, `ipip`, `sit`, `6to4`, `xfrm-ipsec`, `etherip`, `l2tpv3`, `fou-gre`, `gue-ipip`, `vxlan`, `geneve`, `dnscrypt-udp`, `ntp-direct`, `openvpn-dco`, `srtp-direct`, `ptcp`, `spray` and the reverse forms `tcp-rev`, `tls-rev`, `ws-rev`, `wss-rev`, `h2-rev`, `h2c-rev`, `grpc-rev`. Join several with `+` to bond them into one tunnel (for example `tcp:up+udp:down` or `tls+tls-rev`; `bond-mode: adaptive` stays on the best leg).

| Route | Use |
|---|---|
| Only ping passes | `icmp` (the core default) |
| UDP passes | `udp` (lowest latency) |
| TCP passes | `tcp`, or `tls` to look like HTTPS |
| Only a CDN gets out | `wss` through Cloudflare |
| Every direct flow is cut after a moment | a `-rev` carrier (the exit server dials the entry server) |

Anti-filter options from the core: fake-SNI desync, `udp-dns`, `udp-hop`, `tcp-mimic`, `pool-rotate`, `decoy`, `shape-data` and `noise` (cost bandwidth), `fec: auto` (parity only while packets are lost), `-mtu-adapt`.


## Panel form, field by field

The tunnel editor groups the config into these sections (in this order). Labels and hints are the ones the panel shows; **Advanced** fields sit under the section's advanced toggle. Keys a section does not name are still editable under its "more options".

::: v-pre


### General

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `mode` | Mode (Required) |  |  | server = Iran side, client = foreign side. |
| `carrier` | Carrier | `icmp` | `icmp`, `udp`, `tcp`, `tls`, `ws`, `wss`, `h2`, `h2c`, `grpc`, `gre`, `ipip`, `sit`, `6to4`, `xfrm-ipsec`, `etherip`, `l2tpv3`, `fou-gre`, `gue-ipip`, `vxlan`, `geneve`, `dnscrypt-udp`, `ntp-direct`, `openvpn-dco`, `srtp-direct`, `ptcp`, `spray`, `tcp-rev`, `tls-rev`, `ws-rev`, `wss-rev`, `h2-rev`, `h2c-rev`, `grpc-rev`, `icmp+udp+tcp`, `fortress` | icmp = default, udp = fast, tcp/tls = pass filters, ws/wss/h2/grpc = behind a CDN; join several with "+". |
| `listen` | Listen address | `:4443` |  | For example :4443. |
| `peer` | Server address | e.g. `203.0.113.10:4443` |  | The server's address and port, for example 203.0.113.10:4443. |
| `key` | Shared key (secret) |  |  | Both ends must have the same key. |
| `reverse` | Reverse |  |  | The foreign side listens and the Iran side dials. |
| `bind` | Bind address (Advanced) | `0.0.0.0` |  |  |

### Forwarded ports

One port per row: "443", "8443:443" or "53/udp".

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `ports` | Forwarded ports | e.g. `8443:443` |  | One port per row. |
| `limits` | Limits (Advanced) |  |  |  |
| `map` | Map (Advanced) |  |  |  |
| `port-offset` |  (Advanced) |  |  |  |
| `allow-ports` |  (Advanced) |  |  |  |
| `udp-dns` |  (Advanced) |  |  |  |
| `udp-dns-edns` |  (Advanced) |  |  |  |
| `dns-listen` |  (Advanced) |  |  |  |
| `dns-relay-upstream` |  (Advanced) |  |  |  |

### TLS and web (tls, ws, wss, h2, grpc)

For the tls, ws, wss, h2, h2c and grpc carriers.

_shown only when it applies._

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `sni` | SNI | e.g. `www.cloudflare.com` |  | The TLS server name and Host header. |
| `host` | Host header |  |  |  |
| `path` | URL path | `/wat` |  |  |
| `fp` | TLS fingerprint | `go` |  |  |
| `tls-cert` |  |  |  |  |
| `tls-key` |  |  |  |  |
| `tls-pin` |  (Advanced) |  |  |  |
| `ech` | ECH (Advanced) | `off` |  |  |
| `ech-cache` |  (Advanced) |  |  |  |
| `decoy` | Decoy (Advanced) |  |  |  |
| `plain` | Plain (h2c) (Advanced) |  |  |  |
| `tls-frag` |  (Advanced) |  |  |  |
| `tls-small-ch` |  (Advanced) |  |  |  |

### Performance

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `conns` | Pool connections | `auto` |  | Empty = tuned from the hardware. |
| `sessions` | Sessions | `auto` |  | Empty = tuned from the CPU. |
| `mtu` | MTU |  |  | Packet size on the tunnel. |
| `max-mbps` |  |  |  |  |
| `win-max` |  (Advanced) | `auto` |  |  |
| `lanes` | Lanes (Advanced) | `4` |  | Raw carriers always run one. |
| `tcp-cc` |  (Advanced) | e.g. `bbr` |  |  |
| `ping-every` |  (Advanced) | `2` |  |  |
| `udp-idle` |  (Advanced) | `60s` |  |  |
| `max-sessions` |  (Advanced) | `128` |  |  |
| `max-conns` |  (Advanced) |  |  |  |
| `burst-cap` |  (Advanced) |  |  |  |
| `mtu-adapt` |  (Advanced) |  |  |  |
| `batch` | Batching (Advanced) |  |  |  |
| `mem-budget` |  (Advanced) |  |  |  |
| `slack-ms` |  (Advanced) |  |  |  |

### Loss recovery

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `fec` | FEC | `off` | `off`, `auto` | auto = parity only while loss is high. Both ends must match. |
| `fec-on-loss` |  (Advanced) |  |  |  |
| `fec-off-loss` |  (Advanced) |  |  |  |
| `repair` | Repair |  |  | The receiver rebuilds lost packets. Both ends need it on. |
| `hedge` | Hedge (Advanced) |  |  |  |
| `fast-rtx` |  (Advanced) |  |  |  |
| `governor` | Governor (Advanced) |  |  |  |
| `rate-tune` |  (Advanced) |  |  |  |
| `loss-ceiling` |  (Advanced) |  |  |  |
| `keep-slow` |  (Advanced) |  |  |  |
| `path-probe-max` |  (Advanced) |  |  |  |

### Traffic camouflage

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `shape` | Traffic shaping |  |  | Pads small packets. |
| `shape-data` |  (Advanced) |  |  |  |
| `noise` | Idle noise | `off` | `off`, `low`, `med`, `custom` | low = 128 B/s, med = 1024 B/s, custom = your own rate. |
| `noise-bps` |  (Advanced) |  |  |  |
| `noise-window` |  (Advanced) |  |  |  |
| `tcp-mimic` |  |  |  |  |
| `hdr-mask` |  (Advanced) |  |  |  |
| `header` | HTTP header (Advanced) |  |  |  |
| `fake-sni` |  (Advanced) |  |  |  |
| `fake-mode` |  (Advanced) |  |  |  |
| `fake-ip` |  (Advanced) |  |  |  |
| `fake-split` |  (Advanced) |  |  |  |
| `fake-ttl` |  (Advanced) |  |  |  |
| `icmp-type` |  (Advanced) |  |  |  |

### Bonding and per-carrier addresses

Join carriers with "+" into one session; set a separate address per carrier here.

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `bond-mode` |  |  |  |  |
| `bond-switch-after` |  |  |  |  |
| `bond-cooldown` |  |  |  |  |

### Advanced

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `debug` | Debug log |  |  |  |
| `metrics` | Metrics address | e.g. `127.0.0.1:19700` |  | JSON stats on this address, for example 127.0.0.1:19700. |
| `state-dir` |  |  |  |  |
| `state-save` |  (Advanced) |  |  |  |

:::

## Every key the pinned core reads

Generated from the panel's schema of the pinned version (itself taken from the core's own configuration and docs). The panel validates every save against it. Descriptions are from the core's upstream documentation where it has a per-key reference, otherwise from the panel hint.

::: v-pre

| Key | Type | Default | Allowed / range | Description |
|---|---|---|---|---|
| `ports` | []string |  |  | List of `N`, `N/udp`, `LISTEN:TARGET` and `LISTEN:TARGET/udp`. Client listens on LISTEN, server allows TARGET. Hot-reloaded. |
| `limits` | []string |  |  |  |
| `allow-clients` | string |  |  | Restricts holders of the PSK/token to these source addresses: comma/space separated IPv4/IPv6 addresses or CIDR prefixes that may open a session; any other source is dropped before admission (an unauthenticated source could not admit anyway). Admission only — an established session is never re-checked, so a NAT/roaming client keeps working. Only a carrier that reports the client's own IP can be filtered (direct icmp/udp/tcp/tls/gre/ipip and a bond of them): a CDN carrier (`ws`, `wss`, `h2`, `h2c`, `grpc`) or `sni` makes the combination a startup error, and with `reverse` the list is ignored with a warning. A source the carrier cannot attribute to an IP fails closed. The deny log is rate-limited over the whole server (3 lines/s, burst 3) with the suppressed count reported. See "Client allowlist". |
| `allow-clients-file` | string |  |  | File with the `allow-clients` list (comma/space/newline separated), read once at startup; replaces `-allow-clients`. Must be under `/etc/wattun` (the unit runs with `ProtectHome=yes`, so a list under `/root` or `/home` would not be readable): any other path is a startup error. An empty file is a startup error, never "allow every source". |
| `allow-file` | string |  |  | File with allowed ports, re-read when it changes. Overrides `allow-ports`. |
| `allow-max` | int | `65535` |  | Range of target ports clients may ask for. |
| `allow-min` | int | `1` |  | Range of target ports clients may ask for. |
| `allow-ports` | string |  |  | Comma list of allowed target ports. |
| `batch` | string |  | (empty), `on`, `off` | recvmmsg/sendmmsg batching (`on`/`off`). Same switch as `WAT_BATCH`, which this overrides. |
| `bind` | string | `0.0.0.0` |  | Address of the public listeners. |
| `bond-cooldown` | duration | `30m` |  | Least time between two quality switches. A dead or muted active leg fails over at once and does not start the cooldown. Since 4.1.2. |
| `bond-mode` | string | `balanced` | `balanced`, `active-backup`, `replicate`, `adaptive` | Bonded carriers: `balanced`, `active-backup`, `replicate` or `adaptive` (see Bond modes). |
| `bond-switch-after` | duration | `5m` |  | How long a leg must score at least 20 % better than the active leg, without a break, before it takes over. Since 4.1.2. |
| `burst-cap` | int |  |  | Pacer: cap the token bucket in KB (0 = the dynamic default, rate x 50 ms + 64 KB). That ceiling is how much a late pump tick can release in one wakeup — with the default it dumped ~94 KB onto the link at once, a 60 ms link-queue p99 that an interactive echo queues behind during bulk (phase-1 diag, 2026-11-21). A cap below one packet is raised to one packet, so the pacer never stalls entirely. Sender-local, no wire change, either end alone. Measured in the sim kill harness (40 ms RTT, 1 % loss, echo during bulk, `burst-cap` = 8 packets, 3 runs per MTU): the bulk-queueing tail collapsed — p90 87-95 ms → 42.3-42.7 ms at both MTUs in every run; p99 100-103 → 43-83 ms at 640 MTU, unchanged at 1400 MTU (the p99 there is loss-recovery latency, which the cap cannot touch). Cost: ~0.1-0.2 MB/s of bulk (5.3 → 5.1-5.2 at 0 % loss, 8 MB sim download). Off by default. |
| `carrier` | string | `icmp` |  | One of the carriers above (including the 3.3.0 [shaped carriers](#carriers-from-the-wattunnel-readme)), or several joined with `+` (see Bonding). A shaped carrier must be alone: a `+` list that contains one stops startup. A bonded leg may carry a `:up` / `:down` suffix (3.3.9): `udp:up` carries only the uplink, `udp:down` only the downlink (`:down` is udp-only; both ends 3.3.9). See [Directional bond legs](#bonding-and-per-carrier-addresses). |
| `conns` | int |  |  | Connections in a pool carrier. 0 picks 8 on a lean host, 16 on a standard one, 24-32 on a high-performance one (3.1.0, see "3.1.0: host-aware defaults"); older versions used 8. The engine caps a pool at 64 connections (the manager refuses larger values); with `reverse`, the exit server dials this many to the entry server. |
| `debug` | bool |  |  | Log every stream open and close. |
| `decoy` | string |  |  | 3.3.6, one end only. `http://` or `https://` URL. Every request to a ws, wss, h2, h2c or grpc listener that is not a tunnel request (any other path, or the tunnel path without the upgrade/POST headers) is reverse-proxied to it instead of answered with the built-in nginx pages: Host set to the decoy's host, no `X-Forwarded-For`, 10 s to connect and to the response headers, the body streamed. A bad URL stops the start; on a side that does not listen with an HTTP carrier it is ignored with one warning. File-only in the manager. |
| `dns-listen` | string |  | format `hostport` | Local address for the DNS relay used by `ech: ladder` (e.g. `127.0.0.1:53`). A non-loopback address logs a warning at startup (3.3.5): it is an open resolver for anyone who can reach it. |
| `dns-relay-upstream` | string | `8.8.8.8:53` |  | Resolver used by the built-in DNS relay behind target port 53 (with `ech: ladder`). |
| `ech` | string | `off` |  | Encrypted Client Hello, hides the SNI: `off`, `auto`, `ladder` or a base64 ECHConfigList. `auto` fetches the domain's HTTPS DNS record over DoH, by IP (1.1.1.1, 1.0.0.1, 8.8.8.8, 9.9.9.9), and falls back to no ECH. `ladder` (2.9.0) adds the through-the-tunnel DNS relay as the second rung when every direct DoH server fails (both ends 2.9.0). Since 2.2.0. |
| `ech-cache` | string |  |  | File that keeps the last good ECHConfigList (`name base64` per line, written atomically, 0600). On start it is used at once while DoH refreshes in the background; cache errors are logged once and never stop the tunnel. Since 2.2.3. |
| `fake-ip` | string |  |  | Destination of the injected fake SYN+hello, IPv4 or IPv6. A destination-IP allowlist then files the flow as CDN traffic. It has to be of the same family as the connection (`peer`); a mismatched one is replaced by that family's default. IPv6 since 2.10.9. Since 2.10.5. |
| `fake-mode` | string | `seq` |  | Tunnel ping |
| `fake-sni` | string |  |  | Fake-SNI desync, tcp, tls, wss, h2 and grpc carriers: after each connection's TCP handshake the client injects a raw TLS ClientHello carrying this allowlisted SNI. The DPI classifies the flow as TLS to the allowed site; the server never receives it (wrong sequence number, a TTL that expires at the filtering hop, or a bad checksum), so the session flows on as if it were that TLS connection. Needs Linux + CAP_NET_RAW on the client, like the icmp carrier. Works over IPv4 and IPv6 peers (IPv6 since 2.10.9: the sniffer reads IPv6 frames and the markers go out through a raw `AF_INET6` socket; an IPv6 peer with extension headers before TCP is not tracked). Server unchanged. Since 2.6.0. |
| `fake-split` | int |  |  | How many TCP segments the fake ClientHello is cut into (2..16), so no single packet carries the SNI. Since 2.10.5. |
| `fake-ttl` | int |  |  | Hop count of the marker packet: one more than the distance to the filtering DPI box, one less than the distance to the server. Read it off a traceroute to the server. 0 also means auto since 2.7.0: the client learns the peer's inbound TTL from its SYN-ACKs, infers the path length from it (initial TTL 32/64/128/255 minus the arrival TTL) and sends the marker one hop short of the server (2.7.0-2.10.7 used the arrival TTL minus one, which still reached the server; fixed in 2.10.8). Unused by `seq` and `sum`. Since 2.6.0. |
| `fast-rtx` | bool |  |  | Fast retransmit: a packet that 3 consecutive peer ACKs have skipped (a larger packet number acked while it is not) is resent at once instead of waiting out the loss timer. Sender-local only — no wire change, an older peer needs nothing, either end can enable it alone. Inactive on reliable/direct carriers (`tcp`, `tls`, reverse pools), where spurious retransmits were costly. Experimental, no measured gain: in the sim kill harness (40 ms RTT, 1 % loss, interactive echo during bulk, 3 runs per mode) p99 was 101-166 ms without and 101-164 ms with `fast-rtx` at both MTUs — the same ~2.5xRTT tail inside the same run-to-run noise, and bulk retransmit counters identical to today (the loss-declare order changes, the coverage does not). The harness's loss classification showed the tail also sits on samples where no retransmit or repair counter moved at all, i.e. it is queueing/scheduling-bound, not retransmit-latency-bound. Not field-measured. |
| `fec` | string | `off` | `off`, `auto` | `off` or `auto`: adaptive XOR parity for small transfers (see FEC). Needs 1.7.0 and `auto` on both ends. Since 3.3.0 parity is also loss-gated: it is sent only while the sender's measured loss is above `fec-on-loss`. |
| `fec-off-loss` | float | `0.5` |  | `fec: auto` only: stop sending parity once the measured loss falls below this percent (0 = once open it never closes; must be below `fec-on-loss`). See "FEC". |
| `fec-on-loss` | float | `2` |  | `fec: auto` only: start sending parity once the sender's measured loss is above this percent (0.01 = 1 %, at most 50; must be above `fec-off-loss`). Local policy, no wire change. |
| `fp` | string | `go` | `go`, `chrome`, `firefox`, `safari`, `edge`, `random` | TLS ClientHello fingerprint (utls): `go`, `chrome`, `firefox`, `safari`, `edge` or `random`. Since 2.2.0. |
| `governor` | bool |  |  | ICMP paths: learn the path's volume ceiling from the reroute signature and hold the rate under it. Opt-in experiment, not field-validated. |
| `hdr-mask` | bool | `true` |  | Mask the session id and packet number at the start of every packet (3.0.0). An older peer is detected and answered plain; `false` sends the plain header. |
| `header` | string |  |  | Extra request header `Name: value` for the ws, wss, h2, h2c and grpc carriers. Repeatable; file-only (no manager row). |
| `hedge` | bool |  |  | Send small young packets twice. Helps lossy tails, costs packets. |
| `host` | string |  |  | Host header / authority, set on whichever side dials. |
| `icmp-type` | string | `echo` | `echo`, `timestamp`, `info`, `mask` | ICMP carrier: `echo` or `timestamp` (Linux does not answer `info`/`mask`). Both ends must match. |
| `keep-slow` | string |  | (empty), `on`, `off` | `on`/`off`: never close a pool connection for delivering below its share (default on for reverse and direct tcp/tls, off for CDN HTTP carriers). |
| `key` | string (secret) |  |  | Pre-shared key. Prefer `key-file`. |
| `key-file` | string |  |  | File with the key (whitespace trimmed). Same on both ends. |
| `lanes` | int | `4` |  | ICMP identifiers to stripe over. |
| `latch-dial` | string |  |  |  |
| `latch-port` | int |  | `0-65535` | Scepter (3.5.0). Server: port of the scepter latch — the fallback wss listener that arms while every unit of the pairing is inactive, so the cockpit can revive the pair; the first contact must prove the pairing key (the manager writes 20443 into new the exit configs, collision-checked). Client: the peer's latch is at peerhost:N — while the tunnel is down the client contacts it automatically (proof + hello + ping, one attempt per 30 s) and revives the cockpit channel; without a peer address one log line and revival off. See Scepter. |
| `legacy-mask-flip` | bool |  |  |  |
| `listen` | string | `:4443` | format `hostport` | Address for non-ICMP carriers. With `reverse` The entry server listens here and the exit server's `peer` must point to it. A shaped UDP-tier carrier defaults to the protocol's conventional port instead of `:4443`; the shaped raw tier has no `listen`. |
| `listen-dnscrypt-udp` | string |  | format `hostport` |  |
| `listen-fou-gre` | string |  | format `hostport` |  |
| `listen-geneve` | string |  | format `hostport` |  |
| `listen-grpc` | string |  | format `hostport` |  |
| `listen-grpc-rev` | string |  | format `hostport` |  |
| `listen-gue-ipip` | string |  | format `hostport` |  |
| `listen-h2` | string |  | format `hostport` |  |
| `listen-h2-rev` | string |  | format `hostport` |  |
| `listen-h2c` | string |  | format `hostport` |  |
| `listen-h2c-rev` | string |  | format `hostport` |  |
| `listen-ntp-direct` | string |  | format `hostport` |  |
| `listen-openvpn-dco` | string |  | format `hostport` |  |
| `listen-ptcp` | string |  | format `hostport` |  |
| `listen-spray` | string |  | format `hostport` |  |
| `listen-srtp-direct` | string |  | format `hostport` |  |
| `listen-tcp` | string |  | format `hostport` |  |
| `listen-tcp-rev` | string |  | format `hostport` |  |
| `listen-tls` | string |  | format `hostport` |  |
| `listen-tls-rev` | string |  | format `hostport` |  |
| `listen-udp` | string |  | format `hostport` |  |
| `listen-vxlan` | string |  | format `hostport` |  |
| `listen-ws` | string |  | format `hostport` |  |
| `listen-ws-rev` | string |  | format `hostport` |  |
| `listen-wss` | string |  | format `hostport` |  |
| `listen-wss-rev` | string |  | format `hostport` |  |
| `loss-ceiling` | bool |  |  | Opt-in loss-aware ceiling for the pacer (see "ICMP path limits and pacing"). Off = delay only. |
| `map` | string |  |  |  |
| `max-conns` | int | `4096` |  | Connections the public TCP listeners hold at once in total, 1 to 1000000 (3.3.5; fixed at 4096 before). One source IP holds at most 1024, or this value when it is lower. File-only in the manager. |
| `max-mbps` | float |  |  | Pacing ceiling, MB/s per direction, per session. 0 = 16 when `icmp` is among the carriers, 1250 (10 Gbit, i.e. no practical cap) for udp, tcp, tls, ws, wss, h2, h2c and grpc since 2.4.18 (200 from 2.3.0; before that 16 for every carrier; the server's value caps the download). See "ICMP path limits and pacing". |
| `max-sessions` | int | `128` |  | Client sessions admitted at once, 1 to 4096 (3.3.5; fixed at 32 before). Every client `sessions` slot counts one, and a handover runs two clients. File-only in the manager. |
| `mem-budget` | int |  |  | MB of stream buffers (send data and grown receive windows) the whole process may hold before every stream shrinks to small buffers (3.2.0). Since 3.3.6 the default (and the RAM/3 Go memory limit when `GOMEMLIMIT` is unset) is divided by the number of `*.yml` files in the config's directory, one per tunnel on the host, with floors of 64 MB (budget) and 256 MB (limit, never above RAM/3); a startup line says so when there are several. An explicit value or `GOMEMLIMIT` is used as given. These defaults apply since 3.2.0. |
| `metrics` | string |  |  | Serve `/stats` and pprof on this address. Always loopback (see Metrics). |
| `mode` | string |  | `client`, `server` | `client` or `server`. |
| `mtu` | int |  | `0-65535` | Datagram size cap, including header and tag. 256-1400 for icmp, udp, gre and ipip; up to 16384 for the pool carriers; a bond uses the smallest bound of its legs. |
| `mtu-adapt` | bool |  |  | Adaptive payload clamp, opt-in: this end watches its own send paths, and 8 consecutive lost packets larger than 512 B clamp that path's payload to 640 B for 30 s (the clamp renews while the signature persists; any ack resets the counter). No wire signal: the peer is not involved and can run any version. See "Adaptive payload clamp". |
| `noise` | string | `off` | `off`, `low`, `med`, `custom` | Idle filler traffic, **per session**: `off`, `low` (128 B/s, ~11 MB/day), `med` (1024 B/s, ~88 MB/day) or `custom` with `noise-bps`. Sent only while the session has no user data for about two keepalives, jittered, never acked. `-sessions 2` doubles it; each exit server client's session sends its own. See "Stream padding and idle noise". |
| `noise-bps` | int |  |  | Byte budget in bytes/second for `noise: custom`, 64-1,000,000; an error with any other `noise` mode. |
| `noise-window` | string |  |  | `HH:MM-HH:MM` local clock, may cross midnight (for example `02:00-06:00`); noise is sent only inside it. Ignored (with a warning) when `noise` is off. |
| `pair` | string |  |  |  |
| `pair-to` | string |  |  |  |
| `pairing` | bool |  |  | Scepter (3.5.0) credential switch: by default the pairing rides the token (field 10 `pair=<tier>`, derived at config load) and no key is needed. `true` opens the management stream with the stored `.pairing` — a file overrides the token-derived credential (the rotate/revoke store), a full `watp1:` line as the value is used directly, `false` = off and beats every other source (token or file). The server needs no key in its config: it serves the channel whenever a stored or token-derived pairing exists. See Scepter. |
| `panel` | string |  |  |  |
| `path` | string | `/wat` |  | URL path for ws, wss, h2, h2c, grpc (grpc: service name). Same on both ends, also with `reverse`. The manager picks a random `/api/...` path for each new tunnel (3.0.1); the program default stays `/wat`. |
| `path-probe-max` | duration |  |  | Bonded carriers: maximum probe backoff for dead paths (blackout mode uses 6s). |
| `peer` | string |  |  | icmp, udp: server IP. Pool carriers: `host:port`. Shaped raw tier: the server's bare IP (`sit`, `6to4`, `xfrm-ipsec`, `etherip`, `l2tpv3`). Shaped UDP tier: `host[:port]`, a bare host using the protocol's conventional port. `ptcp`: `host[:port]` (default port 443). `spray`: `host[:port or lo-hi]` (default port 41000, spanning 41000-41999; both ends must derive the same range). Reverse pool carriers: the exit server sets the entry server's `IP:port`. Reverse icmp: the exit server sets the entry server's IP, the entry server keeps the exit server's. |
| `peer-6to4` | string |  |  |  |
| `peer-dnscrypt-udp` | string |  |  |  |
| `peer-etherip` | string |  |  |  |
| `peer-fou-gre` | string |  |  |  |
| `peer-geneve` | string |  |  |  |
| `peer-gre` | string |  |  |  |
| `peer-grpc` | string |  |  |  |
| `peer-grpc-rev` | string |  |  |  |
| `peer-gue-ipip` | string |  |  |  |
| `peer-h2` | string |  |  |  |
| `peer-h2-rev` | string |  |  |  |
| `peer-h2c` | string |  |  |  |
| `peer-h2c-rev` | string |  |  |  |
| `peer-icmp` | string |  |  |  |
| `peer-ipip` | string |  |  |  |
| `peer-l2tpv3` | string |  |  |  |
| `peer-ntp-direct` | string |  |  |  |
| `peer-openvpn-dco` | string |  |  |  |
| `peer-ptcp` | string |  |  |  |
| `peer-sit` | string |  |  |  |
| `peer-spray` | string |  |  |  |
| `peer-srtp-direct` | string |  |  |  |
| `peer-tcp` | string |  |  |  |
| `peer-tcp-rev` | string |  |  |  |
| `peer-tls` | string |  |  |  |
| `peer-tls-rev` | string |  |  |  |
| `peer-udp` | string |  |  |  |
| `peer-vxlan` | string |  |  |  |
| `peer-ws` | string |  |  |  |
| `peer-ws-rev` | string |  |  |  |
| `peer-wss` | string |  |  |  |
| `peer-wss-rev` | string |  |  |  |
| `peer-xfrm-ipsec` | string |  |  |  |
| `ping-every` | int | `2` |  | Idle keepalive interval, seconds (0-60). Raise it on paths that rate-limit periodic packets; the liveness and server idle limits scale with it. |
| `plain` | bool |  |  | grpc without TLS. |
| `pool-rotate` | string | `0` |  | Recycle each healthy pool connection after this long (`30m`, `4h`), so no single flow shows a months-stable lifetime; each connection's actual budget is jittered ±40 % and re-rolled on every recycle, so redials never line up into a detectable period. The session resends anything in flight, so the cost is one redial on one connection at a time. 0 = off. Since 2.8.0. |
| `pool-rotate-bytes` | string | `0` |  | With or instead of `pool-rotate`: also recycle each healthy pool connection after this many bytes handed to its socket (`500MB`, `4G`, `300k`; decimal units, 1 MB = 10^6). Jittered +/-25 % like the time axis; whichever limit hits first recycles, so the byte axis does not betray the time axis's jitter. 0 = off. Since 2.8.1. |
| `port-offset` | int |  |  | Added to every listen port. Used by the second slot of a handover. |
| `probe-guard` | bool |  |  |  |
| `ptcp-hop` | int | `12` |  | `ptcp` only: open a new fake-TCP flow (fresh source port, SYN, ClientHello) every N to 1.5N packets. 12 keeps every 5-tuple under the ~30-packet cut the 2026-11-14 field run measured. |
| `rate-tune` | bool |  |  | Pacer: retune the delay AIMD for throughput. The rate cut becomes gentler (x0.97 instead of x0.93) and fires only while the tick-avg RTT is still GROWING over the previous tick; while a standing queue sits at a stable size the rate holds (no cut, and no growth into the queue either — a first draft that kept growing into a stable queue pinned the sim link queue at its 100 ms cap and dropped 13.5k packets to queue overflow in 32 MB). Why: the growth x1.10 / cut x0.93 pair oscillates and never settles — measured (diagcc, 2026-11-21) 19-44 cuts per 16-32 MB transfer and an average rate of 5.3-7.3 MB/s against a ~9.4-9.7 MB/s sim ceiling. Still delay-based only: loss never cuts. Sender-local, no wire change, either end alone. Measured (sim, 32 MB bulk at 0 % loss, 1400 MTU, 3 runs): 7.26-7.32 → 7.72-7.73 MB/s with the engine's default start rate (1.5 MB/s; the sim ramp is a test artifact); with a raised start rate (Config.InitBps, as the udp/tcp carrier profiles already set 8 MB/s) 8.84 vs 8.21 without the tune. Delay cuts 42 → 21-35 per transfer and the link queue stops overflowing (0-281 dropped packets vs 42 cuts and 0 drops today — today never overflows, it just runs slow). The trade is the standing queue: srtt 60-124 ms vs 41 ms today, while the interactive echo's p50 stays 42.4-43.9 ms (its floor is scheduling, not the bulk queue). Off by default. |
| `repair` | bool |  |  | Sliding-window coded repair: a repair symbol every few data packets (the spacing adapts to the measured loss, ~0.25 % byte overhead on a clean link, up to ~10 % at 2 % loss), so the receiver rebuilds a lost packet a few packets later instead of waiting for the sender's loss timer plus a retransmit round trip. Covers every data packet, full-size bulk included (unlike `fec`). Both ends need 3.4.3 with `repair: true`; a mixed pair exchanges no repair frames at all. `/stats`: `repair_sent`, `repair_recovered`. Experimental, no measured gain yet: in the sim (40 ms RTT, 1 % loss, interactive echo during bulk, 3 runs per mode) p99 was 101-104 ms without and 101-103 ms with repair at both MTUs, and retransmits barely changed; throughput is unchanged at 0 % loss and about 4 % lower at 2 % loss (the parity's bytes). Not field-measured. |
| `reverse` | bool |  |  | Swap who listens and who dials. With `icmp` (2.0.0): the exit server sends the requests, the entry server replies. With `udp` (3.0.0): the entry server binds `listen` and only answers, the exit server punches to `peer`. Not supported on the 3.3.0 shaped carriers (or `gre`/`ipip`). |
| `scepter-args` | string |  |  |  |
| `scepter-call` | string |  |  |  |
| `scepter-deny-ports` | string |  |  |  |
| `sessions` | int |  |  | Independent sessions to the server, 1 to 16 (2.3.0, client only; the server is unchanged). 0 picks 1 on a lean host and 2-4 on a host with 2+ CPUs and enough RAM (3.1.0), and always 1 for `icmp`, bonds and `reverse`; older versions used 1. See "Several sessions". |
| `shape` | bool | `true` |  | Pad small packets (acks, keepalives, key exchange) to random sizes and jitter the keepalive interval (3.0.0). Compatible with older peers. |
| `shape-data` | float |  |  | Pad packets that carry stream data to randomized realistic sizes, spending at most this percent (0-25) of the stream bytes sent (plus a 4 KB bank). Spends real bandwidth; ignored on bonded carriers. See "Stream padding and idle noise". |
| `slack-ms` | int | `8` |  | RTT growth tolerated before slowing down. |
| `sni` | string |  |  | Server name in the TLS ClientHello, set on whichever side dials. |
| `spray-hop` | int | `16` |  | `spray` only: rotate the UDP 5-tuple (fresh source AND destination port) every N to 1.5N packets. 16 keeps every tuple under the ~30-packet cut measured in the field (2026-11-20: no tuple over 20 packets at 98.7% delivery). |
| `src-ip` | string |  |  | Outbound source IP address for carriers (per-carrier `src-ip-NAME` in a bond). Pin it when the host has several public addresses and the routing table picks an unsuitable one. See [Traffic shape](#traffic-camouflage). |
| `src-ip-6to4` | string |  |  |  |
| `src-ip-dnscrypt-udp` | string |  |  |  |
| `src-ip-etherip` | string |  |  |  |
| `src-ip-fou-gre` | string |  |  |  |
| `src-ip-geneve` | string |  |  |  |
| `src-ip-gre` | string |  |  |  |
| `src-ip-grpc` | string |  |  |  |
| `src-ip-grpc-rev` | string |  |  |  |
| `src-ip-gue-ipip` | string |  |  |  |
| `src-ip-h2` | string |  |  |  |
| `src-ip-h2-rev` | string |  |  |  |
| `src-ip-h2c` | string |  |  |  |
| `src-ip-h2c-rev` | string |  |  |  |
| `src-ip-icmp` | string |  |  |  |
| `src-ip-ipip` | string |  |  |  |
| `src-ip-l2tpv3` | string |  |  |  |
| `src-ip-ntp-direct` | string |  |  |  |
| `src-ip-openvpn-dco` | string |  |  |  |
| `src-ip-ptcp` | string |  |  |  |
| `src-ip-sit` | string |  |  |  |
| `src-ip-spray` | string |  |  |  |
| `src-ip-srtp-direct` | string |  |  |  |
| `src-ip-tcp` | string |  |  |  |
| `src-ip-tcp-rev` | string |  |  |  |
| `src-ip-tls` | string |  |  |  |
| `src-ip-tls-rev` | string |  |  |  |
| `src-ip-udp` | string |  |  |  |
| `src-ip-vxlan` | string |  |  |  |
| `src-ip-ws` | string |  |  |  |
| `src-ip-ws-rev` | string |  |  |  |
| `src-ip-wss` | string |  |  |  |
| `src-ip-wss-rev` | string |  |  |  |
| `src-ip-xfrm-ipsec` | string |  |  |  |
| `state-dir` | string |  |  | Directory that holds the quota-usage and lifetime-totals files (`<config>.quota.json`, `<config>.totals.json`). Created 0700 when missing; an existing directory with wider permissions is tightened to 0700 (chmod failure stops startup). The file names keep the config's base name, so one directory can hold several tunnels. Point it at tmpfs (`/run/wattun`) to spare the disk: the shipped unit creates that directory and keeps it across a service restart, but the counters are still lost on reboot. See "State files". |
| `state-save` | int | `30` |  | Seconds between state-file saves (quota usage and lifetime totals); `0` = only on shutdown, at most 2592000 (30 days; a larger value stops startup). The save itself is atomic (tmp + rename), as before. |
| `tcp-cc` | string |  |  | Since 2.4.18, Linux. TCP congestion control set on every pool socket (tcp, tls, ws, wss, h2, h2c, grpc). BBR does not back off on random loss; the kernel default (cubic) halves its window on every lost segment. `system` keeps the kernel default. Each end sets it for what it sends. `tcp_cc` in `/stats` shows what the kernel accepted (falls back to the default if the `tcp_bbr` module is missing). |
| `tcp-mimic` | bool | `true` |  | tcp carrier: open each connection with a TLS ClientHello-shaped hello (SNI `fake-sni`) that carries the auth, and mask the 2-byte lengths (3.0.0). An older peer is detected after 6 s and answered with the plain pool id; `false` sends the plain id. |
| `tls-cert` | string |  |  | Certificate files for tls, wss, h2 and grpc, on whichever side listens. |
| `tls-frag` | int |  |  | Split the ClientHello into pieces of N bytes. 0 = off. Since 2.2.0. |
| `tls-key` | string |  |  | Certificate files for tls, wss, h2 and grpc, on whichever side listens. |
| `tls-pin` | string |  |  | Hex sha256 of the listener's certificate. Also makes the dialing side check it. Without it the dialer does not verify the certificate. |
| `tls-small-ch` | bool |  |  | edge (the browser presets' post-quantum share is removed too: a Chrome hello goes from ~1.8 KB to ~560 B) since 2.10.8. |
| `udp` | string |  |  | Forward UDP instead of TCP. |
| `udp-dns` | bool |  |  | udp carrier: start every datagram with a DNS header and question (3.0.0), for routes that pass only DNS-looking UDP on port 53. Both ends must set it. Ignored on a shaped carrier (the shape owns the datagram prefix). See "DNS-shaped udp". |
| `udp-dns-edns` | bool |  |  |  |
| `udp-hop` | int |  |  | udp carrier: send from a new source port every N to 1.5N packets (2-1000), for routes that cut each UDP flow after a packet count. Client only; the server can be any version. Ignored on `reverse`. See "Source-port hopping". |
| `udp-idle` | duration | `60s` |  | Close UDP flows idle this long. |
| `update-job` | string |  |  |  |
| `win-max` | int |  |  | Cap of the receive window per stream in MB, 4 to 64 (3.0.3). Windows are receiver-driven, so the value bounds what the peer's sender buffers per stream. 0 uses the host tier (4 MB lean, 16 standard, 32 high-performance); the fixed cap before 3.0.3 was 16 MB. |

:::
