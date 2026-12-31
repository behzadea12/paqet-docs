# WaterWall: node reference

A WaterWall tunnel is a chain of **nodes**. Each node does one job (listen, connect, encrypt, multiplex, reverse, balance...) and passes the stream to the next. The panel ships the node catalog of the pinned WaterWall version (v1.6.2): this page is that catalog, with each node's description and every setting. Source: the [WaterWall node reference](https://radkesvat.github.io/WaterWall-Docs/) as packaged by the panel. Use the **Create** templates for the common chains and this page when you edit a chain by hand.

::: v-pre


## bridges


### Bridge

`Bridge` connects two separately declared places inside the same WaterWall configuration. A pair of `Bridge` nodes forwards lifecycle callbacks and payload between each other, but with the direction flipped.

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `pair` | node | yes |  | Name of the other bridge node in the same loaded configuration. |

### ConnectionToPackets

`ConnectionToPackets` is the active-open inverse of `PacketsToConnection`. It takes an ordinary WaterWall connection line, opens the matching TCP or UDP flow inside an in-process lwIP stack, and emits the resulting raw IPv4 packets on the chain's packet side. Return packets arriving on the packet side are injected back into that flow, and the data comes out as normal downstream payload on the original connection.

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `source-ipv4` | string | yes | none | Virtual IPv4 source assigned to the per-worker lwIP netifs and to every actively opened PCB. There is deliberately no default, because a silently chosen address would eventually collide with a real one. Must not be `0.0.0.0`, a loopback, multicast, or broadcast address. |
| `target-address` | string |  | `dest_context->address` | IPv4 address or domain to connect to. The exact string `dest_context->address` keeps the incoming destination address. A configured address overrides only that address. Literal IPv6 is rejected. |
| `port` | int |  | `dest_context->port` | Integer destination port in `1` .. `65535`, or the exact string `dest_context->port` to keep the incoming destination port. |
| `mtu` | int |  | core `misc.mtu` | Raw IP MTU of the virtual netifs. Valid range `576` .. `9000`. TCP derives its send MSS from it; UDP fragments above it. An inherited core value outside the range is a configuration error, not something to round into range. Core `misc.mtu` is itself validated as a whole number in `68` .. `65535` before it is stored, so it can no longer wrap into a different MTU or into zero. |
| `dns-behaviour` | object |  | Native lookup with `only-ipv4` | Controls local lookup and DNS transport. Enabled resolution requires `only-ipv4`, or `core-settings` when core also selects it. |
| `tcp-connect-timeout-ms` | int |  | `30000` | Deadline for the active TCP open. On expiry the line is closed toward the previous node. |
| `max-pending-bytes` | int |  | `262144` | Pending-data budget before connection establishment or while lwIP's send window is full. Valid range `1024` .. `67108864`. Admission adds 2–16 MiB of delivery headroom based on the RAM profile. Passing the combined bound closes that flow. |
| `resolve` | bool | yes |  | Required boolean: `true` allows lookup of unresolved hostnames; `false` disables local lookup. |
| `mode` | string |  |  | `native` (default when enabled), `direct`, or `chain`. |
| `strategy` | object |  |  | `only-ipv4` (default), or `core-settings` when core also selects `only-ipv4`. Other strategies are rejected. |
| `servers` | array |  |  | 1–32 numeric IP, IP:port or [IPv6]:port endpoints; required for direct/chain and rejected for native. |
| `dns-next` | node |  |  | Nonempty DNS-entry name for chain only. |

### PacketSplitStream

`PacketSplitStream` is a packet-line anchored split bridge. It is used when one packet-side line needs two named branch entries:

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `up` | string | yes |  | Node name used as the upstream entry tunnel for sent packets. |
| `down` | string | yes |  | Node name chained as the normal downstream/return branch. |

### PacketsToConnection

`PacketsToConnection` is a packet-to-transport bridge built on lwIP.

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `udp-idle-timeout-ms` | int |  | 300000 | Controls how long an idle UDP flow line is kept alive before the tunnel closes it. |
| `max-pending-bytes` | int |  | 2097152 | Budget for TCP payload retained while lwIP has not yet taken or fully acknowledged it. Valid range `1024` .. `67108864`. Admission adds 2–16 MiB of delivery headroom based on the RAM profile. Exceeding the combined bound closes that flow. |
| `fake-dns` | any |  | false | Enables an in-tunnel fake DNS responder for IPv4 A queries. Mapped fake-IP destinations are converted back into domain destinations on generated TCP/UDP Waterwall lines. |
| `enabled` | bool |  | true |  |
| `address` | string |  | "198.18.0.2" |  |
| `port` | int |  | 53 |  |
| `network` | string |  | "100.64.0.0" |  |
| `netmask` | any |  | "255.192.0.0" |  |
| `cache-size` | int |  | 10000 |  |
| `ttl` | int |  | 1 |  |

### PacketsToStream

`PacketsToStream` connects a packet side of a chain to a normal L4 line on each worker. It sends each IPv4 packet as one payload delivery. The deliveries can also be concatenated into a byte stream, so the output line offers both TCP and UDP by default. The IPv4 protocol inside each packet is independent of the selected carrier.

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `protocol` | string |  | `"both"` | Destination transport offer on each output line. Use `"tcp"` for TCP only or `"udp"` for UDP only. |
| `sensitive-mode` | bool |  | `false` | Enables stream-side heartbeat on each worker-local output line. |
| `interval-ms` | int |  | `50` | Heartbeat send interval in milliseconds. Must be at least `1`. Used only when `sensitive-mode` is enabled. |
| `tolerance-ms` | int |  | `150` | Reply timeout in milliseconds, measured from PING handoff to the next node until `PacketsToStream` processes the matching PONG. Must be at least `1`. |
| `packet-validation-level` | string |  | `"none"` | Validation mode for packets decoded from downstream return stream data. Values: `"none"`, `"loose"`, `"hard"`. |

### StreamToPackets

`StreamToPackets` is the inverse adapter of `PacketsToStream`. It accepts a normal stream line from the previous side, treats the stream as a raw concatenation of IPv4 packets, reconstructs packet boundaries from the IPv4 total-length field, and forwards each packet to the next packet-oriented node.

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `sensitive-mode` | bool |  | `false` | Enables heartbeat handling for tagged IPv4 ping packets from `PacketsToStream`. |
| `packet-validation-level` | string |  | `"none"` | Validation mode for packets decoded from upstream stream data. Values: `"none"`, `"loose"`, `"hard"`. |

## debug


### BlackHole

`BlackHole` is a terminal sink adapter. It is placed at the end of a chain and consumes upstream traffic from the previous node without creating a socket, connecting to a remote peer, or forwarding payload to another node.

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `mode` | string | yes |  | Selects passive payload dropping or active connection finishing. |

### Disturber

`Disturber` is a test tunnel for simulating bad network behavior inside a WaterWall chain. It can inject closes, payload loss, corruption, duplication, out-of-order delivery, delay, and dead-hang behavior without relying on external network tools.

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `disturb-upstream` | bool |  | `true` | Enables disturbance on upstream init and upstream payload. |
| `disturb-downstream` | bool |  | `false` | Enables disturbance on downstream init and downstream payload. |
| `chance_instant_close` | int |  | `0` | Chance to close when init arrives for an enabled direction. |
| `chance_middle_close` | int |  | `0` | Chance to close while handling an enabled-direction payload. |
| `chance_payload_corruption` | int |  | `0` | Chance to mutate bytes in the current payload before forwarding. |
| `chance_payload_loss` | int |  | `0` | Chance to drop the current payload. |
| `chance_payload_duplication` | int |  | `0` | Chance to create one extra copy of the payload. |
| `chance_payload_out_of_order` | int |  | `0` | Chance to hold the current payload and release it around a later payload. |
| `chance_payload_delay` | int |  | `0` | Chance to delay the current payload. |
| `chance_connection_deadhang` | int |  | `0` | Chance to put the direction into dead-hang mode. |
| `delay_min_ms` | int |  | `0` | Minimum delay when payload delay triggers. Negative values are clamped to `0`. |
| `delay_max_ms` | int |  | `0` | Maximum delay when payload delay triggers. Values below `delay_min_ms` are clamped up to `delay_min_ms`. |

### LoggerTunnel

`LoggerTunnel` is a transparent observability tunnel. It watches payload callbacks and records what passes through, but it does not rewrite payload bytes, create lines, destroy lines, or change lifecycle direction.

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `mode` | string | yes | none | Output mode. Accepts `log`, `file`, or `tcp-payload-file`. |
| `level` | any |  | `debug` | Network logger severity for `mode: "log"`. Accepts `debug`, `info`, `warning`, `error`, or `fatal`. |
| `output-mode` | any |  | `split-direction` | File layout for `mode: "file"` and `mode: "tcp-payload-file"`. Accepts `per-payload`, `split-direction`, or `single-file`. |

### SpeedTestClient

`SpeedTestClient` is a synthetic chain-head benchmark tunnel. It creates normal Waterwall lines, sends framed speed-test traffic into the next tunnel, validates frames returned by `SpeedTestServer`, and prints interval and final throughput reports.

Pairs with: `SpeedTestServer`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `mode` | string |  | `tcp` | Framing mode and exact destination transport published before `Init`. Accepted values are `tcp`, `TCP`, `udp`, and `UDP`. |
| `direction` | string |  | `upload` | Test direction. Accepted values: `upload`, `UPLOAD`, `send`, `download`, `DOWNLOAD`, `receive`, `bidirectional`, `both`, `BOTH`. |
| `duration-ms` | int |  | `10000` | Measured test duration after warmup. Must be positive. |
| `warmup-ms` | int |  | `0` | Warmup duration. Warmup frames are sent and optionally validated but excluded from measured byte totals. Must be non-negative. |
| `report-interval-ms` | int |  | `1000` | Interval report cadence. Must be positive. |
| `start-delay-ms` | int |  | `50` | Delay before each generated stream is started after tunnel startup. Must be non-negative. |
| `timeout-ms` | int |  | `warmup-ms + duration-ms + 30000` | Per-stream watchdog. Must fit in `1..INT_MAX` milliseconds and be greater than `warmup-ms + duration-ms`. If the default exceeds that range, supply a valid explicit timeout or shorten the test. |
| `connection-count` | int |  | `1` | Number of parallel normal Waterwall lines to create. Must be positive. |
| `payload-size` | int |  | TCP: `131072`, UDP: `3800` | Data bytes inside each `DATA` frame, excluding the 48 byte speed-test header. |
| `target-bits-per-sec` | any |  | TCP: `0` | Optional pacing rate in bits per second. `0` means send as fast as backpressure allows. |
| `udp-target-bits-per-sec` | any |  | UDP: `10000000` | UDP-specific pacing rate in bits per second. |
| `target-megabits-per-sec` | any |  | unset | Alternative pacing field in megabits per second. |
| `verify-payload` | bool |  | `false` | Generate and verify deterministic payload bytes at both endpoints; enable for correctness tests. |
| `json-summary` | bool |  | `false` | Print a compact final JSON-style summary in addition to normal logs. |
| `terminate-on-complete` | bool |  | `true` | Exit Waterwall after all streams complete. Exit code is `0` on success and `1` if any stream failed. |

### SpeedTestServer

`SpeedTestServer` is the chain-end peer for `SpeedTestClient`. It accepts speed-test frames from upstream, validates upload data, optionally sends download data back downstream, and returns final sender/receiver reports to the client.

Pairs with: `SpeedTestClient`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `report-interval-ms` | int |  | `1000` | Fallback interval log cadence before a client `HELLO` is received. After `HELLO`, the client's requested interval is used for that line. Must be positive. |
| `json-summary` | bool |  | `false` | Default JSON-style per-stream summary setting. A client `HELLO` can also request JSON summaries per line. |
| `quiet` | bool |  | `false` | Suppresses runtime logs such as accepted-stream, interval, final summary, and per-stream failure messages. Fatal setup diagnostics may still appear. |

### TesterClient

`TesterClient` is a synthetic chain-head validation node. It creates deterministic test traffic, sends it into the next node, verifies the deterministic response sequence that comes back, and aborts the process on any mismatch or timeout.

Pairs with: `TesterServer`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `packet-mode` | bool |  | `false` | Use worker packet lines instead of normal stream lines. |
| `packet-start-immediately` | bool |  | `false` | Packet mode only. Start sending without waiting for downstream `Est`. |
| `packet-start-delay-ms` | int |  | `0` | Packet mode only. Delay used by the immediate-start packet path. Must be non-negative. |
| `allow-early-response` | bool |  | `false` | Stream mode only. Accept downstream response bytes before the full request sequence has been sent. |
| `packet-stateless` | bool |  | `false` | Packet mode only. Allow response packets to arrive out of order and identify chunks by packet size. |
| `chunk-count` | int |  | `11` | Use the first N chunks from the selected chunk table. Valid range is `1` through `11`. |
| `max-payload-size` | int |  | `0` | Cap generated stream payload buffers or packet sizes. `0` means use the normal table/buffer size. |
| `split-payload-delay-ms` | int |  | `1` | Stream mode only. Delay between split payload sends when `max-payload-size` is active. |
| `split-payload-burst` | int |  | `1` | Stream mode only. Number of split buffers sent before applying `split-payload-delay-ms`. Must be positive. |
| `dest-context` | any |  | unset | Optional initial destination routing context copied onto each synthetic line before upstream `Init`. |
| `packet-ipv4` | any |  | unset | Packet mode only. Wrap each test packet in a synthetic IPv4 packet. |
| `address` | string |  |  | IP address or domain. Domains must fit in the address-context length limit. |
| `port` | int |  |  | Destination port, `1` through `65535`. |
| `protocol` | int |  | `253` | `tcp` or `udp`. Omitting it on normal lines offers both. |
| `source-ip` | string |  |  | IPv4 source address for request packets. |
| `dest-ip` | string |  |  | IPv4 destination address for request packets. |
| `transport` | string |  | `none` | Optional transport header: `tcp`, `udp`, `icmp`, `raw`, or `none`. |
| `ttl` | int |  | `64` | IPv4 TTL. |
| `worker-affine-flow` | bool |  | `false` | Selects a per-worker request source port whose inner flow maps back to that worker, and dispatches received packets to that worker before verification. This keeps verification state aligned when a carrier delivers on another worker. Requires `transport` `tcp` or `udp`. |

### TesterServer

`TesterServer` is the synthetic validation peer for `TesterClient`. It verifies the deterministic request sequence that reaches it, then sends the deterministic response sequence back on the same Waterwall line or packet path.

Pairs with: `TesterClient`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `packet-mode` | bool |  | `false` | Use worker packet lines instead of ordinary stream-line behavior. |
| `packet-init-on-start` | bool |  | `false` | Packet mode only. Initialize packet-line state once per worker during startup if no packet-side `Init` already did it. |
| `streaming-response` | bool |  | `false` | Stream mode only. Allow response chunks to send as matching request chunks are verified. |
| `packet-stateless` | bool |  | `false` | Packet mode only. Accept request packets out of order or as a subset, identifying chunks by packet size. |
| `chunk-count` | int |  | `11` | Use the first N chunks from the selected chunk table. Valid range is `1` through `11`. |
| `max-payload-size` | int |  | `0` | Cap generated stream response buffers or packet sizes. `0` means use the normal table/buffer size. |
| `split-payload-delay-ms` | int |  | `1` | Stream mode only. Delay between split response payload sends when `max-payload-size` is active. |
| `split-payload-burst` | int |  | `1` | Stream mode only. Number of split response buffers sent before applying `split-payload-delay-ms`. Must be positive. |
| `packet-ipv4` | any |  | unset | Packet mode only. Treat request and response chunks as complete synthetic IPv4 packets. |
| `source-ip` | string |  |  | Expected IPv4 source address for request packets. |
| `dest-ip` | string |  |  | Expected IPv4 destination address for request packets. |
| `transport` | string |  | `none` | Optional transport header: `tcp`, `udp`, `icmp`, `raw`, or `none`. |
| `protocol` | int |  | `253` | IPv4 protocol number. If `transport` is `tcp`, `udp`, or `icmp`, this must match that transport. |
| `ttl` | int |  | `64` | IPv4 TTL used when generating response packets. |
| `worker-affine-flow` | bool |  | `false` | Selects a per-worker request source port whose inner flow maps back to that worker, and dispatches received packets to that worker before verification. This keeps verification state aligned when a carrier delivers on another worker. Requires `transport` `tcp` or `udp`. |

