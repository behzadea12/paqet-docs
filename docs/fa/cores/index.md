# نگاه کلی به هسته‌ها

**هسته** برنامه‌ایه که ترافیک رو جابه‌جا می‌کنه. پنل هسته‌ها رو نصب و آپدیت می‌کنه، چند نسخه رو کنار هم نگه می‌داره، کانفیگشون رو می‌نویسه، هر تانل رو به‌صورت یه یونیت systemd ایزوله اجرا می‌کنه، و لاگ و ترافیک رو برمی‌گردونه. همین هسته‌ها روی سرور پنل و همه‌ی نودها کار می‌کنن.

| هسته | id | فرمت کانفیگ | منبع | نسخه‌ی پین/اسکیما | مناسب برای |
|---|---|---|---|---|---|
| [پکت](/fa/cores/paqet) | `paqet` | YAML | هسته‌های سفارشی / [hanselime/paqet](https://github.com/hanselime/paqet) | پنل تا هسته‌ی 4.68.0 رو می‌شناسه | پیش‌فرض: ترنسپورت‌های raw و کرنلی، carrierهای reverse، پروتکل‌های زیاد |
| [GOST v3](/fa/cores/gost) | `gost3` | YAML | [go-gost/gost](https://github.com/go-gost/gost) | v3.3.0 | پروکسی، فوروارد، زنجیره‌ی رله، ریورس رله، ورودی گروه‌های fallback |
| [GOST v2](/fa/cores/gost) | `gost2` | JSON | [ginuerzh/gost](https://github.com/ginuerzh/gost) | 2.12.0 | URLهای کلاسیک نود gost (-L / -F) |
| [WaterWall](/fa/cores/waterwall) | `waterwall` | JSON | [radkesvat/WaterWall](https://github.com/radkesvat/WaterWall) | v1.6.2 | زنجیره‌ی نودها (TLS، Reality، KCP، mux، reverse، load balancing…) |
| [BackPack](/fa/cores/backpack) | `backpack` | TOML | [AminMGMT/BackPack](https://github.com/AminMGMT/BackPack) | v2.0.0 | چند ترنسپورت با fallback بینشون |
| [Rakhsh](/fa/cores/rakhsh) | `rakhsh` | TOML | [CluvexStudio/rakhsh](https://github.com/CluvexStudio/rakhsh) | v0.2.0 | تانل entry/exit روی carrierهای datagram یا stream |
| [WatTunnel](/fa/cores/wattunnel) | `wattun` | YAML | [JohnWatsoon/WatTunnel](https://github.com/JohnWatsoon/WatTunnel) | v4.6.2 | legهای carrier، legهای reverse، bond |
| [C-Tunnel](/fa/cores/ctunnel) | `ctunnel` | KEY="value" | [CIAUB/C-Tunnel](https://github.com/CIAUB/C-Tunnel) | v2.2.0 | روش‌های لایه ۴ (tcp، mux، ws/wss، udp، quic-datagram…) |
| [rathole](/fa/cores/rathole) | `rathole` | TOML | [rathole-org/rathole](https://github.com/rathole-org/rathole) | v0.5.0 | فوروارد پورت reverse ساده (عبور از NAT) |

## چیزهایی که همه‌ی هسته‌ها دارن

- **فرم و ویرایشگر خام** که از اسکیمای واقعی کانفیگ هسته ساخته شده؛ کلیدهای ناشناخته و کامنت‌ها حفظ می‌شن.
- **اعتبارسنجی قبل از ذخیره**؛ gost، BackPack و Rakhsh با باینری خودشون هم چک می‌شن، WaterWall با یه اجرای آزمایشی روی localhost.
- **قالب‌ها**، بیشترشون دوطرفه (هر دو سرور با یه کار).
- **چند نسخه کنار هم** با پیش‌فرض برای هر سرور و override برای هر تانل. هسته‌های شخص ثالث فقط ریلیزهایی رو نصب می‌کنن که sha256شون توی پنل پین شده.
- **تانل‌هایی که بیرون از پنل ساخته شدن** با اسم یونیت‌های خود پروژه پیدا و همون‌جا مدیریت می‌شن.
- لاگ، ترافیک (IP accounting)، وضعیت، شروع/توقف/ری‌استارت، تست تانل.

## نصب یه هسته

**تنظیمات ← به‌روزرسانی** (سرور پنل) یا صفحه‌ی نود ← هسته ← **نصب** یه نسخه ← **پیش‌فرض کن**. نصب‌کننده gost و هسته‌های شخص ثالث رو نصب نمی‌کنه؛ از داخل پنل نصبشون کن. کارت هسته‌ای که نیست «نصب نشده» و جاهایی که پنل گشته رو نشون می‌ده.

پنل هیچ‌وقت از قبل هسته‌ی پیش‌فرض تنظیم نمی‌کنه (v0.10.16): نصب تازه پیش‌فرض نداره و تو برای هر سرور توی صفحه‌ی نسخه‌ها تنظیمش می‌کنی، عوضش می‌کنی یا پاکش می‌کنی. اگه پیش‌فرض تنظیم باشه، تانل جدید اون رو از قبل انتخاب می‌کنه؛ اگه نباشه هر بار نسخه رو انتخاب می‌کنی. فایل پیش‌فرضی که بعداً پاک شده باشه «موجود نیست» گزارش می‌شه و هیچ تانلی بی‌صدا دنبالش نمی‌ره.
