import { defineConfig, type DefaultTheme } from 'vitepress'

// Base path: '/paqet-docs/' for https://<user>.github.io/paqet-docs/
// With a custom domain set DOCS_BASE=/
// Preview server at the site root: DOCS_BASE=/ npm run docs:build
const base = process.env.DOCS_BASE || '/paqet-docs/'

// One list of pages for every language. To add a language:
// 1) copy docs/en to docs/<code>, 2) add titles below, 3) add a locale entry.
type Item = { path: string; t: Record<string, string> }
type Group = { t: Record<string, string>; items: Item[] }

const groups: Group[] = [
  { t: { en: 'Getting started', fa: 'شروع کار' }, items: [
    { path: 'guide/introduction', t: { en: 'What is paqet?', fa: 'پکت چیه؟' } },
    { path: 'guide/concepts', t: { en: 'Concepts', fa: 'مفاهیم' } },
    { path: 'guide/requirements', t: { en: 'Requirements', fa: 'پیش‌نیازها' } },
    { path: 'guide/quick-start', t: { en: 'Quick start', fa: 'شروع سریع' } },
  ]},
  { t: { en: 'Installation', fa: 'نصب' }, items: [
    { path: 'install/panel', t: { en: 'Install the panel', fa: 'نصب پنل' } },
    { path: 'install/node', t: { en: 'Install a node', fa: 'نصب نود' } },
    { path: 'install/flags', t: { en: 'install.sh flags', fa: 'فلگ‌های install.sh' } },
    { path: 'install/update', t: { en: 'Update, backup, rollback', fa: 'آپدیت، بکاپ و برگشت' } },
    { path: 'install/uninstall', t: { en: 'Uninstall', fa: 'حذف' } },
  ]},
  { t: { en: 'Using the panel', fa: 'کار با پنل' }, items: [
    { path: 'guide/first-login', t: { en: 'First login and security', fa: 'اولین ورود و امنیت' } },
    { path: 'guide/overview', t: { en: 'Overview pages', fa: 'صفحه‌های نمای کلی' } },
    { path: 'guide/tunnels', t: { en: 'Tunnels', fa: 'تانل‌ها' } },
    { path: 'guide/pairs', t: { en: 'Pairs: direct and reverse', fa: 'جفت‌ها: direct و reverse' } },
    { path: 'guide/fallback', t: { en: 'Fallback groups', fa: 'گروه‌های fallback' } },
    { path: 'guide/nodes', t: { en: 'Nodes page', fa: 'صفحه‌ی نودها' } },
    { path: 'guide/proxy', t: { en: 'Reverse proxy', fa: 'ریورس پروکسی' } },
    { path: 'guide/tools', t: { en: 'Tools, audit, firewall', fa: 'ابزارها، لاگ ممیزی، فایروال' } },
    { path: 'guide/settings', t: { en: 'Settings', fa: 'تنظیمات' } },
    { path: 'guide/settings-reference', t: { en: 'Settings, tab by tab', fa: 'تنظیمات، تب به تب' } },
    { path: 'guide/languages', t: { en: 'Interface languages', fa: 'زبان‌های پنل' } },
  ]},
  { t: { en: 'Cores', fa: 'هسته‌ها' }, items: [
    { path: 'cores/', t: { en: 'Overview', fa: 'نگاه کلی' } },
    { path: 'cores/paqet', t: { en: 'paqet', fa: 'پکت (paqet)' } },
    { path: 'cores/paqet-protocols', t: { en: 'paqet protocols', fa: 'پروتکل‌های پکت' } },
    { path: 'cores/paqet-options', t: { en: 'paqet: all options', fa: 'پکت: همه‌ی آپشن‌ها' } },
    { path: 'cores/gost', t: { en: 'GOST v2 / v3', fa: 'GOST v2 / v3' } },
    { path: 'cores/gost-reference', t: { en: 'GOST reference', fa: 'مرجع GOST' } },
    { path: 'cores/waterwall', t: { en: 'WaterWall', fa: 'WaterWall' } },
    { path: 'cores/waterwall-nodes', t: { en: 'WaterWall nodes', fa: 'گره‌های WaterWall' } },
    { path: 'cores/backpack', t: { en: 'BackPack', fa: 'BackPack' } },
    { path: 'cores/rakhsh', t: { en: 'Rakhsh', fa: 'Rakhsh' } },
    { path: 'cores/wattunnel', t: { en: 'WatTunnel', fa: 'WatTunnel' } },
    { path: 'cores/ctunnel', t: { en: 'C-Tunnel', fa: 'C-Tunnel' } },
    { path: 'cores/rathole', t: { en: 'rathole', fa: 'rathole' } },
  ]},
  { t: { en: 'Network and security', fa: 'شبکه و امنیت' }, items: [
    { path: 'network/ports', t: { en: 'Ports and firewall', fa: 'پورت‌ها و فایروال' } },
    { path: 'network/nat', t: { en: 'NAT servers', fa: 'سرورهای NAT' } },
    { path: 'network/tls', t: { en: 'TLS, mTLS, certificates', fa: 'TLS، mTLS و گواهی‌ها' } },
    { path: 'network/security', t: { en: 'Security model', fa: 'مدل امنیتی' } },
  ]},
  { t: { en: 'Reference', fa: 'مرجع' }, items: [
    { path: 'reference/config', t: { en: 'panel.yaml', fa: 'panel.yaml' } },
    { path: 'reference/cli', t: { en: 'Command line', fa: 'خط فرمان' } },
    { path: 'reference/api', t: { en: 'REST API', fa: 'REST API' } },
    { path: 'reference/files', t: { en: 'Files and paths', fa: 'فایل‌ها و مسیرها' } },
  ]},
  { t: { en: 'Help', fa: 'راهنما' }, items: [
    { path: 'guide/troubleshooting', t: { en: 'Troubleshooting', fa: 'رفع مشکل' } },
    { path: 'guide/faq', t: { en: 'FAQ', fa: 'سؤال‌های رایج' } },
  ]},
]

