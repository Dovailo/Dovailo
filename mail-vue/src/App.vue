<template>
  <el-config-provider :locale="settingStore.lang === 'zh' ? zhCn : null">
    <router-view />
  </el-config-provider>
</template>
<script setup>
import { useI18n } from "vue-i18n";
import { onBeforeUnmount, onMounted, watch } from "vue";
import {useSettingStore} from "@/store/setting.js";
import {useUiStore} from "@/store/ui.js";
const settingStore = useSettingStore()
const uiStore = useUiStore()
import zhCn from 'element-plus/es/locale/lang/zh-cn';
import('@/icons/index.js')
const { locale } = useI18n()
locale.value = settingStore.lang
watch(() => settingStore.lang, () => locale.value = settingStore.lang)

const darkMediaQuery = window.matchMedia('(prefers-color-scheme: dark)')

function applyResolvedDark(nextIsDark) {
  document.documentElement.classList.toggle('dark', nextIsDark)
  const isMobile = !window.matchMedia('(pointer: fine) and (hover: hover)').matches
  document.getElementById('theme-color-meta')?.setAttribute(
    'content',
    nextIsDark ? (isMobile ? '#141414' : '#0A0A0A') : (isMobile ? '#0F172A' : '#F4F7FB')
  )
  uiStore.dark = nextIsDark
}

function handleSystemThemeChange(e) {
  if (uiStore.themeMode === 'auto') {
    applyResolvedDark(e.matches)
  }
}

onMounted(() => {
  if (!uiStore.themeMode) {
    uiStore.themeMode = uiStore.dark ? 'dark' : 'light'
  }
  if (uiStore.themeMode === 'auto') {
    applyResolvedDark(darkMediaQuery.matches)
  }
  darkMediaQuery.addEventListener('change', handleSystemThemeChange)
})

onBeforeUnmount(() => {
  darkMediaQuery.removeEventListener('change', handleSystemThemeChange)
})
</script>
