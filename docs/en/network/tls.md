# TLS, mTLS and certificates

There are three independent kinds of TLS. Mixing them up is the most common mistake.

| Link | Certificate | Who provides it |
|---|---|---|
| Browser → panel | a normal web certificate | built-in ACME (Let's Encrypt), certbot, your own files, or your reverse proxy |
| Panel → node (agent) | **mTLS certificates from the panel's own CA** | issued automatically at **Enroll** |
| Tunnel traffic | whatever the core and protocol use (Reality keys, TLS certs, …) | the tunnel config |

## The node needs no ACME certificate

A node does **not** need a domain, Let's Encrypt or any certificate you obtain. At enrollment:

1. The panel asks the waiting agent for a CSR, proving with the join token that both sides are who they claim.
2. The panel signs it with its CA. The name is always `node-ID.paqet`, valid 2 years.
3. The agent checks the CA fingerprint inside the token and stores `node.key`, `node.crt`, `ca.crt` in `/var/lib/paqet-node/`.

From then on the panel presents a client certificate from the same CA and checks the node's exact certificate serial. A certificate you put on the node with acme.sh or certbot is **not used** by the agent and there is no config field for it.

## Domains for nodes and Cloudflare

You may use a domain instead of an IP in the node address, but it must resolve **directly** to the node:

::: danger Cloudflare proxy breaks node mTLS
With the orange cloud (proxied), the panel connects to Cloudflare, not to your node. Cloudflare terminates TLS, cannot present the node's certificate, and only proxies a fixed set of ports. The node shows **Offline** (or online briefly, then offline). Set the record to **DNS only** (grey cloud), or use the IP.
:::

If you change the node's address or domain, edit it in the panel. If the node was deleted and added again, re-enroll it ([Install a node](/en/install/node#re-enroll-a-node)).

## Panel HTTPS

- `--domain D --email E`: built-in ACME on 443 (TLS-ALPN-01).
- `--domain D --email E --port N`: HTTP-01, port 80 must be free and reachable.
- certbot certificate in `/etc/letsencrypt/live/D/`: any port, no port 80.
- `tls.cert_file`/`tls.key_file`: your own (re-read on every handshake).
- HSTS is sent on HTTPS (`security.hsts_max_age`, default one year).

## Reverse proxy certificates

paqet-proxy listeners have their own certificates: ACME HTTP-01, TLS-ALPN-01, **Cloudflare DNS-01 (any port)**, or uploaded files. See [Reverse proxy](/en/guide/proxy).
