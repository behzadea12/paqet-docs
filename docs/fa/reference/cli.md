# خط فرمان

## paqet-panel

```text
paqet-panel [-config FILE] [-listen ADDR] [-data-dir DIR] [-log-level L]   run the panel
paqet-panel admin create|list|reset-password|reset-totp|delete ...        manage admins
paqet-panel restore -config FILE -in BACKUP [-passphrase-file F] [...]    offline restore
paqet-panel core-unit -core ID                                             print a core's template unit
```

با یوزر پنل و کانفیگ نصب‌شده اجرا کن:

```bash
P=/opt/paqet-panel/bin/paqet-panel; U="$(stat -c %U /var/lib/paqet-panel)"; C=/etc/paqet-panel/panel.yaml
sudo -u "$U" $P admin create -config $C --username NAME [--role sudo|admin|viewer]
sudo -u "$U" $P admin list -config $C
echo "$PW" | sudo -u "$U" $P admin reset-password -config $C --username NAME --password-stdin
sudo -u "$U" $P admin reset-totp -config $C --username NAME
sudo -u "$U" $P admin delete -config $C --username NAME --yes
```

### restore

| فلگ | کارش |
|---|---|
| `-in FILE` | آرشیو بکاپ (`.tar.gz` یا `.tar.gz.enc`) |
| `-passphrase-file F` | عبارت عبور بکاپ رمزدار |
| `-restore-config` | `panel.yaml` رو هم برگردون |
| `-restore-tunnels` | کانفیگ تانل‌های محلی رو هم برگردون |
| `-restore-node-tunnels` | کانفیگ تانل‌های هر نود رو روی همون نود بنویس (تانل‌هایی که روشن نبودن خاموش می‌مونن) |

اول پنل رو متوقف کن: `systemctl stop paqet-panel`.

### core-unit

`paqet-panel core-unit -core ID` یونیت قالب systemd یه هسته رو چاپ می‌کنه (`paqet`، `gost2`، `gost3`، `backpack`، `rathole`، `wattun`، `rakhsh`، `ctunnel`، `waterwall`). install.sh ازش استفاده می‌کنه و معمولاً لازمت نمی‌شه.

### snapshots (v0.10.9)

از v0.10.7 snapshotهای وضعیت فشرده ذخیره می‌شن. پنل‌های قبل از v0.10.7 نمی‌تونن بخوننشون، پس قبل از برگشت به v0.10.6 یا قدیمی‌تر، پنل رو متوقف کن و با باینری جدیدتر `snapshots decompress` رو اجرا کن.

| دستور | کارش |
|---|---|
| `paqet-panel snapshots status` | snapshotها چطور ذخیره شدن و چقدر از دیتابیس فضای آزاده. |
| `paqet-panel snapshots decompress` | همه‌ی snapshotهای فشرده رو به JSON ساده برمی‌گردونه و فشرده‌سازی رو خاموش می‌کنه. چیزی پاک نمی‌شه؛ یا همه یا هیچ. |
| `paqet-panel snapshots compress` | فشرده‌سازی رو دوباره روشن می‌کنه. |
| `paqet-panel snapshots vacuum` | فضای آزاد فایل دیتابیس رو پس می‌گیره. پنل روزی یک بار، وقتی فضای آزاد کافی باشه، خودش این کار رو می‌کنه. |

## paqet-node

```text
paqet-node serve [flags]       اجرای ایجنت
paqet-node -version
paqet-node core-unit --core ID
```

| فلگ `serve` | پیش‌فرض | کارش |
|---|---|---|
| `--listen` | `127.0.0.1:9443` | آدرس ایجنت (install.sh مقدار `0.0.0.0:9443` یا `--node-listen` تو رو می‌ده) |
| `--data-dir` | `/var/lib/paqet-node` | اعتبارنامه‌ها (`node.key`، `node.crt`، `ca.crt`) |
| `--token` / `PAQET_NODE_TOKEN` | | توکن عضویت؛ متغیر محیطی بهتره |
| `--paqet-config-dir` | `/etc/paqet` | کانفیگ تانل‌های پکت |
| `--unit-dir` | `/etc/systemd/system` | یونیت‌های systemd |
| `--paqet-binary` | از PATH | هسته‌ی پیش‌فرض پکت |
| `--versions-dir` | `/opt/paqet/cores` | نسخه‌های کنار هم |
| `--gost2-*`، `--gost3-*` | | پوشه‌ی کانفیگ و باینری gost |
| `--log-level` | `info` | |