## edges


### RawSocket

`RawSocket` connects WaterWall to raw IPv4 packet capture and raw packet injection. When capture ranges are configured, it captures matching IP packets from the host networking stack and forwards them into the chain. Independently, it can inject raw IP packets coming from the chain back into the system.

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `opaque-flow-mode` | string |  |  | Opaque IPv4 receive policy: `prefix` (default), `peer`, `spread`, or `auto`. See the detailed `opaque-flow-mode` section below for selection and limitations. |
| `capture-ips` | any |  |  | Equivalent names for the IPv4 addresses or IPv4 CIDR ranges used by the capture device filter. Either key accepts one string or an array, and every array element becomes a capture range. `listen-ips` remains accepted as a compatibility alias with the same input shapes. |
| `capture-ip` | any |  |  | Equivalent names for the IPv4 addresses or IPv4 CIDR ranges used by the capture device filter. Either key accepts one string or an array, and every array element becomes a capture range. `listen-ips` remains accepted as a compatibility alias with the same input shapes. |
| `dont-capture-protocols` | array |  |  | IPv4 Protocol identifiers to leave out of capture, such as `1` for ICMP, `6` for TCP, or `17` for UDP. Entries must be integers from `0` through `255`; duplicates are ignored. Zero is the literal protocol byte, not “all protocols.” |
| `capture-protocols` | array |  |  | Capture only the literal IPv4 Protocol bytes listed here, for example `[6]` for fake-TCP carriers on both peers. Entries must be whole numbers from `0` through `255`; duplicates are ignored. Omission preserves the default of all protocols. An explicit empty array captures none. This setting and `dont-capture-protocols` are mutually exclusive, even for empty lists. |
| `capture-filter-mode` | string |  |  | Filter mode for captured traffic. This field is required when at least one capture range is configured and is ignored in write-only mode. |
| `skip-sysctl` | bool |  |  | On Linux, skip Capture's best-effort `sysctl` performance tuning. NFQUEUE socket configuration and the iptables rules required to direct packets into NFQUEUE still run. |
| `multi-queue` | bool |  |  | On Linux, attempt one receive queue per event worker. If additional queues or steering are unavailable, use one receive queue owned by worker 0. Setting this to `false` selects that single-queue path directly. Packet processing still uses all configured workers. Linux receive uses event workers in both modes, with no dedicated capture reader thread. Windows accepts the setting and keeps its existing receive arrangement. Write-only mode has no receive queues. |
| `kernel-queue-tune` | bool |  | `true` | Tune Linux capture kernel queues at startup. Default: `true` on Linux, `false` elsewhere. `false` retains the baseline NFQUEUE and receive-buffer setup and still logs the kernel settings. Valid values have no effect on other platforms or in write-only mode. This setting is independent of `skip-sysctl` and core `misc.tcp-tune`. |
| `kernel-queue-packets` | int |  |  | Requested NFQUEUE packet allowance **across this capture device**, divided over its final active receive queues. Omit it for automatic sizing. |
| `kernel-receive-buffer` | int |  |  | Requested Netlink receive buffering in bytes **across this capture device**, divided over its final active receive sockets. Omit it for automatic sizing. This is the `SO_RCVBUF` request scale, before Linux's doubled accounting. |
| `capture-device-name` | string |  |  | User-visible or internal name for the capture device. |
| `raw-device-name` | string |  |  | User-visible or internal name for the raw output device. |
| `mark` | int |  |  | Optional Linux output socket mark, an integer from `1` through `4294967295`. It must be dedicated to WaterWall traffic: the output NOTRACK exemption matches this exact mark, so unrelated traffic sharing it would also bypass conntrack. Zero, negative, fractional and nonnumeric values are rejected. An explicit mark is preserved exactly for routing and NOTRACK, including across device restarts. |

### TcpConnector

`TcpConnector` is an outbound TCP client adapter. It receives a WaterWall line from the previous node, chooses a destination from its own settings or from the line routing context, opens a TCP connection, and moves payloads between the chain and the remote server.

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `address` | string |  |  | Same supported forms as single-destination `address`. |
| `port` | any |  |  | Same supported forms as single-destination `port`. |
| `weight` | int |  |  | Relative probability for choosing this destination. |
| `nodelay` | bool |  | `true` |  |
| `fastopen` | bool |  | `false` |  |
| `large-send-buffer` | any |  | chain-dependent when omitted; see below |  |
| `large-recv-buffer` | any |  | chain-dependent when omitted; see below |  |
| `fwmark` | int |  | not set |  |
| `interface` | string |  | not set |  |
| `source-ip` | string |  | not set |  |
| `dns-behaviour` | object |  | Native with core address preference |  |
| `strategy` | object |  | Native with core address preference |  |
| `linger-on-normal-close` | bool |  | `true` | Enables bounded linger for ordinary outbound TCP sockets on Linux. |
| `resolve` | bool | yes |  | Required boolean: `true` allows lookup of unresolved hostnames; `false` disables local lookup. |
| `mode` | string |  |  | `native` (default when enabled), `direct`, or `chain`. |
| `servers` | array |  |  | 1–32 numeric IP, IP:port or [IPv6]:port endpoints; required for direct/chain and rejected for native. |
| `dns-next` | node |  |  | Nonempty DNS-entry name for chain only. |

### TcpListener

`TcpListener` is a TCP server adapter. It binds a local TCP address and port, accepts inbound client connections, creates one WaterWall line for each accepted socket, and passes that line upstream to the next node in the chain.

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `address` | string | yes |  | Local bind address, such as `"0.0.0.0"`, `"::"`, or a specific local IP. |
| `port` | any | yes |  | Listening port definition. Exactly one of these fields is required. |
| `port-range` | any | yes |  | Listening port definition. Exactly one of these fields is required. |
| `nodelay` | bool |  | `false` | Enables `TCP_NODELAY` on accepted sockets. |
| `linger-on-normal-close` | bool |  | `true` | Enables bounded linger for ordinary accepted TCP sockets on Linux. |
| `large-send-buffer` | any |  | chain-dependent when omitted; see below | Sets `SO_SNDBUF` on accepted sockets. |
| `large-recv-buffer` | any |  | chain-dependent when omitted; see below | Sets `SO_RCVBUF` on accepted sockets. |
| `interface` | string |  | not set | Restricts the listener to a local network interface. |
| `fwmark` | int |  | not set | Applies a Linux-style socket mark where supported. |
| `balance-group` | string |  | not set | Groups same-port listeners for client distribution. |
| `balance-interval` | int |  | socket-manager default | Sticky interval for repeated clients in a balance group. |
| `initial-idle-timeout-ms` | int |  | `60000` | Timeout before listener-side payload activity is seen. |
| `active-idle-timeout-ms` | int |  | `600000` | Timeout after listener-side activity is seen. |
| `multiport-backend` | string |  | runtime default for `port-range` | Backend for contiguous port ranges: `"iptables"` or `"socket"`. |
| `whitelist` | array |  | not set | Allowed client IPs or CIDR ranges. |
| `blacklist` | array |  | not set | Blocked client IPs or CIDR ranges. |

### TcpUdpConnector

`TcpUdpConnector` is a chain-end adapter wrapper around `TcpConnector` and `UdpConnector`. It creates one internal TCP connector and one internal UDP connector with the same connector settings, then chooses the correct child connector for each line from WaterWall routing metadata.

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `address` | string |  |  | TCP and UDP children — Constant address, domain, `"src_context->address"`, or `"dest_context->address"`. |
| `port` | int |  |  | TCP and UDP children — Constant port, `"src_context->port"`, or `"dest_context->port"`. |
| `addresses` | array |  |  | TCP and UDP children — Weighted destination list. |
| `dns-behaviour` | object |  |  | TCP and UDP children — Shared local lookup, address selection and DNS transport policy. |
| `large-send-buffer` | any |  |  | TCP and UDP children — Sets `SO_SNDBUF` where supported. |
| `large-recv-buffer` | any |  |  | TCP and UDP children — Sets `SO_RCVBUF` where supported. |
| `fwmark` | int |  |  | TCP and UDP children — Applies a Linux-style socket mark where supported. |
| `interface` | string |  |  | TCP and UDP children — Restricts outbound sockets to a network device where supported. |
| `source-ip` | string |  |  | TCP and UDP children — Binds outbound sockets to a specific local source IP. |
| `nodelay` | bool |  |  | TCP child — Enables `TCP_NODELAY` on outbound TCP sockets. |
| `fastopen` | bool |  |  | TCP child — Requests `TCP_FASTOPEN` where supported. |
| `linger-on-normal-close` | bool |  |  | TCP child — Inherits the TCP connector close setting, default `true`. |
| `balance-mode` | string |  |  | UDP child — Controls UDP weighted destination selection: `"connection"` or `"packet"`. |
| `resolve` | bool | yes |  | Required boolean: `true` allows lookup of unresolved hostnames; `false` disables local lookup. |
| `mode` | string |  |  | `native` (default when enabled), `direct`, or `chain`. |
| `strategy` | object |  |  | `core-settings`, `accept-dns-returned-order`, `prefer-ipv4`, `prefer-ipv6`, `only-ipv4`, or `only-ipv6`; omission uses this consumer's default address preference. |
| `servers` | array |  |  | 1–32 numeric IP, IP:port or [IPv6]:port endpoints; required for direct/chain and rejected for native. |
| `dns-next` | node |  |  | Nonempty DNS-entry name for chain only. |

### TcpUdpListener

`TcpUdpListener` is a chain-head adapter wrapper around `TcpListener` and `UdpListener`. It creates one internal TCP listener and one internal UDP listener with the same listener settings, so a single WaterWall entry node can accept both TCP and UDP traffic on the same address and port set.

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `address` | string | yes |  | Local bind address for both child listeners. |
| `port` | any | yes |  | Port definition used by both TCP and UDP listeners. Exactly one of these fields is required. |
| `port-range` | any | yes |  | Port definition used by both TCP and UDP listeners. Exactly one of these fields is required. |
| `nodelay` | bool |  |  | TCP child — Enables `TCP_NODELAY` on accepted TCP sockets. |
| `linger-on-normal-close` | bool |  |  | TCP child — Inherits the TCP listener close setting, default `true`. |
| `large-send-buffer` | any |  |  | TCP and UDP children — Sets `SO_SNDBUF` where supported. |
| `large-recv-buffer` | any |  |  | TCP and UDP children — Sets `SO_RCVBUF` where supported. |
| `interface` | string |  |  | TCP and UDP children — Restricts sockets to a local network interface where supported. |
| `fwmark` | int |  |  | TCP and UDP children — Applies a Linux-style socket mark where supported. |
| `balance-group` | string |  |  | TCP and UDP children — Groups compatible same-port listeners for sticky distribution. |
| `balance-interval` | int |  |  | TCP and UDP children — Sticky interval for repeated clients or peers in a balance group. |
| `initial-idle-timeout-ms` | int |  |  | TCP child — Initial idle timeout before listener-side TCP payload activity. |
| `active-idle-timeout-ms` | int |  |  | TCP child — Idle timeout after TCP payload activity has started. |
| `multiport-backend` | string |  |  | TCP and UDP children — Backend used for contiguous port ranges: `"iptables"` or `"socket"`. |
| `whitelist` | array |  |  | TCP and UDP children — Allowed client or peer IPs and CIDR ranges. |
| `blacklist` | array |  |  | TCP and UDP children — Blocked client or peer IPs and CIDR ranges. |

### TunDevice

`TunDevice` attaches WaterWall to a TUN interface. It reads IP packets from the virtual network device and forwards them into the chain, and it can also write IP packets from the chain back into the TUN device.

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `device-name` | string |  |  | Name of the TUN interface to create or open. |
| `device-ip` | string |  |  | IPv4 interface address and subnet in CIDR form. IPv6 is rejected because the packet datapath is IPv4-only. Example: `"10.10.0.1/24"` |
| `opaque-flow-mode` | string |  |  | Opaque IPv4 receive policy: `prefix` (default), `peer`, `spread`, or `auto`. See the detailed `opaque-flow-mode` section below for selection and limitations. |
| `device-mtu` | int |  |  | MTU to configure on the TUN device, in the inclusive range `68..65535`. It controls packets the OS transmits through the interface into WaterWall; it is not a size limit for packets WaterWall writes back into the OS. Fractional numbers, strings, booleans, and `null` are rejected. |
| `multi-queue` | bool |  | `true` | Allow Linux to create one TUN queue per event worker. Default: `true`. Unavailable multiqueue or fixed steering, or refused extra-queue setup, automatically falls back to one queue owned by worker 0. |
| `kernel-queue-tune` | bool |  | `true` | Tune the Linux kernel receive queue at startup. Default: `true` on Linux, `false` elsewhere. `false` leaves the existing kernel queue length unchanged; startup still reports it. Valid values have no effect on other platforms. |
| `kernel-queue-length` | int |  |  | Requested Linux TUN queue length in packets **per receive queue**. Omit this field to select the RAM-profile default described below. The value must be a whole number in `1..2147483647` (`INT_MAX`); `0` does not mean automatic. An existing larger queue is preserved. The override is applied only when `kernel-queue-tune` is enabled. |
| `gso` | bool |  |  | Request Linux TCPv4 segmentation offload. The default remains `true`; `false` disables segmentation while every fresh Linux device still attempts checksum offload. Invalid types, including `null`, are rejected. Checksum offload is negotiated automatically. Startup logs the final active mode: |
| `route-table` | string |  |  | Controls native system route installation. |
| `system-route` | bool |  |  | Convenience switch for full-device routing. If this is `true` and `route-table` is not set, it behaves like `"route-table": "main"`. |
| `windows-kill-switch-owner` | bool |  |  | In a protected Windows run, set this to `true` on one owned, full-route IPv4 TunDevice when several qualify across the loaded configuration files. With a single eligible TunDevice, omit the setting for automatic selection. Omitting it or setting it to `false` leaves the device eligible for automatic selection. The core setting `"windows-kill-switch": true` enables protection. |
| `route-cidrs` | array |  |  | IPv4 CIDRs to route toward the TUN interface when routing is enabled. |
| `route-exclude-cidrs` | array |  |  | CIDRs to leave out of the routes installed by `route-cidrs`. Opposite-family exclusions have no effect on IPv4 capture routes. |
| `dns` | any |  |  | DNS servers to associate with the TUN interface. |
| `loop-protection` | bool |  |  | Keeps WaterWall's own outbound traffic from being routed back into the TUN (a routing loop) when the TUN is a system/full route. |
| `post-up-script` | string |  |  | Optional shell command to run after the interface is up and native routes are installed. |
| `pre-down-script` | string |  |  | Optional shell command to run before native routes are removed and the interface is brought down. |

### UdpConnector

`UdpConnector` is an outbound UDP client adapter. It manages worker-local UDP sockets, chooses a destination address and port, and forwards datagrams between the previous node and the selected remote UDP peer.

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `address` | string |  |  | Same supported forms as single-destination `address`. |
| `port` | any |  |  | Same supported forms as single-destination `port`, including `random(x,y)`. |
| `weight` | int |  |  | Relative probability for choosing this destination. |
| `balance-mode` | string |  | `"connection"` | Weighted destination selection mode: `"connection"` or `"packet"`. |
| `large-send-buffer` | any |  | `true` | Sets `SO_SNDBUF` on created UDP sockets. |
| `large-recv-buffer` | any |  | `true` | Sets `SO_RCVBUF` on created UDP sockets. |
| `fwmark` | int |  | not set | Applies a Linux-style socket mark through `SO_MARK` where supported. |
| `interface` | string |  | not set | Restricts outbound sockets to a local network device where supported. |
| `source-ip` | string |  | not set | Binds outbound sockets to a specific local source IP with an ephemeral source port. |
| `dns-behaviour` | object |  | Native with core address preference | Controls local lookup, address selection and DNS transport. |
| `resolve` | bool | yes |  | Required boolean: `true` allows lookup of unresolved hostnames; `false` disables local lookup. |
| `mode` | string |  |  | `native` (default when enabled), `direct`, or `chain`. |
| `strategy` | object |  |  | `core-settings`, `accept-dns-returned-order`, `prefer-ipv4`, `prefer-ipv6`, `only-ipv4`, or `only-ipv6`; omission uses this consumer's default address preference. |
| `servers` | array |  |  | 1–32 numeric IP, IP:port or [IPv6]:port endpoints; required for direct/chain and rejected for native. |
| `dns-next` | node |  |  | Nonempty DNS-entry name for chain only. |

