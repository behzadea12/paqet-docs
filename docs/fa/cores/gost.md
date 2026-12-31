# GOST v2 / v3

| | GOST v3 (`gost3`) | GOST v2 (`gost2`) |
|---|---|---|
| منبع | [go-gost/gost](https://github.com/go-gost/gost) | [ginuerzh/gost](https://github.com/ginuerzh/gost) |
| اسکیما | gost v3.3.0 / go-gost/x v0.16.0 | gost 2.12.0 |
| کانفیگ | `/etc/gost3/NAME.yaml` | `/etc/gost2/NAME.json` |
| یونیت | `gost3@NAME.service` | `gost2@NAME.service` |
| اجرا | `gost -C FILE` | `gost -C FILE` |

## ویرایش

- **فرم GOST v3**: همه‌ی بخش‌های کانفیگ (services، chains، hops، authers، admissions، bypasses، resolvers، hosts، ingresses، routers، limiters، observers، loggers، tls، log، api، metrics…) با کلیدهای metadata مخصوص هر نوع handler / listener / dialer / connector.
- **فرم GOST v2**: `ServeNodes` (-L) و `ChainNodes` (-F) که از گرامر URL نود `[scheme://][user:pass@host]:port[/remote][?params]` ساخته شدن، به‌اضافه‌ی کلیدهای عمومی.
- **ویرایشگر خام**: YAML (v3) / JSON (v2)؛ کلیدهای ناشناخته و کامنت‌ها حفظ می‌شن.
- **اعتبارسنجی**: چک ساختاری به‌اضافه‌ی یه اجرای آزمایشی کوتاه (حدود ۱٫۲ ثانیه) با خود gost روی localhost، بدون دست زدن به تانل‌های روشن. خطایی که می‌بینی آخرین خط خروجی خود gost هست.

## قالب‌ها

- فوروارد پورت (یک‌طرفه).
- جفت رله (دوطرفه؛ v2 و v3 وقتی پروتکل رله‌شون یکی باشه با هم جفت می‌شن).
- **ریورس رله‌ی ایران ← خارج** (v3): سرور رله با `bind` روی ایران، کلاینت خارج به ایران وصل می‌شه، فورواردها `rtcp` / `rudp` می‌شن، کانکتور با `nodelay: true`.

فورواردها: `tcp`، `udp`، `rtcp`، `rudp`.

### ترنسپورت‌های رله (v0.10.31)

- **GOST v3:** `tcp`، `mtcp`، `h2c` (با path)، `h3`، `ohttp`، `otls`، `pht`، `phts` و `ssh` (`insecureSkipHostKeyVerify`) در کنار ترنسپورت‌های قبلی.
- **GOST v2:** `tcp`، `ssh`، `h2c` (با path)، `ohttp`، `otls` و `obfs4` (شناسه نود، کلید خصوصی، بذر DRBG، گواهی کلاینت و `iat-mode`).


## ایزوله‌سازی

تانل‌های gost با یوزر `paqet` و `CAP_NET_BIND_SERVICE CAP_NET_ADMIN CAP_NET_RAW` و فقط دستگاه `/dev/net/tun` (برای handlerهای tun/tap) اجرا می‌شن.

## نسخه‌ها

از ریلیزهای رسمی نصب می‌شه و با `checksums.txt` چک می‌شه (gost امضا منتشر نمی‌کنه). اگه GOST «نصب نشده» نشون داد، یه نسخه نصب کن و پیش‌فرضش کن. گروه‌های fallback روی سرور گروه به GOST v3 نیاز دارن.

مستندات اصلی: [gost.run](https://gost.run/en/) و [v2.gost.run](https://v2.gost.run/en/).

برای توضیح همه‌ی پروتکل‌ها و کانال‌های داده با پیش‌فرض و مثال از gost.run و v2.gost.run، [مرجع GOST](./gost-reference) رو ببین.
