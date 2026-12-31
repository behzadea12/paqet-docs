# Update and rollback

## What updates what

| Part | How |
|---|---|
| Panel | Full release: `install.sh panel --from . --yes`, or **Settings → Updates** in the panel |
| Node agent | Full release: `install.sh node --from . --yes` on the node, or from **Settings → Updates** |
| Cores | **Settings → Updates** (panel host) or the node page / tunnel **Version** tab |

Panel and node are only updated with the **full release** (binaries, reverse proxy engine, root helper, scripts), never by swapping one binary. **Updating the panel or a node never restarts tunnels.** Update the panel first, then the nodes.

## Update, downgrade, and cores from `paqet-panel`

Run `paqet-panel` as root (or `sudo bash install.sh --menu`) to manage upgrades, downgrades, and core versions interactively:

- **Three release sources:** GitHub releases, a direct archive/binary URL (`--url` with sibling `SHA256SUMS` or explicit `--sha256`), or a local folder/archive (`--from`).
- **Automatic backup & rollback:** Before any upgrade, downgrade, or port change, the menu saves a snapshot in `/var/backups/paqet-installer/` (retaining the last 5 backups for each role). If the post-change health check fails, it automatically restores the previous binaries and config (and restores the panel database on a failed panel downgrade).
- **9-core side-by-side version manager:** Available under both Panel and Node menus; matches the right architecture asset on GitHub releases (or prompts for a direct URL / local file if an upstream asset name is nonstandard) and installs into `/opt/paqet/cores/CORE/VERSION/`.

## Update from the shell

```bash
# 1) back up (Settings → Backups, or copy /var/lib/paqet-panel and /etc/paqet-panel)
# 2) in the unpacked release folder
sudo bash install.sh panel --from . --yes
# on each node
sudo bash install.sh node --from . --yes
```

Since v0.10.43, upgrades from the shell with `--yes`, like upgrades from the menu, automatically save a backup in `/var/backups/paqet-installer/` before replacing binaries (keeping the last 5 for each role; older ones are deleted). If the backup fails during a direct upgrade, the installer prints a warning and continues. A fresh install does not create a backup. Use the menu when you want the automatic health check and rollback.

The installer keeps the address, TLS, enrollment and configured core. Pass the same special flags you installed with only if you want to change them.

## Update from the panel

**Settings → Updates** shows the panel version and the latest release, every node's agent version, and one row per core with its default version. You can let the panel download the release from the configured repository, or **upload** `paqet-release-TAG-linux-ARCH.tar.xz` (or its `.partNN` files) with `SHA256SUMS`.

Core releases can also be kept on the panel server (v0.10.16): copy `paqet-X.Y.Z-linux-amd64` / `-arm64` and their `SHA256SUMS` lines to `/opt/paqet-panel/core-releases/X.Y.Z/` (the installer creates the folder). While it holds a release and no other source is chosen in the settings, it is the default release source; the dialog shows the source and marks the newest by version.

The panel checks hashes, version, architecture and role, refuses downgrades, saves a consistent database copy, and hands the release to the root helper. The helper backs up the installed files, runs `install.sh ROLE --from . --yes`, health-checks the service and **restores the backup if it fails**. Nodes older than v0.7.25 need one manual update first.

### Update a node from the panel (v0.10.32)

In the **Node agents** table of **Settings → Updates**, each node has an **Update from panel (version)** button next to **Update agent**. The panel packs the node files of its own version (the node binary for the node's architecture, `install.sh`, `uninstall.sh`, `update-guard.sh` and `SHA256SUMS`) from `/opt/paqet-panel/node-dist` into a release and sends it straight to the node. The node does not download anything from GitHub, so this works when the node cannot reach GitHub. A confirmation says that the node backs up its installation and rolls back if the health check fails, and that tunnels keep running.

- Files taken from `node-dist` are checked against its `SHA256SUMS`; a mismatch stops the update. Since v0.10.33 a damaged `SHA256SUMS` also stops the update with an error.
- Since v0.10.33 this also works when the node has a different CPU architecture from the panel: the panel uses the node binary for the node's architecture from `node-dist`, which holds the node binaries of all supported architectures. Nodes older than v0.10.33 running on a different architecture from the panel need one manual update first.
- The button is disabled when the node is offline, when the node already runs the panel's version or a newer one, or when the local files for the node's architecture are missing (the tooltip says why).
- Only a signed-in sudo admin can use it; API tokens cannot. Nodes older than v0.7.25 still need one manual update first.
- The other ways stay the same: **Update agent** uses the configured release repository, and **Upload a release file** installs an archive you upload.

## Core versions side by side

Each server keeps many versions of each core in `/opt/paqet/cores/CORE/VERSION/`. You can:

- install any release (older ones too), or upload a binary;
- set the **default per core**, override it **per tunnel**, pin, remove unused versions, garbage-collect;
- roll a tunnel back to its previous version.

Changing a default or an override restarts the affected **running** tunnels and health-checks them; if one fails, all of them go back to their previous binary. Third-party cores (BackPack, rathole, WatTunnel, Rakhsh, C-Tunnel, WaterWall) only install releases whose sha256 is pinned in the panel.

paqet core sources on the Updates page: **custom cores** (`behzadea12/Paqet-Tunnel-Manager`, default), **upstream** (`hanselime/paqet`) and **own** when `updates.core_repo` is set.

## Rollback

Keep the previous release folder. To go back, install it again:

```bash
cd paqet-release-v0.10.30-linux-amd64
sudo bash install.sh panel --from . --yes
```

The panel refuses a downgrade from its own Updates page; the shell install from a folder is the manual way back. Take a backup before every update.

Going back from v0.10.7 or newer to **v0.10.6 or older**: older panels cannot read compressed snapshots. Stop the panel, back up `panel.db`, and run `paqet-panel snapshots decompress` with the newer binary first (see [Command line](/en/reference/cli#snapshots-v0-10-9)).

`update-guard.sh` watches self-updates. After 3 starts of the new version without confirmation that it is healthy, the next start automatically restores the previous binary.

## Backup and restore

**Settings → Backups** downloads a tar.gz with a consistent copy of the database, `panel.yaml`, the PKI (node CA and the key that seals stored secrets) and all local tunnel configs, optionally every node's tunnel configs, optionally encrypted with a passphrase (scrypt + AES-256-GCM). Scheduled backups (1 to 168 hours, keep N, optional Telegram upload for encrypted archives) are stored in `DATA_DIR/backups`.

::: danger
An unencrypted backup contains every secret. Treat it like the server's root password.
:::

Restore offline:

```bash
sudo systemctl stop paqet-panel
sudo -u "$(stat -c %U /var/lib/paqet-panel)" /opt/paqet-panel/bin/paqet-panel restore \
  -config /etc/paqet-panel/panel.yaml -in backup.tar.gz.enc -passphrase-file pass.txt \
  [-restore-config] [-restore-tunnels] [-restore-node-tunnels]
sudo systemctl start paqet-panel
```

**Snapshots** (Settings → Snapshots) are taken automatically before big changes and can be restored from the UI.