### UdpListener

`UdpListener` is a UDP server adapter. It receives datagrams on a local address and port. A static listener groups them by the remote and local endpoints and forwards each line's payloads upstream to the next node.

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `address` | string | yes |  | Local bind address, such as `"0.0.0.0"`, `"::"`, or a specific local IP. |
| `port` | any | yes |  | Listening port definition. Exactly one of these fields is required. |
| `port-range` | any | yes |  | Listening port definition. Exactly one of these fields is required. |
| `large-send-buffer` | any |  | `true` | Sets `SO_SNDBUF` on UDP listener sockets. |
| `large-recv-buffer` | any |  | `true` | Sets `SO_RCVBUF` on UDP listener sockets. |
| `interface` | string |  | not set | Restricts the listener to a local network interface. |
| `fwmark` | int |  | not set | Applies a Linux-style socket mark where supported. |
| `balance-group` | string |  | not set | Groups compatible same-port listeners for sticky distribution. |
| `balance-interval` | int |  | socket-manager default | Sticky interval for repeated peers in a balance group. |
| `multiport-backend` | string |  | runtime default for `port-range` | Backend for contiguous port ranges: `"iptables"` or `"socket"`. |
| `whitelist` | array |  | not set | Allowed peer IPs or CIDR ranges. |
| `blacklist` | array |  | not set | Blocked peer IPs or CIDR ranges. |

## limits


### APIServer

`APIServer` exposes explicitly registered node operations over a reliable byte stream. It is a terminal node and opens no socket itself. Access uses independent static operator credentials and exact per-operation permissions. Target nodes own their request and result schemas: see AuthenticationClient status and the AuthenticationServer management API.

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `max_request_envelope` | int |  | 1048576 | Request JSON envelope bytes. |
| `max_response_envelope` | int |  | 1048576 | Encoded response JSON envelope bytes. |
| `max_input_bytes` | int |  | 2097152 | Hard input-byte limit per line, including queued requests and incomplete input. |
| `max_line_memory` | int |  | 8388608 | Retained allocation charge per line. |
| `max_input_fragments` | int |  | 256 | Input fragment/FIFO entries per line. |
| `max_queued_requests` | int |  | 8 | Waiting complete requests, in addition to one active request. |
| `max_sessions` | int |  | 256 | Live sessions per instance. |
| `max_jobs` | int |  | 64 | Admitted unfinished jobs per instance. |
| `handler_working_memory` | int |  | 8388608 | Reserved temporary allowance for each handler. |
| `max_memory` | int |  | 67108864 | Aggregate retained memory and working reservations per instance. |
| `max_unauthenticated_memory` | int |  | 16777216 | Aggregate retained memory for connections that have not supplied valid credentials. |
| `frame_timeout_ms` | int |  | 15000 | Absolute frame assembly deadline from first-fragment arrival, including queue residence. |
| `request_timeout_ms` | int |  | 10000 | Complete-request admission through response publication, including FIFO and worker wait. |
| `output_timeout_ms` | int |  | 15000 | Response publication through transport handoff, including paused time. |
| `idle_timeout_ms` | int |  | 60000 | Idle connection with no frame, request or output in progress. |

### AuthenticationClient

`AuthenticationClient` is the frontend side of the Waterwall authentication database protocol. It is a chain-head control node: when the tunnel starts it creates one internal control `line_t` on worker 0, sends that line upstream to its next node, authenticates with `AuthenticationServer`, pulls the authoritative users table, and periodically keeps the session alive and pushes local traffic counters.

Pairs with: `AuthenticationServer`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `secret` | string |  |  | Authentication client secret sent with `settings.name`. This is not a traffic user's password. |
| `name` | string |  |  |  |

### AuthenticationServer

`AuthenticationServer` is a logical chain-end node for user database management.

Pairs with: `AuthenticationClient`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `db-path` | string |  |  | Path to an existing users JSON database file. For first start, create it with `{"users":[]}`; an absent or empty file does not create a new database automatically. The primary and `.backup` must be regular files, not symbolic links (or Windows reparse points). |
| `file-save-rate-ms` | int |  |  | Periodic save interval in milliseconds. |
| `session-idle-timeout-ms` | int |  | 600000 | Default session inactivity timeout in milliseconds. `600000` is 10 minutes. |
| `snapshot-max-bytes` | int |  | 268435456 | Aggregate producer snapshot allowance in bytes, including encoded records, row offsets, snapshot metadata and temporary row-construction storage. Sessions acquiring identical configuration/statistics revisions share storage. A new capture that does not fit returns `snapshot-resource-limit`; existing captures remain intact. |
| `snapshot-idle-timeout-ms` | int |  | 60000 | Idle lease for a producer traversal. Every successful page renews it. Terminal validation, a replacement traversal, session replacement/expiry and shutdown release references; idle leases are also reclaimed before page acquisition and by the session sweep. Progressing traversals have no fixed total-duration limit. |
| `verbose` | bool |  | false | Enables focused debug logs for line lifecycle, module dispatch, permission refusals and response queue/send flow. It does not log secrets, session tokens, passwords or raw user JSON. |
| `normal-backups` | string |  |  | Enables write-only normal backup snapshots. This field must be specified together with `normal-backups-path`; specifying only one of the pair is rejected. |
| `normal-backups-path` | string |  |  | Directory used for normal backup snapshots. Relative and absolute paths are accepted. The directory is created with `createDirIfNotExists()` when it does not already exist. This field must be specified together with `normal-backups`. |
| `normal-backups-count-limit` | int |  | 10 | Maximum number of normal backup snapshot files to keep for the configured database and period mode. This field is only accepted when normal backups are enabled. |
| `auth-clients` | array |  |  | AuthenticationClient credentials and permissions. Each entry must contain non-empty `name` and `secret` strings. `allow-stats-push`, `allow-user-pull`, and `allow-user-write` are optional booleans and default to `false`. `session-idle-timeout-ms` is optional per client and defaults to the top-level session timeout. Both peers reject credentials at startup unless the exact escaped JSON handshake, including a 64-byte resume epoch, fits 16,375 bytes. Credentials are never truncated. |

### SoftIpLimiter

`SoftIpLimiter` publishes its continuing-path state before calling the next Init, so a synchronous transport Est is forwarded promptly and once. Input submitted reentrantly from Init, Est or initial replay stays behind the original accepted bytes. This temporary ordering FIFO is bounded to 2 MiB logical bytes / 8 MiB queue charge and is drained within the current synchronous dispatch; it is empty on the ordinary direct path. Overflow closes the borrowed line through its owner.

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `identifier` | string | yes |  | Must be exactly `vless` or `trojan`. |
| `simultaneous-user-limit` | int | yes |  | Number of distinct source IP addresses allowed for one identity at the same time. Must be from `1` through `6`. |
| `tolerance-ms` | int | yes |  | Milliseconds after which an inactive IP row is considered stale. Must be at least `1`. |
| `on-identification-failure` | any |  | `passthrough` | What to do when early bytes are definitely not valid for the configured `identifier`: `passthrough` forwards the line without IP limiting; `close` rejects it. Aliases for `passthrough`: `pass`, `pass-through`. |
| `verbose` | bool |  | `false` | Enables warning logs for rejected admissions and active payload closures. |

### SpeedLimit

`SpeedLimit` is a pass-through tunnel that rate-limits payload bytes with a token bucket. It preserves payload bytes, address and port. On a normal line, `pause` selects TCP and `drop` preserves the transport offer.

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `bytes-per-sec` | any | yes |  | Bytes per second. |
| `kilo-bytes-per-sec` | any | yes |  | Kibibytes per second, multiplied by `1024`. |
| `mega-bytes-per-sec` | any | yes |  | Mebibytes per second, multiplied by `1024 * 1024`. |
| `limit-mode` | any | yes |  | `per-line`, `per-connection`, `all-lines`, `all-connections`, `per-worker` |
| `work-mode` | any | yes |  | `pause`, `drop` |
| `token-recharge-rate` | int |  | `10` | Token refill interval in milliseconds. Must be greater than `0`. |

### UserController

`UserController` is a middle node for stream or datagram normal lines that enforces per-user limits for traffic-serving chains.

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `auth-client-node-name` | node | yes |  | Name of an existing `AuthenticationClient` node in the same config file. It must point to an `AuthenticationClient`, not to `UserController` itself. |
| `payload-mode` | string |  |  | Exactly `"stream"`, `"datagram"`, or `"dest_context->protocol"`. The last option reads TCP/UDP destination metadata once during Init. Internal creators bind a metadata resolver instead; conflicting or missing sources are rejected. |
| `verbose` | bool |  | false | Reserved for additional debug logging. |
| `sweep-interval-ms` | int |  | 1000 | How often each worker checks open managed lines for disabled, expired, removed, or over-quota users that have gone idle and are not currently sending payloads. |

## mux


### ConnectionFisherClient

`ConnectionFisherClient` is the client-side peer for `ConnectionFisherServer`. For every incoming WaterWall line, it creates several simultaneous child lines toward `next`, sends a fixed 5-byte probe on each one, and keeps the first child line that receives the expected server reply.

Pairs with: `ConnectionFisherServer`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `simultaneous-tries-perline` | int |  | `2` | Number of candidate child lines created for each incoming main line. |

### ConnectionFisherServer

`ConnectionFisherServer` is the server-side peer for `ConnectionFisherClient`. It waits for the fixed client probe, replies with the fixed server marker, and only then allows the line to become a normal forwarding stream.

Pairs with: `ConnectionFisherClient`

### ConnectionStripeClient

`ConnectionStripeClient` carries one application stream over several independent, full-duplex transport connections. `ConnectionStripeServer` joins those connections and reconstructs one ordered stream toward the destination. Upload and download are striped independently; every transport can carry data in both directions.

Pairs with: `ConnectionStripeServer`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `connections` | any |  | Required | Number of transport connections per input stream (one application or Mux parent), from `1` to `32`. |
| `receive-window-bytes` | int |  | `1048576` | Maximum unconsumed bytes advertised to the peer, from `16384` to `16777216`. |
| `max-buffered-bytes` | int |  | `4194304` | Independent byte and allocation-charge limits for the pending application FIFO and each member's frame parser, from `65536` to `67108864`. |
| `setup-timeout-ms` | int |  | `10000` | Deadline for completing the transport group setup, from `1` to `600000` milliseconds. |
| `drain-timeout-ms` | int |  | `10000` | Deadline for completing an orderly protocol close, from `1` to `600000` milliseconds. |
| `max-sessions` | int |  | `1024` | Maximum simultaneously retained sessions on each worker, from `1` to `65536`. |

### ConnectionStripeServer

`ConnectionStripeServer` joins the transport connections opened by `ConnectionStripeClient` into one ordered, full-duplex application stream. For an eight-member group, it accepts eight transports and creates exactly one line through its `next` path. Every member may carry both upload and download.

Pairs with: `ConnectionStripeClient`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `max-connections` | int |  | `32` | Largest accepted member count per application group, from `1` to `32`. This is not a total session limit. |
| `receive-window-bytes` | int |  | `1048576` | Maximum unconsumed bytes advertised to the peer, from `16384` to `16777216`. |
| `max-buffered-bytes` | int |  | `4194304` | Independent byte and allocation-charge limits for the pending application FIFO and each member's frame parser, from `65536` to `67108864`. |
| `setup-timeout-ms` | int |  | `10000` | Deadline for completing an incoming transport group, from `1` to `600000` milliseconds. |
| `drain-timeout-ms` | int |  | `10000` | Deadline for completing an orderly protocol close, from `1` to `600000` milliseconds. |
| `max-sessions` | int |  | `1024` | Maximum simultaneously retained sessions on each worker, from `1` to `65536`. |
| `max-pending-connections` | int |  | `1024` | Maximum transport lines waiting for a complete JOIN on each worker, from `1` to `65536`. |

### KeepAliveClient

`KeepAliveClient` is the client-side peer for `KeepAliveServer`. It wraps upstream payloads in a small keepalive frame format and periodically sends internal ping frames on every live line tracked by this tunnel.

Pairs with: `KeepAliveServer`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `ping-interval` | int |  | `30000` | Periodic ping interval in milliseconds. Must be at least `1`; startup fails if the value is lower. |
| `sensitive-mode` | bool |  | `false` | Enables one outstanding ping per line and closes on a missing or late pong. |
| `tolerance-ms` | int |  | `90000` | Reply deadline in milliseconds, including local Pause. Must be in `1..2147483647`. Used when sensitive mode is enabled. |

### KeepAliveServer

`KeepAliveServer` is the server-side peer for `KeepAliveClient`. It decodes upstream keepalive frames from the client side, forwards normal payloads to `next`, answers ping frames with pong frames, and wraps downstream payloads in the same frame format on the way back.

Pairs with: `KeepAliveClient`

### MuxClient

`MuxClient` multiplexes many logical WaterWall lines onto a smaller number of shared transport lines. Instead of opening one full transport connection for every child line, it opens a parent connection and packs multiple child streams into framed messages on that parent.

Pairs with: `MuxServer`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `parent-write-buffer-pause-threshold` | int |  | `134217728` (128 MiB) | Pause attached child producers when retained charge reaches this value. |
| `parent-write-buffer-resume-threshold` | int |  | `4194304` (4 MiB) | Release parent pressure at or below this charge while transport is writable. |
| `parent-write-buffer-limit` | int |  | `536870912` (512 MiB) | Maximum retained charge for each parent; equality is allowed. |
| `keepalive` | bool |  | `true` | Send probes, acknowledge replies and allow health-based replacement. `false` disables all three. |
| `ping-interval` | int |  | `15000` | Milliseconds between probes. |
| `tolerance-ms` | int |  | `45000` | Elapsed milliseconds allowed for a matching Pong, including Pause. |
| `mode` | string | yes |  | Controls when `MuxClient` stops attaching new child lines to the current parent transport line. |
| `connection-duration-ms` | int |  |  | Required when `mode` is `"timer"`. |
| `connection-capacity` | int |  |  | Required when `mode` is `"counter"`. |
| `per-worker-connections-count` | int |  |  | Required when `mode` is `"fixed-connections-count"`. |
| `max-children` | int |  | `10000` | Maximum concurrent live children on one parent. Default: `10000`. It must be positive. This live cap is separate from counter mode's cumulative `connection-capacity`. |
| `child-buffer-limit` | int |  |  | Maximum queue-capacity charge per paused child line before `MuxClient` closes that child stream. Ordinary entries charge actual capacity (including padding), the buffer header, and alignment overhead. Splice entries charge logical sbuf capacity plus sbuf/alignment overhead, including reserved padding once. |
| `child-buffer-resume-threshold` | int |  |  | Logical queued-payload low-water mark for sending `FlowResume` after the local child becomes writable. The frame is sent once the sum of queued application payload bytes falls below this value, allowing the peer to restart before the queue is completely empty. It must be greater than `0`; its configured numeric value is capped to `child-buffer-limit`. |
| `parent-buffer-limit` | int |  |  | Per-parent queue-capacity budget for incoming assembly plus all attached child queues. On reaching it, beneficial incoming compaction precedes largest-child shedding; ties prefer the oldest child. Recovery may close several children or, if pressure cannot be relieved, the affected parent. |
| `detached-buffer-limit` | int |  |  | Per-worker queue-capacity-charge limit for child queues kept after their parent transport has closed. The default depends on the global `misc.ram-profile`, as shown below. Reaching the limit aborts only the newly detached blocked child. Set to `0` to disable this aggregate bound. |
| `detached-child-limit` | int |  |  | Per-worker count limit for blocked children retained after parent loss. The default depends on the global `misc.ram-profile`, as shown below. Reaching the limit aborts only the newly detached blocked child. Set to `0` to disable this aggregate bound. |
| `log-main-line-stats` | bool |  |  | When `true`, each active parent transport line logs best-effort mux diagnostics every `5` seconds. Parent logical death suppresses normal stats execution; when the queued or timed runner is reached, the task settles as `LineDead`. Worker quiescence actively cancels pending queued or timed stats work. Neither path rearms it. |

### MuxServer

`MuxServer` is the server-side peer for `MuxClient`. It receives framed MUX traffic on one parent transport line, creates child lines when `Open` frames arrive, and forwards each child to `next` as a normal independent WaterWall line.

