<script setup lang="ts">
import { onMounted } from 'vue'
import { withBase } from 'vitepress'
function pick(l: string) { localStorage.setItem('paqet-docs-lang', l) }
onMounted(() => {
  const saved = localStorage.getItem('paqet-docs-lang')
  const nav = (navigator.language || '').toLowerCase()
  const lang = saved || (nav.startsWith('fa') ? 'fa' : '')
  if (lang) window.location.replace(withBase('/' + lang + '/'))
})
</script>

<template>
  <div class="lang-home">
    <img :src="withBase('/logo.svg')" width="72" height="72" alt="paqet" />
    <h1>paqet</h1>
    <p>Choose your language · زبانت رو انتخاب کن</p>
    <div class="lang-pick">
      <a :href="withBase('/fa/')" @click="pick('fa')">فارسی</a>
      <a :href="withBase('/en/')" @click="pick('en')">English</a>
    </div>
  </div>
</template>
