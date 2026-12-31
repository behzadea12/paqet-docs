# Tunnels

**Tunnels** has five tabs: **List**, **Map**, **Pairs**, **Fallback groups** and **Suggestions** (the last three appear when there is something to show).

## List

Every tunnel of every core on the panel host and all nodes, with state, server, core, role, protocol, endpoint and tags. Search and filter by name, server, core, state and tag. Select several to start, stop, restart or tag them together, or **Delete** them together: a confirmation lists the selected tunnels, and a failure is reported per tunnel (v0.10.12). Tunnels made outside the panel and tunnels from extra config folders are skipped by bulk delete; delete those one by one. After a delete the selection follows the list.

The list covers the panel host and every enrolled node, including tunnels made outside the panel and tunnels from extra config folders (shown with their folder label). Tunnels on nodes have the same actions as tunnels on the panel host.

Tunnels made outside the panel (a core's own installer, community scripts, hand-written units) are found automatically and managed **in place**: same file, same unit, nothing adopted or duplicated. The panel scans units at start and every 10 seconds.

## Map

A graph of servers and the tunnels between them, with port clashes highlighted. A clash between units that are not running is shown as a soft warning ("would clash if both were started").

## Create a tunnel

**New tunnel** asks for:

1. **Core**: paqet first, then GOST v3, GOST v2, WaterWall, BackPack, Rakhsh, WatTunnel, C-Tunnel, rathole.
2. **Template**:
   - **Two-sided**: pick both servers (panel host, a node, or a manual address for a server not in the panel). Addresses and a port free on both are filled in; both sides are created together and the first is removed if the second fails.
   - **One side** on the server you pick.
   - **Blank** skeleton in the core's own format.
3. **Options** of the template (transport, ports, forwards, reverse…). New paqet tunnels also get the core's own default values for the core version on that server.

Fields that need a newer core than the one installed stay visible but **locked**, with the version they need.

## The tunnel page

The header shows state, start / stop / restart, peer, PID, core version and resources. Tabs:

| Tab | What it does |
|---|---|
| **Form** | Every option of the core, grouped, with the core default and a **Use** button next to each field. The config key next to a field is shown only when **Show config keys** is on in the appearance settings (v0.10.12). |
| **YAML / JSON / TOML / ENV** | The raw file. Save the full text, or merge a snippet (`key: ~` / `null` deletes a key). |
| **Logs** | Last 300 journal lines, then live. **Diagnose** explains known failure patterns since the last start. |
| **Traffic** | Charts per minute / hour / day. |
| **Version** | Core version for this tunnel (default or an override), rollback. |
| **History** | Earlier versions of the config with one-click revert; drafts. |
| **Advanced** | Pair link, privileges (WaterWall), keys that have no field, maintenance. |

## Safe editing

- Every save is **validated** first; errors block the save, warnings do not. gost, BackPack and Rakhsh configs are also checked by the real binary.
- **Dry run** shows the diff without writing.
- **Unknown keys and comments are kept** on form saves.
- **Opt-in keys** (for example reverse) ask for a second confirmation.
- Snapshots are taken before big changes.

## Tunnel test

**Test** runs on the server where the tunnel runs:

1. Endpoint probe: 3 TCP connects to the server endpoint (min/avg/max).
2. Through-tunnel probe: 3 HTTPS requests through the tunnel's local SOCKS5/HTTP proxy (default `https://www.gstatic.com/generate_204`).
3. Optional throughput: a download through the proxy (capped by size).

Forward-only tunnels get the endpoint probe and a note. Pairs have a stronger test, see [Pairs](/en/guide/pairs#test-a-pair).

## Suggestions

Changes proposed from measurements (for example high retransmits). Each shows the exact keys (current → suggested), the measurement, expected effect and risk. **Preview** shows the diff; **Apply** on a pair changes both sides together.

Since v0.10.13 loss is not estimated from retransmits when the numbers cannot show it: DNS tunnels, no wire bytes, wire bytes below the payload, too little traffic, or more retransmits than the wire traffic could hold. The tunnel then shows why loss is not estimated, and no loss-based advice is given on that evidence or on the node's link loss in its place. Rounds marked **Not measurable** are left out too (see [Link quality](/en/guide/overview#link-quality)).

## Delete

Deleting stops and disables the unit, then removes the config. If the unit could not be stopped the config is kept unless you force it.

## Tester (v0.10.0)

**Tunnels → Tester** compares protocols and core versions between two servers and recommends a primary and a backup. It needs an admin or sudo account with access to every server and no custom role.

1. Pick a server side and a client side (a node or the panel's own server), one or more core versions installed on both, and protocols from a preset (Quick, Full, UDP, TCP/TLS, DNS, CDN) or one by one. Settings a protocol needs (DNS domain, SNI, host, REALITY destination, carrier members) are checked before the start. A summary shows what will run, the estimated time and traffic, and the free test ports.
2. Each test runs on a temporary `pqtest-*` tunnel with its own ports, low priority, a memory limit and a one-hour hard stop, one at a time. **Real tunnels are never stopped or changed**, and everything temporary (units, configs, firewall rules) is removed at the end, on cancel and after a reboot. Since v0.10.12 the tester stops or removes only the temporary units it started itself.
3. Measured per protocol, direction and core: handshake time (end to end), latency and jitter, loss, download and upload speed, MTU (approximate, with a suggestion when large packets are lost), real-site checks (a site that cannot be judged is shown as unknown), CPU and memory of the test units, and the ports used. Failures are sorted into reasons (DPI reset after handshake, reset without SNI, SNI blocked, handshake timeout, silent drop, port blocked, missing setting, local error) with how sure the guess is.
4. Results: a primary and a backup recommendation from different protocol families, a ranked table with core versions side by side, an optional long stability test (10-30 minutes, a switch in the summary, off by default), compare two runs, export as YAML or JSON, run again and delete. **Send to wizard** opens the new-tunnel dialog filled in; nothing is created until you confirm it there. Since v0.10.32 the ranked results table has an **Actions** column with **Send to wizard** on every row that passed, so any working protocol can be sent to the wizard, not only the recommended one. Since v0.10.33 it opens the dialog with the core that was tested (any of the 9 cores, also when that core is installed only on nodes), with that core's pair template and options. Since v0.10.34 it also passes the two servers of the run: the dialog pre-selects the Iran-side and foreign-side servers and starts at the next step instead of asking for the servers again (**Back** returns to the server step).

**Ports:** Normally each test uses a free port block from 20000–59999 that is free on both servers. Since v0.10.34, the **CDN** preset and any protocol over a CDN-capable transport (ws, wss, wsmux, wssmux, h2, grpc and similar — `wsmux`/`wssmux` added in v0.10.35) use a free CDN-compatible port instead: TLS transports prefer 8443, 2053, 2083, 2087 and 2096, plain transports prefer 8080, 8880, 2052, 2082, 2086 and 2095. If all of them are busy, the run log says so and a normal test port is used. Open these ports in the firewall of both servers.

When a server link gets weak during a test, the tester slows down by itself so real traffic is not hurt. A notification when a run ends (panel and/or Telegram) can be turned on; it is off by default.

### Other cores (v0.10.16)

The Cores step also lists **GOST v2, GOST v3, WaterWall, BackPack, Rakhsh, WatTunnel, C-Tunnel and rathole** when the core is installed on both servers. Since v0.10.17, step 2 lists the cores first, paqet on top, and opening a core shows its installed versions as checkboxes, so several versions of one core and several cores can be tested in one run. Their modules are named `core:transport` (for example `gost3:tls`, `rathole:noise`). Each test runs the panel's own pair template of that core as a forward from the client's test port to Tester's measurer on the server, so it measures what the tunnel itself carries; real-site checks do not apply. Cores that work only one way (BackPack, Rakhsh, C-Tunnel, rathole: the Iran side listens) run only in that direction; GOST v3 and WaterWall run both ways, GOST v2 and WatTunnel direct only. Presets: one per core and **Other cores**.

A direct test needs the client (Iran) side to reach the server's test port. On links that slow down outgoing connections from Iran after the first packets, direct modules fail with a read timeout while reverse modules pass; that is the network, not the core.