Pairs with: `MuxClient`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `parent-write-buffer-pause-threshold` | int |  | `134217728` (128 MiB) | Pause attached child producers when retained charge reaches this value. |
| `parent-write-buffer-resume-threshold` | int |  | `4194304` (4 MiB) | Release parent pressure at or below this charge while transport is writable. |
| `parent-write-buffer-limit` | int |  | `536870912` (512 MiB) | Maximum retained charge for each parent; equality is allowed. |
| `child-buffer-limit` | int |  | `134217728` | Maximum queue-capacity charge for one paused child. Ordinary allocation is charged; splice uses logical sbuf capacity plus sbuf/alignment overhead. Must be greater than `0`; reaching it closes the child with a MUX `Close` frame. |
| `child-buffer-resume-threshold` | int |  | `524288` | Logical queued-payload low-water mark for sending `FlowResume` after the local child becomes writable. Must be greater than `0`. Its numeric value is capped to `child-buffer-limit`. Raising it resumes the peer earlier but weakens hysteresis and may increase pause/resume cycling. |
| `parent-buffer-limit` | int |  | `536870912` | Per-parent queue-capacity budget for incoming assembly plus attached child queues. Beneficial compaction precedes largest-child/oldest-tie shedding; unrelieved pressure closes this parent. Set to `0` to disable the aggregate budget. |
| `max-children` | int |  | `10000` | Hard maximum attached live children on one parent. Must be positive and, when `max-live-children` is nonzero, no greater than that limit; historical destroyed CIDs do not count. |
| `max-live-children` | int |  | `0` | Hard maximum reserved or initialized children across this MuxServer instance, all parents, and all workers. `0` disables this aggregate count ceiling; memory pressure, per-parent limits, and the memory-snapshot fallback ceiling remain active. Draining and detached children count until their MuxServer state is destroyed. |
| `initial-child-idle-timeout-ms` | int |  | `10000` | Idle timeout after `Open` and before the first nonempty Data payload. Must be positive. |
| `active-child-idle-timeout-ms` | int |  | `300000` | Refreshing idle timeout after nonempty payload activity begins. Must be positive and at least the initial timeout. |
| `memory-high-watermark-percent` | int |  | `85` | Close memory admission at or above this host or finite-cgroup usage. Must be in `[1, 99]`. |
| `memory-low-watermark-percent` | int |  | `80` | Reopen only when every applicable usage is at or below this value and reserve headroom recovered. Must be in `[1, 99]` and lower than the high watermark. |
| `memory-reserve` | int |  | By `ram-profile` | Close admission when effective available bytes reach this reserve. Must be in `[0, INT_MAX]`; `0` disables only this byte reserve. |
| `memory-fallback-max-live-children` | int |  | By `ram-profile` | Conservative aggregate ceiling while memory sampling is unsupported, unavailable, or older than one second, including when `max-live-children` is `0`. Must be positive and, when `max-live-children` is nonzero, no greater than that limit. |
| `detached-buffer-limit` | int |  | By `ram-profile` | Per-worker queue-capacity-charge limit for blocked child queues kept after parent loss. Reaching it aborts only the newly detached blocked child. Set to `0` to disable this bound. |
| `detached-child-limit` | int |  | By `ram-profile` | Per-worker count limit for blocked children retained after parent loss. Reaching it aborts only the newly detached blocked child. Set to `0` to disable this bound. |
| `log-main-line-stats` | bool |  | `false` | When enabled, parent lines log best-effort stats every `5000` ms. Parent logical death suppresses normal execution and settles the task as `LineDead` when its queued/timed runner is reached. Worker quiescence actively cancels pending work. Neither path rearms it. |

### ReverseClient

`ReverseClient` keeps a pool of pre-opened outbound reverse connections toward a remote `ReverseServer`. When the server side needs a real connection, one of those waiting reverse links is consumed, paired with a local-facing line, and used as a tunnel back through the client-side server.

Pairs with: `ReverseServer`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `minimum-unused` | int |  | `workers * 4` | Minimum spare reverse links to keep ready per tunnel. Must be greater than `0`. |
| `reverse-secret-length` | int |  | `640` | Length of the reverse-link handshake. Must be in `1..1024`. |
| `reverse-secret` | string |  | unset | XORs the default handshake bytes with this secret, repeated over the handshake length. Must be non-empty ASCII when set. |

### ReverseServer

`ReverseServer` is the server-side peer for `ReverseClient`. It receives pre-opened reverse links from one side, receives real local/user traffic from the other side, and pairs one half from each side so traffic can flow through the reverse tunnel.

Pairs with: `ReverseClient`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `activation-min-size` | int |  | `64` | Minimum total activation size, including its four-byte header; `4..65536`. |
| `activation-max-size` | int |  | `1024` | Maximum total activation size; `4..65536`, and `min <= max`. |
| `reverse-secret-length` | int |  | `640` | Length of the reverse-link handshake. Must be in `1..1024`. |
| `reverse-secret` | string |  | unset | XORs the default expected handshake bytes with this secret, repeated over the handshake length. Must be non-empty ASCII when set. |

## packet


### FakeTcpHeaderClient

`FakeTcpHeaderClient` adds an extra TCP-looking header to an existing IPv4 packet. Its peer, FakeTcpHeaderServer, removes that header and its protocol byte to recover the original IPv4 traffic. Replies take the reverse path: the server adds both and the client removes them. The existing IPv4 header is reused, so there is exactly one IPv4 header.

Pairs with: `FakeTcpHeaderServer`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `password` | string |  | unset | Optional nonempty shared secret; creates an internal packet Encryption helper. See Optional Payload Encryption. |
| `server-port` | int |  | `40000` | Fake TCP server port. Integer `1..65535`. |
| `client-port` | int |  | unset | Use exactly one fake TCP client port. Integer `1..65535`; mutually exclusive with `client-port-range`. |
| `client-port-range` | array |  | `[40001, 40016]` when neither client setting is supplied | Inclusive `[first, last]` range of integer ports `1..65535`, in ascending order, containing `1..1024` ports. |
| `increment-sequence` | bool |  | `true` | Advance the selected port's sequence by fake TCP payload length, plus one for each chosen SYN or FIN bit. Boolean only. Set `false` to use a fixed sequence. |
| `sequence` | string |  | `"random_port"` | Starting value: an integer `0..4294967295`, `"random_node"` for one random start shared by all client ports, or `"random_port"` for an independent random start per port. See Sequence Progression. |
| `acknowledgment` | int |  | `0` | An integer `0..4294967295`, `"random_node"`, `"random_port"`, or `"random_packet"`. Never derived from received packets. See Acknowledgment Modes. |
| `increment-acknowledgment` | bool |  | `false` | Advance the selected client port's ACK by one per successfully encoded packet. Boolean only; incompatible with `"acknowledgment": "random_packet"`. |
| `flags` | array |  | `[{"ack": true, "psh": true}]` | Ordered script of `1..32` flag objects, tracked per client port; repeats the last entry. See Outgoing Flag Script. |
| `window` | int |  | `65535` | Fake TCP window. Integer `0..65535`. |
| `urgent-pointer` | int |  | `0` | Fake TCP urgent pointer. Integer `0..65535`. |
| `options` | string |  | `""` | Hexadecimal fake TCP options, `0..40` bytes in multiples of 4, emitted verbatim. Include any NOP/EOL padding. |

### FakeTcpHeaderServer

`FakeTcpHeaderServer` receives packets with an extra TCP-looking header from FakeTcpHeaderClient. It removes that header and protocol byte to recover the original IPv4 traffic. For replies, it adds both again so the client can remove them. The existing IPv4 header is reused; there is exactly one IPv4 header.

Pairs with: `FakeTcpHeaderClient`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `password` | string |  | unset | Optional nonempty shared secret; creates an internal packet Encryption helper. See Optional Payload Encryption. |
| `server-port` | int |  | `40000` | Fake TCP server port, integer `1..65535`. |
| `client-port` | int |  | unset | Use exactly one fake TCP client port. Integer `1..65535`; mutually exclusive with `client-port-range`. |
| `client-port-range` | array |  | `[40001, 40016]` when neither client setting is supplied | Inclusive `[first, last]` range of integer ports `1..65535`, in ascending order, containing `1..1024` ports. |
| `increment-sequence` | bool |  | `true` | Advance the selected port's sequence by fake TCP payload length, plus one for each chosen SYN or FIN bit. Boolean only. Set `false` to use a fixed sequence. |
| `sequence` | string |  | `"random_port"` | Starting value: an integer `0..4294967295`, `"random_node"` for one random start shared by all client ports, or `"random_port"` for an independent random start per port. See Sequence Progression. |
| `acknowledgment` | int |  | `0` | An integer `0..4294967295`, `"random_node"`, `"random_port"`, or `"random_packet"`. Never derived from received packets. See Acknowledgment Modes. |
| `increment-acknowledgment` | bool |  | `false` | Advance the selected client port's ACK by one per successfully encoded packet. Boolean only; incompatible with `"acknowledgment": "random_packet"`. |
| `flags` | array |  | `[{"ack": true, "psh": true}]` | Ordered script of `1..32` flag objects, tracked per client port; repeats the last entry. See Outgoing Flag Script. |
| `window` | int |  | `65535` | Fake TCP window, integer `0..65535`. |
| `urgent-pointer` | int |  | `0` | Fake TCP urgent pointer, integer `0..65535`. |
| `options` | string |  | `""` | Verbatim hexadecimal fake TCP options: `0..40` bytes, in four-byte groups. |

### JunkDatagramSender

`JunkDatagramSender` is a composable middle tunnel that injects generated UDP-like datagram payloads before early upstream payloads on each line.

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `packet-count-perline-min` | int |  | `1` | Minimum number of junk payloads generated for each trigger. Negative values are clamped to `0`. |
| `packet-count-perline-max` | int |  | `1` | Maximum number of junk payloads generated for each trigger. Negative values are clamped to `0`; values above `256` are clamped to `256`. If lower than the minimum, it is clamped up to the minimum. |
| `resend-again-times` | int |  | `1` | Number of upstream payload callbacks that trigger junk sending on each line. `0` disables junk sending. Negative values are clamped to `0`; values above `256` are clamped to `256`. |
| `selected-protocols` | array |  | all implemented protocols | Protocol generators eligible for random selection. If omitted, all implemented generators are used. An empty array is accepted but makes the node pass traffic through without junk. |
| `keep-sending-max-ms` | int |  | `0` | `0` disables delayed duplicate sends. When greater than `0`, each generated junk payload is duplicated once and scheduled with a random delay from `1` to this value in milliseconds. Negative values disable delayed sends. |

### PacketCounter

`PacketCounter` is an endpoint IPv4 packet counter. It groups packets by source IP and selected protocol number, then writes a file report with per-IP totals, per-protocol counts, loss, and a text histogram.

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `expected-packets-per-ip` | int |  |  |  |
| `output-file` | string |  |  |  |
| `report-after-ms` | int |  |  |  |

### PacketGenerator

`PacketGenerator` is a layer-3 IPv4 packet generator. It pre-builds packets at startup and sends them across the worker packet lines during the configured duration.

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `dest-ipv4` | string |  |  |  |
| `protocol-number` | string |  |  |  |
| `packets-per-ip` | int |  |  |  |
| `duration-ms` | int |  |  |  |

## proxy


### HttpProxyClient

`HttpProxyClient` connects through an upstream HTTP/1.1 proxy. It is a Layer 4 middle node with two modes:

Pairs with: `HttpProxyServer`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `mode` | string |  | `"connect"` | `"connect"` or `"http"`. |
| `target-address` | string |  | Required | Origin IPv4, IPv6, domain, or exactly `"dest_context->address"`; 1–255 bytes. |
| `dns-behaviour` | object |  | Local resolution disabled | Origin lookup, address selection and DNS transport; enabled resolution requires CONNECT. |
| `port` | int |  | Required | Origin integer port 1–65535, or exactly `"dest_context->port"`. |
| `username` | string |  | Absent | Optional pair for preemptive Basic proxy authentication. Both must be supplied together. |
| `password` | string |  | Absent | Optional pair for preemptive Basic proxy authentication. Both must be supplied together. |
| `headers` | object |  | `{}` | Additional string-valued request headers, in either mode. |
| `verbose` | bool |  | `false` | Boolean; extra diagnostics without credentials or complete headers. |
| `method` | string |  | `"POST"` | `GET`, `HEAD`, `POST`, `PUT`, `PATCH`, `DELETE`, or `OPTIONS`. |
| `path` | string |  | `"/"` | Escaped origin path and optional query, starting with `/`. |
| `body-mode` | string |  | `"chunked"` | `"none"`, `"fixed"`, or `"chunked"`; HEAD requires `"none"`. |
| `content-length` | int | yes | Absent | Required only for `"fixed"`; integer 0–9007199254740991. |
| `max-header-bytes` | int |  | `32768` | Integer 1024–65536; limits each response header block and the complete generated request header. |
| `header-timeout-ms` | int |  | `15000` | Deadline from the first byte of each incomplete response header block. |
| `connect-response-timeout-ms` | int |  | `30000` | CONNECT only: deadline from request-header handoff until final success. |
| `idle-timeout-ms` | int |  | `300000` | No-byte-progress deadline, starting at Init and refreshed by payload progress. |
| `resolve` | bool | yes |  | Required boolean: `true` allows lookup of unresolved hostnames; `false` disables local lookup. |
| `strategy` | object |  |  | `core-settings`, `accept-dns-returned-order`, `prefer-ipv4`, `prefer-ipv6`, `only-ipv4`, or `only-ipv6`; omission uses this consumer's default address preference. |
| `servers` | array |  |  | 1–32 numeric IP, IP:port or [IPv6]:port endpoints; required for direct/chain and rejected for native. |
| `dns-next` | node |  |  | Nonempty DNS-entry name for chain only. |

### HttpProxyServer

`HttpProxyServer` accepts HTTP/1.0 and HTTP/1.1 forward-proxy requests and CONNECT tunnels. It is a platform-independent L4 middle node.

Pairs with: `HttpProxyClient`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `no-auth` | bool |  | false; set true for unauthenticated access, omitting both other selectors |  |
| `users` | array |  | Nonempty array of `{ "username": "...", "password": "..." }`; unlimited, untracked access (warning below) |  |
| `auth-client-node-name` | node |  | Existing AuthenticationClient for tracked accounts; exclusive with users and no-auth true |  |
| `fallback-node-name` | node |  | Optional nonempty name of a distinct L4 service; first-request authentication failure only; receives original credential bytes |  |
| `sweep-interval-ms` | int |  | 1000; tracked-mode UserController enforcement interval |  |
| `max-header-bytes` | int |  | 32768; 1024–65536, per request/response header block |  |
| `max-pending-bytes` | int |  | 262144; 65536–1048576, at least the header limit |  |
| `header-timeout-ms` | int |  | 15000; deadline from the first byte of an active incomplete header |  |
| `connect-timeout-ms` | int |  | 30000; child Init through genuine Est, including routing/resolution |  |
| `idle-timeout-ms` | int |  | 300000; no-progress deadline for idle clients, responses, bodies, and relay |  |
| `verbose` | bool |  | false; credentials and complete untrusted headers are never logged |  |

### Socks5Client

`Socks5Client` is a stream middle tunnel that speaks the client side of the SOCKS5 protocol. It connects to the next transport as a SOCKS proxy connection, negotiates the SOCKS5 method, optionally authenticates with username/password, and then sends either a `CONNECT` or `UDP ASSOCIATE` request for the configured final target.

