<template>
  <div class="ui-theme-options" role="radiogroup" :aria-label="t('uiStyle')">
    <label
      v-for="option in uiThemes"
      :key="option.id"
      class="ui-theme-card"
      :class="{ 'is-selected': currentUiTheme === option.id }"
    >
      <span
        class="ui-theme-preview"
        :class="[`preview-${option.id}`, { 'is-dark': uiStore.dark }]"
        aria-hidden="true"
      >
        <template v-if="option.id === 'classic'">
          <span class="classic-sidebar">
            <span class="classic-cta"></span>
            <i class="is-active"></i>
            <i></i>
            <i></i>
          </span>
          <span class="classic-main">
            <span class="classic-topbar"></span>
            <span class="classic-rows">
              <i></i>
              <i></i>
              <i></i>
            </span>
          </span>
        </template>
        <template v-else>
          <span class="wise-sidebar">
            <span class="wise-cta"></span>
            <i class="is-active"></i>
            <i></i>
            <i></i>
          </span>
          <span class="wise-main">
            <span class="wise-card">
              <span class="wise-heading"></span>
              <i></i>
              <i></i>
            </span>
          </span>
        </template>
      </span>
      <span class="ui-theme-caption">
        <span class="ui-theme-text">
          <span class="ui-theme-name">{{ t(option.labelKey) }}</span>
          <span class="ui-theme-desc">{{ t(option.descKey) }}</span>
        </span>
        <input
          type="radio"
          :name="groupName"
          :value="option.id"
          :checked="currentUiTheme === option.id"
          @change="selectUiTheme(option.id, $event)"
        >
      </span>
    </label>
  </div>
</template>

<script setup>
import {computed, useId} from 'vue'
import {useI18n} from 'vue-i18n'
import {useUiStore} from '@/store/ui.js'
import {useUserStore} from '@/store/user.js'
import {setUiTheme} from '@/request/my.js'
import {applyUiTheme, getUserUiThemeKey, resolveUiTheme, UI_THEMES} from '@/utils/ui-theme.js'

const {t} = useI18n()
const uiStore = useUiStore()
const userStore = useUserStore()
const groupName = useId()
const uiThemes = UI_THEMES

const currentUiTheme = computed(() => resolveUiTheme(uiStore.uiTheme))

function selectUiTheme(nextTheme, event) {
  const resolved = resolveUiTheme(nextTheme)
  if (resolved === currentUiTheme.value) return

  const apply = () => {
    uiStore.uiTheme = resolved
    const userKey = getUserUiThemeKey(userStore.user)
    if (userKey) {
      uiStore.uiThemeByUser = { ...(uiStore.uiThemeByUser || {}), [userKey]: resolved }
    }
    if (userStore.user) {
      userStore.user.uiTheme = resolved
    }
    applyUiTheme(resolved, uiStore.dark)
    setUiTheme(resolved).catch(() => {})
  }

  const bounds = event?.currentTarget?.closest('.ui-theme-card')?.getBoundingClientRect()
  if (!document.startViewTransition || !bounds) {
    apply()
    return
  }

  const originX = bounds.left + bounds.width / 2
  const originY = bounds.top + bounds.height / 2
  const endRadius = Math.hypot(
    Math.max(originX, window.innerWidth - originX),
    Math.max(originY, window.innerHeight - originY)
  )
  const root = document.documentElement
  root.setAttribute('data-theme-to', 'dark')
  root.style.setProperty('--vt-x', `${originX}px`)
  root.style.setProperty('--vt-y', `${originY}px`)
  root.style.setProperty('--vt-end-radius', `${endRadius + 10}px`)
  const transition = document.startViewTransition(apply)
  transition.finished.finally(() => root.removeAttribute('data-theme-to'))
}
</script>

<style scoped lang="scss">
.ui-theme-options {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 260px));
  gap: 16px;
  width: 100%;
  max-width: 542px;

  @media (max-width: 560px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }
}

