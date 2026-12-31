# مرجع panel.yaml

فایل: `/etc/paqet-panel/panel.yaml` (root:paqet-panel، 0640). اولویت از کم به زیاد: پیش‌فرض‌ها ← `-config panel.yaml` ← متغیرهای `PAQET_PANEL_*` ← فلگ‌ها. بعد از ویرایش: `systemctl restart paqet-panel`.

```yaml
listen: 127.0.0.1:8480        # روی loopback بمونه مگر اینکه tls/acme داشته باشی
data_dir: /var/lib/paqet-panel
log_level: info               # debug | info | warn | error
log_format: text              # text | json
shutdown_timeout: 10s

security:
  behind_proxy: false         # وقتی nginx/caddy/ssh -L جلوی پنله true کن
  trusted_proxies: []         # خالی = فقط loopback
  secure_cookies: auto        # auto | always | never
  session_idle_timeout: 30m
  session_max_age: 12h
  password_min_length: 10
  hsts_max_age: 8760h         # 0 = بدون هدر HSTS

cores:
  unit_dir: /etc/systemd/system
  versions_dir: /opt/paqet/cores
  paqet:
    enabled: true
    config_dir: /etc/paqet
    binary: ""                # هسته‌ی paqet پیش‌فرض برای تانل‌هایی که پنل می‌سازه
    run_as: ""                # install.sh مقدار paqet می‌ذاره
  gost3: { enabled: true, config_dir: /etc/gost3, binary: "", run_as: "" }
  gost2: { enabled: true, config_dir: /etc/gost2, binary: "", run_as: "" }

monitor:
  interval: 1m                # 10s-10m
  minute_retention: 48h
  hour_retention: 2160h
  link_retention: 168h

nodes:
  heartbeat_interval: 30s     # 5s-1h

updates:
  api: https://api.github.com
  core_repo: ""               # owner/name ریپویی که paqet-linux-ARCH و SHA256SUMS داره
  panel_repo: ""
  public_key: ""              # کلید ed25519 به base64: امضای SHA256SUMS.sig اجباری می‌شه
  allow_unsigned_sources: false
  gost2_repo: ginuerzh/gost
  gost3_repo: go-gost/gost
  # core_source: custom       # custom | upstream | own | یا یه id از core_sources

tls:
  cert_file: ""
  key_file: ""
  acme:
    domains: []               # ["panel.example.com"]
    email: ""
    cache_dir: ""             # پیش‌فرض DATA_DIR/acme
    challenge: ""             # "" خودکار | tls-alpn-01 | http-01
    http_listen: ""           # پیش‌فرض ":80"
```

## نکته‌های کلیدها

| کلید | توضیح |
|---|---|
| `listen` | وقتی با `--domain` بخش `tls.acme` ساخته بشه، نصب‌کننده `0.0.0.0:443` یا `0.0.0.0:PORT` می‌ذاره. |
| `security.behind_proxy` | فقط در این حالت هدرهای `X-Forwarded-*` قبول می‌شن، اون هم فقط از `trusted_proxies`. |
| `cores.paqet.binary` | موقع آپدیت دقیقاً حفظ می‌شه؛ با `install.sh panel --paqet-binary PATH` عوضش کن. |
| `monitor.*_retention` | وقتی از **تنظیمات ← نگه‌داری داده** تنظیم بشه، اون مقدار جایگزین می‌شه. |
| `updates.public_key` | اگه تنظیم بشه، همه‌ی منبع‌ها باید `SHA256SUMS` امضاشده داشته باشن، مگه `allow_unsigned_sources: true`. |
| `tls.cert_file/key_file` | سر هر هندشیک دوباره خونده می‌شن. |

## متغیرهای محیطی

| متغیر | پیش‌فرض |
|---|---|
| `PAQET_PANEL_LISTEN` | `127.0.0.1:8480` |
| `PAQET_PANEL_DATA_DIR` | `data` (نصب‌کننده: `/var/lib/paqet-panel`) |
| `PAQET_PANEL_LOG_LEVEL` | `info` |
| `PAQET_PANEL_LOG_FORMAT` | `text` |
| `PAQET_PANEL_BEHIND_PROXY` | `false` |
| `PAQET_PANEL_TRUSTED_PROXIES` | localhost |
| `PAQET_PANEL_SECURE_COOKIES` | `auto` |
| `PAQET_PANEL_PAQET_CONFIG_DIR` | `/etc/paqet` |
| `PAQET_PANEL_PAQET_BINARY` | از PATH پیدا می‌شه |
| `PAQET_PANEL_UNIT_DIR` | `/etc/systemd/system` |



## کلیدهایی که بالا نیومدن

| کلید | پیش‌فرض | کارش |
|---|---|---|
| `cores.backpack`، `cores.rathole`، `cores.wattun`، `cores.rakhsh`، `cores.ctunnel`، `cores.waterwall` | `enabled: true`، `config_dir: /etc/<core>-tunnels` | همون فیلدهای `cores.paqet`: `enabled`، `config_dir`، `binary` (خالی = از PATH پیدا می‌شه)، `run_as` (خالی = root؛ install.sh مقدار `paqet` می‌ذاره). |
| `tls.acme.directory_url` | Let's Encrypt | یه CA دیگه‌ی ACME، مثلاً آدرس staging لتس‌انکریپت. |
| `updates.core_sources` | `custom` و `upstream` داخلی | فهرست `{id, name, repo}` که جای منبع‌های داخلی هسته‌ی paqet رو می‌گیره. `id` با حروف کوچیک تا ۳۲ کاراکتر؛ `repo` به شکل `owner/name`. |

## متغیرهای محیطی

`PAQET_PANEL_LISTEN`، `PAQET_PANEL_DATA_DIR`، `PAQET_PANEL_LOG_LEVEL`، `PAQET_PANEL_LOG_FORMAT`، `PAQET_PANEL_SHUTDOWN_TIMEOUT`، `PAQET_PANEL_BEHIND_PROXY`، `PAQET_PANEL_TRUSTED_PROXIES` (با کاما)، `PAQET_PANEL_SECURE_COOKIES`، `PAQET_PANEL_PAQET_CONFIG_DIR`، `PAQET_PANEL_PAQET_BINARY`، `PAQET_PANEL_UNIT_DIR`. اینا فایل رو override می‌کنن و فلگ‌ها اینا رو. کلید ناشناخته توی panel.yaml موقع اجرا رد می‌شه.
