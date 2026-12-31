# rathole

**rathole** is a small reverse proxy for NAT traversal: a server with a public address and a client that dials it and exposes local services through it.

| | |
|---|---|
| Pinned | v0.5.0 (`rathole-org/rathole`) |
| Config | TOML (strict), `/etc/rathole-tunnels/NAME.toml` |
| Unit | `rathole@NAME.service` |
| Check | schema only (rathole has no check command) |

rathole publishes no checksum file, so the pinned sha256 in the panel is the only check. rathole tunnels made by other scripts are detected and editable like any other core.

Upstream: [github.com/rathole-org/rathole](https://github.com/rathole-org/rathole)


## Transports (rathole docs/transport.md)

| `transport.type` | What it is | Use |
|---|---|---|
| `tcp` (default) | plain TCP, no encryption | trusted path, or the service already encrypts |
| `tls` | TLS with a certificate (`hostname`, `trusted_root` on the client, a PKCS#12 on the server) | encryption with a real certificate |
| `noise` | Noise protocol (`Noise_NK_25519_ChaChaPoly_BLAKE2s` by default), keys instead of certificates | encryption without certificates |
| `websocket` | WebSocket, optionally over TLS | behind a CDN |

Each service has a `token` (or the shared `default_token`); both sides must have it. `nodelay` defaults to true; heartbeats: server `heartbeat_interval` 30 s, client `heartbeat_timeout` 40 s.


## Panel form, field by field

The tunnel editor groups the config into these sections (in this order). Labels and hints are the ones the panel shows; **Advanced** fields sit under the section's advanced toggle. Keys a section does not name are still editable under its "more options".

::: v-pre


### Server (Iran side) (`server`)

The server waits for the client and opens the service ports.

_shown only when it applies._

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `bind_addr` | Listen address | e.g. `0.0.0.0:2333` |  | For example 0.0.0.0:2333 for every interface. |
| `default_token` | Default token (secret) |  |  | Both ends must have the same token. A service may set its own. |
| `heartbeat_interval` | Heartbeat interval (s) (Advanced) | `30` |  | The server sends a heartbeat this often. |

### Transport (`server.transport`)

_shown only when it applies._

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `type` | Type | `tcp` |  |  |

### tcp settings (`server.transport.tcp`)

Every rathole transport runs over tcp.

_shown only when it applies._

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `nodelay` | No delay | `true` |  | Less latency for a little bandwidth. |
| `keepalive_secs` | Keepalive (s) (Advanced) | `20` |  |  |
| `keepalive_interval` | Keepalive interval (s) (Advanced) | `8` |  |  |
| `proxy` | Outgoing proxy (Advanced) | e.g. `socks5://127.0.0.1:1080` |  | For example socks5://127.0.0.1:1080. Empty = direct. |

### tls settings (`server.transport.tls`)

_shown only when it applies._

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `pkcs12` | PKCS#12 file | e.g. `/etc/rathole-tunnels/identity.pfx` |  | The server's certificate and key in one PKCS#12 file. |
| `pkcs12_password` | PKCS#12 password (secret) |  |  |  |
| `hostname` | Hostname (Advanced) |  |  | The name checked in the server's certificate. |
| `trusted_root` | Trusted root CA (Advanced) |  |  | For a self-signed server certificate. |

### noise settings (`server.transport.noise`)

Noise encryption without certificates: the server holds the private key, the client its public key.

_shown only when it applies._

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `local_private_key` | Local private key |  |  | base64; use "Generate key pair" and put the public key on the other side. |
| `remote_public_key` | Server public key (Advanced) |  |  | The server's public key (base64). |
| `pattern` | Noise pattern (Advanced) | `Noise_NK_25519_ChaChaPoly_BLAKE2s` |  | Both ends must match. |

### websocket settings (`server.transport.websocket`)

_shown only when it applies._

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `tls` | TLS |  |  |  |

### Client (foreign side) (`client`)

The client dials the server and delivers each connection to the local service.

_shown only when it applies._

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `remote_addr` | Server address | e.g. `203.0.113.10:2333` |  | The Iran server's address and port (the server's bind_addr port). |
| `default_token` | Default token (secret) |  |  | Both ends must have the same token. A service may set its own. |
| `heartbeat_timeout` | Heartbeat timeout (s) (Advanced) | `40` |  | The client reconnects after this long without a heartbeat. Must exceed the server's interval. |
| `retry_interval` | Retry interval (s) (Advanced) | `1` |  |  |

### Transport (`client.transport`)

_shown only when it applies._

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `type` | Type | `tcp` |  |  |

### tcp settings (`client.transport.tcp`)

Every rathole transport runs over tcp.

_shown only when it applies._

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `nodelay` | No delay | `true` |  | Less latency for a little bandwidth. |
| `keepalive_secs` | Keepalive (s) (Advanced) | `20` |  |  |
| `keepalive_interval` | Keepalive interval (s) (Advanced) | `8` |  |  |
| `proxy` | Outgoing proxy (Advanced) | e.g. `socks5://127.0.0.1:1080` |  | For example socks5://127.0.0.1:1080. Empty = direct. |

### tls settings (`client.transport.tls`)

_shown only when it applies._

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `hostname` | Hostname | e.g. `example.com` |  | The name checked in the server's certificate. |
| `trusted_root` | Trusted root CA | e.g. `/etc/rathole-tunnels/ca.pem` |  | For a self-signed server certificate. |
| `pkcs12` | PKCS#12 file (Advanced) |  |  | The server's certificate and key in one PKCS#12 file. |
| `pkcs12_password` | PKCS#12 password (Advanced, secret) |  |  |  |

### noise settings (`client.transport.noise`)

Noise encryption without certificates: the server holds the private key, the client its public key.

_shown only when it applies._

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `remote_public_key` | Server public key |  |  | The server's public key (base64). |
| `local_private_key` | Local private key (Advanced) |  |  | base64; use "Generate key pair" and put the public key on the other side. |
| `pattern` | Noise pattern (Advanced) | `Noise_NK_25519_ChaChaPoly_BLAKE2s` |  | Both ends must match. |

### websocket settings (`client.transport.websocket`)

_shown only when it applies._

| Key | Panel label | Default | Allowed / range | Panel hint |
|---|---|---|---|---|
| `tls` | TLS |  |  |  |

:::

## Every key the pinned core reads

Generated from the panel's schema of the pinned version (itself taken from the core's own configuration and docs). The panel validates every save against it. Descriptions are from the core's upstream documentation where it has a per-key reference, otherwise from the panel hint.