.ui-theme-card {
  min-width: 0;
  padding: 10px;
  border: 1px solid var(--el-border-color);
  border-radius: 14px;
  cursor: pointer;
  background: var(--el-bg-color);
  transition: border-color 0.2s ease, box-shadow 0.2s ease, transform 0.16s ease;

  &:hover,
  &.is-selected {
    border-color: var(--el-color-primary);
  }

  &.is-selected {
    box-shadow: 0 0 0 1px var(--el-color-primary);
  }

  &:has(input:focus-visible) {
    outline: 2px solid var(--el-color-primary);
    outline-offset: 3px;
  }
}

.ui-theme-preview {
  display: flex;
  aspect-ratio: 1.75;
  overflow: hidden;
  border-radius: 9px;
  border: 1px solid #dfe1e5;
  background: #ffffff;

  i {
    display: block;
    height: 5px;
    border-radius: 999px;
  }
}

/* Classic miniature */
.preview-classic {
  .classic-sidebar {
    width: 30%;
    padding: 8px 6px;
    background: #0f172a;
    display: flex;
    flex-direction: column;
    gap: 6px;

    .classic-cta {
      height: 9px;
      border-radius: 4px;
      background: var(--el-color-primary);
      margin-bottom: 2px;
    }

    i {
      background: rgba(255, 255, 255, 0.22);
      &.is-active {
        background: rgba(255, 255, 255, 0.72);
      }
    }
  }

  .classic-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    background: #ffffff;
  }

  .classic-topbar {
    height: 14px;
    border-bottom: 1px solid #e2e8f0;
    background: #ffffff;
  }

  .classic-rows {
    padding: 10px;
    display: flex;
    flex-direction: column;
    gap: 8px;

    i {
      background: #e2e8f0;
      &:first-child { width: 70%; }
      &:nth-child(2) { width: 92%; }
      &:nth-child(3) { width: 58%; }
    }
  }

  &.is-dark {
    border-color: #363638;
    .classic-sidebar { background: #111112; }
    .classic-main { background: #141414; }
    .classic-topbar { background: #141414; border-bottom-color: #262628; }
    .classic-rows i { background: #2c2c30; }
  }
}

/* Wise miniature */
.preview-wise {
  background: var(--wise-canvas-soft, #f3f4f6);
  border-color: rgba(14, 15, 12, 0.12);
  padding: 6px;
  gap: 6px;

  .wise-sidebar {
    width: 31%;
    padding: 4px 4px;
    display: flex;
    flex-direction: column;
    gap: 6px;

    .wise-cta {
      height: 11px;
      border-radius: 999px;
      background: var(--el-color-primary);
      margin-bottom: 2px;
    }

    i {
      background: rgba(14, 15, 12, 0.14);
      &.is-active {
        background: var(--accent-pale, rgba(var(--accent-rgb), 0.18));
        border: 1px solid rgba(var(--accent-rgb), 0.35);
        height: 7px;
      }
    }
  }

  .wise-main {
    flex: 1;
    display: flex;
  }

  .wise-card {
    flex: 1;
    background: #ffffff;
    border-radius: 10px;
    padding: 10px 9px;
    display: flex;
    flex-direction: column;
    gap: 7px;
    border: 1px solid rgba(14, 15, 12, 0.06);

    .wise-heading {
      display: block;
      width: 56%;
      height: 8px;
      border-radius: 999px;
      background: var(--wise-ink, #111216);
      margin-bottom: 2px;
    }

    i {
      background: var(--wise-canvas-muted, #e5e7eb);
      &:last-child { width: 72%; }
    }
  }

  &.is-dark {
    background: #0e0f0c;
    border-color: rgba(255, 255, 255, 0.12);

    .wise-sidebar i {
      background: rgba(255, 255, 255, 0.16);
    }

    .wise-card {
      background: var(--wise-canvas-soft, #1b1d22);
      border-color: rgba(255, 255, 255, 0.08);

      .wise-heading {
        background: #f3f5f0;
      }

      i {
        background: var(--wise-canvas-hover, #2d3038);
      }
    }
  }
}

.ui-theme-caption {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  padding-top: 8px;

  input {
    flex-shrink: 0;
    margin: 3px 0 0;
    accent-color: var(--el-color-primary);
    cursor: pointer;
  }
}

.ui-theme-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.ui-theme-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--el-text-color-primary);
  line-height: 1.3;
}

.ui-theme-desc {
  font-size: 11.5px;
  color: var(--secondary-text-color);
  line-height: 1.35;
}
</style>