# Uninstall

```bash
# from a release folder
sudo bash uninstall.sh panel                    # asks before removing service and binaries
sudo bash uninstall.sh panel --purge            # also offers to delete data, config and the user
sudo bash uninstall.sh node --remove-tunnels    # also offers to stop tunnels and remove their configs

# without a release folder: downloads uninstall.sh, checks it against SHA256SUMS, runs it
curl -fsSL https://github.com/behzadea12/Paqet-Panel/releases/latest/download/install.sh | sudo bash -s -- uninstall panel --yes
```

| Option | Effect |
|---|---|
| (none) | Removes the service unit, its binaries and (panel) the certbot deploy hook. When neither panel nor node is left, also the root helper, the release job and paqet-proxy. **Tunnels keep running**; their configs, the core, data and config are kept. |
| `--purge` | Also offers to delete data, config, `/var/lib/paqet-release`, `/var/lib/paqet-spool`, the service user, user `paqet-proxy` and group `paqet-units`. |
| `--remove-tunnels` | Also offers to stop the tunnels and remove their configs and core (and with `--purge` the tunnel user `paqet`). |
| `--yes` | Answer yes. |

::: tip Panel and node on the same server
If you only want to remove the panel and keep the node (or the other way round), uninstall just that role. Shared parts (root helper, paqet-proxy) stay while the other role is installed.
:::

Before removing a node, delete it in the panel too, so the panel stops polling it.

## Uninstall from the menu

Run `paqet-panel` as root and choose **Panel → 10 (Uninstall panel)** or **Node → 8 (Uninstall node)**. By default, configuration, data, and running tunnels are preserved; purging data or stopping/removing tunnels requires explicit separate confirmation.
