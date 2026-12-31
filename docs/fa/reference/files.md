# فایل‌ها و مسیرها

| مسیر | مالک / مجوز | محتوا |
|---|---|---|
| `/opt/paqet-panel/bin/` | paqet-panel | باینری پنل، `.prev` |
| `/opt/paqet-node/bin/` | root | باینری نود |
| `/etc/paqet-panel/panel.yaml` | root:paqet-panel 0640 | کانفیگ پنل |
| `/var/lib/paqet-panel/` | paqet-panel 0750 | دیتابیس، PKI (CA نودها، کلید رمز)، کش ACME، بکاپ‌ها |
| `/etc/paqet-node/token.env` | root 0600 | توکن عضویت (بعد از Enroll پاکش کن) |
| `/var/lib/paqet-node/` | paqet-node 0700 | اعتبارنامه‌های نود؛ بعد از Enroll دوباره `reenroll-TIME/` |
| `/opt/paqet/bin/paqet` | group paqet | هسته‌ی پکت تنظیم‌شده |
| `/opt/paqet/cores/CORE/VERSION/` | | نسخه‌های کنار هم هسته؛ symlinkهای `links/TUNNEL` |
| `/etc/paqet/` | group paqet, 2750 | کانفیگ تانل‌های پکت (0640) |
| `/etc/gost3/`, `/etc/gost2/` | | کانفیگ تانل‌های gost |
| `/etc/waterwall-tunnels/`, `/etc/backpack-tunnels/`, `/etc/rakhsh-tunnels/`, `/etc/wattun-tunnels/`, `/etc/ctunnel-tunnels/`, `/etc/rathole-tunnels/` | | کانفیگ هسته‌های شخص ثالث |
| `/etc/systemd/system/paqet@.service` و قالب‌های دیگه | root 0644 | یونیت‌های قالب تانل |
| `/etc/systemd/system/paqet-tunnels.target.wants/` | group paqet-units | فعال‌سازی تانل‌ها موقع بوت |
| `/etc/polkit-1/rules.d/50-paqet-*.rules` | root 0644 | مجوز یونیت‌ها |
| `/usr/local/libexec/paqet-panel-helper` | root | هلپر روت |
| `/usr/local/bin/paqet-caddy` | root | موتور ریورس پروکسی |
| `/var/log/paqet-install-*.log` | root 0600 | لاگ نصب |

## سرویس‌ها

| یونیت | چیه |
|---|---|
| `paqet-panel.service` | پنل |
| `paqet-node.service` | ایجنت |
| `paqet-proxy.service` | ریورس پروکسی |
| `paqet-panel-helper.{service,path,timer}` | هلپر روت |
| `paqet@NAME`, `gost3@NAME`, `gost2@NAME`, `waterwall@NAME`, `wattun@NAME`, `rathole@NAME`, `ctunnel-engine@NAME`, `backpack-NAME`, `rakhsh-NAME` | تانل‌ها |
