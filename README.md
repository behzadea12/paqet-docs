# paqet docs

Documentation site for the paqet panel and its cores (English + فارسی), built with VitePress.

```bash
npm ci
npm run docs:dev      # local preview at http://localhost:5173/paqet-docs/
npm run docs:build    # static output in docs/.vitepress/dist
```

Deploys to GitHub Pages with `.github/workflows/deploy.yml`.

## Base paths

The base path is set with `DOCS_BASE` when the site is built. Use a leading and a trailing slash.

| Target | Base path | Build command |
|---|---|---|
| Custom domain or root-hosted static server | `/` | `DOCS_BASE=/ npm run docs:build` |
| GitHub Pages project site, default `https://behzadea12.github.io/paqet-docs/` | `/paqet-docs/` (default) | `DOCS_BASE=/paqet-docs/ npm run docs:build` |
| Another GitHub Pages project, for example `Paqet-Panel` | `/Paqet-Panel/` | `DOCS_BASE=/Paqet-Panel/ npm run docs:build` |

The GitHub workflow sets `DOCS_BASE` from the repository name automatically. To override it, set the repository Actions variable `DOCS_BASE`.
