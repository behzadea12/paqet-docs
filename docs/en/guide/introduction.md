# What is paqet?

**paqet** is a tunnel management system for links between Iran and servers abroad. It has three parts:

| Part | What it is | Where it runs |
|---|---|---|
| **paqet-panel** | One Go binary with an embedded web UI (React) and a SQLite database | One server (the *panel host*) |
| **paqet-node** | A small agent the panel talks to over mutual TLS | Every other server you want to manage |
| **Cores** | The programs that actually carry traffic: paqet (default), GOST v2/v3, WaterWall, BackPack, Rakhsh, WatTunnel, C-Tunnel and rathole | Panel host and nodes |

The panel writes each tunnel's config, runs it as a sandboxed systemd unit, reads its logs and traffic, tests it, and keeps several versions of every core side by side.

```
            browser (HTTPS or ssh -L)
                     │
              ┌──────▼──────┐   mTLS (panel dials node, port 9443)   ┌────────────┐
              │ paqet-panel │ ─────────────────────────────────────▶ │ paqet-node │
              │ panel host  │ ─────────────────────────────────────▶ │ paqet-node │
              └──────┬──────┘                                        └─────┬──────┘
                     │ systemd                                             │ systemd
              tunnels on the panel host                           tunnels on each node
                     ▲═════════════ tunnel traffic (core to core) ═════════▲
```

## What you can do with it

- Create **both sides of a tunnel in one step** (a *pair*), on two servers you pick. Carrier pairs start in **reverse**, which passes between Iran and abroad.
- Edit every core option in a **form** or as **raw text** (YAML, JSON, TOML or env), with validation, dry run, history and revert. Unknown keys and comments are kept.
- **Find and manage tunnels made outside the panel** (core scripts, community scripts, hand-written units) in place.
- Watch **traffic, link quality, health and alerts** (Telegram), run a **tunnel test** and a **pair speed test**.
- Put several tunnels behind one port with a **fallback group** that switches automatically.
- Serve several local services behind one port with the built-in **reverse proxy** (Caddy).
- **Update** the panel, nodes and cores with checksums and automatic rollback; back up and restore everything.
- Use the same features from scripts with the **REST API** and scoped tokens.

## Design rules

- **No default password.** You create the first admin on the server.
- **Panel on loopback by default** (`127.0.0.1:8480`); it only binds a public address when you ask.
- **The panel dials nodes, never the other way.** A node exposes one TCP port, which you firewall to the panel's IP.
- **Least privilege.** Panel and agent run as their own users with no capabilities; each tunnel runs as user `paqet` with only the capabilities its core needs.
- **Never touches running tunnels by surprise.** Installing or updating the panel or a node does not restart tunnels.

## Next

- [Concepts](/en/guide/concepts) explains the words used in these docs.
- [Requirements](/en/guide/requirements) lists OS, CPU and ports.
- [Quick start](/en/guide/quick-start) gets a panel, a node and a first pair running.
