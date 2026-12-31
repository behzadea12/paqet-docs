<script setup lang="ts">
import { nextTick, onMounted, watch } from 'vue'
import { useRoute } from 'vitepress'
import DefaultTheme from 'vitepress/theme'

const route = useRoute()

function markBreaks() {
  const codes = document.querySelectorAll('.vp-doc h1 code, .vp-doc h2 code, .vp-doc h3 code, .vp-doc h4 code')
  for (const el of codes) {
    if ((el as HTMLElement).dataset.wbr === '1') continue
    if (!el.textContent || !/[._]/.test(el.textContent)) continue
    el.innerHTML = el.innerHTML.replace(/([._])/g, '$1<wbr>')
    ;(el as HTMLElement).dataset.wbr = '1'
  }
}

function labelTables() {
  for (const table of document.querySelectorAll('.vp-doc table')) {
    const heads = [...table.querySelectorAll('thead th')].map(th => (th.textContent || '').trim())
    if (!heads.length) continue
    for (const row of table.querySelectorAll('tbody tr')) {
      ;[...row.children].forEach((cell, i) => {
        if (heads[i]) cell.setAttribute('data-label', heads[i])
      })
    }
    table.classList.add('is-labeled')
  }
}

onMounted(() => {
  markBreaks()
  labelTables()
  watch(() => route.path, () => nextTick(() => { markBreaks(); labelTables() }))
})
</script>

<template>
  <DefaultTheme.Layout />
</template>
