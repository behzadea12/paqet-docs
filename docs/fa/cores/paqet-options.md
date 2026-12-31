# پکت: همه‌ی آپشن‌های هسته

این صفحه همه‌ی کلیدهای کانفیگ هسته‌ی paqet (YAML v1) رو فهرست می‌کنه؛ همون کلیدهایی که پنل توی ویرایشگر تانل زیر **همه‌ی آپشن‌ها** نشون می‌ده. توضیح هر کلید از مستندات خود هسته اومده و به فارسی ترجمه شده؛ اسم کلیدها و مقدارها انگلیسی مونده. پیش‌فرض‌ها از جدول پیش‌فرض پنل اومده و ستون **از نسخه** اولین نسخه‌ی هسته‌ایه که اون کلید رو می‌خونه؛ کلید بدون نسخه توی همه‌ی نسخه‌های پشتیبانی‌شده هست. پنل کلیدی که نسخه‌ی انتخاب‌شده‌ی هسته نمی‌شناسه رو قبول نمی‌کنه.

اول [پکت](./paqet) و [پروتکل‌های پکت](./paqet-protocols) رو بخون؛ بیشتر تانل‌ها فقط فیلدهای فرم ساخت رو لازم دارن. این صفحه برای وقتیه که دنبال یه تنظیم مشخص هستی.

::: v-pre


## سطح بالا

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `role` | string |  |  |  |
| `strict` | bool |  |  | Strict هشدارهای مربوط به کلیدهای ناشناخته/غلط املایی YAML و تنظیمات ناامن رو به خطای بارگذاری تبدیل می‌کنه. پیش‌فرض false: هر دو فقط لاگ می‌شن، تا کانفیگ‌هایی که کلید نسخه‌های دیگه یا تنظیمات آزمایشگاهی دارن کار کنن. کانفیگ‌های جدید از نمونه‌های همراه strict: true می‌گیرن (4.26.0). |
| `log_format` | string |  |  | نام دیگه‌ی log.format از v3.9.0 |

## `api`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `listen` | string |  | v4.0.1 |  |
| `token_file` | string |  | v4.1.0 |  |

## `clients[]`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `name` | string |  | v4.11.0 |  |
| `key` | string |  | v4.11.0 |  |
| `server_name` | string |  | v4.19.0 | 4.19.0: SNI برای tls/quic (روی سیم دیده می‌شه) |

## `forward[]`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `listen` | string |  |  |  |
| `target` | string |  |  |  |
| `protocol` | string |  |  | tcp / udp / tcp+udp |
| `proxy_protocol` | bool |  |  | v3.8.0 (اسم‌های Backhaul): proxy_protocol یه هدر PROXY v1 با آدرس واقعی کلاینت به مقصد می‌فرسته؛ accept_udp روی همون پورت UDP رو هم فوروارد می‌کنه (مثل protocol: tcp+udp). |
| `accept_udp` | bool |  |  |  |

## `http_inbound[]`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `listen` | string |  | v4.18.0 |  |
| `username` | string |  | v4.18.0 |  |
| `password` | string |  | v4.18.0 |  |
| `allow_from` | list |  | v4.18.0 | IP یا CIDRهای مبدأ کلاینت که اجازه‌ی استفاده از این listener رو دارن (خالی = هر کسی که بهش برسه). |

## `http_inbound[].users[]`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `username` | string |  | v4.19.0 |  |
| `password` | string |  | v4.19.0 |  |

## `limits`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `memory_soft_mb` | int |  | v4.11.0 | محدودیت نرم حافظه‌ی Go (GC نزدیکش بیشتر کار می‌کنه؛ سقف سفت نیست). 0 = خاموش. |
| `max_conns` | int |  | v4.11.0 | اتصال‌های رله‌شده‌ی هم‌زمان (کلاینت: اتصال‌های پذیرفته‌شده‌ی forward / socks5؛ سرور: استریم‌های تانل به مقصدها)؛ بیشتر از این فوراً رد می‌شن. 0 = نامحدود. |
| `queue` | int |  | v4.11.0 | تا این تعداد اتصال بالای max_conns به‌جای رد شدن (تا 10 ثانیه) منتظر یه جای خالی می‌مونن. 0 = فوراً رد کن. [اختیاری] |
| `udp` | bool |  | v4.11.0 | جریان‌های فوروارد UDP هم جزو max_conns حساب می‌شن (جریان جدید بالای سقف دور ریخته می‌شه). false = فقط TCP / socks5. [اختیاری، client] |

## `limits.rate`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `up` | string |  | v4.28.0 |  |
| `down` | string |  | v4.28.0 |  |
| `per_conn_up` | string |  | v4.28.0 |  |
| `per_conn_down` | string |  | v4.28.0 |  |
| `burst_kb` | int |  | v4.28.0 | اندازه‌ی سطل؛ 0 = یک چهارم ثانیه از نرخ (حداقل 64 KB). |

## `listen`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `addr` | string |  |  |  |
| `alt_ports` | list:int |  | v4.39.0 | پورت‌های مقصد اضافه روی همون IP که addr داره. خالی = فقط addr. بعد از یه هندشیک ناموفق یا اتصال دوباره‌ی health، طرف وصل‌شونده پورت بعدی رو امتحان می‌کنه. حداکثر 16. [4.39.0، client، اختیاری] |
| `udp_max_conns` | int | 4096 |  | فقط سمت سرور (listen:). udp_max_conns کل سوکت‌های UDP رله‌شده‌ی همه‌ی کلاینت‌ها رو محدود می‌کنه (0: 4096). udp_max_per_client اون‌ها رو برای هر IP کلاینت محدود می‌کنه تا یه کلاینت همه‌ی جاها رو نگیره (0: بدون سقف برای هر کلاینت). |
| `udp_max_per_client` | int |  |  |  |
| `deny_private` | bool |  |  | مقصدهای TCP/UDP کلاینت که به loopback، خصوصی، link-local، CGNAT یا آدرس نامشخص resolve می‌شن رو رد کن. پیش‌فرض خاموش: کلاینت احراز هویت‌شده مثل قبل می‌تونه به شبکه‌های محلی سرور برسه. [server، پیش‌فرض false] |
| `deny_private_allow` | list |  | v4.36.0 | ورودی‌های IP یا CIDR که وقتی deny_private روشنه هنوز قابل دسترس می‌مونن (مقصدهای خصوصی عمدی). وقتی deny_private خاموشه خالی و بی‌استفاده‌ست. حداکثر 64 مورد. [4.36.0، server، اختیاری] |

## `listen.bridge`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.21.1 |  |
| `upstreams` | list |  | v4.21.1 | فایل‌های کانفیگ کلاینت hop(های) بعدی، هر کدوم یه تانل. |
| `mode` | string |  | v4.21.1 | "failover" (پیش‌فرض) = اولین upstreamی که استریم رو باز کنه؛ "round_robin" = هر استریم از upstream بعدی شروع می‌کنه. |
| `direct` | list |  | v4.21.1 | مقصدهایی که به‌جاش از همین سرور dial می‌شن (IP، CIDR یا پسوند هاست مثل ".ir"). |
| `auth` | string |  | v4.28.0 | "key" روی این سرور کلید ترنسپورت رو اجباری می‌کنه تا bridge یه پراکسی باز نباشه؛ خالی = بدون تغییر (چک جدیدی نیست). [4.28.0، اختیاری] |

## `listen.bridge.health`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.28.0 |  |
| `interval` | int |  | v4.28.0 | فاصله‌ی ثانیه‌ای بین پراب‌ها (پیش‌فرض 15، 5 تا 300). |
| `timeout_ms` | int |  | v4.28.0 | timeout_ms برای هر پراب (پیش‌فرض 3000، 200 تا 60000). |
| `target` | string |  | v4.28.0 | host:port مقصد که از طریق upstream باز می‌شه (پیش‌فرض 1.1.1.1:443). |

## `log`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `level` | string |  |  |  |
| `rate_limit` | int | 10 |  | v3.9.0: حداکثر خط برای هر قالب پیام در دقیقه (محافظ سیل لاگ). پیش‌فرض 10؛ با -1 خاموش می‌شه. |
| `format` | string |  |  | حالت CrowdSec از v3.9.0: قالب "crowdsec" رویدادهای امنیتی رو به‌شکل خطوط JSON می‌نویسه (crowdsec_path = فایل جدا که با SIGHUP دوباره باز می‌شه). |
| `crowdsec_path` | string |  |  |  |

## `log.events`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `path` | string |  | v4.18.0 |  |
| `only` | list |  | v4.18.0 |  |

## `metrics`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  |  |  |
| `listen` | string |  |  |  |
| `path` | string |  |  |  |

## `network`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `interface` | string |  |  |  |
| `guid` | string |  |  |  |
| `packet_engine` | string | "afpacket" |  | v3.12.0: موتور بسته‌ی خام برای kcp/quic/icmp/pck: "pcap" (پیش‌فرض، libpcap) یا "afpacket" (اگه باز نشه به pcap برمی‌گرده). جای network.pcap.io رو می‌گیره (که هنوز قبول می‌شه). |
| `port_hop` | bool |  |  | port_hop برای هر اتصال و هر اتصال دوباره / چرخش یه پورت مبدأ محلی آزاد تصادفی از port_range ("min-max") انتخاب می‌کنه، به‌جای یه پورت ثابت. پیش‌فرض خاموش (رفتار قدیم). [فقط client] |
| `port_range` | string | "40000-40100" |  |  |
| `rx_checksum` | bool |  | v4.34.0 | مسیرهای خام سگمنت TCP دریافتی که checksum payloadش غلطه رو دور می‌ریزن (internal/socket/rxcsum.go)؛ false رفتار قدیم رو نگه می‌داره. [4.34.0، پیش‌فرض روشن] |

## `network.conn_packet`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.29.0 |  |
| `local_ip` | string |  | v4.29.0 |  |
| `peer_ip` | string |  | v4.29.0 |  |
| `mtu` | int |  | v4.29.0 |  |

## `network.firewall_guard`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.19.0 |  |
| `tag` | string |  | v4.19.0 | پسوند کامنت (پیش‌فرض: پورت مسیر) |

## `network.halfduplex`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.28.0 |  |
| `down_port` | int |  | v4.28.0 | پورت محلی که سرور بهش می‌فرسته؛ 0 = یه پورت آزاد تصادفی برای هر اتصال. [client] |
| `refresh` | int |  | v4.28.0 | فاصله‌ی hello، پیش‌فرض 20 (1 تا 300). [client، ثانیه] |
| `key` | string |  | v4.28.0 | راز مشترک (حداقل 16 کاراکتر)؛ خالی = کلید ترنسپورت. |

## `network.ipv4`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `addr` | string |  |  |  |
| `router_mac` | string |  |  |  |

## `network.ipv6`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `addr` | string |  |  |  |
| `router_mac` | string |  |  |  |

## `network.pcap`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `sockbuf` | int | client: 4194304, server: 8388608 |  |  |
| `io` | string | "afpacket" |  | backend ورودی/خروجی خام از v3.11.0 (اختیاری): "pcap" (پیش‌فرض، libpcap) یا "afpacket" (سوکت AF_PACKET لینوکس، فیلتر پورت BPF داخل کرنل، دسته‌های recvmmsg/sendmmsg، بافرهای بازیافتی). همون فریم‌ها روی سیم؛ اگه سوکت باز نشه به pcap برمی‌گرده. |
| `batch` | int | 32 |  | تعداد بسته در هر فراخوانی recvmmsg/sendmmsg (afpacket، پیش‌فرض 32، 1 تا 256). |
| `shared` | bool |  |  | همه‌ی اتصال‌های raw پروسه روی یه اینترفیس، یه سوکت AF_PACKET دریافت و ارسال مشترک دارن (فقط afpacket، پیش‌فرض true). هر اتصال پورت TCP خودش رو نگه می‌داره، پس روی سیم چیزی عوض نمی‌شه. |

## `network.service_reply`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.19.0 |  |
| `kind` | string |  | v4.19.0 | http / tls / ssh / auto (پیش‌فرض http) |
| `body` | string |  | v4.19.0 | بدنه‌ی HTTP یا بنر SSH اختیاری |
| `full` | bool |  | v4.45.0 | مثل سرویس واقعی جواب بده: HTTP بر اساس متد و مسیر (200 / 404 / 405 / 400، HEAD بدون بدنه، preface برای h2)، بنر SSH و بعدش key exchange init. [4.45.0، اختیاری] |

## `network.tcp`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `mimic` | bool |  |  | از v3.5.0 پیش‌فرض true |
| `local_flag` | list | ["PA", "PA", "A"] |  |  |
| `remote_flag` | list | ["PA", "PA", "A"] |  |  |
| `flag_mode` | string |  |  | flag_mode (M3) نحوه‌ی انتخاب فلگ‌های TCP بسته‌های دیتا رو تعیین می‌کنه: "auto" بر اساس ترافیک مثل یه پشته‌ی TCP واقعی: دیتاگرام‌های فقط-ACK در KCP به‌شکل A (ACK خالص)، سگمنت‌های دیتای تمام‌اندازه به‌شکل A، و سگمنت‌های کوتاه (آخر یه burst نوشتن) به‌شکل PA. "cycle" فهرست ثابت local_flag رو برای هر بسته می‌چرخونه (رفتار قبلی)…. |
| `syn_first` | bool |  | v3.12.18 | syn_first همون network.tcp.syn_firstه (v3.12.18 اختیاری؛ از v3.12.19 پیش‌فرض TRUE). فقط ریورس pck، باید در هر دو طرف یکی باشه: dialer ریورس (سرور، خارج) خودش هندشیک mimic رو انجام می‌ده (S، SA، A، بعد دیتا) و listener ریورس (کلاینت، ایران) با SA جواب می‌ده، پس یه جریان دیگه با یه بسته‌ی دیتای خالی شروع نمی‌شه…. |
| `skip_syn_wait` | bool |  | v4.48.0 | جریان سروری که اولین بسته‌ی خروجیش SYN پیدا نمی‌کنه معمولاً تا 200 ms منتظرش می‌مونه. با روشن کردن این، وقتی دیتای طرف مقابل از قبل روی اون جریان رسیده (SYNش گم شده یا جریان بیرون انداخته شده، پس SYNی نمیاد) این انتظار حذف می‌شه. |
| `ttl` | string | "64" |  | واقع‌گرایی IP روی سیم (H2). TTL_ برابر "64" (پیش‌فرض) یا "auto" برای خوندن پیش‌فرض کرنل از /proc/sys/net/ipv4/ip_default_ttl. DF_ بیت Don't-Fragment در ipv4 رو ست می‌کنه (پیش‌فرض true، مثل لینوکس برای PMTUD). هر دو موقع validate به TTL/DF تبدیل می‌شن. |
| `df` | bool | true |  |  |
| `wscale` | int | 7 |  | wscale شیفت window scale در TCPه که روی SYN/SYN-ACK هندشیک mimic اعلام می‌شه. پیش‌فرض 7 مثل لینوکس جدید. طبق RFC 7323 بین 0 تا 14. |
| `mss` | int |  |  | MSS اعلام‌شده روی SYN/SYN-ACK هندشیک رو override می‌کنه (536 تا 65535)، به‌عنوان مقدار ipv4؛ ipv6 این منهای 20 رو اعلام می‌کنه. 0 (پیش‌فرض) رفتار فعلی رو نگه می‌داره: MTU اینترفیس منهای 40 (ipv4) / منهای 60 (ipv6). |
| `fin` | bool | true |  | FIN_ (H4) بستن شبیه TCP رو موقع بسته شدن آروم جریان فعال می‌کنه: طرف بستن‌کننده FIN/ACK می‌فرسته (seq = SND.NXT، FIN یکی مصرف می‌کنه)، طرف مقابل ACK می‌کنه و با FIN/ACK خودش جواب می‌ده، و ACK آخر تمومش می‌کنه. پیش‌فرض true. peerهای قدیمی بسته‌های اضافه رو نادیده می‌گیرن. |
| `fin_confirm_ms` | int | 1000 | v4.49.0 | FIN طرف مقابل که سشن ما رو می‌بنده (بستن غیرفعال) اول فقط یه اشاره‌ست. سشن فقط وقتی بسته می‌شه که تا این چند میلی‌ثانیه دیتای جدیدی از طرف مقابل نرسه؛ دیتای جدید ثابت می‌کنه FIN تزریقی بوده و نادیده گرفته می‌شه. 0 = پیش‌فرض (1000)؛ -1 = خاموش: فوری بسته می‌شه (4.48.0). |

## `network.tcp.pcap`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `sockbuf` | int |  |  |  |
| `io` | string |  |  | backend ورودی/خروجی خام از v3.11.0 (اختیاری): "pcap" (پیش‌فرض، libpcap) یا "afpacket" (سوکت AF_PACKET لینوکس، فیلتر پورت BPF داخل کرنل، دسته‌های recvmmsg/sendmmsg، بافرهای بازیافتی). همون فریم‌ها روی سیم؛ اگه سوکت باز نشه به pcap برمی‌گرده. |
| `batch` | int |  |  | تعداد بسته در هر فراخوانی recvmmsg/sendmmsg (afpacket، پیش‌فرض 32، 1 تا 256). |
| `shared` | bool |  |  | همه‌ی اتصال‌های raw پروسه روی یه اینترفیس، یه سوکت AF_PACKET دریافت و ارسال مشترک دارن (فقط afpacket، پیش‌فرض true). هر اتصال پورت TCP خودش رو نگه می‌داره، پس روی سیم چیزی عوض نمی‌شه. |

## `network.tcp.syn_auth`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.7.0 |  |
| `key` | string |  | v4.7.0 | راز مشترک (حداقل 16 کاراکتر). خالی = کلید ترنسپورت (kcp.key / carrier.key / ...). |

## `network.tpacket`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `profile` | string |  |  | low / balanced / throughput |
| `block_size` | int |  |  | بایت، مضربی از اندازه‌ی صفحه (4096) |
| `frame_size` | int |  |  | بایت، حداقل 2048، توان 2 پیشنهاد می‌شه |
| `block_count` | int |  |  | تعداد بلاک‌ها در حلقه |
| `timeout_ms` | int |  |  | تایم‌اوت بازنشستگی بلاک در TPACKET_V3 (ms) |
| `version` | int |  |  | 3 (پیش‌فرض) یا 2 |
| `fanout` | bool |  |  | عضو یه گروه PACKET_FANOUT بشه (پیش‌فرض false) |
| `fanout_group` | int |  |  | 1 تا 65535 (پیش‌فرض 0x5051)؛ برای هر پروسه باید یکتا باشه! |
| `fanout_mode` | string | "hash" |  | hash (پیش‌فرض) / lb / cpu |

## `network.xdp`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `mode` | string |  | v4.23.0 | auto (اول native، بعد generic)، native یا generic (skb). |
| `queue` | int |  | v4.23.0 | Queue صف RX/TX کارت شبکه‌ست که bind می‌شه (پیش‌فرض 0). |
| `zerocopy` | bool |  | v4.23.0 | zerocopy از درایور umem بدون کپی می‌خواد (اگه نشد به حالت کپی برمی‌گرده). |
| `frame_size` | int |  | v4.23.0 | frame_size اندازه‌ی تکه‌ی umem به بایته (پیش‌فرض 2048، 2048 تا 4096). |
| `num_frames` | int |  | v4.23.0 | num_frames تعداد تکه‌های umemه (پیش‌فرض 4096، 256 تا 65536، توان دو). |

## `redirect[]`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `listen` | string |  | v4.19.0 |  |
| `mode` | string |  | v4.19.0 | redirect (پیش‌فرض) / tproxy |
| `allow_from` | list |  | v4.19.0 |  |

## `reload`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v3.14.0 |  |

## `server`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `addr` | string |  |  |  |
| `alt_ports` | list:int |  | v4.39.0 | پورت‌های مقصد اضافه روی همون IP که addr داره. خالی = فقط addr. بعد از یه هندشیک ناموفق یا اتصال دوباره‌ی health، طرف وصل‌شونده پورت بعدی رو امتحان می‌کنه. حداکثر 16. [4.39.0، client، اختیاری] |
| `udp_max_conns` | int | 4096 |  | فقط سمت سرور (listen:). udp_max_conns کل سوکت‌های UDP رله‌شده‌ی همه‌ی کلاینت‌ها رو محدود می‌کنه (0: 4096). udp_max_per_client اون‌ها رو برای هر IP کلاینت محدود می‌کنه تا یه کلاینت همه‌ی جاها رو نگیره (0: بدون سقف برای هر کلاینت). |
| `udp_max_per_client` | int |  |  |  |
| `deny_private` | bool |  |  | مقصدهای TCP/UDP کلاینت که به loopback، خصوصی، link-local، CGNAT یا آدرس نامشخص resolve می‌شن رو رد کن. پیش‌فرض خاموش: کلاینت احراز هویت‌شده مثل قبل می‌تونه به شبکه‌های محلی سرور برسه. [server، پیش‌فرض false] |
| `deny_private_allow` | list |  | v4.36.0 | ورودی‌های IP یا CIDR که وقتی deny_private روشنه هنوز قابل دسترس می‌مونن (مقصدهای خصوصی عمدی). وقتی deny_private خاموشه خالی و بی‌استفاده‌ست. حداکثر 64 مورد. [4.36.0، server، اختیاری] |

## `server.bridge`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.21.1 |  |
| `upstreams` | list |  | v4.21.1 | فایل‌های کانفیگ کلاینت hop(های) بعدی، هر کدوم یه تانل. |
| `mode` | string |  | v4.21.1 | "failover" (پیش‌فرض) = اولین upstreamی که استریم رو باز کنه؛ "round_robin" = هر استریم از upstream بعدی شروع می‌کنه. |
| `direct` | list |  | v4.21.1 | مقصدهایی که به‌جاش از همین سرور dial می‌شن (IP، CIDR یا پسوند هاست مثل ".ir"). |
| `auth` | string |  | v4.28.0 | "key" روی این سرور کلید ترنسپورت رو اجباری می‌کنه تا bridge یه پراکسی باز نباشه؛ خالی = بدون تغییر (چک جدیدی نیست). [4.28.0، اختیاری] |

## `server.bridge.health`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.28.0 |  |
| `interval` | int |  | v4.28.0 | فاصله‌ی ثانیه‌ای بین پراب‌ها (پیش‌فرض 15، 5 تا 300). |
| `timeout_ms` | int |  | v4.28.0 | timeout_ms برای هر پراب (پیش‌فرض 3000، 200 تا 60000). |
| `target` | string |  | v4.28.0 | host:port مقصد که از طریق upstream باز می‌شه (پیش‌فرض 1.1.1.1:443). |

## `socks5[]`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `listen` | string |  |  |  |
| `username` | string |  |  |  |
| `password` | string |  |  |  |
| `allow_from` | list |  | v4.0.1 | IP یا CIDRهای مبدأ کلاینت که اجازه‌ی استفاده از این listener رو دارن (خالی = هر کسی که بهش برسه)، و مقصدهایی که رد می‌کنه (CONNECT و UDP). هر مورد deny_to یه IP، یه CIDR یا (4.28.0) یه دامنه / پسوند هاست مثل "evil.example" یا ".ads" هست (بدون حساسیت به حروف با هاست CONNECT مقایسه می‌شه). [4.0.1، ACL اختیاری] |
| `deny_to` | list |  | v4.0.1 |  |

## `socks5[].users[]`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `username` | string |  | v4.19.0 |  |
| `password` | string |  | v4.19.0 |  |

