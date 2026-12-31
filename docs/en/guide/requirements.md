# Requirements

## Servers

| | Panel | Node |
|---|---|---|
| OS | Linux with systemd (Ubuntu 24.04 / Debian 12 recommended) | same |
| Architecture | amd64, arm64 (release archives also exist for armv7, 386, riscv64) | same |
| RAM / disk | small: one Go process + SQLite | smaller |
| Root | for the installer only | for the installer only |

::: warning polkit
The panel and agent run **without root**, using a polkit rule to start/stop only their own units. That needs polkit with JavaScript rules (polkit ≥ 0.106, e.g. Ubuntu 24.04, Debian 12). On Ubuntu 22.04 (polkit 0.105) install with `--root`.
:::

Cores have their own needs: paqet raw modes (kcp, quic, icmp, pck…) need `libpcap` and the core's NOTRACK / RST-drop iptables rules, which you add yourself as root (the panel does not add these paqet rules, although it can manage other tunnel firewall rules automatically). WaterWall has builds per CPU level (see [WaterWall](/en/cores/waterwall)).

## Ports

| Port | Who listens | Who must reach it |
|---|---|---|
| `8480/tcp` | panel, on `127.0.0.1` by default | you, via `ssh -L` |
| `443/tcp` or your `--port` | panel with a domain (HTTPS) | your browser |
| `80/tcp` | panel, only for ACME HTTP-01 (domain + port other than 443) | Let's Encrypt |
| `9443/tcp` (default) | **paqet-node** | **only the panel's IP** |
| tunnel ports | each tunnel | the other side of the tunnel |

Full details: [Ports and firewall](/en/network/ports).

## Network between servers

- The panel must be able to open a TCP connection to every node's agent port.
- A node never connects to the panel; nodes behind NAT work if a port is forwarded to the agent ([NAT servers](/en/network/nat)).
- The panel host needs HTTPS to GitHub only for online installs and updates; offline installs use `--from DIR`.