Pairs with: `Socks5Server`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `address` | string | yes |  | Final SOCKS destination address. Use a literal IP, a domain name of 1 to 255 bytes, `dest_context->address`, or `line->dest_ctx->address`. Longer domain names are rejected during node creation. |
| `target-address` | string | yes |  | Final SOCKS destination address. Use a literal IP, a domain name of 1 to 255 bytes, `dest_context->address`, or `line->dest_ctx->address`. Longer domain names are rejected during node creation. |
| `target` | string | yes |  | Final SOCKS destination address. Use a literal IP, a domain name of 1 to 255 bytes, `dest_context->address`, or `line->dest_ctx->address`. Longer domain names are rejected during node creation. |
| `port` | any | yes |  | Final SOCKS destination port. Use a number from `1` to `65535`, `dest_context->port`, or `line->dest_ctx->port`. |
| `protocol` | string |  | `tcp` | SOCKS command source. Supports `tcp`, `connect`, `udp`, `udp-associate`, `dest_context->protocol`, and `line->dest_ctx->protocol`. |
| `proto` | any |  | `tcp` | SOCKS command source. Supports `tcp`, `connect`, `udp`, `udp-associate`, `dest_context->protocol`, and `line->dest_ctx->protocol`. |
| `user` | string |  | unset | SOCKS5 username. Must be provided together with `pass`/`password`. |
| `username` | string |  | unset | SOCKS5 username. Must be provided together with `pass`/`password`. |
| `pass` | string |  | unset | SOCKS5 password. Must be provided together with `user`/`username`. |
| `password` | string |  | unset | SOCKS5 password. Must be provided together with `user`/`username`. |
| `dns-behaviour` | object |  | Local resolution disabled | Local lookup, address selection and DNS transport; see DNS behaviour below. |
| `verbose` | bool |  | `false` | Enables extra debug logging. |
| `resolve` | bool | yes |  | Required boolean: `true` allows lookup of unresolved hostnames; `false` disables local lookup. |
| `mode` | string |  |  | `native` (default when enabled), `direct`, or `chain`. |
| `strategy` | object |  |  | `core-settings`, `accept-dns-returned-order`, `prefer-ipv4`, `prefer-ipv6`, `only-ipv4`, or `only-ipv6`; omission uses this consumer's default address preference. |
| `servers` | array |  |  | 1–32 numeric IP, IP:port or [IPv6]:port endpoints; required for direct/chain and rejected for native. |
| `dns-next` | node |  |  | Nonempty DNS-entry name for chain only. |

### Socks5Server

`Socks5Server` is the server side of SOCKS5 inside a Waterwall chain. It accepts SOCKS5 control traffic from the previous node, performs method negotiation, authenticates through an existing `AuthenticationClient` node or explicit `no-auth`, and then maps SOCKS5 requests into Waterwall traffic.

Pairs with: `Socks5Client`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `auth-client-node-name` | node | yes |  | Required unless `no-auth` is explicitly `true`. Must point to an existing `AuthenticationClient` node and must not point back to the same `Socks5Server`. |
| `no-auth` | bool | yes |  | Required only when no authentication client is configured. Must be `true` to enable no-auth mode. |
| `ipv4` | string | yes |  | Required when `udp` is enabled. Reachable IPv4 address returned in `BND.ADDR` of the `UDP ASSOCIATE` reply; this is not the listener bind address. |
| `udp-ipv4` | string | yes |  | Required when `udp` is enabled. Reachable IPv4 address returned in `BND.ADDR` of the `UDP ASSOCIATE` reply; this is not the listener bind address. |
| `connect` | bool |  | `true` | Enables SOCKS5 `CONNECT`. |
| `udp` | bool |  | `false` | Enables SOCKS5 `UDP ASSOCIATE` and UDP datagram handling. |
| `verbose` | bool |  | `false` | Enables extra logging, including authentication rejection reasons. |
| `sweep-interval-ms` | int |  | `1000` | Forwarded to the internal `UserController` in authenticated mode. |

### TrojanClient

`TrojanClient` is the client-side Trojan protocol tunnel for WaterWall. It writes the standard Trojan password hash, request command, and destination header, then forwards application traffic through the next stream-facing node.

Pairs with: `TrojanServer`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `protocol` | string |  | `"tcp"` | Selects Trojan command. Also accepts `proto`. |
| `first-payload-timeout-ms` | int |  | `400` | Integer milliseconds in 0..4,294,967,295; zero disables deliberate waiting. |
| `verbose` | bool |  | `false` | Enables extra tunnel logging. |
| `dns-behaviour` | object |  | Local resolution disabled | Local lookup, address selection and DNS transport; see DNS behaviour below. |
| `resolve` | bool | yes |  | Required boolean: `true` allows lookup of unresolved hostnames; `false` disables local lookup. |
| `mode` | string |  |  | `native` (default when enabled), `direct`, or `chain`. |
| `strategy` | object |  |  | `core-settings`, `accept-dns-returned-order`, `prefer-ipv4`, `prefer-ipv6`, `only-ipv4`, or `only-ipv6`; omission uses this consumer's default address preference. |
| `servers` | array |  |  | 1–32 numeric IP, IP:port or [IPv6]:port endpoints; required for direct/chain and rejected for native. |
| `dns-next` | node |  |  | Nonempty DNS-entry name for chain only. |

### TrojanServer

`TrojanServer` is the server-side Trojan protocol tunnel for WaterWall. It parses a Trojan byte stream from the previous node, authenticates the standard SHA224 password hash, extracts the requested TCP or UDP destination, and forwards accepted traffic to its configured `next` node.

Pairs with: `TrojanClient`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `password` | string |  |  | One raw Trojan password. |
| `pass` | string |  |  | Alias for `password`. Use either `password` or `pass`, not both. |
| `passwords` | array |  |  | Multiple raw Trojan passwords. |
| `users` | array |  |  | Password strings or objects with `password` or `pass`. Objects can include `username`. |
| `clients` | array |  |  | Alias for `users`. Use either `users` or `clients`, not both. |
| `connect` | bool |  | `true` | Enables Trojan TCP `CONNECT`, command `0x01`. |
| `udp` | bool |  | `true` | Enables Trojan UDP `ASSOCIATE`, command `0x03`. |
| `verbose` | bool |  | `false` | Enables focused authentication diagnostics. |
| `fallback-node-name` | node |  | not set | Fallback branch for unauthenticated invalid probes. Aliases: `fallback-node`, `fallback`. |
| `fallback-intentional-delay-ms` | int |  | `7` | Delay for upstream payloads sent to fallback. Nonzero delay uses configured jitter. At `0`, accepted input forwards synchronously, including completion under Pause; branch Init and reentry preserve FIFO. Must not be negative. |
| `fallback-intentional-delay-jitter-ms` | int |  | `1` | Random jitter around delayed fallback payload scheduling. Ignored when delay is `0`. Must not be negative. |
| `sweep-interval-ms` | int |  | `1000` | Optional setting forwarded to the internally created `UserController` in database mode. |

### VlessClient

`VlessClient` is the client-side plain VLESS v0 tunnel for WaterWall. It writes a VLESS request header with a configured UUID and target destination, then carries TCP stream data or UDP datagrams through the next stream-facing node.

Pairs with: `VlessServer`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `protocol` | string |  | `"tcp"` | Selects VLESS command. Also accepts `proto`. |
| `first-payload-timeout-ms` | int |  | `400` | Integer milliseconds in 0..4,294,967,295; zero disables deliberate waiting. |
| `verbose` | bool |  | `false` | Enables extra tunnel logging. |
| `dns-behaviour` | object |  | Local resolution disabled | Local lookup, address selection and DNS transport; see DNS behaviour below. |
| `resolve` | bool | yes |  | Required boolean: `true` allows lookup of unresolved hostnames; `false` disables local lookup. |
| `mode` | string |  |  | `native` (default when enabled), `direct`, or `chain`. |
| `strategy` | object |  |  | `core-settings`, `accept-dns-returned-order`, `prefer-ipv4`, `prefer-ipv6`, `only-ipv4`, or `only-ipv6`; omission uses this consumer's default address preference. |
| `servers` | array |  |  | 1–32 numeric IP, IP:port or [IPv6]:port endpoints; required for direct/chain and rejected for native. |
| `dns-next` | node |  |  | Nonempty DNS-entry name for chain only. |

### VlessServer

`VlessServer` is the server-side plain VLESS v0 tunnel for WaterWall. It parses the VLESS request header from the previous stream-facing node, authenticates the 16-byte raw UUID, extracts the requested TCP or UDP destination, and forwards accepted traffic to its configured `next` node.

Pairs with: `VlessClient`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `uuid` | string |  |  | One UUID. |
| `id` | string |  |  | Alias for `uuid`. Use either `uuid` or `id`, not both. |
| `uuids` | array |  |  | Multiple UUIDs. |
| `users` | array |  |  | UUID strings or objects with one of `uuid`, `id`, or `user-id`. Objects can include `username`. |
| `clients` | array |  |  | Alias for `users`. Use either `users` or `clients`, not both. |
| `connect` | bool |  | `true` | Enables VLESS TCP command `0x01`. |
| `udp` | bool |  | `true` | Enables VLESS UDP command `0x02`. |
| `verbose` | bool |  | `false` | Enables extra rejection and diagnostic logging. |
| `fallback-node-name` | node |  | not set | Fallback branch for unauthenticated invalid probes. Aliases: `fallback-node`, `fallback`. |
| `fallback-intentional-delay-ms` | int |  | `7` | Delay for upstream payloads sent to fallback. Nonzero delay uses configured jitter. At `0`, an active fallback with no older FIFO batch or scheduled drain forwards inline; independently retained bytes remain FIFO and their scheduled drain runs when due without waiting for Resume. |
| `fallback-intentional-delay-jitter-ms` | int |  | `1` | Random jitter around delayed fallback payload scheduling. Ignored when delay is `0`. |

### VmessClient

`VmessClient` sends modern VMess AEAD requests using one configured UUID or short string ID. It carries TCP streams or fixed-destination UDP datagrams over a byte-stream transport. The default body security is `aes-128-gcm`. IPv4, IPv6 and domain destinations are supported.

Pairs with: `VmessServer`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `uuid` | string |  | Required | Dashed/compact hexadecimal UUID, or an exact UTF-8 string of 1..30 bytes mapped to UUIDv5 with the nil namespace. |
| `id` | string |  | Required | Dashed/compact hexadecimal UUID, or an exact UTF-8 string of 1..30 bytes mapped to UUIDv5 with the nil namespace. |
| `user-id` | string |  | Required | Dashed/compact hexadecimal UUID, or an exact UTF-8 string of 1..30 bytes mapped to UUIDv5 with the nil namespace. |
| `target-address` | string |  | Required | Literal host/IP, `dest_context->address`, or `line->dest_ctx->address`. Domains contain 1..255 non-NUL bytes. |
| `address` | string |  | Required | Literal host/IP, `dest_context->address`, or `line->dest_ctx->address`. Domains contain 1..255 non-NUL bytes. |
| `target` | string |  | Required | Literal host/IP, `dest_context->address`, or `line->dest_ctx->address`. Domains contain 1..255 non-NUL bytes. |
| `port` | int |  | Required | Integer 1..65535, `dest_context->port`, or `line->dest_ctx->port`. |
| `protocol` | string |  | `tcp` | `tcp`/`connect`, `udp`/`udp-associate`, `dest_context->protocol`, or `line->dest_ctx->protocol`. |
| `proto` | any |  | `tcp` | `tcp`/`connect`, `udp`/`udp-associate`, `dest_context->protocol`, or `line->dest_ctx->protocol`. |
| `dns-behaviour` | object |  | Local resolution disabled | Local lookup, address selection and DNS transport; see DNS behaviour below. |
| `first-payload-timeout-ms` | int |  | `400` | Integer 0..4294967295. Zero sends an idle request as soon as the next `Init` has returned on a live line and flow control permits. |
| `security` | any |  | `aes-128-gcm` | `aes-128-gcm`, `chacha20-poly1305`, `auto`, `none`, or `zero`. |
| `chunk-masking` | any |  | Mode-dependent | Boolean; true except for `zero`. |
| `global-padding` | any |  | Mode-dependent | Boolean; true for encrypted modes, false for `none` and `zero`. |
| `authenticated-length` | bool |  | `false` | Boolean; encrypted modes only. |
| `encrypted-counter-policy` | any |  | `wrap` | `wrap` or `strict`; local policy for each encrypted direction. |
| `send-termination` | bool |  | `true` | Boolean; send the optional final empty framed record on local close. |
| `packet-encoding` | any |  | `none` | `none` or `packetaddr`; packetaddr applies only to UDP. |
| `verbose` | bool |  | `false` | Reason-coded diagnostics, sampled at most once per second per node, without credentials, keys or plaintext. |
| `resolve` | bool | yes |  | Required boolean: `true` allows lookup of unresolved hostnames; `false` disables local lookup. |
| `mode` | string |  |  | `native` (default when enabled), `direct`, or `chain`. |
| `strategy` | object |  |  | `core-settings`, `accept-dns-returned-order`, `prefer-ipv4`, `prefer-ipv6`, `only-ipv4`, or `only-ipv6`; omission uses this consumer's default address preference. |
| `servers` | array |  |  | 1–32 numeric IP, IP:port or [IPv6]:port endpoints; required for direct/chain and rejected for native. |
| `dns-next` | node |  |  | Nonempty DNS-entry name for chain only. |

### VmessServer

`VmessServer` accepts VMess AEAD requests, authenticates a UUID-backed account, decodes TCP, fixed-destination UDP or packetaddr UDP traffic, and forwards it to `next`. It implements the server protocol independently of its transport. Put `TlsServer` or `HttpServer` before it when TLS or WebSocket transport is wanted.

Pairs with: `VmessClient`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `uuid` | string |  | None | One local UUID or short ID; select one alias. |
| `id` | string |  | None | One local UUID or short ID; select one alias. |
| `user-id` | string |  | None | One local UUID or short ID; select one alias. |
| `uuids` | array |  | None | Array of local UUID/short-ID strings or user objects. |
| `users` | array |  | None | Array of local UUID/short-ID strings or user objects; use either spelling. |
| `clients` | array |  | None | Array of local UUID/short-ID strings or user objects; use either spelling. |
| `auth-client-node-name` | node |  | None | AuthenticationClient dependency; excludes all local-user settings. |
| `connect` | bool |  | `true` | Permit TCP requests. |
| `udp` | bool |  | `true` | Permit framed UDP requests. At least one request command must be enabled. |
| `handshake-timeout-ms` | int |  | `10000` | Absolute request-handshake deadline; incoming bytes do not extend it. |
| `auth-max-pending` | int |  | `4096` | Maximum pending authentication jobs for this node. |
| `auth-pending-max-bytes` | int |  | `67108864` | Shared pending-authentication logical input-byte budget. |
| `auth-cache-max-bytes` | int |  | `67108864` | Credential/authentication-cache storage budget in bytes. |
| `replay-max-entries` | int |  | `262144` | Maximum live entries in each of the node's AuthID and session replay tables. |
| `fallback-node-name` | node |  | None | Optional branch for eligible unauthenticated traffic. |
| `fallback-intentional-delay-ms` | int |  | `7` | Delay before fallback replay; `0` disables the intentional delay. |
| `fallback-intentional-delay-jitter-ms` | int |  | `1` | Additional fallback delay jitter; ignored when delay is zero. |
| `encrypted-counter-policy` | any |  | `wrap` | `wrap` or `strict`, independently applied per encrypted direction. |
| `allowed-security` | any |  | All four modes | Nonempty unique array of `aes-128-gcm`, `chacha20-poly1305`, `none`, `zero`. UDP-only with only zero fails construction. |
| `send-termination` | bool |  | `true` | Send optional outgoing framed EOF toward an open wire side. |
| `packetaddr` | bool |  | `true` | Accept authenticated packetaddr UDP; `udp: false` rejects every UDP form. |
| `packetaddr-max-destinations` | int |  | `64` | Integer `1..1024`; maximum live backends per packetaddr carrier. |
| `verbose` | bool |  | `false` | Reason-coded diagnostics limited to one message per node per second, without credentials or destination labels. |

### WireGuardClient

`WireGuardClient` accepts inner IP packets from `prev` and exchanges encrypted WireGuard datagrams with one configured server peer on `next`. Decrypted return packets go back toward `prev`.

Pairs with: `WireGuardServer`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `privatekey` | string | yes |  | Client's WireGuard private key. |
| `peers` | array | yes |  | Array containing exactly one peer object. |
| `mtu` | int |  |  | Inner IP size in bytes up to which WireGuard may add padding. Integer from 68 to 65535. Defaults to the smaller of core `misc.mtu` and 1420. |

### WireGuardServer

/ / `packet` / `connection` / / --- / --- / --- / / Use case / Deliver inner IP packets to a TUN interface or another L3 node. / Open outbound TCP connections and UDP associations for authenticated accounts. / / Peer configuration / One or more static peers with non-overlapping allowed ranges. A preshared key is optional. / A named `AuthenticationClient` supplies accounts. Static peers and preshared keys are rejected. / / Inner traffic / Raw IP packets. The example uses IPv4 with `TunDevice`. / Unfragmented IPv4 TCP and UDP. IPv6, ICMP and fragment reassembly are unsupported. / / Host networking / The OS handles routes, forwarding and any required NAT when a TUN interface is used. / An outbound adapter opens sockets for each flow. The server needs no TUN interface or NAT for this path. /