## `stats`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  |  |  |
| `interval` | int | 30 |  | ثانیه، پیش‌فرض 30، حداقل 5 |
| `path` | string | "/var/lib/paqet/stats.json" |  | پیش‌فرض /var/lib/paqet/stats.json |
| `http` | string |  |  | "127.0.0.1:PORT"، خالی = خاموش |
| `prometheus` | bool |  |  | پرومتئوس از v3.10.0 (به‌صورت metrics: در سطح بالا هم قبول می‌شه) |
| `prometheus_listen` | string |  |  | پیش‌فرض 127.0.0.1:9100 |
| `prometheus_path` | string |  |  | پیش‌فرض /metrics |
| `dashboard` | bool |  | v4.0.1 | یه صفحه‌ی HTML در &lt;http&gt;/dashboard که JSON آمار رو مرتب می‌خونه (stats.http لازمه). [4.0.1 اختیاری] |
| `alert_reconnects` | int |  | v4.0.1 | وقتی توی 10 دقیقه این تعداد اتصال دوباره رخ بده یه رویداد هشدار "reconnect_alert" لاگ کن. [4.0.1 اختیاری، 0 = خاموش] |

## `transport`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `protocol` | string |  |  |  |
| `conn` | int | server/kcp: 3, client/kcp: 16, webrtc: 3, grpc: 3, sshlike: 3, carrier: 3, ws: 3, hysteria2: 4, xhttp: 3, shadowtls: 3, tls: 3, dns: 1, cloud: 3, icmp: 1, quic: 4, reality: 3 |  |  |
| `session_engine` | string |  | v4.11.0 | "new" (پیش‌فرض از 4.6.0؛ مدیر سشن یکپارچه، internal/session، با hello قابلیت‌ها) یا "legacy" (کد slot/health/reconnect نسخه‌ی 3.12.27 که برای انصراف نگه داشته شده). v2: transport.session.engine. از EngineNew استفاده کن، نه مقدار خام. |
| `stagger` | bool |  |  | Stagger (M1) برقراری اتصال‌ها رو در زمان پخش می‌کنه: یه مکث تصادفی U[stagger_min، stagger_max] میلی‌ثانیه قبل از باز کردن هر اتصال اضافه، و قبل از اتصال دوباره‌ی هر slot بعد از شکست / FIN سرور، تا اتصال‌های conn:N هیچ‌وقت هم‌زمان وصل نشن. |
| `stagger_min` | int | 200 |  | میلی‌ثانیه، پیش‌فرض 50 |
| `stagger_max` | int | 800 |  | میلی‌ثانیه، پیش‌فرض 400 |
| `conn_lifetime` | int |  |  | conn_lifetime (M1)، ثانیه: هر اتصال رو بعد از conn_lifetime×U[0.7,1.3] بچرخون (برای هر اتصال و هر چرخش جدا انتخاب می‌شه)، فقط وقتی هیچ استریمی نداره، با روش اول ساختن بعد قطع کردن. 0 (پیش‌فرض) = هیچ‌وقت نچرخون. |
| `flow_age` | int |  | v4.43.0 | هر اتصال رو بعد از flow_age×U[0.8,1.2] به یه جریان تازه منتقل کن (سشن جدید، پورت مبدأ جدید) حتی وقتی استریم داره؛ قبلی 1 ثانیه بعد بسته می‌شه. انتقال جریان dial تازه می‌کنه. برای مسیرهایی که یه جریان رو چند ثانیه بعد از شروعش محدود می‌کنن. |
| `flow_bytes` | int |  | v4.44.0 | هر اتصال رو وقتی استریم‌های TCPش حدود flow_bytes×U[0.8,1.2] (هر دو جهت) روش جابه‌جا کردن به یه جریان تازه منتقل کن. برای مسیرهایی که یه جریان رو بعد از یه حجم مشخص محدود می‌کنن. نیازها و انتقال مثل flow_age؛ یکی یا هر دو. [4.44.0، اختیاری، client، 64 KiB تا 16 GiB، 0 = خاموش] |
| `half_close` | bool |  |  | half_close نیمه‌بسته شدن TCP رو رله می‌کنه: وقتی یه طرف ارسالش تموم می‌شه (EOF)، فقط همون جهت بسته می‌شه و جواب هنوز برمی‌گرده (درخواست، EOF، جواب). پیش‌فرض false: اولین طرفی که تموم کنه هر دو جهت رو می‌بنده، مثل قبل. |
| `sticky` | bool |  |  | v3.9.0 تحمل بسته شدن مسیر (اختیاری): sticky هیچ‌وقت سشنی که هنوز بازه رو به‌خاطر health check ناموفق یا چرخش کنار نمی‌ذاره وقتی اتصال‌های جدید شکست می‌خورن، و keepalive_tolerance رو پیش‌فرض 3 می‌کنه. keepalive_tolerance همه‌ی تایم‌اوت‌های keepalive در smux رو ضرب می‌کنه (1 تا 20). |
| `keepalive_tolerance` | int | 1 |  |  |
| `zombie_fast` | bool |  |  | یه health ping که توی مهلت 3 ثانیه‌ش pong نگرفته در حالی که KCP سرور هنوز جواب می‌ده (ACK می‌رسه) و لایه‌ی smux در تمام این مدت چیزی تحویل نداده، یعنی سرور دیگه این سشن رو نمی‌شناسه: فوراً دوباره وصل شو، نه بعد از 2*smuxkalive (20 ثانیه) سکوت smux. |
| `pool` | int | client/quic: 2, client/kcp: 4, client/hysteria2: 2 |  | این تعداد اتصال بیکار با هندشیک کامل اضافه آماده نگه دار (0 = خاموش، پیش‌فرض). slotی که اتصالش بمیره یا بچرخه (conn_lifetime / port_hop) به‌جای dial فوراً یکی گرم می‌گیره؛ استخر توی پس‌زمینه با فاصله‌های نامنظم دوباره پر می‌شه. حداکثر 16. [client] |
| `standby_backup` | int |  | v4.29.0 | این تعداد اتصال بیکار با هندشیک کامل روی اولین عضو fallback نگه دار تا failover تقریباً فوری باشه. 0 = خاموش (پیش‌فرض). transport.fallback لازمه. حداکثر 16. استخر گرم اصلی (transport.pool) تغییری نمی‌کنه. [4.29.0، اختیاری، client] |
| `mux` | string | "smux" |  | v3.12.0: مالتی‌پلکسر استریم برای همه‌ی ترنسپورت‌های مبتنی بر smux ("smux" پیش‌فرض / "yamux")؛ هر دو طرف باید یکی باشن. |
| `mux_small_first` | int |  | v4.20.0 | فریم‌هایی تا این تعداد بایت (DNS، کلیدزدن‌ها، نوشتن‌های هم‌اندازه‌ی ACK) قبل از فریم‌های حجیم توی صف فرستاده می‌شن. 0 = خاموش (round robin منصفانه مثل قبل). [4.20.0، محلی، smux] |
| `udp_priority` | bool |  | v4.28.0 | استریم‌های UDP هر فریم دیتا رو برای خط فوری shaper علامت می‌زنن تا UDP حساس به تأخیر پشت TCP حجیم گیر نکنه. روی سیم تغییری نیست. پیش‌فرض false. [4.28.0، اختیاری، smux] |
| `tcpbuf` | int | 32768 |  |  |
| `udpbuf` | int | 16384 |  |  |
| `fallback` | string |  |  | "tls"، "reality"، "ws"، "grpc" یا "xhttp" بعد از fallback_after تلاش ناموفق پشت سر هم (پیش‌فرض 2؛ یه اتصال وقتی یه ping جواب pong بگیره موفق حساب می‌شه) اتصال‌های جدید رو از kcp/quic به اون ترنسپورت می‌بره، و هر fallback_retry ثانیه (پیش‌فرض 300، بین 30 تا 86400) دوباره ترنسپورت اصلی رو امتحان می‌کنه. |
| `fallback_after` | int |  |  |  |
| `fallback_retry` | int |  |  |  |
| `fallback_kind` | string |  | v3.15.0 | گروه تانل. "" / "fallback" = رفتار بالا (یه fallback). "failover" = یه فهرست مرتب: اول fallback، بعد fallback_tunnels (همون اسم‌های fallback، هر کدوم با بخش خودش)؛ بعد از fallback_after تلاش ناموفق روی یه عضو، عضو بعدی استفاده می‌شه، ترنسپورت اصلی هر fallback_retry ثانیه پراب می‌شه و یه پراب…. |
| `fallback_tunnels` | list |  | v4.11.0 |  |
| `fallback_score` | string |  | v4.34.0 | "" / "rtt" = خونه (home) به عضوی منتقل می‌شه که میانگین متحرک زمان مسابقه‌ش وقتی به‌وضوح بهتره (20% و 15 ms) بهترینه، یا وقتی خونه توی مسابقه رد شده؛ "first" = اولین عضوی که هر مسابقه رو تموم کنه خونه می‌شه (رفتار قبل از 4.34.0). v2: transport.fallback.score. [4.34.0، fallback_kind auto] |
| `probe_cache` | string |  | v4.21.1 | یه فایل paqet probe --cache؛ با fallback_kind برابر failover یا auto، گروه به‌جای عضو اصلی (در auto: به‌جای اولین مسابقه) از بهترین عضو رتبه‌بندی‌شده‌ی این سرور شروع می‌کنه. اگه از probe_cache_ttl ثانیه (پیش‌فرض 86400) قدیمی‌تر باشه نادیده گرفته می‌شه. v2: transport.fallback.probe_cache(_ttl). [4.21.1، client، اختیاری] |
| `probe_cache_ttl` | int |  | v4.21.1 |  |
| `shaping` | bool |  |  | یه کلید برای همه‌ی آپشن‌های شکل‌دهی ترافیک (kcp: padding، pad_dist exp، نوسان delack، نوسان سبک ارسال؛ quic: padding، size_jitter؛ tls: mimic). آپشن‌هایی که صریح ست شدن اولویت دارن. پیش‌فرض false. padding در kcp به peerهای v2.8 به بعد نیاز داره. |
| `stripe` | int | 1 |  | هر سشن رو روی این تعداد اتصال زیرین موازی ببر (1 تا 16). پیش‌فرض 1 = خاموش، روی سیم تغییری نیست. سرور v2.9 به بعد لازمه (هم سشن تکه‌تکه و هم ساده رو قبول می‌کنه). [client، tls/reality/ws/grpc/xhttp و استفاده‌ی fallback اون‌ها] |
| `stripe_peers` | list |  | v4.29.0 | آدرس‌های زیرین برای stripe چندسروره. وقتی خالی نباشه هر مورد یه ساقه (حداکثر 16)؛ Stripe برای تعداد نادیده گرفته می‌شه. خالی = اتصال به همون آدرس مثل قبل. همه‌ی peerها باید برای سرهم‌شدن به یه پروسه‌ی سرور برسن. پیش‌فرض خاموش. [4.29.0، اختیاری، client] |
| `config_check` | bool |  | v4.28.0 | موقع اتصال تنظیمات «باید یکسان» رو با سرور مقایسه کن و اون‌هایی که فرق دارن رو لاگ کن. [4.28.0، اختیاری، client] |

## `transport.app_mimic`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.20.0 |  |
| `profile` | string |  | v4.20.0 | web (پیش‌فرض) / video / idle / file |
| `file` | string |  | v4.29.0 | پروفایل YAML از paqet pcapprofile (اندازه‌ها/فاصله‌ها). وقتی ست بشه Profile می‌تونه "file" باشه یا اسم فایل بمونه؛ پریست‌ها نادیده گرفته می‌شن. [4.29.0، اختیاری] |
| `budget` | int |  | v4.20.0 | Budget ترافیک پوششی هر سشن رو به KB/s محدود می‌کنه (پیش‌فرض 32). |

## `transport.carrier`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `type` | string | tls: "tls", ws: "wssmux", carrier: "tcpmux" |  |  |
| `base` | string | "tcp" |  |  |
| `security` | string | tls: "tls", ws: "tls", carrier: "none" |  |  |
| `framing` | string | tls: "raw", ws: "ws", carrier: "raw" |  |  |
| `service_name` | string | "paqet.Tunnel" |  | قاب‌بندی grpc از v3.8.0: /&lt;service_name&gt;/Tun |
| `decoy` | string |  |  | v3.9.0 (سرور): decoy برای احراز هویت ناموفق، transport.reverse.decoy رو ببین. forward:H:P از 4.8.0 روی carrierهای tls، ws، h2، grpc و http_upgrade هم سایت رو سرویس می‌ده (web fallback). |
| `probe_guard` | bool |  | v4.50.0 | اتصالی که قبل از احراز هویت شکست بخوره (fet_prefix، front از نوع http_proxy/shadowsocks، هندشیک امنیتی، http_upgrade، احراز کلید، تایم‌اوت بی‌صدا) هیچ‌وقت فوراً بسته نمی‌شه: بدون decoy، برای 3 تا 20 ثانیه‌ی تصادفی خونده و دور ریخته می‌شه و بعد با یه FIN معمولی بسته می‌شه (decoy "close")، پس پراب‌کننده هیچ بسته شدن فوری نمی‌بینه…. |
| `noise_tag` | bool |  | v4.51.0 | فقط security noise، هر دو طرف: کلاینت درست بعد از اولین کلید هندشیکش یه برچسب کلیددار می‌فرسته (HMAC روی یه شمارنده‌ی دقیقه‌ای و کلید هندشیکش)؛ سرور چکش می‌کنه (اختلاف ساعت تا حدود دو دقیقه) و replayها رو قبل از نوشتن حتی یه بایت رد می‌کنه. برچسب غایب یا غلط هیچ جوابی نمی‌گیره. طرف با برچسب و بدون برچسب با هم کار نمی‌کنن. [4.51.0، اختیاری، پیش‌فرض false] |
| `mode` | string |  |  | "" / auto / bond / multipath (4.1.0) / hash (4.18.0) |
| `probe_interval` | int | 300 |  | auto: ثانیه بین پراب‌های دوباره (پیش‌فرض 300) |
| `addr` | string |  |  | کلاینت: host:port سرور |
| `listen` | string |  |  | سرور: آدرس listen |
| `key` | string |  |  |  |
| `auth_skew_sec` | int |  | v4.35.0 | سرور auth helloهایی که timestamp مخفیشون بیشتر از 5 دقیقه اختلاف داره رو رد می‌کنه (replay بعد از ری‌استارت) و کلید رو به کلاینت هم ثابت می‌کنه، که بعد از اون این اثبات رو الزامی می‌کنه. |
| `strict_auth` | bool |  |  |  |
| `auth_padding` | bool |  | v4.11.0 | پدینگ با طول تصادفی بعد از auth hello و جواب سرور (طول‌ها از کلید و nonce ساخته می‌شن، چیزی بدون رمز فرستاده نمی‌شه). با peerی که خاموشش کرده سازگار نیست. [4.8.0، هر دو طرف، اختیاری] |
| `replay_file` | string |  | v4.11.0 | کش replay مربوط به auth hello رو توی این فایل نگه دار تا ری‌استارت helloهای چند دقیقه‌ی اخیر رو فراموش نکنه. |
| `quic_reset` | bool |  | v3.13.1 | listener از نوع quic یه کلید stateless-reset ساخته‌شده از کلید carrier می‌گیره، پس بعد از ری‌استارت به اتصال‌های قدیمی طرف مقابل با stateless reset جواب می‌ده و اون‌ها فوراً دوباره وصل می‌شن به‌جای انتظار برای تایم‌اوت بیکاری ۶۰ ثانیه‌ای QUIC (وقتی سرویس quic متوقف شود، حدود ۶۰ ثانیه و گاهی حدود ۸۰ ثانیه). |
| `sni` | string | tls: "www.microsoft.com", ws: "www.bing.com", carrier: "www.bing.com" |  | tls: SNI در ClientHello (پیش‌فرض www.bing.com) |
| `server_name` | string | tls: "www.microsoft.com", ws: "localhost", carrier: "www.bing.com" |  | tls: CN گواهی ساخته‌شده از کلید (پیش‌فرض = sni) |
| `cert` | string |  |  | سرور tls: گواهی واقعی (در غیر این صورت ساخته‌شده از کلید + پین‌شده) |
| `cert_key` | string |  |  |  |
| `fingerprint` | string | "firefox" |  | اثر انگشت uTLS کلاینت tls (پیش‌فرض firefox) |
| `host` | string | tls: "www.microsoft.com", ws: "www.bing.com", carrier: "www.bing.com" |  | هدر Host برای ws/h2 (پیش‌فرض = sni) |
| `path` | string | tls: "/api/v1/stream", ws: "/paqet", carrier: "/api/v1/stream" |  | مسیر ws/h2 (پیش‌فرض /api/v1/stream) |
| `cipher` | string |  | v4.20.0 | رمز رکورد. "" فقط ChaCha20-Poly1305 رو نگه می‌داره؛ با هر مقداری پاسخ‌دهنده هر دو رمز رو قبول می‌کنه و آغازگر chacha20-poly1305، aes-256-gcm، یا با auto روی CPUهایی که دستور AES دارن AES-GCM می‌فرسته. [4.20.0، security noise] |
| `noise_pattern` | string |  | v4.20.0 | "ik" = Noise IKpsk2 با کلیدهای ثابت ساخته‌شده از کلید به‌جای NNpsk0. [4.20.0، security noise، هر دو طرف] |
| `session_ticket` | bool |  | v4.20.0 | از سرگیری سشن TLS 1.3. کلیدهای تیکت سرور از کلید carrier ساخته می‌شن (بعد از ری‌استارت باقی می‌مونن)؛ کلاینت تیکت‌ها رو کش می‌کنه. دیتای 0-RTT نداره. [4.20.0، security tls / base quic] |
| `chrome_initial` | bool |  | v4.20.0 | اولین بسته‌های Initial مثل کروم بازسازی می‌شن (ClientHello به فریم‌های CRYPTO به‌هم‌ریخته با PING و PADDING تقسیم می‌شه). [4.20.0، base quic، client] |
| `udp_gso` | bool |  | v4.20.0 | دیتاگرام‌های دسته‌ای KCP به یه peer با یه ارسال UDP_SEGMENT (GSO) می‌رن و سوکت با UDP_GRO دریافت می‌کنه؛ فقط محلی، بدون تغییر روی سیم. [4.20.0، base udp، لینوکس] |
| `preset` | string | tls: "speed", ws: "speed" |  | پریست کارایی / سوکت: speed / stable / lowmem ("" = stable). |
| `smuxbuf` | int | 4194304 |  |  |
| `streambuf` | int | 2097152 |  |  |
| `smuxkalive` | int | tls: 10, ws: 10, carrier: 15 |  |  |
| `sockbuf` | int | tls: 4194304, ws: 4194304 |  | بایت SO_SNDBUF/SO_RCVBUF (0 = کرنل) |
| `keepalive` | int | 15 |  | ثانیه‌های TCP keepalive |
| `tcp_cc` | string |  |  |  |
| `max_age` | int |  |  | ضدسانسور: هر اتصال carrier رو بعد از max_age ثانیه بچرخون (بستن و دوباره وصل شدن) (pool-rotate، 0 = خاموش؛ ±20% نوسان). |
| `max_bytes` | int |  | v4.18.0 | یه اتصال carrier رو وقتی حدود این تعداد بایت (±20%) برده بچرخون، همون‌طور که max_age می‌کنه، تا هیچ جریانی از محدودیت حجم هر جریان بزرگ‌تر نشه. 0 = خاموش. [4.18.0، client، اختیاری] |
| `tls_fragment` | string |  |  | tls_fragment ClientHello رو تقسیم می‌کنه: "" / "off" (پیش‌فرض)، "tlshello" (چند رکورد TLS در یه نوشتن TCP، مثل fragment packets: tlshello در xray)، "tcp" (یه رکورد در چند سگمنت TCP)، "both" (چند رکورد، هر کدوم سگمنت TCP خودش). |
| `tls_fragment_size` | string | "40-120" |  | بازه‌ی "min-max" بایت برای هر تکه (پیش‌فرض "40-120"). |
| `tls_fragment_delay` | string | "5-15" |  | بازه‌ی "min-max" میلی‌ثانیه بین تکه‌ها برای tcp/both (پیش‌فرض "5-15"). |
| `record_min` | int |  |  | شکل‌دهی رکورد بعد از هندشیک. نوشتن‌ها به رکوردهای TLS با اندازه‌ی تصادفی در بازه‌ی [record_min، record_max] بریده می‌شن و نوشتن‌های خیلی کوچیک تا coalesce_ms ادغام می‌شن. 0 = خاموش. [بایت] |
| `record_max` | int |  |  |  |
| `coalesce_ms` | int |  |  |  |
| `ech` | bool |  |  | Encrypted Client Hello (ترنسپورت‌های CDN؛ یه زون CDN با ECH روشن لازمه، مثلاً کلادفلر). SNI بیرونی اسم عمومی سرویس‌دهنده می‌شه و sni/host داخل بخش رمزشده می‌مونن. v3.5.0: برای کلاینت‌های CDN پیش‌فرض روشن. |
| `ech_config` | string |  |  | ECHConfigList ثابت به base64 (lookup در DNS رو رد می‌کنه). |
| `ech_domain` | string | "crypto.cloudflare.com" |  | اسمی که رکورد DNS از نوع HTTPSش تنظیمات ECH سرویس‌دهنده رو داره (پیش‌فرض "crypto.cloudflare.com"). |
| `ech_dns` | list | ["1.1.1.1:53", "208.67.222.222:53", "178.22.122.100:53"] |  | سرورهای DNS با UDP ساده برای اون lookup (پیش‌فرض 1.1.1.1، 208.67.222.222، 178.22.122.100). |
| `smuxktimeout` | int |  |  | smuxktimeout (هر دو)، ثانیه: تایم‌اوت keepalive در smux (وقتی این مدت چیزی نرسه سشن بسته می‌شه). 0 = 4 × smuxkalive (مقدار ثابت قدیم). روی خط‌های کند یا پرافت بیشترش کن. |
| `tcp_cc` | string |  |  | کنترل ازدحام TCP کرنل که روی سوکت‌های TCP این ترنسپورت ست می‌شه، مثلاً "bbr". خالی (پیش‌فرض) پیش‌فرض سیستم رو نگه می‌داره. فقط محلی، روی سیم سازگار. [هر دو، v3.2.0، مثل tcp-cc در WatTunnel] |
| `pool` | int | 1 |  | ---- v3.7.0 (مسیر کرنلی به سبک Backhaul؛ همه اختیاری، 0/"" = رفتار قدیم) Pool: سشن‌های smux (جریان‌های جدای TCP/UDP) که برای هر slot از transport.conn از قبل ساخته می‌شن؛ استریم‌های جدید به سشن زنده‌ای که کمترین بار رو داره می‌رن و سشن‌های مرده توی پس‌زمینه جایگزین می‌شن (connection_pool / mux_con در Backhaul). 0/1 = یه سشن (v3.6…). |
| `pool_max` | int | 1 |  | وقتی سشن‌ها شلوغ می‌شن سرور می‌تونه از کلاینت بخواد استخر رو تا pool_max بزرگ کنه (aggressive_pool در Backhaul). [control لازمه] |
| `control` | bool |  |  | یه استریم کنترلی اختصاصی برای هر سشن (heartbeat با RTT، تشخیص سشن مرده، بزرگ کردن استخر به دستور سرور). هر دو طرف باید روشنش کنن. |
| `heartbeat` | int | 10 |  | ثانیه‌های heartbeat کنترل (پیش‌فرض 10) |
| `mux_version` | int | 2 |  | تنظیم smux (mux_* در Backhaul). پیش‌فرض‌ها: نسخه‌ی 2، فریم 32768. |
| `mux_framesize` | int | 32768 |  |  |
| `nodelay` | bool | true |  | تنظیم سوکت (nodelay / mss / so_rcvbuf / so_sndbuf در Backhaul). پیش‌فرض true (پیش‌فرض Go) |
| `mss` | int |  |  |  |
| `so_rcvbuf` | int |  |  |  |
| `so_sndbuf` | int |  |  |  |
| `write_batch` | int |  |  | فریم‌های کوچیک smux رو توی یه نوشتن تا این تعداد بایت ادغام کن (رکورد TLS و syscall کمتر). 0 = خاموش. |
| `dial_timeout` | int | 10 |  | ثانیه (پیش‌فرض 10) |
| `kcp_nodelay` | int |  |  | base از نوع UDP: تصحیح خطای پیش‌روی KCP (fec در WatTunnel/BackPack). تنظیم KCP برای baseهای بسته‌ای (udp/kcp، pck، icmp) از v3.11.0. ست نشده = مقدارهای داخلی (nodelay 1، interval 20، resend 2، nc 1، پنجره 1024 / پریست، mtu 1350). توافق نمی‌شه: پنجره‌ها و interval محلی‌ان؛ mtu باید در هر دو طرف توی مسیر جا بشه. |
| `kcp_interval` | int |  |  | میلی‌ثانیه، 10 تا 5000 |
| `kcp_resend` | int |  |  |  |
| `kcp_nc` | int |  |  |  |
| `kcp_sndwnd` | int |  |  |  |
| `kcp_rcvwnd` | int |  |  |  |
| `kcp_mtu` | int |  |  | KCPMTU بزرگ‌ترین سگمنتیه که این طرف می‌فرسته؛ طرف مقابل هر اندازه‌ای تا 1500 رو قبول می‌کنه، پس دو طرف می‌تونن فرق داشته باشن (MTU جهت‌دار). |
| `mtu_auto` | bool |  | v4.28.0 | یه بار موقع dial مقدار MTU مسیر UDP رو پراب کن و kcp_mtu رو بهش محدود کن (حداقل 576، حداکثر kcp_mtu یا 1350). پیش‌فرض false = kcp_mtu ثابت مثل الان. TCP کرنل هنوز از PMTUD لینوکس استفاده می‌کنه. [4.28.0، اختیاری] |
| `kcp_idle_interval` | int |  |  | سشنی که kcp_idle_after ثانیه (پیش‌فرض 5) ترافیک نداشته با این فاصله‌ی کندتر به‌جای kcp_interval تیک می‌خوره؛ هر نوشتن یا بسته‌ی دریافتی فوراً فاصله‌ی سریع رو برمی‌گردونه. فقط محلی (بدون تغییر روی سیم). [ms، 0 = خاموش] |
| `kcp_idle_after` | int |  |  |  |
| `kcp_idle_quiet` | bool |  | v4.42.0 | مثل transport.kcp.idle_quiet؛ heartbeatها، pingها و keepaliveها دیگه سشن رو از تیک بیکاری بیرون نگه نمی‌دارن و kcp_idle_after برای heartbeat بالا نمی‌ره. [4.42.0، اختیاری، فقط محلی] |
| `kcp_ack_delay` | bool |  |  | ACKهای KCP رو در هر kcp_interval دسته‌ای بفرست، نه یکی بلافاصله بعد از هر ورودی. زیر بار بسته‌ی ACK کمتر (سربار کمتر روی carrierهای pck/icmp/udp) به قیمت حداکثر یه interval تأخیر بیشتر برای ACK. [v3.12.4، اختیاری، فقط محلی، پیش‌فرض false] |
| `kcp_congestion` | string |  | v4.11.0 | کنترل ازدحام فرستنده‌ی KCP روی base بسته‌ای، مثل transport.kcp.congestion: bbr (مدل تأخیر/پهنای باند با pacing)، true (cwnd خود KCP) یا false (هیچ). ست نشده kcp_nc رو نگه می‌داره. فقط زمان‌بندی ارسال عوض می‌شه. [4.11.0، اختیاری، فقط محلی] |
| `brutal_up` | int |  | v4.28.0 | نرخ ارسال وقتی kcp_congestion برابر brutal باشه (پیش‌فرض 100). فقط محلی؛ طرف مقابل چیزی لازم نداره. [4.28.0، Mbps] |
| `fec_data` | int |  |  |  |
| `fec_parity` | int |  |  |  |
| `fake_sni` | string |  |  | قبل از ClientHello واقعی یه ClientHello فریب با این SNI تزریق کن (بخش network: با interface + MAC روتر لازمه، مثل fake_sni در پروتکل tls). [client، security tls، جهت forward] |
| `fake_sni_mode` | string | "seq" |  | seq (پیش‌فرض) / ttl / overlap / synfin / blender |
| `fake_sni_ttl` | int | 3 |  | حالت ttl (پیش‌فرض 3) |
| `verify` | string | ws: "system" |  | "" / pin = گواهی پین‌شده‌ی ساخته‌شده از کلید (وقتی cert ست شده، CA سیستم)، system = CA سیستم (CDN / گواهی واقعی)، none = بدون چک. [client tls] |
| `face` | string |  | v4.0.0 | ظاهر بسته‌های مسیر خام: "tls" هر بسته رو مثل یه رکورد application-data در TLS قاب می‌کنه، "ssh" مثل یه بسته‌ی باینری SSH (بعد از یه خط identification). خالی / "none" = بسته‌های ساده‌ی pck (سیم 3.16.1). [4.0.0، اختیاری، فقط base pck] |

