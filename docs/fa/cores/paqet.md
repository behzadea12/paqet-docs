# پکت (paqet)

**پکت** هسته‌ی اصلی تانل در پنله: یه تانل ایران ↔ خارج با ترنسپورت‌های خودش که برای لینک‌های فیلترشده ساخته شده. پنل برای همه‌ی کلیدهای نسخه‌های پشتیبانی‌شده‌ی هسته فرم داره، پیش‌فرض‌های خود هسته رو می‌شناسه، قفل نسخه داره و قالب جفت می‌ده.

## فرمت‌های کانفیگ

| فرمت | توضیح |
|---|---|
| v1 (`role: client` یا `server`) | فرمت کلاسیک، کامل قابل ویرایش. |
| v2 (`version: 2`، هسته‌ی 4.x) | اسکیمای v2 با کلید `transport`، inbound، سلامت سشن، mux، reverse، بلاک پروتکل یا `pipeline`. توی فرم v2 قابل ویرایشه؛ کانفیگ v1 قابل تبدیله. |

## یه تانل پکت چه شکلیه (v1، کلاینت)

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

قالب جفت، اینترفیس، IP و MAC روتر هر سرور رو از اطلاعات شبکه‌ی نود پر می‌کنه، کلید تازه می‌سازه و هر دو طرف رو می‌نویسه. برای گرفتن همین مقدارها به‌صورت دستی روی سرور `paqet secret` و `paqet iface` رو بزن، و برای چک یه فایل `paqet check -c FILE`.

## پروتکل‌ها

ترنسپورت‌های raw (kcp، quic، icmp، pck…)، carrierهای کرنلی (tcpmux، grpc، h2، ws، tls، noise…) و سیاست‌ها (auto، bond، failover). لیست کامل با نیازهای هرکدوم توی [پروتکل‌های پکت](/fa/cores/paqet-protocols).

## آپشن‌های اصلی

| بخش | کلیدها (نمونه) |
|---|---|
| سمت محلی (کلاینت) | `socks5[]`، `forward[]` (tcp، udp یا هر دو؛ بازه‌ی پورت) |
| سمت سرور | `listen.addr` |
| شبکه (حالت raw) | `network.interface`، آدرس و MAC روتر `ipv4/ipv6`، موتور پکت `afpacket` یا `pcap`، پروفایل ring، `tcp.mimic`، فلگ‌ها، TTL، MSS، `port_hop` / `port_range` |
| ترنسپورت | `protocol`، `conn`، `pool`، `stagger`، `conn_lifetime`، `half_close`، `heartbeat`، `reconnect`، `shaping` |
| fallback | `fallback`، `fallback_after`، `fallback_retry`: ترنسپورت پشتیبان وقتی اصلی خراب بشه (با kcp/quic/tls اصلی) |
| reverse | `transport.reverse`: سمت سرور به سمت کلاینت وصل می‌شه؛ opt-in، تأیید دوم |
| بلاک پروتکل‌ها | `kcp`، `quic`، `tls`، `reality`، `ws`، `dns`، `icmp`، `grpc`، `xhttp`، `carrier`، `hysteria2`، `shadowtls`، `sshlike` و… |
| اثر انگشت TLS | اسم‌های داخلی، یا (هسته‌ی 4.50.0 به بعد) `file:/path` برای فایل استخر اثر انگشت |
| آمار | فایل آمار هر جفت که نمودارهای حسابداری ازش استفاده می‌کنن |

کنار هر فیلد پیش‌فرض هسته برای نسخه‌ی هسته‌ی اون سرور با دکمه‌ی **استفاده** هست. کلیدهایی که هسته‌ی جدیدتر آورده دیده می‌شن و **قفل‌ان** تا وقتی اون هسته نسخه‌ی تانل بشه.

## قانون‌های فایروال

حالت‌های raw پکت رو بیرون از استک TCP کرنل می‌فرستن و می‌گیرن، پس کرنل نباید پورت تانل رو track یا reset کنه. روی **هر دو** سرور با root اضافه کن (پورت رو عوض کن):