Pairs with: `WireGuardClient`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `mode` | string | yes |  | Both — Required. Use `"packet"` or `"connection"`. |
| `privatekey` | string | yes |  | Both — Required local WireGuard private key. |
| `peers` | array | yes |  | Packet — Required nonempty array of static peers. Omit in connection mode. |
| `auth-client-node-name` | node | yes |  | Connection — Required name of the `AuthenticationClient` node. Omit in packet mode. |
| `max-unauthenticated-ingress` | any |  |  | Both — Maximum live UDP endpoints awaiting peer authentication. Range 1–2147483647, default 1024. |
| `max-pending-rekey-bytes` | int |  |  | Both — Total allocated bytes the server can retain for packets awaiting new keys. Range 0–4294967295, default 4194304 (4 MiB). Set to 0 to disable retention. |
| `udp-idle-timeout-ms` | int |  |  | Connection — Idle timeout for an inner UDP association. Range 1–4294967295 ms, default 300000 ms. |
| `mtu` | int |  |  | Both — Inner IP size in bytes up to which WireGuard may add padding. Integer from 68 to 65535. Defaults to the smaller of core `misc.mtu` and 1420. |
| `max-pending-bytes` | int |  |  | Connection — See the PacketsToConnection settings. |

## routing


### DomainResolver

`DomainResolver` resolves an application's destination hostname before passing the connection to the next node. Choose `native`, `direct`, or `chain` to control how that resolver sends DNS queries.

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `resolve` | bool |  | `true` | Enable lookup; false passes through without lookup and rejects all other DNS policy fields. |
| `mode` | string |  | `native` | One of `native`, `direct`, or `chain`. |
| `strategy` | object |  | `core-settings` | How to choose an address from the DNS results. |
| `verbose` | bool |  | `false` | Log the start of a lookup at the DNS debug level. Resolved-address logs use the normal DNS logger. |
| `servers` | array | yes | — | Required in `direct` and `chain`; rejected in `native`. |
| `dns-next` | node |  | Node `next` in `chain` | Optional nonempty DNS-entry override for `chain`; rejected in the other modes. |

### HintConnectionIN

Use the exact `type` value `HintConnectionIN` and choose a unique `name` for the node. The hint must be the chain head, so no other node may point to it. Its `next` must name an existing node that accepts the required layer. Its position in the `nodes` array is immaterial. Omit `settings` or supply an empty object. Marks the head of a chain for layer 4 connection lines; it is only used to check the chain structure and does not create traffic itself.

### HintPacketIN

Use the exact `type` value `HintPacketIN` and choose a unique `name` for the node. The hint must be the chain head, so no other node may point to it. Its `next` must name an existing node that accepts the required layer. Its position in the `nodes` array is immaterial. Omit `settings` or supply an empty object. Marks the head of a chain for layer 3 packets; it is only used to check the chain structure and does not create traffic itself.

### Router

`Router` is WaterWall's rule-based branch selector for connection-oriented traffic. It sits in the middle of a chain, evaluates ordered rules, and sends each TCP or UDP connection to one selected branch. The first matching rule wins; if none matches, the connection follows `next`. Some rules use information already available when the connection arrives. Others inspect the first application bytes before choosing a branch.

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `rules` | array |  | unset | Ordered list of routing rules. Missing means all traffic uses `next`. An empty array is invalid. |
| `sniffing` | array |  | unset | Domain-sniffing modes. Supported values: `"http1"`, `"http2"`, `"http"`, `"tls"`, `"quic"`, `"http3"`. |
| `sniff-even-if-domain-is-already-provided` | bool |  | `false` | When `false`, Router skips Host/:authority/SNI domain sniffing for destinations that already have `dest_ctx.domain`. If `true`, sniffing may replace an existing destination domain. Use carefully. |
| `dns-behaviour` | object |  | Resolution disabled | Optional DNS resolution before routing. Needed when a destination is an unresolved hostname and rules require its IP. |
| `geoip-db-path` | string | yes | unset | Required if a rule uses `geoip:<cc>` or `!geoip:<cc>` in `source-ips` or `destination-ip`. |
| `geosite-db-path` | string | yes | unset | Required only if a rule uses `geosite:<list>` in `destination-domain`. |
| `resolve` | bool |  | Required in the object | `true` enables resolution when needed; `false` disables this Router's lookups. |
| `mode` | string |  | `native` | `native`, `direct`, or `chain`, as explained below. |
| `strategy` | object |  | `core-settings` | Use the core address preference, or choose `accept-dns-returned-order`, `prefer-ipv4`, `prefer-ipv6`, `only-ipv4`, or `only-ipv6`. This does not choose the DNS transport. |
| `servers` | array | yes | Unset | Required for `direct` and `chain`; not allowed for `native`. Accepts 1–32 numeric IP, IP:port or [IPv6]:port endpoints. The default port is 53. |
| `dns-next` | node |  | This Router's rules in `chain` mode | Optional separate DNS-entry node name; only allowed for `chain`. Omit it to use this Router's existing branches. |
| `target` | string |  |  |  |

### SniffRouter

`SniffRouter` is primarily a simple, convenient layer-4 routing node for common domain-sniffing setups. It waits for the first upstream payload of a connection, sniffs visible bytes, and sends that whole connection to the first matching route.

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `routes` | array |  | unset | Ordered list of sniff routes. If present, it must be a non-empty array. |
| `domains` | any | yes |  |  |
| `domain` | string |  |  |  |
| `detection` | any |  |  |  |
| `target` | string |  |  |  |
| `reverse-secret-length` | int |  | `640` | Private handshake length. Must be in `1..1024`. |
| `reverse-secret` | string |  | unset | XOR secret used to derive the private handshake signature. Must match both peer nodes. |
| `next` | string |  |  |  |

## security


### EncryptionClient

Normal lines carry a byte stream or complete datagrams. Set `packet-mode: true` for complete IPv4 TCP/UDP packets. That profile encrypts only the transport payload and uses its own wire format.

Pairs with: `EncryptionServer`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `password` | string | yes |  | Shared secret used to derive the AEAD key. On normal lines with more than one KDF iteration, it must be at most 32 bytes. Must match `EncryptionServer`. |
| `packet-mode` | bool |  | `false` | Select complete IPv4 TCP/UDP payload encryption, described below. |
| `algorithm` | string |  | `chacha20-poly1305` on normal lines, `xchacha20-poly1305` in packet mode | AEAD algorithm. `method` is accepted as a compatibility alias when `algorithm` is absent. |
| `salt` | string |  | `waterwall-encryption` | Salt input of at most 32 bytes in either mode. Must match `EncryptionServer`. |
| `kdf-iterations` | int |  | `12000` | Key derivation rounds. Must be in range `1` through `1000000`. |
| `max-frame-size` | int |  | `16356` | Maximum plaintext bytes per encrypted record. Must be in range `1` through `16356`. |

### EncryptionServer

Normal lines carry a byte stream or complete datagrams. Set `packet-mode: true` for complete IPv4 TCP/UDP packets. That profile encrypts only the transport payload and uses its own wire format.

Pairs with: `EncryptionClient`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `password` | string | yes |  | Shared secret used to derive the AEAD key. On normal lines with more than one KDF iteration, it must be at most 32 bytes. Must match `EncryptionClient`. |
| `packet-mode` | bool |  | `false` | Select complete IPv4 TCP/UDP payload encryption, described below. |
| `algorithm` | string |  | `chacha20-poly1305` on normal lines, `xchacha20-poly1305` in packet mode | AEAD algorithm. `method` is accepted as a compatibility alias when `algorithm` is absent. |
| `salt` | string |  | `waterwall-encryption` | Salt input of at most 32 bytes in either mode. Must match `EncryptionClient`. |
| `kdf-iterations` | int |  | `12000` | Key derivation rounds. Must be in range `1` through `1000000`. |
| `max-frame-size` | int |  | `16356` | Maximum plaintext bytes per encrypted record. Must be in range `1` through `16356`. |

### ObfuscatorClient

`ObfuscatorClient` applies a reversible payload transform before traffic moves toward the transport side. In the current implementation, the only supported method is XOR.

Pairs with: `ObfuscatorServer`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `method` | string | yes |  | Must be `"xor"` in the current implementation. |
| `xor_key` | int | yes |  | XOR key. The value is stored as one byte, so values outside `0..255` are converted to `uint8_t`. |
| `skip` | string |  | `"none"` | Leading packet headers to leave clear before XOR. Accepted values are `"none"`, `"ipv4"`, and `"transport"`. |
| `tls_record_header` | bool |  | `false` | Adds/removes a 5-byte TLS-like application-data record header on the transport-facing payload. |
| `tls_header` | bool |  | unset | Deprecated compatibility alias for `tls_record_header`. If present, it is accepted and a warning is logged. |

### ObfuscatorServer

`ObfuscatorServer` is the server-side peer for `ObfuscatorClient`. It uses the same reversible payload transform and must be configured with the same method, key, and header options.

Pairs with: `ObfuscatorClient`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `method` | string | yes |  | Must be `"xor"` in the current implementation. |
| `xor_key` | int | yes |  | XOR key. The value is stored as one byte, so values outside `0..255` are converted to `uint8_t`. |
| `skip` | string |  | `"none"` | Leading packet headers to leave clear before XOR. Accepted values are `"none"`, `"ipv4"`, and `"transport"`. |
| `tls_record_header` | bool |  | `false` | Adds/removes a 5-byte TLS-like application-data record header on the transport-facing payload. |
| `tls_header` | bool |  | unset | Deprecated compatibility alias for `tls_record_header`. If present, it is accepted and a warning is logged. |

### RealityClient

`RealityClient` is the client-side Reality v2 tunnel. It starts each line with a real client TLS handshake through an internal `TlsClient`, derives fresh directional session material from that handshake, and takes over the established raw connection. TLS 1.3 first completes an authenticated request/ack/confirm handoff; TLS 1.2 retains its immediate profile-aware takeover.

Pairs with: `RealityServer`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `sni` | string | yes | required | Required by the internal `TlsClient`; this is the visitor TLS server name. |
| `password` | string | yes | required | Shared Reality secret containing 1 through 32 UTF-8 bytes. Must match the server. |
| `verify` | bool |  | `true` | Boolean certificate verification setting passed to the internal `TlsClient`. |
| `ech-sni-trick` | string |  | unset | Optional non-empty string passed to the internal `TlsClient`. |
| `x25519mlkem768` | bool |  | `true` | Boolean that enables or disables the hybrid TLS group in the internal `TlsClient`. |
| `verbose` | bool |  | `false` | Boolean that enables extra internal TLS state logging. |
| `algorithm` | string |  | `chacha20-poly1305` | AEAD algorithm. Accepts `chacha20-poly1305`, `chacha20poly1305`, `aes-gcm`, `aes-256-gcm`, or `aes256gcm`. |
| `method` | string |  | same as `algorithm` | Alias for `algorithm`. Used only when `algorithm` is absent. |
| `salt` | string |  | `waterwall-reality` | Salt used in key derivation. An explicitly configured value must contain 1 through 32 UTF-8 bytes and match the server. |
| `kdf-iterations` | int |  | `12000` | Integer key derivation rounds. Valid range is `1` through `1000000`; fractional numbers are rejected. |

### RealityServer

`RealityServer` is the server-side Reality v2 tunnel. It starts every incoming line as ordinary visitor traffic, forwards that traffic to a configured `destination` branch, passively extracts the real TLS handshake binding, and only then tests client-to-server records with fresh per-connection session keys. TLS 1.3 requires an authenticated request/ack/confirm handoff before the visitor branch closes and the same WaterWall line switches to protected `next`; TLS 1.2 retains immediate profile-aware authorization.

Pairs with: `RealityClient`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `destination` | string | yes | required | Node name for visitor traffic. The node must exist and must not be `RealityServer` itself or its authorized `next` node. |
| `password` | string | yes | required | Shared Reality secret containing 1 through 32 UTF-8 bytes. Must match the client. |
| `algorithm` | string |  | `chacha20-poly1305` | AEAD algorithm. Accepts `chacha20-poly1305`, `chacha20poly1305`, `aes-gcm`, `aes-256-gcm`, or `aes256gcm`. |
| `method` | string |  | same as `algorithm` | Alias for `algorithm`. Used only when `algorithm` is absent. |
| `salt` | string |  | `waterwall-reality` | Salt used in key derivation. An explicitly configured value must contain 1 through 32 UTF-8 bytes and match the client. |
| `kdf-iterations` | int |  | `12000` | Integer key derivation rounds. Valid range is `1` through `1000000`; fractional numbers are rejected. |
| `sniffing-attempts` | int |  | `8` | Integer number of failed Reality candidates after the one-record TLS 1.3 pre-request cover allowance before permanently treating the line as visitor traffic. Valid range is `1` through `1024`; TLS 1.2 has no allowance. |
| `sniffing-counter` | any |  | same as `sniffing-attempts` | Legacy integer alias used only when `sniffing-attempts` is absent, with the same range. |
| `tls12-gcm-server-nonce-policy` | any |  | `auto` | Downstream AES-GCM explicit-nonce policy: `auto`, `sequence`, `counter`, or `random`. |

### StreamFragmenter

`StreamFragmenter` delays selected upstream byte ranges or fragments the initial TLS ClientHello into valid handshake records. It is a configurable internal Layer 4 middle node, built by default with `INCLUDE_STREAM_FRAGMENTER`.

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `mode` | string | yes |  | Required; exactly `counter` or `timed`. |
| `count` | any | yes |  | Required in counter mode, forbidden in timed mode; integer `0..4294967295`. |
| `duration-ms` | int | yes |  | Required in timed mode, forbidden in counter mode; integer `0..4294967295`, in milliseconds. |
| `bypass_chance` | any |  |  | Optional integer `0..100`, default `0`. |
| `wait-for-est` | any |  |  | Optional boolean, default `true`; hold upstream payloads until the first downstream transport Est has been forwarded. |
| `tls-hello-fragment` | any |  |  | Optional boolean, default `false`; interpret cuts as initial ClientHello handshake offsets and rewrite TLS record framing. |
| `tls-hello-timeout-ms` | int |  |  | Optional integer `1..4294967295`, default `1000`; permitted only when TLS mode is true. |
| `cuts` | any | yes |  | Required array of at most 64 entries, each exactly `[offset, delay_ms, chance_percent]`. |

### TlsClient

`TlsClient` is the client-side TLS wrapper for WaterWall. It is built on the bundled BoringSSL code in the repository. It receives cleartext from the previous tunnel, encrypts it into TLS records for the next tunnel, and decrypts downstream TLS records back into cleartext.

Pairs with: `TlsServer`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `sni` | string | yes |  | TLS Server Name Indication containing between 1 and 255 bytes. |
| `alpns` | array |  | `["h2", "http/1.1"]` | Ordered ALPN protocol offer. The JSON order is preserved in the ClientHello. |
| `verify` | bool |  | `true` | Enables BoringSSL peer certificate verification. |
| `x25519mlkem768` | bool |  | `true` | Advertises the `X25519MLKEM768` hybrid key-agreement group; does not change signature algorithms. |
| `fragment` | any |  | absent | Optional private StreamFragmenter settings for outgoing TLS bytes. |
| `tls13-record-shaping` | any |  | absent | Experimental sender-side TLS 1.3 padding and delay configuration. |
| `ech-config-list` | any |  | absent | Standard Base64 ECHConfigList for required real ECH. |
| `verbose` | bool |  | `false` | Enables extra TLS state logging. |

### TlsServer

`TlsServer` is the server-side TLS wrapper for WaterWall. It is built on OpenSSL. It receives encrypted TLS records from the previous node, performs a real server handshake, decrypts application data for the next node, and encrypts downstream cleartext back into TLS records for the previous node.

