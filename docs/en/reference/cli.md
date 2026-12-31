# Command line

## paqet-panel

```text
paqet-panel [-config FILE] [-listen ADDR] [-data-dir DIR] [-log-level L]   run the panel
paqet-panel admin create|list|reset-password|reset-totp|delete ...        manage admins
paqet-panel restore -config FILE -in BACKUP [-passphrase-file F] [...]    offline restore
paqet-panel core-unit -core ID                                             print a core's template unit
```

Run as the panel user with the installed config:

```bash
P=/opt/paqet-panel/bin/paqet-panel; U="$(stat -c %U /var/lib/paqet-panel)"; C=/etc/paqet-panel/panel.yaml
sudo -u "$U" $P admin create -config $C --username NAME [--role sudo|admin|viewer]
sudo -u "$U" $P admin list -config $C
echo "$PW" | sudo -u "$U" $P admin reset-password -config $C --username NAME --password-stdin
sudo -u "$U" $P admin reset-totp -config $C --username NAME
sudo -u "$U" $P admin delete -config $C --username NAME --yes
```

### restore

| Flag | Meaning |
|---|---|
| `-in FILE` | Backup archive (`.tar.gz` or `.tar.gz.enc`) |
| `-passphrase-file F` | Passphrase of an encrypted backup |
| `-restore-config` | Also restore `panel.yaml` |
| `-restore-tunnels` | Also restore local tunnel configs |
| `-restore-node-tunnels` | Write each node's tunnel configs back to that node (tunnels that were not running stay stopped) |

Stop the panel first: `systemctl stop paqet-panel`.

### core-unit

`paqet-panel core-unit -core ID` prints the systemd template unit of a core (`paqet`, `gost2`, `gost3`, `backpack`, `rathole`, `wattun`, `rakhsh`, `ctunnel`, `waterwall`). install.sh uses it; you rarely need it.

### snapshots (v0.10.9)

State snapshots are stored compressed since v0.10.7. Panels before v0.10.7 cannot read them, so before going back to v0.10.6 or older, stop the panel and run `snapshots decompress` with the newer binary.

| Command | What it does |
|---|---|
| `paqet-panel snapshots status` | How the snapshots are stored and how much of the database is free space. |
| `paqet-panel snapshots decompress` | Rewrites every compressed snapshot as plain JSON and turns compression off. Nothing is deleted; all or nothing. |
| `paqet-panel snapshots compress` | Turns compression back on. |
| `paqet-panel snapshots vacuum` | Reclaims free space in the database file. The panel does this by itself once a day when enough is free. |

## paqet-node

```text
paqet-node serve [flags]       run the agent
paqet-node -version
paqet-node core-unit --core ID
```

| `serve` flag | Default | Meaning |
|---|---|---|
| `--listen` | `127.0.0.1:9443` | Agent address (install.sh passes `0.0.0.0:9443` or your `--node-listen`) |
| `--data-dir` | `/var/lib/paqet-node` | Credentials (`node.key`, `node.crt`, `ca.crt`) |
| `--token` / `PAQET_NODE_TOKEN` | | Join token; prefer the environment variable |
| `--paqet-config-dir` | `/etc/paqet` | paqet tunnel configs |
| `--unit-dir` | `/etc/systemd/system` | systemd units |
| `--paqet-binary` | found on PATH | Default paqet core |
| `--versions-dir` | `/opt/paqet/cores` | Side-by-side core versions |
| `--gost2-*`, `--gost3-*` | | gost config dirs and binaries |
| `--log-level` | `info` | |

The installed service is `paqet-node.service`; its token (only before enrollment) is in `/etc/paqet-node/token.env`.

### backup-seal and backup-open (v0.10.12)

`paqet-node backup-seal -in FILE [-out FILE] [-remove]` encrypts a pre-deploy archive (AES-256-GCM, key in the node's data directory, `backup.key`, 0600) and removes the plain file only after the sealed copy is checked. `paqet-node backup-open -in FILE -out FILE` decrypts it; a plain older archive is copied unchanged.

## Useful systemd commands

```bash
systemctl status paqet-panel        journalctl -u paqet-panel -n 100 --no-pager
systemctl status paqet-node         journalctl -u paqet-node -n 100 --no-pager
systemctl status 'paqet@*'          journalctl -u paqet@NAME -f
systemctl status paqet-proxy        journalctl -u paqet-proxy -n 50
```



## Every paqet-node flag

| Flag | Default | What it does |
|---|---|---|
| `-listen` | `127.0.0.1:9443` | agent address; the panel must reach it (install.sh sets `0.0.0.0:9443` or your `--node-listen`) |
| `-data-dir` | `/var/lib/paqet-node` | node key and certificates |
| `-token` | | one-time join token (prefer PAQET_NODE_TOKEN: flags show in ps) |
| `-log-level` | `info` | debug, info, warn, error |
| `-paqet-config-dir` | `/etc/paqet` | paqet tunnel configs |
| `-paqet-binary` | PATH | paqet binary |
| `-paqet-instance` | | extra config dir label=/dir (repeatable); its tunnels are `<label>-<name>` |
| `-paqet-run-as` | root | user every core's tunnels run as (install.sh: paqet) |
| `-unit-dir` | `/etc/systemd/system` | systemd unit directory |
| `-versions-dir` | `/opt/paqet/cores` | `<dir>/<core>/<version>/<binary>` |
| `-gost2-config-dir` / `-gost3-config-dir` | `/etc/gost2` / `/etc/gost3` | |
| `-gost2-binary` / `-gost3-binary` | discover | |
| `-<core>-config-dir` / `-<core>-binary` | `/etc/<core>-tunnels` | backpack, rathole, wattun, rakhsh, ctunnel, waterwall |
| `-version` | | print version |

`paqet-node core-unit -core NAME` prints a core's template unit.

## Every paqet-panel restore flag

`-in` (.tar.gz or .tar.gz.enc archive), `-passphrase-file`, `-restore-config`, `-restore-tunnels`, `-restore-node-tunnels`, `-tunnels-only` (only tunnel configs; keeps the current database), `-verify` (only check the archive; change nothing), `-yes`. admin subcommands: `create`, `list`, `reset-password`, `reset-totp`, `delete` (`-username`, `-role sudo|admin|viewer`, `-password-stdin`, `-yes`).
