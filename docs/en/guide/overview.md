# Overview pages

The **Overview** section (first item in the sidebar) has four tabs.

## Summary

The dashboard: tunnel counts across the panel host and every node (running, failed, stopped), node status, panel health, CPU/RAM/disk/network of the panel host, and a **Cores** tile per server with the default version of each core ("not installed" when missing).

## Now

What needs attention right now: active alerts, failed units and recent notifications, with links to the tunnel or node.

## Statistics

| Tab | Shows | Source |
|---|---|---|
| Traffic | rx/tx per tunnel, node, core, protocol or tag; top N; totals | systemd IP accounting of each tunnel unit |
| Servers | CPU, RAM, disk, network per host | panel sampler and node heartbeats |
| Tunnel health | uptime %, restarts, link latency and loss | monitor samples and link probes |
| Proxy routes | requests and bytes per route | the reverse proxy's metrics |

For paqet tunnels the core's own accounting (payload vs wire bytes, overhead, efficiency) is shown too. Ranges 1h / 24h / 7d / 30d / custom, filters, and **CSV export**. Retention (default: raw 48 h, hourly 90 days, daily 730 days) is set under **Settings → Retention**.

::: tip
Tunnels created by other scripts whose units have no `IPAccounting=yes` show traffic as "no data". The panel does not modify those units.
:::

## Link quality

Every minute the panel TCP-connects to each node's agent address, and asks every node to connect to every other node (3 attempts, 2 s timeout). Latency, loss and jitter are drawn over time. Fallback-group probes show up here too.

**Not measurable** (v0.10.13): a node-to-node check to the agent port (9443) fails whenever the other node's firewall lets only the panel reach that port. Such rounds, while both nodes answer the panel, are stored as **Not measurable**, never as loss, and are left out of loss averages, the Statistics table, suggestions and alerts. The page explains each case: why, what it means (the tunnels are not affected) and what can be done.

**Ping probe** (v0.10.13): a node can measure a link with ICMP echo requests (loss, latency, jitter), sent by the node agent without extra privileges and without a firewall change. Each node's method is set on the Links page:

| Method | What is used |
|---|---|
| **Auto** (default) | the agent port first, ping when that port is filtered |
| **Agent port** | TCP to the agent port; an optional `host:port` probe target can be set |
| **Ping** | ICMP echo to the node's own address |

The ping probe needs the v0.10.13 node agent or newer. If ping is not allowed for the node service (`net.ipv4.ping_group_range`), the link shows **Not measurable** with that reason.

## Alerts

Alerts (tunnel down/up, node offline/online, paqet fallback active, group failover, backup failed, …) go to Telegram and other channels set under **Settings → Telegram / Notifications**. A down alert is sent after two failed checks in a row. Tunnels can be muted; a pair in maintenance mode is muted automatically.
