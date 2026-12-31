# Quick start

This sets up a panel abroad, an Iran node and one reverse pair. Replace the example IPs with yours.

## 1. Install the panel

On the foreign server, as root:

```bash
curl -fsSL https://github.com/behzadea12/Paqet-Panel/releases/latest/download/install.sh | sudo bash
```

The wizard asks for the role (choose **panel**), whether you want a domain and HTTPS, the port and an e-mail, then shows a summary. With no domain the panel stays on `127.0.0.1:8480`.

Prefer flags? See [Install the panel](/en/install/panel).

## 2. Create the first admin

```bash
sudo -u "$(stat -c %U /var/lib/paqet-panel)" /opt/paqet-panel/bin/paqet-panel admin create \
  -config /etc/paqet-panel/panel.yaml --username admin
```

It asks for the password (at least 10 characters). The first admin is always **sudo**.

## 3. Open the panel

- With a domain: `https://panel.example.com` (or `:PORT`).
- Without: on your computer run `ssh -L 8480:127.0.0.1:8480 root@203.0.113.10` and open `http://127.0.0.1:8480`.

Turn on two-factor login under **Settings → Security**.

## 4. Add the Iran server as a node

1. **Nodes → Add node**: name `iran-1`, address `198.51.100.20:9443`.
2. The dialog shows an **install command** with a join token (valid 1 hour). Run it on the Iran server:

   ```bash
   curl -fsSL https://github.com/behzadea12/Paqet-Panel/releases/latest/download/install.sh | sudo bash -s -- node --token pqn1.xxxx --yes
   ```
3. On the Iran server allow port 9443 only from the panel's IP.
4. Click **Enroll**. The node turns **Online**. Remove `/etc/paqet-node/token.env`.

## 5. Create a pair

1. **Tunnels → New tunnel**, core **paqet**, a two-sided template.
2. Pick the Iran node as client and the panel host as server. Addresses and a port free on both are filled in.
3. Keep **reverse** on (default for carrier pairs) and create. Both sides are written; if one fails the other is removed.
4. Open the pair and press **Test**. It sends real data (a 2 MB echo), so a route that cuts flows fails instead of passing on a banner.

## Next

- Learn the [tunnel page](/en/guide/tunnels) and [pairs](/en/guide/pairs).
- Read [Ports and firewall](/en/network/ports) and [Troubleshooting](/en/guide/troubleshooting).