```bash
# سمت سرور (پورت گوش دادن 9999)
iptables -t raw -A PREROUTING -p tcp --dport 9999 -j NOTRACK
iptables -t raw -A OUTPUT     -p tcp --sport 9999 -j NOTRACK
iptables -t mangle -A OUTPUT  -p tcp --sport 9999 --tcp-flags RST RST -j DROP
```

سمت کلاینت (پورت ثابت کلاینت 40000 توی `network.ipv4.addr`، پورت سرور 9999):

```bash
iptables -t raw -A PREROUTING -p tcp --dport 40000 -j NOTRACK
iptables -t raw -A OUTPUT     -p tcp --sport 40000 -j NOTRACK
iptables -t mangle -A OUTPUT  -p tcp --sport 40000 --tcp-flags RST RST -j DROP
iptables -t mangle -A OUTPUT  -p tcp --dport 9999 --tcp-flags RST RST -j DROP
```

با `network.port_hop: true` کل `port_range` رو بده (مثلاً `40000:40100`) و رزروش کن: `sysctl -w net.ipv4.ip_local_reserved_ports=40000-40100`. برای تانل raw از پورت‌های استاندارد (80، 443) استفاده نکن. قانون‌ها رو با `iptables-save` ماندگار کن.

پنل هیچ‌وقت این قانون‌ها رو اضافه نمی‌کنه؛ **ابزارها ← فایروال** نشون می‌ده کدوم قانون‌های paqet-* هست و کدوم تانل نگهشون می‌داره.

## نسخه‌ها و منبع هسته

منبع اصلی: [github.com/hanselime/paqet](https://github.com/hanselime/paqet)

**تنظیمات ← به‌روزرسانی ← paqet**: منبع‌های **هسته‌های سفارشی** (پیش‌فرض) و **upstream**، و **own** وقتی `updates.core_repo` تنظیم شده. نصب، پیش‌فرض کردن، override برای هر تانل، برگشت. پنل تا هسته‌ی 4.68.0 رو می‌شناسه (v0.10.41)؛ هسته‌های جدیدتر هم اجرا می‌شن، فقط کلیدهای تازه‌شون هنوز توی فرم نیست (توی YAML ویرایششون کن، حفظ می‌شن).

## تانل‌های paqet-manager و اسکریپت‌های دیگه

`/etc/paqet/NAME.yaml` که با `paqet-NAME.service` اجرا می‌شه از طریق همون یونیت مدیریت می‌شه: وضعیت، شروع/توقف، لاگ، ویرایش، حذف. `ExecStart` و drop-inهاش رعایت می‌شن و هیچ‌وقت بازنویسی نمی‌شن. سرورهایی که هسته‌شون با ابزارهای خود هسته مدیریت می‌شه همون‌طور می‌مونن: عوض کردن هسته‌ی پیش‌فرض توی پنل اون تانل‌ها رو پین یا ری‌استارت نمی‌کنه.

## نکته‌ها

- نمی‌دونی چی انتخاب کنی؟ با یه جفت carrier reverse (مثلاً `tcpmux`) شروع کن، **تست** جفت رو بزن، بعد بقیه رو با تست سرعت مقایسه کن.
- `kcp` / `quic` روی لینک‌های پراتلاف سریعن ولی قانون‌های فایروال raw رو لازم دارن.
- با `shaping: true` و `quic`، `pad_max` رو تنظیم کن (قالب‌ها 64 می‌ذارن).

## تنظیمات spoof و آدرس مبدا (از v0.10.28)

- کلیدهای `source_ip` و `return_ip` بدون محدودیت نسخه هسته در فرم قابل مشاهده و ویرایش هستند.
- تنظیمات spoof هسته Paqet (`spoof_adjust`، `network.spoof` و مرحله spoof در `packet_face`) در تنظیمات تانل و ویزارد ساخت نمایش داده می‌شوند و روی هسته Paqet نسخه **۴ به بالا** قابل ویرایش هستند. روی هسته‌های زیر ۴ یا نسخه نامشخص این فیلدها به‌صورت قفل‌شده نشان داده می‌شوند (همین قاعده هنگام بازیابی اسنپ‌شات و بکاپ نیز اعمال می‌شود).