::: v-pre

| Key | Type | Default | Allowed / range | Description |
|---|---|---|---|---|
| `server.bind_addr` | string (required) |  | format `hostport` | For example 0.0.0.0:2333 for every interface. |
| `server.default_token` | string (secret) |  |  | Both ends must have the same token. A service may set its own. |
| `server.heartbeat_interval` | uint | `30` |  | The server sends a heartbeat this often. |
| `server.services.*.type` | string | `tcp` | `tcp`, `udp` |  |
| `server.services.*.bind_addr` | string (required) |  | format `hostport` | For example 0.0.0.0:2333 for every interface. |
| `server.services.*.token` | string (secret) |  |  | Both ends must have the same token. |
| `server.services.*.nodelay` | bool |  |  | Less latency for a little bandwidth. |
| `server.transport.type` | string | `tcp` | `tcp`, `tls`, `noise`, `websocket` |  |
| `server.transport.tcp.nodelay` | bool | `true` |  | Less latency for a little bandwidth. |
| `server.transport.tcp.keepalive_secs` | uint | `20` |  |  |
| `server.transport.tcp.keepalive_interval` | uint | `8` |  |  |
| `server.transport.tcp.proxy` | string |  |  | For example socks5://127.0.0.1:1080. Empty = direct. |
| `server.transport.tls.hostname` | string |  |  | The name checked in the server's certificate. |
| `server.transport.tls.trusted_root` | string |  |  | For a self-signed server certificate. |
| `server.transport.tls.pkcs12` | string |  |  | The server's certificate and key in one PKCS#12 file. |
| `server.transport.tls.pkcs12_password` | string (secret) |  |  |  |
| `server.transport.noise.pattern` | string | `Noise_NK_25519_ChaChaPoly_BLAKE2s` |  | Both ends must match. |
| `server.transport.noise.local_private_key` | string (secret) |  |  | base64; use "Generate key pair" and put the public key on the other side. |
| `server.transport.noise.remote_public_key` | string |  |  | The server's public key (base64). |
| `server.transport.websocket.tls` | bool (required) |  |  |  |
| `client.remote_addr` | string (required) |  | format `hostport` | The Iran server's address and port (the server's bind_addr port). |
| `client.default_token` | string (secret) |  |  | Both ends must have the same token. A service may set its own. |
| `client.heartbeat_timeout` | uint | `40` |  | The client reconnects after this long without a heartbeat. Must exceed the server's interval. |
| `client.retry_interval` | uint | `1` |  |  |
| `client.services.*.type` | string | `tcp` | `tcp`, `udp` |  |
| `client.services.*.local_addr` | string (required) |  | format `hostport` | Where the client delivers the traffic, for example 127.0.0.1:443. |
| `client.services.*.token` | string (secret) |  |  | Both ends must have the same token. |
| `client.services.*.nodelay` | bool |  |  | Less latency for a little bandwidth. |
| `client.services.*.retry_interval` | uint |  |  |  |
| `client.transport.type` | string | `tcp` | `tcp`, `tls`, `noise`, `websocket` |  |
| `client.transport.tcp.nodelay` | bool | `true` |  | Less latency for a little bandwidth. |
| `client.transport.tcp.keepalive_secs` | uint | `20` |  |  |
| `client.transport.tcp.keepalive_interval` | uint | `8` |  |  |
| `client.transport.tcp.proxy` | string |  |  | For example socks5://127.0.0.1:1080. Empty = direct. |
| `client.transport.tls.hostname` | string |  |  | The name checked in the server's certificate. |
| `client.transport.tls.trusted_root` | string |  |  | For a self-signed server certificate. |
| `client.transport.tls.pkcs12` | string |  |  | The server's certificate and key in one PKCS#12 file. |
| `client.transport.tls.pkcs12_password` | string (secret) |  |  |  |
| `client.transport.noise.pattern` | string | `Noise_NK_25519_ChaChaPoly_BLAKE2s` |  | Both ends must match. |
| `client.transport.noise.local_private_key` | string (secret) |  |  | base64; use "Generate key pair" and put the public key on the other side. |
| `client.transport.noise.remote_public_key` | string |  |  | The server's public key (base64). |
| `client.transport.websocket.tls` | bool (required) |  |  |  |

:::
