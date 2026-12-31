# Files and paths

| Path | Owner / mode | Content |
|---|---|---|
| `/opt/paqet-panel/bin/` | paqet-panel | panel binary, `.prev` |
| `/opt/paqet-node/bin/` | root | node binary |
| `/etc/paqet-panel/panel.yaml` | root:paqet-panel 0640 | panel config |
| `/var/lib/paqet-panel/` | paqet-panel 0750 | database, PKI (node CA, secret key), ACME cache, backups |
| `/etc/paqet-node/token.env` | root 0600 | join token (delete after enrollment) |
| `/var/lib/paqet-node/` | paqet-node 0700 | node credentials; `reenroll-TIME/` after a re-enroll |
| `/opt/paqet/bin/paqet` | group paqet | configured paqet core |
| `/opt/paqet/cores/CORE/VERSION/` | | side-by-side core versions; `links/TUNNEL` symlinks |
| `/etc/paqet/` | group paqet, 2750 | paqet tunnel configs (0640) |
| `/etc/gost3/`, `/etc/gost2/` | | gost tunnel configs |
| `/etc/waterwall-tunnels/`, `/etc/backpack-tunnels/`, `/etc/rakhsh-tunnels/`, `/etc/wattun-tunnels/`, `/etc/ctunnel-tunnels/`, `/etc/rathole-tunnels/` | | third-party core configs |
| `/etc/systemd/system/paqet@.service` and other templates | root 0644 | tunnel template units |
| `/etc/systemd/system/paqet-tunnels.target.wants/` | group paqet-units | boot enablement of tunnels |
| `/etc/polkit-1/rules.d/50-paqet-*.rules` | root 0644 | unit permissions |
| `/usr/local/libexec/paqet-panel-helper` | root | root helper |
| `/usr/local/bin/paqet-caddy` | root | reverse proxy engine |
| `/var/log/paqet-install-*.log` | root 0600 | installer logs |

## Services

| Unit | What |
|---|---|
| `paqet-panel.service` | the panel |
| `paqet-node.service` | the agent |
| `paqet-proxy.service` | reverse proxy |
| `paqet-panel-helper.{service,path,timer}` | root helper |
| `paqet@NAME`, `gost3@NAME`, `gost2@NAME`, `waterwall@NAME`, `wattun@NAME`, `rathole@NAME`, `ctunnel-engine@NAME`, `backpack-NAME`, `rakhsh-NAME` | tunnels |
