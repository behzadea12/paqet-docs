# GOST: protocol and option reference

The panel checks GOST configs against the option lists of the supported releases: **gost v3** ([go-gost/gost](https://github.com/go-gost/gost)) and **gost v2** ([ginuerzh/gost](https://github.com/ginuerzh/gost) 2.12.0). This page lists every type and option the panel knows. For the concepts read [GOST v2 / v3](./gost); the upstream manuals are [gost.run](https://gost.run/en/) and [v2.gost.run](https://v2.gost.run/en/).

## How the pieces work (from gost.run and v2.gost.run)

GOST separates **what** is spoken from **how** it is carried. In v3 a service has a *handler* (proxy or forwarding protocol: http, socks5, relay, ss, tcp/udp forwarding, rtcp/rudp, tunnel...) and a *listener* (data channel: tcp, tls, ws, grpc, kcp, quic...). The client side mirrors it: a node has a *connector* (same protocol family as the handler) and a *dialer* (same data channel as the listener). On the command line both halves are written as `protocol+channel`, for example `relay+wss://:443`. When only one half is given, GOST fills the other with the default (`tcp` channel, or `auto` http+socks5 handler).

### Proxy and forwarding protocols (handler / connector)

| Protocol | What it does | Main options (default) | Example |
|---|---|---|---|
| `relay` | GOST's own protocol: proxy **and** forwarding, TCP and UDP together, optional user/password. No encryption of its own: pair it with tls, wss, quic... | `nodelay` (false): send the header at once; needed for server-first protocols (FTP, MySQL, VNC) | server `gost -L relay+wss://user:pass@:443`, client `gost -L :1080 -F relay+wss://user:pass@IP:443` |
| `socks5` / `socks4` | Full SOCKS5 (CONNECT, BIND, UDP ASSOCIATE, RFC1929 auth). SOCKS4/4A: CONNECT only | `udp` (false) turns on the UDP relay, `udpBufferSize` (4096), `bind` (false), `notls` | `gost -L socks5://user:pass@:1080?udp=true` |
| `http` / `http2` | HTTP proxy (CONNECT) and HTTP/2 proxy | `probeResistance` (hide the proxy behind a web page or 404), `knock` | `gost -L http://:8080` |
| `ss` / `ssu` | Shadowsocks TCP / UDP. Since 3.1.0 only AEAD ciphers (`chacha20-ietf-poly1305`, `aes-128-gcm`, `aes-256-gcm`...); since 3.3.0 auth is required | method and password in the user part; `nodelay` | `gost -L ss://chacha20-ietf-poly1305:pass@:8338` |
| `sni` | SNI proxy: routes TLS/HTTP by host name without decrypting | `host` | `gost -L sni://:443` |
| `tcp` / `udp` | Local port forwarding: a local port goes to a fixed target, optionally through a chain | `udp`: `keepAlive`, `ttl` (5s), `readBufferSize` | `gost -L tcp://:2222/10.0.0.2:22 -F relay+tls://IP:443` |
| `rtcp` / `rudp` | Remote port forwarding: a port opened **on the far server** comes back to a local target (reverse) | | `gost -L rtcp://:8080/127.0.0.1:80 -F relay+wss://IP:443` |
| `tunnel` | Reverse proxy tunnel (like Cloudflare Tunnel): clients register with a `tunnel.id` (UUID); the server exposes an entrypoint and routes by host name (ingress) | `tunnel.id`, `tunnel.weight` (1, 1-255), `entrypoint`, `ingress` | server `gost -L tunnel://:8421?entrypoint=:80` |
| `red` / `redu` | Transparent proxy (iptables REDIRECT/TPROXY) for TCP / UDP | `tproxy`, `sniffing` | needs iptables rules on the host |
| `tun` / `tap` | Layer-3 / layer-2 VPN through a TUN/TAP device | `net`, `mtu` (1350), `route` | needs CAP_NET_ADMIN |
| `dns` | DNS proxy / forwarder (UDP, TCP, DoT, DoH upstreams) | `dns` upstream list, `ttl`, `prefer` | `gost -L dns://:53?dns=1.1.1.1` |
| `forward` | Pass-through chain node: the stream is handed to the next hop unchanged | | used inside chains |

### Data channels (listener / dialer)

| Channel | What it is | Options (default) | When to use |
|---|---|---|---|
| `tcp` | plain TCP | | trusted path or already-encrypted payload |
| `tls` / `mtls` | TLS; `mtls` adds multiplexing (smux/yamux) over one TLS connection | certificate: `certFile`/`keyFile`/`caFile` (a self-signed one is generated if empty); `secure` + `serverName` on the client to verify | the default encrypted channel |
| `ws` / `wss` / `mws` / `mwss` | WebSocket, over TLS (`wss`), multiplexed (`m*`) | `path` (`/ws`), `host`, `header`; mux: `mux.version` (1), `mux.keepaliveInterval` (10s), `mux.keepaliveTimeout` (30s), `mux.maxFrameSize` (32768), `mux.maxReceiveBuffer` (4194304), `mux.maxStreamBuffer` (65536), `mux.type` (smux; yamux since 3.3.0) | behind a CDN (Cloudflare) |
| `grpc` | gRPC stream, TLS by default | `grpc.insecure` (plaintext), `host`, `path` (`/GostTunel/Tunnel`, must match on both ends), `keepalive` (false), `keepalive.time`, `keepalive.timeout` | CDN with gRPC support, nginx `grpc_pass` |
| `h2` / `h2c` | HTTP/2 tunnel with / without TLS | `path`, `host` | HTTP/2-only paths |
| `pht` / `phts` | Plain HTTP tunnel over GET/POST, for HTTP services without CONNECT | `authorizePath` (`/authorize`), `pushPath` (`/push`), `pullPath` (`/pull`), must match | very restrictive HTTP proxies |
| `http3` / `wt` | PHT over HTTP/3, or WebTransport | `path` | UDP/443 open |
| `kcp` | KCP over UDP (kcp-go, defaults equal to kcptun) | `kcp.key`, `kcp.crypt`, `kcp.mode` (fast), `kcp.mtu`, `kcp.keepalive`, `kcp.interval`, `kcp.tcp` (fake TCP), `kcp.smuxver`, or a full `kcp.configFile` (JSON) | lossy links where UDP passes |
| `quic` | QUIC (quic-go). Note: HTTP-over-QUIC is not HTTP/3 | `keepalive`, `ttl` (heartbeat interval), `handshakeTimeout`, `maxIdleTimeout` | UDP passes, many parallel streams |
| `dtls` | DTLS over UDP (pion/dtls), TLS for UDP forwarding | TLS options | encrypted UDP |
| `ssh` / `sshd` | SSH tunnel mode, or standard SSH port forwarding (`sshd` can talk to OpenSSH) | user/password or `privateKeyFile` / `authorizedKeys` | when only SSH is allowed |
| `icmp` | data inside ICMP echo | `keepalive` | only ping passes |
| `ohttp` / `otls` | HTTP / TLS obfuscation (simple-obfs style) | `host` | light disguise without real TLS |
| `ftcp` | fake TCP (raw packets, UDP-like) | | needs root |

### gost v2 notes

v2 uses the same URL form (`gost -L scheme://[user:pass@][host]:port[/remote][?params] -F ...`) and the JSON file `{"ServeNodes": [...], "ChainNodes": [...], "Routes": [...]}`. Main differences from v3: no handler/listener split in the file, Shadowsocks may use the old stream ciphers, `mws`/`mwss`/`mtls` give multiplexing, `obfs4` and `simple-obfs` (`ohttp`/`otls`) are channels, and `probe_resist` (`code:404`, `web:URL`, `host:ADDR`, `file:PATH`) with `knock` hides an HTTP/HTTPS/HTTP2 proxy from scanners. KCP in v2 is configured with `c=kcp.json` or the same kcptun keys.

### Iran↔abroad

The usual GOST pair is a **relay** handler over an encrypted channel: `relay+wss` through a CDN, `relay+tls` or `relay+mtls` on a direct IP, `relay+kcp` or `relay+quic` when UDP passes and TCP is throttled. For a reverse setup (the foreign server dials Iran) use `rtcp`/`rudp` or the `tunnel` handler. Do not expose `socks5` or `http` without a password on a public port.

## Full option lists

::: v-pre


## gost v3

In v3 a **service** = handler (what protocol it speaks to clients) + listener (how it receives: tcp, tls, ws, kcp, quic...). A **chain** of **hops**, each hop a list of **nodes**, and each node = connector (protocol to the next proxy) + dialer (how it connects). Metadata keys go under metadata: on the handler, listener, connector or dialer.


### handlers

| type | metadata |
|---|---|
| `api` | api.accessLog (accessLog): bool, api.pathPrefix (pathPrefix): string |
| `auto` | - |
| `dns` | readTimeout: duration, ttl: duration, timeout: duration, clientIP: string, dns: string, bufferSize: int, async: bool |
| `file` | file.dir (dir): string, file.put (put): bool |
| `forward` | readTimeout: duration, idleTimeout: duration, http.keepalive: bool, proxyProtocol: int, sniffing: bool, sniffing.timeout: duration, sniffing.websocket: bool, sniffing.websocket.sampleRate: float, mitm.certFile (mitm.caCertFile): string, mitm.keyFile (mitm.caKeyFile): string, mitm.alpn: string, mitm.bypass: string, stateless: bool, bufferSize (readBufferSize/udp.bufferSize): int |
| `http` | readTimeout: duration, idleTimeout: duration, http.header (header): map, http.keepalive (keepalive): bool, http.compression (compression): bool, probeResist (probe_resist): string, knock: string, udp: bool, udp.bufferSize (udpBufferSize): int, hash: string, authBasicRealm: string, observePeriod (observer.period/observer.observePeriod): duration, observer.resetTraffic: bool, http.proxyAgent (proxyAgent): string, sniffing: bool, sniffing.timeout: duration, sniffing.websocket: bool, sniffing.websocket.sampleRate: float, mitm.certFile (mitm.caCertFile): string, mitm.keyFile (mitm.caKeyFile): string, mitm.alpn: string, mitm.bypass: string, limiter.refreshInterval: duration, limiter.cleanupInterval: duration |
| `http2` | http.header (header): map, probeResist (probe_resist): string, knock: string, hash: string, authBasicRealm: string, observePeriod (observer.period/observer.observePeriod): duration, observer.resetTraffic: bool, readTimeout (read.timeout): duration, limiter.refreshInterval: duration, limiter.cleanupInterval: duration |
| `http3` | header: map, probeResistance (probe_resist): string, knock: string, hash: string |
| `masque` | hash: string, bufferSize (udp.bufferSize): int, authBasicRealm: string, observePeriod (observer.period/observer.observePeriod): duration, observer.resetTraffic: bool, readTimeout (read.timeout/idleTimeout): duration, limiter.refreshInterval: duration, limiter.cleanupInterval: duration |
| `metrics` | metrics.path (path): string |
| `red` | readTimeout: duration, tproxy: bool, sniffing: bool, sniffing.timeout: duration, sniffing.fallback: bool, sniffing.dialOriginalDst: bool, sniffing.websocket: bool, sniffing.websocket.sampleRate: float, mitm.certFile (mitm.caCertFile): string, mitm.keyFile (mitm.caKeyFile): string, mitm.alpn: string, mitm.bypass: string |
| `redir` | readTimeout: duration, tproxy: bool, sniffing: bool, sniffing.timeout: duration, sniffing.fallback: bool, sniffing.dialOriginalDst: bool, sniffing.websocket: bool, sniffing.websocket.sampleRate: float, mitm.certFile (mitm.caCertFile): string, mitm.keyFile (mitm.caKeyFile): string, mitm.alpn: string, mitm.bypass: string |
| `redirect` | readTimeout: duration, tproxy: bool, sniffing: bool, sniffing.timeout: duration, sniffing.fallback: bool, sniffing.dialOriginalDst: bool, sniffing.websocket: bool, sniffing.websocket.sampleRate: float, mitm.certFile (mitm.caCertFile): string, mitm.keyFile (mitm.caKeyFile): string, mitm.alpn: string, mitm.bypass: string |
| `redu` | sniffing: bool, sniffing.timeout: duration |
| `relay` | readTimeout: duration, udp.bufferSize (udpBufferSize): int, bind: bool, nodelay: bool, hash: string, mux.version: int, mux.keepaliveInterval: duration, mux.keepaliveDisabled: bool, mux.keepaliveTimeout: duration, mux.maxFrameSize: int, mux.maxReceiveBuffer: int, mux.maxStreamBuffer: int, mux.type: string, mux.maxStreamWindow: int, observePeriod (observer.period/observer.observePeriod): duration, observer.resetTraffic: bool, sniffing: bool, sniffing.timeout: duration, sniffing.websocket: bool, sniffing.websocket.sampleRate: float, mitm.certFile (mitm.caCertFile): string, mitm.keyFile (mitm.caKeyFile): string, mitm.alpn: string, mitm.bypass: string, limiter.refreshInterval: duration, limiter.cleanupInterval: duration |
| `router` | readTimeout: duration, router.bufferSize (bufferSize): int, entrypoint: string, ingress: string, sd: string, sd.cache.expiration: duration, sd.renewInterval: duration, router: string, router.cache: bool, router.cache.expiration: duration, observePeriod (observer.period/observer.observePeriod): duration, observer.resetTraffic: bool, limiter.refreshInterval: duration, limiter.cleanupInterval: duration |
| `rtcp` | readTimeout: duration, idleTimeout: duration, http.keepalive: bool, proxyProtocol: int, sniffing: bool, sniffing.timeout: duration, sniffing.websocket: bool, sniffing.websocket.sampleRate: float, mitm.certFile (mitm.caCertFile): string, mitm.keyFile (mitm.caKeyFile): string, mitm.alpn: string, mitm.bypass: string |
| `rudp` | readTimeout: duration, idleTimeout: duration, http.keepalive: bool, proxyProtocol: int, sniffing: bool, sniffing.timeout: duration, sniffing.websocket: bool, sniffing.websocket.sampleRate: float, mitm.certFile (mitm.caCertFile): string, mitm.keyFile (mitm.caKeyFile): string, mitm.alpn: string, mitm.bypass: string |
| `runix` | readTimeout: duration, idleTimeout: duration, http.keepalive: bool, proxyProtocol: int, sniffing: bool, sniffing.timeout: duration, sniffing.websocket: bool, sniffing.websocket.sampleRate: float, mitm.certFile (mitm.caCertFile): string, mitm.keyFile (mitm.caKeyFile): string, mitm.alpn: string, mitm.bypass: string |
| `serial` | timeout (serial.timeout): duration |
| `sni` | readTimeout: duration, hash: string, sniffing.websocket: bool, sniffing.websocket.sampleRate: float, mitm.certFile (mitm.caCertFile): string, mitm.keyFile (mitm.caKeyFile): string, mitm.alpn: string, mitm.bypass: string |
| `socks` | socks.publicAddr (publicAddr): string, readTimeout: duration, notls: bool, bind: bool, udp: bool, udp.bufferSize (udpBufferSize): int, udp.resolveDomain (udpResolveDomain): bool, udp.bindRange.min (udp.minPort): int, udp.bindRange.max (udp.maxPort): int, comp: bool, hash: string, tor (enableTor/socks5.tor): bool, mux.version: int, mux.keepaliveInterval: duration, mux.keepaliveDisabled: bool, mux.keepaliveTimeout: duration, mux.maxFrameSize: int, mux.maxReceiveBuffer: int, mux.maxStreamBuffer: int, mux.type: string, mux.maxStreamWindow: int, observePeriod (observer.period/observer.observePeriod): duration, observer.resetTraffic: bool, sniffing: bool, sniffing.timeout: duration, sniffing.websocket: bool, sniffing.websocket.sampleRate: float, mitm.certFile (mitm.caCertFile): string, mitm.keyFile (mitm.caKeyFile): string, mitm.alpn: string, mitm.bypass: string, limiter.refreshInterval: duration, limiter.cleanupInterval: duration |
| `socks4` | readTimeout: duration, hash: string, observePeriod (observer.period/observer.observePeriod): duration, observer.resetTraffic: bool, sniffing: bool, sniffing.timeout: duration, sniffing.websocket: bool, sniffing.websocket.sampleRate: float, mitm.certFile (mitm.caCertFile): string, mitm.keyFile (mitm.caKeyFile): string, mitm.alpn: string, mitm.bypass: string, limiter.refreshInterval: duration, limiter.cleanupInterval: duration |
| `socks4a` | readTimeout: duration, hash: string, observePeriod (observer.period/observer.observePeriod): duration, observer.resetTraffic: bool, sniffing: bool, sniffing.timeout: duration, sniffing.websocket: bool, sniffing.websocket.sampleRate: float, mitm.certFile (mitm.caCertFile): string, mitm.keyFile (mitm.caKeyFile): string, mitm.alpn: string, mitm.bypass: string, limiter.refreshInterval: duration, limiter.cleanupInterval: duration |
| `socks5` | socks.publicAddr (publicAddr): string, readTimeout: duration, notls: bool, bind: bool, udp: bool, udp.bufferSize (udpBufferSize): int, udp.resolveDomain (udpResolveDomain): bool, udp.bindRange.min (udp.minPort): int, udp.bindRange.max (udp.maxPort): int, comp: bool, hash: string, tor (enableTor/socks5.tor): bool, mux.version: int, mux.keepaliveInterval: duration, mux.keepaliveDisabled: bool, mux.keepaliveTimeout: duration, mux.maxFrameSize: int, mux.maxReceiveBuffer: int, mux.maxStreamBuffer: int, mux.type: string, mux.maxStreamWindow: int, observePeriod (observer.period/observer.observePeriod): duration, observer.resetTraffic: bool, sniffing: bool, sniffing.timeout: duration, sniffing.websocket: bool, sniffing.websocket.sampleRate: float, mitm.certFile (mitm.caCertFile): string, mitm.keyFile (mitm.caKeyFile): string, mitm.alpn: string, mitm.bypass: string, limiter.refreshInterval: duration, limiter.cleanupInterval: duration |
| `ss` | readTimeout: duration, users: map, key: string, hash: string, sniffing: bool, sniffing.timeout: duration, sniffing.websocket: bool, sniffing.websocket.sampleRate: float, mitm.certFile (mitm.caCertFile): string, mitm.keyFile (mitm.caKeyFile): string, mitm.alpn: string, mitm.bypass: string |
| `sshd` | readTimeout: duration, sniffing: bool, sniffing.timeout: duration, sniffing.websocket: bool, sniffing.websocket.sampleRate: float, mitm.certFile (mitm.caCertFile): string, mitm.keyFile (mitm.caKeyFile): string, mitm.alpn: string, mitm.bypass: string |
| `ssu` | key: string, readTimeout: duration, udpBufferSize (udp.bufferSize): int, users: map |
| `tap` | key: string |
| `tcp` | readTimeout: duration, idleTimeout: duration, http.keepalive: bool, proxyProtocol: int, sniffing: bool, sniffing.timeout: duration, sniffing.websocket: bool, sniffing.websocket.sampleRate: float, mitm.certFile (mitm.caCertFile): string, mitm.keyFile (mitm.caKeyFile): string, mitm.alpn: string, mitm.bypass: string, stateless: bool, bufferSize (readBufferSize/udp.bufferSize): int |
| `tun` | tun.keepalive (keepalive): bool, tun.ttl (ttl): duration, tun.token (token/passphrase): string, tun.p2p (p2p): bool |
| `tungo` | udpTimeout (tungo.udpTimeout): duration, udp.bufferSize (udpBufferSize): int, sniffing: bool, sniffing.udp: bool, sniffing.timeout: duration, sniffing.responseTimeout: duration, sniffing.fallback: bool, observePeriod (observer.period/observer.observePeriod): duration, observer.resetTraffic: bool, limiter.refreshInterval: duration, limiter.cleanupInterval: duration, multicastGroups (tungo.multicastGroups): string, ipv6: bool, tcpSendBufferSize (tungo.tcpSendBufferSize): int, tcpReceiveBufferSize (tungo.tcpReceiveBufferSize): int, tcpModerateReceiveBuffer (tungo.tcpModerateReceiveBuffer): bool |
| `tunnel` | readTimeout: duration, entrypoint: string, entrypoint.id: string, entrypoint.ProxyProtocol: int, entrypoint.keepalive: bool, entrypoint.compression: bool, entrypoint.readTimeout: duration, sniffing.websocket: bool, sniffing.websocket.sampleRate: float, tunnel.ttl: duration, tunnel.direct: bool, ingress: string, tunnel: string, sd: string, mux.version: int, mux.keepaliveInterval: duration, mux.keepaliveDisabled: bool, mux.keepaliveTimeout: duration, mux.maxFrameSize: int, mux.maxReceiveBuffer: int, mux.maxStreamBuffer: int, mux.type: string, mux.maxStreamWindow: int, observePeriod (observer.period/observer.observePeriod): duration, observer.resetTraffic: bool, limiter.refreshInterval: duration, limiter.cleanupInterval: duration |
| `udp` | readTimeout: duration, idleTimeout: duration, http.keepalive: bool, proxyProtocol: int, sniffing: bool, sniffing.timeout: duration, sniffing.websocket: bool, sniffing.websocket.sampleRate: float, mitm.certFile (mitm.caCertFile): string, mitm.keyFile (mitm.caKeyFile): string, mitm.alpn: string, mitm.bypass: string, stateless: bool, bufferSize (readBufferSize/udp.bufferSize): int |
| `unix` | readTimeout: duration, sniffing: bool, sniffing.timeout: duration, mitm.certFile (mitm.caCertFile): string, mitm.keyFile (mitm.caKeyFile): string, mitm.alpn: string, mitm.bypass: string |

### listeners

| type | metadata |
|---|---|
| `dns` | mode: string, readBufferSize: int, readTimeout: duration, writeTimeout: duration, backlog: int, mptcp: bool |
| `dtls` | dtls.mtu (mtu): int, dtls.bufferSize (bufferSize): int, dtls.flightInterval (flightInterval): duration |
| `ftcp` | ttl: duration, readBufferSize: int, readQueueSize: int, backlog: int |
| `grpc` | grpc.backlog (backlog): int, grpc.insecure (grpcInsecure/insecure): bool, grpc.path (path): string, grpc.keepalive (keepalive/keepAlive): bool, grpc.keepalive.minTime (keepalive.minTime): duration, grpc.keepalive.time (keepalive.time): duration, grpc.keepalive.timeout (keepalive.timeout): duration, grpc.keepalive.permitWithoutStream (keepalive.permitWithoutStream): bool, grpc.keepalive.maxConnectionIdle (keepalive.maxConnectionIdle): duration, mptcp: bool, tcp.keepalive: bool, tcp.keepalive.idle: duration, tcp.keepalive.interval: duration, tcp.keepalive.count: int |
| `h2` | backlog: int, path: string, mptcp: bool |
| `h2c` | backlog: int, path: string, mptcp: bool |
| `h3` | pht.authorizePath (authorizePath): string, pht.pushPath (pushPath): string, pht.pullPath (pullPath): string, backlog: int, keepalive: bool, ttl: duration, handshakeTimeout: duration, maxIdleTimeout: duration, maxStreams: int |
| `http2` | backlog: int, mptcp: bool, keepalive: bool, keepalive.idle: duration, keepalive.interval: duration, keepalive.count: int |
| `http3` | backlog: int, keepAlive: bool, ttl: duration, handshakeTimeout: duration, maxIdleTimeout: duration, maxStreams: int, enableDatagrams: bool |
| `icmp` | backlog: int, keepalive: bool, ttl: duration, handshakeTimeout: duration, maxIdleTimeout: duration |
| `icmp6` | backlog: int, keepalive: bool, ttl: duration, handshakeTimeout: duration, maxIdleTimeout: duration |
| `kcp` | kcp.configFile (configFile/c): string, kcp.config (config): map, kcp.tcp (tcp): bool, kcp.key: string, kcp.crypt: string, kcp.mode: string, kcp.keepalive: int, kcp.interval: int, kcp.mtu: int, kcp.rcvwnd: int, kcp.sndwnd: int, kcp.smuxver: int, kcp.smuxbuf: int, kcp.streambuf: int, kcp.nocomp: bool, backlog: int |
| `mtcp` | mptcp: bool, reuseport: bool, mux.version: int, mux.keepaliveInterval: duration, mux.keepaliveDisabled: bool, mux.keepaliveTimeout: duration, mux.maxFrameSize: int, mux.maxReceiveBuffer: int, mux.maxStreamBuffer: int, mux.type: string, mux.maxStreamWindow: int, backlog: int, keepalive: bool, keepalive.idle: duration, keepalive.interval: duration, keepalive.count: int |
| `mtls` | backlog: int, mux.version: int, mux.keepaliveInterval: duration, mux.keepaliveDisabled: bool, mux.keepaliveTimeout: duration, mux.maxFrameSize: int, mux.maxReceiveBuffer: int, mux.maxStreamBuffer: int, mux.type: string, mux.maxStreamWindow: int, mptcp: bool, keepalive: bool, keepalive.idle: duration, keepalive.interval: duration, keepalive.count: int |
| `mws` | ws.path (path): string, ws.backlog (backlog): int, ws.handshakeTimeout (handshakeTimeout): duration, ws.readHeaderTimeout (readHeaderTimeout): duration, ws.readBufferSize (readBufferSize): int, ws.writeBufferSize (writeBufferSize): int, ws.enableCompression (enableCompression): bool, mux.version: int, mux.keepaliveInterval: duration, mux.keepaliveDisabled: bool, mux.keepaliveTimeout: duration, mux.maxFrameSize: int, mux.maxReceiveBuffer: int, mux.maxStreamBuffer: int, mux.type: string, mux.maxStreamWindow: int, ws.header (header): map, mptcp: bool, keepalive: bool, keepalive.idle: duration, keepalive.interval: duration, keepalive.count: int |
| `mwss` | ws.path (path): string, ws.backlog (backlog): int, ws.handshakeTimeout (handshakeTimeout): duration, ws.readHeaderTimeout (readHeaderTimeout): duration, ws.readBufferSize (readBufferSize): int, ws.writeBufferSize (writeBufferSize): int, ws.enableCompression (enableCompression): bool, mux.version: int, mux.keepaliveInterval: duration, mux.keepaliveDisabled: bool, mux.keepaliveTimeout: duration, mux.maxFrameSize: int, mux.maxReceiveBuffer: int, mux.maxStreamBuffer: int, mux.type: string, mux.maxStreamWindow: int, ws.header (header): map, mptcp: bool, keepalive: bool, keepalive.idle: duration, keepalive.interval: duration, keepalive.count: int |
| `ohttp` | header: map, mptcp: bool |
| `otls` | mptcp: bool |
| `pht` | authorizePath: string, pushPath: string, pullPath: string, backlog: int, mptcp: bool |
| `phts` | authorizePath: string, pushPath: string, pullPath: string, backlog: int, mptcp: bool |
| `quic` | backlog: int, cipherKey: string, keepAlive: bool, ttl: duration, handshakeTimeout: duration, maxIdleTimeout: duration, maxStreams: int, quic.enableDatagram (enableDatagram): bool |
| `red` | tproxy: bool, mptcp: bool, reuseport: bool |
| `redir` | tproxy: bool, mptcp: bool, reuseport: bool |
| `redirect` | tproxy: bool, mptcp: bool, reuseport: bool |
| `redu` | ttl: duration, readBufferSize: int |
| `rtcp` | - |
| `rudp` | ttl: duration, readBufferSize: int, readQueueSize: int, backlog: int |
| `runix` | - |
| `serial` | timeout (serial.timeout/listener.serial.timeout): duration |
| `ssh` | privateKeyFile: string, passphrase: string, authorizedKeys: string, backlog: int, mptcp: bool, keepalive: bool, keepalive.idle: duration, keepalive.interval: duration, keepalive.count: int |
| `sshd` | privateKeyFile: string, passphraseFromKeyring: bool, passphrase: string, authorizedKeys: string, backlog: int, mptcp: bool, keepalive: bool, keepalive.idle: duration, keepalive.interval: duration, keepalive.count: int |
| `stdio` | - |
| `tap` | name: string, net: string, mtu: int, gw: string, componentID: string, route: string, routes: strings |
| `tcp` | mptcp: bool, reuseport: bool, keepalive: bool, keepalive.idle: duration, keepalive.interval: duration, keepalive.count: int |
| `tls` | mptcp: bool, keepalive: bool, keepalive.idle: duration, keepalive.interval: duration, keepalive.count: int |
| `tun` | name (tun.name): string, peer (tun.peer): string, mtu (tun.mtu): int, router (tun.router): string, gw (tun.gw): string, net (tun.net): string, route (tun.route): string, routes (tun.routes): strings, dns (tun.dns): string, guid (tun.guid): string |
| `tungo` | name (tun.name): string, peer (tun.peer): string, mtu (tun.mtu): int, gw (tun.gw): string, net (tun.net): string, route (tun.route): string, routes (tun.routes): strings, dns (tun.dns): string, guid (tun.guid): string |
| `udp` | backlog: int, keepalive: bool, ttl (keepalive.ttl): duration, readBufferSize (udp.bufferSize): int, readQueueSize (recvQueueSize): int, stateless: bool |
| `unix` | - |
| `ws` | ws.path (path): string, ws.backlog (backlog): int, ws.handshakeTimeout (handshakeTimeout): duration, ws.readHeaderTimeout (readHeaderTimeout): duration, ws.readBufferSize (readBufferSize): int, ws.writeBufferSize (writeBufferSize): int, ws.enableCompression (enableCompression): bool, ws.header (header): map, mptcp: bool, keepalive: bool, keepalive.idle: duration, keepalive.interval: duration, keepalive.count: int |
| `wss` | ws.path (path): string, ws.backlog (backlog): int, ws.handshakeTimeout (handshakeTimeout): duration, ws.readHeaderTimeout (readHeaderTimeout): duration, ws.readBufferSize (readBufferSize): int, ws.writeBufferSize (writeBufferSize): int, ws.enableCompression (enableCompression): bool, ws.header (header): map, mptcp: bool, keepalive: bool, keepalive.idle: duration, keepalive.interval: duration, keepalive.count: int |
| `wt` | wt.path (path): string, backlog: int, keepalive: bool, ttl: duration, handshakeTimeout: duration, maxIdleTimeout: duration, maxStreams: int |

### connectors

| type | metadata |
|---|---|
| `direct` | action: string |
| `forward` | - |
| `http` | timeout: duration, header: map |
| `http2` | timeout: duration, header: map |
| `masque` | timeout (connectTimeout): duration |
| `relay` | connectTimeout: duration, nodelay: bool, mux.version: int, mux.keepaliveInterval: duration, mux.keepaliveDisabled: bool, mux.keepaliveTimeout: duration, mux.maxFrameSize: int, mux.maxReceiveBuffer: int, mux.maxStreamBuffer: int, mux.type: string, mux.maxStreamWindow: int |
| `router` | connectTimeout: duration, router.id: string |
| `serial` | - |
| `sni` | host: string, timeout: duration |
| `socks` | timeout: duration, notls: bool, relay: string, udp.bufferSize (udpBufferSize): int, udp.timeout: duration, mux.version: int, mux.keepaliveInterval: duration, mux.keepaliveDisabled: bool, mux.keepaliveTimeout: duration, mux.maxFrameSize: int, mux.maxReceiveBuffer: int, mux.maxStreamBuffer: int, mux.type: string, mux.maxStreamWindow: int |
| `socks4` | timeout: duration, disable4a: bool |
| `socks4a` | timeout: duration, disable4a: bool |
| `socks5` | timeout: duration, notls: bool, relay: string, udp.bufferSize (udpBufferSize): int, udp.timeout: duration, mux.version: int, mux.keepaliveInterval: duration, mux.keepaliveDisabled: bool, mux.keepaliveTimeout: duration, mux.maxFrameSize: int, mux.maxReceiveBuffer: int, mux.maxStreamBuffer: int, mux.type: string, mux.maxStreamWindow: int |
| `ss` | key: string, timeout: duration |
| `sshd` | - |
| `ssu` | key: string, timeout (connectTimeout): duration, udpBufferSize (udp.bufferSize): int |
| `tcp` | - |
| `tunnel` | connectTimeout: duration, tunnelID (tunnel.id): string, tunnel.weight: int, record.mode: string, mux.version: int, mux.keepaliveInterval: duration, mux.keepaliveDisabled: bool, mux.keepaliveTimeout: duration, mux.maxFrameSize: int, mux.maxReceiveBuffer: int, mux.maxStreamBuffer: int, mux.type: string, mux.maxStreamWindow: int |
| `unix` | - |
| `virtual` | action: string |

### dialers

| type | metadata |
|---|---|
| `direct` | - |
| `dtls` | dtls.mtu (mtu): int, dtls.bufferSize (bufferSize): int, dtls.flightInterval (flightInterval): duration |
| `ftcp` | - |
| `grpc` | grpc.insecure (grpcInsecure/insecure): bool, grpc.authority (grpc.host/host): string, grpc.path (path): string, grpc.keepalive (keepalive/keepAlive): bool, grpc.keepalive.time (keepalive.time): duration, grpc.keepalive.timeout (keepalive.timeout): duration, grpc.keepalive.permitWithoutStream (keepalive.permitWithoutStream): bool, grpc.minConnectTimeout (minConnectTimeout): duration, tcp.keepalive: bool, tcp.keepalive.idle: duration, tcp.keepalive.interval: duration, tcp.keepalive.count: int |
| `h2` | host: string, path: string, header: map |
| `h2c` | host: string, path: string, header: map |
| `h3` | pht.pushPath (pushPath): string, pht.pullPath (pullPath): string, host: string, keepalive: bool, ttl: duration, handshakeTimeout: duration, maxIdleTimeout: duration, maxStreams: int |
| `h3-masque` | host: string, keepAlive: bool, ttl: duration, handshakeTimeout: duration, maxIdleTimeout: duration, maxStreams: int |
| `http2` | - |
| `http3` | pht.pushPath (pushPath): string, pht.pullPath (pullPath): string, host: string, keepalive: bool, ttl: duration, handshakeTimeout: duration, maxIdleTimeout: duration, maxStreams: int |
| `icmp` | keepAlive: bool, ttl: duration, handshakeTimeout: duration, maxIdleTimeout: duration |
| `icmp6` | keepAlive: bool, ttl: duration, handshakeTimeout: duration, maxIdleTimeout: duration |
| `kcp` | kcp.configFile (configFile/c): string, kcp.config (config): map, kcp.tcp (tcp): bool, kcp.key: string, kcp.crypt: string, kcp.mode: string, kcp.keepalive: int, kcp.interval: int, kcp.mtu: int, kcp.rcvwnd: int, kcp.sndwnd: int, kcp.smuxver: int, kcp.smuxbuf: int, kcp.streambuf: int, kcp.nocomp: bool, handshakeTimeout: duration |
| `mtcp` | handshakeTimeout: duration, keepalive: bool, keepalive.idle: duration, keepalive.interval: duration, keepalive.count: int, mux.version: int, mux.keepaliveInterval: duration, mux.keepaliveDisabled: bool, mux.keepaliveTimeout: duration, mux.maxFrameSize: int, mux.maxReceiveBuffer: int, mux.maxStreamBuffer: int, mux.type: string, mux.maxStreamWindow: int |
| `mtls` | handshakeTimeout: duration, keepalive: bool, keepalive.idle: duration, keepalive.interval: duration, keepalive.count: int, mux.version: int, mux.keepaliveInterval: duration, mux.keepaliveDisabled: bool, mux.keepaliveTimeout: duration, mux.maxFrameSize: int, mux.maxReceiveBuffer: int, mux.maxStreamBuffer: int, mux.type: string, mux.maxStreamWindow: int |
| `mws` | ws.host (host): string, ws.path (path): string, mux.version: int, mux.keepaliveInterval: duration, mux.keepaliveDisabled: bool, mux.keepaliveTimeout: duration, mux.maxFrameSize: int, mux.maxReceiveBuffer: int, mux.maxStreamBuffer: int, mux.type: string, mux.maxStreamWindow: int, ws.handshakeTimeout (handshakeTimeout): duration, ws.readHeaderTimeout (readHeaderTimeout): duration, ws.readBufferSize (readBufferSize): int, ws.writeBufferSize (writeBufferSize): int, ws.enableCompression (enableCompression): bool, ws.header (header): map, ws.keepalive (keepalive): bool, ttl (keepalive.interval): duration, tcp.keepalive: bool, tcp.keepalive.idle: duration, tcp.keepalive.interval: duration, tcp.keepalive.count: int |
| `mwss` | ws.host (host): string, ws.path (path): string, mux.version: int, mux.keepaliveInterval: duration, mux.keepaliveDisabled: bool, mux.keepaliveTimeout: duration, mux.maxFrameSize: int, mux.maxReceiveBuffer: int, mux.maxStreamBuffer: int, mux.type: string, mux.maxStreamWindow: int, ws.handshakeTimeout (handshakeTimeout): duration, ws.readHeaderTimeout (readHeaderTimeout): duration, ws.readBufferSize (readBufferSize): int, ws.writeBufferSize (writeBufferSize): int, ws.enableCompression (enableCompression): bool, ws.header (header): map, ws.keepalive (keepalive): bool, ttl (keepalive.interval): duration, tcp.keepalive: bool, tcp.keepalive.idle: duration, tcp.keepalive.interval: duration, tcp.keepalive.count: int |
| `ohttp` | obfs.host (host): string, obfs.path (path): string, obfs.header (header): map |
| `ohttps` | obfs.host (host): string, obfs.path (path): string, obfs.header (header): map |
| `otls` | host: string |
| `pht` | pushPath: string, pullPath: string, host: string, header: map |
| `phts` | pushPath: string, pullPath: string, host: string, header: map |
| `quic` | cipherKey: string, keepAlive: bool, ttl: duration, handshakeTimeout: duration, maxIdleTimeout: duration, maxStreams: int, quic.enableDatagram (enableDatagram): bool |
| `serial` | - |
| `ssh` | privateKeyFile: string, passphraseFromKeyring: bool, passphrase: string, handshakeTimeout: duration, keepalive: bool, ttl (keepalive.interval): duration, keepalive.timeout: duration, keepalive.retries: int, tcp.keepalive: bool, tcp.keepalive.idle: duration, tcp.keepalive.interval: duration, tcp.keepalive.count: int |
| `sshd` | privateKeyFile: string, passphraseFromKeyring: bool, passphrase: string, handshakeTimeout: duration, keepalive: bool, ttl (keepalive.interval): duration, keepalive.timeout: duration, keepalive.retries: int, tcp.keepalive: bool, tcp.keepalive.idle: duration, tcp.keepalive.interval: duration, tcp.keepalive.count: int |
| `tcp` | keepalive: bool, keepalive.idle: duration, keepalive.interval: duration, keepalive.count: int |
| `tls` | handshakeTimeout: duration, keepalive: bool, keepalive.idle: duration, keepalive.interval: duration, keepalive.count: int |
| `udp` | - |
| `unix` | - |
| `utls` | handshakeTimeout: duration, keepalive: bool, keepalive.idle: duration, keepalive.interval: duration, keepalive.count: int, fingerprint: string |
| `virtual` | - |
| `ws` | ws.host (host): string, ws.path (path): string, ws.handshakeTimeout (handshakeTimeout): duration, ws.readHeaderTimeout (readHeaderTimeout): duration, ws.readBufferSize (readBufferSize): int, ws.writeBufferSize (writeBufferSize): int, ws.enableCompression (enableCompression): bool, ws.header (header): map, ws.keepalive (keepalive): bool, ttl (keepalive.interval): duration, tcp.keepalive: bool, tcp.keepalive.idle: duration, tcp.keepalive.interval: duration, tcp.keepalive.count: int |
| `wss` | ws.host (host): string, ws.path (path): string, ws.handshakeTimeout (handshakeTimeout): duration, ws.readHeaderTimeout (readHeaderTimeout): duration, ws.readBufferSize (readBufferSize): int, ws.writeBufferSize (writeBufferSize): int, ws.enableCompression (enableCompression): bool, ws.header (header): map, ws.keepalive (keepalive): bool, ttl (keepalive.interval): duration, tcp.keepalive: bool, tcp.keepalive.idle: duration, tcp.keepalive.interval: duration, tcp.keepalive.count: int |
| `wt` | wt.host (host): string, wt.path (path): string, keepalive: bool, ttl: duration, handshakeTimeout: duration, maxIdleTimeout: duration, maxStreams: int, wt.header (header): map |

## gost v2 (2.12.0)

A v2 node is a URL: `[scheme://][user:pass@host]:port[/remote][?params]`, where scheme = protocol+transport (for example `relay+wss`).


### Protocols

| name | |
|---|---|
| (empty) | auto: HTTP+SOCKS5 for -L, HTTP for -F |
| `http` | HTTP proxy |
| `https` | http+tls |
| `http2` | HTTP/2 proxy |
| `socks4` | SOCKS4 |
| `socks4a` | SOCKS4A |
| `socks5` | SOCKS5 (alias socks) |
| `socks` | SOCKS5 |
| `ss` | Shadowsocks |
| `ss2` | Shadowsocks AEAD (= ss since 2.10.1) |
| `ssu` | Shadowsocks UDP relay |
| `sni` | SNI proxy |
| `relay` | TCP/UDP relay (2.11+) |
| `tcp` | TCP local port forwarding |
| `udp` | UDP local port forwarding |
| `rtcp` | TCP remote port forwarding |
| `rudp` | UDP remote port forwarding |
| `forward` | forward (chain node: pass-through) |
| `direct` | direct |
| `remote` | remote |
| `red` | TCP transparent proxy (alias redirect) |
| `redirect` | TCP transparent proxy |
| `redu` | UDP transparent proxy (alias redirectu) |
| `redirectu` | UDP transparent proxy |
| `tun` | TUN device |
| `tap` | TAP device |
| `dns` | DNS proxy |
| `dot` | DNS over TLS (proxy) |
| `doh` | DNS over HTTPS (proxy) |
| `ftcp` | fake TCP |

### Transports

| name | |
|---|---|
| (empty) | default (tcp) |
| `tcp` | raw TCP |
| `tls` | TLS |
| `mtls` | multiplexed TLS |
| `ws` | WebSocket |
| `mws` | multiplexed WebSocket |
| `wss` | WebSocket over TLS |
| `mwss` | multiplexed WebSocket over TLS |
| `kcp` | KCP (UDP) |
| `quic` | QUIC (UDP) |
| `ssh` | SSH tunnel |
| `h2` | HTTP/2 (TLS) |
| `h2c` | HTTP/2 cleartext |
| `http2` | HTTP/2 |
| `obfs4` | obfs4 |
| `ohttp` | HTTP obfuscation |
| `otls` | TLS obfuscation |
| `ftcp` | fake TCP |
| `udp` | UDP |
| `vsock` | VM sockets |
| `rtcp` | remote TCP forwarding listener |
| `rudp` | remote UDP forwarding listener |
| `tun` | TUN device |
| `tap` | TAP device |
| `dns` | DNS listener |
| `redu` | UDP transparent proxy listener |
| `redirectu` | UDP transparent proxy listener |

### URL parameters

| param | kind | |
|---|---|---|
| `auth` | string | both |
| `secrets` | string | both |
| `bypass` | string | serve |
| `hosts` | string | serve |
| `dns` | string | serve |
| `prefer` | string | serve |
| `ttl` | duration | both |
| `timeout` | duration | both |
| `retry` | int | serve |
| `keepalive` | bool | both |
| `idle` | duration | both |
| `probe_resist` | string | serve |
| `knock` | string | serve |
| `ip` | string | chain |
| `strategy` | string | chain |
| `max_fails` | int | chain |
| `fail_timeout` | duration | chain |
| `fastest_count` | int | chain |
| `peer` | string | chain |
| `mbind` | bool | chain |
| `cert` | string | both |
| `key` | string | both |
| `ca` | string | both |
| `secure` | bool | chain |
| `path` | string | both |
| `host` | string | both |
| `agent` | string | chain |
| `compression` | bool | both |
| `rbuf` | int | both |
| `wbuf` | int | both |
| `c` | string | both |
| `tcp` | bool | both |
| `cipher` | string | both |
| `backlog` | int | serve |
| `queue` | int | serve |
| `ping` | duration | serve |
| `ssh_key` | string | both |
| `ssh_authorized_keys` | string | serve |
| `notls` | bool | both |
| `nodelay` | bool | chain |
| `net` | string | serve |
| `name` | string | serve |
| `mtu` | int | serve |
| `route` | string | serve |
| `gw` | string | serve |
| `mode` | string | serve |
| `whitelist` | string | serve |
| `blacklist` | string | serve |
| `proxyAgent` | string | serve |
| `httpTunnel` | bool | serve |
| `state-dir` | string | serve |
| `iat-mode` | string | both |

:::
