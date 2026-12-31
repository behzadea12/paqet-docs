# Nodes page

**Nodes** lists the panel host and every node as cards or a table: status (Online / Offline / Pending), address, agent version, hostname, installed cores and CPU / RAM / disk.


> **SSH host-key pinning (v0.10.35):** When adding a node automatically over SSH, you can optionally provide the server's **Expected SSH host key** (`expected_host_key`) fingerprint to verify the remote SSH server before connecting.

## Adding a node (v0.10.15)

**Nodes → Add node** has two modes:

- **Automatic (SSH)**: enter the name, an optional label, the server address, the SSH user, port and password (and the sudo password if the user is not root). The panel connects over SSH, copies the node files from the panel server, allows the agent port from the panel's address in the server's firewall, installs and starts the node, enrolls it and shows every step live. Existing tunnels on that server are not restarted and appear in the panel. The passwords are used once and never stored. If a step fails, the dialog says where it stopped and offers **Try again** or **Use manual setup**.
- **Manual**: enter the name and address and run the shown install command on the server. The panel then enrolls the node by itself (no **Enroll** click needed) and shows the progress. The join token is kept until enrollment finishes or it expires, so closing the dialog does not lose it; a pending node has **Continue setup** to show the command again.

Only the name and the server IP are needed; port 9443 is added automatically. Auth mode and a custom port are under **Advanced**. See [Install a node](/en/install/node).

## Node settings (v0.10.15)

- **Label**: a display name (also Persian) shown instead of the name; the name stays the id in the API and logs.
- **Disable**: the panel stops contacting the node; its tunnels keep running and its credentials stay.
- **Request timeout**: 0 = default, or 3-120 seconds for slow links.
- **Reconnect**: drops the old connection and checks the node right away. No tunnel is restarted.
- After an address change the panel tests the new address at once and shows the result. An address already used by another node gives a warning.
- Rotating the API key asks for confirmation first.
- The node page has tabs: **Tunnels**, **Cores & versions**, **Node update** and **Service log**.

## Node page

Open a node to see its tunnels, logs, core versions (install, default, remove), network info (interface, gateway MAC, public IP, CPU level) used to fill tunnel forms, and the agent's last error.

## Actions

| Action | What happens |
|---|---|
| **Check** | Poll the agent now (normally every 30 s, `nodes.heartbeat_interval`). |
| **Edit** | Change name or address (the address the panel dials). |
| **New join token** | For a pending node whose token expired or was lost. |
| **Re-enroll** | Asks the agent to wipe its credentials, marks the node pending, shows a new token. If the node is offline the wipe fails; then run `install.sh node --reenroll --token …` on the node. |
| **Rotate API key** | `tls_api_key` nodes only, no downtime. |
| **Update agent** | Install the full release on the node (Settings → Updates). |
| **Delete** | Best-effort wipe on the node, then remove it from the panel. Tunnels keep running. |

## Status values

- **Pending**: added, not enrolled yet.
- **Online**: the last heartbeat worked.
- **Offline**: the panel could not reach the agent; the last error tells why (timeout, refused, certificate). See [Troubleshooting](/en/guide/troubleshooting#node-offline).

If the panel cannot reach a node because TLS to its bare IP is reset while a plain TCP connection to the agent port works (a path that resets TLS without SNI), the enroll and reachability errors say so, and the node page shows a hint: add the node by a host name and keep the agent port (v0.10.6). The panel never changes the address itself.

Since v0.10.11 a connection to a node that silently died is replaced, so the node does not stay "disconnected" until the panel restarts. Since v0.10.12 a safe request that hits such a connection is retried once.

## How many nodes

There is no fixed limit. The panel polls at most 8 nodes in parallel. Every node can use the same agent port (9443): each listens on its own server, and the panel's connections to them are outgoing, so nothing is opened on the panel host. Only two agents on one server would clash.