Pairs with: `TlsClient`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `cert-file` | string | yes |  | Path to the server certificate PEM file. |
| `key-file` | string | yes |  | Path to the server private key PEM file. |
| `sni` | string |  | not set | Case-insensitive exact SNI match. Mismatch or absent SNI routes to fallback when configured; otherwise rejects the handshake. |
| `select-alpns` | array |  | `["http/1.1"]` | Preferred ALPN selection list. |
| `alpns` | array |  | not set | Deprecated alias for ALPN selection. Prefer `select-alpns`. |
| `min-version` | string |  | `"TLSv1.2"` | Minimum TLS version. |
| `max-version` | string |  | `"TLSv1.3"` | Maximum TLS version. |
| `ciphers` | string |  | `"HIGH:!aNULL:!MD5"` | OpenSSL cipher string for TLS 1.2 and earlier. |
| `prefer-server-ciphers` | bool |  | `false` | Enables server cipher preference. |
| `session-timeout` | int |  | `300` | TLS session lifetime in seconds. |
| `handshake-timeout-ms` | int |  | `60000` | Hard deadline for TLS handshake completion. Set `0` to disable. |
| `session-cache` | string |  | `"none"` | Session cache mode. |
| `session-cache-size` | int |  | `20480` | Builtin OpenSSL session cache size. |
| `session-tickets` | bool |  | `true` | Enables TLS session tickets. |
| `fallback-node-name` | node |  | not set | Fallback branch for clearly non-TLS input or mismatched/absent configured SNI before TLS commit. Aliases: `fallback-node`, `fallback`. |
| `fallback-intentional-delay-ms` | int |  | `7` | Delay for upstream payloads sent to fallback. Nonzero delay uses configured jitter. At `0`, an initialized fallback with no older FIFO batch or scheduled drain forwards inline, including during Pause; retained bytes drain in FIFO order. |
| `fallback-intentional-delay-jitter-ms` | int |  | `1` | Random jitter around delayed fallback payload scheduling. Ignored when delay is `0`. |
| `tls13-record-shaping` | any |  | absent | Experimental sender-side TLS 1.3 padding and delay configuration. |
| `verbose` | bool |  | `false` | Enables detailed TLS lifecycle logging. |
| `value` | string |  |  |  |

## transport


### Bgp4Client

`Bgp4Client` is a layer-4 stream tunnel that wraps upstream payloads in BGP-like frames and unwraps downstream frames produced by `Bgp4Server`.

Pairs with: `Bgp4Server`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `password` | string |  | — | Accepted but ignored; it provides neither encryption nor authentication. |

### Bgp4Server

`Bgp4Server` is the peer for `Bgp4Client`. It unwraps upstream BGP-like frames from the client side and wraps downstream payloads in the reverse direction.

Pairs with: `Bgp4Client`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `password` | string |  | — | Accepted but ignored; it provides neither encryption nor authentication. |

### EnetClient

`EnetClient` carries each application stream over a UDP path as one native ENet connection. `EnetServer` accepts those connections and gives each one its own stream toward the destination. The wire format is unmodified ENet 1.3.18: reliable, ordered packets on one channel.

Pairs with: `EnetServer`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `send-mtu` | int |  | core `misc.mtu` | IPv4 packet budget for outgoing datagrams, from `604` to `65535`. See Sending MTU. |
| `no-recv-timeout-ms` | int |  | `30000` | Maximum unanswered-command duration `T`, from `1` to `43200000` (12 hours). Expiration is checked on protocol service passes, independently of retry timing. |
| `ping-interval-ms` | int |  | `10000` | Silence after which ENet sends a ping, from `1`. It must be smaller than `no-recv-timeout-ms`. |
| `send-buffer-limit` | int |  | `524288` | Accepted but unacknowledged bytes above which the previous node is paused, from `4096` to `134217728`. |
| `receive-buffer-limit` | int |  | `1048576` | Admission threshold for queued ENet receive allocations, including payload and bookkeeping, from `131072` to `268435456`. The largest accepted packet payload is half of it. |
| `carrier-queue-limit` | int |  | `256` | Datagrams that one ENet call may hand to the next node, from `1` to `65535`. |
| `close-drain-timeout-ms` | int |  | `30000` | How long a closing connection may wait for the peer to acknowledge the remaining bytes, from `1` to `2147483647`. |
| `incoming-bandwidth` | int |  | `0` | ENet's incoming bandwidth in bytes per second, from `0` to `4294967295`. `0` means unlimited. |
| `outgoing-bandwidth` | int |  | `0` | ENet's outgoing bandwidth in bytes per second, from `0` to `4294967295`. `0` means unlimited. |

### EnetServer

`EnetServer` accepts native ENet connections that arrive over a UDP path and gives each one its own stream toward the next node. It is the remote side of `EnetClient`. The wire format is unmodified ENet 1.3.18: reliable, ordered packets on one channel.

Pairs with: `EnetClient`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `send-mtu` | int |  | core `misc.mtu` | IPv4 packet budget for outgoing datagrams, from `604` to `65535`. See Sending MTU. |
| `no-recv-timeout-ms` | int |  | `30000` | Maximum unanswered-command duration `T`, from `1` to `43200000` (12 hours). Expiration is checked on protocol service passes, independently of retry timing. A carrier without an accepted connection is finished after `T`. |
| `ping-interval-ms` | int |  | `10000` | Silence after which ENet sends a ping, from `1`. It must be smaller than `no-recv-timeout-ms`. |
| `send-buffer-limit` | int |  | `524288` | Accepted but unacknowledged bytes above which the next node is paused, from `4096` to `134217728`. |
| `receive-buffer-limit` | int |  | `1048576` | Admission threshold for queued ENet receive allocations, including payload and bookkeeping, from `131072` to `268435456`. The largest accepted packet payload is half of it. |
| `carrier-queue-limit` | int |  | `256` | Datagrams that one ENet call may hand to the previous node, from `1` to `65535`. |
| `close-drain-timeout-ms` | int |  | `30000` | How long a closing connection may wait for the peer to acknowledge the remaining bytes, from `1` to `2147483647`. |
| `incoming-bandwidth` | int |  | `0` | ENet's incoming bandwidth in bytes per second, from `0` to `4294967295`. `0` means unlimited. |
| `outgoing-bandwidth` | int |  | `0` | ENet's outgoing bandwidth in bytes per second, from `0` to `4294967295`. `0` means unlimited. |

### GnsClient

- Before `GnsClient`: any node that produces a byte stream, such as `TcpListener` or a proxy protocol node. - After `GnsClient`: a path that keeps datagram boundaries. In practice that is `UdpConnector`, directly or behind tunnels that pass datagrams unchanged. - Every stream that enters gets its own carrier line toward `next` and its own GNS connection. Streams do not share a connection. - The remote side is `GnsServer`, or any GameNetworkingSockets application that listens with `CreateListenSocketIP`, uses the library's defaults and exchanges reliable messages.

Pairs with: `GnsServer`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `send-mtu` | int |  | core `misc.mtu` | IPv4 packet budget for outgoing data datagrams, from `228` to `65535`. See Sending MTU. |
| `send-rate` | int |  | `262144` | Bytes per second that one connection sends, from `1024` to `104857600`. See Send rate. |
| `no-recv-timeout-ms` | int |  | `30000` | Liveness timeout `T`, from `1` to `2147483647`. Sets the native receive timeout and the maximum wait for acknowledgement progress on outstanding data. |
| `timeout-initial-ms` | int |  | `10000` | How long the connection attempt may take, from `1` to `2147483647`. |
| `send-buffer-limit` | int |  | `524288` | Accepted but unacknowledged bytes above which the previous node is paused, from `4096` to `134217728`. A value above half of GNS's packet window, which is 9,600,000 bytes with a `send-mtu` of 1328 or more, is lowered to that with a warning. |
| `receive-buffer-limit` | int |  | `1048576` | Limit for received data that waits behind a missing packet, from `131072` to `268435456`. The largest accepted GNS message is half of it. |
| `carrier-queue-limit` | int |  | `256` | Datagrams that may wait for the next node, from `1` to `65535`. |
| `close-drain-timeout-ms` | int |  | `30000` | How long a closing connection may wait for the peer to acknowledge the remaining bytes, from `1` to `2147483647`. |

### GnsServer

- Before `GnsServer`: a path that keeps datagram boundaries and gives every remote peer its own line. In practice that is `UdpListener`, directly or behind tunnels that pass datagrams unchanged. - After `GnsServer`: any node that consumes a byte stream, such as `TcpConnector` or a proxy protocol node. - Every carrier line holds at most one GNS connection. The stream line toward `next` is created when GNS has accepted the connection, not when the first datagram arrives. It carries the carrier's source and destination addresses and is marked as a stream. - The remote side is `GnsClient`, or any GameNetworkingSockets application that connects with `ConnectByIPAddress`, uses the library's defaults and exchanges reliable messages.

Pairs with: `GnsClient`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `send-mtu` | int |  | core `misc.mtu` | IPv4 packet budget for outgoing data datagrams, from `228` to `65535`. See Sending MTU. |
| `send-rate` | int |  | `262144` | Bytes per second that one connection sends, from `1024` to `104857600`. See Send rate. |
| `no-recv-timeout-ms` | int |  | `30000` | Liveness timeout `T`, from `1` to `2147483647`. Sets the native receive timeout and the maximum wait for acknowledgement progress on outstanding data. |
| `timeout-initial-ms` | int |  | `10000` | How long a carrier may wait for an accepted connection, from `1` to `2147483647`. A carrier without one is finished after that. |
| `send-buffer-limit` | int |  | `524288` | Accepted but unacknowledged bytes above which the next node is paused, from `4096` to `134217728`. A value above half of GNS's packet window, which is 9,600,000 bytes with a `send-mtu` of 1328 or more, is lowered to that with a warning. |
| `receive-buffer-limit` | int |  | `1048576` | Limit for received data that waits behind a missing packet, from `131072` to `268435456`. The largest accepted GNS message is half of it. |
| `carrier-queue-limit` | int |  | `256` | Datagrams that may wait for the previous node, from `1` to `65535`. |
| `close-drain-timeout-ms` | int |  | `30000` | How long a closing connection may wait for the peer to acknowledge the remaining bytes, from `1` to `2147483647`. |

### HalfDuplexClient

`HalfDuplexClient` takes one normal full-duplex WaterWall line from the previous node and splits it into two outbound transport lines through a shared `next` or separately named paths:

Pairs with: `HalfDuplexServer`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `upload` | string |  |  | Entry node for the upload transport line. Requires `download`. |
| `download` | string |  |  | Entry node for the download transport line. Requires `upload`. |

### HalfDuplexServer

`HalfDuplexServer` is the server-side peer for `HalfDuplexClient`. It receives two inbound half-connections, matches them by the internal intro sent by the client, and reconstructs one normal logical line toward the next node.

Pairs with: `HalfDuplexClient`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `pair` | string |  |  | Optional name of a primary `HalfDuplexServer` in the same configuration. |

### HeaderClient

`HeaderClient` prepends a one-time header to the first upstream payload on each normal layer-4 line.

Pairs with: `HeaderServer`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `data` | any | yes |  | Header format and data to encode into the first upstream payload. |
| `frontend-ipv4` | string | yes |  | Required when `data` is `"proxy-protocol"`, `"proxy-protocol-v1"`, or `"proxy-protocol-v2"`. This must be the frontend IPv4 address clients connect to. |

### HeaderServer

`HeaderServer` is the server-side reader for small connection metadata headers. It can do four different jobs:

Pairs with: `HeaderClient`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `override` | any | yes |  | Selects which field is overridden and which header, if any, is consumed. |

### HttpClient

`HttpClient` is a stream tunnel that wraps Waterwall payload inside an HTTP client request. On the forward path it creates HTTP request framing, and on the return path it removes HTTP response framing so the previous node receives only response-body bytes.

Pairs with: `HttpServer`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `host` | string | yes |  | Required. Used as the HTTP/1.1 `Host` header and HTTP/2 `:authority` pseudo-header. |
| `http-version` | any |  | HTTP/2 | Protocol mode. Accepts numeric and string aliases. |
| `path` | string |  | `/` | Request path. |
| `scheme` | string |  | `https` | HTTP metadata scheme. This does not enable TLS by itself. |
| `port` | int |  | `443` for `https`, otherwise `80` | HTTP metadata port. |
| `method` | string |  | `POST` | Request method for non-WebSocket HTTP transport. |
| `user-agent` | string |  | `WaterWall/1.x` | HTTP `User-Agent` value. |
| `headers` | object |  | none | Extra request headers. Values must be strings. |
| `content-type` | string |  | none | Emits a built-in Content-Type value when matched by Waterwall's internal table. |
| `upgrade` | bool |  | `true` only when `http-version` is `both` | Starts with an HTTP/1.1 upgrade request when allowed. |
| `upgrade-protocol` | string |  | `h2c` | HTTP/1.1 upgrade token. Non-`h2c` tokens switch to raw byte forwarding after `101`. |
| `upgrade-request-headers` | any |  | none | Extra headers sent only on the upgrade request. |
| `upgrade-response-headers` | any | yes | none | Required headers that must be present in the `101` upgrade response. |
| `websocket` | bool |  | `false` | Uses HTTP for the opening handshake, then WebSocket frames for payload. |
| `websocket-origin` | string |  | none | Optional `Origin` header for WebSocket. |
| `websocket-subprotocol` | string |  | none | Optional requested WebSocket subprotocol. |
| `websocket-extensions` | string |  | none | Optional extension header to send. Negotiated extensions are not implemented and are rejected. |
| `http1-mode` | any |  | `single` | HTTP/1.1 shape: `single` or `split`. The old boolean `http1-split` is also accepted. |
| `split` | any |  | defaults described below | Settings for HTTP/1.1 split mode. |
| `close-drain-timeout-ms` | int |  | `30000` | Fixed HTTP/2 upload-drain deadline after application Finish, including pending h2c and HTTP/2 WebSocket handshakes. Integer `1..86400000`; progress does not restart it. |
| `stay-alive` | bool |  | `false` | Boolean. Keeps an established HTTP/2 session open after application `Finish` and successful handoff of the final `END_STREAM`. |
| `verbose` | bool |  | `false` | Enables more protocol, handshake, and framing logs. |
| `http1-split` | bool |  |  |  |
| `token` | string |  |  |  |
| `id-placement` | string |  |  |  |
| `direction-placement` | string |  |  |  |
| `token-placement` | string |  |  |  |
| `cache-bypass` | bool |  |  |  |

### HttpServer

`HttpServer` is the server-side counterpart to `HttpClient`. It parses an incoming HTTP request stream, removes HTTP framing, and forwards only request-body payload to the next Waterwall node. In the reverse direction, it wraps downstream payload as an HTTP response body.

Pairs with: `HttpClient`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `http-version` | any | yes | `both` |  |
| `upgrade` | bool | yes | `true` when `http-version` is `both` |  |
| `path` | string | yes | `/` |  |
| `method` | string | yes | `POST` |  |
| `status` | int | yes | `200` |  |
| `websocket` | bool | yes | `false` |  |
| `http1-mode` | any | yes | `single` |  |
| `host` | string |  | none | Optional expected host. Mismatches are rejected. |
| `headers` | object |  | none | Extra response headers. Values must be strings. |
| `content-type` | string |  | none | Emits a built-in Content-Type value when matched by Waterwall's internal table. |
| `no-split-upload-buffering-limit` | bool |  | `false` | Test-oriented option that disables the normal upload buffering limit before the download half joins. |
| `upgrade-protocol` | string |  | `h2c` | HTTP/1.1 upgrade token. Non-`h2c` tokens switch to raw byte forwarding after `101`. |
| `upgrade-request-headers` | any | yes | none | Required headers that must be present in the upgrade request. |
| `upgrade-response-headers` | any |  | none | Extra headers sent only on the `101 Switching Protocols` response. |
| `websocket-origin` | string |  | none | Optional required WebSocket `Origin`. |
| `websocket-subprotocol` | string |  | none | Optional required subprotocol. It is echoed in the response. |
| `split` | any |  | defaults described below | Settings for HTTP/1.1 split pairing. |
| `close-drain-timeout-ms` | int |  | `30000` | Fixed HTTP/2 response-drain deadline after backend Finish, in milliseconds. Integer range: `1` through `86400000`. |
| `verbose` | bool |  | `false` | Enables more protocol, handshake, and framing logs. |
| `http1-split` | bool |  |  |  |
| `token` | string |  |  |  |
| `id-placement` | string |  |  |  |
| `direction-placement` | string |  |  |  |
| `token-placement` | string |  |  |  |
| `cache-bypass` | bool |  |  |  |

### KcpClient