## `transport.carrier.bgp_mimic`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.29.0 |  |

## `transport.carrier.compress`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.19.0 |  |
| `level` | int |  | v4.19.0 |  |

## `transport.carrier.dns`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `mode` | string |  | v3.12.20 | "resolver" (پیش‌فرض) از Resolverهای بازگشتی استفاده می‌کنه؛ "raw" (v3.11.0) UDP با قالب DNS رو مستقیم به سرور authoritative خارج (dns.addr / server.addr) می‌فرسته، بدون resolver وسط. [client] |
| `addr` | string |  | v3.12.20 | host:port سرور authoritative خارج. خالی = server.addr (موقع بارگذاری پر می‌شه). [client، mode=raw] |
| `domain` | string |  | v3.12.20 | زونی که (با رکورد NS) به سرور واگذار شده، مثلاً "t.example.com". هر کوئری به شکل &lt;data&gt;.&lt;domain&gt;ه. [هر دو] |
| `resolvers` | list |  | v3.12.20 | resolverهای بازگشتی، که طبق resolver_mode استفاده می‌شن. |
| `resolver_mode` | string |  | v3.12.20 | "round_robin" (پیش‌فرض) یا "latency" (resolver فعالی که الان سریع‌تره رو ترجیح می‌ده؛ تا گرم شدن به round_robin برمی‌گرده). [client] |
| `listen` | string |  | v3.12.20 | آدرس UDP سرور authoritative (پیش‌فرض ":53"). [server] |
| `listen_tls` | string |  | v3.12.20 | آدرس listen اختیاری DoT، مثلاً ":853". tls_cert و tls_key لازمه. خالی: DoT خاموش (رفتار فعلی). [server] |
| `tls_cert` | string |  | v3.12.20 | مسیرهای PEM برای listen_tls. [server] |
| `tls_key` | string |  | v3.12.20 |  |
| `key` | string |  | v3.12.20 | راز مشترک، حداقل 16 کاراکتر؛ کلید رمز بلاکی KCP رو دقیقاً مثل transport.kcp.key می‌سازه. [هر دو] |
| `stateless_reset` | bool |  | v3.12.20 | سرور به بسته‌های یه گفتگوی KCP که نمی‌شناسه (ری‌استارت شده) با یه reset احراز هویت‌شده جواب می‌ده و کلاینت فوراً دوباره وصل می‌شه به‌جای بعد از 4 health check ناموفق (حدود 60 ثانیه). یه بلاک رمزدار لازمه. |
| `conv_stamp` | bool |  | v4.49.1 | مثل transport.kcp.conv_stamp. طرف وصل‌شونده شناسه‌ی گفتگوش رو مهر می‌زنه؛ سرور شروع سشن کهنه یا تکراری رو دور می‌ریزه. با peerهای قدیمی سازگاره (tnet/kcp/convstamp.go). [هر دو، 4.49.1، پیش‌فرض true] |
| `replay_guard` | bool |  | v4.49.1 | مثل transport.icmp.replay_guard. [server، 4.49.1، پیش‌فرض false] |
| `block` | string |  | v3.12.20 | رمز KCP، همون اسم‌های transport.kcp.block (پیش‌فرض "aes"؛ "null"/"none" رد می‌شن). [هر دو] |
| `rr` | string |  | v3.12.20 | نوع رکورد جواب / کوئری: "txt" (پیش‌فرض)، "null" یا "cname". هر دو طرف باید یکی باشن. برای مقایسه README رو ببین. [هر دو] |
| `mtu` | int |  | v3.12.20 | حداکثر اندازه‌ی دیتاگرام KCP به بایت. 0 (پیش‌فرض) = بیشترین چیزی که توی اسم یه کوئری برای Domain جا می‌شه (برای دامنه‌ی 13 کاراکتری حدود 138). دو طرف باید برابر باشن؛ مقدار کوچیک‌تر مجازه. [هر دو] |
| `peer_idle_sec` | int |  | v4.28.0 | چند ثانیه یه کلاینت DNS ساکت می‌تونه بمونه قبل از دور ریختن صفش (پیش‌فرض 120؛ قبلاً ثابت 2 دقیقه). [server، 4.28.0، اختیاری] |
| `inflight` | int |  | v3.12.20 | حداکثر کوئری‌های دیتای هم‌زمان (پیش‌فرض 64). [client] |
| `pollers` | int |  | v3.12.20 | کوئری‌های long-poll که وقتی کلاینت چیزی برای فرستادن نداره برای گرفتن دیتای برگشتی باز نگه داشته می‌شن (پیش‌فرض 2). [client] |
| `qps` | int |  | v3.12.20 | سقف نرم کوئری در ثانیه روی همه‌ی resolverها (0 = نامحدود، رفتار قبلی). مثلاً 50 تا 200 در برابر resolverهای عمومی بذار تا کلاینت رو محدود یا بن نکنن. [client] |
| `auto` | bool |  | v3.12.20 | inflight، qps (اگه ست شده باشه به‌عنوان سقف) و اندازه‌ی دیتاگرام upstream (حداکثر mtu) رو با نسبت شکست و RTT اندازه‌گیری‌شده تطبیق بده. پیش‌فرض false: تنظیمات دستی بدون تغییر استفاده می‌شن. [client] |
| `hold` | int |  | v3.12.20 | Hold (سرور)، ms: یه poll خالی چقدر باز نگه داشته بشه تا دیتای برگشتی برسه قبل از جواب خالی (پیش‌فرض 400؛ خیلی کمتر از تایم‌اوت resolverها نگهش دار). |
| `timeout` | int |  | v3.12.20 | Timeout (کلاینت)، ms: انتظار هر کوئری برای جواب (پیش‌فرض 1500). |
| `max_response` | int |  | v3.12.20 | سقف اندازه‌ی جواب UDP به بایت (پیش‌فرض 1232، اندازه‌ی رایج EDNS0؛ هیچ‌وقت بیشتر از اندازه‌ای که کوئری پیشنهاد می‌ده نمی‌شه). [server] |
| `sndwnd` | int |  | v3.12.20 | پنجره‌های KCP (به سگمنت) و بافرهای smux. |
| `rcvwnd` | int |  | v3.12.20 |  |
| `smuxbuf` | int |  | v3.12.20 |  |
| `streambuf` | int |  | v3.12.20 |  |
| `smuxkalive` | int |  | v3.12.20 |  |
| `mux_version` | int |  | v4.11.0 | فاز 2: نسخه‌ی smux برابر 1 یا 2 (0 = 2، مقدار ثابت 3.12.27) |
| `mux_framesize` | int |  | v4.11.0 | فاز 2: فریم smux بین 1024 تا 65535 (0 = 32768) |
| `reverse` | bool |  | v4.21.1 | transport.reverse رو مجاز کن. سرور خارج کوئری‌های DNS خام رو مستقیم به reverse.addr می‌فرسته و کلاینت ایران روی reverse.listen به‌عنوان سرور authoritative جواب می‌ده (resolverها استفاده نمی‌شن). false = قانون 3.12.20: dns با reverse رد می‌شه. [4.21.1، carrier با base dns، هر دو طرف، اختیاری] |
| `wire` | string |  | v4.21.1 | "v2" = هدر کوئری 6 بایتی (شناسه‌ی کلاینت 3 بایت، nonce سه بایت؛ v1 چهار+چهار داره) و طول دیتاگرام 1 بایتی توی جواب‌ها (موتور kcp)، پس هر کوئری و جواب کمی دیتای بیشتری می‌بره؛ mtu پیش‌فرض 2 تا بیشتر می‌شه. "" = v1 (بدون تغییر). [4.21.1، هر دو طرف، اختیاری] |
| `race` | int |  | v4.21.1 | هر کوئری رو هم‌زمان به این تعداد resolver مختلف (2 تا 4) بفرست و از همه‌ی جواب‌ها استفاده کن؛ resolver کند یا پرافت دیگه تانل رو متوقف نمی‌کنه. 0 = خاموش. [4.21.1، client، حالت resolver، اختیاری] |
| `engine` | string |  | v4.21.1 | "quic" = QUIC (TLS 1.3، هویت ساخته‌شده از کلید) روی مسیر بسته‌ی DNS، با بسته‌های QUIC که به تکه‌هایی متناسب با کوئری‌ها و جواب‌ها شکسته می‌شن. "" = kcp (بدون تغییر). [4.21.1، فقط carrier با base dns، هر دو طرف، اختیاری] |

## `transport.carrier.dns.key_rotation`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `previous` | string |  | v3.15.0 | کلیدی که داره بازنشسته می‌شه |
| `until` | string |  | v3.15.0 | RFC 3339؛ بعد از اون فقط key قبول می‌شه |
| `identity` | string |  | v4.0.1 | "previous" باعث می‌شه سرور تا Until هویت کلید قبلی رو نشون بده تا کلاینت‌هایی که هنوز روی اون هستن وصل بمونن؛ کلاینت‌هایی که به کلید جدید رفتن تا وقتی key_rotation یکسان دارن هر دو هویت رو قبول می‌کنن. "" = کلید فعلی. [4.0.1، carrier با هویت TLS ساخته‌شده از کلید: tls، h2، grpc، wss، quic و...] |

## `transport.carrier.dns.mimic`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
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

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.18.0 |  |
| `len` | int |  | v4.18.0 | طول پیشوند تصادفی، 6 تا 64 (پیش‌فرض 8) |
| `text` | string |  | v4.18.0 | پیشوند ثابت به‌جای بایت‌های تصادفی |

## `transport.carrier.halfduplex`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.1.0 |  |
| `intro` | string |  | v4.28.0 | "" / "plain" = معرفی بدون رمز ساق (leg) از 4.27.0؛ "keyed" = کلاینت یه معرفی کلیددار می‌فرسته که تصادفی به نظر میاد و طولش هم تصادفیه، و سرور معرفی‌های plain رو رد می‌کنه. |
| `key` | string |  | v4.28.0 | راز معرفی‌های کلیددار؛ پیش‌فرض کلید بلاک (carrier.key، transport.&lt;p&gt;.key). reality کلید مشترک نداره و این لازمشه. [4.28.0] |
| `pair_wait` | int |  | v4.28.0 | یه ساق تنها چقدر منتظر جفتش بمونه. 0 = 10. [server، ثانیه، 4.28.0] |
| `max_pending` | int |  | v4.28.0 | ساق‌هایی که هم‌زمان می‌تونن منتظر جفت بمونن؛ بیشتر بسته می‌شن. 0 = 256. [server، 4.28.0] |

## `transport.carrier.halfduplex.down`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `base` | string |  | v4.28.0 | udp (kcp روی UDP کرنل) یا pck (TCP جعلی خام) |
| `addr` | string |  | v4.28.0 | کلاینت: آدرس سرور ساق پایین (down leg) |
| `listen` | string |  | v4.28.0 | سرور: آدرس listen ساق پایین |

## `transport.carrier.http_mimic`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  |  |  |
| `port` | int |  |  | پورت TCP که روی سگمنت‌های جعلی زده می‌شه (0 = 80). |
| `host` | string |  |  | Host / Path / Method / user_agent / content_type برای درخواست‌ها. |
| `path` | string |  |  |  |
| `method` | string |  |  | پیش‌فرض POST |
| `user_agent` | string |  |  |  |
| `content_type` | string |  |  |  |
| `chunked` | bool |  |  | Transfer-Encoding: chunked به‌جای Content-Length. |
| `response_style` | bool |  |  | جواب‌ها رو مثل پاسخ HTTP شکل بده. پیش‌فرض true. کلاینت/dialer همیشه درخواست می‌فرسته. [server/ایران در حالت reverse] |
| `status` | int |  |  | کد وضعیت جواب‌ها (پیش‌فرض 200). |

## `transport.carrier.http_proxy`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.4.0 |  |
| `target` | string |  | v4.4.0 | پورت توی خط CONNECT |
| `require_auth` | bool |  | v4.7.0 | به CONNECTهایی که Proxy-Authorization ساخته‌شده از کلید کلاینت رو ندارن مثل یه پراکسی با احراز هویت 407 جواب بده. کلاینت‌های 4.7.0 به بعد همیشه می‌فرستنش؛ کلاینت‌های قدیمی‌تر نه، پس فقط وقتی همه‌ی کلاینت‌ها 4.7.0 یا جدیدتر شدن روشنش کن. [server، 4.7.0، پیش‌فرض false] |

## `transport.carrier.http_upgrade`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.1.0 |  |
| `host` | string |  | v4.1.0 |  |
| `path` | string |  | v4.1.0 |  |
| `method` | string |  | v4.1.0 |  |
| `upgrade` | string |  | v4.1.0 | خالی = حالت split |

## `transport.carrier.hysteria2`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `key` | string |  | v3.16.0 |  |
| `road` | string |  | v3.16.0 | faketcp (پیش‌فرض، تقلید TCP خام مناسب ایران) یا udp (UDP کرنل؛ بیشتر برای سمت خارج یا به‌عنوان عضو failover). |
| `obfs` | bool |  | v3.16.0 | salamander روشن (پیش‌فرض true). Kind فقط اطلاعاتیه. |
| `obfs_kind` | string |  | v3.16.0 | salamander (فقط همین) |
| `congestion` | string |  | v3.16.0 | کنترل ازدحام / پهنای باند مثل transport.quic. bbr / brutal / reno |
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
| `masquerade` | string |  | v3.16.0 | درخواست‌های HTTP/3 احراز نشده چی بگیرن: "" = 404 (مثل hy2)، http(s)://... = ریورس‌پراکسی، file:///dir = فایل‌های ایستا، string:&lt;text&gt; = متن با کد 200 (v3.16.1). [server، http3 لازمه] |
| `http3` | bool |  | v3.16.0 | احراز هویت واقعی hy2 (HTTP/3 POST /auth -&gt; 233، هدرهای Hysteria-Auth/-CC-RX/-Padding) و قاب‌بندی استریم TCPRequest در hy2. پیش‌فرض false = فریم اولین استریم 3.16.0 (روی سیم ناسازگار). [v3.16.1] |
| `port_range` | string |  | v4.19.0 | port_range + hop_interval (4.19.0، اختیاری): پرش پورت مقصد. کلاینت به یه پورت توی بازه می‌فرسته و هر hop_interval ثانیه عوضش می‌کنه (0 = یه بار برای هر dial انتخاب کن). سرور روی همه‌ی پورت‌های بازه گوش می‌ده (حداکثر 32). قالب "443-460". |
| `hop_interval` | int |  | v4.19.0 |  |

## `transport.carrier.hysteria2.layout_rotate`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.29.0 |  |
| `period_sec` | int |  | v4.29.0 | پیش‌فرض 300 |
| `skew_sec` | int |  | v4.29.0 | پیش‌فرض 60 |
| `fallback` | bool |  | v4.29.0 | پیش‌فرض true |
| `key` | string |  | v4.29.0 | اختیاری؛ خالی = از کلید transport/carrier استفاده می‌شه |

## `transport.carrier.icmp`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `key` | string |  |  | راز مشترک، حداقل 16 کاراکتر؛ کلید رمز KCP رو می‌سازه. [هر دو] |
| `block` | string |  |  | اسم رمز KCP (پیش‌فرض "aes"؛ نه none/null). [هر دو] |
| `id` | int |  |  | شناسه‌ی ICMP echo بین 1 تا 65535. 0 (پیش‌فرض) = ساخته‌شده از کلید (pbkdf2، غیرصفر). هر دو طرف باید یکی باشن. [هر دو] |
| `mtu` | int |  |  | حداکثر دیتاگرام KCP توی payload ICMP (پیش‌فرض 1200؛ روی لینک 1500 بایتی جا برای هدرهای Ethernet/IP/ICMP بذار). [هر دو] |
| `ignore_echo` | bool |  |  | اگه true باشه (پیش‌فرض)، در طول عمر پروسه سعی می‌کنه net.ipv4.icmp_echo_ignore_all=1 رو ست کنه تا کرنل خودش جواب نده؛ اگه خودمون ستش کرده باشیم موقع خروج برگردونده می‌شه. [server] |
| `sndwnd` | int |  |  |  |
| `rcvwnd` | int |  |  |  |
| `smuxbuf` | int |  |  |  |
| `streambuf` | int |  |  |  |
| `smuxkalive` | int |  |  |  |
| `mux_version` | int |  | v4.11.0 | فاز 2: نسخه‌ی smux برابر 1 یا 2 (0 = 2، مقدار ثابت 3.12.27) |
| `mux_framesize` | int |  | v4.11.0 | فاز 2: فریم smux بین 1024 تا 65535 (0 = 32768) |
| `stateless_reset` | bool |  |  | مثل kcp.stateless_reset: سرور ری‌استارت‌شده به بسته‌های سشنی که نمی‌شناسه با یه reset احراز هویت‌شده جواب می‌ده و کلاینت فوراً دوباره وصل می‌شه به‌جای انتظار تا تایم‌اوت keepalive. هر دو طرف باید روشنش کنن. از v3.5.0 پیش‌فرض true. [هر دو، پیش‌فرض true از v3.5.0] |
| `nat_ids` | bool |  |  | echo requestهایی که شناسه‌شون رو NAT عوض کرده قبول کن و سشن‌ها رو با IP کلاینت + شناسه‌ی echo جدا کن، تا چند کلاینت پشت یه آدرس NAT/CGNAT کنار هم کار کنن. جواب‌ها شناسه‌ی درخواست رو برمی‌گردونن (اگه NAT تغییرش نده، مثل قبل). [server، پیش‌فرض false] |
| `replay_guard` | bool |  |  | شروع‌های تکراری گفتگو رو دور بریز، مثل transport.kcp.replay_guard. [server، پیش‌فرض false] |
| `conv_stamp` | bool |  | v4.49.1 | مثل transport.kcp.conv_stamp. [هر دو، 4.49.1، پیش‌فرض true] |
| `zombie_detect` | bool |  |  | زنده بودن در سطح smux رو دنبال کن تا health check کلاینت بتونه سشنی که سرور دیگه نمی‌شناسه رو کنار بذاره. از v3.5.0 پیش‌فرض true. [پیش‌فرض false] |
| `request_type` | int |  |  | کنترل دقیق ICMP از v3.12.0 (هر دو طرف باید یکی باشن): type/code بسته‌های کلاینت به سرور (request_*، پیش‌فرض 8/0 = echo request) و سرور به کلاینت (reply_*، پیش‌فرض 0/0 = echo reply). |
| `request_code` | int |  |  |  |
| `reply_type` | int |  |  |  |
| `reply_code` | int |  |  |  |

## `transport.carrier.icmp.key_rotation`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `previous` | string |  | v3.15.0 | کلیدی که داره بازنشسته می‌شه |
| `until` | string |  | v3.15.0 | RFC 3339؛ بعد از اون فقط key قبول می‌شه |
| `identity` | string |  | v4.0.1 | "previous" باعث می‌شه سرور تا Until هویت کلید قبلی رو نشون بده تا کلاینت‌هایی که هنوز روی اون هستن وصل بمونن؛ کلاینت‌هایی که به کلید جدید رفتن تا وقتی key_rotation یکسان دارن هر دو هویت رو قبول می‌کنن. "" = کلید فعلی. [4.0.1، carrier با هویت TLS ساخته‌شده از کلید: tls، h2، grpc، wss، quic و...] |