سرویس نصب‌شده `paqet-node.service` هست؛ توکنش (فقط قبل از Enroll) توی `/etc/paqet-node/token.env` است.

### backup-seal و backup-open (v0.10.12)

`paqet-node backup-seal -in FILE [-out FILE] [-remove]` یه آرشیو قبل از deploy رو رمز می‌کنه (AES-256-GCM، با کلیدی در پوشه‌ی داده‌ی نود، `backup.key`، با دسترسی 0600) و فایل ساده رو فقط بعد از بررسی نسخه‌ی رمزشده پاک می‌کنه. `paqet-node backup-open -in FILE -out FILE` اون رو باز می‌کنه؛ آرشیو ساده‌ی قدیمی بدون تغییر کپی می‌شه.

## دستورهای کاربردی systemd

```bash
systemctl status paqet-panel        journalctl -u paqet-panel -n 100 --no-pager
systemctl status paqet-node         journalctl -u paqet-node -n 100 --no-pager
systemctl status 'paqet@*'          journalctl -u paqet@NAME -f
systemctl status paqet-proxy        journalctl -u paqet-proxy -n 50
```



## همه‌ی فلگ‌های paqet-node

| Flag | Default | کارش |
|---|---|---|
| `-listen` | `127.0.0.1:9443` | آدرس ایجنت؛ پنل باید بهش برسه (install.sh مقدار `0.0.0.0:9443` یا `--node-listen` تو رو می‌ده) |
| `-data-dir` | `/var/lib/paqet-node` | کلید و گواهی‌های نود |
| `-token` | | توکن یک‌بار مصرف (بهتره با PAQET_NODE_TOKEN، چون فلگ توی ps دیده می‌شه) |
| `-log-level` | `info` | debug, info, warn, error |
| `-paqet-config-dir` | `/etc/paqet` | پوشه‌ی کانفیگ تانل‌های paqet |
| `-paqet-binary` | از PATH | باینری paqet |
| `-paqet-instance` | | پوشه‌ی کانفیگ اضافه به شکل label=/dir (تکرارپذیر)؛ تانل‌هاش `<label>-<name>` می‌شن |
| `-paqet-run-as` | root | کاربر اجرای تانل همه‌ی هسته‌ها (install.sh: paqet) |
| `-unit-dir` | `/etc/systemd/system` | پوشه‌ی یونیت‌های systemd |
| `-versions-dir` | `/opt/paqet/cores` | `<dir>/<core>/<version>/<binary>` |
| `-gost2-config-dir` / `-gost3-config-dir` | `/etc/gost2` / `/etc/gost3` | |
| `-gost2-binary` / `-gost3-binary` | خودکار | |
| `-<core>-config-dir` / `-<core>-binary` | `/etc/<core>-tunnels` | backpack, rathole, wattun, rakhsh, ctunnel, waterwall |
| `-version` | | چاپ نسخه |

`paqet-node core-unit -core NAME` یونیت قالب یه هسته رو چاپ می‌کنه.

## فلگ‌های کامل paqet-panel restore

`-in` (آرشیو .tar.gz یا .tar.gz.enc), `-passphrase-file`, `-restore-config`, `-restore-tunnels`, `-restore-node-tunnels`, `-tunnels-only` (فقط کانفیگ تانل‌ها، دیتابیس فعلی دست نمی‌خوره), `-verify` (فقط چک سلامت آرشیو، هیچ تغییری نمی‌ده), `-yes`. زیر‌دستورهای admin: `create`, `list`, `reset-password`, `reset-totp`, `delete` (`-username`, `-role sudo|admin|viewer`, `-password-stdin`, `-yes`).
