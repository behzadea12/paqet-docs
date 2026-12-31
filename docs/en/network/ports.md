# Ports and firewall

## Ports the panel system uses

| Port | Service | Bind | Open to |
|---|---|---|---|
| 8480/tcp | paqet-panel | `127.0.0.1` by default | nobody (use `ssh -L`) |
| 443/tcp or `--port N` | paqet-panel HTTPS | `0.0.0.0` with a domain | admins' browsers |
| 80/tcp | ACME HTTP-01 (panel) | only with domain + port ≠ 443 | the internet (Let's Encrypt) during issue/renewal |
| 9443/tcp (default) | paqet-node | `0.0.0.0` | **only the panel's IP** |
| any | paqet-proxy listeners you create | as configured | clients |
| any | tunnels | per tunnel | the other side |

## Firewall the node port

Only the panel needs the agent port. Example with ufw on a node:

```bash
ufw allow from 203.0.113.10 to any port 9443 proto tcp
ufw deny 9443/tcp
```

Or with iptables:

```bash
iptables -A INPUT -p tcp --dport 9443 -s 203.0.113.10 -j ACCEPT
iptables -A INPUT -p tcp --dport 9443 -j DROP
```

The agent requires the panel's client certificate anyway, but closing the port avoids scans and noise.

## Same port on every node?

Yes. Each node listens on its own server, and the panel's connections to nodes are outgoing, so 9443 is not opened on the panel host. A conflict only happens with two agents on one server, or another program already on 9443 there (pick another port with `--node-listen`).

## Panel and node on one server?

Don't install an agent on the panel host; the panel manages that server itself. If you must (another panel manages it), the panel uses 8480/443 and the agent 9443, so they don't clash.

## Tunnel ports

- Two-sided templates pick a port that is **free on both** servers.
- Raw paqet modes (kcp, quic, icmp, pck, …) need the core's NOTRACK and RST-drop rules on the tunnel port; see [paqet](/en/cores/paqet#firewall-rules).
- The **Map** shows port clashes between tunnels.
- **Tools → Firewall** shows and cleans paqet-* rules safely.
