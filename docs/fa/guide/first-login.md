# اولین ورود و امنیت

## ساخت ادمین‌ها

هیچ یوزر پیش‌فرضی نیست. روی سرور پنل:

```bash
P=/opt/paqet-panel/bin/paqet-panel; U="$(stat -c %U /var/lib/paqet-panel)"; C=/etc/paqet-panel/panel.yaml
sudo -u "$U" $P admin create -config $C --username admin            # اولین ادمین همیشه sudo
sudo -u "$U" $P admin create -config $C --username ops --role admin # نقش‌ها: sudo | admin | viewer
sudo -u "$U" $P admin list -config $C
echo "$NEWPW" | sudo -u "$U" $P admin reset-password -config $C --username ops --password-stdin
sudo -u "$U" $P admin reset-totp -config $C --username ops          # گوشی 2FA گم شده
sudo -u "$U" $P admin delete -config $C --username ops --yes
```

ترتیب مهمه: `admin create -config … --username …`. رمز حداقل ۱۰ کاراکتر باید باشه (`security.password_min_length`).

## دسترسی به پنل

| نصب | آدرس |
|---|---|
| پیش‌فرض (localhost) | `ssh -L 8480:127.0.0.1:8480 root@SERVER` و بعد `http://127.0.0.1:8480` |
| `--domain D` | `https://D` |
| `--domain D --port N` | `https://D:N` |
| پشت پروکسی خودت | آدرس پروکسی‌ات (`behind_proxy` رو روشن کن) |

## ورود دومرحله‌ای (TOTP)

**تنظیمات ← امنیت ← دومرحله‌ای**: رمزت رو بزن، QR رو با یه اپ authenticator اسکن کن و کد رو وارد کن. **۱۰ کد بازیابی یه‌بارمصرف** می‌گیری؛ نگهشون دار. ادمین sudo می‌تونه **۲FA رو برای همه اجباری کنه** (به شرطی که خودش فعال کرده باشه). توکن‌های API شاملش نمی‌شن.

کلید امنیتی (WebAuthn) فقط روی HTTPS با اسم دامنه کار می‌کنه، نه روی IP یا HTTP ساده؛ وگرنه دکمه‌اش با دلیلش مخفی می‌شه.

## سشن‌ها

سشن بعد از ۳۰ دقیقه بیکاری و حداکثر ۱۲ ساعت تموم می‌شه (`security.session_idle_timeout`، `session_max_age`). روی HTTPS کوکی‌ها Secure هستن. تغییر یا ریست رمز، توکن‌های API اون حساب رو هم باطل می‌کنه.

## چند تا عادت خوب

- برای هر نفر یه حساب، با کمترین نقشی که کارش رو راه بندازه.
- پنل رو روی localhost یا HTTPS نگه دار؛ هیچ‌وقت HTTP ساده روی پورت عمومی.
- بکاپ‌ها رو رمزدار کن.
- هر از گاهی **ابزارها ← لاگ ممیزی** رو نگاه کن؛ همه‌ی تغییرها ثبت می‌شن.
