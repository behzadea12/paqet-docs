# install.sh flags

```text
install.sh                          interactive wizard (needs a terminal)
install.sh --interactive [options]  wizard with flags as defaults
install.sh panel|node [options]     non-interactive
install.sh uninstall panel|node [--yes] [--purge] [--remove-tunnels]
```

Run `install.sh -h` for the same list on the server.

## Release source

| Flag | Meaning |
|---|---|
| `--repo OWNER/NAME` | Repository with the panel/node releases (default `behzadea12/Paqet-Panel`). |
| `--core-repo OWNER/NAME` | Repository with `paqet-linux-ARCH`. **Also installs that core.** Leave it out to keep your current core. Panel release options such as `--version`, `--url` and `--sha256` do not apply to this repository. |
| `--version TAG` | Release tag (default: latest). |
| `--from DIR\|ARCHIVE` | Offline install from a folder or directly from a release archive. Put the matching `SHA256SUMS` in that folder, or next to the archive. Since v0.10.43, a `paqet-release-*-linux-ARCH.tar.xz` archive in that folder is detected, verified and extracted automatically. |
| `--api URL` | GitHub-compatible API (default `https://api.github.com`; Gitea/Forgejo: `https://host/api/v1`). |
| `--pubkey BASE64` | Require a valid ed25519 signature on `SHA256SUMS` (for releases you sign yourself with `paqet-relsign`). Published releases do not include `SHA256SUMS.sig`. |
| `--paqet-binary PATH` | Default paqet core for panel-made tunnels. Default: keep the configured one exactly. Running tunnels are not touched. |

## Panel

| Flag | Meaning |
|---|---|
| `--listen ADDR` | Listen address (default `127.0.0.1:8480`). |
| `--port N` | Listen on `0.0.0.0:N` (with `--domain`: HTTPS on that port). |
| `--domain NAME --email ADDR` | HTTPS with Let's Encrypt. 443: TLS-ALPN-01. Other port: HTTP-01 on port 80. With a certbot certificate any port works and no e-mail is needed. |
| `--no-tls` | Serve plain HTTP: removes the HTTPS settings of an existing panel. Without this flag, re-running the installer with `--port` or `--listen` keeps the existing HTTPS settings. |

## Node

| Flag | Meaning |
|---|---|
| `--token TOKEN` | Join token from the panel. |
| `--reenroll` | Enroll again with `--token` although the node is enrolled; old credentials move to `DATA/reenroll-TIME/`. |
| `--node-listen ADDR` | Agent address (default `0.0.0.0:9443`). |
| `--paqet-instance LABEL=DIR` | Extra paqet config folder (repeatable). |
| `--no-paqet-instance` | Drop the extra folders. |

## General

| Flag | Meaning |
|---|---|
| `--interactive`, `-i` | Wizard (default with no role and a terminal). |
| `--yes` | Yes to every confirmation; never starts the wizard. Upgrades still save an automatic backup first. |
| `--stop-conflicting` | Stop the exact unit or PID holding a needed port; restored if the install fails. |
| `--dry-run` | Print what would be done, change nothing. |
| `--no-start` | Install without starting the service. |
| `--root` | Run the service as root; only when polkit with JavaScript rules is missing. |
| `--menu` | Open the interactive management menu (same as running `paqet-panel`). |
| `--lang CODE` | Menu language (`en`, `zh`, `ru`). Saved in `/etc/paqet-installer/lang`. |
| `--url URL` | Install from a direct archive or binary URL. |
| `--sha256 HEX` | Expected SHA256 checksum. When given, the downloaded file must match this checksum, even if `SHA256SUMS` is also present. |
| `-h`, `--help` | Help. |

## Environment variables

| Variable | Default for |
|---|---|
| `PAQET_REPO` | `--repo` |
| `PAQET_CORE_REPO` | `--core-repo` |
| `PAQET_API` | `--api` |
| `PAQET_PUBKEY` | `--pubkey` |
| `PAQET_NODE_TOKEN` | `--token` |
| `PAQET_ACME_DIRECTORY` | ACME directory URL (https), e.g. Let's Encrypt staging |

## Offline install

```bash
# copy the release files (archive or binaries + install.sh + SHA256SUMS) to the server
tar -xJf paqet-release-v0.10.46-linux-amd64.tar.xz
cd paqet-release-v0.10.46-linux-amd64
sudo bash install.sh panel --from . --yes
sudo bash install.sh node --from . --token pqn1.xxxx --yes
```

The same checksum and signature checks apply. This is also the safest way to update a server with poor GitHub access.

## Busy port

On a flag run a busy port stops the install **before anything changes**. The message names the systemd unit and PID that hold it and the exact command to retry, for example with `--node-listen 0.0.0.0:FREE_PORT`. Add `--stop-conflicting` only if you want the installer to stop that exact unit.



## More environment variables (from install.sh)

| Variable | Default | What it does |
|---|---|---|
| `PAQET_INSTALL_LOG` | none | Also write the installer's log to this file. |
| `PAQET_TUNNEL_USER` | `paqet` | System user that tunnels run as. |
| `PAQET_BOOTSTRAP_CMD` | auto | The command shown in "re-run with" hints. |
| `PAQET_RELEASE_WAIT` / `PAQET_RELEASE_SETTLE` | 45 / 8 s | Panel self-update: how long to wait for the new service to become healthy, and the settle pause. |

`uninstall.sh panel|node` takes `--yes`, `--purge` (also offer to delete data, config, the service user and work files), `--remove-tunnels` (also offer to stop and remove tunnels, configs, cores, statistics and the `paqet-autofw-*` firewall rules) and `-h`. By default configuration, data and running tunnels are kept.
