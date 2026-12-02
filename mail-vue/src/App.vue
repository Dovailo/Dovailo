<template>
  <el-config-provider :locale="settingStore.lang === 'zh' ? zhCn : null">
    <router-view />
  </el-config-provider>
</template>
<script setup>
import { useI18n } from "vue-i18n";
import { computed, onBeforeUnmount, onMounted, watch } from "vue";
import { useRoute } from "vue-router";
import {useSettingStore} from "@/store/setting.js";
import {useUiStore} from "@/store/ui.js";
import {applyAccentColor, DEFAULT_ACCENT_COLOR} from "@/utils/theme-color.js";
import {applyUiTheme, DEFAULT_UI_THEME, getThemeMetaColor, resolveUiTheme} from "@/utils/ui-theme.js";
const settingStore = useSettingStore()
const uiStore = useUiStore()
const route = useRoute()
import zhCn from 'element-plus/es/locale/lang/zh-cn';
import('@/icons/index.js')
const { locale } = useI18n()
locale.value = settingStore.lang
watch(() => settingStore.lang, () => locale.value = settingStore.lang)

const effectiveUiTheme = computed(() => {
  if (route.name === 'login' || !localStorage.getItem('token')) {
    return 'classic'
  }
  return resolveUiTheme(uiStore.uiTheme || DEFAULT_UI_THEME)
})

const darkMediaQuery = window.matchMedia('(prefers-color-scheme: dark)')

function applyResolvedDark(nextIsDark) {
  document.documentElement.classList.toggle('dark', nextIsDark)
  document.getElementById('theme-color-meta')?.setAttribute(
    'content',
    getThemeMetaColor(nextIsDark, effectiveUiTheme.value)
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
  if (!uiStore.uiTheme) {
    uiStore.uiTheme = DEFAULT_UI_THEME
  }
  if (!uiStore.accentColor) {
    uiStore.accentColor = DEFAULT_ACCENT_COLOR
  }
  if (uiStore.themeMode === 'auto') {
    applyResolvedDark(darkMediaQuery.matches)
  }
  applyUiTheme(effectiveUiTheme.value, uiStore.dark)
  applyAccentColor(uiStore.accentColor, uiStore.dark)
  darkMediaQuery.addEventListener('change', handleSystemThemeChange)
})

watch(
  () => [uiStore.accentColor, uiStore.dark],
  ([accent, isDark]) => {
    applyAccentColor(accent || DEFAULT_ACCENT_COLOR, Boolean(isDark))
  },
  { immediate: true }
)

watch(
  () => [effectiveUiTheme.value, uiStore.dark],
  ([uiTheme, isDark]) => {
    applyUiTheme(uiTheme, Boolean(isDark))
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  darkMediaQuery.removeEventListener('change', handleSystemThemeChange)
})
</script>
