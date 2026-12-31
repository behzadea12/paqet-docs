# FAQ

**Is there a default username or password?**
No. Create the first admin with `paqet-panel admin create` on the server.

**Will installing or updating the panel restart my tunnels?**
No. Panel and node installs and updates never restart tunnels. Changing a core version does restart the tunnels that use it (with automatic rollback).

**Can the panel manage tunnels I made by hand or with another script?**
Yes, for every supported core. They are found and managed in place.

**Do all nodes use port 9443? Doesn't that clash on the panel server?**
They can all use 9443. Each listens on its own server; the panel only makes outgoing connections to them. Only two agents on one server would clash.

**Does a node need a domain or an SSL certificate?**
No. The panel issues the node's mTLS certificate at enrollment. If you use a domain for the node address, set it to DNS only in Cloudflare.

**I deleted a node and added it again, now it's offline.**
Re-enroll it on the node: `install.sh node --reenroll --token NEW_TOKEN --yes`, then Enroll. See [Troubleshooting](/en/guide/troubleshooting#offline-after-deleting-and-adding-the-node-again).

**My server is behind NAT with few ports.**
Use `--node-listen` with the internal port and the public `IP:port` in the panel. See [NAT servers](/en/network/nat).

**Can I put a node agent on the panel server?**
Don't. The panel already manages its own host.

**Why does the wizard pick reverse?**
Between Iran and abroad direct flows are usually cut after a few KB; reverse passes.

**Does it run on ARM?**
Releases are built for amd64 and arm64 (archives for armv7, 386 and riscv64 too). WaterWall has amd64 and arm64 builds.

**Do I need a domain for the panel?**
No, but it's recommended for HTTPS. Without one the panel stays on localhost and you use an SSH tunnel.

**Which paqet core versions are supported?**
The panel knows cores up to 4.68.0 (defaults, gates, forms). Newer cores run; their new keys can be edited in YAML.

**Where are my tunnel configs?**
`/etc/paqet`, `/etc/gost3`, `/etc/gost2` and `/etc/CORE-tunnels`. See [Files and paths](/en/reference/files).

**How do I move the panel to another server?**
Take an encrypted backup, install the panel on the new server, restore with `paqet-panel restore … -restore-config -restore-tunnels`, then point nodes' firewalls to the new panel IP. The node CA is in the backup, so nodes stay enrolled.
