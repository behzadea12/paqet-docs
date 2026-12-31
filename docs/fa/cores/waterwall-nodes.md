# WaterWall: مرجع گره‌ها

هر تانل WaterWall یه زنجیره از **گره‌ها (node)**ست. هر گره یه کار انجام می‌ده (گوش دادن، وصل شدن، رمزنگاری، مالتی‌پلکس، ریورس، تقسیم بار و...) و استریم رو به گره بعدی می‌ده. پنل کاتالوگ گره‌های نسخه‌ی پین‌شده‌ی WaterWall (v1.6.2) رو همراه داره و این صفحه همون کاتالوگه، با توضیح هر گره و همه‌ی تنظیماتش. منبع: [مرجع گره‌های WaterWall](https://radkesvat.github.io/WaterWall-Docs/) به همون شکلی که توی پنل هست. برای زنجیره‌های رایج از قالب‌های **ساخت** استفاده کن و این صفحه برای وقتیه که زنجیره رو دستی ویرایش می‌کنی.

::: v-pre


## bridges


### Bridge

`Bridge` دو نقطهٔ جداگانه را در یک کانفیگ WaterWall به هم وصل می‌کند. یک جفت گره `Bridge`، callbackهای چرخهٔ حیات و payload را با تغییر جهت میان یکدیگر عبور می‌دهند.

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `pair` | node | بله |  | نام گره bridge دیگر در همان کانفیگ بارگذاری‌شده. |

### ConnectionToPackets

`ConnectionToPackets` وارون active-open گره `PacketsToConnection` است. یک connection line عادی WaterWall را می‌گیرد، flow متناظر TCP یا UDP را در پشتهٔ lwIP درون فرایند باز می‌کند و بسته‌های خام IPv4 حاصل را روی سمت packet زنجیره صادر می‌کند. بسته‌های برگشتی این سمت به همان flow تزریق می‌شوند و داده به صورت payload عادی downstream روی connection اولیه خارج می‌شود.

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `source-ipv4` | string | بله | none | source IPv4 مجازی هر netif مربوط به worker و هر PCB بازشده به صورت فعال؛ عمداً پیش‌فرض ندارد، زیرا آدرس انتخاب‌شدهٔ خاموش ممکن است با آدرس واقعی تداخل کند. نباید `0.0.0.0`، loopback، multicast یا broadcast باشد. |
| `target-address` | string |  | `dest_context->address` | آدرس IPv4 یا domain مقصد؛ رشتهٔ دقیق `dest_context->address` آدرس مقصد ورودی را نگه می‌دارد. آدرس تنظیم‌شده فقط بخش آدرس را جایگزین می‌کند. IPv6 صریح پذیرفته نمی‌شود. |
| `port` | int |  | `dest_context->port` | عدد صحیح پورت مقصد در بازهٔ `1..65535`، یا رشتهٔ دقیق `dest_context->port` برای نگه‌داشتن پورت مقصد ورودی. |
| `mtu` | int |  | core `misc.mtu` | MTU خام IP برای اینترفیس‌های شبکهٔ مجازی. بازهٔ معتبر `576` تا `9000` است. TCP مقدار MSS ارسالی خود را از آن به دست می‌آورد و بسته‌های UDP بزرگ‌تر از آن تکه‌تکه می‌شوند. اگر مقدار به‌ارث‌رسیده از هسته خارج از این بازه باشد، خطای کانفیگ محسوب می‌شود و به داخل بازه گرد نمی‌شود. خود `misc.mtu` هسته پیش از ذخیره شدن به‌عنوان عدد صحیح در بازهٔ `68` تا `65535` اعتبارسنجی می‌شود؛ بنابراین دیگر نمی‌تواند با سرریز به MTU دیگری یا به صفر تبدیل شود. |
| `dns-behaviour` | object |  | Native lookup with `only-ipv4` | کنترل lookup محلی و انتقال DNS. resolve فعال به `only-ipv4` یا `core-settings` با همین مقدار در core نیاز دارد. |
| `tcp-connect-timeout-ms` | int |  | `30000` | deadline اتصال TCP active-open؛ با انقضا line به سمت گره قبلی بسته می‌شود. |
| `max-pending-bytes` | int |  | `262144` | سقف دادهٔ application پیش از connect یا هنگام پُربودن send window؛ بازهٔ `1024..67108864`. پذیرش بر اساس پروفایل RAM بین ۲ تا ۱۶ MiB حاشیهٔ تحویل اضافه می‌کند. عبور از سقف مجموع همان flow را می‌بندد. |
| `resolve` | bool | بله |  | boolean اجباری: `true` اجازهٔ lookup نام دامنهٔ resolve‌نشده را می‌دهد و `false`، lookup محلی را غیرفعال می‌کند. |
| `mode` | string |  |  | `native` (پیش‌فرض هنگام فعال بودن)، `direct` یا `chain`. |
| `strategy` | object |  |  | `only-ipv4` (پیش‌فرض)، یا `core-settings` فقط وقتی core هم `only-ipv4` را انتخاب کند. strategyهای دیگر رد می‌شوند. |
| `servers` | array |  |  | ۱ تا ۳۲ endpoint عددی IP، IP:port یا [IPv6]:port؛ در direct/chain اجباری و در native ممنوع. |
| `dns-next` | node |  |  | نام غیرخالی ورودی DNS، فقط در chain. |

### PacketSplitStream

`PacketSplitStream` یک split bridge است که state آن به packet-line متصل می‌شود. زمانی به کار می‌رود که یک line در سمت بسته به دو ورودی شاخه با نام مشخص نیاز داشته باشد:

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `up` | string | بله |  | نام گره‌ای که به‌عنوان تونل ورودی upstream برای بسته‌های ارسالی استفاده می‌شود. |
| `down` | string | بله |  | نام گره‌ای که به‌عنوان شاخه downstream/return عادی زنجیره می‌شود. |

### PacketsToConnection

`PacketsToConnection` یک bridge بسته به transport بر پایهٔ lwIP است.

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `udp-idle-timeout-ms` | int |  | 300000 | Controls how long an idle UDP flow line is kept alive before the tunnel closes it. |
| `max-pending-bytes` | int |  | 2097152 | Budget for TCP payload retained while lwIP has not yet taken or fully acknowledged it. Valid range `1024` .. `67108864`. Admission adds 2–16 MiB of delivery headroom based on the RAM profile. Exceeding the combined bound closes that flow. |
| `fake-dns` | any |  | false | Enables an in-tunnel fake DNS responder for IPv4 A queries. Mapped fake-IP destinations are converted back into domain destinations on generated TCP/UDP Waterwall lines. |
| `enabled` | bool |  | true |  |
| `address` | string |  | "198.18.0.2" |  |
| `port` | int |  | 53 |  |
| `network` | string |  | "100.64.0.0" |  |
| `netmask` | any |  | "255.192.0.0" |  |
| `cache-size` | int |  | 10000 |  |
| `ttl` | int |  | 1 |  |

### PacketsToStream

`PacketsToStream` بخش بسته‌ای زنجیره را به یک `line` معمولی L4 در هر worker متصل می‌کند. هر بستهٔ IPv4 در یک نوبت تحویل payload فرستاده می‌شود. بایت‌های این نوبت‌ها را می‌توان در یک جریان به هم پیوست، بنابراین `line` خروجی به‌طور پیش‌فرض هم TCP و هم UDP را پیشنهاد می‌دهد. پروتکل IPv4 داخل هر بسته مستقل از انتقال انتخاب‌شده برای خروجی است.

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `protocol` | string |  | `"both"` | پیشنهاد انتقال مقصد روی هر `line` خروجی. برای محدود کردن به TCP از `"tcp"` و برای محدود کردن به UDP از `"udp"` استفاده کنید. |
| `sensitive-mode` | bool |  | `false` | فعال‌سازی heartbeat stream-side روی هر output line worker-local. |
| `interval-ms` | int |  | `50` | فاصله ارسال heartbeat بر حسب میلی‌ثانیه. حداقل `1`. فقط وقتی `sensitive-mode` فعال است استفاده می‌شود. |
| `tolerance-ms` | int |  | `150` | تایم‌اوت پاسخ بر حسب میلی‌ثانیه، از تحویل PING به گره بعدی تا پردازش PONG متناظر در `PacketsToStream`. حداقل `1`. |
| `packet-validation-level` | string |  | `"none"` | حالت اعتبارسنجی برای بسته‌های decode شده از data برگشتی جریان. مقادیر: `"none"`، `"loose"`، `"hard"`. |

### StreamToPackets

`StreamToPackets` adapter معکوس `PacketsToStream` است. این node یک stream line معمولی را از سمت قبلی می‌گیرد، stream را مجموعه‌ای از packet‌های خام IPv4 پشت‌سرهم در نظر می‌گیرد، مرز آن‌ها را با فیلد `total-length` بازیابی می‌کند و هر packet را به node packet-oriented بعدی می‌فرستد.

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `sensitive-mode` | bool |  | `false` | فعال‌سازی مدیریت heartbeat برای packet‌های ping IPv4 tagged از `PacketsToStream`. |
| `packet-validation-level` | string |  | `"none"` | حالت اعتبارسنجی برای packet‌های decode شده از data stream upstream. مقادیر: `"none"`، `"loose"`، `"hard"`. |

## debug


### BlackHole

`BlackHole` یک adapter نهایی برای دور ریختن داده است. در انتهای زنجیره قرار می‌گیرد، ترافیک upstream را از گره قبلی می‌گیرد و بدون ساخت socket، اتصال به peer راه دور یا ارسال به گره‌ای دیگر، آن را دور می‌ریزد.

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `mode` | string | بله |  | انتخاب میان دور ریختن بی‌سروصدای payload و بستن فوری اتصال. |

### Disturber

`Disturber` تونلی آزمایشی برای شبیه‌سازی شرایط نامطلوب شبکه در یک زنجیره از WaterWall است. بدون نیاز به ابزار خارجی می‌تواند قطع اتصال، از دست رفتن payload، خرابی داده، تکرار، جابه‌جایی ترتیب، تأخیر و dead-hang ایجاد کند.

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `disturb-upstream` | bool |  | `true` | اعمال اختلال روی init و payload در جهت upstream. |
| `disturb-downstream` | bool |  | `false` | اعمال اختلال روی init و payload در جهت downstream. |
| `chance_instant_close` | int |  | `0` | احتمال بستن مسیر هنگام رسیدن init در جهت فعال. |
| `chance_middle_close` | int |  | `0` | احتمال بستن هنگام مدیریت payload جهت فعال. |
| `chance_payload_corruption` | int |  | `0` | احتمال تغییر دادن بایت‌های payload پیش از ارسال. |
| `chance_payload_loss` | int |  | `0` | احتمال دور انداختن payload فعلی. |
| `chance_payload_duplication` | int |  | `0` | احتمال ساخت یک کپی اضافه از payload. |
| `chance_payload_out_of_order` | int |  | `0` | احتمال نگه داشتن payload فعلی و آزاد کردن آن در حوالی payload بعدی. |
| `chance_payload_delay` | int |  | `0` | احتمال به تأخیر انداختن payload فعلی. |
| `chance_connection_deadhang` | int |  | `0` | احتمال قرار دادن جهت در dead-hang mode. |
| `delay_min_ms` | int |  | `0` | کمترین تأخیر هنگام فعال شدن delay برای payload. مقادیر منفی به `0` محدود می‌شوند. |
| `delay_max_ms` | int |  | `0` | بیشترین تأخیر هنگام فعال شدن delay برای payload. مقادیر کمتر از `delay_min_ms` به همان مقدار محدود می‌شوند. |

### LoggerTunnel

`LoggerTunnel` یک node شفاف برای مشاهده و ثبت payload است. داده را تغییر نمی‌دهد، line تازه‌ای نمی‌سازد و آزاد نمی‌کند و جهت lifecycle در chain را نیز عوض نمی‌کند.

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `mode` | string | بله | none | نوع خروجی. یکی از `log`، `file` یا `tcp-payload-file`. |
| `level` | any |  | `debug` | سطح network logger برای `mode: "log"`. یکی از `debug`، `info`، `warning`، `error` یا `fatal`. |
| `output-mode` | any |  | `split-direction` | ساختار فایل برای `mode: "file"` و `mode: "tcp-payload-file"`. یکی از `per-payload`، `split-direction` یا `single-file`. |

### SpeedTestClient

`SpeedTestClient` یک تونل مصنوعی برای آزمون کارایی است که در ابتدای زنجیره قرار می‌گیرد. این گره `line`های معمول WaterWall را می‌سازد، ترافیک قاب‌بندی‌شده speed-test را به تونل بعدی می‌فرستد، قاب‌های برگشتی از `SpeedTestServer` را اعتبارسنجی می‌کند و گزارش‌های دوره‌ای و نهایی نرخ گذردهی را چاپ می‌کند.

جفتش: `SpeedTestServer`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `mode` | string |  | `tcp` | حالت قاب‌بندی و انتقال مقصد که پیش از `Init` مشخص می‌شود. مقدارهای مجاز `tcp`، `TCP`، `udp` و `UDP` هستند. |
| `direction` | string |  | `upload` | جهت تست. مقدارهای مجاز: `upload`, `UPLOAD`, `send`, `download`, `DOWNLOAD`, `receive`, `bidirectional`, `both`, `BOTH`. |
| `duration-ms` | int |  | `10000` | مدت اندازه‌گیری پس از گرم‌کردن؛ باید مثبت باشد. |
| `warmup-ms` | int |  | `0` | مدت گرم‌کردن؛ باید منفی نباشد. قاب‌های گرم‌کردن ارسال و در صورت فعال بودن گزینه اعتبارسنجی می‌شوند، اما در مجموع بایت‌های اندازه‌گیری‌شده حساب نمی‌شوند. |
| `report-interval-ms` | int |  | `1000` | فاصله میان گزارش‌های دوره‌ای؛ باید مثبت باشد. |
| `start-delay-ms` | int |  | `50` | تأخیر آغاز هر جریان تولیدشده پس از راه‌اندازی تونل؛ باید منفی نباشد. |
| `timeout-ms` | int |  | `warmup-ms + duration-ms + 30000` | پایشگر تایم‌اوت زمانی هر جریان. باید در بازهٔ `1..INT_MAX` میلی‌ثانیه و بزرگ‌تر از `warmup-ms + duration-ms` باشد. اگر مقدار پیش‌فرض از این بازه بیشتر باشد، تایم‌اوت زمانی معتبری تعیین کنید یا مدت تست را کاهش دهید. |
| `connection-count` | int |  | `1` | تعداد `line`های معمول WaterWall که به‌صورت موازی ساخته می‌شوند؛ باید مثبت باشد. |
| `payload-size` | int |  | TCP: `131072`, UDP: `3800` | تعداد بایت داخل بار مفید قاب `DATA`، بدون سرآیند 48 بایتی speed-test. |
| `target-bits-per-sec` | any |  | TCP: `0` | تنظیم آهنگ ارسال اختیاری بر حسب بیت بر ثانیه. مقدار `0` یعنی تا جایی که backpressure اجازه دهد ارسال شود. |
| `udp-target-bits-per-sec` | any |  | UDP: `10000000` | تنظیم آهنگ ارسال مخصوص UDP بر حسب بیت بر ثانیه. |
| `target-megabits-per-sec` | any |  | unset | فرم جایگزین تنظیم آهنگ ارسال بر حسب مگابیت بر ثانیه. |
| `verify-payload` | bool |  | `false` | تولید و بررسی بایت‌های قطعی بار مفید در هر دو سمت؛ برای تست صحت فعال شود. |
| `json-summary` | bool |  | `false` | علاوه بر گزارش‌های معمول، یک خلاصه فشرده شبیه JSON چاپ می‌کند. |
| `terminate-on-complete` | bool |  | `true` | پس از پایان همه جریان‌ها WaterWall را متوقف می‌کند؛ کد خروج در حالت موفق `0` و اگر هر یک از جریان‌ها شکست بخورد `1` است. |

### SpeedTestServer

`SpeedTestServer` همتای انتهای زنجیره برای `SpeedTestClient` است. قاب‌های speed-test را از `upstream` می‌گیرد، داده آپلود را اعتبارسنجی می‌کند، در صورت درخواست داده دانلود را در جهت `downstream` می‌فرستد و گزارش نهایی فرستنده/گیرنده را به کلاینت برمی‌گرداند.

جفتش: `SpeedTestClient`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `report-interval-ms` | int |  | `1000` | فاصله پیش‌فرض گزارش‌ها پیش از دریافت `HELLO`. پس از آن، فاصلهٔ درخواستی کلاینت برای همان `line` استفاده می‌شود. باید مثبت باشد. |
| `json-summary` | bool |  | `false` | مقدار پیش‌فرض برای خلاصه شبیه JSON هر جریان. کلاینت نیز می‌تواند از طریق `HELLO` آن را برای هر `line` درخواست کند. |
| `quiet` | bool |  | `false` | گزارش‌های زمان اجرا مانند پذیرفته شدن جریان، گزارش دوره‌ای، خلاصه نهایی و خطاهای هر جریان را خاموش می‌کند. خطاهای مهلک مربوط به راه‌اندازی همچنان ممکن است ثبت شوند. |

### TesterClient

`TesterClient` یک گرهٔ مصنوعی برای اعتبارسنجی در ابتدای زنجیره است. ترافیک قطعی و قابل تکرار تولید می‌کند، آن را به گره بعدی می‌فرستد و ترتیب پاسخ‌های برگشتی را با الگوی مورد انتظار می‌سنجد. اگر پاسخ‌ها تطابق نداشته باشند یا تایم‌اوت زمانی به پایان برسد، اجرای فرایند متوقف می‌شود.

جفتش: `TesterServer`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `packet-mode` | bool |  | `false` | به‌جای `line`های معمولی جریان از `line` بستهٔ هر worker استفاده می‌کند. |
| `packet-start-immediately` | bool |  | `false` | فقط در حالت بسته؛ ارسال را بدون انتظار برای `downstream` `Est` آغاز می‌کند. |
| `packet-start-delay-ms` | int |  | `0` | فقط در حالت بسته؛ تأخیر مسیر شروع فوری. نباید منفی باشد. |
| `allow-early-response` | bool |  | `false` | فقط در حالت جریان؛ اجازه می‌دهد پیش از ارسال کامل دنبالهٔ درخواست، بایت‌های پاسخ در جهت `downstream` دریافت شوند. |
| `packet-stateless` | bool |  | `false` | فقط در حالت بسته؛ اجازه می‌دهد بسته‌های پاسخ خارج از ترتیب برسند و قطعه‌ها بر اساس اندازهٔ بسته شناسایی شوند. |
| `chunk-count` | int |  | `11` | ‏N قطعهٔ اول از جدول قطعه‌های انتخاب‌شده را استفاده می‌کند. بازهٔ معتبر `1` تا `11` است. |
| `max-payload-size` | int |  | `0` | حداکثر اندازه بافرهای جریان یا بسته‌ها. مقدار `0` یعنی استفاده از اندازه معمول جدول یا بافر. |
| `split-payload-delay-ms` | int |  | `1` | فقط در حالت جریان؛ فاصله ارسال بارهای مفید تکه‌شده، زمانی که `max-payload-size` فعال است. |
| `split-payload-burst` | int |  | `1` | فقط در حالت جریان؛ تعداد بافرهای تقسیم‌شده‌ای که پیش از اعمال `split-payload-delay-ms` فرستاده می‌شوند. باید مثبت باشد. |
| `dest-context` | any |  | unset | زمینهٔ مسیریابی مقصد اولیه که پیش از `upstream` `Init` روی هر `line` آزمایشی کپی می‌شود. |
| `packet-ipv4` | any |  | unset | فقط در حالت بسته؛ هر بسته آزمایشی را در یک بسته مصنوعی IPv4 قرار می‌دهد. |
| `address` | string |  |  | آدرس IP یا دامنه؛ نام دامنه باید در محدودیت طول زمینهٔ آدرس جا شود. |
| `port` | int |  |  | پورت مقصد، `1` تا `65535`. |
| `protocol` | int |  | `253` | `tcp` یا `udp`. در `line` معمولی، با حذف این گزینه هر دو پیشنهاد می‌شوند. |
| `source-ip` | string |  |  | آدرس IPv4 مبدأ برای بسته‌های درخواست. |
| `dest-ip` | string |  |  | آدرس IPv4 مقصد برای بسته‌های درخواست. |
| `transport` | string |  | `none` | سرآیند اختیاری انتقال؛ یکی از `tcp`، `udp`، `icmp`، `raw` یا `none`. |
| `ttl` | int |  | `64` | مقدار TTL در IPv4. |
| `worker-affine-flow` | bool |  | `false` | برای هر worker یک پورت مبدأ درخواست انتخاب می‌کند که جریان درونی آن به همان worker نگاشت شود. بسته‌های دریافتی نیز پیش از بررسی به همان worker فرستاده می‌شوند تا وقتی حامل داده را روی worker دیگری تحویل می‌دهد، وضعیت بررسی هماهنگ بماند. فقط با انتقال از نوع `tcp` یا `udp` معتبر است. |

### TesterServer

`TesterServer` همتای مصنوعی اعتبارسنجی برای `TesterClient` است. ترتیب قطعی درخواست‌های دریافتی را بررسی می‌کند و دنبالهٔ پاسخ‌های قطعی متناظر را روی همان WaterWall `line` یا مسیر بسته برمی‌گرداند.

جفتش: `TesterClient`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `packet-mode` | bool |  | `false` | به‌جای رفتار معمول `line`های جریان از `line` بستهٔ هر worker استفاده می‌کند. |
| `packet-init-on-start` | bool |  | `false` | فقط در حالت بسته؛ اگر `Init` از سمت بسته قبلاً آن را مقداردهی نکرده باشد، هنگام راه‌اندازی وضعیت `line` بسته را یک بار برای هر worker مقداردهی می‌کند. |
| `streaming-response` | bool |  | `false` | فقط در حالت جریان؛ اجازه می‌دهد هر قطعهٔ پاسخ پس از بررسی قطعهٔ درخواست متناظر فرستاده شود. |
| `packet-stateless` | bool |  | `false` | فقط در حالت بسته؛ بسته‌های درخواست می‌توانند خارج از ترتیب یا فقط به‌صورت یک زیرمجموعه برسند و قطعه‌ها بر اساس اندازهٔ بسته شناسایی می‌شوند. |
| `chunk-count` | int |  | `11` | ‏N قطعهٔ اول از جدول قطعه‌های انتخاب‌شده را استفاده می‌کند. بازهٔ معتبر `1` تا `11` است. |
| `max-payload-size` | int |  | `0` | حداکثر اندازه بافر پاسخ جریان یا بسته‌ها. مقدار `0` یعنی استفاده از اندازه معمول جدول یا بافر. |
| `split-payload-delay-ms` | int |  | `1` | فقط در حالت جریان؛ فاصله ارسال پاسخ‌های تکه‌شده، زمانی که `max-payload-size` فعال است. |
| `split-payload-burst` | int |  | `1` | فقط در حالت جریان؛ تعداد بافرهای پاسخی که پیش از اعمال `split-payload-delay-ms` فرستاده می‌شوند. باید مثبت باشد. |
| `packet-ipv4` | any |  | unset | فقط در حالت بسته؛ قطعه‌های درخواست و پاسخ را به شکل بسته‌های کامل و مصنوعی IPv4 در نظر می‌گیرد. |
| `source-ip` | string |  |  | آدرس IPv4 مبدأ مورد انتظار در بسته‌های درخواست. |
| `dest-ip` | string |  |  | آدرس IPv4 مقصد مورد انتظار در بسته‌های درخواست. |
| `transport` | string |  | `none` | سرآیند اختیاری انتقال؛ یکی از `tcp`، `udp`، `icmp`، `raw` یا `none`. |
| `protocol` | int |  | `253` | شماره پروتکل در IPv4. برای `tcp`، `udp` یا `icmp` باید با انتقال انتخاب‌شده هماهنگ باشد. |
| `ttl` | int |  | `64` | TTL در IPv4 هنگام ساخت بسته‌های پاسخ. |
| `worker-affine-flow` | bool |  | `false` | برای هر worker یک پورت مبدأ درخواست انتخاب می‌کند که جریان درونی آن به همان worker نگاشت شود. بسته‌های دریافتی نیز پیش از بررسی به همان worker فرستاده می‌شوند تا وقتی حامل داده را روی worker دیگری تحویل می‌دهد، وضعیت بررسی هماهنگ بماند. فقط با انتقال از نوع `tcp` یا `udp` معتبر است. |

## edges


### RawSocket

`RawSocket`، WaterWall را به capture و تزریق بستهٔ خام IPv4 متصل می‌کند. اگر محدوده‌های capture تنظیم شوند، بسته‌های IP منطبق را از پشتهٔ شبکهٔ میزبان می‌گیرد و وارد زنجیره می‌کند. مستقل از آن، می‌تواند بسته‌های خام IP زنجیره را دوباره به سیستم تزریق کند.

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `opaque-flow-mode` | string |  |  | Opaque IPv4 receive policy: `prefix` (default), `peer`, `spread`, or `auto`. See the detailed `opaque-flow-mode` section below for selection and limitations. |
| `capture-ips` | any |  |  | Equivalent names for the IPv4 addresses or IPv4 CIDR ranges used by the capture device filter. Either key accepts one string or an array, and every array element becomes a capture range. `listen-ips` remains accepted as a compatibility alias with the same input shapes. |
| `capture-ip` | any |  |  | Equivalent names for the IPv4 addresses or IPv4 CIDR ranges used by the capture device filter. Either key accepts one string or an array, and every array element becomes a capture range. `listen-ips` remains accepted as a compatibility alias with the same input shapes. |
| `dont-capture-protocols` | array |  |  | IPv4 Protocol identifiers to leave out of capture, such as `1` for ICMP, `6` for TCP, or `17` for UDP. Entries must be integers from `0` through `255`; duplicates are ignored. Zero is the literal protocol byte, not “all protocols.” |
| `capture-protocols` | array |  |  | Capture only the literal IPv4 Protocol bytes listed here, for example `[6]` for fake-TCP carriers on both peers. Entries must be whole numbers from `0` through `255`; duplicates are ignored. Omission preserves the default of all protocols. An explicit empty array captures none. This setting and `dont-capture-protocols` are mutually exclusive, even for empty lists. |
| `capture-filter-mode` | string |  |  | Filter mode for captured traffic. This field is required when at least one capture range is configured and is ignored in write-only mode. |
| `skip-sysctl` | bool |  |  | On Linux, skip Capture's best-effort `sysctl` performance tuning. NFQUEUE socket configuration and the iptables rules required to direct packets into NFQUEUE still run. |
| `multi-queue` | bool |  |  | On Linux, attempt one receive queue per event worker. If additional queues or steering are unavailable, use one receive queue owned by worker 0. Setting this to `false` selects that single-queue path directly. Packet processing still uses all configured workers. Linux receive uses event workers in both modes, with no dedicated capture reader thread. Windows accepts the setting and keeps its existing receive arrangement. Write-only mode has no receive queues. |
| `kernel-queue-tune` | bool |  | `true` | Tune Linux capture kernel queues at startup. Default: `true` on Linux, `false` elsewhere. `false` retains the baseline NFQUEUE and receive-buffer setup and still logs the kernel settings. Valid values have no effect on other platforms or in write-only mode. This setting is independent of `skip-sysctl` and core `misc.tcp-tune`. |
| `kernel-queue-packets` | int |  |  | Requested NFQUEUE packet allowance **across this capture device**, divided over its final active receive queues. Omit it for automatic sizing. |
| `kernel-receive-buffer` | int |  |  | Requested Netlink receive buffering in bytes **across this capture device**, divided over its final active receive sockets. Omit it for automatic sizing. This is the `SO_RCVBUF` request scale, before Linux's doubled accounting. |
| `capture-device-name` | string |  |  | User-visible or internal name for the capture device. |
| `raw-device-name` | string |  |  | User-visible or internal name for the raw output device. |
| `mark` | int |  |  | Optional Linux output socket mark, an integer from `1` through `4294967295`. It must be dedicated to WaterWall traffic: the output NOTRACK exemption matches this exact mark, so unrelated traffic sharing it would also bypass conntrack. Zero, negative, fractional and nonnumeric values are rejected. An explicit mark is preserved exactly for routing and NOTRACK, including across device restarts. |

### TcpConnector

`TcpConnector` یک adapter خروجی TCP است. یک line از گره قبلی می‌گیرد، مقصد را از تنظیمات خود یا routing context آن line انتخاب می‌کند، اتصال TCP را باز می‌کند و payload را میان زنجیره و سرور راه دور جابه‌جا می‌کند. این گره معمولاً در انتهای زنجیرهٔ جریان بایتی قرار می‌گیرد.

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `address` | string |  |  | همان فرم‌های معتبر `address` در مقصد تکی. |
| `port` | any |  |  | همان فرم‌های معتبر `port` در مقصد تکی. |
| `weight` | int |  |  | وزن نسبی این مقصد هنگام انتخاب. |
| `nodelay` | bool |  | `true` |  |
| `fastopen` | bool |  | `false` |  |
| `large-send-buffer` | any |  | chain-dependent when omitted; see below |  |
| `large-recv-buffer` | any |  | chain-dependent when omitted; see below |  |
| `fwmark` | int |  | not set |  |
| `interface` | string |  | not set |  |
| `source-ip` | string |  | not set |  |
| `dns-behaviour` | object |  | Native with core address preference |  |
| `strategy` | object |  | Native with core address preference |  |
| `linger-on-normal-close` | bool |  | `true` | linger محدود را برای سوکت‌های عادی TCP خروجی در لینوکس فعال می‌کند. |
| `resolve` | bool | بله |  | boolean اجباری: `true` اجازهٔ lookup نام دامنهٔ resolve‌نشده را می‌دهد و `false`، lookup محلی را غیرفعال می‌کند. |
| `mode` | string |  |  | `native` (پیش‌فرض هنگام فعال بودن)، `direct` یا `chain`. |
| `servers` | array |  |  | ۱ تا ۳۲ endpoint عددی IP، IP:port یا [IPv6]:port؛ در حالت‌های `direct` و `chain` اجباری و در `native` ممنوع. |
| `dns-next` | node |  |  | نام غیرخالی ورودی DNS، فقط در حالت `chain`. |

### TcpListener

`TcpListener` یک adapter سرور TCP است. این گره یک آدرس و پورت محلی TCP را bind می‌کند، اتصال‌های ورودی client‌ها را می‌پذیرد، برای هر socket پذیرفته‌شده یک line در WaterWall می‌سازد و آن line را در جهت upstream به گره بعدی زنجیره می‌فرستد.

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `address` | string | بله |  | آدرس محلی برای bind، مانند `"0.0.0.0"`، ‏`"::"` یا یک IP محلی مشخص. |
| `port` | any | بله |  | تعریف پورت listen؛ وجود دقیقاً یکی از این دو فیلد الزامی است. |
| `port-range` | any | بله |  | تعریف پورت listen؛ وجود دقیقاً یکی از این دو فیلد الزامی است. |
| `nodelay` | bool |  | `false` | `false` — گزینه‌ی `TCP_NODELAY` را روی socket‌های پذیرفته‌شده فعال می‌کند. |
| `linger-on-normal-close` | bool |  | `true` | `true` — linger محدود را برای سوکت‌های عادی TCP پذیرفته‌شده در لینوکس فعال می‌کند. |
| `large-send-buffer` | any |  | chain-dependent when omitted; see below | در صورت حذف، وابسته به زنجیره؛ توضیح در ادامه — مقدار `SO_SNDBUF` را روی socket‌های پذیرفته‌شده تنظیم می‌کند. |
| `large-recv-buffer` | any |  | chain-dependent when omitted; see below | در صورت حذف، وابسته به زنجیره؛ توضیح در ادامه — مقدار `SO_RCVBUF` را روی socket‌های پذیرفته‌شده تنظیم می‌کند. |
| `interface` | string |  | not set | تنظیم نشده — listener را به یک interface محلی شبکه محدود می‌کند. |
| `fwmark` | int |  | not set | تنظیم نشده — در صورت پشتیبانی، یک socket mark به سبک Linux اعمال می‌کند. |
| `balance-group` | string |  | not set | تنظیم نشده — listener‌های هم‌پورت را برای توزیع client‌ها در یک گروه قرار می‌دهد. |
| `balance-interval` | int |  | socket-manager default | مقدار پیش‌فرض socket manager — مدت حفظ انتخاب قبلی برای client‌های تکراری در balance group. |
| `initial-idle-timeout-ms` | int |  | `60000` | `60000` — timeout پیش از مشاهده‌ی فعالیت payload در سمت listener. |
| `active-idle-timeout-ms` | int |  | `600000` | `600000` — timeout پس از مشاهده‌ی فعالیت در سمت listener. |
| `multiport-backend` | string |  | runtime default for `port-range` | مقدار پیش‌فرض runtime برای `port-range` — backend مربوط به بازه‌ی پیوسته‌ی پورت‌ها: `"iptables"` یا `"socket"`. |
| `whitelist` | array |  | not set | تنظیم نشده — IP‌ها یا بازه‌های CIDR مجاز برای client. |
| `blacklist` | array |  | not set | تنظیم نشده — IP‌ها یا بازه‌های CIDR مسدود برای client. |

### TcpUdpConnector

`TcpUdpConnector` یک wrapper در انتهای زنجیره است که `TcpConnector` و `UdpConnector` را در یک گره ترکیب می‌کند. با تنظیمات یکسان، یک connector داخلی برای TCP و یکی برای UDP می‌سازد و سپس بر اساس metadata مسیریابی WaterWall، connector مناسب هر line را انتخاب می‌کند.

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `address` | string |  |  | TCP و UDP — آدرس ثابت، domain، `"src_context->address"` یا `"dest_context->address"`. |
| `port` | int |  |  | TCP و UDP — پورت ثابت، `"src_context->port"` یا `"dest_context->port"`. |
| `addresses` | array |  |  | زیرگره‌های TCP و UDP — فهرست وزن‌دار مقصدها. |
| `dns-behaviour` | object |  |  | TCP و UDP — سیاست مشترک lookup محلی، انتخاب آدرس و انتقال DNS. |
| `large-send-buffer` | any |  |  | TCP و UDP — تنظیم `SO_SNDBUF` در صورت پشتیبانی. |
| `large-recv-buffer` | any |  |  | TCP و UDP — تنظیم `SO_RCVBUF` در صورت پشتیبانی. |
| `fwmark` | int |  |  | TCP و UDP — اعمال socket mark به سبک Linux در صورت پشتیبانی. |
| `interface` | string |  |  | TCP و UDP — محدود کردن socket‌های خروجی به یک network device در صورت پشتیبانی. |
| `source-ip` | string |  |  | TCP و UDP — bind کردن socket‌های خروجی به یک source IP محلی مشخص. |
| `nodelay` | bool |  |  | گره داخلی TCP — فعال‌سازی `TCP_NODELAY` روی TCP socket‌های خروجی. |
| `fastopen` | bool |  |  | گره داخلی TCP — درخواست `TCP_FASTOPEN` در صورت پشتیبانی. |
| `linger-on-normal-close` | bool |  |  | گره داخلی TCP — تنظیم بستن TcpConnector با پیش‌فرض `true` به فرزند TCP می‌رسد. |
| `balance-mode` | string |  |  | گره داخلی UDP — انتخاب مقصد وزن‌دار در UDP: `"connection"` یا `"packet"`. |
| `resolve` | bool | بله |  | boolean اجباری: `true` اجازهٔ lookup نام دامنهٔ resolve‌نشده را می‌دهد و `false`، lookup محلی را غیرفعال می‌کند. |
| `mode` | string |  |  | `native` (پیش‌فرض هنگام فعال بودن)، `direct` یا `chain`. |
| `strategy` | object |  |  | یکی از `core-settings`، `accept-dns-returned-order`، `prefer-ipv4`، `prefer-ipv6`، `only-ipv4` یا `only-ipv6`؛ حذف آن اولویت پیش‌فرض آدرس مصرف‌کننده را به کار می‌برد. |
| `servers` | array |  |  | ۱ تا ۳۲ endpoint عددی IP، IP:port یا [IPv6]:port؛ در حالت‌های `direct` و `chain` اجباری و در `native` ممنوع. |
| `dns-next` | node |  |  | نام غیرخالی ورودی DNS، فقط در حالت `chain`. |

### TcpUdpListener

`TcpUdpListener` یک wrapper در ابتدای زنجیره است که `TcpListener` و `UdpListener` را در یک گره ترکیب می‌کند. با تنظیمات یکسان، یک listener داخلی برای TCP و یکی برای UDP می‌سازد تا یک ورودی WaterWall بتواند هر دو نوع ترافیک را روی آدرس و مجموعه پورت‌های یکسان بپذیرد.

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `address` | string | بله |  | آدرس bind محلی برای هر دو child listener. |
| `port` | any | بله |  | port‌هایی که هر دو listener TCP و UDP استفاده می‌کنند. باید دقیقاً یکی از این دو فیلد را بنویسید. |
| `port-range` | any | بله |  | port‌هایی که هر دو listener TCP و UDP استفاده می‌کنند. باید دقیقاً یکی از این دو فیلد را بنویسید. |
| `nodelay` | bool |  |  | گره داخلی TCP — فعال‌سازی `TCP_NODELAY` روی socket‌های TCP پذیرفته‌شده. |
| `linger-on-normal-close` | bool |  |  | گره داخلی TCP — تنظیم بستن TcpListener با پیش‌فرض `true` به فرزند TCP می‌رسد. |
| `large-send-buffer` | any |  |  | گره‌های داخلی TCP و UDP — تنظیم `SO_SNDBUF` در صورت پشتیبانی. |
| `large-recv-buffer` | any |  |  | گره‌های داخلی TCP و UDP — تنظیم `SO_RCVBUF` در صورت پشتیبانی. |
| `interface` | string |  |  | گره‌های داخلی TCP و UDP — محدود کردن socket‌ها به یک interface محلی در صورت پشتیبانی. |
| `fwmark` | int |  |  | گره‌های داخلی TCP و UDP — اعمال socket mark به سبک Linux در صورت پشتیبانی. |
| `balance-group` | string |  |  | گره‌های داخلی TCP و UDP — listener‌های سازگار و هم‌پورت را برای توزیع sticky در یک گروه قرار می‌دهد. |
| `balance-interval` | int |  |  | گره‌های داخلی TCP و UDP — مدت حفظ شدن client یا peer تکراری روی یک عضو از balance group. |
| `initial-idle-timeout-ms` | int |  |  | گره داخلی TCP — timeout اولیه idle قبل از فعالیت payload TCP سمت listener. |
| `active-idle-timeout-ms` | int |  |  | گره داخلی TCP — timeout idle بعد از شروع فعالیت TCP. |
| `multiport-backend` | string |  |  | گره‌های داخلی TCP و UDP — backend برای `port-range` پیوسته: `"iptables"` یا `"socket"`. |
| `whitelist` | array |  |  | گره‌های داخلی TCP و UDP — IP‌ها و محدوده‌های CIDR مجاز برای client یا peer. |
| `blacklist` | array |  |  | گره‌های داخلی TCP و UDP — IP‌ها و محدوده‌های CIDR مسدود برای client یا peer. |

### TunDevice

`TunDevice` رابط TUN را به WaterWall متصل می‌کند. بسته‌های IP را از دستگاه شبکهٔ مجازی می‌خواند و وارد زنجیره می‌کند؛ بسته‌های IP را نیز از زنجیره در همان دستگاه TUN می‌نویسد.

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `device-name` | string |  |  | نام رابط TUN که باید ساخته یا باز شود. |
| `device-ip` | string |  |  | آدرس IPv4 رابط و زیرشبکه در قالب CIDR. IPv6 رد می‌شود، زیرا مسیر دادهٔ بسته فقط IPv4 را پشتیبانی می‌کند. نمونه: `"10.10.0.1/24"` |
| `opaque-flow-mode` | string |  |  | سیاست دریافت IPv4 با محتوای نامشخص: `prefix` (پیش‌فرض)، `peer`، `spread` یا `auto`. جزئیات انتخاب و محدودیت‌ها در بخش `opaque-flow-mode` در ادامه آمده است. |
| `device-mtu` | int |  |  | MTU رابط TUN در بازهٔ بستهٔ `68..65535`. اندازهٔ بسته‌هایی را کنترل می‌کند که سیستم‌عامل از رابط به WaterWall می‌فرستد؛ سقف اندازهٔ بسته‌هایی نیست که WaterWall به سیستم‌عامل بازمی‌گرداند. عدد کسری، رشته، مقدار بولی و `null` رد می‌شوند. |
| `multi-queue` | bool |  | `true` | به Linux اجازه می‌دهد برای هر worker رویداد یک صف TUN بسازد. پیش‌فرض: `true`. نبود پشتیبانی چندصفی یا هدایت ثابت، یا رد شدن راه‌اندازی صف اضافی، به‌طور خودکار یک صف با مالکیت worker صفر را انتخاب می‌کند. |
| `kernel-queue-tune` | bool |  | `true` | تنظیم صف دریافت کرنل Linux هنگام راه‌اندازی. پیش‌فرض در Linux برابر `true` و در سایر پلتفرم‌ها `false` است. مقدار `false` طول صف موجود را تغییر نمی‌دهد؛ راه‌اندازی همچنان آن را گزارش می‌کند. مقدار معتبر در پلتفرم‌های دیگر اثری ندارد. |
| `kernel-queue-length` | int |  |  | طول درخواستی صف TUN در Linux بر حسب تعداد بسته **به‌ازای هر صف دریافت**. حذف گزینه، پیش‌فرض پروفایل RAM توضیح‌داده‌شده در ادامه را انتخاب می‌کند. مقدار باید عدد صحیح در بازهٔ `1..2147483647` (`INT_MAX`) باشد؛ `0` به معنی انتخاب خودکار نیست. صف موجود بزرگ‌تر حفظ می‌شود. مقدار صریح فقط هنگام فعال بودن `kernel-queue-tune` اعمال می‌شود. |
| `gso` | bool |  |  | درخواست واگذاری segmentation برای TCPv4 در Linux. پیش‌فرض همچنان `true` است؛ `false` تقسیم‌بندی را غیرفعال می‌کند، اما هر دستگاه تازهٔ Linux همچنان checksum offload را امتحان می‌کند. نوع نامعتبر، از جمله `null`، رد می‌شود. پشتیبانی checksum offload به‌طور خودکار مذاکره می‌شود. حالت نهایی فعال در گزارش راه‌اندازی ثبت می‌شود: |
| `route-table` | string |  |  | نصب مسیرهای بومی سیستم را کنترل می‌کند. |
| `system-route` | bool |  |  | میان‌بری برای مسیریابی کامل دستگاه. اگر `true` باشد و `route-table` تنظیم نشده باشد، مانند `"route-table": "main"` رفتار می‌کند. |
| `windows-kill-switch-owner` | bool |  |  | اگر چند `TunDevice` در فایل‌های بارگذاری‌شده مالک رابط خود باشند و مسیرهایشان تمام فضای IPv4 را پوشش دهند، در اجرای محافظت‌شدهٔ ویندوز این گزینه را فقط روی یکی از آن‌ها `true` کنید. اگر فقط یک گره واجد شرایط باشد، خودکار انتخاب می‌شود. حذف گزینه یا مقدار `false` مانع انتخاب خودکار نیست. قفل با گزینهٔ `"windows-kill-switch": true` در فایل هسته فعال می‌شود. برای خروج فیزیکی، launcher از میان رابط‌های فیزیکیِ متصل، مسیر پیش‌فرض IPv4 با کمترین مجموع متریک مسیر و رابط را انتخاب می‌کند. انتخاب مالک، مجوز فایروال را تعیین می‌کند. اولویت مسیرهای رابط‌ها همچنان تابع پیشوند و متریک آن‌ها در ویندوز است. |
| `route-cidrs` | array |  |  | CIDRهای IPv4 که هنگام فعال بودن مسیریابی باید به رابط TUN هدایت شوند. |
| `route-exclude-cidrs` | array |  |  | CIDRهایی که باید از مسیرهای نصب‌شده با `route-cidrs` کنار گذاشته شوند. استثناهای خانوادهٔ دیگر بر مسیرهای capture مربوط به IPv4 اثری ندارند. |
| `dns` | any |  |  | سرورهای DNS مرتبط با رابط TUN. |
| `loop-protection` | bool |  |  | هنگامی که TUN مسیر سیستمی/کامل است، از هدایت دوبارهٔ ترافیک خروجی خود WaterWall به TUN و ایجاد حلقهٔ مسیریابی جلوگیری می‌کند. |
| `post-up-script` | string |  |  | فرمان اختیاری پوسته که پس از فعال شدن رابط و نصب مسیرهای بومی اجرا می‌شود. |
| `pre-down-script` | string |  |  | فرمان اختیاری پوسته که پیش از حذف مسیرهای بومی و پایین آوردن رابط اجرا می‌شود. |

### UdpConnector

`UdpConnector` یک adapter خروجی UDP است. socketهای UDP محلی worker را مدیریت می‌کند، آدرس و پورت مقصد را انتخاب می‌کند و datagramها را میان گره قبلی و peer راه دور انتخاب‌شده جابه‌جا می‌کند. این گره معمولاً انتهای زنجیرهٔ UDP با مدل جریان است.

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `address` | string |  |  | همان فرم‌های معتبر `address` در مقصد تکی. |
| `port` | any |  |  | همان فرم‌های معتبر `port` در مقصد تکی، شامل `random(x,y)`. |
| `weight` | int |  |  | وزن نسبی این مقصد هنگام انتخاب. |
| `balance-mode` | string |  | `"connection"` | حالت انتخاب مقصد weighted: `"connection"` یا `"packet"`. |
| `large-send-buffer` | any |  | `true` | تنظیم `SO_SNDBUF` روی socket‌های UDP ساخته‌شده. |
| `large-recv-buffer` | any |  | `true` | تنظیم `SO_RCVBUF` روی socket‌های UDP ساخته‌شده. |
| `fwmark` | int |  | not set | اعمال socket mark به سبک Linux از طریق `SO_MARK` در صورت پشتیبانی. |
| `interface` | string |  | not set | محدود کردن socket‌های خروجی به یک network device محلی در صورت پشتیبانی. |
| `source-ip` | string |  | not set | socket خروجی را با یک source port موقت به source IP محلی مشخص bind می‌کند. |
| `dns-behaviour` | object |  | Native with core address preference | کنترل lookup محلی، انتخاب آدرس و انتقال DNS. |
| `resolve` | bool | بله |  | boolean اجباری: `true` اجازهٔ lookup نام دامنهٔ resolve‌نشده را می‌دهد و `false`، lookup محلی را غیرفعال می‌کند. |
| `mode` | string |  |  | `native` (پیش‌فرض هنگام فعال بودن)، `direct` یا `chain`. |
| `strategy` | object |  |  | یکی از `core-settings`، `accept-dns-returned-order`، `prefer-ipv4`، `prefer-ipv6`، `only-ipv4` یا `only-ipv6`؛ حذف آن اولویت پیش‌فرض آدرس مصرف‌کننده را به کار می‌برد. |
| `servers` | array |  |  | ۱ تا ۳۲ endpoint عددی IP، IP:port یا [IPv6]:port؛ در حالت‌های `direct` و `chain` اجباری و در `native` ممنوع. |
| `dns-next` | node |  |  | نام غیرخالی ورودی DNS، فقط در حالت `chain`. |

### UdpListener

`UdpListener` یک adapter سرور UDP است که روی آدرس و پورتی محلی به datagramهای ورودی گوش می‌دهد. listener ثابت آن‌ها را بر اساس دو سر ارتباط، یعنی endpoint راه دور و endpoint محلی، گروه‌بندی می‌کند و payload هر line را در جهت upstream به گره بعدی می‌فرستد. این گره معمولاً در ابتدای زنجیرهٔ UDP با مدل جریان قرار می‌گیرد.

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `address` | string | بله |  | آدرس محلی برای bind، مانند `"0.0.0.0"`، ‏`"::"` یا یک IP محلی مشخص. |
| `port` | any | بله |  | تعریف پورت listen؛ وجود دقیقاً یکی از این دو فیلد الزامی است. |
| `port-range` | any | بله |  | تعریف پورت listen؛ وجود دقیقاً یکی از این دو فیلد الزامی است. |
| `large-send-buffer` | any |  | `true` | `true` — مقدار `SO_SNDBUF` را روی socket‌های listener نوع UDP تنظیم می‌کند. |
| `large-recv-buffer` | any |  | `true` | `true` — مقدار `SO_RCVBUF` را روی socket‌های listener نوع UDP تنظیم می‌کند. |
| `interface` | string |  | not set | تنظیم نشده — listener را به یک interface محلی شبکه محدود می‌کند. |
| `fwmark` | int |  | not set | تنظیم نشده — در صورت پشتیبانی، یک socket mark به سبک Linux اعمال می‌کند. |
| `balance-group` | string |  | not set | تنظیم نشده — listener‌های سازگار و هم‌پورت را برای توزیع پایدار peer‌ها در یک گروه قرار می‌دهد. |
| `balance-interval` | int |  | socket-manager default | مقدار پیش‌فرض socket manager — مدت حفظ انتخاب قبلی برای peer‌های تکراری در balance group. |
| `multiport-backend` | string |  | runtime default for `port-range` | مقدار پیش‌فرض runtime برای `port-range` — backend مربوط به بازه‌ی پیوسته‌ی پورت‌ها: `"iptables"` یا `"socket"`. |
| `whitelist` | array |  | not set | تنظیم نشده — IP‌ها یا بازه‌های CIDR مجاز برای peer. |
| `blacklist` | array |  | not set | تنظیم نشده — IP‌ها یا بازه‌های CIDR مسدود برای peer. |

## limits


### APIServer

`APIServer` operationهای صریحاً ثبت‌شدهٔ گره‌ها را روی stream بایتی قابل اعتماد ارائه می‌کند. گره انتهایی است و خودش socket باز نمی‌کند. دسترسی با اعتبارنامهٔ ثابت و مستقل اپراتور و مجوز دقیق هر operation انجام می‌شود. schema درخواست و نتیجه مسئولیت گره هدف است؛ status در AuthenticationClient و API مدیریتی AuthenticationServer را ببینید.

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `max_request_envelope` | int |  | 1048576 | بایت envelope درخواست. |
| `max_response_envelope` | int |  | 1048576 | بایت envelope پاسخ encodeشده. |
| `max_input_bytes` | int |  | 2097152 | سقف سخت بایت ورودی هر line، شامل درخواست‌های صف‌شده و ورودی ناقص. |
| `max_line_memory` | int |  | 8388608 | charge حافظهٔ نگه‌داشته‌شده در هر line. |
| `max_input_fragments` | int |  | 256 | سقف fragment/ورودی FIFO هر line. |
| `max_queued_requests` | int |  | 8 | حداکثر تعداد درخواست‌های کاملی که در انتظار می‌مانند، علاوه بر یک درخواست فعال. |
| `max_sessions` | int |  | 256 | session زندهٔ هر instance. |
| `max_jobs` | int |  | 64 | job پذیرفته‌شده و تمام‌نشدهٔ هر instance. |
| `handler_working_memory` | int |  | 8388608 | allowance موقت رزروشدهٔ هر handler. |
| `max_memory` | int |  | 67108864 | مجموع حافظهٔ نگه‌داشته‌شده و حافظهٔ رزروشده برای کار، در هر نمونه. |
| `max_unauthenticated_memory` | int |  | 16777216 | مجموع حافظهٔ اتصال‌هایی که هنوز اعتبارنامهٔ معتبر نفرستاده‌اند. |
| `frame_timeout_ms` | int |  | 15000 | تایم‌اوت مطلق تکمیل frame از رسیدن نخستین fragment، شامل زمان ماندن در صف. |
| `request_timeout_ms` | int |  | 10000 | حداکثر زمان از پذیرش درخواست کامل تا انتشار پاسخ، شامل زمان انتظار در صف FIFO و انتظار برای worker. |
| `output_timeout_ms` | int |  | 15000 | حداکثر زمان از انتشار پاسخ تا تحویل آن به لایهٔ انتقال، شامل مدت توقف موقت. |
| `idle_timeout_ms` | int |  | 60000 | حداکثر زمان بی‌کاری اتصالی که هیچ فریم، درخواست یا خروجی در حال پردازشی ندارد. |

### AuthenticationClient

`AuthenticationClient` بخش frontend پروتکل دیتابیس احراز هویت WaterWall است. این گرهٔ کنترلی در ابتدای زنجیره قرار دارد و هنگام شروع تونل روی worker شماره `0` یک line کنترلی داخلی می‌سازد و آن را در جهت upstream به گره `next` می‌فرستد. سپس در `AuthenticationServer` احراز هویت می‌شود، جدول مرجع کاربران را می‌گیرد و با ارسال دوره‌ای پیام‌ها، session را زنده نگه می‌دارد و شمارنده‌های ترافیک محلی را به سرور می‌فرستد.

جفتش: `AuthenticationServer`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `secret` | string |  |  | راز کلاینت احراز هویت که همراه `settings.name` ارسال می‌شود. این مقدار رمز یک کاربر ترافیک نیست. |
| `name` | string |  |  |  |

### AuthenticationServer

`AuthenticationServer` node‌ای منطقی در انتهای chain برای مدیریت دیتابیس کاربران WaterWall است. این node socket باز نمی‌کند و مستقیماً I/O شبکه انجام نمی‌دهد؛ در عوض، یک دیتابیس در حافظه از نوع `users_t` نگه می‌دارد، آن را در قالب JSON بارگذاری و ذخیره می‌کند و به درخواست‌های فریم‌بندی‌شده `AuthenticationClient` پاسخ می‌دهد.

جفتش: `AuthenticationClient`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `db-path` | string |  |  | Path to an existing users JSON database file. For first start, create it with `{"users":[]}`; an absent or empty file does not create a new database automatically. The primary and `.backup` must be regular files, not symbolic links (or Windows reparse points). |
| `file-save-rate-ms` | int |  |  | Periodic save interval in milliseconds. |
| `session-idle-timeout-ms` | int |  | 600000 | Default session inactivity timeout in milliseconds. `600000` is 10 minutes. |
| `snapshot-max-bytes` | int |  | 268435456 | Aggregate producer snapshot allowance in bytes, including encoded records, row offsets, snapshot metadata and temporary row-construction storage. Sessions acquiring identical configuration/statistics revisions share storage. A new capture that does not fit returns `snapshot-resource-limit`; existing captures remain intact. |
| `snapshot-idle-timeout-ms` | int |  | 60000 | Idle lease for a producer traversal. Every successful page renews it. Terminal validation, a replacement traversal, session replacement/expiry and shutdown release references; idle leases are also reclaimed before page acquisition and by the session sweep. Progressing traversals have no fixed total-duration limit. |
| `verbose` | bool |  | false | Enables focused debug logs for line lifecycle, module dispatch, permission refusals and response queue/send flow. It does not log secrets, session tokens, passwords or raw user JSON. |
| `normal-backups` | string |  |  | Enables write-only normal backup snapshots. This field must be specified together with `normal-backups-path`; specifying only one of the pair is rejected. |
| `normal-backups-path` | string |  |  | Directory used for normal backup snapshots. Relative and absolute paths are accepted. The directory is created with `createDirIfNotExists()` when it does not already exist. This field must be specified together with `normal-backups`. |
| `normal-backups-count-limit` | int |  | 10 | Maximum number of normal backup snapshot files to keep for the configured database and period mode. This field is only accepted when normal backups are enabled. |
| `auth-clients` | array |  |  | AuthenticationClient credentials and permissions. Each entry must contain non-empty `name` and `secret` strings. `allow-stats-push`, `allow-user-pull`, and `allow-user-write` are optional booleans and default to `false`. `session-idle-timeout-ms` is optional per client and defaults to the top-level session timeout. Both peers reject credentials at startup unless the exact escaped JSON handshake, including a 64-byte resume epoch, fits 16,375 bytes. Credentials are never truncated. |

### SoftIpLimiter

state مسیر ادامه پیش از فراخوانی Init گره بعدی ثبت می‌شود؛ بنابراین transport Est همگام بلافاصله و فقط یک بار منتقل می‌شود. ورودی re-entrant از Init، Est یا replay اولیه پشت بایت‌های قدیمی‌تر می‌ماند. صف موقت ترتیب حداکثر 2 MiB بایت منطقی و 8 MiB هزینهٔ تخصیص صف دارد و در همان dispatch همگام تخلیه می‌شود؛ مسیر عادی مستقیم صفی نگه نمی‌دارد. سرریز، line از نوع borrowed را از طریق owner می‌بندد.

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `identifier` | string | بله |  | باید دقیقاً `vless` یا `trojan` باشد. |
| `simultaneous-user-limit` | int | بله |  | تعداد source IP‌های متفاوتی که اجازه دارند هم‌زمان از یک identity استفاده کنند. مقدار مجاز `1` تا `6` است. |
| `tolerance-ms` | int | بله |  | مدت بی‌فعالیتی بر حسب میلی‌ثانیه که پس از آن یک ردیف IP قدیمی محسوب می‌شود. باید دست‌کم `1` باشد. |
| `on-identification-failure` | any |  | `passthrough` | رفتار با بایت‌هایی که قطعاً برای `identifier` تنظیم‌شده معتبر نیستند: `passthrough`، line را بدون IP limit عبور می‌دهد و `close` آن را رد می‌کند. `pass` و `pass-through` نام‌های مستعار `passthrough` هستند. |
| `verbose` | bool |  | `false` | warning‌های مربوط به admission ردشده و بسته‌شدن اتصال‌های فعال هنگام پردازش payload را در log ثبت می‌کند. |

### SpeedLimit

`SpeedLimit` یک تونل عبوری است که نرخ عبور بایت‌های داده را با سطل توکن محدود می‌کند. بایت‌های داده، نشانی مقصد و پورت حفظ می‌شوند. در خط معمولی، حالت `pause` پروتکل TCP را انتخاب می‌کند و حالت `drop` گزینه‌های مقصد را بدون تغییر عبور می‌دهد.

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `bytes-per-sec` | any | بله |  | بایت بر ثانیه. |
| `kilo-bytes-per-sec` | any | بله |  | کیبی‌بایت بر ثانیه، ضرب در `1024`. |
| `mega-bytes-per-sec` | any | بله |  | مبی‌بایت بر ثانیه، ضرب در `1024 * 1024`. |
| `limit-mode` | any | بله |  | `per-line`, `per-connection`, `all-lines`, `all-connections`, `per-worker` |
| `work-mode` | any | بله |  | `pause`, `drop` |
| `token-recharge-rate` | int |  | `10` | فاصله تجدید شدن توکن‌ها به میلی‌ثانیه. باید بزرگ‌تر از `0` باشد. |

### UserController

`UserController` گره‌ای داخلی و پیشرفته است که محدودیت‌های کاربران احراز هویت‌شده را در زنجیره‌های سرویس‌دهنده اعمال می‌کند.

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `auth-client-node-name` | node | بله |  | نام یک نود `AuthenticationClient` موجود در همان فایل کانفیگ. باید به یک `AuthenticationClient` اشاره کند، نه به خود `UserController`. |
| `payload-mode` | string |  |  | دقیقاً یکی از `"stream"`، `"datagram"` یا `"dest_context->protocol"`. گزینهٔ آخر، فرادادهٔ مقصد TCP/UDP را یک بار هنگام Init می‌خواند. سازنده‌های داخلی به‌جای آن یک تعیین‌کنندهٔ فراداده متصل می‌کنند؛ منابع متناقض یا ناموجود رد می‌شوند. |
| `verbose` | bool |  | false | جزئیات بیشتری در warning مربوط به رد یا بسته شدن line‌های مدیریت‌شده ثبت می‌کند. |
| `sweep-interval-ms` | int |  | 1000 | فاصلهٔ زمانی بررسی مسیرهای مدیریت‌شدهٔ باز توسط هر worker، برای یافتن کاربرانی که غیرفعال، منقضی، حذف‌شده یا فراتر از سهمیه هستند و بی‌کار شده‌اند و در حال حاضر داده‌ای نمی‌فرستند؛ این مقدار باید `>= 1` باشد. |

## mux


### ConnectionFisherClient

`ConnectionFisherClient` بخش کلاینت `ConnectionFisherServer` است. برای هر line ورودی، چند child line را هم‌زمان به سمت `next` باز می‌کند و probe پنج‌بایتی `FISH?` را روی هرکدام می‌فرستد. نخستین child line که پاسخ معتبر `FISH!` بگیرد انتخاب می‌شود و بقیه بسته می‌شوند.

جفتش: `ConnectionFisherServer`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `simultaneous-tries-perline` | int |  | `2` | تعداد child line‌های نامزد که برای هر main line ورودی ساخته می‌شوند. |

### ConnectionFisherServer

`ConnectionFisherServer` بخش سرور `ConnectionFisherClient` است. منتظر probe ثابت کلاینت می‌ماند، با نشانگر ثابت سرور پاسخ می‌دهد و تنها پس از آن اجازه می‌دهد line وارد حالت عادی عبور جریان بایتی شود.

جفتش: `ConnectionFisherClient`

### ConnectionStripeClient

`ConnectionStripeClient` داده‌های یک اتصال برنامه را روی چند اتصال مستقل و دوطرفه تقسیم می‌کند. در سمت مقابل، `ConnectionStripeServer` داده‌ها را با ترتیب اصلی به یک جریان تبدیل می‌کند. هر اتصال می‌تواند هم upload و هم download را حمل کند و تقسیم داده در دو جهت مستقل است.

جفتش: `ConnectionStripeServer`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `connections` | any |  | Required | تعداد اعضای گروه هر جریان ورودی (اتصال برنامه یا parent مشترک Mux)، از `1` تا `32`. |
| `receive-window-bytes` | int |  | `1048576` | حداکثر بایت مصرف‌نشده‌ای که به همتا اجازهٔ ارسال داده می‌شود؛ از `16384` تا `16777216`. |
| `max-buffered-bytes` | int |  | `4194304` | سقف‌های مستقل برای تعداد بایت‌ها و هزینهٔ تخصیص حافظه، برای صف FIFO داده‌های برنامه در انتظار و برای تجزیه‌کنندهٔ فریم هر عضو؛ از `65536` تا `67108864`. |
| `setup-timeout-ms` | int |  | `10000` | حداکثر زمان تکمیل راه‌اندازی گروه انتقال، از `1` تا `600000` میلی‌ثانیه. |
| `drain-timeout-ms` | int |  | `10000` | تایم‌اوت پایان مرتب پروتکل، از `1` تا `600000` میلی‌ثانیه. |
| `max-sessions` | int |  | `1024` | حداکثر session هم‌زمان نگه‌داری‌شده روی هر worker، از `1` تا `65536`. |

### ConnectionStripeServer

`ConnectionStripeServer` اتصال‌های ساخته‌شده توسط `ConnectionStripeClient` را به یک جریان مرتب و دوطرفه تبدیل می‌کند. برای گروه هشت‌عضوی، هشت transport را می‌پذیرد و دقیقاً یک line از مسیر `next` می‌سازد. هر عضو می‌تواند هم upload و هم download را حمل کند.

جفتش: `ConnectionStripeClient`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `max-connections` | int |  | `32` | سقف اعضای هر گروه، از `1` تا `32`؛ این مقدار سقف تعداد کل sessionها نیست. |
| `receive-window-bytes` | int |  | `1048576` | سقف بایت مصرف‌نشدهٔ مجاز برای ارسال همتا؛ از `16384` تا `16777216`. |
| `max-buffered-bytes` | int |  | `4194304` | سقف‌های مستقل برای تعداد بایت‌ها و هزینهٔ تخصیص حافظه، برای صف FIFO داده‌های برنامه در انتظار و برای تجزیه‌کنندهٔ فریم هر عضو؛ از `65536` تا `67108864`. |
| `setup-timeout-ms` | int |  | `10000` | حداکثر زمان تکمیل یک گروه انتقال ورودی، از `1` تا `600000` میلی‌ثانیه. |
| `drain-timeout-ms` | int |  | `10000` | تایم‌اوت پایان مرتب پروتکل، از `1` تا `600000` میلی‌ثانیه. |
| `max-sessions` | int |  | `1024` | حداکثر session هم‌زمان نگه‌داری‌شده روی هر worker، از `1` تا `65536`. |
| `max-pending-connections` | int |  | `1024` | حداکثر line منتظر JOIN کامل روی هر worker، از `1` تا `65536`. |

### KeepAliveClient

`KeepAliveClient` بخش کلاینت `KeepAliveServer` است. payload‌های upstream را در قالب فریم کوچک keepalive قرار می‌دهد و روی هر line زنده‌ای که این تونل دنبال می‌کند، به‌صورت دوره‌ای فریم ping داخلی می‌فرستد.

جفتش: `KeepAliveServer`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `ping-interval` | int |  | `30000` | فاصله ping دوره‌ای به میلی‌ثانیه. باید حداقل `1` باشد؛ در صورت کمتر بودن startup شکست می‌خورد. |
| `sensitive-mode` | bool |  | `false` | تنها یک ping منتظر پاسخ روی هر line نگه می‌دارد و در صورت نرسیدن pong یا دیر رسیدن آن اتصال را می‌بندد. |
| `tolerance-ms` | int |  | `90000` | تایم‌اوت پاسخ به میلی‌ثانیه، با احتساب Pause محلی. باید در بازهٔ `1..2147483647` باشد و در sensitive mode استفاده می‌شود. |

### KeepAliveServer

`KeepAliveServer` بخش سرور `KeepAliveClient` است. فریم‌های keepalive را که از کلاینت و در جهت upstream می‌رسند decode می‌کند، payload‌های عادی را به `next` می‌فرستد، به فریم ping با pong پاسخ می‌دهد و payload‌های downstream را در همان قالب فریم قرار می‌دهد.

جفتش: `KeepAliveClient`

### MuxClient

`MuxClient` تعداد زیادی line منطقی WaterWall را روی تعداد کمتری line انتقال مشترک multiplex می‌کند. به جای باز کردن یک اتصال انتقال کامل برای هر child، یک parent باز و چند child stream را در پیام‌های فریم‌بندی‌شده روی آن بسته‌بندی می‌کند.

جفتش: `MuxServer`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `parent-write-buffer-pause-threshold` | int |  | `134217728` (128 MiB) | با رسیدن charge صف به این مقدار، تولیدکننده‌های child متصل Pause می‌شوند. |
| `parent-write-buffer-resume-threshold` | int |  | `4194304` (4 MiB) | آزادسازی نگه‌داری محلی در charge کمتر یا مساوی این مقدار، وقتی transport قابل‌نوشتن است. |
| `parent-write-buffer-limit` | int |  | `536870912` (512 MiB) | سقف سخت charge صف هر parent؛ برابری با سقف مجاز است. |
| `keepalive` | bool |  | `true` | Send probes, acknowledge replies and allow health-based replacement. `false` disables all three. |
| `ping-interval` | int |  | `15000` | Milliseconds between probes. |
| `tolerance-ms` | int |  | `45000` | Elapsed milliseconds allowed for a matching Pong, including Pause. |
| `mode` | string | بله |  | Controls when `MuxClient` stops attaching new child lines to the current parent transport line. |
| `connection-duration-ms` | int |  |  | Required when `mode` is `"timer"`. |
| `connection-capacity` | int |  |  | Required when `mode` is `"counter"`. |
| `per-worker-connections-count` | int |  |  | Required when `mode` is `"fixed-connections-count"`. |
| `max-children` | int |  | `10000` | حداکثر تعداد زیرگره‌های فعال هم‌زمان روی یک والد. پیش‌فرض: `10000`. باید مثبت باشد. این سقف هم‌زمانی از `connection-capacity` تجمعی در حالت counter جداست. |
| `child-buffer-limit` | int |  |  | سقف مصرف محاسبه‌شدهٔ ظرفیت صف برای یک line فرزند (child) در حالت Pause. برای ورودی عادی، ظرفیت واقعی بافر شامل padding، سربرگ بافر و سربار هم‌ترازی محاسبه می‌شود. برای splice، ظرفیت منطقی sbuf به‌علاوهٔ سربرگ و سربار هم‌ترازی محاسبه می‌شود؛ padding رزروشده فقط یک بار منظور می‌شود. رسیدن به سقف همان جریان child را می‌بندد. |
| `child-buffer-resume-threshold` | int |  |  | آستانهٔ پایینِ مجموع بایت‌های منطقی payload برنامه در صف، برای ارسال `FlowResume` پس از آماده‌شدن child محلی برای نوشتن. وقتی این مجموع **کمتر از** آستانه شود، همتا می‌تواند پیش از خالی‌شدن کامل صف ارسال را از سر بگیرد. مقدار باید بزرگ‌تر از `0` باشد و به `child-buffer-limit` محدود می‌شود. افزایش آن باعث ازسرگیری زودتر ارسال می‌شود و ممکن است افت‌های مقطعی توان عملیاتی در RTT بالا را کاهش دهد، اما فاصلهٔ آستانه‌های توقف و ازسرگیری (هیسترزیس) را کاهش می‌دهد و ممکن است چرخه‌های Pause/Resume را بیشتر کند. |
| `parent-buffer-limit` | int |  |  | بودجهٔ ظرفیت صف برای تجمیع ورودی و تمام صف‌های child متصل، به‌ازای هر parent. هنگام رسیدن به سقف، ابتدا در صورت سودمندبودن، ورودی در فضای کمتری تجمیع می‌شود؛ سپس در صورت نیاز child دارای بزرگ‌ترین صف بسته می‌شود و در تساوی، child قدیمی‌تر اولویت دارد. ممکن است چند child بسته شوند؛ اگر فشار رفع نشود، همان parent بسته می‌شود. مقدار `0` بودجهٔ تجمیعی را غیرفعال می‌کند؛ `child-buffer-limit` همچنان هر child را محدود می‌کند. |
| `detached-buffer-limit` | int |  |  | سقف ظرفیت محاسبه‌شدهٔ صف برای هر worker، مربوط به صف زیرگره‌هایی که پس از بسته شدن لایهٔ انتقال والدشان نگه داشته می‌شوند. پیش‌فرض آن، همان‌طور که در ادامه آمده، به تنظیم سراسری `misc.ram-profile` بستگی دارد. رسیدن به این سقف فقط زیرگرهٔ مسدودشده‌ای را که به‌تازگی جدا شده متوقف می‌کند. برای غیرفعال کردن این سقف تجمیعی، مقدار را `0` بگذارید. |
| `detached-child-limit` | int |  |  | سقف تعداد برای هر worker، مربوط به زیرگره‌های مسدودشده‌ای که پس از از بین رفتن والدشان نگه داشته می‌شوند. پیش‌فرض آن، همان‌طور که در ادامه آمده، به تنظیم سراسری `misc.ram-profile` بستگی دارد. رسیدن به این سقف فقط زیرگرهٔ مسدودشده‌ای را که به‌تازگی جدا شده متوقف می‌کند. برای غیرفعال کردن این سقف تجمیعی، مقدار را `0` بگذارید. |
| `log-main-line-stats` | bool |  |  | اگر `true` باشد، هر مسیر انتقال والدِ فعال هر `5` ثانیه اطلاعات تشخیصی مالتی‌پلکس را تا حد امکان در لاگ ثبت می‌کند. پایان منطقی والد مانع اجرای عادی ثبت آمار می‌شود؛ وقتی اجراکنندهٔ صف‌شده یا زمان‌بندی‌شده به این کار برسد، کار با وضعیت `LineDead` پایان می‌یابد. وقتی worker به حالت آرام می‌رود، کارهای آمارِ در انتظار را که در صف هستند یا زمان‌بندی شده‌اند فعالانه لغو می‌کند. هیچ‌یک از این دو مسیر آن را دوباره فعال نمی‌کند. |

### MuxServer

`MuxServer` همتای سمت مقابل `MuxClient` است. ترافیک فریم‌شده MUX را روی یک parent transport line می‌گیرد، با رسیدن فریم `Open` یک child line می‌سازد و هر child را به‌عنوان line مستقلی در WaterWall به `next` می‌فرستد.

جفتش: `MuxClient`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `parent-write-buffer-pause-threshold` | int |  | `134217728` (128 MiB) | با رسیدن charge صف به این مقدار، تولیدکننده‌های child متصل Pause می‌شوند. |
| `parent-write-buffer-resume-threshold` | int |  | `4194304` (4 MiB) | آزادسازی نگه‌داری محلی در charge کمتر یا مساوی این مقدار، وقتی transport قابل‌نوشتن است. |
| `parent-write-buffer-limit` | int |  | `536870912` (512 MiB) | سقف سخت charge صف هر parent؛ برابری با سقف مجاز است. |
| `child-buffer-limit` | int |  | `134217728` | سقف مصرف محاسبه‌شدهٔ ظرفیت صف برای یک line فرزند (child) در حالت Pause. برای ورودی عادی، ظرفیت واقعی بافر شامل padding، سربرگ بافر و سربار هم‌ترازی محاسبه می‌شود. برای splice، ظرفیت منطقی sbuf به‌علاوهٔ سربرگ و سربار هم‌ترازی محاسبه می‌شود؛ padding رزروشده فقط یک بار منظور می‌شود. مقدار باید بزرگ‌تر از `0` باشد؛ رسیدن به سقف، child را با فریم `Close` می‌بندد. |
| `child-buffer-resume-threshold` | int |  | `524288` | آستانهٔ پایینِ مجموع بایت‌های منطقی payload برنامه در صف، برای ارسال `FlowResume` پس از آماده‌شدن child محلی برای نوشتن. وقتی این مجموع **کمتر از** آستانه شود، همتا می‌تواند پیش از خالی‌شدن کامل صف ارسال را از سر بگیرد. مقدار باید بزرگ‌تر از `0` باشد و به `child-buffer-limit` محدود می‌شود. افزایش آن باعث ازسرگیری زودتر ارسال می‌شود، اما فاصلهٔ آستانه‌های توقف و ازسرگیری (هیسترزیس) را کاهش می‌دهد و ممکن است چرخه‌های Pause/Resume را بیشتر کند. |
| `parent-buffer-limit` | int |  | `536870912` | بودجهٔ ظرفیت صف برای تجمیع ورودی و تمام صف‌های child متصل، به‌ازای هر parent. هنگام رسیدن به سقف، ابتدا در صورت سودمندبودن، ورودی در فضای کمتری تجمیع می‌شود؛ سپس در صورت نیاز child دارای بزرگ‌ترین صف بسته می‌شود و در تساوی، child قدیمی‌تر اولویت دارد. ممکن است چند child بسته شوند؛ اگر فشار رفع نشود، همان parent بسته می‌شود. مقدار `0` بودجهٔ تجمیعی را غیرفعال می‌کند؛ `child-buffer-limit` همچنان هر child را محدود می‌کند. |
| `max-children` | int |  | `10000` | سقف سخت child‌های live متصل به یک parent. باید مثبت باشد و، اگر `max-live-children` غیرصفر است، از آن سقف بیشتر نباشد؛ CIDهای تاریخیِ ازبین‌رفته شمارش نمی‌شوند. |
| `max-live-children` | int |  | `0` | سقف سخت child‌های رزروشده یا مقداردهی‌شده در کل این instance و همه parent‌ها و worker‌ها. مقدار `0` این سقف تجمیعی تعداد را غیرفعال می‌کند؛ gate فشار حافظه، سقف هر parent و سقف fallback نمونه‌برداری حافظه فعال می‌مانند. child‌های draining و detached تا نابودی واقعی state شمارش می‌شوند. |
| `initial-child-idle-timeout-ms` | int |  | `10000` | تایم‌اوت idle پس از `Open` و پیش از نخستین payload غیرخالی. باید مثبت باشد. |
| `active-child-idle-timeout-ms` | int |  | `300000` | تایم‌اوت idle قابل refresh پس از آغاز payload واقعی. باید مثبت و حداقل برابر تایم‌اوت اولیه باشد. |
| `memory-high-watermark-percent` | int |  | `85` | در این درصد مصرف host یا cgroup محدود، admission بسته می‌شود. بازه مجاز `[1, 99]` است. |
| `memory-low-watermark-percent` | int |  | `80` | gate فقط وقتی باز می‌شود که همه مصرف‌های قابل اعمال حداکثر این مقدار باشند و headroom رزرو بازیابی شده باشد. باید در `[1, 99]` و کمتر از high watermark باشد. |
| `memory-reserve` | int |  | By `ram-profile` | با رسیدن available مؤثر به این reserve، Open جدید رد می‌شود. بازه `[0, INT_MAX]` است؛ صفر فقط reserve مطلق را غیرفعال می‌کند. |
| `memory-fallback-max-live-children` | int |  | By `ram-profile` | سقف محافظه‌کارانه کل child‌ها وقتی snapshot حافظه unavailable، unsupported یا قدیمی‌تر از یک ثانیه است؛ حتی وقتی `max-live-children` برابر `0` باشد. باید مثبت باشد و، اگر `max-live-children` غیرصفر است، از آن سقف بیشتر نباشد. |
| `detached-buffer-limit` | int |  | By `ram-profile` | سقف charge منابع نگه‌داشته‌شده به‌ازای هر worker برای صف child‌های مسدودشده پس از از دست رفتن parent. رسیدن به سقف فقط child تازه detachedشده را abort می‌کند. برای غیرفعال کردن این سقف مقدار `0` را قرار دهید. |
| `detached-child-limit` | int |  | By `ram-profile` | سقف تعداد به‌ازای هر worker برای child‌های مسدودشده‌ای که پس از از دست رفتن parent نگه داشته می‌شوند. رسیدن به سقف فقط child مسدودشده‌ای را که به‌تازگی detached شده است abort می‌کند. برای غیرفعال کردن این سقف مقدار `0` را قرار دهید. |
| `log-main-line-stats` | bool |  | `false` | اگر فعال باشد، parent line‌ها هر `5000` ms آمار best-effort را در لاگ می‌نویسند. مرگ منطقی parent اجرای عادی را suppress می‌کند و هنگام رسیدن runner صف‌شده/زمان‌بندی‌شده، task با `LineDead` settle می‌شود. quiescence worker کار معلق را فعالانه لغو می‌کند و هیچ‌یک از این مسیرها آن را دوباره arm نمی‌کند. |

### ReverseClient

`ReverseClient` سمت کلاینت در تونل معکوس است. این گره تعدادی اتصال ازپیش‌بازشده و آماده به سمت `ReverseServer` نگه می‌دارد. هر زمان سمت سرور به یک مسیر واقعی نیاز داشته باشد، یکی از این اتصال‌ها از مخزن خارج و به یک line در سمت محلی متصل می‌شود تا تونل از مسیر سرور کلاینت به سمت مقصد محلی ادامه یابد.

جفتش: `ReverseServer`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `minimum-unused` | int |  | `workers * 4` | Minimum spare reverse links to keep ready per tunnel. Must be greater than `0`. |
| `reverse-secret-length` | int |  | `640` | Length of the reverse-link handshake. Must be in `1..1024`. |
| `reverse-secret` | string |  | unset | XORs the default handshake bytes with this secret, repeated over the handshake length. Must be non-empty ASCII when set. |

### ReverseServer

`ReverseServer` همتای سمت سرور برای `ReverseClient` است. از یک طرف اتصال‌های معکوس آماده `ReverseClient` و از طرف دیگر اتصال‌های واقعی کاربر/محلی را می‌پذیرد؛ سپس یک اتصال از هر طرف را با هم جفت می‌کند تا ترافیک از تونل معکوس عبور کند.

جفتش: `ReverseClient`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `activation-min-size` | int |  | `64` | Minimum total activation size, including its four-byte header; `4..65536`. |
| `activation-max-size` | int |  | `1024` | Maximum total activation size; `4..65536`, and `min <= max`. |
| `reverse-secret-length` | int |  | `640` | Length of the reverse-link handshake. Must be in `1..1024`. |
| `reverse-secret` | string |  | unset | XORs the default expected handshake bytes with this secret, repeated over the handshake length. Must be non-empty ASCII when set. |

## packet


### FakeTcpHeaderClient

`FakeTcpHeaderClient` یک هدر اضافی شبیه TCP به بستهٔ IPv4 موجود اضافه می‌کند. همتای آن، FakeTcpHeaderServer، این هدر و بایت پروتکل را برمی‌دارد تا ترافیک اصلی IPv4 بازیابی شود. پاسخ مسیر معکوس را طی می‌کند: سرور هر دو را اضافه می‌کند و کلاینت آن‌ها را برمی‌دارد. هدر IPv4 موجود دوباره استفاده می‌شود؛ بنابراین دقیقاً یک هدر IPv4 وجود دارد.

جفتش: `FakeTcpHeaderServer`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `password` | string |  | unset | رمز مشترک اختیاری و غیرخالی؛ یک گره کمکی داخلی Encryption در حالت بسته ایجاد می‌کند. رمزگذاری اختیاری payload را ببینید. |
| `server-port` | int |  | `40000` | پورت سرور TCP جعلی. عدد صحیح در بازهٔ `1..65535`. |
| `client-port` | int |  | unset | دقیقاً از یک پورت کلاینت TCP جعلی استفاده می‌کند. عدد صحیح در بازهٔ `1..65535`؛ استفادهٔ هم‌زمان با `client-port-range` مجاز نیست. |
| `client-port-range` | array |  | `[40001, 40016]` when neither client setting is supplied | بازهٔ شامل دو سر `[first, last]` از پورت‌های صحیح `1..65535`، به ترتیب صعودی و شامل `1..1024` پورت. |
| `increment-sequence` | bool |  | `true` | شمارهٔ توالی پورت انتخاب‌شده را به اندازهٔ طول payload جعلی TCP، به‌علاوهٔ یک واحد برای هر بیت SYN یا FIN انتخاب‌شده، افزایش می‌دهد. فقط مقدار بولی می‌پذیرد. برای استفاده از شمارهٔ توالی ثابت، `false` تنظیم کنید. |
| `sequence` | string |  | `"random_port"` | مقدار شروع: یک عدد صحیح در بازهٔ `0..4294967295`، مقدار `"random_node"` برای یک شروع تصادفی مشترک میان همهٔ پورت‌های کلاینت، یا `"random_port"` برای شروع تصادفی مستقل هر پورت. پیشروی شمارهٔ توالی را ببینید. |
| `acknowledgment` | int |  | `0` | یک عدد صحیح در بازهٔ `0..4294967295`، یا `"random_node"`، `"random_port"` یا `"random_packet"`. هرگز از بسته‌های دریافتی مشتق نمی‌شود. حالت‌های acknowledgment را ببینید. |
| `increment-acknowledgment` | bool |  | `false` | ACK پورت انتخاب‌شدهٔ کلاینت را برای هر بسته‌ای که با موفقیت کدگذاری می‌شود یک واحد افزایش می‌دهد. فقط مقدار بولی می‌پذیرد؛ با `"acknowledgment": "random_packet"` ناسازگار است. |
| `flags` | array |  | `[{"ack": true, "psh": true}]` | دنبالهٔ مرتب‌شده‌ای از `1..32` شیء پرچم که برای هر پورت کلاینت جداگانه دنبال می‌شود؛ آخرین مدخل را تکرار می‌کند. دنبالهٔ پرچم‌های خروجی را ببینید. |
| `window` | int |  | `65535` | پنجرهٔ TCP جعلی. عدد صحیح در بازهٔ `0..65535`. |
| `urgent-pointer` | int |  | `0` | اشاره‌گر فوری TCP جعلی. عدد صحیح در بازهٔ `0..65535`. |
| `options` | string |  | `""` | گزینه‌های هگزادسیمال TCP جعلی، از `0..40` بایت و در مضرب‌های 4 بایت، که عیناً صادر می‌شوند. هر padding مربوط به NOP/EOL را نیز وارد کنید. |

### FakeTcpHeaderServer

`FakeTcpHeaderServer` بسته‌های دارای هدر اضافی شبیه TCP را از FakeTcpHeaderClient دریافت می‌کند. برای بازیابی ترافیک اصلی IPv4، آن هدر و بایت پروتکل را حذف می‌کند. برای پاسخ هر دو را دوباره اضافه می‌کند تا کلاینت آن‌ها را حذف کند. هدر IPv4 موجود دوباره استفاده می‌شود؛ دقیقاً یک هدر IPv4 وجود دارد.

جفتش: `FakeTcpHeaderClient`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `password` | string |  | unset | رمز مشترک اختیاری و غیرخالی؛ یک گره کمکی داخلی Encryption در حالت بسته ایجاد می‌کند. رمزگذاری اختیاری payload را ببینید. |
| `server-port` | int |  | `40000` | پورت سرور TCP جعلی. عدد صحیح در بازهٔ `1..65535`. |
| `client-port` | int |  | unset | دقیقاً از یک پورت کلاینت TCP جعلی استفاده می‌کند. عدد صحیح در بازهٔ `1..65535`؛ استفادهٔ هم‌زمان با `client-port-range` مجاز نیست. |
| `client-port-range` | array |  | `[40001, 40016]` when neither client setting is supplied | بازهٔ شامل دو سر `[first, last]` از پورت‌های صحیح `1..65535`، به ترتیب صعودی و شامل `1..1024` پورت. |
| `increment-sequence` | bool |  | `true` | شمارهٔ توالی پورت انتخاب‌شده را به اندازهٔ طول payload جعلی TCP، به‌علاوهٔ یک واحد برای هر بیت SYN یا FIN انتخاب‌شده، افزایش می‌دهد. فقط مقدار بولی می‌پذیرد. برای استفاده از شمارهٔ توالی ثابت، `false` تنظیم کنید. |
| `sequence` | string |  | `"random_port"` | مقدار شروع: یک عدد صحیح در بازهٔ `0..4294967295`، مقدار `"random_node"` برای یک شروع تصادفی مشترک میان همهٔ پورت‌های کلاینت، یا `"random_port"` برای شروع تصادفی مستقل هر پورت. پیشروی شمارهٔ توالی را ببینید. |
| `acknowledgment` | int |  | `0` | یک عدد صحیح در بازهٔ `0..4294967295`، یا `"random_node"`، `"random_port"` یا `"random_packet"`. هرگز از بسته‌های دریافتی مشتق نمی‌شود. حالت‌های acknowledgment را ببینید. |
| `increment-acknowledgment` | bool |  | `false` | ACK پورت انتخاب‌شدهٔ کلاینت را برای هر بسته‌ای که با موفقیت کدگذاری می‌شود یک واحد افزایش می‌دهد. فقط مقدار بولی می‌پذیرد؛ با `"acknowledgment": "random_packet"` ناسازگار است. |
| `flags` | array |  | `[{"ack": true, "psh": true}]` | دنبالهٔ مرتب‌شده‌ای از `1..32` شیء پرچم که برای هر پورت کلاینت جداگانه دنبال می‌شود؛ آخرین مدخل را تکرار می‌کند. دنبالهٔ پرچم‌های خروجی را ببینید. |
| `window` | int |  | `65535` | پنجرهٔ TCP جعلی. عدد صحیح در بازهٔ `0..65535`. |
| `urgent-pointer` | int |  | `0` | اشاره‌گر فوری TCP جعلی. عدد صحیح در بازهٔ `0..65535`. |
| `options` | string |  | `""` | گزینه‌های هگزادسیمال TCP جعلی، از `0..40` بایت و در مضرب‌های 4 بایت، که عیناً صادر می‌شوند. هر padding مربوط به NOP/EOL را نیز وارد کنید. |

### JunkDatagramSender

`JunkDatagramSender` تونلی میانی و قابل ترکیب است که پیش از payloadهای ابتدایی upstream روی هر line، چند payload ساختگی شبیه datagramهای UDP تزریق می‌کند.

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `packet-count-perline-min` | int |  | `1` | کمترین تعداد payloadِ junk برای هر trigger. مقادیر منفی به `0` محدود می‌شوند. |
| `packet-count-perline-max` | int |  | `1` | حداکثر تعداد junk payload تولیدشده برای هر trigger. مقادیر منفی به `0` و بالاتر از `256` به `256` clamp می‌شوند. اگر کمتر از min باشد، به min clamp می‌شود. |
| `resend-again-times` | int |  | `1` | تعداد callback‌های payloadِ upstream که روی هر line ارسال junk را فعال می‌کنند. مقدار `0` این ارسال را غیرفعال می‌کند. مقادیر منفی به `0` و مقادیر بالاتر از `256` به `256` محدود می‌شوند. |
| `selected-protocols` | array |  | all implemented protocols | مولدهای پروتکلی که می‌توانند به‌طور تصادفی انتخاب شوند. اگر این گزینه حذف شود، از همهٔ مولدهای پیاده‌سازی‌شده استفاده می‌شود. آرایهٔ خالی پذیرفته می‌شود، اما گره ترافیک را بدون junk عبور می‌دهد. |
| `keep-sending-max-ms` | int |  | `0` | مقدار `0` ارسال کپی‌های تأخیری را غیرفعال می‌کند. اگر بزرگ‌تر از `0` باشد، از هر payload تولیدشدهٔ junk یک کپی ساخته و ارسال آن با تأخیر تصادفی از `1` تا این مقدار به میلی‌ثانیه زمان‌بندی می‌شود. مقادیر منفی ارسال تأخیری را غیرفعال می‌کنند. |

### PacketCounter

`PacketCounter` یک شمارنده endpoint برای packet‌های IPv4 است. این node packet‌های خام IPv4 را بر اساس source IP و شماره protocol انتخاب‌شده گروه‌بندی می‌کند و مجموع هر IP و شمارش هر protocol را در فایل گزارش می‌نویسد.

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `expected-packets-per-ip` | int |  |  | تعداد مثبت مورد انتظار برای هر protocol انتخاب‌شده در هر source IP. این مقدار مبنای loss و histogram است و شمارش دریافتی را محدود نمی‌کند. |
| `output-file` | string |  |  | مسیر غیرخالی فایل گزارش. |
| `report-after-ms` | int |  |  | مدت انتظار مثبت پیش از نوشتن گزارش و پایان دادن به برنامه. آن را بیشتر از مدت ارسال به‌علاوه تأخیر احتمالی tunnel قرار دهید. |

### PacketGenerator

`PacketGenerator` یک تولیدکننده packet لایه ۳ برای IPv4 است. این node هنگام startup، packet‌های خام IPv4 را از پیش می‌سازد و در مدت تعیین‌شده آن‌ها را روی worker packet line‌های WaterWall می‌فرستد.

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `dest-ipv4` | string |  |  | آدرس IPv4 مقصد. باید IPv4 تکی باشد، نه CIDR. |
| `protocol-number` | string |  |  | یکی از `TCP`، `UDP`، `ICMP` یا `ALL`. به حروف کوچک و بزرگ حساس نیست. |
| `packets-per-ip` | int |  |  | تعداد تکرار ارسال از هر source IP؛ باید مثبت باشد. در حالت `ALL`، هر بار برای ۲۵۵ protocol مختلف packet فرستاده می‌شود. |
| `duration-ms` | int |  |  | مدت ارسال مثبت، بر حسب میلی‌ثانیه. |

## proxy


### HttpProxyClient

`HttpProxyClient` از طریق یک پراکسی HTTP/1.1 بالادستی متصل می‌شود. این گره میانی لایهٔ 4 دو حالت دارد:

جفتش: `HttpProxyServer`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `mode` | string |  | `"connect"` | `"connect"` یا `"http"`. |
| `target-address` | string |  | Required | IPv4، IPv6، دامنهٔ مقصد اصلی یا دقیقاً `"dest_context->address"`؛ 1–255 بایت. |
| `dns-behaviour` | object |  | Local resolution disabled | جست‌وجوی مقصد اصلی، انتخاب آدرس و انتقال DNS؛ فعال‌کردن resolve به CONNECT نیاز دارد. |
| `port` | int |  | Required | پورت صحیح مقصد اصلی در بازهٔ 1–65535، یا دقیقاً `"dest_context->port"`. |
| `username` | string |  | Absent | زوج اختیاری برای احراز هویت پیش‌دستانهٔ Basic پراکسی. هر دو باید با هم ارائه شوند. |
| `password` | string |  | Absent | زوج اختیاری برای احراز هویت پیش‌دستانهٔ Basic پراکسی. هر دو باید با هم ارائه شوند. |
| `headers` | object |  | `{}` | سرآیندهای اضافی درخواست با مقدار رشته‌ای، در هر دو حالت. |
| `verbose` | bool |  | `false` | مقدار بولی؛ اطلاعات تشخیصی بیشتر بدون اطلاعات ورود یا سرآیندهای کامل. |
| `method` | string |  | `"POST"` | `GET`، `HEAD`، `POST`، `PUT`، `PATCH`، `DELETE` یا `OPTIONS`. |
| `path` | string |  | `"/"` | مسیر escape‌شدهٔ مقصد اصلی و query اختیاری، با شروع `/`. |
| `body-mode` | string |  | `"chunked"` | `"none"`، `"fixed"` یا `"chunked"`؛ HEAD به `"none"` نیاز دارد. |
| `content-length` | int | بله | Absent | فقط برای `"fixed"` اجباری است؛ عدد صحیح 0–9007199254740991. |
| `max-header-bytes` | int |  | `32768` | عدد صحیح 1024–65536؛ هر بلوک سرآیند پاسخ و کل سرآیند درخواست تولیدشده را محدود می‌کند. |
| `header-timeout-ms` | int |  | `15000` | تایم‌اوت از اولین بایت هر بلوک سرآیند پاسخ ناقص. |
| `connect-response-timeout-ms` | int |  | `30000` | فقط CONNECT: تایم‌اوت از تحویل سرآیند درخواست تا موفقیت نهایی. |
| `idle-timeout-ms` | int |  | `300000` | تایم‌اوت نبود پیشرفت بایتی که از Init شروع و با پیشرفت payload تازه می‌شود. |
| `resolve` | bool | بله |  | مقدار بولی اجباری: `true` جست‌وجوی نام‌های میزبان resolve‌نشده را مجاز می‌کند؛ `false` جست‌وجوی محلی را غیرفعال می‌کند. |
| `strategy` | object |  |  | `core-settings`، `accept-dns-returned-order`، `prefer-ipv4`، `prefer-ipv6`، `only-ipv4` یا `only-ipv6`؛ حذف آن ترجیح پیش‌فرض آدرس همین مصرف‌کننده را به کار می‌برد. |
| `servers` | array |  |  | 1–32 نقطهٔ اتصال عددی با قالب IP، IP:port یا [IPv6]:port؛ در direct/chain اجباری و در native رد می‌شود. |
| `dns-next` | node |  |  | نام غیرخالی ورودی DNS، فقط برای chain. |

### HttpProxyServer

`HttpProxyServer` درخواست‌های پراکسی فوروارد HTTP/1.0 و HTTP/1.1 و تونل‌های CONNECT را می‌پذیرد. این گره میانی لایهٔ 4 مستقل از پلتفرم است.

جفتش: `HttpProxyClient`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `no-auth` | bool |  | false; set true for unauthenticated access, omitting both other selectors |  |
| `users` | array |  | Nonempty array of `{ "username": "...", "password": "..." }`; unlimited, untracked access (warning below) |  |
| `auth-client-node-name` | node |  | Existing AuthenticationClient for tracked accounts; exclusive with users and no-auth true |  |
| `fallback-node-name` | node |  | Optional nonempty name of a distinct L4 service; first-request authentication failure only; receives original credential bytes |  |
| `sweep-interval-ms` | int |  | 1000; tracked-mode UserController enforcement interval |  |
| `max-header-bytes` | int |  | 32768; 1024–65536, per request/response header block |  |
| `max-pending-bytes` | int |  | 262144; 65536–1048576, at least the header limit |  |
| `header-timeout-ms` | int |  | 15000; deadline from the first byte of an active incomplete header |  |
| `connect-timeout-ms` | int |  | 30000; child Init through genuine Est, including routing/resolution |  |
| `idle-timeout-ms` | int |  | 300000; no-progress deadline for idle clients, responses, bodies, and relay |  |
| `verbose` | bool |  | false; credentials and complete untrusted headers are never logged |  |

### Socks5Client

`Socks5Client` یک تونل میانی جریان بایتی است که سمت کلاینت پروتکل SOCKS5 را پیاده می‌کند. این گره از مسیر انتقال بعدی برای اتصال به پراکسی SOCKS استفاده می‌کند، روش SOCKS5 را مذاکره می‌کند، در صورت تنظیم نام کاربری و گذرواژه احراز هویت می‌شود و سپس برای مقصد نهایی تنظیم‌شده درخواست `CONNECT` یا `UDP ASSOCIATE` می‌فرستد.

جفتش: `Socks5Server`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `address` | string | بله |  | آدرس مقصد نهایی SOCKS. می‌تواند IP ثابت، دامنه با طول ۱ تا ۲۵۵ بایت، `dest_context->address` یا `line->dest_ctx->address` باشد. دامنه طولانی‌تر هنگام ساخت گره رد می‌شود. |
| `target-address` | string | بله |  | آدرس مقصد نهایی SOCKS. می‌تواند IP ثابت، دامنه با طول ۱ تا ۲۵۵ بایت، `dest_context->address` یا `line->dest_ctx->address` باشد. دامنه طولانی‌تر هنگام ساخت گره رد می‌شود. |
| `target` | string | بله |  | آدرس مقصد نهایی SOCKS. می‌تواند IP ثابت، دامنه با طول ۱ تا ۲۵۵ بایت، `dest_context->address` یا `line->dest_ctx->address` باشد. دامنه طولانی‌تر هنگام ساخت گره رد می‌شود. |
| `port` | any | بله |  | پورت مقصد نهایی SOCKS. از عددی بین `1` تا `65535`، یا `dest_context->port`، یا `line->dest_ctx->port` استفاده کنید. |
| `protocol` | string |  | `tcp` | منبع انتخاب فرمان SOCKS. مقدارهای مجاز: `tcp`, `connect`, `udp`, `udp-associate`, `dest_context->protocol`, `line->dest_ctx->protocol`. |
| `proto` | any |  | `tcp` | منبع انتخاب فرمان SOCKS. مقدارهای مجاز: `tcp`, `connect`, `udp`, `udp-associate`, `dest_context->protocol`, `line->dest_ctx->protocol`. |
| `user` | string |  | unset | نام کاربری SOCKS5. باید همراه `pass` / `password` بیاید. |
| `username` | string |  | unset | نام کاربری SOCKS5. باید همراه `pass` / `password` بیاید. |
| `pass` | string |  | unset | رمز SOCKS5. باید همراه `user` / `username` بیاید. |
| `password` | string |  | unset | رمز SOCKS5. باید همراه `user` / `username` بیاید. |
| `dns-behaviour` | object |  | Local resolution disabled | کنترل جست‌وجوی محلی، انتخاب آدرس و انتقال DNS؛ بخش رفتار DNS را ببینید. |
| `verbose` | bool |  | `false` | ثبت گزارش‌های عیب‌یابی بیشتر را فعال می‌کند. |
| `resolve` | bool | بله |  | بولی اجباری: `true` اجازهٔ جست‌وجوی نام دامنهٔ resolve‌نشده را می‌دهد و `false`، جست‌وجوی محلی را غیرفعال می‌کند. |
| `mode` | string |  |  | `native` (پیش‌فرض هنگام فعال بودن)، `direct` یا `chain`. |
| `strategy` | object |  |  | یکی از `core-settings`، `accept-dns-returned-order`، `prefer-ipv4`، `prefer-ipv6`، `only-ipv4` یا `only-ipv6`؛ حذف آن اولویت پیش‌فرض آدرس مصرف‌کننده را به کار می‌برد. |
| `servers` | array |  |  | ۱ تا ۳۲ نقطهٔ اتصال عددی IP، `IP:port` یا `[IPv6]:port`؛ در `direct` و `chain` اجباری و در `native` ممنوع. |
| `dns-next` | node |  |  | نام غیرخالی ورودی DNS، فقط در حالت `chain`. |

### Socks5Server

`Socks5Server` سمت سرور پروتکل SOCKS5 را در یک زنجیرهٔ WaterWall پیاده می‌کند. این گره ترافیک کنترل را از گره قبلی می‌گیرد، روش را مذاکره می‌کند، از طریق `AuthenticationClient` یا حالت صریح `no-auth` احراز هویت را انجام می‌دهد و درخواست‌های SOCKS5 را به ترافیک WaterWall تبدیل می‌کند.

جفتش: `Socks5Client`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `auth-client-node-name` | node | بله |  | اجباری است مگر اینکه `no-auth` صریحاً `true` باشد. باید به یک گره `AuthenticationClient` موجود اشاره کند و نمی‌تواند خود همین `Socks5Server` باشد. |
| `no-auth` | bool | بله |  | فقط وقتی لازم است که کلاینت احراز هویت تنظیم نشده است؛ برای فعال شدن حالت بدون احراز هویت باید `true` باشد. |
| `ipv4` | string | بله |  | وقتی `udp` فعال است اجباری است. آدرس IPv4 قابل‌دسترسی که در `BND.ADDR` پاسخ `UDP ASSOCIATE` اعلام می‌شود؛ این مقدار آدرس bind مربوط به شنونده نیست. |
| `udp-ipv4` | string | بله |  | وقتی `udp` فعال است اجباری است. آدرس IPv4 قابل‌دسترسی که در `BND.ADDR` پاسخ `UDP ASSOCIATE` اعلام می‌شود؛ این مقدار آدرس bind مربوط به شنونده نیست. |
| `connect` | bool |  | `true` | فرمان SOCKS5 یعنی `CONNECT` را فعال می‌کند. |
| `udp` | bool |  | `false` | فرمان SOCKS5 یعنی `UDP ASSOCIATE` و پردازش دیتاگرام‌های UDP را فعال می‌کند. |
| `verbose` | bool |  | `false` | ثبت گزارش بیشتر، از جمله دلیل رد شدن احراز هویت. |
| `sweep-interval-ms` | int |  | `1000` | به `UserController` داخلی در حالت دارای احراز هویت پاس داده می‌شود. |

### TrojanClient

`TrojanClient` پیاده‌سازی سمت کلاینت پروتکل Trojan در WaterWall است. هش مربوط به گذرواژه، فرمان درخواست و سرآیند مقصد را با قالب استاندارد Trojan می‌نویسد و سپس ترافیک برنامه را از گره بعدیِ دارای رابط جریان بایتی عبور می‌دهد.

جفتش: `TrojanServer`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `protocol` | string |  | `"tcp"` | فرمان Trojan را انتخاب می‌کند. نام جایگزین آن `proto` است. |
| `first-payload-timeout-ms` | int |  | `400` | تایم‌اوت بر حسب عدد صحیح میلی‌ثانیه در بازه 0 تا 4,294,967,295؛ صفر انتظار عمدی را غیرفعال می‌کند. |
| `verbose` | bool |  | `false` | ثبت جزئیات بیشترِ تونل را فعال می‌کند. |
| `dns-behaviour` | object |  | Local resolution disabled | کنترل جست‌وجوی محلی، انتخاب آدرس و انتقال DNS؛ بخش رفتار DNS را ببینید. |
| `resolve` | bool | بله |  | بولی اجباری: `true` اجازهٔ جست‌وجوی نام میزبانِ تفکیک‌نشده را می‌دهد و `false`، جست‌وجوی محلی را غیرفعال می‌کند. |
| `mode` | string |  |  | `native` (پیش‌فرض هنگام فعال بودن)، `direct` یا `chain`. |
| `strategy` | object |  |  | یکی از `core-settings`، `accept-dns-returned-order`، `prefer-ipv4`، `prefer-ipv6`، `only-ipv4` یا `only-ipv6`؛ حذف آن اولویت پیش‌فرض آدرس مصرف‌کننده را به کار می‌برد. |
| `servers` | array |  |  | 1–32 نقطهٔ اتصال به‌شکل IP عددی، `IP:port` یا `[IPv6]:port`؛ در `direct`/`chain` الزامی و در `native` غیرمجاز. |
| `dns-next` | node |  |  | نام غیرخالی ورودی DNS، فقط در `chain`. |

### TrojanServer

`TrojanServer` تونل سمت سرورِ پروتکل Trojan در WaterWall است. این گره جریان بایتی Trojan را از گره قبلی تجزیه می‌کند، هش استاندارد SHA224 گذرواژه را احراز هویت می‌کند، مقصد درخواستی TCP یا UDP را استخراج می‌کند و ترافیک پذیرفته‌شده را به گره `next` کانفیگ‌شده می‌فرستد.

جفتش: `TrojanClient`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `password` | string |  |  | یک گذرواژهٔ خام Trojan. |
| `pass` | string |  |  | نام جایگزین `password`. یکی از `password` یا `pass` را استفاده کنید، نه هر دو. |
| `passwords` | array |  |  | چند گذرواژهٔ خام Trojan. |
| `users` | array |  |  | رشته‌های گذرواژه یا اشیایی با `password` یا `pass`. اشیا می‌توانند `username` داشته باشند. |
| `clients` | array |  |  | نام جایگزین `users`. یکی از `users` یا `clients` را استفاده کنید، نه هر دو. |
| `connect` | bool |  | `true` | TCP `CONNECT` در Trojan، فرمان `0x01`، را فعال می‌کند. |
| `udp` | bool |  | `true` | UDP `ASSOCIATE` در Trojan، فرمان `0x03`، را فعال می‌کند. |
| `verbose` | bool |  | `false` | پیام‌های عیب‌یابیِ متمرکز بر احراز هویت را فعال می‌کند. |
| `fallback-node-name` | node |  | not set | شاخهٔ fallback برای کاوش‌های نامعتبرِ احرازنشده. نام‌های جایگزین: `fallback-node`، `fallback`. |
| `fallback-intentional-delay-ms` | int |  | `7` | تأخیر payloadهای upstream ارسالی به fallback. تأخیر غیرصفر از نوسان تصادفیِ کانفیگ‌شده استفاده می‌کند. در `0`، ورودی پذیرفته‌شده همگام عبور می‌کند و حتی زیر Pause نیز تکمیل می‌شود؛ Init شاخه و ورود مجدد، FIFO را حفظ می‌کنند. نباید منفی باشد. |
| `fallback-intentional-delay-jitter-ms` | int |  | `1` | نوسان تصادفی در زمان‌بندی payload تأخیردارِ fallback. وقتی تأخیر `0` باشد نادیده گرفته می‌شود. نباید منفی باشد. |
| `sweep-interval-ms` | int |  | `1000` | تنظیم اختیاری که در حالت پایگاه داده به `UserController` ساخته‌شده در داخل گره فرستاده می‌شود. |

### VlessClient

`VlessClient` پیاده‌سازی سمت کلاینت پروتکل VLESS v0 بدون رمزنگاری در WaterWall است. سرآیند درخواست را با UUID و مقصد تنظیم‌شده می‌نویسد و سپس دادهٔ جریان بایتی TCP یا دیتاگرام‌های UDP را از گره بعدی که با جریان بایتی کار می‌کند عبور می‌دهد.

جفتش: `VlessServer`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `protocol` | string |  | `"tcp"` | انتخاب فرمان VLESS. نام `proto` هم پذیرفته می‌شود. |
| `first-payload-timeout-ms` | int |  | `400` | تایم‌اوت به میلی‌ثانیه صحیح در بازه 0 تا 4,294,967,295؛ صفر انتظار عمدی را غیرفعال می‌کند. |
| `verbose` | bool |  | `false` | جزئیات بیشتری از تونل را ثبت می‌کند. |
| `dns-behaviour` | object |  | Local resolution disabled | کنترل جست‌وجوی محلی، انتخاب آدرس و انتقال DNS؛ بخش رفتار DNS را ببینید. |
| `resolve` | bool | بله |  | بولی اجباری: `true` اجازهٔ جست‌وجوی نام دامنهٔ resolve‌نشده را می‌دهد و `false`، جست‌وجوی محلی را غیرفعال می‌کند. |
| `mode` | string |  |  | `native` (پیش‌فرض هنگام فعال بودن)، `direct` یا `chain`. |
| `strategy` | object |  |  | یکی از `core-settings`، `accept-dns-returned-order`، `prefer-ipv4`، `prefer-ipv6`، `only-ipv4` یا `only-ipv6`؛ حذف آن اولویت پیش‌فرض آدرس مصرف‌کننده را به کار می‌برد. |
| `servers` | array |  |  | ۱ تا ۳۲ نقطهٔ اتصال عددی IP، `IP:port` یا `[IPv6]:port`؛ در `direct` و `chain` اجباری و در `native` ممنوع. |
| `dns-next` | node |  |  | نام غیرخالی ورودی DNS، فقط در حالت `chain`. |

### VlessServer

`VlessServer` تونل سمت سرور VLESS v0 بدون رمزنگاری در WaterWall است. سرآیند درخواست VLESS را از گره قبلی که با جریان بایتی کار می‌کند می‌گیرد و تجزیه می‌کند، UUID خام 16 بایتی را احراز هویت می‌کند، مقصد TCP یا UDP درخواستی را استخراج می‌کند و ترافیک پذیرفته‌شده را به گره `next` کانفیگ‌شده می‌فرستد.

جفتش: `VlessClient`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `uuid` | string |  |  | یک UUID. |
| `id` | string |  |  | نام جایگزین `uuid`. یکی از `uuid` یا `id` را به کار ببرید، نه هر دو. |
| `uuids` | array |  |  | چند UUID. |
| `users` | array |  |  | رشته‌های UUID یا اشیایی با یکی از `uuid`، `id` یا `user-id`. اشیا می‌توانند `username` داشته باشند. |
| `clients` | array |  |  | نام جایگزین `users`. یکی از `users` یا `clients` را به کار ببرید، نه هر دو. |
| `connect` | bool |  | `true` | فرمان TCP پروتکل VLESS با مقدار `0x01` را فعال می‌کند. |
| `udp` | bool |  | `true` | فرمان UDP پروتکل VLESS با مقدار `0x02` را فعال می‌کند. |
| `verbose` | bool |  | `false` | ثبت اطلاعات بیشتر دربارهٔ ردشدن‌ها و عیب‌یابی را فعال می‌کند. |
| `fallback-node-name` | node |  | not set | شاخهٔ fallback برای کاوش‌های نامعتبر و احرازهویت‌نشده. نام‌های جایگزین: `fallback-node` و `fallback`. |
| `fallback-intentional-delay-ms` | int |  | `7` | تأخیر payloadهای upstream ارسالی به fallback. تأخیر غیرصفر از jitter کانفیگ‌شده استفاده می‌کند. در مقدار `0`، fallback فعال که دستهٔ FIFO قدیمی‌تر یا تخلیهٔ زمان‌بندی‌شده ندارد، داده را در همان فراخوانی عبور می‌دهد؛ بایت‌هایی که مستقل نگه‌داری شده‌اند به ترتیب FIFO باقی می‌مانند و تخلیهٔ زمان‌بندی‌شدهٔ آن‌ها در موعد مقرر، بدون انتظار برای Resume، اجرا می‌شود. |
| `fallback-intentional-delay-jitter-ms` | int |  | `1` | نوسان تصادفی پیرامون زمان‌بندی payload تأخیردار fallback. وقتی تأخیر `0` باشد نادیده گرفته می‌شود. |

### VmessClient

`VmessClient` درخواست‌های جدید VMess AEAD را با یک UUID یا شناسهٔ رشته‌ای کوتاهِ کانفیگ‌شده ارسال می‌کند. این گره جریان‌های TCP یا دیتاگرام‌های UDP با مقصد ثابت را روی یک بستر انتقالِ جریان بایتی حمل می‌کند. امنیت پیش‌فرض بدنه `aes-128-gcm` است. مقصدهای IPv4، IPv6 و دامنه پشتیبانی می‌شوند.

جفتش: `VmessServer`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `uuid` | string |  | Required | UUID هگزادسیمال با خط تیره یا فشرده، یا یک رشتهٔ دقیق UTF-8 با طول 1..30 بایت که با فضای نام nil به UUIDv5 نگاشت می‌شود. |
| `id` | string |  | Required | UUID هگزادسیمال با خط تیره یا فشرده، یا یک رشتهٔ دقیق UTF-8 با طول 1..30 بایت که با فضای نام nil به UUIDv5 نگاشت می‌شود. |
| `user-id` | string |  | Required | UUID هگزادسیمال با خط تیره یا فشرده، یا یک رشتهٔ دقیق UTF-8 با طول 1..30 بایت که با فضای نام nil به UUIDv5 نگاشت می‌شود. |
| `target-address` | string |  | Required | میزبان/IP صریح، `dest_context->address` یا `line->dest_ctx->address`. دامنه‌ها شامل 1..255 بایت غیر NUL هستند. |
| `address` | string |  | Required | میزبان/IP صریح، `dest_context->address` یا `line->dest_ctx->address`. دامنه‌ها شامل 1..255 بایت غیر NUL هستند. |
| `target` | string |  | Required | میزبان/IP صریح، `dest_context->address` یا `line->dest_ctx->address`. دامنه‌ها شامل 1..255 بایت غیر NUL هستند. |
| `port` | int |  | Required | عدد صحیح 1..65535، `dest_context->port` یا `line->dest_ctx->port`. |
| `protocol` | string |  | `tcp` | `tcp`/`connect`، `udp`/`udp-associate`، `dest_context->protocol` یا `line->dest_ctx->protocol`. |
| `proto` | any |  | `tcp` | `tcp`/`connect`، `udp`/`udp-associate`، `dest_context->protocol` یا `line->dest_ctx->protocol`. |
| `dns-behaviour` | object |  | Local resolution disabled | جست‌وجوی محلی، انتخاب آدرس و بستر انتقال DNS؛ بخش رفتار DNS را در ادامه ببینید. |
| `first-payload-timeout-ms` | int |  | `400` | عدد صحیح 0..4294967295؛ صفر، درخواستِ بدون داده را پس از بازگشت `Init` گره بعدی روی line زنده و به‌محض اجازهٔ کنترل جریان ارسال می‌کند. |
| `security` | any |  | `aes-128-gcm` | `aes-128-gcm`، `chacha20-poly1305`، `auto`، `none` یا `zero`. |
| `chunk-masking` | any |  | Mode-dependent | بولی؛ به‌جز در `zero` برابر true است. |
| `global-padding` | any |  | Mode-dependent | بولی؛ برای حالت‌های رمزنگاری‌شده true و برای `none` و `zero` برابر false است. |
| `authenticated-length` | bool |  | `false` | بولی؛ فقط برای حالت‌های رمزنگاری‌شده. |
| `encrypted-counter-policy` | any |  | `wrap` | `wrap` یا `strict`؛ سیاست محلی برای هر جهت رمزنگاری‌شده. |
| `send-termination` | bool |  | `true` | بولی؛ هنگام بسته‌شدن محلی، رکورد قاب‌بندی‌شدهٔ خالی و اختیاریِ پایانی را ارسال می‌کند. |
| `packet-encoding` | any |  | `none` | `none` یا `packetaddr`؛ packetaddr فقط برای UDP اعمال می‌شود. |
| `verbose` | bool |  | `false` | پیام‌های عیب‌یابی دارای کد علت، با نمونه‌برداری حداکثر یک‌بار در ثانیه برای هر گره، بدون اطلاعات احراز هویت، کلیدها یا متن آشکار. |
| `resolve` | bool | بله |  | مقدار بولی الزامی: `true` اجازهٔ جست‌وجوی نام‌های میزبان تفکیک‌نشده را می‌دهد؛ `false` جست‌وجوی محلی را غیرفعال می‌کند. |
| `mode` | string |  |  | `native` (پیش‌فرض هنگام فعال بودن)، `direct` یا `chain`. |
| `strategy` | object |  |  | `core-settings`، `accept-dns-returned-order`، `prefer-ipv4`، `prefer-ipv6`، `only-ipv4` یا `only-ipv6`؛ با حذف آن، اولویت پیش‌فرض آدرسِ همین مصرف‌کننده استفاده می‌شود. |
| `servers` | array |  |  | 1–32 نقطهٔ اتصال به‌شکل IP عددی، IP:port یا [IPv6]:port؛ برای direct/chain الزامی و برای native غیرمجاز است. |
| `dns-next` | node |  |  | نام غیرخالیِ ورودی DNS، فقط برای chain. |

### VmessServer

`VmessServer` درخواست‌های VMess AEAD را می‌پذیرد، حساب مبتنی بر UUID را احراز هویت می‌کند، ترافیک TCP، UDP با مقصد ثابت یا UDP از نوع packetaddr را رمزگشایی می‌کند و آن را به `next` می‌فرستد. این گره پروتکل سرور را مستقل از بستر انتقالش پیاده‌سازی می‌کند. اگر به بستر انتقال TLS یا WebSocket نیاز دارید، `TlsServer` یا `HttpServer` را پیش از آن قرار دهید.

جفتش: `VmessClient`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `uuid` | string |  | None | یک UUID یا شناسهٔ کوتاه محلی؛ یک نام جایگزین را انتخاب کنید. |
| `id` | string |  | None | یک UUID یا شناسهٔ کوتاه محلی؛ یک نام جایگزین را انتخاب کنید. |
| `user-id` | string |  | None | یک UUID یا شناسهٔ کوتاه محلی؛ یک نام جایگزین را انتخاب کنید. |
| `uuids` | array |  | None | آرایه‌ای از رشته‌های UUID/شناسهٔ کوتاه محلی یا اشیای کاربر. |
| `users` | array |  | None | آرایه‌ای از رشته‌های UUID/شناسهٔ کوتاه محلی یا اشیای کاربر؛ یکی از دو نام را به کار ببرید. |
| `clients` | array |  | None | آرایه‌ای از رشته‌های UUID/شناسهٔ کوتاه محلی یا اشیای کاربر؛ یکی از دو نام را به کار ببرید. |
| `auth-client-node-name` | node |  | None | وابستگی به AuthenticationClient؛ استفاده از هرگونه تنظیم کاربران محلی را منع می‌کند. |
| `connect` | bool |  | `true` | اجازهٔ درخواست‌های TCP. |
| `udp` | bool |  | `true` | اجازهٔ درخواست‌های UDP قاب‌بندی‌شده. دست‌کم یک فرمان درخواست باید فعال باشد. |
| `handshake-timeout-ms` | int |  | `10000` | تایم‌اوت مطلق handshake درخواست؛ بایت‌های ورودی آن را تمدید نمی‌کنند. |
| `auth-max-pending` | int |  | `4096` | حداکثر کارهای احراز هویت در انتظار برای این گره. |
| `auth-pending-max-bytes` | int |  | `67108864` | بودجهٔ مشترک بایت‌های منطقی ورودیِ احراز هویت در انتظار. |
| `auth-cache-max-bytes` | int |  | `67108864` | بودجهٔ ذخیره‌سازی اطلاعات احراز هویت/حافظهٔ نهان احراز هویت بر حسب بایت. |
| `replay-max-entries` | int |  | `262144` | حداکثر ورودی‌های زنده در هریک از جدول‌های replay مربوط به AuthID و سشنِ گره. |
| `fallback-node-name` | node |  | None | شاخهٔ اختیاری برای ترافیک احرازنشدهٔ واجد شرایط. |
| `fallback-intentional-delay-ms` | int |  | `7` | تأخیر پیش از بازپخش به fallback؛ `0` تأخیر عمدی را غیرفعال می‌کند. |
| `fallback-intentional-delay-jitter-ms` | int |  | `1` | نوسان تصادفیِ اضافی در تأخیر fallback؛ اگر تأخیر صفر باشد نادیده گرفته می‌شود. |
| `encrypted-counter-policy` | any |  | `wrap` | `wrap` یا `strict` که مستقل در هر جهت رمزنگاری‌شده اعمال می‌شود. |
| `allowed-security` | any |  | All four modes | آرایهٔ غیرخالی و بدون تکرار از `aes-128-gcm`، `chacha20-poly1305`، `none` و `zero`. کانفیگ فقط UDP با تنها حالت zero باعث شکست ساخت می‌شود. |
| `send-termination` | bool |  | `true` | ارسال EOF قاب‌بندی‌شدهٔ خروجیِ اختیاری به سمت بازِ مسیر روی سیم. |
| `packetaddr` | bool |  | `true` | پذیرش UDP احرازشدهٔ packetaddr؛ `udp: false` همهٔ شکل‌های UDP را رد می‌کند. |
| `packetaddr-max-destinations` | int |  | `64` | عدد صحیح `1..1024`؛ حداکثر backendهای زنده برای هر حامل packetaddr. |
| `verbose` | bool |  | `false` | پیام‌های عیب‌یابی دارای کد علت، محدود به یک پیام در ثانیه برای هر گره، بدون اطلاعات احراز هویت یا برچسب مقصد. |

### WireGuardClient

`WireGuardClient` بسته‌های IP داخلی را از `prev` می‌گیرد و از سمت `next` با یک همتای سرور که در کانفیگ مشخص شده است، دیتاگرام‌های رمزگذاری‌شدهٔ WireGuard ردوبدل می‌کند. بسته‌های برگشتی پس از رمزگشایی به سمت `prev` می‌روند.

جفتش: `WireGuardServer`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `privatekey` | string | بله |  | کلید خصوصی WireGuard کلاینت. |
| `peers` | array | بله |  | آرایه‌ای با دقیقاً یک شیء همتا. |
| `mtu` | int |  |  | سقف افزودن بایت‌های پُرکننده به بستهٔ IP داخلی، بر حسب طول بسته. عدد صحیح از ۶۸ تا ۶۵۵۳۵ بایت. مقدار پیش‌فرض، کوچک‌ترِ دو مقدار `misc.mtu` و ۱۴۲۰ است. |

### WireGuardServer

/ / `packet` / `connection` / / --- / --- / --- / / کاربرد / تحویل بسته‌های IP داخلی به رابط TUN یا گره دیگری در لایهٔ ۳. / باز کردن اتصال‌های TCP و سشن‌های UDP خروجی برای حساب‌های احراز هویت‌شده. / / کانفیگ همتا / یک یا چند همتای ثابت با محدوده‌های مجاز بدون هم‌پوشانی. کلید از پیش مشترک اختیاری است. / حساب‌ها از یک گره نام‌دار `AuthenticationClient` تأمین می‌شوند. همتای ثابت و کلید از پیش مشترک پذیرفته نمی‌شوند. / / ترافیک داخلی / بسته‌های خام IP. نمونه از IPv4 همراه با `TunDevice` استفاده می‌کند. / TCP و UDP روی IPv4 بدون قطعه‌قطعه‌شدن. IPv6، ‏ICMP و سرهم‌کردن قطعه‌ها پشتیبانی نمی‌شوند. / / شبکهٔ میزبان / در صورت استفاده از رابط TUN، مسیرها، انتقال بسته‌ها و NAT لازم را سیستم‌عامل مدیریت می‌کند. / گره خروجی برای هر جریان سوکت باز می‌کند. این مسیر در سمت سرور به TUN یا NAT نیاز ندارد. /

جفتش: `WireGuardClient`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `mode` | string | بله |  | هر دو — الزامی است. مقدار `"packet"` یا `"connection"` را انتخاب کنید. |
| `privatekey` | string | بله |  | هر دو — کلید خصوصی محلی WireGuard، الزامی. |
| `peers` | array | بله |  | بسته — آرایهٔ الزامی شامل دست‌کم یک همتای ثابت. در حالت اتصال آن را حذف کنید. |
| `auth-client-node-name` | node | بله |  | اتصال — نام الزامی گره `AuthenticationClient`. در حالت بسته آن را حذف کنید. |
| `max-unauthenticated-ingress` | any |  |  | هر دو — سقف مسیرهای ورودی UDP در انتظار احراز هویت همتا. از ۱ تا ۲۱۴۷۴۸۳۶۴۷، با مقدار پیش‌فرض ۱۰۲۴. |
| `max-pending-rekey-bytes` | int |  |  | هر دو — سقف مجموع حافظهٔ بسته‌های منتظر کلید تازه، بر حسب بایت. از ۰ تا ۴۲۹۴۹۶۷۲۹۵، با مقدار پیش‌فرض ۴۱۹۴۳۰۴ (۴ مِبی‌بایت). مقدار صفر نگه‌داری بسته را غیرفعال می‌کند. |
| `udp-idle-timeout-ms` | int |  |  | اتصال — تایم‌اوت بیکاری سشن UDP داخلی. محدودهٔ ۱ تا ۴۲۹۴۹۶۷۲۹۵ میلی‌ثانیه، با پیش‌فرض ۳۰۰۰۰۰ میلی‌ثانیه. |
| `mtu` | int |  |  | هر دو — سقف افزودن بایت‌های پُرکننده به بستهٔ IP داخلی، بر حسب طول بسته. عدد صحیح از ۶۸ تا ۶۵۵۳۵ بایت. مقدار پیش‌فرض، کوچک‌ترِ دو مقدار `misc.mtu` و ۱۴۲۰ است. |
| `max-pending-bytes` | int |  |  | اتصال — به تنظیمات PacketsToConnection رجوع کنید. |

## routing


### DomainResolver

`DomainResolver` نام دامنهٔ مقصد برنامه را به IP تبدیل می‌کند و سپس اتصال را به گره بعدی می‌فرستد. با انتخاب `native`، `direct` یا `chain` مشخص می‌کنید درخواست‌های DNS همین resolver از چه مسیری ارسال شوند.

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `resolve` | bool |  | `true` | فعال بودن lookup؛ false بدون lookup عبور می‌کند و فیلدهای دیگر سیاست DNS را رد می‌کند. |
| `mode` | string |  | `native` | یکی از `native`، `direct` یا `chain`. |
| `strategy` | object |  | `core-settings` | روش انتخاب آدرس از نتیجه‌های DNS. |
| `verbose` | bool |  | `false` | ثبت آغاز lookup در سطح debug مربوط به DNS؛ آدرس منتخب از logger عادی DNS استفاده می‌کند. |
| `servers` | array | بله | — | در `direct` و `chain` اجباری و در `native` ممنوع. |
| `dns-next` | node |  | Node `next` in `chain` | نام غیرخالی و اختیاری برای تغییر ورودی DNS در `chain`؛ در دو حالت دیگر ممنوع. |

### HintConnectionIN

برای `type` دقیقاً مقدار `HintConnectionIN` را بگذارید و یک `name` یکتا برای نود انتخاب کنید. این نشانگر باید سر زنجیره باشد، پس هیچ نود دیگری نباید به آن اشاره کند. `next` آن باید نام نود موجودی باشد که لایهٔ مورد نیاز را می‌پذیرد. جایگاه آن در آرایهٔ `nodes` اهمیتی ندارد. `settings` را ننویسید یا یک شیء خالی بدهید. نشانگر سر زنجیره برای خط‌های اتصال لایهٔ ۴؛ فقط برای بررسی ساختار زنجیره است و خودش ترافیکی نمی‌سازد.

### HintPacketIN

برای `type` دقیقاً مقدار `HintPacketIN` را بگذارید و یک `name` یکتا برای نود انتخاب کنید. این نشانگر باید سر زنجیره باشد، پس هیچ نود دیگری نباید به آن اشاره کند. `next` آن باید نام نود موجودی باشد که لایهٔ مورد نیاز را می‌پذیرد. جایگاه آن در آرایهٔ `nodes` اهمیتی ندارد. `settings` را ننویسید یا یک شیء خالی بدهید. نشانگر سر زنجیره برای بسته‌های لایهٔ ۳؛ فقط برای بررسی ساختار زنجیره است و خودش ترافیکی نمی‌سازد.

### Router

`Router` node‌ای مبتنی بر rule برای تقسیم connection‌ها میان شاخه‌های مختلف WaterWall است. این node در میانه chain قرار می‌گیرد، ruleها را به‌ترتیب بررسی می‌کند و هر connection از نوع TCP یا UDP را به یک شاخه می‌فرستد. اولین rule مطابق، مسیر را انتخاب می‌کند؛ اگر هیچ ruleای مطابق نباشد، connection به `next` می‌رود. بعضی ruleها از اطلاعات موجود هنگام ورود connection استفاده می‌کنند؛ بعضی دیگر پیش از انتخاب شاخه، نخستین بایت‌های دادهٔ برنامه را بررسی می‌کنند.

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `rules` | array |  | unset | فهرست مرتب rule‌ها. نبودن این گزینه یعنی تمام ترافیک به `next` می‌رود؛ آرایه خالی معتبر نیست. |
| `sniffing` | array |  | unset | mode‌های domain sniffing. مقدارهای مجاز: `"http1"`، `"http2"`، `"http"`، `"tls"`، `"quic"` و `"http3"`. |
| `sniff-even-if-domain-is-already-provided` | bool |  | `false` | وقتی `false` باشد، Router برای مقصدهایی که از قبل `dest_ctx.domain` دارند، Host/:authority/SNI domain sniffing را اجرا نمی‌کند. اگر `true` باشد، domain sniff شده می‌تواند domain موجود را جایگزین کند. |
| `dns-behaviour` | object |  | Resolution disabled | تنظیم اختیاری resolve کردن DNS پیش از مسیریابی. وقتی مقصد یک نام میزبان حل‌نشده است و ruleها به IP آن نیاز دارند، کاربرد دارد. |
| `geoip-db-path` | string | بله | unset | وقتی لازم است که یک قانون در `source-ips` یا `destination-ip` از `geoip:<cc>` یا `!geoip:<cc>` استفاده کند، حتی اگر همهٔ عبارت‌ها منفی باشند. |
| `geosite-db-path` | string | بله | unset | فقط وقتی لازم است که یک قانون در `destination-domain` از `geosite:<list>` استفاده کند. |
| `resolve` | bool |  | Required in the object | `true`، resolve در صورت نیاز را فعال می‌کند؛ `false`، lookupهای این Router را غیرفعال می‌کند. |
| `mode` | string |  | `native` | یکی از `native`، `direct` یا `chain` که در ادامه توضیح داده شده‌اند. |
| `strategy` | object |  | `core-settings` | استفاده از اولویت آدرس core، یا انتخاب یکی از `accept-dns-returned-order`، `prefer-ipv4`، `prefer-ipv6`، `only-ipv4` یا `only-ipv6`. این فیلد مسیر انتقال DNS را انتخاب نمی‌کند. |
| `servers` | array | بله | Unset | برای `direct` و `chain` اجباری و برای `native` ممنوع است. ۱ تا ۳۲ مقصد عددی با قالب IP، IP:port یا [IPv6]:port می‌پذیرد. port پیش‌فرض ۵۳ است. |
| `dns-next` | node |  | This Router's rules in `chain` mode | نام اختیاری node ورودی یک مسیر جداگانه برای DNS؛ فقط در `chain` مجاز است. برای استفاده از شاخه‌های موجود همین Router، آن را ننویسید. |
| `target` | string |  |  |  |

### SniffRouter

`SniffRouter` برای سناریوهای رایج domain sniffing در لایه ۴ طراحی شده است. این node نخستین upstream payload هر connection را بررسی می‌کند، بر اساس بایت‌های قابل مشاهده تصمیم می‌گیرد و تمام connection را از نخستین route مناسب عبور می‌دهد.

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `routes` | array |  | unset | فهرست route‌ها به ترتیب اولویت. اگر نوشته شود باید آرایه‌ای غیرخالی باشد. |
| `domains` | any | بله |  | بله — الگوهای domain برای تشخیص HTTP/1 Host و TLS SNI. |
| `domain` | string |  |  | نه — alias برای یک domain. با `domains` هم‌زمان استفاده نشود. |
| `detection` | any |  |  | نه — حذف آن یعنی هر دو مقدار `["http1", "tls"]`. |
| `target` | string |  |  | نه — alias برای route `next`. |
| `reverse-secret-length` | int |  | `640` | Private handshake length. Must be in `1..1024`. |
| `reverse-secret` | string |  | unset | XOR secret used to derive the private handshake signature. Must match both peer nodes. |
| `next` | string |  |  |  |

## security


### EncryptionClient

lineهای معمولی می‌توانند جریان بایتی یا دیتاگرام کامل را حمل کنند. برای بسته‌های کامل IPv4 TCP/UDP گزینهٔ `packet-mode: true` را فعال کنید؛ در آن حالت فقط payload لایهٔ انتقال رمز می‌شود و سرآیند شبیه TLS وجود ندارد.

جفتش: `EncryptionServer`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `password` | string | بله |  | راز مشترکی که کلید AEAD از آن ساخته می‌شود. روی مسیرهای معمولی با بیش از یک تکرار KDF، حداکثر باید ۳۲ بایت باشد. باید با `EncryptionServer` یکسان باشد. |
| `packet-mode` | bool |  | `false` | فعال‌کردن رمزنگاری payload بسته‌های کامل IPv4 TCP/UDP. |
| `algorithm` | string |  | `chacha20-poly1305` on normal lines, `xchacha20-poly1305` in packet mode | الگوریتم AEAD. اگر `algorithm` وجود نداشته باشد، `method` نیز به‌عنوان نام مستعار پذیرفته می‌شود. |
| `salt` | string |  | `waterwall-encryption` | مقدار salt ورودی، حداکثر ۳۲ بایت در هر دو حالت. باید با `EncryptionServer` یکسان باشد. |
| `kdf-iterations` | int |  | `12000` | تعداد دورهای KDF. بازه معتبر `1` تا `1000000` است. |
| `max-frame-size` | int |  | `16356` | حداکثر تعداد بایت‌های متن آشکار در هر رکورد رمزنگاری‌شده. باید در بازهٔ `1` تا `16356` باشد. |

### EncryptionServer

lineهای معمولی می‌توانند جریان بایتی یا دیتاگرام کامل را حمل کنند. برای بسته‌های کامل IPv4 TCP/UDP گزینهٔ `packet-mode: true` را فعال کنید؛ در آن حالت فقط payload لایهٔ انتقال رمز می‌شود و سرآیند شبیه TLS وجود ندارد.

جفتش: `EncryptionClient`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `password` | string | بله |  | راز مشترکی که کلید AEAD از آن ساخته می‌شود. روی مسیرهای معمولی با بیش از یک تکرار KDF، حداکثر باید ۳۲ بایت باشد. باید با `EncryptionClient` یکسان باشد. |
| `packet-mode` | bool |  | `false` | فعال‌کردن رمزنگاری payload بسته‌های کامل IPv4 TCP/UDP. |
| `algorithm` | string |  | `chacha20-poly1305` on normal lines, `xchacha20-poly1305` in packet mode | الگوریتم AEAD. اگر `algorithm` وجود نداشته باشد، `method` نیز به‌عنوان نام مستعار پذیرفته می‌شود. |
| `salt` | string |  | `waterwall-encryption` | مقدار salt ورودی، حداکثر ۳۲ بایت در هر دو حالت. باید با `EncryptionClient` یکسان باشد. |
| `kdf-iterations` | int |  | `12000` | تعداد دورهای KDF. بازه معتبر `1` تا `1000000` است. |
| `max-frame-size` | int |  | `16356` | حداکثر تعداد بایت‌های متن آشکار در هر رکورد رمزنگاری‌شده. باید در بازهٔ `1` تا `16356` باشد. |

### ObfuscatorClient

`ObfuscatorClient` پیش از آن‌که ترافیک به سمت transport برود، یک تبدیل برگشت‌پذیر روی payload اعمال می‌کند. در پیاده‌سازی فعلی تنها روش پشتیبانی‌شده XOR است.

جفتش: `ObfuscatorServer`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `method` | string | بله |  | در پیاده‌سازی فعلی باید `"xor"` باشد. |
| `xor_key` | int | بله |  | کلید XOR. مقدار در یک بایت ذخیره می‌شود؛ بنابراین مقادیر خارج از `0..255` به `uint8_t` تبدیل می‌شوند. |
| `skip` | string |  | `"none"` | مشخص می‌کند کدام header‌های ابتدایی packet پیش از XOR دست‌نخورده بمانند. مقدارهای مجاز `"none"`، `"ipv4"` و `"transport"` هستند. |
| `tls_record_header` | bool |  | `false` | یک header پنج‌بایتی شبیه TLS application-data را به payload سمت transport اضافه می‌کند یا از آن برمی‌دارد. |
| `tls_header` | bool |  | unset | نام مستعار قدیمی `tls_record_header` است. همچنان پذیرفته می‌شود، اما یک warning در log ثبت می‌شود. |

### ObfuscatorServer

`ObfuscatorServer` همتای سمت سرور `ObfuscatorClient` است. این دو node باید از تبدیل برگشت‌پذیر، method، key و گزینه‌های header یکسان استفاده کنند.

جفتش: `ObfuscatorClient`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `method` | string | بله |  | باید `"xor"` باشد در پیاده‌سازی فعلی. |
| `xor_key` | int | بله |  | کلید XOR. مقدار در یک بایت ذخیره می‌شود؛ بنابراین مقادیر خارج از `0..255` به `uint8_t` تبدیل می‌شوند. |
| `skip` | string |  | `"none"` | مشخص می‌کند کدام header‌های ابتدایی packet پیش از XOR دست‌نخورده بمانند. مقدارهای مجاز `"none"`، `"ipv4"` و `"transport"` هستند. |
| `tls_record_header` | bool |  | `false` | یک header پنج‌بایتی شبیه TLS application-data را به payload سمت transport اضافه می‌کند یا از آن برمی‌دارد. |
| `tls_header` | bool |  | unset | نام مستعار قدیمی `tls_record_header` است. همچنان پذیرفته می‌شود، اما یک warning در log ثبت می‌شود. |

### RealityClient

`RealityClient` تونل سمت کلاینت Reality v2 است. هر line را با یک دست‌دهی واقعی TLS از طریق `TlsClient` داخلی آغاز می‌کند، مواد کلیدی تازه و مستقل هر جهت را از همان دست‌دهی مشتق می‌کند و سپس کنترل اتصال خامِ برقرارشده را به دست می‌گیرد. در TLS 1.3 ابتدا واگذاری احرازشدهٔ درخواست/تأیید/تأیید نهایی انجام می‌شود؛ TLS 1.2 تحویل‌گرفتن فوری اتصال متناسب با پروفایل را حفظ می‌کند.

جفتش: `RealityServer`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `sni` | string | بله | required | برای `TlsClient` داخلی الزامی است و نام سرور TLS بازدیدکننده را مشخص می‌کند. |
| `password` | string | بله | required | راز مشترک Reality شامل ۱ تا ۳۲ بایت UTF-8؛ باید با سرور یکسان باشد. |
| `verify` | bool |  | `true` | مقدار بولی مربوط به اعتبارسنجی گواهی برای `TlsClient` داخلی. |
| `ech-sni-trick` | string |  | unset | رشته غیرخالی اختیاری که به `TlsClient` داخلی پاس داده می‌شود. |
| `x25519mlkem768` | bool |  | `true` | مقدار بولی برای فعال/غیرفعال کردن گروه ترکیبی TLS در `TlsClient` داخلی. |
| `verbose` | bool |  | `false` | مقدار بولی برای فعال‌کردن گزارش بیشتر از وضعیت داخلی TLS. |
| `algorithm` | string |  | `chacha20-poly1305` | الگوریتم AEAD؛ یکی از `chacha20-poly1305`، `chacha20poly1305`، `aes-gcm`، `aes-256-gcm` یا `aes256gcm`. |
| `method` | string |  | same as `algorithm` | نام جایگزین برای `algorithm`، وقتی `algorithm` وجود نداشته باشد. |
| `salt` | string |  | `waterwall-reality` | نمک برای مشتق‌سازی کلید. مقدار صریح باید شامل ۱ تا ۳۲ بایت UTF-8 باشد و با سرور یکی باشد. |
| `kdf-iterations` | int |  | `12000` | تعداد دورهای مشتق‌سازی کلید به‌صورت عدد صحیح در بازه `1` تا `1000000`؛ عدد اعشاری رد می‌شود. |

### RealityServer

`RealityServer` تونل سمت سرور برای Reality v2 است. هر line ابتدا بازدیدکننده محسوب و به شاخه `destination` فرستاده می‌شود و پیوند رمزنگاری واقعی TLS به‌صورت passive استخراج می‌گردد و سپس رکوردهای کلاینت به سرور با کلیدهای تازهٔ سشن برای هر اتصال آزمایش می‌شوند. TLS 1.3 فقط پس از واگذاری احرازشده request/ack/confirm شاخه بازدیدکننده را می‌بندد و همان line را به `next` محافظت‌شده می‌برد؛ TLS 1.2 صدور مجوز فوری و متناسب با پروفایل فعلی را حفظ می‌کند.

جفتش: `RealityClient`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `destination` | string | بله | required | نام گره مربوط به ترافیک بازدیدکننده. گره باید وجود داشته باشد و نمی‌تواند خود `RealityServer` یا گره مجاز `next` باشد. |
| `password` | string | بله | required | راز مشترک Reality شامل ۱ تا ۳۲ بایت UTF-8؛ باید با کلاینت یکسان باشد. |
| `algorithm` | string |  | `chacha20-poly1305` | الگوریتم AEAD؛ یکی از `chacha20-poly1305`، `chacha20poly1305`، `aes-gcm`، `aes-256-gcm` یا `aes256gcm`. |
| `method` | string |  | same as `algorithm` | نام جایگزین برای `algorithm`، وقتی `algorithm` وجود نداشته باشد. |
| `salt` | string |  | `waterwall-reality` | نمک برای مشتق‌سازی کلید. مقدار صریح باید شامل ۱ تا ۳۲ بایت UTF-8 باشد و با کلاینت یکی باشد. |
| `kdf-iterations` | int |  | `12000` | تعداد دورهای مشتق‌سازی کلید به‌صورت عدد صحیح در بازه `1` تا `1000000`؛ عدد اعشاری رد می‌شود. |
| `sniffing-attempts` | int |  | `8` | تعداد نامزدهای ناموفق Reality به‌صورت عدد صحیح، پس از فرصت مجاز یک رکورد پوششی پیش از درخواست در TLS 1.3؛ با رسیدن به این حد، line برای همیشه ترافیک بازدیدکننده تلقی می‌شود. بازه معتبر `1` تا `1024` است؛ TLS 1.2 این فرصت مجاز را ندارد. |
| `sniffing-counter` | any |  | same as `sniffing-attempts` | نام جایگزین قدیمی با مقدار عدد صحیح در همان بازه، فقط وقتی `sniffing-attempts` وجود نداشته باشد. |
| `tls12-gcm-server-nonce-policy` | any |  | `auto` | سیاست nonce صریح جهت downstream در TLS 1.2 GCM: یکی از `auto`، `sequence`، `counter` یا `random`. |

### StreamFragmenter

`StreamFragmenter` بازه‌های انتخاب‌شده از بایت‌های upstream را با تأخیر می‌فرستد یا نخستین TLS ClientHello را به رکوردهای معتبر handshake تقسیم می‌کند. این گره داخلیِ میانی در لایهٔ 4 قابل کانفیگ است و به‌طور پیش‌فرض با `INCLUDE_STREAM_FRAGMENTER` ساخته می‌شود.

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `mode` | string | بله |  | اجباری؛ دقیقاً `counter` یا `timed`. |
| `count` | any | بله |  | در حالت counter اجباری و در حالت timed ممنوع؛ عدد صحیح `0..4294967295`. |
| `duration-ms` | int | بله |  | در حالت timed اجباری و در حالت counter ممنوع؛ عدد صحیح `0..4294967295` برحسب میلی‌ثانیه. |
| `bypass_chance` | any |  |  | عدد صحیح اختیاری `0..100` با پیش‌فرض `0`. |
| `wait-for-est` | any |  |  | مقدار بولی اختیاری با پیش‌فرض `true`؛ payloadهای upstream را تا زمانی نگه می‌دارد که نخستین `Est` انتقال در جهت downstream به گره قبلی فرستاده شود. |
| `tls-hello-fragment` | any |  |  | مقدار بولی اختیاری با پیش‌فرض `false`؛ برش‌ها را به‌عنوان offsetهای handshake اولیهٔ ClientHello تفسیر و قاب‌بندی رکورد TLS را بازنویسی می‌کند. |
| `tls-hello-timeout-ms` | int |  |  | عدد صحیح اختیاری `1..4294967295` با پیش‌فرض `1000`؛ فقط وقتی حالت TLS فعال است مجاز است. |
| `cuts` | any | بله |  | آرایهٔ اجباری با حداکثر 64 ورودی که هرکدام دقیقاً به شکل `[offset, delay_ms, chance_percent]` هستند. |

### TlsClient

`TlsClient` لایه TLS سمت client در WaterWall است و از نسخه BoringSSL موجود در همین repository استفاده می‌کند. داده cleartext را از گره قبلی می‌گیرد و پس از رمزنگاری به‌شکل TLS record به گره بعدی می‌فرستد. TLS record‌های برگشتی نیز در جهت downstream رمزگشایی می‌شوند و به‌صورت cleartext به گره قبلی برمی‌گردند.

جفتش: `TlsServer`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `sni` | string | بله |  | مقدار server Name Indication در TLS با طول ۱ تا ۲۵۵ byte. |
| `alpns` | array |  | `["h2", "http/1.1"]` | فهرست ترتیبی protocol‌های پیشنهادی ALPN؛ ترتیب JSON عیناً در ClientHello حفظ می‌شود. |
| `verify` | bool |  | `true` | بررسی certificate متعلق به peer را در BoringSSL فعال می‌کند. |
| `x25519mlkem768` | bool |  | `true` | گروه hybrid توافق کلید با نام `X25519MLKEM768` را اعلام می‌کند؛ الگوریتم‌های امضا را تغییر نمی‌دهد. |
| `fragment` | any |  | absent | تنظیمات StreamFragmenter داخلی برای تقسیم و تأخیر بایت‌های TLS خروجی. |
| `tls13-record-shaping` | any |  | absent | تنظیم آزمایشی padding و delay سمت فرستنده برای TLS 1.3. |
| `ech-config-list` | any |  | absent | ECHConfigList با Base64 استاندارد برای ECH واقعی الزامی. |
| `verbose` | bool |  | `false` | جزئیات بیشتری از state مربوط به TLS را log می‌کند. |

### TlsServer

`TlsServer` لایه TLS سمت server در WaterWall است و از OpenSSL استفاده می‌کند. TLS record‌های رمزنگاری‌شده را از گره قبلی می‌گیرد، یک handshake واقعی در سمت server انجام می‌دهد و application data رمزگشایی‌شده را به گره بعدی می‌فرستد. داده cleartext برگشتی نیز دوباره رمزنگاری می‌شود و به‌شکل TLS record به گره قبلی برمی‌گردد.

جفتش: `TlsClient`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `cert-file` | string | بله |  | مسیر فایل PEM certificate سرور. |
| `key-file` | string | بله |  | مسیر فایل PEM private key سرور. |
| `sni` | string |  | not set | تطبیق دقیق SNI بدون حساسیت به بزرگی حروف. SNI نامنطبق یا غایب در صورت تنظیم fallback به آن هدایت می‌شود؛ در غیر این صورت handshake رد می‌شود. |
| `select-alpns` | array |  | `["http/1.1"]` | فهرست انتخاب ALPN به‌ترتیب ترجیح server. |
| `alpns` | array |  | not set | نام قدیمی تنظیم ALPN؛ بهتر است از `select-alpns` استفاده کنید. |
| `min-version` | string |  | `"TLSv1.2"` | حداقل TLS version. |
| `max-version` | string |  | `"TLSv1.3"` | حداکثر TLS version. |
| `ciphers` | string |  | `"HIGH:!aNULL:!MD5"` | OpenSSL cipher string برای TLS 1.2 و قدیمی‌تر. |
| `prefer-server-ciphers` | bool |  | `false` | server cipher preference را فعال می‌کند. |
| `session-timeout` | int |  | `300` | عمر TLS session به ثانیه. |
| `handshake-timeout-ms` | int |  | `60000` | تایم‌اوت قطعی برای کامل شدن TLS handshake؛ مقدار `0` آن را غیرفعال می‌کند. |
| `session-cache` | string |  | `"none"` | حالت session cache. |
| `session-cache-size` | int |  | `20480` | اندازه cache داخلی OpenSSL. |
| `session-tickets` | bool |  | `true` | TLS session ticket‌ها را فعال می‌کند. |
| `fallback-node-name` | node |  | not set | شاخهٔ جایگزین برای ورودی آشکارا غیر TLS یا SNI نامنطبق/غایب در صورت تنظیم `sni`، پیش از قطعی شدن مسیر TLS. نام‌های `fallback-node` و `fallback` هم پذیرفته می‌شوند. |
| `fallback-intentional-delay-ms` | int |  | `7` | تأخیر عمدی برای payload‌های upstream در fallback؛ در delay غیرصفر jitter اعمال می‌شود. در `0`، fallback مقداردهی‌شده که FIFO قدیمی یا drain زمان‌بندی‌شده ندارد حتی هنگام Pause، payload را inline می‌گیرد؛ بایت‌های نگه‌داشته‌شده بدون انتظار برای Resume و به‌ترتیب FIFO تخلیه می‌شوند. |
| `fallback-intentional-delay-jitter-ms` | int |  | `1` | jitter تصادفی برای زمان‌بندی payload‌های fallback؛ اگر delay صفر باشد نادیده گرفته می‌شود. |
| `tls13-record-shaping` | any |  | absent | تنظیم آزمایشی padding و delay سمت فرستنده برای TLS 1.3. |
| `verbose` | bool |  | `false` | جزئیات بیشتری از lifecycle مربوط به TLS را log می‌کند. |
| `value` | string |  |  |  |

## transport


### Bgp4Client

`Bgp4Client` یک تونل جریان بایتی در لایه ۴ است. payload‌های upstream را در فریم‌هایی شبیه BGP قرار می‌دهد و فریم‌های downstream ساخته‌شده توسط `Bgp4Server` را باز می‌کند.

جفتش: `Bgp4Server`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `password` | string |  | — | پذیرفته می‌شود اما نادیده گرفته می‌شود؛ برای رمزنگاری یا احراز هویت کاربردی ندارد. |

### Bgp4Server

`Bgp4Server` همتای سمت سرور `Bgp4Client` است. فریم‌های شبیه BGP را که از سمت کلاینت و در جهت upstream می‌رسند باز می‌کند و payload‌های downstream را در جهت عکس داخل همان نوع فریم قرار می‌دهد.

جفتش: `Bgp4Client`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `password` | string |  | — | پذیرفته می‌شود اما نادیده گرفته می‌شود؛ برای رمزنگاری یا احراز هویت کاربردی ندارد. |

### EnetClient

`EnetClient` هر stream برنامه را به‌شکل یک اتصال اصلی ENet از مسیر UDP عبور می‌دهد. `EnetServer` این اتصال‌ها را می‌پذیرد و برای هر کدام یک stream جدا به سمت مقصد می‌سازد. قالب روی سیم همان ENet 1.3.18 بدون تغییر است: packetهای reliable و مرتب روی یک channel.

جفتش: `EnetServer`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `send-mtu` | int |  | core `misc.mtu` | بودجهٔ packet مبتنی بر IPv4 برای دیتاگرام‌های خروجی، از `604` تا `65535`. بخش MTU ارسال را ببینید. |
| `no-recv-timeout-ms` | int |  | `30000` | بیشینهٔ تایم‌اوت فرمان بی‌پاسخ `T`، از `1` تا `43200000` (۱۲ ساعت). پایان تایم‌اوت در نوبت‌های پردازش پروتکل، مستقل از زمان ارسال مجدد، بررسی می‌شود. |
| `ping-interval-ms` | int |  | `10000` | مدت سکوتی که پس از آن ENet یک ping می‌فرستد، از `1` تا `43200000` (۱۲ ساعت). باید از `no-recv-timeout-ms` کوچک‌تر باشد. |
| `send-buffer-limit` | int |  | `524288` | تعداد بایت‌های پذیرفته‌شده و هنوز تأییدنشده که بالاتر از آن node قبلی Pause می‌شود، از `4096` تا `134217728`. |
| `receive-buffer-limit` | int |  | `1048576` | آستانهٔ پذیرش برای حافظهٔ تخصیص‌یافته به صف دریافت ENet، شامل payload و ساختارهای مدیریتی، از `131072` تا `268435456`. بزرگ‌ترین payload پذیرفتنی یک packet نصف این مقدار است. |
| `carrier-queue-limit` | int |  | `256` | تعداد دیتاگرام‌هایی که یک فراخوانی ENet می‌تواند به node بعدی بدهد، از `1` تا `65535`. |
| `close-drain-timeout-ms` | int |  | `30000` | مدتی که اتصالِ در حال بسته‌شدن برای تأیید بایت‌های باقی‌مانده از سمت مقابل صبر می‌کند، از `1` تا `2147483647`. |
| `incoming-bandwidth` | int |  | `0` | پهنای باند ورودی ENet بر حسب بایت بر ثانیه، از `0` تا `4294967295`. مقدار `0` یعنی نامحدود. |
| `outgoing-bandwidth` | int |  | `0` | پهنای باند خروجی ENet بر حسب بایت بر ثانیه، از `0` تا `4294967295`. مقدار `0` یعنی نامحدود. |

### EnetServer

`EnetServer` اتصال‌های اصلی ENet را که از مسیر UDP می‌رسند می‌پذیرد و برای هر کدام یک stream جدا به سمت node بعدی می‌سازد. این node سمت مقابل `EnetClient` است. قالب روی سیم همان ENet 1.3.18 بدون تغییر است: packetهای reliable و مرتب روی یک channel ردوبدل می‌شوند.

جفتش: `EnetClient`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `send-mtu` | int |  | core `misc.mtu` | بودجهٔ packet مبتنی بر IPv4 برای دیتاگرام‌های خروجی، از `604` تا `65535`. بخش MTU ارسال را ببینید. |
| `no-recv-timeout-ms` | int |  | `30000` | بیشینهٔ تایم‌اوت فرمان بی‌پاسخ `T`، از `1` تا `43200000` (۱۲ ساعت). پایان تایم‌اوت در نوبت‌های پردازش پروتکل، مستقل از زمان ارسال مجدد، بررسی می‌شود. حاملی که اتصالی روی آن پذیرفته نشود پس از `T` Finish می‌شود. |
| `ping-interval-ms` | int |  | `10000` | مدت سکوتی که پس از آن ENet یک ping می‌فرستد، از `1` تا `43200000` (۱۲ ساعت). باید از `no-recv-timeout-ms` کوچک‌تر باشد. |
| `send-buffer-limit` | int |  | `524288` | تعداد بایت‌های پذیرفته‌شده و هنوز تأییدنشده که بالاتر از آن node بعدی Pause می‌شود، از `4096` تا `134217728`. |
| `receive-buffer-limit` | int |  | `1048576` | آستانهٔ پذیرش برای حافظهٔ تخصیص‌یافته به صف دریافت ENet، شامل payload و ساختارهای مدیریتی، از `131072` تا `268435456`. بزرگ‌ترین payload پذیرفتنی یک packet نصف این مقدار است. |
| `carrier-queue-limit` | int |  | `256` | تعداد دیتاگرام‌هایی که یک فراخوانی ENet می‌تواند به node قبلی بدهد، از `1` تا `65535`. |
| `close-drain-timeout-ms` | int |  | `30000` | مدتی که اتصالِ در حال بسته‌شدن برای تأیید بایت‌های باقی‌مانده از سمت مقابل صبر می‌کند، از `1` تا `2147483647`. |
| `incoming-bandwidth` | int |  | `0` | پهنای باند ورودی ENet بر حسب بایت بر ثانیه، از `0` تا `4294967295`. مقدار `0` یعنی نامحدود. |
| `outgoing-bandwidth` | int |  | `0` | پهنای باند خروجی ENet بر حسب بایت بر ثانیه، از `0` تا `4294967295`. مقدار `0` یعنی نامحدود. |

### GnsClient

- پیش از `GnsClient`: هر nodeای که byte stream تولید می‌کند، مثل `TcpListener` یا یک node پروتکل proxy. - پس از `GnsClient`: مسیری که مرز دیتاگرام را نگه می‌دارد. در عمل یعنی `UdpConnector`، مستقیم یا پشت تونل‌هایی که دیتاگرام را بدون تغییر عبور می‌دهند. - هر stream ورودی، خط حامل خودش را به سمت `next` و اتصال GNS خودش را می‌گیرد. streamها اتصال مشترک ندارند. - سمت مقابل `GnsServer` است، یا هر برنامهٔ GameNetworkingSockets که با `CreateListenSocketIP` گوش کند، با پیش‌فرض‌های کتابخانه کار کند و پیام‌های reliable رد و بدل کند.

جفتش: `GnsServer`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `send-mtu` | int |  | core `misc.mtu` | بودجهٔ packet مبتنی بر IPv4 برای دیتاگرام‌های دادهٔ خروجی، از `228` تا `65535`. بخش MTU ارسال را ببینید. |
| `send-rate` | int |  | `262144` | تعداد بایتی که یک اتصال در هر ثانیه می‌فرستد، از `1024` تا `104857600`. بخش نرخ ارسال را ببینید. |
| `no-recv-timeout-ms` | int |  | `30000` | تایم‌اوت زنده‌بودن `T`، از `1` تا `2147483647`. تایم‌اوت دریافت GNS و حداکثر انتظار برای پیشرفت در تأیید داده‌های معوق را تعیین می‌کند. |
| `timeout-initial-ms` | int |  | `10000` | مدتی که تلاش برای اتصال می‌تواند طول بکشد، از `1` تا `2147483647`. |
| `send-buffer-limit` | int |  | `524288` | تعداد بایت‌های پذیرفته‌شده و هنوز تأییدنشده که بالاتر از آن node قبلی Pause می‌شود، از `4096` تا `134217728`. مقدار بالاتر از نصف پنجرهٔ packet در GNS، که با `send-mtu` برابر `1328` یا بیشتر ۹٬۶۰۰٬۰۰۰ بایت است، با یک هشدار به همان مقدار کم می‌شود. |
| `receive-buffer-limit` | int |  | `1048576` | حدِ دادهٔ دریافتی‌ای که پشت یک packet گم‌شده منتظر می‌ماند، از `131072` تا `268435456`. بزرگ‌ترین پیام پذیرفتنی GNS نصف این مقدار است. |
| `carrier-queue-limit` | int |  | `256` | تعداد دیتاگرام‌هایی که می‌توانند منتظر node بعدی بمانند، از `1` تا `65535`. |
| `close-drain-timeout-ms` | int |  | `30000` | مدتی که اتصالِ در حال بسته‌شدن برای تأیید بایت‌های باقی‌مانده از سمت مقابل صبر می‌کند، از `1` تا `2147483647`. |

### GnsServer

- پیش از `GnsServer`: مسیری که مرز دیتاگرام را نگه می‌دارد و به هر طرفِ راه‌دور خط خودش را می‌دهد. در عمل یعنی `UdpListener`، مستقیم یا پشت تونل‌هایی که دیتاگرام را بدون تغییر عبور می‌دهند. - پس از `GnsServer`: هر nodeای که byte stream مصرف می‌کند، مثل `TcpConnector` یا یک node پروتکل proxy. - هر خط حامل حداکثر یک اتصال GNS دارد. خط stream به سمت `next` وقتی ساخته می‌شود که GNS اتصال را پذیرفته باشد، نه با رسیدن اولین دیتاگرام. این خط نشانی‌های مبدأ و مقصد حامل را دارد و به‌عنوان stream علامت می‌خورد. - سمت مقابل `GnsClient` است، یا هر برنامهٔ GameNetworkingSockets که با `ConnectByIPAddress` وصل شود، با پیش‌فرض‌های کتابخانه کار کند و پیام‌های reliable رد و بدل کند.

جفتش: `GnsClient`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `send-mtu` | int |  | core `misc.mtu` | بودجهٔ packet مبتنی بر IPv4 برای دیتاگرام‌های دادهٔ خروجی، از `228` تا `65535`. بخش MTU ارسال را ببینید. |
| `send-rate` | int |  | `262144` | تعداد بایتی که یک اتصال در هر ثانیه می‌فرستد، از `1024` تا `104857600`. بخش نرخ ارسال را ببینید. |
| `no-recv-timeout-ms` | int |  | `30000` | تایم‌اوت زنده‌بودن `T`، از `1` تا `2147483647`. تایم‌اوت دریافت GNS و حداکثر انتظار برای پیشرفت در تأیید داده‌های معوق را تعیین می‌کند. |
| `timeout-initial-ms` | int |  | `10000` | مدتی که یک حامل می‌تواند منتظر اتصالِ پذیرفته‌شده بماند، از `1` تا `2147483647`. حاملِ بدون اتصال پس از آن Finish می‌شود. |
| `send-buffer-limit` | int |  | `524288` | تعداد بایت‌های پذیرفته‌شده و هنوز تأییدنشده که بالاتر از آن node بعدی Pause می‌شود، از `4096` تا `134217728`. مقدار بالاتر از نصف پنجرهٔ packet در GNS، که با `send-mtu` برابر `1328` یا بیشتر ۹٬۶۰۰٬۰۰۰ بایت است، با یک هشدار به همان مقدار کم می‌شود. |
| `receive-buffer-limit` | int |  | `1048576` | حدِ دادهٔ دریافتی‌ای که پشت یک packet گم‌شده منتظر می‌ماند، از `131072` تا `268435456`. بزرگ‌ترین پیام پذیرفتنی GNS نصف این مقدار است. |
| `carrier-queue-limit` | int |  | `256` | تعداد دیتاگرام‌هایی که می‌توانند منتظر node قبلی بمانند، از `1` تا `65535`. |
| `close-drain-timeout-ms` | int |  | `30000` | مدتی که اتصالِ در حال بسته‌شدن برای تأیید بایت‌های باقی‌مانده از سمت مقابل صبر می‌کند، از `1` تا `2147483647`. |

### HalfDuplexClient

`HalfDuplexClient` یک line عادی دوطرفه را از گره قبلی می‌گیرد و آن را به دو line خروجی جداگانه از طریق `next` مشترک یا مسیرهای نام‌گذاری‌شدهٔ upload و download تبدیل می‌کند:

جفتش: `HalfDuplexServer`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `upload` | string |  |  | نام گره ورودی مسیر آپلود؛ همراه `download` الزامی است. |
| `download` | string |  |  | نام گره ورودی مسیر دانلود؛ همراه `upload` الزامی است. |

### HalfDuplexServer

`HalfDuplexServer` بخش سرور `HalfDuplexClient` است. دو half-connection ورودی را می‌گیرد، با intro داخلی ارسالی کلاینت آن‌ها را به هم متصل می‌کند و یک line منطقی عادی به سمت `next` می‌سازد.

جفتش: `HalfDuplexClient`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `pair` | string |  |  | نام اختیاری یک `HalfDuplexServer` اصلی در همان کانفیگ. |

### HeaderClient

`HeaderClient` در ابتدای نخستین payloadِ upstream هر line عادی در لایه ۴، یک header یک‌باره قرار می‌دهد.

جفتش: `HeaderServer`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `data` | any | بله |  | فرمت header و داده‌ای که در نخستین payloadِ upstream encode می‌شود. |
| `frontend-ipv4` | string | بله |  | اگر `data` برابر `"proxy-protocol"`، `"proxy-protocol-v1"` یا `"proxy-protocol-v2"` باشد، اجباری است. مقدار باید IPv4 مربوط به frontend‌ای باشد که کلاینت‌ها به آن متصل می‌شوند. |

### HeaderServer

`HeaderServer` در سمت سرور، header‌های کوچکِ metadata اتصال را می‌خواند. این گره چهار کار مختلف انجام می‌دهد:

جفتش: `HeaderClient`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `override` | any | بله |  | مشخص می‌کند کدام فیلد جایگزین شود و، در صورت وجود، کدام header خوانده شود. |

### HttpClient

`HttpClient` node‌ای از نوع stream است که payloadِ WaterWall را در درخواست HTTP سمت کلاینت قرار می‌دهد. در مسیر رفت، داده را با HTTP فریم‌بندی می‌کند و در مسیر برگشت این فریم‌بندی را از پاسخ برمی‌دارد تا گره قبلی فقط body پاسخ را بگیرد.

جفتش: `HttpServer`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `host` | string | بله |  | اجباری. در HTTP/1.1 به‌عنوان `Host` و در HTTP/2 به‌عنوان `:authority` استفاده می‌شود. |
| `http-version` | any |  | HTTP/2 | حالت پروتکل؛ مقدارهای عددی و نام‌های مستعار متنی را می‌پذیرد. |
| `path` | string |  | `/` | مسیر درخواست. |
| `scheme` | string |  | `https` | فقط metadata مربوط به HTTP است و TLS را فعال نمی‌کند. |
| `port` | int |  | `443` for `https`, otherwise `80` | پورت داخل metadata HTTP. |
| `method` | string |  | `POST` | متد درخواست برای انتقال HTTP غیر WebSocket. |
| `user-agent` | string |  | `WaterWall/1.x` | مقدار headerِ User-Agent. |
| `headers` | object |  | none | header‌های اضافه برای درخواست. مقدارها باید string باشند. |
| `content-type` | string |  | none | اگر در جدول داخلی WaterWall مطابقتی پیدا شود، مقدار Content-Type داخلی متناظر را می‌فرستد. |
| `upgrade` | bool |  | `true` only when `http-version` is `both` | در صورت امکان، کار را با درخواست upgrade در HTTP/1.1 آغاز می‌کند. |
| `upgrade-protocol` | string |  | `h2c` | توکن ارتقای HTTP/1.1. توکن‌هایی غیر از `h2c` پس از پاسخ `101` به فوروارد خام بایت‌ها تغییر می‌کنند. |
| `upgrade-request-headers` | any |  | none | header‌های اضافه مخصوص درخواست ارتقا. |
| `upgrade-response-headers` | any | بله | none | header‌هایی که باید در پاسخ `101` وجود داشته باشند. |
| `websocket` | bool |  | `false` | پس از handshake، payload‌ها را در فریم‌های WebSocket جابه‌جا می‌کند. |
| `websocket-origin` | string |  | none | مقدار اختیاری `Origin`. |
| `websocket-subprotocol` | string |  | none | subprotocol اختیاری. |
| `websocket-extensions` | string |  | none | header مربوط به extension را می‌فرستد. اگر peer یک extension را negotiate کند، اتصال رد می‌شود. |
| `http1-mode` | any |  | `single` | شکل HTTP/1.1: مقدار `single` یا `split`. گزینهٔ بولی قدیمی `http1-split` هم پذیرفته می‌شود. |
| `split` | any |  | defaults described below | تنظیمات حالت split در HTTP/1.1. |
| `close-drain-timeout-ms` | int |  | `30000` | تایم‌اوت ثابت تخلیهٔ upload در HTTP/2 پس از Finish برنامه، شامل انتظار handshake مربوط به h2c و WebSocket روی HTTP/2. عدد صحیح از `1` تا `86400000`؛ پیشرفت ارسال تایم‌اوت را تمدید نمی‌کند. |
| `stay-alive` | bool |  | `false` | مقدار بولی. پس از `Finish` برنامه و تحویل موفق `END_STREAM` پایانی، سشن برقرارشدهٔ HTTP/2 را باز نگه می‌دارد. |
| `verbose` | bool |  | `false` | لاگ بیشتر برای handshake، انتخاب پروتکل و فریم‌بندی. |
| `http1-split` | bool |  |  |  |
| `token` | string |  |  |  |
| `id-placement` | string |  |  |  |
| `direction-placement` | string |  |  |  |
| `token-placement` | string |  |  |  |
| `cache-bypass` | bool |  |  |  |

### HttpServer

`HttpServer` بخش سرور `HttpClient` است. درخواست ورودی HTTP را تجزیه می‌کند، فریم‌بندی HTTP را برمی‌دارد و فقط body درخواست را به گره بعدی می‌دهد. در مسیر برگشت نیز payload دریافتی از گره بعدی را به body پاسخ تبدیل می‌کند.

جفتش: `HttpClient`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `http-version` | any | بله | `both` |  |
| `upgrade` | bool | بله | `true` when `http-version` is `both` |  |
| `path` | string | بله | `/` |  |
| `method` | string | بله | `POST` |  |
| `status` | int | بله | `200` |  |
| `websocket` | bool | بله | `false` |  |
| `http1-mode` | any | بله | `single` |  |
| `host` | string |  | none | host مورد انتظار. اگر تنظیم شود، مقدار ناسازگار رد خواهد شد. |
| `headers` | object |  | none | header‌های اضافه پاسخ. مقدارها باید string باشند. |
| `content-type` | string |  | none | اگر در جدول داخلی WaterWall مطابقتی پیدا شود، مقدار Content-Type داخلی متناظر را می‌فرستد. |
| `no-split-upload-buffering-limit` | bool |  | `false` | گزینه مخصوص تست برای برداشتن سقف buffer سمت upload پیش از متصل شدن download. |
| `upgrade-protocol` | string |  | `h2c` | توکن ارتقای HTTP/1.1. توکن‌هایی غیر از `h2c` پس از پاسخ `101` به فوروارد خام بایت‌ها تغییر می‌کنند. |
| `upgrade-request-headers` | any | بله | none | header‌هایی که باید در درخواست ارتقا وجود داشته باشند. |
| `upgrade-response-headers` | any |  | none | header‌های اضافه برای پاسخ `101 Switching Protocols`. |
| `websocket-origin` | string |  | none | مقدار مورد انتظار `Origin`. |
| `websocket-subprotocol` | string |  | none | subprotocol مورد انتظار که در پاسخ تکرار می‌شود. |
| `split` | any |  | defaults described below | تنظیمات جفت کردن دو درخواست در حالت split در HTTP/1.1. |
| `close-drain-timeout-ms` | int |  | `30000` | تایم‌اوت ثابت تخلیهٔ پاسخ HTTP/2 پس از Finish از backend، بر حسب میلی‌ثانیه. عدد صحیح از `1` تا `86400000`. |
| `verbose` | bool |  | `false` | لاگ بیشتر برای تشخیص پروتکل، handshake و فریم‌بندی. |
| `http1-split` | bool |  |  |  |
| `token` | string |  |  |  |
| `id-placement` | string |  |  |  |
| `direction-placement` | string |  |  |  |
| `token-placement` | string |  |  |  |
| `cache-bypass` | bool |  |  |  |

### KcpClient

`KcpClient` با اجرای داخلی KCP، یک جریان بایتی شبیه TCP را از مسیر UDP با حفظ مرز بسته‌ها عبور می‌دهد. دادهٔ جریان را از گره قبلی می‌گیرد، آن را در قطعه‌های KCP قرار می‌دهد و دیتاگرام‌های حاصل را به گره بعدی می‌فرستد.

جفتش: `KcpServer`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `send-mtu` | int |  | core `misc.mtu` (1500 by default) | عدد صحیح `118..65535` بدون FEC؛ `126..65535` با FEC — بودجهٔ بستهٔ خروجی با فرض IPv4؛ دریافت محدودیت مستقل پروتکل دارد. |
| `fec` | bool |  | `false` | boolean — فعال‌سازی Reed-Solomon forward error correction روی datagram‌های KCP. |
| `fec-data-shards` | int |  | `10` | مثبت، با مجموع shard‌ها حداکثر `255` — تعداد data shard در هر FEC block. فقط وقتی `fec` فعال است استفاده می‌شود. |
| `fec-parity-shards` | int |  | `3` | مثبت، با مجموع shard‌ها حداکثر `255` — تعداد parity shard در هر FEC block. فقط وقتی `fec` فعال است استفاده می‌شود. |
| `kcp-nodelay` | bool |  | `true` | boolean — فعال‌سازی KCP nodelay mode. |
| `kcp-interval-ms` | int |  | `10` | `10..5000` — فاصله زمانی بین update‌های KCP. |
| `kcp-resend` | int |  | `2` | `>= 0` — آستانه fast-resend در KCP. |
| `kcp-ack-batch` | int |  | `1` | عدد صحیح `0..kcp-recv-window` — آستانهٔ ارسال گروهی ACKهای داده در این گره. |
| `kcp-no-congestion-control` | bool |  | `true` | boolean — غیرفعال کردن congestion control در KCP. |
| `kcp-send-window` | int |  | `8192` | `>= 1` — send window بر حسب segment. |
| `kcp-recv-window` | int |  | `8192` | `>= 1` — پنجرهٔ دریافت محلی بر حسب قطعه. ظرفیت خالی اعلام‌شده به همتا حداکثر 65535 قطعه است. |
| `kcp-initial-cwnd` | int |  | half of `kcp-send-window` | `1..kcp-send-window` — congestion window اولیه KCP. |
| `kcp-rx-minrto-ms` | int |  | `30` | `>= 1` — حداقل retransmission timeout در KCP. |
| `kcp-send-buffer-limit` | int |  | `0` | `>= 0` — آستانه backpressure. با مقدار `0`، حد از مجموع local send window، remote window و `10` محاسبه و به `2147483647` محدود می‌شود. |
| `ping-interval-ms` | int |  | `10000` | `>= 1` — زمان از دریافت آخرین بستهٔ معتبر سشن تا ارسال ping داخلی. |
| `close-drain-timeout-ms` | int |  | `30000` | عدد صحیح `1..2147483647` — بازهٔ محدود ارسال و نگهداری هنگام بستن؛ مقدار موثر کمینهٔ تنظیم دو سمت است. |
| `no-recv-timeout-ms` | int |  | `30000` | بزرگ‌تر از `ping-interval-ms` — زمان از دریافت آخرین بستهٔ معتبر سشن تا بستن آن. |

### KcpServer

`KcpServer` peer سمت server برای `KcpClient` است. datagram‌های KCP را بدون از بین بردن مرز packet‌ها از node قبلی می‌گیرد، جریان بایتی اصلی را بازسازی می‌کند و آن را به node بعدی می‌فرستد. پاسخ node بعدی نیز دوباره به datagram‌های KCP تبدیل می‌شود و در جهت downstream به سمت packet قبلی برمی‌گردد.

جفتش: `KcpClient`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `send-mtu` | int |  |  | بودجهٔ بستهٔ خروجی برحسب بایت با فرض IPv4: بازهٔ `118..65535` بدون FEC و `126..65535` با FEC. دریافت محدودیت‌های مستقل پروتکل را دارد. پیش‌فرض: `misc.mtu` هسته (معمولاً `1500`) |
| `fec` | bool |  |  | تصحیح خطای پیشرو Reed-Solomon را پیرامون دیتاگرام‌های KCP فعال می‌کند. اگر حذف شود یا `false` باشد، دیتاگرام‌های KCP از پوشش session بدون FEC استفاده می‌کنند. |
| `fec-data-shards` | int |  | `10` | تعداد shardهای داده در هر بلوک FEC، هنگامی که `fec` فعال است. پیش‌فرض: `10` |
| `fec-parity-shards` | int |  | `3` | تعداد shardهای parity در هر بلوک FEC، هنگامی که `fec` فعال است. پیش‌فرض: `3` |
| `kcp-nodelay` | bool |  | `true` | حالت nodelay در KCP را فعال می‌کند. پیش‌فرض: `true` |
| `kcp-interval-ms` | int |  | `10` | فاصلهٔ به‌روزرسانی KCP برحسب میلی‌ثانیه. پیش‌فرض: `10` |
| `kcp-resend` | int |  | `2` | آستانهٔ ارسال مجدد سریع در KCP. پیش‌فرض: `2` |
| `kcp-ack-batch` | int |  | `1` | هر همتا آستانهٔ خود را در بازهٔ `0..kcp-recv-window` جداگانه تعیین می‌کند. با مقدار `1`، KCP پس از دریافت هر دیتاگرام معتبر، صف ارسال را تخلیه می‌کند. با مقدار بزرگ‌تر، به‌محض اینکه تعداد ACKهای منتظر به آستانه برسد، ارسال می‌شوند. با مقدار `0`، ACKهای دادهٔ عادی تا به‌روزرسانی بعدی `kcp-interval-ms` در صف می‌مانند. ارسال گروهی ACKها تعداد دیتاگرام‌ها را کم می‌کند و در انتقال‌های حجیم می‌تواند مصرف CPU را کاهش دهد. هر ACK ممکن است به‌اندازهٔ یک بازهٔ به‌روزرسانی در صف بماند و در نتیجه RTT اندازه‌گیری‌شده افزایش یابد. ارسال مجدد سریع هم ممکن است دیرتر انجام شود، چون KCP در هر دیتاگرام دریافتی فقط یک بار ACK تکراری را می‌شمارد. وقتی ارسال گروهی فعال است، اگر دیتاگرام ورودی فقط ACK داشته باشد، داده‌ای که تازه امکان ارسال پیدا کرده ممکن است تا به‌روزرسانی بعدی در صف بماند. گیرنده بلافاصله به PING نگه‌دارندهٔ اتصال پاسخ ACK می‌دهد، حتی اگر PING دوباره ارسال شده باشد. با دریافت نخستین CLOSE از همتا، خط برنامه را می‌بندد و بلافاصله ACK را می‌فرستد. هنگام تخلیهٔ داده‌های خروجی نیز به هر CLOSE تکراری بلافاصله ACK می‌دهد. در دوره‌ای که سشن فقط برای پاسخ ACK نگه داشته می‌شود، هر ورودی معتبر باعث ارسال خروجی آماده می‌شود. پیش‌فرض: `1` |
| `kcp-no-congestion-control` | bool |  | `true` | کنترل ازدحام KCP را برای مسیرهای UDP با توان عملیاتی بالاتر غیرفعال می‌کند. پیش‌فرض: `true` |
| `kcp-send-window` | int |  | `8192` | پنجرهٔ ارسال KCP برحسب تعداد قطعه‌ها. پیش‌فرض: `8192` |
| `kcp-recv-window` | int |  | `8192` | پنجرهٔ دریافت محلی KCP برحسب تعداد قطعه‌ها. ظرفیت خالی اعلام‌شده به همتا حداکثر 65535 قطعه است. پیش‌فرض: `8192` |
| `kcp-initial-cwnd` | int |  |  | پنجرهٔ اولیهٔ ازدحام KCP برحسب تعداد قطعه‌ها. در صورت حذف، نصف `kcp-send-window` در نظر گرفته می‌شود. پیش‌فرض با پنجرهٔ ارسال داخلی: `4096` |
| `kcp-rx-minrto-ms` | int |  | `30` | حداقل تایم‌اوت ارسال مجدد KCP برحسب میلی‌ثانیه. پیش‌فرض: `30` |
| `kcp-send-buffer-limit` | int |  | `0` | آستانهٔ فشار برگشتی برای بسته‌های KCP صف‌شده. مقدار `0` حد را از مجموع پنجرهٔ ارسال محلی، پنجرهٔ همتا و `10` محاسبه می‌کند و آن را به `2147483647` محدود می‌کند. پیش‌فرض: `0` |
| `ping-interval-ms` | int |  | `10000` | زمان از دریافت آخرین بستهٔ معتبر session تا ارسال ping داخلی. پیش‌فرض: `10000` |
| `no-recv-timeout-ms` | int |  | `30000` | زمان از دریافت آخرین بستهٔ معتبر session تا بستن آن. باید از `ping-interval-ms` بیشتر باشد. پیش‌فرض: `30000` |
| `close-drain-timeout-ms` | int |  | `30000` | حداکثر بازهٔ ارسال/تخلیه و بازهٔ نگهداری ACK، که با مذاکره برابر کمینهٔ تنظیم دو همتا می‌شود. بازهٔ مجاز: `1..2147483647`. افزایش بازهٔ مؤثر نیازمند اجازهٔ هر دو همتاست. پیش‌فرض: `30000` |

### Ping6Client

`Ping6Client` یک تبدیل خالص بستهٔ IPv4 و همتای `Ping6Server` است. تنها بسته‌های **کامل IPv4 اصلی** پشتیبانی می‌شوند. با سقف حامل 1,500 بایت، حداکثر طول بستهٔ اصلی، شامل هدرهای IP و انتقال، 1,491 بایت در حالت direct یا 1,451 بایت در حالت `ipv6-in-ipv4` است. سربارهای دیگر زنجیره و MTU کوچک‌تر مسیر را نیز در نظر بگیرید. قطعات را پیش از این گره‌ها در آداپتورهای بسته بازسازی کنید و همتای واقعی را خارج از مسیر TUN در دسترس نگه دارید.

جفتش: `Ping6Server`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `identifier` | string |  | `"random"` | شناسهٔ تصادفی غیرصفر ثابت در عمر گره، یا عدد صحیح &lt;code dir="ltr"&gt;0..65535&lt;/code&gt;؛ پاسخ شناسهٔ درخواست را کپی می‌کند. |
| `sequence-start` | int |  | `1` | عدد صحیح &lt;code dir="ltr"&gt;0..65535&lt;/code&gt;؛ پس از انتهای محدوده از ابتدا ادامه می‌یابد. |
| `send-replies` | bool |  | `false` | مقدار بولی برای فعال‌کردن پاسخ‌های دقیق به درخواست‌های دریافتی. |
| `mode` | string |  | `"direct"` | فقط رشتهٔ دقیق `direct` یا `ipv6-in-ipv4`؛ در عمر گره ثابت است. |
| `local-ipv6` | string |  | required only in `ipv6-in-ipv4` | آدرس سادهٔ IPv6 داخلیِ محلی؛ در `direct` ممنوع است. |
| `peer-ipv6` | string |  | required only in `ipv6-in-ipv4` | آدرس سادهٔ IPv6 داخلیِ همتا؛ در `direct` ممنوع است. |

### Ping6Server

`Ping6Server` یک تبدیل خالص بستهٔ IPv4 و همتای `Ping6Client` است. تنها بسته‌های **کامل IPv4 اصلی** پشتیبانی می‌شوند. با سقف حامل 1,500 بایت، حداکثر طول بستهٔ اصلی، شامل هدرهای IP و انتقال، 1,491 بایت در حالت direct یا 1,451 بایت در حالت `ipv6-in-ipv4` است. سربارهای دیگر زنجیره و MTU کوچک‌تر مسیر را نیز در نظر بگیرید. قطعات را پیش از این گره‌ها در آداپتورهای بسته بازسازی کنید و همتای واقعی را خارج از مسیر TUN در دسترس نگه دارید.

جفتش: `Ping6Client`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `identifier` | string |  | `"random"` | شناسهٔ تصادفی غیرصفر ثابت در عمر گره، یا عدد صحیح &lt;code dir="ltr"&gt;0..65535&lt;/code&gt;؛ پاسخ شناسهٔ درخواست را کپی می‌کند. |
| `sequence-start` | int |  | `1` | عدد صحیح &lt;code dir="ltr"&gt;0..65535&lt;/code&gt;؛ پس از انتهای محدوده از ابتدا ادامه می‌یابد. |
| `send-replies` | bool |  | `false` | مقدار بولی برای فعال‌کردن پاسخ‌های دقیق به درخواست‌های دریافتی. |
| `mode` | string |  | `"direct"` | فقط رشتهٔ دقیق `direct` یا `ipv6-in-ipv4`؛ در عمر گره ثابت است. |
| `local-ipv6` | string |  | required only in `ipv6-in-ipv4` | آدرس سادهٔ IPv6 داخلیِ محلی؛ در `direct` ممنوع است. |
| `peer-ipv6` | string |  | required only in `ipv6-in-ipv4` | آدرس سادهٔ IPv6 داخلیِ همتا؛ در `direct` ممنوع است. |

### PingClient

`PingClient` یک تبدیل لایهٔ ۳ و همتای `PingServer` است. هر طرف داده را در بسته‌های مستقل ICMPv4 با استفاده از همان سربرگ IPv4 می‌فرستد. هر همتا نوع و کد ارسالی خود را مستقل تنظیم می‌کند و گیرنده هر دو را می‌پذیرد.

جفتش: `PingServer`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `icmp-type` | string |  | `"echo-request"` (`8`) | نوع ارسالی ICMPv4. یک نام نوع یا یک عدد صحیح JSON از `0` تا `255` وارد کنید. |
| `icmp-code` | int |  | `0` | کد ارسالی ICMPv4. یک نام کد برای نوع انتخاب‌شده یا یک عدد صحیح JSON از `0` تا `255` وارد کنید. |
| `identifier` | string |  | `"random"` when `sequence-start` is set | شناسهٔ تصادفی، ثابت و غیرصفر، یا عدد صحیح JSON از `0` تا `65535`. |
| `sequence-start` | int |  | `1` when `identifier` is set | شمارهٔ ترتیب آغازین به‌صورت عدد صحیح JSON از `0` تا `65535`. |
| `send-replies` | bool |  | `false` | مقدار بولی برای پاسخ Echo Reply به درخواست‌های Echo پذیرفته‌شده (نوع `8`، کد `0`). |

### PingServer

`PingServer` یک تبدیل لایهٔ ۳ و همتای `PingClient` است. هر طرف داده را در بسته‌های مستقل ICMPv4 با استفاده از همان سربرگ IPv4 می‌فرستد. هر همتا نوع و کد ارسالی خود را مستقل تنظیم می‌کند و گیرنده هر دو را می‌پذیرد.

جفتش: `PingClient`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `icmp-type` | string |  | `"echo-request"` (`8`) | نوع ارسالی ICMPv4. یک نام نوع یا یک عدد صحیح JSON از `0` تا `255` وارد کنید. |
| `icmp-code` | int |  | `0` | کد ارسالی ICMPv4. یک نام کد برای نوع انتخاب‌شده یا یک عدد صحیح JSON از `0` تا `255` وارد کنید. |
| `identifier` | string |  | `"random"` when `sequence-start` is set | شناسهٔ تصادفی، ثابت و غیرصفر، یا عدد صحیح JSON از `0` تا `65535`. |
| `sequence-start` | int |  | `1` when `identifier` is set | شمارهٔ ترتیب آغازین به‌صورت عدد صحیح JSON از `0` تا `65535`. |
| `send-replies` | bool |  | `false` | مقدار بولی برای پاسخ Echo Reply به درخواست‌های Echo پذیرفته‌شده (نوع `8`، کد `0`). |

### QuicClient

`QuicClient` بایت‌های upstream برنامه را در stream خام QUIC رمز می‌کند و دیتاگرام‌های downstream حامل را به دادهٔ برنامه برمی‌گرداند. Google QUICHE، handshake واقعی QUIC v1/TLS 1.3، رمزنگاری packet، بازیابی loss و کنترل ازدحام را انجام می‌دهد. این گره socket باز نمی‌کند و مقصد حامل را resolve نمی‌کند. حامل بعدی را جداگانه تنظیم کنید. حامل جدید آدرس و پورت مقصد کپی‌شده را برای مسیریابی پویا حفظ می‌کند. `QuicClient` پیش از Init، پین مقصد و نشانگر DNS resolver را از حامل پاک می‌کند تا adapter خروجی بتواند همتای تنظیم‌شدهٔ خود را انتخاب کند.

جفتش: `QuicServer`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `sni` | string |  | Required | نام DNS/A-label با ۱ تا ۲۵۳ بایت ASCII برای TLS SNI و بررسی hostname؛ مقصد حامل را resolve یا جایگزین نمی‌کند. |
| `verify` | bool |  | `true` | بولی؛ بررسی chain، trust، بازهٔ اعتبار و hostname. مقدار صریح `false` بررسی trust/name را خاموش می‌کند ولی handshake رمز‌شده باقی می‌ماند. |
| `ca-file` | any |  | Bundled trust roots | bundle اختیاری PEM که در صورت تعیین جایگزین منبع trust همراه پروژه می‌شود؛ fetch شبکه‌ای انجام نمی‌شود. |
| `protocol` | string |  | `"h3"` | یک ALPN دقیق با ۱ تا ۲۵۵ بایت ASCII قابل‌چاپ؛ دو طرف باید برابر باشند. |
| `handshake-timeout-ms` | int |  | `10000` | عدد صحیح ۱ تا ۸۶٬۴۰۰٬۰۰۰؛ تایم‌اوت کل تا handshake معتبر و بازشدن stream برنامه. ورودی ناقص آن را از نو آغاز نمی‌کند. |
| `idle-timeout-ms` | int |  | `60000` | عدد صحیح ۱ تا ۸۶٬۴۰۰٬۰۰۰؛ زمان بیکاری QUIC با درنظرگرفتن مذاکرهٔ همتا و عمر مستقل حامل. |
| `close-drain-timeout-ms` | int |  | `30000` | عدد صحیح ۱ تا ۸۶٬۴۰۰٬۰۰۰؛ تایم‌اوت محلی ثابت از نخستین Finish برنامه یا FIN همتا، حتی پیش از آمادگی handshake. پیشرفت یا تلاش دوباره آن را تمدید نمی‌کند. |
| `max-packet-size` | int |  | `1350` | عدد صحیح ۱۲۰۰ تا ۱۴۵۲؛ بیشینهٔ دیتاگرام خروجی. ورودی مستقل از این مقدار تا ۱٬۴۷۲ بایت را می‌پذیرد. |
| `max-buffered-bytes` | int |  | `2097152` | عدد صحیح ۶۵٬۵۳۶ تا ۶۷٬۱۰۸٬۸۶۴؛ سقف هر line برای هر backlog مستقلِ دادهٔ برنامه یا خروجی که نگه داشته شده است، شامل plaintext پذیرفته‌شده ولی تأییدنشده. |
| `max-buffered-buffers` | int |  | `1024` | عدد صحیح ۱ تا ۶۵٬۵۳۶؛ سقف entryهای هر backlog، شامل نگهداری فعال. |
| `receive-window-bytes` | int |  | `1048576` | عدد صحیح ۱۶٬۳۸۴ تا ۱۶٬۷۷۷٬۲۱۶ و حداکثر `max-buffered-bytes`؛ اعتبار اولیهٔ دریافت stream. |
| `verbose` | bool |  | `false` | بولی؛ گزارش حالت بیشتر، بدون plaintext، کلید خصوصی یا secret سشن. |

### QuicServer

`QuicServer` دیتاگرام‌های upstream حامل را رمزگشایی و به جریان بایتی خام برنامه تبدیل می‌کند و بایت‌های downstream برنامه را در دیتاگرام‌های QUIC رمز می‌کند. Google QUICHE QUIC v1/TLS 1.3 را اجرا می‌کند. adapter موجود همتا را می‌پذیرد و مالک line عادی آن است؛ این گره listener یا socket نمی‌سازد.

جفتش: `QuicClient`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `cert-file` | string |  | Required | chain گواهی خوانای PEM با leaf در ابتدا. |
| `key-file` | string |  | Required | کلید خصوصی خوانای PEM که با گواهی تطابق دارد. |
| `protocol` | string |  | `"h3"` | یک ALPN دقیق با ۱ تا ۲۵۵ بایت ASCII قابل‌چاپ؛ دو طرف باید برابر باشند. |
| `handshake-timeout-ms` | int |  | `10000` | عدد صحیح ۱ تا ۸۶٬۴۰۰٬۰۰۰؛ تایم‌اوت کل تا handshake معتبر و بازشدن stream برنامه. ورودی ناقص آن را از نو آغاز نمی‌کند. |
| `idle-timeout-ms` | int |  | `60000` | عدد صحیح ۱ تا ۸۶٬۴۰۰٬۰۰۰؛ زمان بیکاری QUIC با درنظرگرفتن مذاکرهٔ همتا و عمر مستقل حامل. |
| `close-drain-timeout-ms` | int |  | `30000` | عدد صحیح ۱ تا ۸۶٬۴۰۰٬۰۰۰؛ تایم‌اوت محلی ثابت از نخستین Finish برنامه یا FIN همتا، حتی پیش از آمادگی handshake. پیشرفت یا تلاش دوباره آن را تمدید نمی‌کند. |
| `max-packet-size` | int |  | `1350` | عدد صحیح ۱۲۰۰ تا ۱۴۵۲؛ بیشینهٔ دیتاگرام خروجی. ورودی مستقل از این مقدار تا ۱٬۴۷۲ بایت را می‌پذیرد. |
| `max-buffered-bytes` | int |  | `2097152` | عدد صحیح ۶۵٬۵۳۶ تا ۶۷٬۱۰۸٬۸۶۴؛ سقف هر line برای هر backlog مستقلِ دادهٔ برنامه یا خروجی که نگه داشته شده است، شامل plaintext پذیرفته‌شده ولی تأییدنشده. |
| `max-buffered-buffers` | int |  | `1024` | عدد صحیح ۱ تا ۶۵٬۵۳۶؛ سقف entryهای هر backlog، شامل نگهداری فعال. |
| `receive-window-bytes` | int |  | `1048576` | عدد صحیح ۱۶٬۳۸۴ تا ۱۶٬۷۷۷٬۲۱۶ و حداکثر `max-buffered-bytes`؛ اعتبار اولیهٔ دریافت stream. |
| `verbose` | bool |  | `false` | بولی؛ گزارش حالت بیشتر، بدون plaintext، کلید خصوصی یا secret سشن. |

### RtmpClient

```text RTMP TcpListener → RtmpClient → TcpConnector RTMPS TcpListener → RtmpClient → TlsClient → TcpConnector ```

جفتش: `RtmpServer`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `port` | int |  |  | `198.51.100.20` و `443` — نشانی و پورت واقعی سروری که اتصال TCP به آن برقرار می‌شود. |
| `tc-url` | any |  | **Required** | نشانی `rtmp://` یا `rtmps://` با میزبان و مسیر غیرخالی برنامه، حداکثر ۲۵۵ بایت. |
| `app` | any |  | `waterwall` | نام برنامه در RTMP، از ۱ تا ۱۲۷ بایت. باید با سرور یکسان باشد. |
| `stream` | any |  | `tunnel` | نام جریان زنده برای انتشار، از ۱ تا ۲۵۵ بایت. باید با سرور یکسان باشد. |
| `payload-block-size` | int |  | `16384` | بیشترین تعداد بایت برنامه در هر پیام خروجی، عدد صحیح از ۱ تا ۶۵٬۵۳۶. هر طرف مقدار خود را انتخاب می‌کند. |
| `handshake-timeout-ms` | int |  | `10000` | تایم‌اوت برقراری سشن تا پذیرش انتشار، عدد صحیح از ۱ تا ۲٬۱۴۷٬۴۸۳٬۶۴۷ میلی‌ثانیه. |
| `send-stall-timeout-ms` | int |  | `30000` | حداکثر زمان توقف ارسال داده‌های برنامه از صف به لایهٔ انتقال، عدد صحیح از ۱ تا ۲٬۱۴۷٬۴۸۳٬۶۴۷ میلی‌ثانیه. سشن بیکار با صف خالی می‌تواند باز بماند. |

### RtmpServer

```text RTMP TcpListener → RtmpServer → TcpConnector RTMPS TcpListener → TlsServer → RtmpServer → TcpConnector ```

جفتش: `RtmpClient`

| فیلد | نوع | اجباری | پیش‌فرض | توضیح |
|---|---|---|---|---|
| `app` | any |  | `waterwall` | نام پذیرفته‌شدهٔ برنامه در RTMP، از ۱ تا ۱۲۷ بایت. باید با کلاینت یکسان باشد. |
| `stream` | any |  | `tunnel` | نام پذیرفته‌شدهٔ جریان زنده، از ۱ تا ۲۵۵ بایت. باید با کلاینت یکسان باشد. |
| `payload-block-size` | int |  | `16384` | بیشترین تعداد بایت برنامه در هر پیام خروجی، عدد صحیح از ۱ تا ۶۵٬۵۳۶. هر طرف مقدار خود را انتخاب می‌کند. |
| `handshake-timeout-ms` | int |  | `10000` | تایم‌اوت برقراری سشن RTMP تا پذیرش انتشار، عدد صحیح از ۱ تا ۲٬۱۴۷٬۴۸۳٬۶۴۷ میلی‌ثانیه. |
| `send-stall-timeout-ms` | int |  | `30000` | حداکثر زمان توقف ارسال داده‌های برنامه از صف به لایهٔ انتقال، عدد صحیح از ۱ تا ۲٬۱۴۷٬۴۸۳٬۶۴۷ میلی‌ثانیه. سشن بیکار با صف خالی می‌تواند باز بماند. |

### UdpOverTcpClient

`UdpOverTcpClient` دیتاگرام‌های UDP را روی یک جریان بایتی از نوع TCP حمل می‌کند. برای حفظ مرز بسته‌ها، یک فیلد دو بایتی طول به ابتدای هر بار مفید خروجی اضافه می‌کند و نتیجه را به گره رو به جریان بعدی می‌فرستد.

جفتش: `UdpOverTcpServer`

### UdpOverTcpServer

`UdpOverTcpServer` همتای سمت مقابل `UdpOverTcpClient` است. یک جریان بایتی دارای پیشوند طول را از گره رو به جریان قبلی می‌گیرد، مرزهای دیتاگرام‌های UDP را بازسازی می‌کند و بار مفید هر بسته را به گره بعدی می‌فرستد.

جفتش: `UdpOverTcpClient`

:::