## `transport.carrier.icmp.ping6`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.1.0 |  |
| `mode` | string |  | v4.1.0 | 6in4 / echo |
| `outer` | string |  | v4.3.0 | icmp / proto41 (پیش‌فرض icmp) |
| `src` | string |  | v4.1.0 | ipv6 داخلی |
| `dst` | string |  | v4.1.0 |  |

## `transport.carrier.inner_pad`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.18.0 |  |
| `frames` | int |  | v4.18.0 | نوشتن‌های پدشده در هر جهت (پیش‌فرض 8، حداکثر 64) |
| `min` | int |  | v4.18.0 | کوچیک‌ترین فریم پدشده (پیش‌فرض 100) |
| `max` | int |  | v4.18.0 | بزرگ‌ترین فریم پدشده (پیش‌فرض 1200، حداکثر 16000) |

## `transport.carrier.layout_rotate`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.29.0 |  |
| `period_sec` | int |  | v4.29.0 | پیش‌فرض 300 |
| `skew_sec` | int |  | v4.29.0 | پیش‌فرض 60 |
| `fallback` | bool |  | v4.29.0 | پیش‌فرض true |
| `key` | string |  | v4.29.0 | اختیاری؛ خالی = از کلید transport/carrier استفاده می‌شه |

## `transport.carrier.ntp_mimic`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  |  |  |
| `port` | int |  |  | پیش‌فرض 123 |

## `transport.carrier.pipeline`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `road` | string |  | v4.0.0 | tcp / udp / faketcp / icmp / dns / ustcp / raw |
| `reliability` | string |  | v4.0.0 | none / kcp / quic |
| `secure` | string |  | v4.0.0 | none / noise / tls / reality / shadowtls / sshlike / hysteria2 |
| `shape` | list |  | v4.0.0 | ws / h2 / grpc / tlsrecord / sshpacket (حداکثر یه قاب‌بندی، یه ظاهر) |
| `mux` | string |  | v4.0.0 | smux (برای yamux: transport.mux) |

## `transport.carrier.reality`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `listen` | string |  | v4.0.0 | آدرس TCP کرنل، مثلاً ":443". [server] |
| `addr` | string |  | v4.0.0 | آدرس reality سرور، مثلاً "1.2.3.4:443". [client] |
| `road` | string |  | v4.0.1 | "" یا "tcp" = TCP کرنل (پیش‌فرض). "raw" یا "ustcp" = TCP فضای کاربر (gVisor) روی مسیر بسته‌ی خام؛ بلاک network: لازم داره (و معمولاً network.firewall_guard، یا engine xdp تا کرنل هیچ‌وقت هندشیک رو نبینه). [4.0.1 / 4.23.0] |
| `dest` | string |  | v4.0.0 | سایت TLS واقعی برای فرستادن کلاینت‌های احراز نشده، به شکل host:port (مثلاً "www.microsoft.com:443"). [server] |
| `server_names` | list |  | v4.0.0 | مقدارهای SNI قابل قبول در ClientHello. [server] |
| `server_name` | string |  | v4.0.0 | SNI ارسالی (باید توی فهرست سرور باشه). [client] |
| `sni` | string |  | v4.0.0 | نام دیگه‌ی server_name |
| `sni_list` | list |  | v4.0.0 | SNI تصادفی برای هر اتصال؛ هر مورد باید توی server_names سرور باشه. خالی: server_name. [client، اختیاری] |
| `private_key` | string |  | v4.0.0 | کلید خصوصی X25519، 32 بایت به base64 استاندارد یا خام (مثل خروجی xray x25519). [server] |
| `public_key` | string |  | v4.0.0 | کلید عمومی x25519 متناظر، base64. [client] |
| `short_id` | string |  | v4.0.0 | short_id (کلاینت) / short_ids (سرور): 0 تا 16 کاراکتر هگز (طول زوج). short id خالی وقتی سرور "" رو فهرست کرده باشه مجازه. |
| `short_ids` | list |  | v4.0.0 |  |
| `fingerprint` | string |  | v4.0.0 | ClientHello از نوع uTLS: firefox (پیش‌فرض)، chrome، safari، edge، ios، یا rotate/random/pinned (tnet/fp رو ببین). [client] |
| `show` | bool |  | v4.0.0 | خط‌های دیباگ REALITY رو لاگ کن (پیش‌فرض false). |
| `detect_gap_ms` | int |  | v4.0.0 | موقع شروع، سرور اندازه‌ی رکوردهای بعد از هندشیک مقصد رو با خوندن یه هندشیک واقعی به مدت 5 ثانیه یاد می‌گیره و اتصال‌های کلاینت منتظر این می‌مونن (شروع/ری‌استارت reality حدود 5.5 ثانیه). مثلاً با 800، خوندن وقتی مقصد 800ms ساکت بوده تموم می‌شه (کل حدود 1 ثانیه). |
| `smuxbuf` | int |  | v4.10.0 | بافرهای smux (همون پیش‌فرض‌های tls). |
| `streambuf` | int |  | v4.10.0 |  |
| `smuxkalive` | int |  | v4.0.0 |  |
| `mux_version` | int |  | v4.0.0 | فاز 2: نسخه‌ی smux برابر 1 یا 2 (0 = 2، مقدار ثابت 3.12.27) |
| `mux_framesize` | int |  | v4.0.0 | فاز 2: فریم smux بین 1024 تا 65535 (0 = 32768) |
| `tls_fragment` | string |  | v4.0.0 | tls_fragment ClientHello رو تقسیم می‌کنه: "" / "off" (پیش‌فرض)، "tlshello" (چند رکورد TLS در یه نوشتن TCP، مثل fragment packets: tlshello در xray)، "tcp" (یه رکورد در چند سگمنت TCP)، "both" (چند رکورد، هر کدوم سگمنت TCP خودش). |
| `tls_fragment_size` | string |  | v4.0.0 | بازه‌ی "min-max" بایت برای هر تکه (پیش‌فرض "40-120"). |
| `tls_fragment_delay` | string |  | v4.0.0 | بازه‌ی "min-max" میلی‌ثانیه بین تکه‌ها برای tcp/both (پیش‌فرض "5-15"). |
| `record_min` | int |  | v4.0.0 | شکل‌دهی رکورد بعد از هندشیک. نوشتن‌ها به رکوردهای TLS با اندازه‌ی تصادفی در بازه‌ی [record_min، record_max] بریده می‌شن و نوشتن‌های خیلی کوچیک تا coalesce_ms ادغام می‌شن. 0 = خاموش. [بایت] |
| `record_max` | int |  | v4.0.0 |  |
| `coalesce_ms` | int |  | v4.0.0 |  |
| `ech` | bool |  | v4.0.0 | Encrypted Client Hello (ترنسپورت‌های CDN؛ یه زون CDN با ECH روشن لازمه، مثلاً کلادفلر). SNI بیرونی اسم عمومی سرویس‌دهنده می‌شه و sni/host داخل بخش رمزشده می‌مونن. v3.5.0: برای کلاینت‌های CDN پیش‌فرض روشن. |
| `ech_config` | string |  | v4.0.0 | ECHConfigList ثابت به base64 (lookup در DNS رو رد می‌کنه). |
| `ech_domain` | string |  | v4.0.0 | اسمی که رکورد DNS از نوع HTTPSش تنظیمات ECH سرویس‌دهنده رو داره (پیش‌فرض "crypto.cloudflare.com"). |
| `ech_dns` | list |  | v4.0.0 | سرورهای DNS با UDP ساده برای اون lookup (پیش‌فرض 1.1.1.1، 208.67.222.222، 178.22.122.100). |
| `smuxktimeout` | int |  | v4.0.0 | smuxktimeout (هر دو)، ثانیه: تایم‌اوت keepalive در smux (وقتی این مدت چیزی نرسه سشن بسته می‌شه). 0 = 4 × smuxkalive (مقدار ثابت قدیم). روی خط‌های کند یا پرافت بیشترش کن. |
| `tcp_cc` | string |  | v4.0.0 | کنترل ازدحام TCP کرنل که روی سوکت‌های TCP این ترنسپورت ست می‌شه، مثلاً "bbr". خالی (پیش‌فرض) پیش‌فرض سیستم رو نگه می‌داره. فقط محلی، روی سیم سازگار. [هر دو، v3.2.0، مثل tcp-cc در WatTunnel] |

## `transport.carrier.reality.halfduplex`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.27.0 |  |
| `intro` | string |  | v4.28.0 | "" / "plain" = معرفی بدون رمز ساق (leg) از 4.27.0؛ "keyed" = کلاینت یه معرفی کلیددار می‌فرسته که تصادفی به نظر میاد و طولش هم تصادفیه، و سرور معرفی‌های plain رو رد می‌کنه. |
| `key` | string |  | v4.28.0 | راز معرفی‌های کلیددار؛ پیش‌فرض کلید بلاک (carrier.key، transport.&lt;p&gt;.key). reality کلید مشترک نداره و این لازمشه. [4.28.0] |
| `pair_wait` | int |  | v4.28.0 | یه ساق تنها چقدر منتظر جفتش بمونه. 0 = 10. [server، ثانیه، 4.28.0] |
| `max_pending` | int |  | v4.28.0 | ساق‌هایی که هم‌زمان می‌تونن منتظر جفت بمونن؛ بیشتر بسته می‌شن. 0 = 256. [server، 4.28.0] |

## `transport.carrier.reality.halfduplex.down`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `base` | string |  | v4.28.0 | udp (kcp روی UDP کرنل) یا pck (TCP جعلی خام) |
| `addr` | string |  | v4.28.0 | کلاینت: آدرس سرور ساق پایین (down leg) |
| `listen` | string |  | v4.28.0 | سرور: آدرس listen ساق پایین |

## `transport.carrier.rtmp_mimic`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.29.0 |  |
| `chunk_size` | int |  | v4.29.0 | chunk_size اندازه‌ی تکه در RTMPه (پیش‌فرض 128، 1 تا 65536). |

## `transport.carrier.rtp_mimic`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  |  |  |
| `port_min` | int |  |  | بازه‌ی پورت UDP محلی+ریموت (پیش‌فرض 10000-20000). |
| `port_max` | int |  |  |  |
| `payload_type` | int |  |  | RTP PT (پیش‌فرض 111 = پویا شبیه opus). |
| `clock_rate` | int |  |  | clock_rate به هرتز برای جلو رفتن timestamp (پیش‌فرض 48000). |
| `frame_ms` | int |  |  | مدت اسمی فریم برای timestamp/pacing (پیش‌فرض 20). |
| `payload_min` | int |  |  | اندازه‌ی بدنه‌ی شبیه SRTP قبل از برچسب احراز هویت 10 بایتی. |
| `payload_max` | int |  |  |  |
| `auth_tag` | int |  |  | بایت‌های انتهایی که HMAC در SRTP رو تقلید می‌کنن (پیش‌فرض 10). |
| `ssrc` | int |  |  | SSRC ثابت (0 = تصادفی برای هر سشن). |
| `max_pps` | int |  |  | محدودیت نرخ نرم به بسته در ثانیه (0 = نامحدود). |

## `transport.carrier.shadowsocks`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.4.0 |  |
| `password` | string |  | v4.4.0 | خالی = کلید carrier |
| `method` | string |  | v4.4.0 | پیش‌فرض chacha20-ietf-poly1305 |

## `transport.carrier.shadowtls`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `key` | string |  | v3.16.0 |  |
| `version` | int |  | v3.16.0 | 3 (فقط همین) |
| `sni` | string |  | v3.16.0 |  |
| `fingerprint` | string |  | v3.16.0 |  |
| `alpn` | list |  | v3.16.0 |  |
| `dest` | string |  | v3.16.0 | سرور: host:port سایت واقعی |
| `strict_auth` | bool |  | v3.16.0 |  |
| `listen` | string |  | v3.16.0 | آدرس listen سرور مستقل (در غیر این صورت server.addr) |
| `addr` | string |  | v3.16.0 | آدرس اتصال کلاینت مستقل (در غیر این صورت server.addr) |
| `road` | string |  | v3.16.0 | tcp (پیش‌فرض: TCP کرنل + هندشیک واقعی رله‌شده، transport.reverse کار می‌کنه) یا faketcp (لایه‌ی بسته‌ی خام: KCP داخل رکوردهای application-data در TLS؛ فقط شکل TLS، بدون هندشیک واقعی). [v3.16.1] |

## `transport.carrier.split`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.1.0 |  |
| `size` | int |  | v4.1.0 | بایت برای هر تکه، پیش‌فرض 8، بازه 1 تا 8192 |
| `delay_ms` | int |  | v4.1.0 | مکث بین تکه‌ها، پیش‌فرض 0، بازه 0 تا 500 |

## `transport.carrier.sshlike`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `key` | string |  | v3.16.0 |  |
| `client_banner` | string |  | v3.16.0 |  |
| `server_banner` | string |  | v3.16.0 |  |
| `listen` | string |  | v3.16.0 |  |
| `addr` | string |  | v3.16.0 |  |
| `road` | string |  | v3.16.0 | tcp (پیش‌فرض: TCP کرنل، transport.reverse کار می‌کنه) یا faketcp (لایه‌ی بسته‌ی خام: KCP داخل بسته‌های باینری SSH، اول بنر). Kex (v3.16.1): "" (پیش‌فرض‌های x/crypto، مثل 3.16.0) یا openssh (فهرست‌های KEXINIT روی سیم دقیقاً مثل OpenSSH 9.6؛ هر دو طرف). [v3.16.1] |
| `kex` | string |  | v3.16.0 |  |
| `keepalive` | int |  | v4.19.0 | keepalive@openssh.com بفرست. [4.19.0، ثانیه، 0 = خاموش] |
| `window` | int |  | v4.19.0 | اندازه‌ی تکه در پروفایل SFTP / پنجره‌ی کانال مستند. 65536 تا 8388608. [4.19.0، بایت، 0 = پیش‌فرض 2MiB] |
| `profile` | string |  | v4.19.0 | "" = direct-tcpip (3.16.x)، "sftp" = سشن + زیرسیستم sftp (اول FXP_INIT/VERSION بعد تانل). [4.19.0] |

## `transport.carrier.syslog_mimic`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  |  |  |
| `port` | int |  |  | پیش‌فرض 514 |
| `app` | string |  |  |  |
| `host` | string |  |  |  |

## `transport.carrier.turn_mimic`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  |  |  |
| `port` | int |  |  | پیش‌فرض 3478 |
| `channel` | int |  |  | 0x4000 تا 0x7fff، 0 = 0x4000 |

## `transport.circuit_breaker`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.4.0 |  |
| `open_after` | int |  | v4.4.0 |  |
| `window_sec` | int |  | v4.4.0 |  |
| `cool_down_sec` | int |  | v4.4.0 |  |

## `transport.cloud`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `backend` | string | "http" | v4.23.0 | http (پیش‌فرض) یا s3. |
| `key` | string |  | v4.23.0 | Key راز مشترکیه که برای مهر و موم payloadهای mailbox استفاده می‌شه. |
| `url` | string |  | v4.23.0 | پایه‌ی mailbox، مثلاً "https://mbox.example/v1/". [http] |
| `endpoint` | string |  | v4.23.0 | ذخیره‌ساز سازگار با S3 (backend برابر s3). |
| `bucket` | string |  | v4.23.0 |  |
| `region` | string |  | v4.23.0 |  |
| `prefix` | string |  | v4.23.0 |  |
| `access_key` | string |  | v4.23.0 |  |
| `secret_key` | string |  | v4.23.0 |  |
| `slot` | string |  | v4.23.0 | Slot شناسه‌ی mailboxه. خالی: از کلید ترنسپورت ساخته می‌شه. |
| `poll_ms` | int | 400 | v4.23.0 | poll_ms فاصله‌ی poll کوتاه وقتی mailbox long-poll نداره (پیش‌فرض 400، 50 تا 10000). |
| `long_poll_ms` | int |  | v4.23.0 | long_poll_ms زمان انتظار سمت سرور برای GETه (پیش‌فرض 0 = poll کوتاه). |
| `smuxbuf` | int | 4194304 | v4.23.0 |  |
| `streambuf` | int | 2097152 | v4.23.0 |  |
| `smuxkalive` | int | 10 | v4.23.0 |  |
| `mux_version` | int |  | v4.23.0 |  |
| `mux_framesize` | int |  | v4.23.0 |  |

## `transport.dns`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `mode` | string | "resolver" |  | "resolver" (پیش‌فرض) از Resolverهای بازگشتی استفاده می‌کنه؛ "raw" (v3.11.0) UDP با قالب DNS رو مستقیم به سرور authoritative خارج (dns.addr / server.addr) می‌فرسته، بدون resolver وسط. [client] |
| `addr` | string |  |  | host:port سرور authoritative خارج. خالی = server.addr (موقع بارگذاری پر می‌شه). [client، mode=raw] |
| `domain` | string |  |  | زونی که (با رکورد NS) به سرور واگذار شده، مثلاً "t.example.com". هر کوئری به شکل &lt;data&gt;.&lt;domain&gt;ه. [هر دو] |
| `resolvers` | list | client: ["https://1.1.1.1/dns-query", "https://8.8.8.8/dns-query"] |  | resolverهای بازگشتی، که طبق resolver_mode استفاده می‌شن. |
| `resolver_mode` | string | "round_robin" |  | "round_robin" (پیش‌فرض) یا "latency" (resolver فعالی که الان سریع‌تره رو ترجیح می‌ده؛ تا گرم شدن به round_robin برمی‌گرده). [client] |
| `listen` | string | ":53" |  | آدرس UDP سرور authoritative (پیش‌فرض ":53"). [server] |
| `listen_tls` | string |  |  | آدرس listen اختیاری DoT، مثلاً ":853". tls_cert و tls_key لازمه. خالی: DoT خاموش (رفتار فعلی). [server] |
| `tls_cert` | string |  |  | مسیرهای PEM برای listen_tls. [server] |
| `tls_key` | string |  |  |  |
| `key` | string |  |  | راز مشترک، حداقل 16 کاراکتر؛ کلید رمز بلاکی KCP رو دقیقاً مثل transport.kcp.key می‌سازه. [هر دو] |
| `stateless_reset` | bool |  |  | سرور به بسته‌های یه گفتگوی KCP که نمی‌شناسه (ری‌استارت شده) با یه reset احراز هویت‌شده جواب می‌ده و کلاینت فوراً دوباره وصل می‌شه به‌جای بعد از 4 health check ناموفق (حدود 60 ثانیه). یه بلاک رمزدار لازمه. |
| `conv_stamp` | bool | true | v4.49.1 | مثل transport.kcp.conv_stamp. طرف وصل‌شونده شناسه‌ی گفتگوش رو مهر می‌زنه؛ سرور شروع سشن کهنه یا تکراری رو دور می‌ریزه. با peerهای قدیمی سازگاره (tnet/kcp/convstamp.go). [هر دو، 4.49.1، پیش‌فرض true] |
| `replay_guard` | bool |  | v4.49.1 | مثل transport.icmp.replay_guard. [server، 4.49.1، پیش‌فرض false] |
| `block` | string | "aes" |  | رمز KCP، همون اسم‌های transport.kcp.block (پیش‌فرض "aes"؛ "null"/"none" رد می‌شن). [هر دو] |
| `rr` | string | "txt" |  | نوع رکورد جواب / کوئری: "txt" (پیش‌فرض)، "null" یا "cname". هر دو طرف باید یکی باشن. برای مقایسه README رو ببین. [هر دو] |
| `mtu` | int | 146 |  | حداکثر اندازه‌ی دیتاگرام KCP به بایت. 0 (پیش‌فرض) = بیشترین چیزی که توی اسم یه کوئری برای Domain جا می‌شه (برای دامنه‌ی 13 کاراکتری حدود 138). دو طرف باید برابر باشن؛ مقدار کوچیک‌تر مجازه. [هر دو] |
| `peer_idle_sec` | int |  | v4.28.0 | چند ثانیه یه کلاینت DNS ساکت می‌تونه بمونه قبل از دور ریختن صفش (پیش‌فرض 120؛ قبلاً ثابت 2 دقیقه). [server، 4.28.0، اختیاری] |
| `inflight` | int | 64 |  | حداکثر کوئری‌های دیتای هم‌زمان (پیش‌فرض 64). [client] |
| `pollers` | int | 2 |  | کوئری‌های long-poll که وقتی کلاینت چیزی برای فرستادن نداره برای گرفتن دیتای برگشتی باز نگه داشته می‌شن (پیش‌فرض 2). [client] |
| `qps` | int |  |  | سقف نرم کوئری در ثانیه روی همه‌ی resolverها (0 = نامحدود، رفتار قبلی). مثلاً 50 تا 200 در برابر resolverهای عمومی بذار تا کلاینت رو محدود یا بن نکنن. [client] |
| `auto` | bool |  |  | inflight، qps (اگه ست شده باشه به‌عنوان سقف) و اندازه‌ی دیتاگرام upstream (حداکثر mtu) رو با نسبت شکست و RTT اندازه‌گیری‌شده تطبیق بده. پیش‌فرض false: تنظیمات دستی بدون تغییر استفاده می‌شن. [client] |
| `hold` | int | 400 |  | Hold (سرور)، ms: یه poll خالی چقدر باز نگه داشته بشه تا دیتای برگشتی برسه قبل از جواب خالی (پیش‌فرض 400؛ خیلی کمتر از تایم‌اوت resolverها نگهش دار). |
| `timeout` | int | 1500 |  | Timeout (کلاینت)، ms: انتظار هر کوئری برای جواب (پیش‌فرض 1500). |
| `max_response` | int | 1232 |  | سقف اندازه‌ی جواب UDP به بایت (پیش‌فرض 1232، اندازه‌ی رایج EDNS0؛ هیچ‌وقت بیشتر از اندازه‌ای که کوئری پیشنهاد می‌ده نمی‌شه). [server] |
| `sndwnd` | int | 1024 |  | پنجره‌های KCP (به سگمنت) و بافرهای smux. |
| `rcvwnd` | int | 1024 |  |  |
| `smuxbuf` | int | 4194304 |  |  |
| `streambuf` | int | 2097152 |  |  |
| `smuxkalive` | int | 10 |  |  |
| `mux_version` | int |  | v4.11.0 | فاز 2: نسخه‌ی smux برابر 1 یا 2 (0 = 2، مقدار ثابت 3.12.27) |
| `mux_framesize` | int |  | v4.11.0 | فاز 2: فریم smux بین 1024 تا 65535 (0 = 32768) |
| `reverse` | bool |  | v4.21.1 | transport.reverse رو مجاز کن. سرور خارج کوئری‌های DNS خام رو مستقیم به reverse.addr می‌فرسته و کلاینت ایران روی reverse.listen به‌عنوان سرور authoritative جواب می‌ده (resolverها استفاده نمی‌شن). false = قانون 3.12.20: dns با reverse رد می‌شه. [4.21.1، carrier با base dns، هر دو طرف، اختیاری] |
| `wire` | string |  | v4.21.1 | "v2" = هدر کوئری 6 بایتی (شناسه‌ی کلاینت 3 بایت، nonce سه بایت؛ v1 چهار+چهار داره) و طول دیتاگرام 1 بایتی توی جواب‌ها (موتور kcp)، پس هر کوئری و جواب کمی دیتای بیشتری می‌بره؛ mtu پیش‌فرض 2 تا بیشتر می‌شه. "" = v1 (بدون تغییر). [4.21.1، هر دو طرف، اختیاری] |
| `race` | int |  | v4.21.1 | هر کوئری رو هم‌زمان به این تعداد resolver مختلف (2 تا 4) بفرست و از همه‌ی جواب‌ها استفاده کن؛ resolver کند یا پرافت دیگه تانل رو متوقف نمی‌کنه. 0 = خاموش. [4.21.1، client، حالت resolver، اختیاری] |
| `engine` | string |  | v4.21.1 | "quic" = QUIC (TLS 1.3، هویت ساخته‌شده از کلید) روی مسیر بسته‌ی DNS، با بسته‌های QUIC که به تکه‌هایی متناسب با کوئری‌ها و جواب‌ها شکسته می‌شن. "" = kcp (بدون تغییر). [4.21.1، فقط carrier با base dns، هر دو طرف، اختیاری] |

