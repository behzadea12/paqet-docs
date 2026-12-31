# Troubleshooting

Start with the logs: `journalctl -u paqet-panel -n 100`, `journalctl -u paqet-node -n 100`, and the tunnel's **Logs** tab (with **Diagnose**).

## Node offline

Check in this order:

1. **Agent running?** `systemctl status paqet-node`.
2. **Reachable from the panel?** On the panel host: `nc -vz NODE_IP 9443` (your port). If it fails: firewall, wrong port, or NAT mapping.
3. **Address right?** It must be the address the panel can dial (public IP:port), see [NAT servers](/en/network/nat).
4. **Last error** on the node card: `timeout` / `refused` = network; `certificate` / `tls` = enrollment problem (below).

### Offline after deleting and adding the node again

**Symptom:** the node was online, you deleted it in the panel and added it again; now it never comes online. The node log shows:

```
node already enrolled; join token ignored (remove it from the service environment, or run install.sh node --reenroll --token <token> to enroll again, e.g. with another panel)
```

**Why:** deleting a node in the panel tries to wipe the node's credentials, but only if the panel can still reach it. If it couldn't (wrong port, NAT, firewall), the node keeps its **old certificate** from the old panel record, ignores the new token, and the panel (which pins the new record) rejects it.

**Fix:**

1. Panel: open the node → **New join token** (or add it again) and copy the token.
2. Node:
   ```bash
   sudo bash install.sh node --reenroll --token pqn1.NEW --yes
   # or the online one-liner with --reenroll added
   ```
   The old credentials move to `/var/lib/paqet-node/reenroll-TIME/`.
3. Panel: **Enroll**. Then delete `/etc/paqet-node/token.env`.

### Online for a minute, then offline

Typical for a **Cloudflare-proxied domain** (orange cloud) as the node address: the panel ends up talking to Cloudflare, which cannot present the node's mTLS certificate and does not proxy most ports. Set the record to **DNS only** (grey cloud) or use the IP. See [TLS and mTLS](/en/network/tls).

Other causes: the IP or port changed (edit the address), or a NAT mapping that points elsewhere.

### "Do I need an ACME / Let's Encrypt certificate on the node?"

**No.** The panel issues the node's mTLS certificate at **Enroll**. A certificate you got with acme.sh or certbot is not used by the agent and there is no field for it. Domains on nodes are optional; if you use one, it must be DNS only.

### "join token is invalid or expired"

Tokens last 1 hour and are single use. Create a **New join token**.

## Node on a NAT VPS

The panel dials `PUBLIC_IP:PUBLIC_PORT`; the agent must listen on the **internal** port the provider forwards to. The install command from the panel uses the port you typed for `--node-listen`; change it to the internal port if they differ, or pick a forwarded port with equal numbers. Details: [NAT servers](/en/network/nat).

## The pair connects but no traffic passes

Classic Iran ↔ abroad filtering: the first few KB pass, then the flow is cut. Switch the pair to **reverse** and run the pair **Test** again (2 MB echo). See [Pairs](/en/guide/pairs).

## A paqet raw tunnel won't connect

- Interface, IP and router MAC correct? (`paqet iface`)
- `libpcap` installed?
- NOTRACK and RST-drop rules on **both** sides ([paqet firewall rules](/en/cores/paqet#firewall-rules)).
- Provider NAT or filtering may block raw modes; try a kernel carrier.

## Installer says a port is busy

The message names the unit and PID and the command to retry. Free the port, use another (`--node-listen`, `--port`), or add `--stop-conflicting`.

## No HTTPS certificate for the panel

- Port other than 443: port 80 must be free and reachable (HTTP-01).
- Domain must point straight at the server (not Cloudflare-proxied).
- Or use a certbot certificate in `/etc/letsencrypt/live/DOMAIN/`.
- Watch `journalctl -u paqet-panel` for ACME errors.

## Panel won't open

`systemctl status paqet-panel`. Default install listens on `127.0.0.1:8480` only: use `ssh -L 8480:127.0.0.1:8480 root@SERVER`.

## `unknown command "admin"`

Order: `paqet-panel admin create -config … --username …`.

## A field is locked

The tunnel's core version is older than the one that field needs. Install a newer version and select it on the tunnel's **Version** tab (or make it the default).

## GOST or another core "not installed"

The card says where the panel looked. Install a version under **Settings → Updates** (or the node page) and make it the default.

## WaterWall tunnel won't start

It may need TUN or raw-socket privileges: the **Advanced** tab shows the drop-in and lets you grant it. Also check the CPU build (old-CPU build on older CPUs).

## An update was rolled back

The new version failed its health check and the previous one was restored. See `journalctl -u paqet-panel` / `paqet-node` and the audit log.

## Telegram alerts don't arrive

**Send test** in Settings → Telegram; the panel host must reach `api.telegram.org` (or your mirror). Since v0.10.13 the alert chat must be a private chat, and bot alerts go to the linked accounts that may see the event.

## Security key (WebAuthn) unavailable

Needs HTTPS with a domain name. Use TOTP otherwise.

## Ubuntu 22.04 polkit error

polkit 0.105 has no JavaScript rules: install with `--root`.

## Traffic shows "no data"

The unit (made by another script) has no `IPAccounting=yes`. The panel doesn't change foreign units.
