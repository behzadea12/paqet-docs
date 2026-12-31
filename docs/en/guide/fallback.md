# Fallback groups

A **fallback group** puts several tunnels that reach the same far side behind **one entry port**. The panel keeps the entry pointed at the healthiest member, in priority order.

```
clients ──► entry 0.0.0.0:8443 (gost3 "grp-NAME", TCP forward)
               ├─► #0 primary  paqet/p1  127.0.0.1:1080 ──► foreign
               ├─► #1 backup   gost3/g3  127.0.0.1:1081 ──► foreign
               └─► #2 backup   gost2/g2  127.0.0.1:1082 ──► foreign
```

## How it works

- **Entry**: a panel-managed GOST v3 tunnel `grp-GROUP` on the group's server, a plain TCP forward to the active member. GOST v3 must be installed there. Do not edit it by hand.
- **Members**: existing tunnels on the same server, in priority order. `endpoint` is the local address each serves (paqet SOCKS5, gost SOCKS5 or a TCP forward). All members must offer the same kind of service.
- **Health check** every 15 s per member: the unit must be running, and a probe must succeed at least once in 2 tries (3 s each):
  - `socks5` (default): CONNECT through the member to `probe_target` (any TCP `host:port` reachable on the far side). Tests the whole path.
  - `tcp`: connect to the endpoint only.
- **Policy**: the active member is dropped after `fail_after` (default 2) failures; a higher-priority member takes over again only after `recover_after` (default 5, about 75 s) healthy checks. If none is healthy, nothing switches.
- A switch restarts the entry, so open connections drop and clients reconnect. Outages are detected in about 30 s.

## Create one

**Tunnels → Fallback groups → New**: name, server, entry address, probe kind and target, thresholds, members with endpoints. Name and server cannot be changed later. Changing members resets the active one to the primary. History (last 200 switches) is on the group page; alerts `group_failover` / `group_recovered`.

## Limits

- TCP only; UDP is not failed over.
- The controller runs in the panel: if the panel is down, the entry stays where it is (it keeps working, it just does not switch).
- Probes measure reachability, not throughput.

paqet itself also has an in-core fallback (a backup transport when the primary fails); see [paqet](/en/cores/paqet).
