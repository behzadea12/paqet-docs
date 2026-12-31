# GOST: مرجع پروتکل‌ها و آپشن‌ها

پنل کانفیگ‌های GOST رو با فهرست آپشن‌های نسخه‌های پشتیبانی‌شده چک می‌کنه: **gost v3** ([go-gost/gost](https://github.com/go-gost/gost)) و **gost v2** ([ginuerzh/gost](https://github.com/ginuerzh/gost) 2.12.0). این صفحه همه‌ی نوع‌ها و آپشن‌هایی که پنل می‌شناسه رو فهرست می‌کنه. برای مفاهیم [GOST v2 / v3](./gost) رو بخون؛ راهنمای اصلی خود GOST توی [gost.run](https://gost.run/en/) و [v2.gost.run](https://v2.gost.run/en/) هست.

## اجزا چطور کار می‌کنن (از gost.run و v2.gost.run)

GOST **چی گفته می‌شه** رو از **چطور حمل می‌شه** جدا می‌کنه. توی v3 هر سرویس یه *handler* داره (پروتکل پراکسی یا فوروارد: http، socks5، relay، ss، فوروارد tcp/udp، rtcp/rudp، tunnel و...) و یه *listener* (کانال داده: tcp، tls، ws، grpc، kcp، quic و...). سمت کلاینت هم همینه: هر node یه *connector* داره (هم‌خانواده‌ی handler) و یه *dialer* (همون کانال listener). توی خط فرمان هر دو نیمه به شکل `protocol+channel` نوشته می‌شن، مثلاً `relay+wss://:443`. اگه فقط یه نیمه بدی، GOST نیمه‌ی دیگه رو با پیش‌فرض پر می‌کنه (کانال `tcp` یا handler `auto` یعنی http+socks5).

### پروتکل‌های پراکسی و فوروارد (handler / connector)

| پروتکل | کارش | آپشن‌های اصلی (پیش‌فرض) | مثال |
|---|---|---|---|
| `relay` | پروتکل خود GOST: هم پراکسی هم فوروارد، TCP و UDP با هم، یوزر/پسورد اختیاری. خودش رمز نداره؛ با tls، wss، quic و... ترکیبش کن | `nodelay` (false): هدر رو فوری بفرسته؛ برای پروتکل‌هایی که سرور اول حرف می‌زنه (FTP، MySQL، VNC) لازمه | سرور `gost -L relay+wss://user:pass@:443`، کلاینت `gost -L :1080 -F relay+wss://user:pass@IP:443` |
| `socks5` / `socks4` | SOCKS5 کامل (CONNECT، BIND، UDP ASSOCIATE، احراز هویت RFC1929). SOCKS4/4A فقط CONNECT | `udp` (false) رله‌ی UDP رو روشن می‌کنه، `udpBufferSize` (4096)، `bind` (false)، `notls` | `gost -L socks5://user:pass@:1080?udp=true` |
| `http` / `http2` | پراکسی HTTP (CONNECT) و پراکسی HTTP/2 | `probeResistance` (پراکسی رو پشت یه صفحه‌ی وب یا 404 قایم می‌کنه)، `knock` | `gost -L http://:8080` |
| `ss` / `ssu` | شدوساکس TCP / UDP. از 3.1.0 فقط رمزهای AEAD (`chacha20-ietf-poly1305`، `aes-128-gcm`، `aes-256-gcm` و...)؛ از 3.3.0 احراز هویت اجباریه | متد و پسورد توی بخش user؛ `nodelay` | `gost -L ss://chacha20-ietf-poly1305:pass@:8338` |
| `sni` | پراکسی SNI: ترافیک TLS/HTTP رو بدون باز کردن رمز با اسم هاست مسیریابی می‌کنه | `host` | `gost -L sni://:443` |
| `tcp` / `udp` | فوروارد پورت محلی: یه پورت محلی به یه مقصد ثابت، اختیاری از طریق chain | برای `udp`: `keepAlive`، `ttl` (5s)، `readBufferSize` | `gost -L tcp://:2222/10.0.0.2:22 -F relay+tls://IP:443` |
| `rtcp` / `rudp` | فوروارد پورت ریموت: یه پورت که **روی سرور اون‌طرف** باز می‌شه و به مقصد محلی برمی‌گرده (ریورس) | | `gost -L rtcp://:8080/127.0.0.1:80 -F relay+wss://IP:443` |
| `tunnel` | تانل ریورس پراکسی (شبیه Cloudflare Tunnel): کلاینت‌ها با یه `tunnel.id` (UUID) ثبت می‌شن؛ سرور یه entrypoint باز می‌کنه و با اسم هاست (ingress) مسیریابی می‌کنه | `tunnel.id`، `tunnel.weight` (1، بین 1 تا 255)، `entrypoint`، `ingress` | سرور `gost -L tunnel://:8421?entrypoint=:80` |
| `red` / `redu` | پراکسی شفاف (iptables REDIRECT/TPROXY) برای TCP / UDP | `tproxy`، `sniffing` | رول iptables روی سرور لازمه |
| `tun` / `tap` | VPN لایه‌ی ۳ / ۲ با دستگاه TUN/TAP | `net`، `mtu` (1350)، `route` | CAP_NET_ADMIN لازمه |
| `dns` | پراکسی/فورواردر DNS (upstream با UDP، TCP، DoT، DoH) | فهرست upstream با `dns`، `ttl`، `prefer` | `gost -L dns://:53?dns=1.1.1.1` |
| `forward` | node عبوری توی chain: استریم بدون تغییر به hop بعدی داده می‌شه | | داخل chainها |

### کانال‌های داده (listener / dialer)

| کانال | چیه | آپشن‌ها (پیش‌فرض) | کی استفاده کنیم |
|---|---|---|---|
| `tcp` | TCP ساده | | مسیر مطمئن یا وقتی دیتا خودش رمز داره |
| `tls` / `mtls` | TLS؛ `mtls` روی یه اتصال TLS مالتی‌پلکس (smux/yamux) اضافه می‌کنه | گواهی: `certFile`/`keyFile`/`caFile` (خالی باشه یه گواهی خودامضا ساخته می‌شه)؛ روی کلاینت `secure` + `serverName` برای چک گواهی | کانال رمزدار پیش‌فرض |
| `ws` / `wss` / `mws` / `mwss` | WebSocket، روی TLS (`wss`)، مالتی‌پلکس (`m*`) | `path` (`/ws`)، `host`، `header`؛ mux: `mux.version` (1)، `mux.keepaliveInterval` (10s)، `mux.keepaliveTimeout` (30s)، `mux.maxFrameSize` (32768)، `mux.maxReceiveBuffer` (4194304)، `mux.maxStreamBuffer` (65536)، `mux.type` (smux؛ yamux از 3.3.0) | پشت CDN (کلادفلر) |
| `grpc` | استریم gRPC، پیش‌فرض با TLS | `grpc.insecure` (بدون رمز)، `host`، `path` (`/GostTunel/Tunnel`، دو طرف باید یکی باشه)، `keepalive` (false)، `keepalive.time`، `keepalive.timeout` | CDN با پشتیبانی gRPC، `grpc_pass` انجین‌ایکس |
| `h2` / `h2c` | تانل HTTP/2 با / بدون TLS | `path`، `host` | مسیرهایی که فقط HTTP/2 رد می‌کنن |
| `pht` / `phts` | تانل HTTP ساده با GET/POST، برای سرویس‌های HTTP بدون CONNECT | `authorizePath` (`/authorize`)، `pushPath` (`/push`)، `pullPath` (`/pull`)، باید یکی باشن | پراکسی‌های HTTP خیلی محدود |
| `http3` / `wt` | PHT روی HTTP/3، یا WebTransport | `path` | وقتی UDP/443 بازه |
| `kcp` | KCP روی UDP (kcp-go، پیش‌فرض‌ها مثل kcptun) | `kcp.key`، `kcp.crypt`، `kcp.mode` (fast)، `kcp.mtu`، `kcp.keepalive`، `kcp.interval`، `kcp.tcp` (TCP جعلی)، `kcp.smuxver`، یا فایل کامل `kcp.configFile` (JSON) | لینک پرافت وقتی UDP رد می‌شه |
| `quic` | QUIC (quic-go). HTTP روی QUIC همون HTTP/3 نیست | `keepalive`، `ttl` (فاصله‌ی heartbeat)، `handshakeTimeout`، `maxIdleTimeout` | UDP رد می‌شه، استریم‌های موازی زیاد |
| `dtls` | DTLS روی UDP (pion/dtls)، TLS برای فوروارد UDP | آپشن‌های TLS | UDP رمزدار |
| `ssh` / `sshd` | حالت تانل SSH، یا فوروارد پورت استاندارد SSH (`sshd` با OpenSSH هم کار می‌کنه) | یوزر/پسورد یا `privateKeyFile` / `authorizedKeys` | وقتی فقط SSH مجازه |
| `icmp` | دیتا داخل ICMP echo | `keepalive` | فقط پینگ رد می‌شه |
| `ohttp` / `otls` | مبهم‌سازی HTTP / TLS (به سبک simple-obfs) | `host` | استتار سبک بدون TLS واقعی |
| `ftcp` | TCP جعلی (بسته‌ی خام، شبیه UDP) | | root لازمه |

### نکته‌های gost v2

v2 همون شکل URL رو داره (`gost -L scheme://[user:pass@][host]:port[/remote][?params] -F ...`) و فایل JSON به شکل `{"ServeNodes": [...], "ChainNodes": [...], "Routes": [...]}`. فرق‌های اصلی با v3: توی فایل جدایی handler/listener نیست، شدوساکس می‌تونه رمزهای stream قدیمی داشته باشه، `mws`/`mwss`/`mtls` مالتی‌پلکس می‌دن، `obfs4` و `simple-obfs` (`ohttp`/`otls`) کانال هستن، و `probe_resist` (`code:404`، `web:URL`، `host:ADDR`، `file:PATH`) همراه `knock` یه پراکسی HTTP/HTTPS/HTTP2 رو از اسکنرها قایم می‌کنه. KCP توی v2 با `c=kcp.json` یا همون کلیدهای kcptun تنظیم می‌شه.

### ایران↔خارج

ترکیب رایج GOST یه handler **relay** روی یه کانال رمزداره: `relay+wss` از طریق CDN، `relay+tls` یا `relay+mtls` روی IP مستقیم، `relay+kcp` یا `relay+quic` وقتی UDP رد می‌شه و TCP محدود شده. برای حالت ریورس (سرور خارج به ایران وصل بشه) از `rtcp`/`rudp` یا handler `tunnel` استفاده کن. `socks5` یا `http` رو بدون پسورد روی پورت عمومی باز نذار.

## فهرست کامل آپشن‌ها

::: v-pre


## gost v3

توی v3 هر **سرویس** = handler (پروتکلی که با کلاینت حرف می‌زنه) + listener (روش دریافت: tcp، tls، ws، kcp، quic و...). یه **chain** از **hop**ها ساخته می‌شه، هر hop یه فهرست **node** و هر node = connector (پروتکل به پروکسی بعدی) + dialer (روش اتصال). کلیدهای metadata زیر metadata: همون handler، listener، connector یا dialer می‌رن.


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

هر نود نسخهٔ ۲ یک URL است: `[scheme://][user:pass@host]:port[/remote][?params]`؛ scheme = پروتکل+ترنسپورت (مثلاً `relay+wss`).


### پروتکل‌ها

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

### ترنسپورت‌ها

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

### پارامترهای URL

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