## `transport.dns.key_rotation`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `previous` | string |  | v3.15.0 | کلیدی که داره بازنشسته می‌شه |
| `until` | string |  | v3.15.0 | RFC 3339؛ بعد از اون فقط key قبول می‌شه |
| `identity` | string |  | v4.0.1 | "previous" باعث می‌شه سرور تا Until هویت کلید قبلی رو نشون بده تا کلاینت‌هایی که هنوز روی اون هستن وصل بمونن؛ کلاینت‌هایی که به کلید جدید رفتن تا وقتی key_rotation یکسان دارن هر دو هویت رو قبول می‌کنن. "" = کلید فعلی. [4.0.1، carrier با هویت TLS ساخته‌شده از کلید: tls، h2، grpc، wss، quic و...] |

## `transport.dns.mimic`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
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

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `key` | string |  |  | راز مشترک، حداقل 16 کاراکتر. توکن احراز هویت HMAC و، وقتی cert خالیه، گواهی ساخته‌شده از کلید رو می‌سازه. [هر دو] |
| `listen` | string |  |  | آدرس listen در TCP، مثلاً ":443" یا "127.0.0.1:8443". [server] |
| `no_tls` | bool |  |  | روی listen HTTP ساده (h2c + HTTP/1.1) سرویس بده. فقط پشت یه ریورس‌پراکسی محلی (nginx / Caddy) که TLS رو باز می‌کنه استفاده کن. [server] |
| `addr` | string |  |  | آدرس اتصال TCP به شکل host:port، مثلاً IP لبه‌ی کلادفلر "104.16.1.1:443". خالی: اتصال به host:443 از طریق DNS. [client] |
| `host` | string |  |  | HTTP Host / :authority (دامنه‌ی CDN خودت). [client] |
| `sni` | string |  |  | server_name در TLS. پیش‌فرض: host بدون پورت. [client] |
| `sni_list` | list |  |  | SNI تصادفی برای هر اتصال (هر کدوم باید برای گواهی / CDN معتبر باشه). خالی: sni. [client، اختیاری] |
| `server_name` | string | "localhost" |  | CN گواهی ساخته‌شده از کلید (سرور) و اسمی که براش پین می‌شه (کلاینت). پیش‌فرض: sni، بعد host، بعد "localhost". [هر دو] |
| `cert` | string |  |  | گواهی + کلید PEM (مثلاً گواهی origin کلادفلر). خالی: گواهی ساخته‌شده از کلید. [server] |
| `cert_key` | string |  |  |  |
| `alpn` | list | ["h2"] |  | فهرست ALPN در TLS. کلاینت دقیقاً همین فهرست رو توی ClientHello از نوع uTLS می‌فرسته؛ سرور این پروتکل‌ها رو قبول می‌کنه. [هر دو] |
| `fingerprint` | string | "firefox" |  | ClientHello از نوع uTLS: chrome، firefox، safari، edge، ios، randomized. پیش‌فرض chrome. [client] |
| `insecure` | bool |  |  | چک گواهی رو رد کن (فقط آزمایشگاه). [client] |
| `pin` | bool |  |  | گواهی ساخته‌شده از کلید رو پین کن (مستقیم، بدون CDN). [client] |
| `user_agent` | string | "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36" |  | هدر User-Agent. پیش‌فرض: UA یه کروم به‌روز. [client] |
| `padding_min` | int | 100 |  | بازه‌ی طول پدینگ تصادفی به بایت که به هر درخواست (Referer x_padding) و جواب (هدر) اضافه می‌شه. پیش‌فرض 100-1000؛ 0/0 با padding_max: -1 خاموشش می‌کنه. [هر دو] |
| `padding_max` | int | 1000 |  |  |
| `dial_timeout` | int | 10 |  | dial_timeout (کلاینت)، ثانیه: تایم‌اوت اتصال TCP (پیش‌فرض 10). |
| `handshake_timeout` | int | 15 |  | handshake_timeout (هر دو)، ثانیه: تبادل TLS + HTTP + احراز هویت (پیش‌فرض 15). |
| `ping_interval` | int |  |  | ping_interval (کلاینت)، ثانیه: وقتی اتصال بیکاره PING در HTTP/2؛ اگه تا ping_timeout جواب نیاد بسته می‌شه. 0 = خاموش (پیش‌فرض؛ keepalive در smux از قبل لینک مرده رو تشخیص می‌ده). |
| `ping_timeout` | int |  |  |  |
| `h2_window` | int | 4194304 |  | پنجره‌ی دریافت اتصال/استریم HTTP/2 به بایت (پیش‌فرض 4 MiB، حداکثر net/http؛ 65536 تا 4194304). [server] |
| `smuxbuf` | int | 4194304 |  | تنظیم smux (هر دو). |
| `streambuf` | int | 2097152 |  |  |
| `smuxkalive` | int | 10 |  |  |
| `smux_frame` | int | 32768 |  | حداکثر اندازه‌ی فریم smux به بایت (پیش‌فرض 32768). |
| `domain_rotation` | string |  | v4.21.1 | "per_conn" = هر اتصال جدید به‌نوبت front سالم بعدی رو می‌گیره؛ "failover" = اولین front سالم به ترتیب (اول اصلی). frontی که اتصالش شکست بخوره به مدت domain_cooldown ثانیه کنار گذاشته می‌شه. "" = فقط front اصلی (بدون تغییر). [4.21.1، client، اختیاری] |
| `domain_cooldown` | int |  | v4.21.1 | استراحت بعد از یه dial ناموفق (پیش‌فرض 60 با domain_rotation). [4.21.1، client، ثانیه] |
| `tls_fragment` | string |  |  | tls_fragment ClientHello رو تقسیم می‌کنه: "" / "off" (پیش‌فرض)، "tlshello" (چند رکورد TLS در یه نوشتن TCP، مثل fragment packets: tlshello در xray)، "tcp" (یه رکورد در چند سگمنت TCP)، "both" (چند رکورد، هر کدوم سگمنت TCP خودش). |
| `tls_fragment_size` | string | "40-120" |  | بازه‌ی "min-max" بایت برای هر تکه (پیش‌فرض "40-120"). |
| `tls_fragment_delay` | string | "5-15" |  | بازه‌ی "min-max" میلی‌ثانیه بین تکه‌ها برای tcp/both (پیش‌فرض "5-15"). |
| `record_min` | int |  |  | شکل‌دهی رکورد بعد از هندشیک. نوشتن‌ها به رکوردهای TLS با اندازه‌ی تصادفی در بازه‌ی [record_min، record_max] بریده می‌شن و نوشتن‌های خیلی کوچیک تا coalesce_ms ادغام می‌شن. 0 = خاموش. [بایت] |
| `record_max` | int |  |  |  |
| `coalesce_ms` | int |  |  |  |
| `ech` | bool |  |  | Encrypted Client Hello (ترنسپورت‌های CDN؛ یه زون CDN با ECH روشن لازمه، مثلاً کلادفلر). SNI بیرونی اسم عمومی سرویس‌دهنده می‌شه و sni/host داخل بخش رمزشده می‌مونن. v3.5.0: برای کلاینت‌های CDN پیش‌فرض روشن. |
| `ech_config` | string |  |  | ECHConfigList ثابت به base64 (lookup در DNS رو رد می‌کنه). |
| `ech_domain` | string | "crypto.cloudflare.com" |  | اسمی که رکورد DNS از نوع HTTPSش تنظیمات ECH سرویس‌دهنده رو داره (پیش‌فرض "crypto.cloudflare.com"). |
| `ech_dns` | list | ["1.1.1.1:53", "208.67.222.222:53", "178.22.122.100:53"] |  | سرورهای DNS با UDP ساده برای اون lookup (پیش‌فرض 1.1.1.1، 208.67.222.222، 178.22.122.100). |
| `smuxktimeout` | int |  |  | smuxktimeout (هر دو)، ثانیه: تایم‌اوت keepalive در smux (وقتی این مدت چیزی نرسه سشن بسته می‌شه). 0 = 4 × smuxkalive (مقدار ثابت قدیم). روی خط‌های کند یا پرافت بیشترش کن. |
| `tcp_cc` | string |  |  | کنترل ازدحام TCP کرنل که روی سوکت‌های TCP این ترنسپورت ست می‌شه، مثلاً "bbr". خالی (پیش‌فرض) پیش‌فرض سیستم رو نگه می‌داره. فقط محلی، روی سیم سازگار. [هر دو، v3.2.0، مثل tcp-cc در WatTunnel] |
| `service_name` | string | "paqet.Tunnel" |  | سرویس gRPC؛ مسیر درخواست /&lt;service_name&gt;/&lt;method&gt; می‌شه. پیش‌فرض "paqet.Tunnel". اسم‌های به سبک Xray مثل "mygrpc" هم کار می‌کنن. [هر دو] |
| `method` | string | "Tun" |  | اسم متد gRPC (پیش‌فرض "Tun"). [هر دو] |

## `transport.grpc.domains[]`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `host` | string |  | v4.21.1 | HTTP Host / :authority. [اجباری] |
| `sni` | string |  | v4.21.1 | server_name در TLS. پیش‌فرض: host بدون پورت. |
| `addr` | string |  | v4.21.1 | آدرس اتصال TCP به شکل host:port. پیش‌فرض: host:443 از طریق DNS. |

## `transport.grpc.halfduplex`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.27.0 |  |
| `intro` | string |  | v4.28.0 | "" / "plain" = معرفی بدون رمز ساق (leg) از 4.27.0؛ "keyed" = کلاینت یه معرفی کلیددار می‌فرسته که تصادفی به نظر میاد و طولش هم تصادفیه، و سرور معرفی‌های plain رو رد می‌کنه. |
| `key` | string |  | v4.28.0 | راز معرفی‌های کلیددار؛ پیش‌فرض کلید بلاک (carrier.key، transport.&lt;p&gt;.key). reality کلید مشترک نداره و این لازمشه. [4.28.0] |
| `pair_wait` | int |  | v4.28.0 | یه ساق تنها چقدر منتظر جفتش بمونه. 0 = 10. [server، ثانیه، 4.28.0] |
| `max_pending` | int |  | v4.28.0 | ساق‌هایی که هم‌زمان می‌تونن منتظر جفت بمونن؛ بیشتر بسته می‌شن. 0 = 256. [server، 4.28.0] |

## `transport.grpc.halfduplex.down`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `base` | string |  | v4.28.0 | udp (kcp روی UDP کرنل) یا pck (TCP جعلی خام) |
| `addr` | string |  | v4.28.0 | کلاینت: آدرس سرور ساق پایین (down leg) |
| `listen` | string |  | v4.28.0 | سرور: آدرس listen ساق پایین |

## `transport.heartbeat`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `interval` | int | client: 15 |  | میانگین ثانیه بین health pingهای هر اتصال (1 تا 3600، 0 = 15). |
| `timeout` | int | client: 3 |  | چند ثانیه یه ping منتظر pongش بمونه (1 تا 60، 0 = 3؛ باید کمتر از interval باشه). |
| `fails` | int | client: 4 |  | تعداد pingهای ناموفق پشت سر هم قبل از اتصال دوباره (1 تا 20، 0 = 4). کمتر یعنی واکنش سریع‌تر به لینک مرده ولی تحمل کمتر قطعی‌های کوتاه. |
| `jitter` | float |  |  | کسر تصادفی j برای فاصله‌ی ping، U[1-j,1+j] (0 تا 0.9؛ ست نشده = kcp.kalive_jitter روی kcp، 0 روی quic). |
| `max_rtt_ms` | int |  | v4.0.1 | health pingی که موفقه ولی بیشتر از این طول می‌کشه یه اخطار کیفیت حساب می‌شه؛ rtt_strikes (0 = 3) اخطار پشت سر هم سشن رو جایگزین می‌کنه (اول ساختن بعد قطع)، حداکثر هر 2 دقیقه یه بار برای هر اتصال. pingی که پشت دیتای تأییدنشده‌ی خودمون منتظر مونده حساب نمی‌شه. [4.0.1 اختیاری، client، 0 = خاموش] |
| `rtt_strikes` | int | client: 3 | v4.0.1 |  |

## `transport.hysteria2`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `key` | string |  | v3.16.0 |  |
| `road` | string | "faketcp" | v3.16.0 | faketcp (پیش‌فرض، تقلید TCP خام مناسب ایران) یا udp (UDP کرنل؛ بیشتر برای سمت خارج یا به‌عنوان عضو failover). |
| `obfs` | bool |  | v3.16.0 | salamander روشن (پیش‌فرض true). Kind فقط اطلاعاتیه. |
| `obfs_kind` | string | "salamander" | v3.16.0 | salamander (فقط همین) |
| `congestion` | string | "brutal" | v3.16.0 | کنترل ازدحام / پهنای باند مثل transport.quic. bbr / brutal / reno |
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
| `masquerade` | string |  | v3.16.0 | درخواست‌های HTTP/3 احراز نشده چی بگیرن: "" = 404 (مثل hy2)، http(s)://... = ریورس‌پراکسی، file:///dir = فایل‌های ایستا، string:&lt;text&gt; = متن با کد 200 (v3.16.1). [server، http3 لازمه] |
| `http3` | bool |  | v3.16.0 | احراز هویت واقعی hy2 (HTTP/3 POST /auth -&gt; 233، هدرهای Hysteria-Auth/-CC-RX/-Padding) و قاب‌بندی استریم TCPRequest در hy2. پیش‌فرض false = فریم اولین استریم 3.16.0 (روی سیم ناسازگار). [v3.16.1] |
| `port_range` | string |  | v4.19.0 | port_range + hop_interval (4.19.0، اختیاری): پرش پورت مقصد. کلاینت به یه پورت توی بازه می‌فرسته و هر hop_interval ثانیه عوضش می‌کنه (0 = یه بار برای هر dial انتخاب کن). سرور روی همه‌ی پورت‌های بازه گوش می‌ده (حداکثر 32). قالب "443-460". |
| `hop_interval` | int |  | v4.19.0 |  |

## `transport.hysteria2.layout_rotate`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.29.0 |  |
| `period_sec` | int |  | v4.29.0 | پیش‌فرض 300 |
| `skew_sec` | int |  | v4.29.0 | پیش‌فرض 60 |
| `fallback` | bool |  | v4.29.0 | پیش‌فرض true |
| `key` | string |  | v4.29.0 | اختیاری؛ خالی = از کلید transport/carrier استفاده می‌شه |

## `transport.icmp`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `key` | string |  |  | راز مشترک، حداقل 16 کاراکتر؛ کلید رمز KCP رو می‌سازه. [هر دو] |
| `block` | string | "aes" |  | اسم رمز KCP (پیش‌فرض "aes"؛ نه none/null). [هر دو] |
| `id` | int |  |  | شناسه‌ی ICMP echo بین 1 تا 65535. 0 (پیش‌فرض) = ساخته‌شده از کلید (pbkdf2، غیرصفر). هر دو طرف باید یکی باشن. [هر دو] |
| `mtu` | int | 1400 |  | حداکثر دیتاگرام KCP توی payload ICMP (پیش‌فرض 1200؛ روی لینک 1500 بایتی جا برای هدرهای Ethernet/IP/ICMP بذار). [هر دو] |
| `ignore_echo` | bool | true |  | اگه true باشه (پیش‌فرض)، در طول عمر پروسه سعی می‌کنه net.ipv4.icmp_echo_ignore_all=1 رو ست کنه تا کرنل خودش جواب نده؛ اگه خودمون ستش کرده باشیم موقع خروج برگردونده می‌شه. [server] |
| `sndwnd` | int | 1024 |  |  |
| `rcvwnd` | int | 1024 |  |  |
| `smuxbuf` | int | 4194304 |  |  |
| `streambuf` | int | 2097152 |  |  |
| `smuxkalive` | int | 10 |  |  |
| `mux_version` | int |  | v4.11.0 | فاز 2: نسخه‌ی smux برابر 1 یا 2 (0 = 2، مقدار ثابت 3.12.27) |
| `mux_framesize` | int |  | v4.11.0 | فاز 2: فریم smux بین 1024 تا 65535 (0 = 32768) |
| `stateless_reset` | bool |  |  | مثل kcp.stateless_reset: سرور ری‌استارت‌شده به بسته‌های سشنی که نمی‌شناسه با یه reset احراز هویت‌شده جواب می‌ده و کلاینت فوراً دوباره وصل می‌شه به‌جای انتظار تا تایم‌اوت keepalive. هر دو طرف باید روشنش کنن. از v3.5.0 پیش‌فرض true. [هر دو، پیش‌فرض true از v3.5.0] |
| `nat_ids` | bool |  |  | echo requestهایی که شناسه‌شون رو NAT عوض کرده قبول کن و سشن‌ها رو با IP کلاینت + شناسه‌ی echo جدا کن، تا چند کلاینت پشت یه آدرس NAT/CGNAT کنار هم کار کنن. جواب‌ها شناسه‌ی درخواست رو برمی‌گردونن (اگه NAT تغییرش نده، مثل قبل). [server، پیش‌فرض false] |
| `replay_guard` | bool |  |  | شروع‌های تکراری گفتگو رو دور بریز، مثل transport.kcp.replay_guard. [server، پیش‌فرض false] |
| `conv_stamp` | bool | true | v4.49.1 | مثل transport.kcp.conv_stamp. [هر دو، 4.49.1، پیش‌فرض true] |
| `zombie_detect` | bool |  |  | زنده بودن در سطح smux رو دنبال کن تا health check کلاینت بتونه سشنی که سرور دیگه نمی‌شناسه رو کنار بذاره. از v3.5.0 پیش‌فرض true. [پیش‌فرض false] |
| `request_type` | int |  |  | کنترل دقیق ICMP از v3.12.0 (هر دو طرف باید یکی باشن): type/code بسته‌های کلاینت به سرور (request_*، پیش‌فرض 8/0 = echo request) و سرور به کلاینت (reply_*، پیش‌فرض 0/0 = echo reply). |
| `request_code` | int |  |  |  |
| `reply_type` | int |  |  |  |
| `reply_code` | int |  |  |  |

## `transport.icmp.key_rotation`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `previous` | string |  | v3.15.0 | کلیدی که داره بازنشسته می‌شه |
| `until` | string |  | v3.15.0 | RFC 3339؛ بعد از اون فقط key قبول می‌شه |
| `identity` | string |  | v4.0.1 | "previous" باعث می‌شه سرور تا Until هویت کلید قبلی رو نشون بده تا کلاینت‌هایی که هنوز روی اون هستن وصل بمونن؛ کلاینت‌هایی که به کلید جدید رفتن تا وقتی key_rotation یکسان دارن هر دو هویت رو قبول می‌کنن. "" = کلید فعلی. [4.0.1، carrier با هویت TLS ساخته‌شده از کلید: tls، h2، grpc، wss، quic و...] |

## `transport.icmp.ping6`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.1.0 |  |
| `mode` | string |  | v4.1.0 | 6in4 / echo |
| `outer` | string |  | v4.3.0 | icmp / proto41 (پیش‌فرض icmp) |
| `src` | string |  | v4.1.0 | ipv6 داخلی |
| `dst` | string |  | v4.1.0 |  |

