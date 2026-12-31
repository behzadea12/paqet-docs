# Pairs: direct and reverse

A **pair** is the two sides of one link, usually an Iran server and a foreign server, managed as one: a status card, drift check, "change both" edits, export/import, clone, maintenance mode and a real data test.

## Direct vs reverse

| | Direct | Reverse |
|---|---|---|
| Who dials | Iran dials the foreign server | The foreign server dials Iran |
| Iran ↔ abroad | Often cut after the first ~10–20 KB | Passes reliably |
| Wizard default | Only for transports without reverse | **Yes for paqet carrier pairs** |

A direct TCP flow from Iran to abroad is frequently cut after a few kilobytes: the handshake or banner gets through, real traffic does not. Flows opened from abroad towards Iran pass. That is why both pair wizards start paqet carrier pairs in reverse.

::: warning Choosing direct
Switching a carrier pair to direct shows a warning in the wizard and the API. Use it only after testing that direct passes on your route.
:::

Reverse is an **opt-in key**, so saving asks for a second confirmation. Standalone kernel protocols and `cdn` have no reverse mode.

### Reverse in other cores

| Core | Reverse |
|---|---|
| GOST v3 | **Iran ← foreign reverse relay** template: relay with `bind` on Iran, forwards become `rtcp`/`rudp`, connector with `nodelay: true` |
| WaterWall | Reverse nodes (ReverseClient / ReverseServer) |
| WatTunnel | reverse legs |
| BackPack | reverse mode in the template |
| Rakhsh | entry / exit sides |

## Test a pair

The pair **Test** sends real data, not just a connect:

- forwards to SSH send a client identification first;
- other targets get a probe line;
- an echo target gets a **2 MB bulk echo**.

A route that cuts flows after the first kilobytes therefore **fails** the test instead of passing on a banner. The **pair speed test** downloads through the tunnel's SOCKS5/HTTP listener, or through a forward when there is none; if nothing comes back (TLS timeout, EOF, reset) the result says so and suggests reverse.

## Drift and "change both"

If the two sides disagree (key, protocol, port), the pair card shows it. **Change both** applies one patch to both sides with a dry run first, and rolls back the first side if the second fails.

## Detected pairs

Without a stored link the panel still finds the peer from the two configs (same endpoint). Since v0.10.17 detected pairs whose two sides are both panel tunnels are saved, so they survive restarts and show without a new detection; a pair unlinked by hand is remembered. WaterWall pairs are detected too. You can also link a pair yourself under **Pair** on the tunnel page.

## Maintenance mode

Turns the pair off in the right order (client first) and on again (server first). Alerts are muted; units stay enabled at boot.
