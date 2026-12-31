# C-Tunnel

**C-Tunnel** برای **روش‌های لایه ۴**ش پشتیبانی می‌شه: `tcp`، `tcpmux`، `pck`، `ws`، `wsmux`، `wss`، `wssmux`، `udp`، `udpmux`، `game-kcp`، `quic-datagram`.

| | |
|---|---|
| پین | v2.2.0 (`CIAUB/C-Tunnel`) |
| کانفیگ | فایل env به شکل `KEY="value"`، `/etc/ctunnel-tunnels/NAME` |
| یونیت | `ctunnel-engine@NAME.service` |

TLS پین‌شده‌ی stream (`STREAM_TLS`، `STREAM_PIN`، `STREAM_PADDING`، `STREAM_JITTER_MS`، `STREAM_EDGE`) پشتیبانی می‌شه؛ `quic-datagram` همیشه از TLS 1.3 پین‌شده استفاده می‌کنه. فرم فقط چیزهایی که روش انتخابی لازم داره رو نشون می‌ده. روش‌های کرنلی / لایه ۳ (GRE، VXLAN، WireGuard…) فعلاً قبول نمی‌شن.

منبع: [github.com/CIAUB/C-Tunnel](https://github.com/CIAUB/C-Tunnel)


## متدها (KIND)، از README خود C-Tunnel

| خانواده | متدها | روش انتقال | مناسب برای |
|---|---|---|---|
| L3 کرنلی | `gre`، `ipip`، `6to4`، `eoip`، `vxlan`، `bareudp` | تانل کرنل، کمترین CPU | وقتی GRE/IPIP فیلتر نیست؛ `bareudp` وقتی فقط UDP ساده رد می‌شه (لینوکس 5.7+) |
| UDP رمزدار | `dtls-1.3`، `quic-v1`، `wireguard`، `stun-turn`، `gtp-u`، `esp-udp`، `rudp-fec` | AES/TLS روی UDP؛ شبیه WebRTC، شبکه‌ی موبایل، IPsec | وقتی پروتکل‌های IP خام فیلترن، لینک پرافت (`rudp-fec`) |
| رمز کرنلی | `xfrm-ipsec`، `wireguard` | رمزنگاری با سرعت کرنل | L3 رمزدار |
| مخفی (stealth) | `faketcp`، `icmp`، `stealth-tcp`، `stealth-ws` | TCP دست‌ساز، ICMP echo، چندجریانی AES-GCM | UDP بسته (`faketcp`)، فقط پینگ (`icmp`) |
| ریورس لایه ۴ | `tcp`، `tcpmux`، `pck`، `ws`، `wsmux`، `wss`، `wssmux`، `udp`، `udpmux`، `quic-datagram` | سرور خارج به ایران وصل می‌شه، هر اتصال کاربر یه استریم، بدون IP تانل | سرویس‌های TCP (VLESS، Trojan) بدون TCP-in-TCP، لینک‌هایی که فقط WebSocket رد می‌کنن |
| گیمینگ | `game-udp`، `game-fec`، `game-dup`، `game-kcp` | UDP کم‌سربار، FEC، ارسال دوبل | کمترین پینگ |

توی حالت REVERSE سرور ایران فقط گوش می‌ده و هیچ‌وقت به IP خارجی وصل نمی‌شه. وقتی رمزنگاری استریم خاموشه، `tcp`، `tcpmux`، `ws` و `wsmux` دیتای کاربر رو بدون رمز می‌برن؛ براشون stream TLS رو روشن کن. `udp`/`udpmux` لازم دارن پورت تانل روی سرور ایران برای UDP باز باشه.


## فرم پنل، فیلد به فیلد

ویرایشگر تانل کانفیگ رو به این بخش‌ها (به همین ترتیب) تقسیم می‌کنه. برچسب‌ها و راهنماها همونیه که پنل نشون می‌ده؛ فیلدهای **پیشرفته** زیر دکمه‌ی پیشرفته‌ی همون بخش هستن. کلیدهایی که توی هیچ بخشی اسم برده نشدن هم زیر «آپشن‌های بیشتر» قابل ویرایشن.

::: v-pre


### عمومی

| کلید | برچسب پنل | پیش‌فرض | مقادیر مجاز / بازه | راهنمای پنل |
|---|---|---|---|---|
| `NAME` |  | مثلاً `t1` |  |  |
| `ROLE` |  (اجباری) |  |  |  |
| `KIND` |  (اجباری) |  | `tcp`, `tcpmux`, `pck`, `ws`, `wsmux`, `wss`, `wssmux`, `udp`, `udpmux`, `game-kcp`, `quic-datagram` |  |
| `PROFILE` |  | `eco` | `eco`, `balanced`, `turbo`, `hyper` |  |
| `DEV` |  (پیشرفته) | مثلاً `ct-t1` |  |  |
| `INDEX` |  (پیشرفته) |  |  |  |

### اتصال

| کلید | برچسب پنل | پیش‌فرض | مقادیر مجاز / بازه | راهنمای پنل |
|---|---|---|---|---|
| `LOCAL_IP` |  | مثلاً `203.0.113.10` |  |  |
| `REMOTE_IP` |  | مثلاً `198.51.100.20` |  |  |
| `PORT` |  |  |  |  |
| `REVERSE` |  |  |  |  |
| `MULTIPATH` |  (پیشرفته) |  |  |  |
| `CARRIER` |  (پیشرفته) |  |  |  |
| `CARRIER_LOCAL6` |  (پیشرفته) |  |  |  |
| `CARRIER_REMOTE6` |  (پیشرفته) |  |  |  |

### امنیت و کلیدها

| کلید | برچسب پنل | پیش‌فرض | مقادیر مجاز / بازه | راهنمای پنل |
|---|---|---|---|---|
| `SECRET` |  (محرمانه) |  |  |  |
| `SNI` |  | مثلاً `www.cloudflare.com` |  |  |
| `STREAM_TLS` |  |  |  |  |
| `STREAM_PIN` |  |  |  |  |
| `STREAM_PADDING` |  (پیشرفته) | `0` |  |  |
| `STREAM_JITTER_MS` |  (پیشرفته) | `0` |  |  |
| `STREAM_EDGE` |  (پیشرفته) |  |  |  |

### پورت‌های فوروارد

هر ردیف یک پورت: «443» یا «8443=443» (پورت ایران = پورت مقصد در خارج).

| کلید | برچسب پنل | پیش‌فرض | مقادیر مجاز / بازه | راهنمای پنل |
|---|---|---|---|---|
| `FORWARDS` |  | مثلاً `8443=443` |  |  |
| `DIRECT_L4` |  (پیشرفته) |  |  |  |
| `SEND_REAL_CLIENT_IP` |  (پیشرفته) |  |  |  |
| `NO_INTERFACE` |  (پیشرفته) |  |  |  |

### کارایی

| کلید | برچسب پنل | پیش‌فرض | مقادیر مجاز / بازه | راهنمای پنل |
|---|---|---|---|---|
| `MTU` |  |  |  |  |
| `LANES` |  |  |  |  |
| `RATE_MBIT` |  | `0` |  |  |
| `PADDING` |  (پیشرفته) |  |  |  |
| `FEC_MODE` |  (پیشرفته) |  |  |  |
| `QUIC_OBFUSCATE` |  (پیشرفته) |  |  |  |
| `QUIC_CONGESTION` |  (پیشرفته) |  |  |  |
| `FAKETCP_HANDSHAKE` |  (پیشرفته) |  |  |  |
| `FAKETCP_RST_GUARD` |  (پیشرفته) |  |  |  |

### روش‌های کرنلی

این نسخهٔ پنل فقط روش‌های لایهٔ ۴ را اجرا می‌کند؛ این مقادیر برای روش‌های کرنلی نگه داشته می‌شوند.

_فقط وقتی لازم باشه نشون داده می‌شه._

| کلید | برچسب پنل | پیش‌فرض | مقادیر مجاز / بازه | راهنمای پنل |
|---|---|---|---|---|
| `TUN_LOCAL4` |  |  |  |  |
| `TUN_REMOTE4` |  |  |  |  |
| `GRE_KEY` |  |  |  |  |
| `VNI` |  |  |  |  |
| `TUNNEL_ID` |  |  |  |  |
| `WG_PRIVATE` |  |  |  |  |
| `WG_PEER_PUBLIC` |  |  |  |  |
| `IPSEC_SPI_OUT` |  |  |  |  |
| `IPSEC_KEY_OUT` |  (محرمانه) |  |  |  |
| `IPSEC_SPI_IN` |  |  |  |  |
| `IPSEC_KEY_IN` |  (محرمانه) |  |  |  |

:::

## همه‌ی کلیدهایی که نسخه‌ی پین‌شده‌ی هسته می‌خونه

از اسکیمای پنل برای نسخه‌ی پین‌شده ساخته شده (که خودش از تنظیمات و مستندات خود هسته اومده). پنل هر ذخیره رو با همین چک می‌کنه. توضیح‌ها هرجا هسته مرجع کلید به کلید داشته از مستندات خود هسته (ترجمه‌شده) و بقیه از راهنمای پنل اومده.

::: v-pre

| کلید | نوع | پیش‌فرض | مقادیر مجاز / بازه | توضیح |
|---|---|---|---|---|
| `NAME` | string (required) |  |  |  |
| `INDEX` | string |  | `0-255` |  |
| `DEV` | string (required) |  |  |  |
| `ROLE` | string (required) |  | `iran`, `kharej` |  |
| `KIND` | string (required) |  |  |  |
| `LOCAL_IP` | string (required) |  | قالب `ip` |  |
| `REMOTE_IP` | string (required) |  | قالب `ip` |  |
| `MULTIPATH` | string |  |  |  |
| `TUN_LOCAL4` | string |  | قالب `ipv4` |  |
| `TUN_REMOTE4` | string |  | قالب `ipv4` |  |
| `CARRIER_LOCAL6` | string |  | قالب `ip` |  |
| `CARRIER_REMOTE6` | string |  | قالب `ip` |  |
| `PORT` | string |  | `0-65535` |  |
| `MTU` | string (required) |  | `0 / 576-9000` |  |
| `SECRET` | string (secret) |  |  |  |
| `GRE_KEY` | string |  | `0-4294967295` |  |
| `VNI` | string |  | `0-16777215` |  |
| `TUNNEL_ID` | string |  | `0-65535` |  |
| `LANES` | string | `1` | `1-16` |  |
| `RATE_MBIT` | string | `0` | `0-1000000` |  |
| `PADDING` | string | `16` | `0-64` |  |
| `REVERSE` | string | `0` | `0-1` |  |
| `CARRIER` | string |  |  |  |
| `DIRECT_L4` | string |  |  |  |
| `NO_INTERFACE` | string |  |  |  |
| `SEND_REAL_CLIENT_IP` | string |  |  |  |
| `PROFILE` | string | `eco` |  |  |
| `FORWARDS` | string |  |  |  |
| `FEC_MODE` | string | `fixed` | `fixed`, `adaptive` |  |
| `SNI` | string |  | قالب `host` |  |
| `STREAM_TLS` | string |  |  |  |
| `STREAM_PIN` | string |  | قالب `hex64` |  |
| `STREAM_PADDING` | string | `0` | `0-256` |  |
| `STREAM_JITTER_MS` | string | `0` | `0-25` |  |
| `STREAM_EDGE` | string |  |  |  |
| `QUIC_OBFUSCATE` | string |  |  |  |
| `QUIC_CONGESTION` | string | `reno` |  |  |
| `FAKETCP_HANDSHAKE` | string |  |  |  |
| `FAKETCP_RST_GUARD` | string |  |  |  |
| `WG_PRIVATE` | string (secret) |  |  |  |
| `WG_PEER_PUBLIC` | string |  |  |  |
| `IPSEC_SPI_OUT` | string |  |  |  |
| `IPSEC_KEY_OUT` | string (secret) |  |  |  |
| `IPSEC_SPI_IN` | string |  |  |  |
| `IPSEC_KEY_IN` | string (secret) |  |  |  |

:::
