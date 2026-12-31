# WaterWall

**WaterWall** is a modular tunnel core: a config is a chain of **nodes** linked one after another (listeners, TLS, Reality, KCP, QUIC, mux, WireGuard, reverse, load balancing and more). The panel supports all **96 node types** of WaterWall v1.6.2 with their settings, defaults and help text, in every interface language.

| | |
|---|---|
| Pinned version | v1.6.2 |
| Config | strict JSON, `/etc/waterwall-tunnels/NAME.json` |
| Unit | `waterwall@NAME.service`, working directory `/var/lib/waterwall` |
| Check before save | panel schema check, then a trial run of the real binary on free loopback ports |

## Chain builder

- "+" between two nodes inserts a node that fits both sides, "×" removes one and relinks.
- Links whose layers don't fit are marked.
- Merge a partial JSON in the raw tab: objects merge key by key, lists replace, `null` removes a key.

## One file per tunnel

A panel tunnel file holds both WaterWall's core settings and its node list. On save the panel lists the file itself first in `configs` and, if there is no `log` block, sends every logger to the console, so logs show in the **Logs** tab instead of files.

## Builds per CPU

| arch | builds | default |
|---|---|---|
| amd64 | gcc-x64-old-cpu, gcc-x64 (x86-64-v3, AVX2), clang-x64 (v3), clang-avx512f-x64 (v4) | gcc-x64-old-cpu |
| arm64 | gcc-arm64-old-cpu, gcc-arm64 | gcc-arm64-old-cpu |

Each server reports its x86-64 level; the Versions tab offers only builds the CPU can run and preselects the recommended one.

## Privileges

Nodes that need a TUN device or raw sockets get a "privileged" badge. The tunnel's **Advanced** tab shows the exact drop-in to grant and lets you apply it. A tunnel that won't start often just needs this.

## Templates

`tunnel-pair` with TCP, KCP, TLS or Reality transport, and a simple port forward.

Upstream: [WaterWall docs](https://radkesvat.github.io/WaterWall-Docs/).
