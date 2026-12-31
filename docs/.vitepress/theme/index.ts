import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import '@fontsource-variable/vazirmatn'
import './custom.css'
import LangHome from './LangHome.vue'
import Layout from './Layout.vue'
export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) { app.component('LangHome', LangHome) },
} satisfies Theme
