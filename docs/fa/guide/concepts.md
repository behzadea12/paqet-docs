# مفاهیم

| اصطلاح | یعنی |
|---|---|
| **سرور پنل** | سروری که `paqet-panel` روشه. تانل‌های خودش رو هم مستقیم مدیریت می‌کنه و ایجنت نمی‌خواد. توی فرم‌ها «همین سرور پنل» نوشته می‌شه (توی API نود `0`). |
| **نود** | هر سرور دیگه‌ای که ایجنت `paqet-node` روشه و به پنل وصل (Enroll) شده. |
| **هسته** | برنامه‌ی تانل (paqet، gost3، gost2، waterwall، backpack، rakhsh، wattun، ctunnel، rathole). |
| **تانل** | یه فایل کانفیگ و یه یونیت systemd از یه هسته روی یه سرور. تانل دقیقاً وقتی وجود داره که فایل کانفیگش باشه. |
| **جفت** | دو طرف یه لینک (معمولاً کلاینت ایران و سرور خارج) که با هم مدیریت می‌شن. |
| **direct / reverse** | کی اتصال رو باز می‌کنه. direct: ایران به خارج وصل می‌شه. reverse: سرور خارج به ایران وصل می‌شه. |
| **قالب** | یه چیدمان آماده (مثل «کلاینت ایران ← سرور خارج») که یه یا هر دو طرف رو با کلیدهای تازه می‌سازه. |
| **گروه fallback** | چند تانل پشت یه پورت ورودی؛ پنل ورودی رو روی سالم‌ترینشون نگه می‌داره. |
| **توکن عضویت (join token)** | یه رمز یه‌بارمصرف با اعتبار یک ساعت (`pqn1.…`) که موقع Enroll ثابت می‌کنه نود جدید مال همین پنله. |
| **Enroll** | دست‌دادنی که توش پنل گواهی mTLS نود رو صادر می‌کنه. |
| **نسخه‌ی هسته** | هر سرور چند نسخه از هر هسته رو توی `/opt/paqet/cores/<core>/<version>/` نگه می‌داره. یه پیش‌فرض برای هر هسته، و برای هر تانل یه override. |

## اسم تانل و فایل‌ها

اسم تانل باید با `^[a-z0-9][a-z0-9_-]{0,31}$` جور باشه و توی هر هسته یکتا باشه. همین اسم، اسم فایل و یونیت می‌شه:

| هسته | کانفیگ | یونیت |
|---|---|---|
| paqet | `/etc/paqet/NAME.yaml` | `paqet@NAME.service` (یا `paqet-NAME.service` موجود) |
| gost3 | `/etc/gost3/NAME.yaml` | `gost3@NAME.service` |
| gost2 | `/etc/gost2/NAME.json` | `gost2@NAME.service` |
| waterwall | `/etc/waterwall-tunnels/NAME.json` | `waterwall@NAME.service` |
| backpack | `/etc/backpack-tunnels/NAME.toml` | `backpack-NAME.service` |
| rakhsh | `/etc/rakhsh-tunnels/NAME.toml` | `rakhsh-NAME.service` |
| wattun | `/etc/wattun-tunnels/NAME.yaml` | `wattun@NAME.service` |
| ctunnel | `/etc/ctunnel-tunnels/NAME` (KEY="value") | `ctunnel-engine@NAME.service` |
| rathole | `/etc/rathole-tunnels/NAME.toml` | `rathole@NAME.service` |

**شروع** یعنی `systemctl enable --now` (بعد از ریبوت هم بالا میاد)، **توقف** یعنی `disable --now`.

## نقش‌ها و دسترسی‌ها

هر ادمین یه نقش داره: **sudo** (همه‌چیز)، **admin** (کارهای روزمره) یا **viewer** (فقط دیدن). دسترسی‌هایی مثل `tunnels:edit` یا `nodes:write` تعیین می‌کنن هر نقش و هر توکن API چی‌کار می‌تونه بکنه؛ [API](/fa/reference/api#دسترسی‌ها-scope) رو ببین.

## چرا reverse؟

بین ایران و سرورهای خارج، اتصال TCP مستقیم معمولاً بعد از ۱۰ تا ۲۰ کیلوبایت اول قطع می‌شه: هندشیک رد می‌شه، ترافیک واقعی نه. اتصال‌هایی که **از خارج به سمت ایران** باز می‌شن خیلی مطمئن‌تر رد می‌شن. برای همین جفت‌های carrier به‌صورت reverse شروع می‌شن. جزئیات توی [جفت‌ها](/fa/guide/pairs).