function sidebar(lang: string): DefaultTheme.SidebarItem[] {
  return groups.map(g => ({
    text: g.t[lang] ?? g.t.en,
    collapsed: false,
    items: g.items.map(i => ({ text: i.t[lang] ?? i.t.en, link: '/' + lang + '/' + i.path })),
  }))
}

const nav = (lang: string, l: Record<string, string>): DefaultTheme.NavItem[] => [
  { text: l.guide, link: '/' + lang + '/guide/introduction', activeMatch: '/' + lang + '/guide/' },
  { text: l.install, link: '/' + lang + '/install/panel', activeMatch: '/' + lang + '/install/' },
  { text: l.cores, link: '/' + lang + '/cores/', activeMatch: '/' + lang + '/cores/' },
  { text: l.reference, link: '/' + lang + '/reference/config', activeMatch: '/' + lang + '/(reference|network)/' },
]

export default defineConfig({
  base,
  title: 'paqet',
  // the plain python http.server has no clean-URL rewrite (build with
  // DOCS_CLEAN=0 for it)
  cleanUrls: process.env.DOCS_CLEAN !== '0',
  lastUpdated: false,
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: base + 'logo.svg' }],
    ['meta', { name: 'theme-color', content: '#0f766e' }],
  ],
  themeConfig: {
    logo: '/logo.svg',
    socialLinks: [{ icon: 'github', link: 'https://github.com/behzadea12/Paqet-Panel' }],
    search: {
      provider: 'local',
      options: {
        locales: {
          fa: { translations: {
            button: { buttonText: 'جستجو', buttonAriaLabel: 'جستجو' },
            modal: { noResultsText: 'چیزی پیدا نشد برای', resetButtonTitle: 'پاک کردن', displayDetails: 'جزئیات',
              footer: { selectText: 'انتخاب', navigateText: 'جابه‌جایی', closeText: 'بستن' } },
          } },
        },
      },
    },
  },
  locales: {
    en: {
      label: 'English', lang: 'en', link: '/en/', title: 'paqet docs',
      description: 'Documentation for the paqet panel and its tunnel cores',
      themeConfig: {
        nav: nav('en', { guide: 'Guide', install: 'Install', cores: 'Cores', reference: 'Reference' }),
        sidebar: { '/en/': sidebar('en') },
        outline: { level: [2, 3], label: 'On this page' },
        footer: { message: 'paqet panel documentation', copyright: 'Behzad · paqet' },
      },
    },
    fa: {
      label: 'فارسی', lang: 'fa-IR', dir: 'rtl', link: '/fa/', title: 'مستندات پکت',
      description: 'راهنمای پنل پکت و هسته‌های تانل',
      themeConfig: {
        nav: nav('fa', { guide: 'راهنما', install: 'نصب', cores: 'هسته‌ها', reference: 'مرجع' }),
        sidebar: { '/fa/': sidebar('fa') },
        outline: { level: [2, 3], label: 'توی این صفحه' },
        docFooter: { prev: 'قبلی', next: 'بعدی' },
        darkModeSwitchLabel: 'حالت تیره',
        lightModeSwitchTitle: 'حالت روشن', darkModeSwitchTitle: 'حالت تیره',
        sidebarMenuLabel: 'منو', returnToTopLabel: 'برگشت به بالا',
        langMenuLabel: 'زبان', notFound: { title: 'صفحه پیدا نشد', quote: 'این آدرس وجود نداره یا جابه‌جا شده.', linkText: 'برگشت به خانه' },
        footer: { message: 'مستندات پنل پکت', copyright: 'Behzad · paqet' },
      },
    },
  },
})
