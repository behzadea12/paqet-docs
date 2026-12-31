# rathole

**rathole** یه ریورس پروکسی کوچیک برای عبور از NAT هست: یه سرور با آدرس عمومی و یه کلاینت که بهش وصل می‌شه و سرویس‌های محلی رو از اون راه بیرون می‌ده.

| | |
|---|---|
| پین | v0.5.0 (`rathole-org/rathole`) |
| کانفیگ | TOML (سخت‌گیر)، `/etc/rathole-tunnels/NAME.toml` |
| یونیت | `rathole@NAME.service` |
| چک | فقط اسکیما (rathole دستور check نداره) |

rathole فایل چک‌سام منتشر نمی‌کنه، پس sha256 پین‌شده توی پنل تنها چکه. تانل‌های rathole که اسکریپت‌های دیگه ساختن مثل بقیه‌ی هسته‌ها پیدا و ویرایش می‌شن.

منبع: [github.com/rathole-org/rathole](https://github.com/rathole-org/rathole)


## ترنسپورت‌ها (docs/transport.md خود rathole)

| `transport.type` | چیه | کاربرد |
|---|---|---|
| `tcp` (پیش‌فرض) | TCP ساده بدون رمز | مسیر مطمئن، یا وقتی سرویس خودش رمز داره |
| `tls` | TLS با گواهی (`hostname` و `trusted_root` روی کلاینت، فایل PKCS#12 روی سرور) | رمزنگاری با گواهی واقعی |
| `noise` | پروتکل Noise (پیش‌فرض `Noise_NK_25519_ChaChaPoly_BLAKE2s`)، با کلید به‌جای گواهی | رمزنگاری بدون گواهی |
| `websocket` | WebSocket، اختیاری روی TLS | پشت CDN |

هر سرویس یه `token` داره (یا `default_token` مشترک)؛ دو طرف باید یکی باشن. `nodelay` پیش‌فرض روشنه؛ heartbeat: سرور `heartbeat_interval` برابر 30 ثانیه، کلاینت `heartbeat_timeout` برابر 40 ثانیه.


## فرم پنل، فیلد به فیلد

ویرایشگر تانل کانفیگ رو به این بخش‌ها (به همین ترتیب) تقسیم می‌کنه. برچسب‌ها و راهنماها همونیه که پنل نشون می‌ده؛ فیلدهای **پیشرفته** زیر دکمه‌ی پیشرفته‌ی همون بخش هستن. کلیدهایی که توی هیچ بخشی اسم برده نشدن هم زیر «آپشن‌های بیشتر» قابل ویرایشن.

::: v-pre


### سرور (سمت ایران) (`server`)

سرور منتظر اتصال کلاینت می‌ماند و پورت‌های سرویس را باز می‌کند.

_فقط وقتی لازم باشه نشون داده می‌شه._

| کلید | برچسب پنل | پیش‌فرض | مقادیر مجاز / بازه | راهنمای پنل |
|---|---|---|---|---|
| `bind_addr` | آدرس گوش‌دادن | مثلاً `0.0.0.0:2333` |  | مثلاً 0.0.0.0:2333 برای همهٔ اینترفیس‌ها. |
| `default_token` | توکن پیش‌فرض (محرمانه) |  |  | هر دو سمت باید یک توکن داشته باشند. هر سرویس می‌تواند توکن خودش را داشته باشد. |
| `heartbeat_interval` | فاصلهٔ ضربان (ثانیه) (پیشرفته) | `30` |  | سرور با این فاصله ضربان می‌فرستد. |

### ترنسپورت (`server.transport`)

_فقط وقتی لازم باشه نشون داده می‌شه._

| کلید | برچسب پنل | پیش‌فرض | مقادیر مجاز / بازه | راهنمای پنل |
|---|---|---|---|---|
| `type` | نوع | `tcp` |  |  |

### تنظیمات tcp (`server.transport.tcp`)

زیر همهٔ ترنسپورت‌ها rathole یک اتصال tcp است.

_فقط وقتی لازم باشه نشون داده می‌شه._

| کلید | برچسب پنل | پیش‌فرض | مقادیر مجاز / بازه | راهنمای پنل |
|---|---|---|---|---|
| `nodelay` | بدون تأخیر (nodelay) | `true` |  | تأخیر کمتر به قیمت کمی پهنای باند. |
| `keepalive_secs` | keepalive (ثانیه) (پیشرفته) | `20` |  |  |
| `keepalive_interval` | فاصلهٔ کاوش keepalive (ثانیه) (پیشرفته) | `8` |  |  |
| `proxy` | پروکسی خروجی (پیشرفته) | مثلاً `socks5://127.0.0.1:1080` |  | مثلاً socks5://127.0.0.1:1080. خالی = اتصال مستقیم. |

### تنظیمات tls (`server.transport.tls`)

_فقط وقتی لازم باشه نشون داده می‌شه._

| کلید | برچسب پنل | پیش‌فرض | مقادیر مجاز / بازه | راهنمای پنل |
|---|---|---|---|---|
| `pkcs12` | فایل PKCS#12 | مثلاً `/etc/rathole-tunnels/identity.pfx` |  | گواهی و کلید سرور در یک فایل PKCS#12. |
| `pkcs12_password` | رمز PKCS#12 (محرمانه) |  |  |  |
| `hostname` | نام میزبان (پیشرفته) |  |  | نامی که در گواهی سرور بررسی می‌شود. |
| `trusted_root` | CA مورد اعتماد (پیشرفته) |  |  | برای گواهی خودامضای سرور. |

### تنظیمات noise (`server.transport.noise`)

رمزنگاری Noise بدون گواهی. سرور کلید خصوصی دارد و کلاینت کلید عمومی آن را.

_فقط وقتی لازم باشه نشون داده می‌شه._

| کلید | برچسب پنل | پیش‌فرض | مقادیر مجاز / بازه | راهنمای پنل |
|---|---|---|---|---|
| `local_private_key` | کلید خصوصی این سمت |  |  | base64؛ با «تولید جفت کلید» بسازید و کلید عمومی را در سمت مقابل بگذارید. |
| `remote_public_key` | کلید عمومی سرور (پیشرفته) |  |  | کلید عمومی سرور (base64). |
| `pattern` | الگوی Noise (پیشرفته) | `Noise_NK_25519_ChaChaPoly_BLAKE2s` |  | هر دو سمت باید یکی باشند. |

### تنظیمات websocket (`server.transport.websocket`)

_فقط وقتی لازم باشه نشون داده می‌شه._

| کلید | برچسب پنل | پیش‌فرض | مقادیر مجاز / بازه | راهنمای پنل |
|---|---|---|---|---|
| `tls` | TLS |  |  |  |

### کلاینت (سمت خارج) (`client`)

کلاینت به سرور وصل می‌شود و هر اتصال را به سرویس محلی می‌رساند.

_فقط وقتی لازم باشه نشون داده می‌شه._

| کلید | برچسب پنل | پیش‌فرض | مقادیر مجاز / بازه | راهنمای پنل |
|---|---|---|---|---|
| `remote_addr` | آدرس سرور | مثلاً `203.0.113.10:2333` |  | آدرس و پورت سرور ایران، همان پورت bind_addr سرور. |
| `default_token` | توکن پیش‌فرض (محرمانه) |  |  | هر دو سمت باید یک توکن داشته باشند. هر سرویس می‌تواند توکن خودش را داشته باشد. |
| `heartbeat_timeout` | تایم‌اوت ضربان (ثانیه) (پیشرفته) | `40` |  | اگر در این مدت ضربانی نرسید، کلاینت دوباره وصل می‌شود. باید از فاصلهٔ ضربان سرور بیشتر باشد. |
| `retry_interval` | فاصلهٔ تلاش دوباره (ثانیه) (پیشرفته) | `1` |  |  |

### ترنسپورت (`client.transport`)

_فقط وقتی لازم باشه نشون داده می‌شه._

| کلید | برچسب پنل | پیش‌فرض | مقادیر مجاز / بازه | راهنمای پنل |
|---|---|---|---|---|
| `type` | نوع | `tcp` |  |  |

### تنظیمات tcp (`client.transport.tcp`)

زیر همهٔ ترنسپورت‌ها rathole یک اتصال tcp است.

_فقط وقتی لازم باشه نشون داده می‌شه._

| کلید | برچسب پنل | پیش‌فرض | مقادیر مجاز / بازه | راهنمای پنل |
|---|---|---|---|---|
| `nodelay` | بدون تأخیر (nodelay) | `true` |  | تأخیر کمتر به قیمت کمی پهنای باند. |
| `keepalive_secs` | keepalive (ثانیه) (پیشرفته) | `20` |  |  |
| `keepalive_interval` | فاصلهٔ کاوش keepalive (ثانیه) (پیشرفته) | `8` |  |  |
| `proxy` | پروکسی خروجی (پیشرفته) | مثلاً `socks5://127.0.0.1:1080` |  | مثلاً socks5://127.0.0.1:1080. خالی = اتصال مستقیم. |

### تنظیمات tls (`client.transport.tls`)

_فقط وقتی لازم باشه نشون داده می‌شه._

| کلید | برچسب پنل | پیش‌فرض | مقادیر مجاز / بازه | راهنمای پنل |
|---|---|---|---|---|
| `hostname` | نام میزبان | مثلاً `example.com` |  | نامی که در گواهی سرور بررسی می‌شود. |
| `trusted_root` | CA مورد اعتماد | مثلاً `/etc/rathole-tunnels/ca.pem` |  | برای گواهی خودامضای سرور. |
| `pkcs12` | فایل PKCS#12 (پیشرفته) |  |  | گواهی و کلید سرور در یک فایل PKCS#12. |
| `pkcs12_password` | رمز PKCS#12 (پیشرفته, محرمانه) |  |  |  |

### تنظیمات noise (`client.transport.noise`)

رمزنگاری Noise بدون گواهی. سرور کلید خصوصی دارد و کلاینت کلید عمومی آن را.

_فقط وقتی لازم باشه نشون داده می‌شه._

| کلید | برچسب پنل | پیش‌فرض | مقادیر مجاز / بازه | راهنمای پنل |
|---|---|---|---|---|
| `remote_public_key` | کلید عمومی سرور |  |  | کلید عمومی سرور (base64). |
| `local_private_key` | کلید خصوصی این سمت (پیشرفته) |  |  | base64؛ با «تولید جفت کلید» بسازید و کلید عمومی را در سمت مقابل بگذارید. |
| `pattern` | الگوی Noise (پیشرفته) | `Noise_NK_25519_ChaChaPoly_BLAKE2s` |  | هر دو سمت باید یکی باشند. |

### تنظیمات websocket (`client.transport.websocket`)

_فقط وقتی لازم باشه نشون داده می‌شه._

| کلید | برچسب پنل | پیش‌فرض | مقادیر مجاز / بازه | راهنمای پنل |
|---|---|---|---|---|
| `tls` | TLS |  |  |  |

:::

## همه‌ی کلیدهایی که نسخه‌ی پین‌شده‌ی هسته می‌خونه

از اسکیمای پنل برای نسخه‌ی پین‌شده ساخته شده (که خودش از تنظیمات و مستندات خود هسته اومده). پنل هر ذخیره رو با همین چک می‌کنه. توضیح‌ها هرجا هسته مرجع کلید به کلید داشته از مستندات خود هسته (ترجمه‌شده) و بقیه از راهنمای پنل اومده.

::: v-pre

| کلید | نوع | پیش‌فرض | مقادیر مجاز / بازه | توضیح |
|---|---|---|---|---|
| `server.bind_addr` | string (required) |  | قالب `hostport` | مثلاً 0.0.0.0:2333 برای همهٔ اینترفیس‌ها. |
| `server.default_token` | string (secret) |  |  | هر دو سمت باید یک توکن داشته باشند. هر سرویس می‌تواند توکن خودش را داشته باشد. |
| `server.heartbeat_interval` | uint | `30` |  | سرور با این فاصله ضربان می‌فرستد. |
| `server.services.*.type` | string | `tcp` | `tcp`, `udp` |  |
| `server.services.*.bind_addr` | string (required) |  | قالب `hostport` | مثلاً 0.0.0.0:2333 برای همهٔ اینترفیس‌ها. |
| `server.services.*.token` | string (secret) |  |  | هر دو سمت باید یک توکن داشته باشند. |
| `server.services.*.nodelay` | bool |  |  | تأخیر کمتر به قیمت کمی پهنای باند. |
| `server.transport.type` | string | `tcp` | `tcp`, `tls`, `noise`, `websocket` |  |
| `server.transport.tcp.nodelay` | bool | `true` |  | تأخیر کمتر به قیمت کمی پهنای باند. |
| `server.transport.tcp.keepalive_secs` | uint | `20` |  |  |
| `server.transport.tcp.keepalive_interval` | uint | `8` |  |  |
| `server.transport.tcp.proxy` | string |  |  | مثلاً socks5://127.0.0.1:1080. خالی = اتصال مستقیم. |
| `server.transport.tls.hostname` | string |  |  | نامی که در گواهی سرور بررسی می‌شود. |
| `server.transport.tls.trusted_root` | string |  |  | برای گواهی خودامضای سرور. |
| `server.transport.tls.pkcs12` | string |  |  | گواهی و کلید سرور در یک فایل PKCS#12. |
| `server.transport.tls.pkcs12_password` | string (secret) |  |  |  |
| `server.transport.noise.pattern` | string | `Noise_NK_25519_ChaChaPoly_BLAKE2s` |  | هر دو سمت باید یکی باشند. |
| `server.transport.noise.local_private_key` | string (secret) |  |  | base64؛ با «تولید جفت کلید» بسازید و کلید عمومی را در سمت مقابل بگذارید. |
| `server.transport.noise.remote_public_key` | string |  |  | کلید عمومی سرور (base64). |
| `server.transport.websocket.tls` | bool (required) |  |  |  |
| `client.remote_addr` | string (required) |  | قالب `hostport` | آدرس و پورت سرور ایران، همان پورت bind_addr سرور. |
| `client.default_token` | string (secret) |  |  | هر دو سمت باید یک توکن داشته باشند. هر سرویس می‌تواند توکن خودش را داشته باشد. |
| `client.heartbeat_timeout` | uint | `40` |  | اگر در این مدت ضربانی نرسید، کلاینت دوباره وصل می‌شود. باید از فاصلهٔ ضربان سرور بیشتر باشد. |
| `client.retry_interval` | uint | `1` |  |  |
| `client.services.*.type` | string | `tcp` | `tcp`, `udp` |  |
| `client.services.*.local_addr` | string (required) |  | قالب `hostport` | آدرسی که کلاینت ترافیک را به آن تحویل می‌دهد، مثل 127.0.0.1:443. |
| `client.services.*.token` | string (secret) |  |  | هر دو سمت باید یک توکن داشته باشند. |
| `client.services.*.nodelay` | bool |  |  | تأخیر کمتر به قیمت کمی پهنای باند. |
| `client.services.*.retry_interval` | uint |  |  |  |
| `client.transport.type` | string | `tcp` | `tcp`, `tls`, `noise`, `websocket` |  |
| `client.transport.tcp.nodelay` | bool | `true` |  | تأخیر کمتر به قیمت کمی پهنای باند. |
| `client.transport.tcp.keepalive_secs` | uint | `20` |  |  |
| `client.transport.tcp.keepalive_interval` | uint | `8` |  |  |
| `client.transport.tcp.proxy` | string |  |  | مثلاً socks5://127.0.0.1:1080. خالی = اتصال مستقیم. |
| `client.transport.tls.hostname` | string |  |  | نامی که در گواهی سرور بررسی می‌شود. |
| `client.transport.tls.trusted_root` | string |  |  | برای گواهی خودامضای سرور. |
| `client.transport.tls.pkcs12` | string |  |  | گواهی و کلید سرور در یک فایل PKCS#12. |
| `client.transport.tls.pkcs12_password` | string (secret) |  |  |  |
| `client.transport.noise.pattern` | string | `Noise_NK_25519_ChaChaPoly_BLAKE2s` |  | هر دو سمت باید یکی باشند. |
| `client.transport.noise.local_private_key` | string (secret) |  |  | base64؛ با «تولید جفت کلید» بسازید و کلید عمومی را در سمت مقابل بگذارید. |
| `client.transport.noise.remote_public_key` | string |  |  | کلید عمومی سرور (base64). |
| `client.transport.websocket.tls` | bool (required) |  |  |  |

:::