## `transport.kcp`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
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
| `adaptive` | bool |  |  | sndwnd رو بر اساس نسبت ارسال مجدد اندازه‌گیری‌شده بین sndwnd/2 و 2×sndwnd تغییر بده. خاموش = پنجره‌ی ثابت. [هر دو، پیش‌فرض false] |
| `dshard` | int |  |  |  |
| `pshard` | int |  |  |  |
| `block` | string | "aes-128-gcm" |  |  |
| `key` | string |  |  |  |
| `smuxbuf` | int | 4194304 |  |  |
| `streambuf` | int | 2097152 |  |  |
| `smuxkalive` | int | 15 |  | ثانیه. صفر از پیش‌فرض‌های بهینه استفاده می‌کنه (فاصله‌ی 10 ثانیه، تایم‌اوت 40 ثانیه). |
| `smuxktimeout` | int | 60 |  |  |
| `mux_version` | int |  | v4.11.0 | فاز 2: نسخه‌ی smux برابر 1 یا 2 (0 = 2، مقدار ثابت 3.12.27) |
| `mux_framesize` | int |  | v4.11.0 | فاز 2: فریم smux بین 1024 تا 65535 (0 = 32768) |
| `kalive_jitter` | float |  |  | کسر نوسان تصادفی j برای ترافیک کنترلی دوره‌ای: keepalive در smux (بعد از smuxkalive×U[1-j,1+j] بیکاری ارسال) و health ping کلاینت (هر 15s×U[1-j,1+j] برای هر اتصال). 0 keepalive کاملاً دوره‌ای smux و ping ثابت 15 ثانیه رو برمی‌گردونه. |
| `congestion` | string | 3 |  | Congestion وقتی ست بشه کلید کنترل ازدحام mode انتخاب‌شده رو override می‌کنه (پریست‌ها و nocongestion حالت manual). true کنترل ازدحام KCP رو روشن می‌کنه (nocongestion=0): نرخ ارسال با افت بسته کم می‌شه، که به TCP واقعی نزدیک‌تره و روی لینک پرافت پهنای باند کمتری هدر می‌ده، به قیمت کمی توان زیر افت.…. |
| `seqreuse` | bool |  |  | وقتی KCP یه سگمنت رو دوباره می‌فرسته، هدر TCP همون seq ارسال اول رو داره، مثل TCP واقعی، به‌جای یه seq تازه‌ی جلوتر. بقیه‌ی بایت‌ها روی سیم یکی‌ان و گیرنده seq در TCP رو نادیده می‌گیره، پس peerها در هر حال با هم کار می‌کنن. پیش‌فرض (ست نشده) = روشن. |
| `idle_interval` | int |  | v4.11.0 | سشنی که idle_after ثانیه (پیش‌فرض 5) ترافیک نداشته با این فاصله‌ی کندتر به‌جای فاصله‌ی mode تیک می‌خوره؛ هر نوشتن یا بسته‌ی دریافتی فوراً فاصله‌ی سریع رو برمی‌گردونه. فقط محلی (بدون تغییر روی سیم)؛ بیدار شدن‌های بیکار سشن‌های conn: N رو کم می‌کنه. نه با adaptive. [ms، 4.7.0، اختیاری، 0 = خاموش، 20 تا 1000] |
| `idle_after` | int |  | v4.7.0 |  |
| `idle_cpu` | bool |  | v4.19.0 | اگه idle_interval ست نشده، بعد از 5 ثانیه سکوت از 200 ms استفاده کن، و وقتی mux بیکاره health ping رو کش بده. [4.19.0، اختیاری] |
| `idle_quiet` | bool |  | v4.42.0 | ترافیک کنترلی کوچیک (ACKها، NOPهای keepalive در smux، health pingها؛ حداکثر 64 بایت payload در هر نوشتن یا ورودی) دیگه فعالیت حساب نمی‌شه، پس تیک بیکاری روی سشنی که فقط keepalive داره فعال می‌شه. idle_interval یا idle_cpu لازمه. [4.42.0، اختیاری، فقط محلی] |
| `delack` | bool |  |  | دیتاگرام‌های فقط-ACK در KCP رو مثل ACKهای تأخیری TCP شکل بده. بدونش حالت fast در هر تیک KCP (یا هر 56 سگمنت) یه بار ACK می‌فرسته، پس جهت برگشت یه دانلود چندتا بسته‌ی بزرگ حاوی ACKه، و حالت‌های acknodelay برای هر بسته‌ی دریافتی یه بسته‌ی خیلی کوچیک می‌فرستن. |
| `delack_ms` | int |  |  | delack_ms تایمر delayed-ACK به ms (1 تا 200). 0 = دو سوم interval در KCP حالت انتخاب‌شده، با سقف 20 (fast: 20، fast2: 13، fast3: 6، normal: 20). به‌وضوح کمتر از interval در KCP طرف مقابل نگهش دار: RTO طرف مقابل فقط srtt + intervalه، پس تأخیر بیشتر باعث ارسال مجدد بی‌مورد می‌شه. |
| `delack_jitter` | float |  |  | delack_jitter (0 تا 0.9، پیش‌فرض 0 = تایمر ثابت مثل قبل) هر نگه داشتن delayed-ACK رو از delack_ms × U[1-j, 1] انتخاب می‌کنه: هیچ‌وقت بیشتر از delack_ms نیست (پس حاشیه‌ی RTO طرف مقابل تغییر نمی‌کنه)، ولی دیگه یه تأخیر ثابت نیست که یه طبقه‌بند زمانی تشخیصش بده. روی سیم تغییری نیست. |
| `ackevery` | int |  |  | ackevery تعداد سگمنت‌های مرتب جدید برای هر ACK فوریه (1 تا 16، 0 = 2 مثل TCP). 1 هر بسته‌ی دیتا رو فوراً تأیید می‌کنه. |
| `padding` | bool | true |  | دیتاگرام‌های خروجی کوچیک (ACKهای KCP، فریم‌های کنترلی، دیتای کوتاه) رو با 0 تا pad_max بایت تصادفی به‌علاوه‌ی یه دنباله‌ی کلیددار 8 بایتی پد کن، تا اندازه‌ی payload TCP دیگه روی مقدارهای ثابتی که قاب‌بندی KCP/smux تولید می‌کنه جمع نشه. دیتاگرام‌های تمام‌اندازه دست نمی‌خورن و هیچ چیزی از MTU کانال KCP بزرگ‌تر نمی‌شه. |
| `pad_max` | int |  |  | pad_max بزرگ‌ترین پد تصادفی به بایته (1 تا 1024، 0 = 128). پد در بازه‌ی 0 تا pad_max یکنواخته (میانگین pad_max/2 + 8 بایت دنباله برای هر دیتاگرام کوچیک)؛ بزرگ‌تر اندازه‌ها رو بیشتر پخش می‌کنه ولی روی ترافیک پر از ACK (دانلود) بایت آپلود بیشتری مصرف می‌کنه. دیتاگرام‌های بلندتر از mtu - pad_max - 8 بدون پد فرستاده می‌شن. |
| `pad_dist` | string |  |  | pad_dist توزیع طول پدینگه: "uniform" (پیش‌فرض، مثل قبل: U[0,pad_max]) یا "exp": بیشتر پدهای کوچیک با یه دنباله‌ی بلند تا pad_max (میانگین pad_max/4)، تا اندازه‌های پدشده هیستوگرام صاف نداشته باشن. فقط انتخاب فرستنده (گیرنده طول رو از دنباله می‌خونه)؛ قالب روی سیم عوض نمی‌شه. |
| `pad_fit` | bool |  | v4.39.0 | وقتی padding روشنه، دیتاگرام‌هایی که برای یه pad_max کامل زیادی به MTU نزدیکن هم با هر جای باقی‌مونده پد می‌شن (هیچ‌وقت بیشتر از MTU نه). گیرنده‌ها از قبل دنباله رو حذف می‌کنن؛ peerهای قدیمی که فقط بسته‌های کوچیک رو پد می‌کنن سازگارن. خاموش قانون قبلی «نزدیک MTU دست نخورده» رو نگه می‌داره. [4.39.0، اختیاری، پیش‌فرض خاموش] |
| `auto_mtu` | bool |  | v4.39.0 | بعد از شکست‌های health check، اتصال بعدی از MTU کوچیک‌تر KCP استفاده می‌کنه (قدم‌های 200، کف 256). یه health check موفق یه قدم برمی‌گردونه. فقط محلی. [4.39.0، client، اختیاری، پیش‌فرض خاموش] |
| `pace_mbps` | int |  | v4.51.0 | pacing ارسال با سطل توکن برای هر سشن KCP (burst هشت سگمنتی) روی کنترل‌کننده‌ی ازدحام، تا یه پنجره به‌شکل یه burst با سرعت کامل خط بیرون نره. 0 = خاموش، 1 تا 10000 Mbps. فقط محلی، روی سیم بدون تغییر. [4.51.0، اختیاری، پیش‌فرض 0] |
| `replay_guard` | bool |  |  | replay_guard (فقط سرور) بسته‌ی شروع گفتگو (sn 0) که یه سشن با شناسه‌ی گفتگویی که قبلاً از همون آدرس دیده شده رو reset یا دوباره باز می‌کنه دور می‌ریزه. پیش‌فرض true؛ روی سیم تغییری نیست. |
| `conv_stamp` | bool | true | v4.34.0 | dialer دقیقه و یه برچسب ساخته‌شده از کلید رو توی شناسه‌ی گفتگوی تصادفی مخفی می‌کنه؛ سرور شروع مهرخورده‌ی قدیمی‌تر از 10 دقیقه یا تکراری رو رد می‌کنه (در پوشه‌ی وضعیت بین ری‌استارت‌ها نگه داشته می‌شه)، پس سشن ضبط‌شده‌ای که بعداً replay بشه چیزی باز نمی‌کنه. |
| `stateless_reset` | bool |  |  | سروری که بسته‌ای از یه گفتگوی ناشناس می‌گیره (ری‌استارت شده یا سشن منقضی شده) با یه reset رمزدار و احراز هویت‌شده با HMAC جواب می‌ده (با محدودیت نرخ، اندازه‌ی کوچیک تصادفی، از مسیر عادی mimic) و کلاینت به‌جای منتظر موندن برای health check فوراً دوباره وصل می‌شه (حدود 1 ثانیه به‌جای…. |

## `transport.kcp.key_rotation`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `previous` | string |  | v3.15.0 | کلیدی که داره بازنشسته می‌شه |
| `until` | string |  | v3.15.0 | RFC 3339؛ بعد از اون فقط key قبول می‌شه |
| `identity` | string |  | v4.0.1 | "previous" باعث می‌شه سرور تا Until هویت کلید قبلی رو نشون بده تا کلاینت‌هایی که هنوز روی اون هستن وصل بمونن؛ کلاینت‌هایی که به کلید جدید رفتن تا وقتی key_rotation یکسان دارن هر دو هویت رو قبول می‌کنن. "" = کلید فعلی. [4.0.1، carrier با هویت TLS ساخته‌شده از کلید: tls، h2، grpc، wss، quic و...] |

## `transport.key_rotation`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `previous` | string |  | v4.0.1 | کلیدی که داره بازنشسته می‌شه |
| `until` | string |  | v4.0.1 | RFC 3339؛ بعد از اون فقط key قبول می‌شه |
| `identity` | string |  | v4.0.1 | "previous" باعث می‌شه سرور تا Until هویت کلید قبلی رو نشون بده تا کلاینت‌هایی که هنوز روی اون هستن وصل بمونن؛ کلاینت‌هایی که به کلید جدید رفتن تا وقتی key_rotation یکسان دارن هر دو هویت رو قبول می‌کنن. "" = کلید فعلی. [4.0.1، carrier با هویت TLS ساخته‌شده از کلید: tls، h2، grpc، wss، quic و...] |

## `transport.layout_rotate`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.29.0 |  |
| `period_sec` | int |  | v4.29.0 | پیش‌فرض 300 |
| `skew_sec` | int |  | v4.29.0 | پیش‌فرض 60 |
| `fallback` | bool |  | v4.29.0 | پیش‌فرض true |
| `key` | string |  | v4.29.0 | اختیاری؛ خالی = از کلید transport/carrier استفاده می‌شه |

## `transport.path_probe`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.28.0 |  |
| `min_kb` | int |  | v4.28.0 |  |
| `max_kb` | int |  | v4.28.0 |  |
| `timeout_ms` | int |  | v4.28.0 |  |

## `transport.path_quality`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.5.0 |  |
| `window` | int |  | v4.5.0 | Window تعداد health pingهای اخیریه که هر slot نگه می‌داره (پیش‌فرض 20). |
| `min_samples` | int |  | v4.5.0 | min_samples تعداد pingهای لازم قبل از قضاوت درباره‌ی یه slot (پیش‌فرض 10). |
| `max_loss_pct` | int |  | v4.5.0 | slotی که حداقل این سهم از pingهاش گم بشه سشن جدید می‌گیره (اول ساختن بعد قطع). 0 = خاموش. |
| `max_jitter_ms` | int |  | v4.5.0 | slotی که میانگین تغییر RTT بین pingهاش به این برسه سشن جدید می‌گیره. 0 = خاموش. |
| `degrade_factor` | float |  | v4.5.0 | وقتی میانه‌ی RTT اخیر بیشتر از این چند برابر خط پایه‌ی یادگرفته‌شده بشه، یا افت به نصف max_loss_pct برسه، مسیر «ضعیف‌شده» گزارش می‌شه (لاگ، path_state در آمار، paqet health). 0 = خاموش. |

## `transport.quic`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `key` | string |  |  | Key راز مشترکه (حداقل 16 کاراکتر). گواهی‌های TLS 1.3 که دو طرف پین می‌کنن (بدون CA عمومی)، کلید مبهم‌سازی بسته‌ها و کلید stateless reset از این ساخته می‌شن. |
| `mtu` | int | 1350 |  | MTU بزرگ‌ترین payload TCPایه که یه دیتاگرام QUIC می‌تونه استفاده کنه، با هدر مبهم‌سازی (پیش‌فرض 1350، بین 1240 تا 1440). QUIC هیچ‌وقت ازش بزرگ‌تر نمی‌شه (کشف path MTU خاموشه)، پس هیچ چیزی تکه نمی‌شه. |
| `congestion` | string | "bbr" |  | bbr (پیش‌فرض)، brutal (نرخ ثابت، روی کلاینت brutal_up و brutal_down لازمه) یا reno (همونی که داخل quic-go هست). |
| `bbr_profile` | string | "aggressive" |  | aggressive (پیش‌فرض)، standard، conservative |
| `adaptive` | bool |  |  | کنترل‌کننده‌ی ازدحام رو با افت اندازه‌گیری‌شده تطبیق بده (عوض کردن پروفایل bbr / تغییر مقیاس نرخ brutal). [هر دو، پیش‌فرض false] |
| `brutal_up` | int |  |  | brutal_up / brutal_down، Mbit/s، کلاینت: نرخ آپلود ما و نرخی که سرور باید برامون بفرسته. سرور: سقف اختیاری چیزی که می‌فرسته (brutal_up؛ 0 = هر چی کلاینت بخواد). |
| `brutal_down` | int |  |  |  |
| `alpn` | string | "h3" |  | پیش‌فرض "h3" |
| `sni` | string |  |  | کلاینت: اسم سرور TLS (پیش‌فرض هیچ) |
| `obfs` | bool |  |  | Obfs (پیش‌فرض true) هر دیتاگرام رو با یه keystream کلیددار ChaCha20 پشت یه nonce تصادفی 12 بایتی XOR می‌کنه تا هیچ هدر QUICی توی payload TCP دیده نشه. دو طرف باید یکی باشن. |
| `silent` | bool |  | v4.34.0 | مسیر quic خام به بسته‌ای که نمی‌تونه جاش رو پیدا کنه جواب نمی‌ده. |
| `idle_timeout` | int | 30 |  | اتصال بعد از این مدت بدون هیچ بسته‌ای بسته می‌شه. Keepalive (ثانیه، پیش‌فرض 0 = خاموش): PINGهای QUIC؛ health ping نوسانی کلاینت (حدود 15 ثانیه) از قبل زنده نگهش می‌داره. [ثانیه، پیش‌فرض 30] |
| `keepalive` | int |  |  |  |
| `stream_window` | int | 8388608 |  | پنجره‌های دریافت به بایت (پیش‌فرض 8 MB برای هر استریم، 32 MB برای هر اتصال). |
| `conn_window` | int | 33554432 |  |  |
| `max_streams` | int | 4096 |  | پیش‌فرض 4096 |
| `size_jitter` | int | 100 |  | دیتاگرام‌های کوچیک 0 تا pad_max بایت تصادفی به‌علاوه‌ی یه دنباله‌ی کلیددار می‌گیرن (همون مکانیزم padding در kcp). |
| `padding` | bool |  |  | از v3.5.0 پیش‌فرض true |
| `pad_max` | int | 64 |  |  |
| `pad_fit` | bool |  | v4.39.0 | transport.kcp.pad_fit رو ببین. [4.39.0، اختیاری، پیش‌فرض خاموش] |
| `cert_mode` | string |  | v4.20.0 | "" = گواهی خودامضای ed25519 ده‌ساله ساخته‌شده از کلید؛ web = گواهی برگ ECDSA P-256 برای SNI که با یه گواهی میانی ساخته‌شده از کلید امضا شده، اعتبار 90 روزه؛ short = همون زنجیره‌ی web با گواهی برگ 7 روزه که هر روز تمدید می‌شه. هر دو طرف کلید رو پین می‌کنن. [4.20.0] |
| `client_auth` | string |  | v4.20.0 | cert (پیش‌فرض) = گواهی کلاینت TLS؛ stream = بدون CertificateRequest، کلاینت کلید رو روی اولین استریمش با یه HMAC روی TLS exporter ثابت می‌کنه. [4.20.0، هر دو طرف] |
| `chrome_initial` | bool |  | v4.20.0 | بسته‌های Initial اول شبیه کروم. [4.20.0، client] |

## `transport.quic.key_rotation`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `previous` | string |  | v4.20.0 | کلیدی که داره بازنشسته می‌شه |
| `until` | string |  | v4.20.0 | RFC 3339؛ بعد از اون فقط key قبول می‌شه |
| `identity` | string |  | v4.20.0 | "previous" باعث می‌شه سرور تا Until هویت کلید قبلی رو نشون بده تا کلاینت‌هایی که هنوز روی اون هستن وصل بمونن؛ کلاینت‌هایی که به کلید جدید رفتن تا وقتی key_rotation یکسان دارن هر دو هویت رو قبول می‌کنن. "" = کلید فعلی. [4.0.1، carrier با هویت TLS ساخته‌شده از کلید: tls، h2، grpc، wss، quic و...] |

## `transport.reality`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `listen` | string |  |  | آدرس TCP کرنل، مثلاً ":443". [server] |
| `addr` | string |  |  | آدرس reality سرور، مثلاً "1.2.3.4:443". [client] |
| `road` | string |  | v4.0.1 | "" یا "tcp" = TCP کرنل (پیش‌فرض). "raw" یا "ustcp" = TCP فضای کاربر (gVisor) روی مسیر بسته‌ی خام؛ بلاک network: لازم داره (و معمولاً network.firewall_guard، یا engine xdp تا کرنل هیچ‌وقت هندشیک رو نبینه). [4.0.1 / 4.23.0] |
| `dest` | string |  |  | سایت TLS واقعی برای فرستادن کلاینت‌های احراز نشده، به شکل host:port (مثلاً "www.microsoft.com:443"). [server] |
| `server_names` | list |  |  | مقدارهای SNI قابل قبول در ClientHello. [server] |
| `server_name` | string |  |  | SNI ارسالی (باید توی فهرست سرور باشه). [client] |
| `sni` | string |  |  | نام دیگه‌ی server_name |
| `sni_list` | list |  |  | SNI تصادفی برای هر اتصال؛ هر مورد باید توی server_names سرور باشه. خالی: server_name. [client، اختیاری] |
| `private_key` | string |  |  | کلید خصوصی X25519، 32 بایت به base64 استاندارد یا خام (مثل خروجی xray x25519). [server] |
| `public_key` | string |  |  | کلید عمومی x25519 متناظر، base64. [client] |
| `short_id` | string |  |  | short_id (کلاینت) / short_ids (سرور): 0 تا 16 کاراکتر هگز (طول زوج). short id خالی وقتی سرور "" رو فهرست کرده باشه مجازه. |
| `short_ids` | list |  |  |  |
| `fingerprint` | string | "firefox" |  | ClientHello از نوع uTLS: firefox (پیش‌فرض)، chrome، safari، edge، ios، یا rotate/random/pinned (tnet/fp رو ببین). [client] |
| `show` | bool |  |  | خط‌های دیباگ REALITY رو لاگ کن (پیش‌فرض false). |
| `detect_gap_ms` | int |  |  | موقع شروع، سرور اندازه‌ی رکوردهای بعد از هندشیک مقصد رو با خوندن یه هندشیک واقعی به مدت 5 ثانیه یاد می‌گیره و اتصال‌های کلاینت منتظر این می‌مونن (شروع/ری‌استارت reality حدود 5.5 ثانیه). مثلاً با 800، خوندن وقتی مقصد 800ms ساکت بوده تموم می‌شه (کل حدود 1 ثانیه). |
| `smuxbuf` | int | 4194304 |  | بافرهای smux (همون پیش‌فرض‌های tls). |
| `streambuf` | int | 2097152 |  |  |
| `smuxkalive` | int | 10 |  |  |
| `mux_version` | int |  | v4.11.0 | فاز 2: نسخه‌ی smux برابر 1 یا 2 (0 = 2، مقدار ثابت 3.12.27) |
| `mux_framesize` | int |  | v4.11.0 | فاز 2: فریم smux بین 1024 تا 65535 (0 = 32768) |
| `tls_fragment` | string |  |  | tls_fragment ClientHello رو تقسیم می‌کنه: "" / "off" (پیش‌فرض)، "tlshello" (چند رکورد TLS در یه نوشتن TCP، مثل fragment packets: tlshello در xray)، "tcp" (یه رکورد در چند سگمنت TCP)، "both" (چند رکورد، هر کدوم سگمنت TCP خودش). |
| `tls_fragment_size` | string | "40-120" |  | بازه‌ی "min-max" بایت برای هر تکه (پیش‌فرض "40-120"). |
| `tls_fragment_delay` | string | "5-15" |  | بازه‌ی "min-max" میلی‌ثانیه بین تکه‌ها برای tcp/both (پیش‌فرض "5-15"). |
| `record_min` | int |  |  | شکل‌دهی رکورد بعد از هندشیک. نوشتن‌ها به رکوردهای TLS با اندازه‌ی تصادفی در بازه‌ی [record_min، record_max] بریده می‌شن و نوشتن‌های خیلی کوچیک تا coalesce_ms ادغام می‌شن. 0 = خاموش. [بایت] |
| `record_max` | int |  |  |  |
| `coalesce_ms` | int |  |  |  |
| `ech` | bool |  |  | Encrypted Client Hello (ترنسپورت‌های CDN؛ یه زون CDN با ECH روشن لازمه، مثلاً کلادفلر). SNI بیرونی اسم عمومی سرویس‌دهنده می‌شه و sni/host داخل بخش رمزشده می‌مونن. v3.5.0: برای کلاینت‌های CDN پیش‌فرض روشن. |
| `ech_config` | string |  |  | ECHConfigList ثابت به base64 (lookup در DNS رو رد می‌کنه). |
| `ech_domain` | string | "crypto.cloudflare.com" |  | اسمی که رکورد DNS از نوع HTTPSش تنظیمات ECH سرویس‌دهنده رو داره (پیش‌فرض "crypto.cloudflare.com"). |
| `ech_dns` | list | ["1.1.1.1:53", "208.67.222.222:53", "178.22.122.100:53"] |  | سرورهای DNS با UDP ساده برای اون lookup (پیش‌فرض 1.1.1.1، 208.67.222.222، 178.22.122.100). |
| `smuxktimeout` | int |  |  | smuxktimeout (هر دو)، ثانیه: تایم‌اوت keepalive در smux (وقتی این مدت چیزی نرسه سشن بسته می‌شه). 0 = 4 × smuxkalive (مقدار ثابت قدیم). روی خط‌های کند یا پرافت بیشترش کن. |
| `tcp_cc` | string |  |  | کنترل ازدحام TCP کرنل که روی سوکت‌های TCP این ترنسپورت ست می‌شه، مثلاً "bbr". خالی (پیش‌فرض) پیش‌فرض سیستم رو نگه می‌داره. فقط محلی، روی سیم سازگار. [هر دو، v3.2.0، مثل tcp-cc در WatTunnel] |

## `transport.reality.halfduplex`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.27.0 |  |
| `intro` | string |  | v4.28.0 | "" / "plain" = معرفی بدون رمز ساق (leg) از 4.27.0؛ "keyed" = کلاینت یه معرفی کلیددار می‌فرسته که تصادفی به نظر میاد و طولش هم تصادفیه، و سرور معرفی‌های plain رو رد می‌کنه. |
| `key` | string |  | v4.28.0 | راز معرفی‌های کلیددار؛ پیش‌فرض کلید بلاک (carrier.key، transport.&lt;p&gt;.key). reality کلید مشترک نداره و این لازمشه. [4.28.0] |
| `pair_wait` | int |  | v4.28.0 | یه ساق تنها چقدر منتظر جفتش بمونه. 0 = 10. [server، ثانیه، 4.28.0] |
| `max_pending` | int |  | v4.28.0 | ساق‌هایی که هم‌زمان می‌تونن منتظر جفت بمونن؛ بیشتر بسته می‌شن. 0 = 256. [server، 4.28.0] |

## `transport.reality.halfduplex.down`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `base` | string |  | v4.28.0 | udp (kcp روی UDP کرنل) یا pck (TCP جعلی خام) |
| `addr` | string |  | v4.28.0 | کلاینت: آدرس سرور ساق پایین (down leg) |
| `listen` | string |  | v4.28.0 | سرور: آدرس listen ساق پایین |

## `transport.reconnect`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `min_backoff` | int | 250 |  | میلی‌ثانیه، پیش‌فرض 250 |
| `max_backoff` | int | 2000 |  | میلی‌ثانیه، پیش‌فرض 2000 |
| `parallel` | int | 1 |  | پیش‌فرض 1، حداکثر 4 |
| `fast` | bool |  | v3.12.22 | Fast (v3.12.22 اختیاری؛ از v3.12.23 پیش‌فرض TRUE، fast: false صریح رعایت می‌شه؛ کلاینت و سرور): تا وقتی طرف مقابل در دسترس نیست، فوراً دوباره وصل شو، بعد از 100 ms با دو برابر شدن تا سقف 1 ثانیه (±30% نوسان)، برای همه‌ی ترنسپورت‌ها (kcp، quic، icmp و dns هم)، استخر گرم و dialerهای ریورس سرور…. |
| `fast_window` | int | 60 | v3.12.22 | یه قطعی چقدر زمان‌بندی سریع بگیره؛ بعدش عقب‌نشینی عادی اعمال می‌شه (بدون فشار بی‌پایان). [ثانیه، پیش‌فرض 60، 5 تا 600] |
| `stall_reopen` | int |  | v3.12.25 | سشن مبتنی بر KCP (kcp خام، carrier از نوع pck/udp/icmp) که دیتای تأییدنشده داره ولی این مدت چیزی از طرف مقابل نگرفته، فوراً روی یه جریان تازه جایگزین می‌شه (اول از استخر گرم، اول ساختن بعد قطع کردن) به شرطی که یه جریان دیگه به همون peer هنوز دیتا بگیره، یا در هر حال بعد از 3 برابر این زمان. |
| `fast_health` | bool |  | v3.12.25 | health check سریع‌تر و باز کردن زودتر. v3.12.27: هر 1 ثانیه (قبلاً 5 ثانیه در 3.12.25، پیش‌فرض 15 ثانیه)، انتظار pong برای ترنسپورت‌های استریمی 1.2 ثانیه (قبلاً 4 / 8 ثانیه)، باز کردن دوباره بعد از 2 چک ناموفق (قبلاً 4)، و چک ناموفق بعد از 400 ms تکرار می‌شه (قبلاً 1 ثانیه) تا یه قطعی حدود 5 ثانیه‌ای وقتی مسیر برگشت از قبل در حال اتصال باشه. v3.12.26…. |

## `transport.resume`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.34.0 |  |
| `buffer_kb` | int |  | v4.34.0 |  |
| `wait_sec` | int |  | v4.34.0 |  |

## `transport.reverse`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  |  |  |
| `tls_role` | string |  | v4.20.0 | "dialer" = طرفی که اتصال TCP ریورس رو باز می‌کنه (خارج) کلاینت TLS می‌شه و طرف گوش‌دهنده (ایران) سرور TLS، مثل یه اتصال معمولی. "" = کلاینت carrier (ایران) ClientHello رو می‌فرسته، مثل قبل. [4.20.0، هر دو طرف] |
| `listen` | string |  |  | اتصال‌های سرور خارج کجا می‌رسن. [client/ایران] |
| `addr` | string |  |  | آدرس ایران برای اتصال، به شکل "IP:port". [server/خارج] |
| `key` | string |  |  | اتصال‌های dial‌شده رو احراز هویت می‌کنه (HMAC hello). [هر دو] |
| `pool` | int |  |  | اتصال‌های بیکاری که آماده‌ی کلاینت نگه داشته می‌شن (پیش‌فرض 8). [server] |
| `decoy` | string |  |  | v3.9.0 (کلاینت/ایران): اتصالی با کلید غلط یا پراب‌کننده روی listener ریورس چی می‌گیره: "" فوراً بسته می‌شه، "close"/"rst" بعد از 3 تا 20 ثانیه‌ی تصادفی، "forward:HOST:PORT" به یه وب‌سرور واقعی پراکسی می‌شه. |
| `probe_guard` | bool |  | v4.50.0 | بدون decoy، اتصالی با کلید غلط یا پراب‌کننده روی listener ریورس به‌جای بسته شدن فوری، decoy "close" می‌گیره (3 تا 20 ثانیه‌ی تصادفی، بعد FIN). [4.50.0، سمت listener، اختیاری، پیش‌فرض false] |
| `dead_timeout` | int |  |  | v3.9.0 (سرور): سشن‌های ریورس با base بسته‌ای (kcp/icmp) که این چند ثانیه چیزی نگرفتن بسته و جایگزین می‌شن (0 = خاموش، اون‌وقت keepalive در smux تصمیم می‌گیره). |
| `redial_ms` | int |  |  | اولین عقب‌نشینی اتصال دوباره بعد از یه اتصال ناموفق، با دو برابر شدن تا 30 ثانیه، ±30% نوسان (پیش‌فرض 150؛ v3.12.4، قبلاً 500: ری‌استارت کلاینت هزینه‌ی یه اتصال ناموفق به‌علاوه‌ی 0.35 تا 0.65 ثانیه داشت). [server] |
| `idle_timeout` | int |  |  | اتصال استفاده‌نشده‌ی توی استخر بعد از این مدت جایگزین می‌شه (پیش‌فرض 90). [هر دو، ثانیه] |
| `keepalive` | int |  |  | دوره‌ی TCP keepalive روی سوکت‌های ریورس (پیش‌فرض 15). [هر دو، ثانیه] |
| `wait_timeout` | int |  |  | یه dial چقدر منتظر یه اتصال از استخر بمونه (پیش‌فرض 20). [client، ثانیه] |
| `strict_hello` | bool |  |  | محافظت replay از v3.12.4. سرور v3.12.4 همیشه زمان ارسالش رو توی nonce در hello مخفی می‌کنه (همون چیدمان 32 بایتی؛ کلاینت v3.12.3 هنوز قبولش می‌کنه) و کلاینت v3.12.4 همیشه nonce helloای که توی 15 دقیقه‌ی اخیر دیده رو دور می‌ریزه (از 4.49.0 یه ساعت). |
| `max_skew` | int |  |  | اختلاف ساعت مجاز برای strict_hello (پیش‌فرض 300). [client، ثانیه] |
| `mutual_auth` | bool |  |  | کلاینت به hello با یه اثبات HMAC شونزده‌بایتی جواب می‌ده و سرور اتصال‌های بدون اون رو دور می‌ریزه، تا یه listener جعلی در reverse.addr نتونه استخر سرور رو نگه داره. روی سیم تغییر ایجاد می‌کنه: روی هر دو طرف ست کن یا هیچ‌کدوم. [هر دو طرف، فقط v3.12.4 به بعد] |
| `spare_rotate` | bool |  | v4.11.0 | اتصال‌های استفاده‌نشده‌ی استخر یکی‌یکی و با روش اول ساختن بعد قطع کردن جایگزین می‌شن. |
| `spare_ttl` | int |  | v3.13.1 | spare_ttl (v3.13.1، سرور/خارج، ثانیه؛ معتبر 3 تا 600، -1 = خاموش، 0 = خودکار از 4.1.0: max(10, 2×سشن‌های استخر) با سقف 60): فقط ریورس با base بسته‌ای (udp، quic، pck، icmp). یه یدکی استفاده‌نشده‌ی استخر وقتی به این سن رسید با روش اول ساختن بعد قطع کردن جایگزین می‌شه و یدکی قدیمی چند ثانیه بعد بسته می‌شه. |
| `eager` | bool |  | v4.0.1 | listener ریورس رو موقع شروع باز کن نه با اولین dial. برای عضو fallback/failover، استخر سرور از قبل وصله وقتی ترنسپورت اصلی خراب بشه، پس اولین dial بعد از failover منتظر اتصال دوباره نمی‌مونه. روی سیم تغییری نیست. [4.0.1 اختیاری، client/سمت ایران] |
| `standalone` | bool |  | v4.31.0 | transport.reverse رو روی یه ترنسپورت اصلی raw مستقل (kcp، quic، icmp، dns) رعایت کن و از مسیر ریورس packet-base همون carrier استفاده کن. خاموش: ReverseViaGroup فقط اعضای fallback رو آماده می‌کنه. هر دو طرف باید ستش کنن؛ hello و ack همون ریورس carrier با base خامه. [اختیاری، پیش‌فرض false] |

## `transport.reverse.fet_prefix`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.19.0 |  |
| `len` | int |  | v4.19.0 | طول پیشوند تصادفی، 6 تا 64 (پیش‌فرض 8) |
| `text` | string |  | v4.19.0 | پیشوند ثابت به‌جای بایت‌های تصادفی |

## `transport.reverse.key_rotation`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `previous` | string |  | v3.15.0 | کلیدی که داره بازنشسته می‌شه |
| `until` | string |  | v3.15.0 | RFC 3339؛ بعد از اون فقط key قبول می‌شه |
| `identity` | string |  | v4.0.1 | "previous" باعث می‌شه سرور تا Until هویت کلید قبلی رو نشون بده تا کلاینت‌هایی که هنوز روی اون هستن وصل بمونن؛ کلاینت‌هایی که به کلید جدید رفتن تا وقتی key_rotation یکسان دارن هر دو هویت رو قبول می‌کنن. "" = کلید فعلی. [4.0.1، carrier با هویت TLS ساخته‌شده از کلید: tls، h2، grpc، wss، quic و...] |

## `transport.shadowtls`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `key` | string |  | v3.16.0 |  |
| `version` | int | 3 | v3.16.0 | 3 (فقط همین) |
| `sni` | string | "www.microsoft.com" | v3.16.0 |  |
| `fingerprint` | string | "firefox" | v3.16.0 |  |
| `alpn` | list | ["h2", "http/1.1"] | v3.16.0 |  |
| `dest` | string |  | v3.16.0 | سرور: host:port سایت واقعی |
| `strict_auth` | bool |  | v3.16.0 |  |
| `listen` | string |  | v3.16.0 | آدرس listen سرور مستقل (در غیر این صورت server.addr) |
| `addr` | string |  | v3.16.0 | آدرس اتصال کلاینت مستقل (در غیر این صورت server.addr) |
| `road` | string | "tcp" | v3.16.0 | tcp (پیش‌فرض: TCP کرنل + هندشیک واقعی رله‌شده، transport.reverse کار می‌کنه) یا faketcp (لایه‌ی بسته‌ی خام: KCP داخل رکوردهای application-data در TLS؛ فقط شکل TLS، بدون هندشیک واقعی). [v3.16.1] |

## `transport.sshlike`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `key` | string |  | v3.16.0 |  |
| `client_banner` | string | "SSH-2.0-OpenSSH_9.6" | v3.16.0 |  |
| `server_banner` | string | "SSH-2.0-OpenSSH_9.6" | v3.16.0 |  |
| `listen` | string |  | v3.16.0 |  |
| `addr` | string |  | v3.16.0 |  |
| `road` | string | "tcp" | v3.16.0 | tcp (پیش‌فرض: TCP کرنل، transport.reverse کار می‌کنه) یا faketcp (لایه‌ی بسته‌ی خام: KCP داخل بسته‌های باینری SSH، اول بنر). Kex (v3.16.1): "" (پیش‌فرض‌های x/crypto، مثل 3.16.0) یا openssh (فهرست‌های KEXINIT روی سیم دقیقاً مثل OpenSSH 9.6؛ هر دو طرف). [v3.16.1] |
| `kex` | string |  | v3.16.0 |  |
| `keepalive` | int |  | v4.19.0 | keepalive@openssh.com بفرست. [4.19.0، ثانیه، 0 = خاموش] |
| `window` | int |  | v4.19.0 | اندازه‌ی تکه در پروفایل SFTP / پنجره‌ی کانال مستند. 65536 تا 8388608. [4.19.0، بایت، 0 = پیش‌فرض 2MiB] |
| `profile` | string |  | v4.19.0 | "" = direct-tcpip (3.16.x)، "sftp" = سشن + زیرسیستم sftp (اول FXP_INIT/VERSION بعد تانل). [4.19.0] |

## `transport.tls`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `key` | string |  |  | Key راز مشترکه (حداقل 16 کاراکتر). کلاینت رو داخل session id در ClientHello احراز هویت می‌کنه و گواهی سرور رو می‌سازه که کلاینت پینش می‌کنه. |
| `listen` | string |  |  | آدرس TCP کرنل، مثلاً ":443". [server] |
| `addr` | string |  |  | آدرس tls سرور، مثلاً "1.2.3.4:443". [client] |
| `sni` | string | "www.microsoft.com" |  | اسم سرور که توی ClientHello فرستاده می‌شه و اسم گواهی سرور (پیش‌فرض "www.microsoft.com"). با decoy، اسم decoy رو بذار. [client] |
| `sni_list` | list |  |  | برای هر اتصال یکی از این SNIها رو تصادفی انتخاب کن به‌جای sni. خالی (پیش‌فرض): همیشه sni. [client، اختیاری] |
| `alpn` | list | ["h2", "http/1.1"] |  | پروتکل‌های پیشنهادی (پیش‌فرض ["h2", "http/1.1"]). [client] |
| `fingerprint` | string | "firefox" |  | ClientHelloای که تقلید می‌شه: firefox (پیش‌فرض)، firefox_pq، chrome، chrome_nopq، safari، edge، ios، randomized، یا rotate/random/pinned (tnet/fp رو ببین). [client] |
| `decoy` | string |  |  | host:port یه سایت HTTPS واقعی. کلاینتی که ClientHelloش برچسب کلید معتبر نداره (پراب فعال، اسکنر، replay) بایت به بایت به اونجا فرستاده می‌شه و گواهی و محتوای واقعی اون سایت رو می‌بینه. خالی: چنین کلاینت‌هایی یه هندشیک TLS خودامضا و یه 404 وب‌سرور معمولی می‌گیرن. [server] |
| `mimic` | bool |  |  | رکوردهای TLS رو مثل HTTPS شکل بده (پرواز اول واقع‌گرایانه بعد از هندشیک، اندازه‌ی رکوردهای متنوع). پیش‌فرض false. |
| `half_duplex` | bool |  |  | آپلود و دانلود رو روی دو اتصال TCP جدا ببر که با یه شناسه‌ی سشن احراز هویت‌شده جفت می‌شن. پیش‌فرض false. از v3.7.0 خونده می‌شه ولی اعمال نمی‌شه؛ HalfDuplexLegs رو ببین. [client] |
| `smuxbuf` | int | 4194304 |  | تنظیمات smux از پیش‌فرض‌های kcp استفاده می‌کنه. |
| `streambuf` | int | 2097152 |  |  |
| `smuxkalive` | int | 10 |  |  |
| `fake_sni` | string |  |  | وقتی خالی نباشه، یه ClientHello فریب TLS با این SNI بعد از هندشیک TCP و قبل از ClientHello واقعی از طریق یه هندل pcap خام تزریق می‌شه. طوری ساخته شده که سرور هیچ‌وقت قبولش نکنه (fake_sni_mode رو ببین). پیش‌فرض "" = خاموش. |
| `fake_sni_mode` | string | "seq" |  |  |
| `fake_sni_ttl` | int | 3 |  | TTL بسته‌ی IP فریب در حالت ttl (پیش‌فرض 3). باید اون‌قدر بزرگ باشه که از جعبه‌ی DPI سانسورچی رد بشه و کوچیک‌تر از تعداد hop تا سرور. |
| `reverse` | bool |  |  | جهت اتصال رو برعکس کن، مثل تانل Reverse در WaterWall / حالت reverse در WatTunnel. کلاینت (ایران) روی listen گوش می‌ده و سرور (خارج) به addr کلاینت وصل می‌شه، یعنی هندشیک‌های TCP و TLS از خارج به ایران می‌رن. نقش‌های تانل عوض نمی‌شن: کاربرها هنوز به پورت‌های forward کلاینت وصل می‌شن. |
| `reverse_conns` | int | 2 |  | اتصال‌هایی که به کلاینت باز نگه داشته می‌شن (پیش‌فرض 2، بین 1 تا 16). کلاینت حداکثر transport.conn تا از اون‌ها رو استفاده می‌کنه. [server، reverse] |
| `noise` | bool |  |  | هندشیک TLS رو با یه هندشیک PSK بدون TLS از نوع X25519/ChaCha20-Poly1305 جایگزین کن (internal/tnet/noisex). هیچ ClientHello/SNI/گواهی روی سیم نیست. با reverse کار می‌کنه. هر دو طرف باید ستش کنن. پیش‌فرض false. [هر دو، v3.3.0، مثل "TCP+Stealth" در BackPack] |
| `tls_fragment` | string |  |  | tls_fragment ClientHello رو تقسیم می‌کنه: "" / "off" (پیش‌فرض)، "tlshello" (چند رکورد TLS در یه نوشتن TCP، مثل fragment packets: tlshello در xray)، "tcp" (یه رکورد در چند سگمنت TCP)، "both" (چند رکورد، هر کدوم سگمنت TCP خودش). |
| `tls_fragment_size` | string | "40-120" |  | بازه‌ی "min-max" بایت برای هر تکه (پیش‌فرض "40-120"). |
| `tls_fragment_delay` | string | "5-15" |  | بازه‌ی "min-max" میلی‌ثانیه بین تکه‌ها برای tcp/both (پیش‌فرض "5-15"). |
| `record_min` | int |  |  | شکل‌دهی رکورد بعد از هندشیک. نوشتن‌ها به رکوردهای TLS با اندازه‌ی تصادفی در بازه‌ی [record_min، record_max] بریده می‌شن و نوشتن‌های خیلی کوچیک تا coalesce_ms ادغام می‌شن. 0 = خاموش. [بایت] |
| `record_max` | int |  |  |  |
| `coalesce_ms` | int |  |  |  |
| `ech` | bool |  |  | Encrypted Client Hello (ترنسپورت‌های CDN؛ یه زون CDN با ECH روشن لازمه، مثلاً کلادفلر). SNI بیرونی اسم عمومی سرویس‌دهنده می‌شه و sni/host داخل بخش رمزشده می‌مونن. v3.5.0: برای کلاینت‌های CDN پیش‌فرض روشن. |
| `ech_config` | string |  |  | ECHConfigList ثابت به base64 (lookup در DNS رو رد می‌کنه). |
| `ech_domain` | string | "crypto.cloudflare.com" |  | اسمی که رکورد DNS از نوع HTTPSش تنظیمات ECH سرویس‌دهنده رو داره (پیش‌فرض "crypto.cloudflare.com"). |
| `ech_dns` | list | ["1.1.1.1:53", "208.67.222.222:53", "178.22.122.100:53"] |  | سرورهای DNS با UDP ساده برای اون lookup (پیش‌فرض 1.1.1.1، 208.67.222.222، 178.22.122.100). |
| `smuxktimeout` | int |  |  | smuxktimeout (هر دو)، ثانیه: تایم‌اوت keepalive در smux (وقتی این مدت چیزی نرسه سشن بسته می‌شه). 0 = 4 × smuxkalive (مقدار ثابت قدیم). روی خط‌های کند یا پرافت بیشترش کن. |
| `tcp_cc` | string |  |  | کنترل ازدحام TCP کرنل که روی سوکت‌های TCP این ترنسپورت ست می‌شه، مثلاً "bbr". خالی (پیش‌فرض) پیش‌فرض سیستم رو نگه می‌داره. فقط محلی، روی سیم سازگار. [هر دو، v3.2.0، مثل tcp-cc در WatTunnel] |

## `transport.tls.halfduplex`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.27.0 |  |
| `intro` | string |  | v4.28.0 | "" / "plain" = معرفی بدون رمز ساق (leg) از 4.27.0؛ "keyed" = کلاینت یه معرفی کلیددار می‌فرسته که تصادفی به نظر میاد و طولش هم تصادفیه، و سرور معرفی‌های plain رو رد می‌کنه. |
| `key` | string |  | v4.28.0 | راز معرفی‌های کلیددار؛ پیش‌فرض کلید بلاک (carrier.key، transport.&lt;p&gt;.key). reality کلید مشترک نداره و این لازمشه. [4.28.0] |
| `pair_wait` | int |  | v4.28.0 | یه ساق تنها چقدر منتظر جفتش بمونه. 0 = 10. [server، ثانیه، 4.28.0] |
| `max_pending` | int |  | v4.28.0 | ساق‌هایی که هم‌زمان می‌تونن منتظر جفت بمونن؛ بیشتر بسته می‌شن. 0 = 256. [server، 4.28.0] |

## `transport.tls.halfduplex.down`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `base` | string |  | v4.28.0 | udp (kcp روی UDP کرنل) یا pck (TCP جعلی خام) |
| `addr` | string |  | v4.28.0 | کلاینت: آدرس سرور ساق پایین (down leg) |
| `listen` | string |  | v4.28.0 | سرور: آدرس listen ساق پایین |

## `transport.webrtc`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `listen` | string |  | v4.23.0 | آدرس سیگنالینگ، مثلاً ":8443". [server] |
| `key` | string |  | v4.23.0 | Key راز مشترکه (در v2 در transport.key هم قبول می‌شه). |
| `addr` | string |  | v4.23.0 | آدرس سیگنالینگ (URL یا host:port) سرور. [client] |
| `path` | string | "/webrtc" | v4.23.0 | مسیر اندپوینت سیگنالینگ (پیش‌فرض /webrtc). |
| `cert_file` | string |  | v4.23.0 | TLS اختیاری برای سیگنالینگ. خالی = HTTP ساده. |
| `key_file` | string |  | v4.23.0 |  |
| `ordered` | bool |  | v4.23.0 | کانال دیتای مطمئن و مرتب. [پیش‌فرض true] |
| `smuxbuf` | int | 4194304 | v4.23.0 |  |
| `streambuf` | int | 2097152 | v4.23.0 |  |
| `smuxkalive` | int | 10 | v4.23.0 |  |
| `mux_version` | int |  | v4.23.0 |  |
| `mux_framesize` | int |  | v4.23.0 |  |

## `transport.webrtc.ice_servers[]`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `urls` | list |  | v4.23.0 |  |
| `username` | string |  | v4.23.0 |  |
| `credential` | string |  | v4.23.0 |  |

## `transport.webrtc.turn`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.23.0 |  |
| `listen` | string |  | v4.23.0 |  |
| `realm` | string |  | v4.23.0 |  |

## `transport.webrtc.turn.users[]`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `username` | string |  | v4.23.0 |  |
| `password` | string |  | v4.23.0 |  |

## `transport.ws`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `key` | string |  |  |  |
| `listen` | string |  |  | آدرس listen سرور (مثلاً ":443" یا "127.0.0.1:8443"). |
| `path` | string | "/paqet" |  | Path مسیر HTTP برای upgrade به WebSocketه (پیش‌فرض "/paqet"). |
| `addr` | string |  |  | آدرس اتصال کلاینت به شکل host:port. وقتی ست بشه (مثلاً IP لبه‌ی CDN)، اتصال TCP/TLS به اونجا می‌ره و Host/SNI روی دامنه می‌مونن. خالی: به Host:443 وصل می‌شه (یا Host با پورت اگه Host پورت داشته باشه). |
| `host` | string |  |  | Host هدر HTTP Host (دامنه‌ی CDN)ه. روی کلاینت اجباریه. |
| `sni` | string |  |  | SNI همون server_name در TLSه. پیش‌فرض: Host (بدون پورت). |
| `sni_list` | list |  |  | SNI تصادفی برای هر اتصال. خالی: sni. [client، اختیاری] |
| `server_name` | string | "localhost" |  | server_name نام دیگه‌ایه که وقتی Cert/cert_key خالی‌ان به‌عنوان CN گواهی ساخته‌شده از کلید استفاده می‌شه (حالت مستقیم / آزمایشگاه). پیش‌فرض: SNI یا Host. |
| `cert` | string |  |  | مسیرهای PEM برای گواهی TLS سرور. خالی: یه گواهی از Key+server_name ساخته می‌شه (همون ایده‌ی پروتکل tls؛ روی کلاینت pin: true یا insecure: true بذار). برای حالت Full (strict) کلادفلر، گواهی origin رو اینجا بذار. |
| `cert_key` | string |  |  |  |
| `alpn` | list | ["http/1.1"] |  |  |
| `fingerprint` | string | "firefox" |  | uTLS کلاینت: chrome/firefox/... |
| `insecure` | bool |  |  | چک گواهی TLS رو رد کن (فقط آزمایشگاه). |
| `pin` | bool |  |  | کلاینت گواهی ساخته‌شده از کلید رو پین می‌کنه (حالت مستقیم، بدون CDN). وقتی Insecure ست باشه نادیده گرفته می‌شه. پیش‌فرض false (CA سیستم / CDN). |
| `half_duplex` | bool |  |  | آپلود و دانلود روی دو اتصال WS. از v3.7.0 خونده می‌شه ولی اعمال نمی‌شه؛ HalfDuplexLegs رو ببین. [client] |
| `smuxbuf` | int | 4194304 |  |  |
| `streambuf` | int | 2097152 |  |  |
| `smuxkalive` | int | 10 |  |  |
| `tls_fragment` | string |  |  | tls_fragment ClientHello رو تقسیم می‌کنه: "" / "off" (پیش‌فرض)، "tlshello" (چند رکورد TLS در یه نوشتن TCP، مثل fragment packets: tlshello در xray)، "tcp" (یه رکورد در چند سگمنت TCP)، "both" (چند رکورد، هر کدوم سگمنت TCP خودش). |
| `tls_fragment_size` | string | "40-120" |  | بازه‌ی "min-max" بایت برای هر تکه (پیش‌فرض "40-120"). |
| `tls_fragment_delay` | string | "5-15" |  | بازه‌ی "min-max" میلی‌ثانیه بین تکه‌ها برای tcp/both (پیش‌فرض "5-15"). |
| `record_min` | int |  |  | شکل‌دهی رکورد بعد از هندشیک. نوشتن‌ها به رکوردهای TLS با اندازه‌ی تصادفی در بازه‌ی [record_min، record_max] بریده می‌شن و نوشتن‌های خیلی کوچیک تا coalesce_ms ادغام می‌شن. 0 = خاموش. [بایت] |
| `record_max` | int |  |  |  |
| `coalesce_ms` | int |  |  |  |
| `ech` | bool |  |  | Encrypted Client Hello (ترنسپورت‌های CDN؛ یه زون CDN با ECH روشن لازمه، مثلاً کلادفلر). SNI بیرونی اسم عمومی سرویس‌دهنده می‌شه و sni/host داخل بخش رمزشده می‌مونن. v3.5.0: برای کلاینت‌های CDN پیش‌فرض روشن. |
| `ech_config` | string |  |  | ECHConfigList ثابت به base64 (lookup در DNS رو رد می‌کنه). |
| `ech_domain` | string | "crypto.cloudflare.com" |  | اسمی که رکورد DNS از نوع HTTPSش تنظیمات ECH سرویس‌دهنده رو داره (پیش‌فرض "crypto.cloudflare.com"). |
| `ech_dns` | list | ["1.1.1.1:53", "208.67.222.222:53", "178.22.122.100:53"] |  | سرورهای DNS با UDP ساده برای اون lookup (پیش‌فرض 1.1.1.1، 208.67.222.222، 178.22.122.100). |
| `smuxktimeout` | int |  |  | smuxktimeout (هر دو)، ثانیه: تایم‌اوت keepalive در smux (وقتی این مدت چیزی نرسه سشن بسته می‌شه). 0 = 4 × smuxkalive (مقدار ثابت قدیم). روی خط‌های کند یا پرافت بیشترش کن. |
| `tcp_cc` | string |  |  | کنترل ازدحام TCP کرنل که روی سوکت‌های TCP این ترنسپورت ست می‌شه، مثلاً "bbr". خالی (پیش‌فرض) پیش‌فرض سیستم رو نگه می‌داره. فقط محلی، روی سیم سازگار. [هر دو، v3.2.0، مثل tcp-cc در WatTunnel] |

## `transport.ws.halfduplex`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.27.0 |  |
| `intro` | string |  | v4.28.0 | "" / "plain" = معرفی بدون رمز ساق (leg) از 4.27.0؛ "keyed" = کلاینت یه معرفی کلیددار می‌فرسته که تصادفی به نظر میاد و طولش هم تصادفیه، و سرور معرفی‌های plain رو رد می‌کنه. |
| `key` | string |  | v4.28.0 | راز معرفی‌های کلیددار؛ پیش‌فرض کلید بلاک (carrier.key، transport.&lt;p&gt;.key). reality کلید مشترک نداره و این لازمشه. [4.28.0] |
| `pair_wait` | int |  | v4.28.0 | یه ساق تنها چقدر منتظر جفتش بمونه. 0 = 10. [server، ثانیه، 4.28.0] |
| `max_pending` | int |  | v4.28.0 | ساق‌هایی که هم‌زمان می‌تونن منتظر جفت بمونن؛ بیشتر بسته می‌شن. 0 = 256. [server، 4.28.0] |

## `transport.ws.halfduplex.down`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `base` | string |  | v4.28.0 | udp (kcp روی UDP کرنل) یا pck (TCP جعلی خام) |
| `addr` | string |  | v4.28.0 | کلاینت: آدرس سرور ساق پایین (down leg) |
| `listen` | string |  | v4.28.0 | سرور: آدرس listen ساق پایین |

## `transport.xhttp`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `key` | string |  |  | راز مشترک، حداقل 16 کاراکتر. توکن احراز هویت HMAC و، وقتی cert خالیه، گواهی ساخته‌شده از کلید رو می‌سازه. [هر دو] |
| `listen` | string |  |  | آدرس listen در TCP، مثلاً ":443" یا "127.0.0.1:8443". [server] |
| `no_tls` | bool |  |  | روی listen HTTP ساده (h2c + HTTP/1.1) سرویس بده. فقط پشت یه ریورس‌پراکسی محلی (nginx / Caddy) که TLS رو باز می‌کنه استفاده کن. [server] |
| `addr` | string |  |  | آدرس اتصال TCP به شکل host:port، مثلاً IP لبه‌ی کلادفلر "104.16.1.1:443". خالی: اتصال به host:443 از طریق DNS. [client] |
| `host` | string |  |  | HTTP Host / :authority (دامنه‌ی CDN خودت). [client] |
| `sni` | string |  |  | server_name در TLS. پیش‌فرض: host بدون پورت. [client] |
| `sni_list` | list |  |  | SNI تصادفی برای هر اتصال (هر کدوم باید برای گواهی / CDN معتبر باشه). خالی: sni. [client، اختیاری] |
| `server_name` | string | "localhost" |  | CN گواهی ساخته‌شده از کلید (سرور) و اسمی که براش پین می‌شه (کلاینت). پیش‌فرض: sni، بعد host، بعد "localhost". [هر دو] |
| `cert` | string |  |  | گواهی + کلید PEM (مثلاً گواهی origin کلادفلر). خالی: گواهی ساخته‌شده از کلید. [server] |
| `cert_key` | string |  |  |  |
| `alpn` | list | ["h2"] |  | فهرست ALPN در TLS. کلاینت دقیقاً همین فهرست رو توی ClientHello از نوع uTLS می‌فرسته؛ سرور این پروتکل‌ها رو قبول می‌کنه. [هر دو] |
| `fingerprint` | string | "firefox" |  | ClientHello از نوع uTLS: chrome، firefox، safari، edge، ios، randomized. پیش‌فرض chrome. [client] |
| `insecure` | bool |  |  | چک گواهی رو رد کن (فقط آزمایشگاه). [client] |
| `pin` | bool |  |  | گواهی ساخته‌شده از کلید رو پین کن (مستقیم، بدون CDN). [client] |
| `user_agent` | string | "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36" |  | هدر User-Agent. پیش‌فرض: UA یه کروم به‌روز. [client] |
| `padding_min` | int | 100 |  | بازه‌ی طول پدینگ تصادفی به بایت که به هر درخواست (Referer x_padding) و جواب (هدر) اضافه می‌شه. پیش‌فرض 100-1000؛ 0/0 با padding_max: -1 خاموشش می‌کنه. [هر دو] |
| `padding_max` | int | 1000 |  |  |
| `dial_timeout` | int | 10 |  | dial_timeout (کلاینت)، ثانیه: تایم‌اوت اتصال TCP (پیش‌فرض 10). |
| `handshake_timeout` | int | 15 |  | handshake_timeout (هر دو)، ثانیه: تبادل TLS + HTTP + احراز هویت (پیش‌فرض 15). |
| `ping_interval` | int |  |  | ping_interval (کلاینت)، ثانیه: وقتی اتصال بیکاره PING در HTTP/2؛ اگه تا ping_timeout جواب نیاد بسته می‌شه. 0 = خاموش (پیش‌فرض؛ keepalive در smux از قبل لینک مرده رو تشخیص می‌ده). |
| `ping_timeout` | int |  |  |  |
| `h2_window` | int | 4194304 |  | پنجره‌ی دریافت اتصال/استریم HTTP/2 به بایت (پیش‌فرض 4 MiB، حداکثر net/http؛ 65536 تا 4194304). [server] |
| `smuxbuf` | int | 4194304 |  | تنظیم smux (هر دو). |
| `streambuf` | int | 2097152 |  |  |
| `smuxkalive` | int | 10 |  |  |
| `smux_frame` | int | 32768 |  | حداکثر اندازه‌ی فریم smux به بایت (پیش‌فرض 32768). |
| `domain_rotation` | string |  | v4.21.1 | "per_conn" = هر اتصال جدید به‌نوبت front سالم بعدی رو می‌گیره؛ "failover" = اولین front سالم به ترتیب (اول اصلی). frontی که اتصالش شکست بخوره به مدت domain_cooldown ثانیه کنار گذاشته می‌شه. "" = فقط front اصلی (بدون تغییر). [4.21.1، client، اختیاری] |
| `domain_cooldown` | int |  | v4.21.1 | استراحت بعد از یه dial ناموفق (پیش‌فرض 60 با domain_rotation). [4.21.1، client، ثانیه] |
| `tls_fragment` | string |  |  | tls_fragment ClientHello رو تقسیم می‌کنه: "" / "off" (پیش‌فرض)، "tlshello" (چند رکورد TLS در یه نوشتن TCP، مثل fragment packets: tlshello در xray)، "tcp" (یه رکورد در چند سگمنت TCP)، "both" (چند رکورد، هر کدوم سگمنت TCP خودش). |
| `tls_fragment_size` | string | "40-120" |  | بازه‌ی "min-max" بایت برای هر تکه (پیش‌فرض "40-120"). |
| `tls_fragment_delay` | string | "5-15" |  | بازه‌ی "min-max" میلی‌ثانیه بین تکه‌ها برای tcp/both (پیش‌فرض "5-15"). |
| `record_min` | int |  |  | شکل‌دهی رکورد بعد از هندشیک. نوشتن‌ها به رکوردهای TLS با اندازه‌ی تصادفی در بازه‌ی [record_min، record_max] بریده می‌شن و نوشتن‌های خیلی کوچیک تا coalesce_ms ادغام می‌شن. 0 = خاموش. [بایت] |
| `record_max` | int |  |  |  |
| `coalesce_ms` | int |  |  |  |
| `ech` | bool |  |  | Encrypted Client Hello (ترنسپورت‌های CDN؛ یه زون CDN با ECH روشن لازمه، مثلاً کلادفلر). SNI بیرونی اسم عمومی سرویس‌دهنده می‌شه و sni/host داخل بخش رمزشده می‌مونن. v3.5.0: برای کلاینت‌های CDN پیش‌فرض روشن. |
| `ech_config` | string |  |  | ECHConfigList ثابت به base64 (lookup در DNS رو رد می‌کنه). |
| `ech_domain` | string | "crypto.cloudflare.com" |  | اسمی که رکورد DNS از نوع HTTPSش تنظیمات ECH سرویس‌دهنده رو داره (پیش‌فرض "crypto.cloudflare.com"). |
| `ech_dns` | list | ["1.1.1.1:53", "208.67.222.222:53", "178.22.122.100:53"] |  | سرورهای DNS با UDP ساده برای اون lookup (پیش‌فرض 1.1.1.1، 208.67.222.222، 178.22.122.100). |
| `smuxktimeout` | int |  |  | smuxktimeout (هر دو)، ثانیه: تایم‌اوت keepalive در smux (وقتی این مدت چیزی نرسه سشن بسته می‌شه). 0 = 4 × smuxkalive (مقدار ثابت قدیم). روی خط‌های کند یا پرافت بیشترش کن. |
| `tcp_cc` | string |  |  | کنترل ازدحام TCP کرنل که روی سوکت‌های TCP این ترنسپورت ست می‌شه، مثلاً "bbr". خالی (پیش‌فرض) پیش‌فرض سیستم رو نگه می‌داره. فقط محلی، روی سیم سازگار. [هر دو، v3.2.0، مثل tcp-cc در WatTunnel] |
| `path` | string | "/xhttp" |  | مسیر پایه‌ی HTTP (پیش‌فرض "/xhttp"). درخواست‌ها به &lt;path&gt;/&lt;session&gt;[/&lt;seq&gt;] می‌رن. [هر دو] |
| `mode` | string | "packet-up" |  | "packet-up" (پیش‌فرض؛ POSTهای ترتیبی، از همه‌ی CDNها رد می‌شه) یا "stream-up" (یه POST استریمی طولانی؛ سربار کمتر، ولی مسیری لازم داره که بدنه‌ی درخواست رو استریم کنه، مثلاً مستقیم یا h2 به CDNی که پشتیبانی کنه). سرور هر دو رو قبول می‌کنه. [client] |
| `max_upload_size` | int | 1000000 |  | حداکثر بایت هر POST آپلود (پیش‌فرض 1000000). سرور بدنه‌ی POST بزرگ‌تر رو رد می‌کنه. [هر دو] |
| `upload_concurrency` | int | 4 |  | حداکثر POSTهای در جریان (پیش‌فرض 4). [client] |
| `min_upload_interval` | int | 10 |  | min_upload_interval (کلاینت)، ms: حداقل فاصله بین شروع POSTها (پیش‌فرض 10؛ برای کمتر burst به نظر رسیدن بیشترش کن). |
| `max_buffered_posts` | int | 64 |  | POSTهای خارج از ترتیب که برای هر سشن بافر می‌شن قبل از اینکه سشن کنار گذاشته بشه (پیش‌فرض 64). [server] |
| `session_timeout` | int | 30 |  | session_timeout (سرور)، ثانیه: سشنی که این مدت بعد از باز شدن GET دانلودش هیچ POST آپلودی نگرفته کنار گذاشته می‌شه (پیش‌فرض 30؛ بیشتر از smuxkalive کلاینت نگهش دار که همیشه آپلود می‌فرسته). |
| `upload_retries` | int | 3 |  | تعداد تلاش دوباره برای یه POST ناموفق (همون seq) قبل از بستن اتصال (پیش‌فرض 3). [client] |
| `upload_timeout` | int | 15 |  | upload_timeout (کلاینت)، ثانیه: یه تلاش POST که توی این مدت تموم نشده لغو می‌شه (اتصال HTTP/1.1 اون بسته می‌شه) و روی یه اتصال تازه دوباره امتحان می‌شه. ایران بعضی جریان‌های آپلود رو وسط انتقال سیاه‌چاله می‌کنه؛ بدون تایم‌اوت POST (و تانل) گیر می‌کنه. پیش‌فرض 15؛ -1 = بدون تایم‌اوت (رفتار قدیم). |
| `upload_conn_posts` | int |  |  | بعد از هر N امین POST اتصال رو ببند تا هیچ جریان TCPای بیشتر از حدود N × max_upload_size بایت آپلود نبره (چرخش بدون وقفه). 0 = خاموش. [client، HTTP/1.1] |
| `sid_pad` | bool |  |  | 0 تا 24 بایت تصادفی به شناسه‌ی سشن اضافه کن تا طول URL برای هر اتصال فرق کنه. سرور v2.9 round AG یا جدیدتر لازمه (سرورهای قدیمی شناسه‌ی پدشده رو رد می‌کنن). [client، پیش‌فرض false] |

## `transport.xhttp.domains[]`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `host` | string |  | v4.21.1 | HTTP Host / :authority. [اجباری] |
| `sni` | string |  | v4.21.1 | server_name در TLS. پیش‌فرض: host بدون پورت. |
| `addr` | string |  | v4.21.1 | آدرس اتصال TCP به شکل host:port. پیش‌فرض: host:443 از طریق DNS. |

## `transport.xhttp.halfduplex`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `enabled` | bool |  | v4.27.0 |  |
| `intro` | string |  | v4.28.0 | "" / "plain" = معرفی بدون رمز ساق (leg) از 4.27.0؛ "keyed" = کلاینت یه معرفی کلیددار می‌فرسته که تصادفی به نظر میاد و طولش هم تصادفیه، و سرور معرفی‌های plain رو رد می‌کنه. |
| `key` | string |  | v4.28.0 | راز معرفی‌های کلیددار؛ پیش‌فرض کلید بلاک (carrier.key، transport.&lt;p&gt;.key). reality کلید مشترک نداره و این لازمشه. [4.28.0] |
| `pair_wait` | int |  | v4.28.0 | یه ساق تنها چقدر منتظر جفتش بمونه. 0 = 10. [server، ثانیه، 4.28.0] |
| `max_pending` | int |  | v4.28.0 | ساق‌هایی که هم‌زمان می‌تونن منتظر جفت بمونن؛ بیشتر بسته می‌شن. 0 = 256. [server، 4.28.0] |

## `transport.xhttp.halfduplex.down`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `base` | string |  | v4.28.0 | udp (kcp روی UDP کرنل) یا pck (TCP جعلی خام) |
| `addr` | string |  | v4.28.0 | کلاینت: آدرس سرور ساق پایین (down leg) |
| `listen` | string |  | v4.28.0 | سرور: آدرس listen ساق پایین |

## `transport.yamux`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `window` | int |  |  | بایت برای هر پنجره‌ی استریم، 256 KiB تا 64 MiB (پیش‌فرض: streambuf) |
| `keepalive` | bool |  |  | پیش‌فرض true |
| `keepalive_interval` | int |  |  | ثانیه (پیش‌فرض: smuxkalive ترنسپورت) |
| `write_timeout` | int |  |  | ثانیه (پیش‌فرض: تایم‌اوت keepalive در smux) |
| `accept_backlog` | int |  |  | پیش‌فرض 256 |

## `tun[]`

| کلید | نوع | پیش‌فرض | از نسخه | توضیح |
|---|---|---|---|---|
| `name` | string |  | v4.3.0 |  |
| `mtu` | int |  | v4.3.0 |  |
| `addrs` | list |  | v4.3.0 | پیشوندهای CIDR (اپراتور اعمال می‌کنه؛ مستند شده) |
| `routes` | list |  | v4.3.0 | راهنمای مسیر اختیاری برای اسکریپت‌های مستندات/آزمایشگاه |

:::

## گزینه‌های اضافه‌شده در هسته‌های 4.53.0 تا 4.68.0

جدول بالا برای هسته‌های تا 4.52 ساخته شده. هسته‌های بعدی گزینه‌های زیر رو اضافه کردن. همه‌شون اختیاری‌ان. توی فرم‌ها روی هسته‌ی قدیمی‌تر از نسخه‌ی ستون **از نسخه** دیده می‌شن ولی **قفل‌ان**، و پنل مثل خود هسته بررسیشون می‌کنه.

| کلید | از نسخه | توضیح |
|---|---|---|
| `transport.carrier.https_shape` | v4.53.0 | |
| `transport.autoscale_max`، `transport.autoscale_streams` (در v2: `transport.session.*`) | v4.53.0 | `autoscale_max` بیشتر از `conn` و حداکثر ۶۴؛ `autoscale_streams` بین ۰ تا ۱۰۲۴، فقط همراه `autoscale_max`، نه با موتور سشن legacy. |
| `transport.carrier.noise_elligator` | v4.54.0 | به security noise نیاز داره. |
| `network.packet_engine: tcbpf` (همچنین `network.pcap.io`، در v2: `network.engine.kind`) | v4.55.0 | |
| `transport.stripe_shape` (در v2: `transport.session.stripe_shape`) | v4.56.0 | |
| `transport.carrier.hop_bind` | v4.56.0 | با security tls یا reality از 4.57.0. |
| `network.prefer_ipv6` | v4.57.0 | برای اسمی که رکورد A و AAAA داره اول IPv6 رو امتحان می‌کنه. |
| `transport.icmp.ipv6` | v4.57.0 | سرور dual-stack روی ICMPv6 هم. |
| `transport.carrier.http_poll`، نوع carrier `httppoll` | v4.57.0 | حالت reverse نداره. |
| `transport.conn_auto`، `lifetime_jitter`، `per_stream`؛ در kcp: `window_auto` / `pace_auto` / `kalive_auto`؛ مقدارهای `auto` (`conn: auto`، `window: auto`، ...) | v4.58.0 | |
| `throttle_detect` / `throttle_ratio` / `throttle_window` / `throttle_switch`، `server.alt_failback`، در reverse: `hello_pad` / `alt_ports` / `alt_failback`، `sni_rotate` (reality / grpc / xhttp)، `dest_check` در reality، لیست `fake_sni` | v4.59.0 | |
| حالت قطعی: `transport.outage` (در v2: `session.outage`) | v4.60.0 | |
| `transport.conn_spare` | v4.60.0 | ۰ تا ۲؛ فقط با موتور سشن new. |
| ادامه‌ی جریان: `transport.flow_resume` | v4.60.0 | فقط kcp و reverse مستقل؛ `mode: auto` و شکل کوتاه `flow_resume: auto` از 4.60.1. |
| `transport.shaping: light` / `strong` / `off` | v4.61.0 | کنار `true` / `false`. فرم یه انتخاب نشون می‌ده: روشن، light، strong، off. |
| پروفایل‌های `pad_dist` در kcp: `profile` / `web` / `video` / `quic` | v4.61.0 | |
| مرحله‌ی pace روی `auto` / `auto_kbps` | v4.61.0 | |
| در carrier: `noise_shape`، `rev_tag_mac`؛ در syslog mimic: `structured`؛ در webrtc: `stamped_token`، `require_tls` | v4.62.0 | `noise_shape`، `rev_tag_mac` و `structured` در syslog باید دو طرف جفت یکی باشن. |

| `limits.stream_idle_sec` | v4.63.0 | ۰ = خاموش، یا ۳۰ تا ۸۶۴۰۰ ثانیه. |
| `bond_scheduler` | v4.64.0 | زمان‌بند باندینگ: `stream` (پیش‌فرض) یا `stripe`. |
| `kcp_queue_limit` | v4.64.0 | ۰ = پیش‌فرض، یا ۶۴ تا ۱۶۳۸۴ بسته در صف KCP. |
| `hysteria2.udp_buf` | v4.64.0 | ۰ = پیش‌فرض، یا ۶۵۵۳۶ تا ۶۷۱۰۸۸۶۴ بایت بافر سوکت UDP. |
| `kcp.congestion.kind: brutal` | v4.64.0 | گزینه‌ی کنترل ازدحام `brutal` در کانفیگ‌های v2. |
| `sni_list` (در v2: `carrier.tls.sni_list`) | v4.65.0 | لیست اختیاری نام‌های SNI برای چرخش در TLS و HTTP-poll. |
| `sni_rotate` (در v2: `carrier.tls.sni_rotate`) | v4.65.0 | حالت چرخش SNI: `random` یا `round_robin`. |
| `syslog_mimic.legacy_marker` (در v2: `carrier.mimic.syslog.legacy_marker`) | v4.65.0 | استفاده از نشانگر قدیمی در شبیه‌سازی syslog هنگام فعال بودن. |

| کلید | از نسخه | توضیح |
|---|---|---|
| `transport.protocol: esp` همراه با `transport.esp`، یا carrier نوع `esp` (`transport.carrier.esp`) | v4.68.0 | IPsec ESP خام (پروتکل IP شماره‌ی ۵۰)، مستقل یا به‌عنوان پایه‌ی carrier (`base: esp` همراه با `security: noise` و `framing: raw`). `quic` و `hysteria2` روی `base: esp` مجاز نیستن. |
| `transport.esp.key` | v4.68.0 | کلید مشترک ESP، دست‌کم ۱۶ نویسه، یکسان در هر دو طرف. برای تانل‌های جدید روی سرور ساخته می‌شه. از پنل `v0.10.42` مثل بقیه‌ی کلیدهای تانل نمایش داده می‌شه. |
| `transport.esp.block` | v4.68.0 | رمزنگاری KCP، پیش‌فرض `aes-128-gcm`؛ `none` و `null` رد می‌شن. |
| `transport.esp.spi` (در carrier: `transport.carrier.esp.spi`) | v4.68.0 | شناسه‌ی SPI مطابق RFC 4303: مقدار `0` یعنی ساخته‌شده از روی کلید، وگرنه دست‌کم `256` (`0x100`). پنل روی یک نود SPIهایی با دست‌کم ۶۴ واحد فاصله انتخاب می‌کنه و مقدار دستی نزدیک‌تر رو رد می‌کنه. |
| `transport.esp.mtu` (در carrier: `transport.carrier.esp.mtu`) | v4.68.0 | حداکثر اندازه‌ی بسته‌ی KCP داخل ESP، پیش‌فرض `1340`، بازه‌ی `200..1380`. |
| `transport.esp.ipv6` (در carrier: `transport.carrier.esp.ipv6`) | v4.68.0 | سرور: پذیرش ESP روی هدر IPv6 شماره‌ی ۵۰ هم. |
| `transport.esp.sndwnd`، `rcvwnd`، `smuxbuf`، `streambuf`، `smuxkalive`، `mux_version`، `mux_framesize` | v4.68.0 | پنجره‌های KCP و بافرهای smux، مثل بقیه‌ی ترنسپورت‌ها. |
| `transport.esp.conv_stamp`، `stateless_reset`، `zombie_detect` | v4.68.0 | پیش‌فرض `true`. |
| `transport.esp.replay_guard` | v4.68.0 | سرور: شروع‌های تکراری گفتگو رو دور می‌ریزه. |
| `transport.esp.key_rotation.previous`، `key_rotation.until` | v4.68.0 | سرور، اختیاری: پذیرش کلید در حال بازنشستگی تا یک مهلت RFC 3339. |

4.59.1، 4.59.2، 4.59.3، 4.62.1، 4.62.2، 4.62.3 و 4.67.1 کلید جدیدی اضافه نکردن.
