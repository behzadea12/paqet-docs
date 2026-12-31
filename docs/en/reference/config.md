# panel.yaml reference

File: `/etc/paqet-panel/panel.yaml` (root:paqet-panel, 0640). Precedence, lowest to highest: defaults → `-config panel.yaml` → `PAQET_PANEL_*` environment → flags. Restart after editing: `systemctl restart paqet-panel`.

```yaml
listen: 127.0.0.1:8480        # keep on loopback unless you use tls/acme
data_dir: /var/lib/paqet-panel
log_level: info               # debug | info | warn | error
log_format: text              # text | json
shutdown_timeout: 10s

security:
  behind_proxy: false         # true when nginx/caddy/ssh -L sits in front
  trusted_proxies: []         # empty = loopback
  secure_cookies: auto        # auto | always | never
  session_idle_timeout: 30m
  session_max_age: 12h
  password_min_length: 10
  hsts_max_age: 8760h         # 0 = no HSTS header

cores:
  unit_dir: /etc/systemd/system
  versions_dir: /opt/paqet/cores
  paqet:
    enabled: true
    config_dir: /etc/paqet
    binary: ""                # default paqet core for panel-made tunnels
    run_as: ""                # install.sh sets: paqet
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
  core_repo: ""               # owner/name with paqet-linux-ARCH + SHA256SUMS
  panel_repo: ""
  public_key: ""              # base64 ed25519: require SHA256SUMS.sig
  allow_unsigned_sources: false
  gost2_repo: ginuerzh/gost
  gost3_repo: go-gost/gost
  # core_source: custom       # custom | upstream | own | an id from core_sources

tls:
  cert_file: ""
  key_file: ""
  acme:
    domains: []               # ["panel.example.com"]
    email: ""
    cache_dir: ""             # default DATA_DIR/acme
    challenge: ""             # "" auto | tls-alpn-01 | http-01
    http_listen: ""           # default ":80"
```

## Key notes

| Key | Notes |
|---|---|
| `listen` | With `tls.acme` set by `--domain`, the installer sets `0.0.0.0:443` or `0.0.0.0:PORT`. |
| `security.behind_proxy` | Only then are `X-Forwarded-*` headers trusted, and only from `trusted_proxies`. |
| `cores.paqet.binary` | Kept exactly on upgrades; change with `install.sh panel --paqet-binary PATH`. |
| `monitor.*_retention` | Overridden by **Settings → Retention** once set there. |
| `updates.public_key` | When set, every source must publish a signed `SHA256SUMS` unless `allow_unsigned_sources: true`. |
| `tls.cert_file/key_file` | Re-read on every handshake. |

## Environment variables

| Variable | Default |
|---|---|
| `PAQET_PANEL_LISTEN` | `127.0.0.1:8480` |
| `PAQET_PANEL_DATA_DIR` | `data` (installer: `/var/lib/paqet-panel`) |
| `PAQET_PANEL_LOG_LEVEL` | `info` |
| `PAQET_PANEL_LOG_FORMAT` | `text` |
| `PAQET_PANEL_BEHIND_PROXY` | `false` |
| `PAQET_PANEL_TRUSTED_PROXIES` | loopback |
| `PAQET_PANEL_SECURE_COOKIES` | `auto` |
| `PAQET_PANEL_PAQET_CONFIG_DIR` | `/etc/paqet` |
| `PAQET_PANEL_PAQET_BINARY` | found on PATH |
| `PAQET_PANEL_UNIT_DIR` | `/etc/systemd/system` |



## Keys not shown above

| Key | Default | What it does |
|---|---|---|
| `cores.backpack`, `cores.rathole`, `cores.wattun`, `cores.rakhsh`, `cores.ctunnel`, `cores.waterwall` | `enabled: true`, `config_dir: /etc/<core>-tunnels` | Same fields as `cores.paqet`: `enabled`, `config_dir`, `binary` (empty = discover on PATH), `run_as` (empty = root; install.sh sets `paqet`). |
| `tls.acme.directory_url` | Let's Encrypt | Another ACME CA, for example the Let's Encrypt staging URL. |
| `updates.core_sources` | built-in `custom` and `upstream` | List of `{id, name, repo}` that replaces the built-in paqet core sources. `id`: lowercase, up to 32 chars; `repo`: `owner/name`. |

## Environment variables

`PAQET_PANEL_LISTEN`, `PAQET_PANEL_DATA_DIR`, `PAQET_PANEL_LOG_LEVEL`, `PAQET_PANEL_LOG_FORMAT`, `PAQET_PANEL_SHUTDOWN_TIMEOUT`, `PAQET_PANEL_BEHIND_PROXY`, `PAQET_PANEL_TRUSTED_PROXIES` (comma separated), `PAQET_PANEL_SECURE_COOKIES`, `PAQET_PANEL_PAQET_CONFIG_DIR`, `PAQET_PANEL_PAQET_BINARY`, `PAQET_PANEL_UNIT_DIR`. They override the file and are overridden by flags. Unknown keys in panel.yaml are refused at start.
