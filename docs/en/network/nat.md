# NAT servers

Some VPS (NAT VPS) share one public IP and give you a few forwarded ports: public port `X` on the shared IP reaches internal port `Y` on your server. paqet works there, with two rules.

## 1. The agent

The panel dials the node at the **address you type in the panel**, and the agent listens on **`--node-listen` inside the server**. On NAT they can differ:

| Where | Value |
|---|---|
| Panel → Add node → address | `PUBLIC_IP:PUBLIC_PORT` (what the panel can reach) |
| Node `--node-listen` | `0.0.0.0:INTERNAL_PORT` (what the forward points to) |

::: warning The generated command uses the address port
The install command shown by the panel adds `--node-listen 0.0.0.0:PORT` with the **port from the address you typed**. If your provider maps public 20123 → internal 9443, change the command to `--node-listen 0.0.0.0:9443` (the internal port) before running it.
:::

The easiest setup: pick one of your forwarded ports whose public and internal numbers are the same, and use it for both.

```bash
# example: provider forwards public 40123 -> internal 40123
# panel: address 198.51.100.7:40123
sudo bash install.sh node --token pqn1.xxxx --node-listen 0.0.0.0:40123 --yes
```

Check from the panel host: `nc -vz 198.51.100.7 40123` must connect.

## 2. Tunnels

- With only a handful of open ports, put the tunnel on a forwarded port, and prefer **reverse** with the NAT server as the side that **dials** (it needs no inbound port).
- Raw paqet modes read and write packets on the interface; behind provider NAT they may not work. Use kernel (carrier) protocols there.
- In templates, the "public IP" of a NAT server is the shared IP; check the filled-in address.

## Changing the port later

1. Edit the node's address in the panel.
2. On the node: `install.sh node --from . --node-listen 0.0.0.0:NEWPORT --yes` (or the online one-liner). The listen address is kept on upgrades unless you pass this flag.
