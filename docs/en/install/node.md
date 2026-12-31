# Install a node

A node is any server the panel manages remotely. It runs `paqet-node`, which listens on **one TCP port (default 9443)**. The panel connects to it; the node never connects to the panel.

## Automatic setup over SSH (v0.10.15)

**Nodes → Add node → Automatic (SSH)** installs and enrolls the node without typing anything on the server: give the server address and the SSH login, and the panel copies the node files from the panel server, opens the agent port for the panel in the server's firewall, installs, enrolls and shows each step. Existing tunnels keep running. If SSH to the server is blocked, use the manual steps below. Details: [Nodes page](/en/guide/nodes).

## Manual steps

1. In the panel: **Nodes → Add node**. Enter a name and the **address the panel should dial**, `HOST:PORT` (IP or a DNS-only name). Choose the auth mode (`mtls`, the default).
2. The dialog shows, once:
   - an **install command**, e.g.
     ```bash
     curl -fsSL https://github.com/behzadea12/Paqet-Panel/releases/download/v0.10.46/install.sh | sudo bash -s -- node --token pqn1.xxxx --version v0.10.46
     ```
     If the address port is not 9443, the command adds `--node-listen 0.0.0.0:PORT` with **the same port**.
   - a manual command (`PAQET_NODE_TOKEN=… paqet-node serve --listen 0.0.0.0:PORT`) for an agent you start yourself.
3. Run the install command on the server as root. The agent starts and logs `waiting for enrollment by the panel`.
4. Firewall the agent port so only the panel's IP can reach it.
5. Since v0.10.15 the panel enrolls the node by itself once the agent answers and shows the progress (waiting, enrolling, online); you do not need to click **Enroll**. The panel issues the node certificate and the node turns **Online**.
6. Delete `/etc/paqet-node/token.env` (the installer reminds you). After enrollment the token is useless.

The join token is valid for **1 hour** and single use. If it expires or is lost, use **New join token** on the node; the old one stops working. The panel stores only the token's SHA-256.

## Node flags

| Flag | Default | Meaning |
|---|---|---|
| `--token TOKEN` | | Join token (or `PAQET_NODE_TOKEN`). Written to `/etc/paqet-node/token.env` (0600). |
| `--node-listen ADDR` | `0.0.0.0:9443` | Where the agent listens. On an upgrade the current address is kept unless you pass this. |
| `--reenroll` | | Enroll again even though the node is enrolled (new panel, deleted and re-added node). Old credentials move to `/var/lib/paqet-node/reenroll-TIME/`. |
| `--paqet-binary PATH` | keep current | Default paqet core for tunnels the panel creates on this node. |
| `--paqet-instance LABEL=DIR` | | Extra paqet config folder (repeatable), for example `fr=/etc/paqet-fr`. Its tunnels show as `LABEL-NAME`; the panel can edit, start, stop and restart them but not create new ones there. Folders already used by `paqet-LABEL-NAME.service` units are found without the flag. |
| `--no-paqet-instance` | | Drop extra folders set earlier. |

Common flags (`--from`, `--version`, `--yes`, `--dry-run`…) are in [install.sh flags](/en/install/flags).

## Node management menu (`paqet-panel`)

Run `paqet-panel` as root on any node (or `sudo bash install.sh --menu`) and choose **Node** for an 8-action submenu:

1. **Install node** (GitHub, direct URL, or local archive).
2. **Upgrade / downgrade node** (keeps last 5 backups in `/var/backups/paqet-installer/`, health-checks, and rolls back automatically on failure without restarting tunnels).
3. **Manage core versions** (install/remove side-by-side versions of all 9 supported cores).
4. **Change listen address / port** (checks for busy ports, updates systemd unit, and rolls back on failure).
5. **Re-enroll node** (rotates credentials with a new panel join token).
6. **Connection info & logs** (enrollment certificate expiry, token status, recent logs).
7. **Status & logs** (service state, version, listen address, journal tail).
8. **Uninstall node** (keeps tunnels by default; requires confirmation for purge/tunnel removal).

## Re-enroll a node

Needed when you **delete a node and add it again**, move it to **another panel**, or its credentials were lost.

```bash
# on the node, with the NEW token from the panel
sudo bash install.sh node --reenroll --token pqn1.NEW --yes
```

Then click **Enroll** in the panel. Without `--reenroll` an enrolled agent ignores the token and logs:

```
node already enrolled; join token ignored (remove it from the service environment, or run install.sh node --reenroll --token <token> to enroll again, e.g. with another panel)
```

From the panel, **Re-enroll** in the node menu first asks the agent to wipe its credentials (works only while the node is reachable), then shows a new token. Tunnels keep running in every case.

## Auth modes

| | `mtls` (default) | `tls_api_key` |
|---|---|---|
| Token | `pqn1.SECRET.CA-FINGERPRINT` | `pqk1.SECRET` |
| Node identity | certificate from the panel CA, name `node-ID.paqet` | self-signed certificate whose fingerprint the panel pins |
| Panel identity | client certificate from the panel CA | `X-API-Key` header |
| Rotation | re-enroll | "Rotate API key" or re-enroll |

## Removing a node

**Delete** in the panel first asks the agent to wipe its credentials (best effort, recorded in the audit log), then removes it from the panel. **Tunnels on the server keep running.** To remove the agent itself: `install.sh uninstall node` ([Uninstall](/en/install/uninstall)).