`KcpClient` carries a TCP-like byte stream over a packet-preserving UDP path by running KCP internally. It accepts stream payload from the previous node, wraps that byte stream into KCP segments, and forwards the resulting datagrams to the next node.

Pairs with: `KcpServer`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `send-mtu` | int |  | core `misc.mtu` (1500 by default) | integer `118..65535` without FEC; `126..65535` with FEC — IPv4-based outgoing packet budget. Receiving uses independent protocol limits. |
| `fec` | bool |  | `false` | boolean — Enables Reed-Solomon forward error correction around KCP datagrams. |
| `fec-data-shards` | int |  | `10` | positive, with total shards less than or equal to `255` — Number of data shards per FEC block. Used only when `fec` is enabled. |
| `fec-parity-shards` | int |  | `3` | positive, with total shards less than or equal to `255` — Number of parity shards per FEC block. Used only when `fec` is enabled. |
| `kcp-nodelay` | bool |  | `true` | boolean — Enables KCP nodelay mode. |
| `kcp-interval-ms` | int |  | `10` | `10..5000` — KCP update interval. |
| `kcp-resend` | int |  | `2` | `>= 0` — KCP fast-resend threshold. |
| `kcp-ack-batch` | int |  | `1` | integer `0..kcp-recv-window` — Local threshold for sending data ACKs in a batch. |
| `kcp-no-congestion-control` | bool |  | `true` | boolean — Disables KCP congestion control. |
| `kcp-send-window` | int |  | `8192` | `>= 1` — KCP send window in segments. |
| `kcp-recv-window` | int |  | `8192` | `>= 1` — Local KCP receive window in segments. The available window advertised to the peer is capped at 65535 segments. |
| `kcp-initial-cwnd` | int |  | half of `kcp-send-window` | `1..kcp-send-window` — Initial KCP congestion window. |
| `kcp-rx-minrto-ms` | int |  | `30` | `>= 1` — Minimum KCP retransmission timeout. |
| `kcp-send-buffer-limit` | int |  | `0` | `>= 0` — Backpressure threshold. `0` derives the limit from local send window + remote window + `10`, capped at `2147483647`. |
| `ping-interval-ms` | int |  | `10000` | `>= 1` — Time since the last valid session packet before sending an internal ping. |
| `close-drain-timeout-ms` | int |  | `30000` | integer `1..2147483647` — Close interval; peers negotiate the minimum. |
| `no-recv-timeout-ms` | int |  | `30000` | greater than `ping-interval-ms` — Time since the last valid session packet before closing the session. |

### KcpServer

`KcpServer` is the server-side peer of `KcpClient`. It receives UDP-style packet traffic carrying KCP data, reconstructs the original byte stream, and forwards that stream to the next node.

Pairs with: `KcpClient`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `send-mtu` | int |  |  | IPv4-based outgoing packet budget in bytes: `118..65535` without FEC, or `126..65535` with FEC. Receiving uses independent protocol limits. Default: core `misc.mtu` (normally `1500`) |
| `fec` | bool |  |  | Enables Reed-Solomon forward error correction around the KCP datagrams. If omitted or `false`, KCP datagrams use the session envelope without FEC. |
| `fec-data-shards` | int |  | `10` | Number of source shards per FEC block when `fec` is enabled. Default: `10` |
| `fec-parity-shards` | int |  | `3` | Number of parity shards per FEC block when `fec` is enabled. Default: `3` |
| `kcp-nodelay` | bool |  | `true` | Enables KCP nodelay mode. Default: `true` |
| `kcp-interval-ms` | int |  | `10` | KCP update interval in milliseconds. Default: `10` |
| `kcp-resend` | int |  | `2` | KCP fast-resend threshold. Default: `2` |
| `kcp-ack-batch` | int |  | `1` | Each peer chooses its own threshold in the range `0..kcp-recv-window`. `1` flushes after every valid input datagram. A larger value flushes when that many ACKs are pending. `0` leaves ordinary data ACKs for the next `kcp-interval-ms` update. Batching packs ACKs into fewer datagrams and can save CPU on bulk transfers. An ACK can wait up to one update interval, which increases measured RTT. Fast retransmit can also take longer because KCP counts duplicate acknowledgments once per received datagram. With batching enabled, ACK-only input can leave newly unblocked data waiting for the next update. The receiver immediately acknowledges a keepalive PING, including a retransmission. On the first peer CLOSE, it retires the application and immediately sends the ACK. It also acknowledges duplicate CLOSE packets immediately while outgoing data drains. During ACK-only retention, every valid input triggers a flush. Default: `1` |
| `kcp-no-congestion-control` | bool |  | `true` | Disables KCP congestion control for higher-throughput UDP paths. Default: `true` |
| `kcp-send-window` | int |  | `8192` | KCP send window in segments. Default: `8192` |
| `kcp-recv-window` | int |  | `8192` | Local KCP receive window in segments. The available window advertised to the peer is capped at 65535 segments. Default: `8192` |
| `kcp-initial-cwnd` | int |  |  | Initial KCP congestion window in segments. If omitted, it defaults to half of `kcp-send-window`. Default with the built-in send window: `4096` |
| `kcp-rx-minrto-ms` | int |  | `30` | Minimum KCP retransmission timeout in milliseconds. Default: `30` |
| `kcp-send-buffer-limit` | int |  | `0` | Backpressure threshold for queued KCP packets. `0` derives the limit from local send window + remote window + `10`, capped at `2147483647`. Default: `0` |
| `ping-interval-ms` | int |  | `10000` | Time since the last valid session packet before sending an internal ping. Default: `10000` |
| `no-recv-timeout-ms` | int |  | `30000` | Time since the last valid session packet before closing the session. Must be greater than `ping-interval-ms`. Default: `30000` |
| `close-drain-timeout-ms` | int |  | `30000` | Maximum send/drain interval and ACK-retention interval, negotiated as the minimum of both peers. Range: `1..2147483647`. Increasing the effective interval requires both peers to allow it. Default: `30000` |

### Ping6Client

`Ping6Client` is a pure IPv4 packet transform paired with `Ping6Server`.

Pairs with: `Ping6Server`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `identifier` | string |  | `"random"` | Stable random nonzero local identifier, or integer `0..65535`. Replies mirror the request identifier. |
| `sequence-start` | int |  | `1` | Integer `0..65535`; sequence wraps normally. |
| `send-replies` | bool |  | `false` | Boolean enabling exact replies to received requests. |
| `mode` | string |  | `"direct"` | Exact string `direct` or `ipv6-in-ipv4`; immutable for the instance. |
| `local-ipv6` | string |  | required only in `ipv6-in-ipv4` | Bare local inner IPv6 endpoint; forbidden in direct mode. |
| `peer-ipv6` | string |  | required only in `ipv6-in-ipv4` | Bare peer inner IPv6 endpoint; forbidden in direct mode. |

### Ping6Server

`Ping6Server` is a pure IPv4 packet transform paired with `Ping6Client`.

Pairs with: `Ping6Client`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `identifier` | string |  | `"random"` | Stable random nonzero local identifier, or integer `0..65535`. Replies mirror the request identifier. |
| `sequence-start` | int |  | `1` | Integer `0..65535`; sequence wraps normally. |
| `send-replies` | bool |  | `false` | Boolean enabling exact replies to received requests. |
| `mode` | string |  | `"direct"` | Exact string `direct` or `ipv6-in-ipv4`; immutable for the instance. |
| `local-ipv6` | string |  | required only in `ipv6-in-ipv4` | Bare local inner IPv6 endpoint; forbidden in direct mode. |
| `peer-ipv6` | string |  | required only in `ipv6-in-ipv4` | Bare peer inner IPv6 endpoint; forbidden in direct mode. |

### PingClient

`PingClient` is a layer-3 transform paired with `PingServer`. Each peer sends independent ICMPv4 data packets using the existing IPv4 header. The receiver accepts the peer's independently configured ICMP type and code.

Pairs with: `PingServer`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `icmp-type` | string |  | `"echo-request"` (`8`) | Outbound ICMPv4 type. Use a type name or a JSON integer from `0` to `255`. |
| `icmp-code` | int |  | `0` | Outbound ICMPv4 code. Use a code name for the selected type or a JSON integer from `0` to `255`. |
| `identifier` | string |  | `"random"` when `sequence-start` is set | Stable nonzero random identifier, or a JSON integer from `0` to `65535`. |
| `sequence-start` | int |  | `1` when `identifier` is set | Starting sequence as a JSON integer from `0` to `65535`. |
| `send-replies` | bool |  | `false` | Boolean enabling Echo Replies to accepted Echo Requests (type `8`, code `0`). |

### PingServer

`PingServer` is a layer-3 transform paired with `PingClient`. Each peer sends independent ICMPv4 data packets using the existing IPv4 header. The receiver accepts the peer's independently configured ICMP type and code.

Pairs with: `PingClient`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `icmp-type` | string |  | `"echo-request"` (`8`) | Outbound ICMPv4 type. Use a type name or a JSON integer from `0` to `255`. |
| `icmp-code` | int |  | `0` | Outbound ICMPv4 code. Use a code name for the selected type or a JSON integer from `0` to `255`. |
| `identifier` | string |  | `"random"` when `sequence-start` is set | Stable nonzero random identifier, or a JSON integer from `0` to `65535`. |
| `sequence-start` | int |  | `1` when `identifier` is set | Starting sequence as a JSON integer from `0` to `65535`. |
| `send-replies` | bool |  | `false` | Boolean enabling Echo Replies to accepted Echo Requests (type `8`, code `0`). |

### QuicClient

`QuicClient` encrypts upstream application bytes into a raw QUIC stream and decrypts downstream carrier datagrams back into application bytes. Google QUICHE performs the real QUIC v1/TLS 1.3 handshake, packet cryptography, loss recovery and congestion control. The node opens no socket and resolves no transport destination. Configure the following carrier separately. The new carrier keeps the copied destination address and port for dynamic routing. `QuicClient` clears the destination pin and resolver DNS marker on the carrier before Init so the outbound adapter can select its configured peer.

Pairs with: `QuicServer`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `sni` | string |  | Required | ASCII DNS/A-label server name, 1–253 bytes; used for TLS SNI and hostname verification. It does not resolve or replace the carrier destination. |
| `verify` | bool |  | `true` | Boolean; verifies certificate chain, trust, validity period and hostname. Explicit `false` disables trust/name checks while retaining the encrypted handshake. |
| `ca-file` | any |  | Bundled trust roots | Optional PEM trust bundle. When supplied it replaces the bundled trust source. No network certificate fetch occurs. |
| `protocol` | string |  | `"h3"` | One exact, printable ASCII ALPN identifier, 1–255 bytes. Both peers must agree. |
| `handshake-timeout-ms` | int |  | `10000` | Integer 1–86,400,000. Total deadline through authenticated handshake and application-stream opening; partial input does not restart it. |
| `idle-timeout-ms` | int |  | `60000` | Integer 1–86,400,000. QUIC idle lifetime, subject to peer negotiation and the carrier's own lifetime. |
| `close-drain-timeout-ms` | int |  | `30000` | Integer 1–86,400,000. Local delivery deadline from the first local application Finish or peer FIN, including before handshake readiness; it is not extended by progress or retries. |
| `max-packet-size` | int |  | `1350` | Integer 1200–1452. Maximum emitted QUIC datagram. Input independently accepts up to 1,472 bytes. |
| `max-buffered-bytes` | int |  | `2097152` | Integer 65,536–67,108,864. Per-line bound for each independent retained application/output backlog, including accepted unacknowledged plaintext. |
| `max-buffered-buffers` | int |  | `1024` | Integer 1–65,536. Per-backlog entry bound, including active retention. |
| `receive-window-bytes` | int |  | `1048576` | Integer 16,384–16,777,216 and no greater than `max-buffered-bytes`; initial stream receive credit. |
| `verbose` | bool |  | `false` | Boolean extra diagnostics; does not log plaintext, private keys or session secrets. |

### QuicServer

`QuicServer` decrypts upstream carrier datagrams into a raw application byte stream and encrypts downstream application bytes into QUIC datagrams. Google QUICHE performs QUIC v1/TLS 1.3. Existing adapters accept peers and own their normal WaterWall lines; this node creates no listener or socket.

Pairs with: `QuicClient`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `cert-file` | string |  | Required | Readable PEM certificate chain, leaf first. |
| `key-file` | string |  | Required | Readable matching PEM private key. |
| `protocol` | string |  | `"h3"` | One exact, printable ASCII ALPN identifier, 1–255 bytes. Both peers must agree. |
| `handshake-timeout-ms` | int |  | `10000` | Integer 1–86,400,000. Total deadline through authenticated handshake and application-stream opening; partial input does not restart it. |
| `idle-timeout-ms` | int |  | `60000` | Integer 1–86,400,000. QUIC idle lifetime, subject to peer negotiation and the carrier's own lifetime. |
| `close-drain-timeout-ms` | int |  | `30000` | Integer 1–86,400,000. Local delivery deadline from the first local application Finish or peer FIN, including before handshake readiness; it is not extended by progress or retries. |
| `max-packet-size` | int |  | `1350` | Integer 1200–1452. Maximum emitted QUIC datagram. Input independently accepts up to 1,472 bytes. |
| `max-buffered-bytes` | int |  | `2097152` | Integer 65,536–67,108,864. Per-line bound for each independent retained application/output backlog, including accepted unacknowledged plaintext. |
| `max-buffered-buffers` | int |  | `1024` | Integer 1–65,536. Per-backlog entry bound, including active retention. |
| `receive-window-bytes` | int |  | `1048576` | Integer 16,384–16,777,216 and no greater than `max-buffered-bytes`; initial stream receive credit. |
| `verbose` | bool |  | `false` | Boolean extra diagnostics; does not log plaintext, private keys or session secrets. |

### RtmpClient

```text RTMP TcpListener → RtmpClient → TcpConnector RTMPS TcpListener → RtmpClient → TlsClient → TcpConnector ```

Pairs with: `RtmpServer`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `port` | int |  |  | `198.51.100.20` and `443` — Actual network endpoint to dial. |
| `tc-url` | any |  | **Required** | `rtmp://` or `rtmps://` URL with a host and a nonempty application path, at most 255 bytes. |
| `app` | any |  | `waterwall` | RTMP application name, 1–127 bytes. Must match the server. |
| `stream` | any |  | `tunnel` | Name of the live stream to publish, 1–255 bytes. Must match the server. |
| `payload-block-size` | int |  | `16384` | Maximum application bytes per outgoing message, an integer from 1 to 65,536. Each peer chooses its own value. |
| `handshake-timeout-ms` | int |  | `10000` | Time allowed for session setup, including publication acceptance, in milliseconds from 1 to 2,147,483,647. |
| `send-stall-timeout-ms` | int |  | `30000` | Time that queued application output may wait without progress toward the carrier, in milliseconds from 1 to 2,147,483,647. Idle sessions with empty queues can stay open. |

### RtmpServer

```text RTMP TcpListener → RtmpServer → TcpConnector RTMPS TcpListener → TlsServer → RtmpServer → TcpConnector ```

Pairs with: `RtmpClient`

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `app` | any |  | `waterwall` | Accepted RTMP application name, 1–127 bytes. Must match the client. |
| `stream` | any |  | `tunnel` | Accepted live stream name, 1–255 bytes. Must match the client. |
| `payload-block-size` | int |  | `16384` | Maximum application bytes per outgoing message, an integer from 1 to 65,536. Each peer chooses its own value. |
| `handshake-timeout-ms` | int |  | `10000` | Time allowed for RTMP setup through publication acceptance, in milliseconds from 1 to 2,147,483,647. |
| `send-stall-timeout-ms` | int |  | `30000` | Time that queued application output may wait without progress toward the carrier, in milliseconds from 1 to 2,147,483,647. Idle sessions with empty queues can stay open. |

### UdpOverTcpClient

`UdpOverTcpClient` carries UDP datagrams over a TCP byte stream. It preserves packet boundaries by prefixing each outbound payload with a 2-byte length field before sending it to the next stream-facing node.

Pairs with: `UdpOverTcpServer`

### UdpOverTcpServer

`UdpOverTcpServer` is the remote peer for `UdpOverTcpClient`. It receives a length-prefixed byte stream from the previous stream-facing node, reconstructs UDP datagram boundaries, and forwards recovered packet payloads to the next node.

Pairs with: `UdpOverTcpClient`

:::
