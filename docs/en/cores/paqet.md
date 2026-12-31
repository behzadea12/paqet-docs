# paqet

**paqet** is the panel's main tunnel core: an Iran ↔ abroad tunnel with its own transports, built for filtered links. The panel ships forms for every key of the supported core versions, the core's own defaults, version gates, and pair templates.

## Config formats

| Format | Notes |
|---|---|
| v1 (`role: client` or `server`) | Classic format, fully editable. |
| v2 (`version: 2`, core 4.x) | Schema v2 with `transport` key, inbound, session health, mux, reverse, protocol block or `pipeline`. Editable in the v2 form; v1 configs can be converted. |

## How a paqet tunnel looks (v1, client)

```yaml
role: client
log:
  level: info
socks5:
  - listen: 127.0.0.1:1080
forward:
  - listen: 0.0.0.0:8443
    target: 127.0.0.1:443
    protocol: tcp
network:
  interface: eth0
  ipv4:
    addr: 198.51.100.20:0
    router_mac: "aa:bb:cc:dd:ee:ff"
server:
  addr: 203.0.113.10:9999
transport:
  protocol: kcp
  conn: 4
  kcp:
    key: "<shared key>"
```

The pair template fills interface, IP and router MAC for each server from the node's network info, generates fresh keys, and writes both sides. Use `paqet secret` and `paqet iface` on a server to get the same values by hand, and `paqet check -c FILE` to check a file.

## Protocols

Raw-packet transports (kcp, quic, icmp, pck…), kernel carriers (tcpmux, grpc, h2, ws, tls, noise…), and policies (auto, bond, failover). The full list with what each needs is on [paqet protocols](/en/cores/paqet-protocols).

## Main options

| Area | Keys (examples) |
|---|---|
| Local side (client) | `socks5[]`, `forward[]` (tcp, udp or both; port ranges) |
| Server side | `listen.addr` |
| Network (raw modes) | `network.interface`, `ipv4/ipv6` address and router MAC, packet engine `afpacket` or `pcap`, ring profile, `tcp.mimic`, flags, TTL, MSS, `port_hop` / `port_range` |
| Transport | `protocol`, `conn`, `pool`, `stagger`, `conn_lifetime`, `half_close`, `heartbeat`, `reconnect`, `shaping` |
| Fallback | `fallback`, `fallback_after`, `fallback_retry`: a backup transport when the primary fails (kcp/quic/tls primaries) |
| Reverse | `transport.reverse`: the server side dials the client side; opt-in, second confirmation |
| Protocol blocks | `kcp`, `quic`, `tls`, `reality`, `ws`, `dns`, `icmp`, `grpc`, `xhttp`, `carrier`, `hysteria2`, `shadowtls`, `sshlike`, … |
| TLS fingerprints | built-in names, or (core 4.50.0+) `file:/path` to a fingerprint pool file |
| Stats | per-pair stats file used by the accounting charts |

Each field shows the core default for the core version on that server, with a **Use** button. Keys a newer core introduced stay visible and **locked** until that core is the tunnel's version.

## Firewall rules

Raw modes send and receive packets past the kernel's TCP stack, so the kernel must not track or reset the tunnel port. Add on **both** servers, as root (replace the port):

```bash
# server side (listen port 9999)
iptables -t raw -A PREROUTING -p tcp --dport 9999 -j NOTRACK
iptables -t raw -A OUTPUT     -p tcp --sport 9999 -j NOTRACK
iptables -t mangle -A OUTPUT  -p tcp --sport 9999 --tcp-flags RST RST -j DROP
```

Client side (fixed client port 40000 in `network.ipv4.addr`, server port 9999):

```bash
iptables -t raw -A PREROUTING -p tcp --dport 40000 -j NOTRACK
iptables -t raw -A OUTPUT     -p tcp --sport 40000 -j NOTRACK
iptables -t mangle -A OUTPUT  -p tcp --sport 40000 --tcp-flags RST RST -j DROP
iptables -t mangle -A OUTPUT  -p tcp --dport 9999 --tcp-flags RST RST -j DROP
```

With `network.port_hop: true` use the whole `port_range` (e.g. `40000:40100`) and reserve it: `sysctl -w net.ipv4.ip_local_reserved_ports=40000-40100`. Don't use standard ports (80, 443) for raw tunnels. Persist rules with `iptables-save`. The panel never adds these rules; **Tools → Firewall** shows which paqet-* rules exist and which tunnel keeps them.

## Core versions and sources

Upstream: [github.com/hanselime/paqet](https://github.com/hanselime/paqet)

**Settings → Updates → paqet**: sources **custom cores** (default) and **upstream**, plus **own** when `updates.core_repo` is set. Install, set default, override per tunnel, roll back. The panel knows cores up to 4.68.0 (v0.10.41); newer cores still run, their new keys are just not in the form yet (edit them in YAML, they are kept).

## Tunnels made by paqet-manager and other scripts

`/etc/paqet/NAME.yaml` run by `paqet-NAME.service` is managed through that unit: status, start/stop, logs, edit, delete. Its `ExecStart` and drop-ins are respected and never rewritten. Hosts whose core is managed by the core's own tools keep it: a default-core change in the panel does not pin or restart those tunnels.

## Tips

- Not sure what to pick? Start with a reverse carrier pair (for example `tcpmux`), run the pair **Test**, then compare others with the speed test.
- `kcp` / `quic` are fast on lossy links but need the raw firewall rules.
- With `shaping: true` and `quic` set `pad_max` (templates use 64).

## Spoof and source IP settings (v0.10.28+)

- `source_ip` and `return_ip` are visible and editable with no core version limit.
- Paqet spoof settings (`spoof_adjust`, `network.spoof`, and the `packet_face` spoof stage) are visible in tunnel settings and the create wizard, and editable on Paqet core **4.x and newer**. On cores below 4 or an unknown version, spoof-only fields are shown locked (and the same rule applies when restoring snapshots or backups).
