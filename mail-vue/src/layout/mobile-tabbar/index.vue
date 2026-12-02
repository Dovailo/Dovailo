<template>
  <div v-if="showTabbar" class="mobile-tabbar-layer" :class="{ 'is-dark': uiStore.dark }">
    <div class="mobile-tabbar-scrim" aria-hidden="true"></div>
    <nav
      ref="dockRef"
      class="mobile-tabbar"
      :class="{ 'is-pressing': isPressing }"
      aria-label="Primary navigation"
      @pointerdown="isPressing = true"
      @pointerup="isPressing = false"
      @pointercancel="isPressing = false"
      @pointerleave="isPressing = false"
    >
      <div
        v-show="pillStyle.visible"
        class="liquid-active-pill"
        :style="{
          width: pillStyle.width + 'px',
          transform: `translate3d(${pillStyle.left}px, 0, 0)`
        }"
        aria-hidden="true"
      />

      <button
        v-for="tab in visibleTabs"
        :key="tab.name"
        :ref="el => setTabRef(tab.name, el)"
        type="button"
        class="tab-item"
        :class="{ active: activeName === tab.name }"
        @click="go(tab.name)"
      >
        <span class="tab-icon-wrap">
          <Icon :icon="tab.icon" :width="tab.size" :height="tab.size" />
          <span v-if="tab.name === 'email' && unreadStore.total" class="tab-badge">
            {{ unreadStore.total > 99 ? '99+' : unreadStore.total }}
          </span>
        </span>
        <span class="tab-label">{{ $t(tab.labelKey) }}</span>
      </button>
    </nav>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Icon } from '@iconify/vue';
import { useUnreadStore } from '@/store/unread.js';
import { useUiStore } from '@/store/ui.js';
import { hasPerm } from '@/perm/perm.js';

const route = useRoute();
const router = useRouter();
const unreadStore = useUnreadStore();
const uiStore = useUiStore();

const dockRef = ref(null);
const isPressing = ref(false);
const tabRefs = new Map();

const pillStyle = reactive({
  left: 0,
  width: 0,
  visible: false
});

const allTabs = [
  { name: 'email', labelKey: 'inbox', icon: 'hugeicons:mailbox-01', size: 20 },
  { name: 'send', labelKey: 'sent', icon: 'cil:send', size: 19, perm: 'email:send' },
  { name: 'star', labelKey: 'starred', icon: 'solar:star-line-duotone', size: 20 },
  { name: 'trash', labelKey: 'trash', icon: 'hugeicons:delete-02', size: 19 },
  { name: 'setting', labelKey: 'settings', icon: 'fluent:settings-48-regular', size: 20 }
];

const visibleTabs = computed(() =>
  allTabs.filter(tab => !tab.perm || hasPerm(tab.perm))
);

const activeName = computed(() => route.meta?.name || '');
const showTabbar = computed(() => activeName.value !== 'content');

function setTabRef(name, el) {
  if (el) {
    tabRefs.set(name, el);
  } else {
    tabRefs.delete(name);
  }
}

function updatePill() {
  const dockEl = dockRef.value;
  const activeEl = tabRefs.get(activeName.value);
  if (!dockEl || !activeEl) {
    pillStyle.visible = false;
    return;
  }
  pillStyle.left = activeEl.offsetLeft;
  pillStyle.width = activeEl.offsetWidth;
  pillStyle.visible = activeEl.offsetWidth > 0;
}

let resizeObserver = null;

onMounted(() => {
  nextTick(updatePill);
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => updatePill());
    if (dockRef.value) resizeObserver.observe(dockRef.value);
  }
  window.addEventListener('resize', updatePill);
});

onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  window.removeEventListener('resize', updatePill);
});

watch([activeName, () => visibleTabs.value.length, showTabbar], () => {
  nextTick(() => {
    if (resizeObserver && dockRef.value) {
      resizeObserver.disconnect();
      resizeObserver.observe(dockRef.value);
    }
    updatePill();
  });
});

function go(name) {
  uiStore.accountShow = false;
  uiStore.asideShow = false;
  if (route.name !== name) {
    router.push({ name });
  }
}
</script>

<style scoped lang="scss">
.mobile-tabbar-layer {
  display: none;
}

@media (max-width: 767px) {
  .mobile-tabbar-layer {
    display: block;
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 70;
    pointer-events: none;
  }

  /* Soft edge vignette beneath the floating capsule */
  .mobile-tabbar-scrim {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    height: calc(36px + var(--safe-bottom));
    background: linear-gradient(
      180deg,
      rgba(255, 255, 255, 0) 0%,
      color-mix(in srgb, var(--el-bg-color) 65%, transparent) 100%
    );
    pointer-events: none;
  }

  /* Apple iOS 26 Liquid Glass Floating Capsule */
  .mobile-tabbar {
    pointer-events: auto;
    position: relative;
    display: flex;
    align-items: stretch;
    justify-content: space-between;
    width: min(420px, calc(100vw - 24px - var(--safe-left) - var(--safe-right)));
    height: 60px;
    margin: 0 auto max(12px, var(--safe-bottom));
    padding: 5px;
    border-radius: 999px;
    isolation: isolate;
    user-select: none;

    /* Light-mode refractive frosted glass */
    background: linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.72) 0%,
      rgba(244, 248, 255, 0.56) 100%
    );
    backdrop-filter: blur(28px) saturate(210%) brightness(1.06);
    -webkit-backdrop-filter: blur(28px) saturate(210%) brightness(1.06);
    border: 1px solid rgba(255, 255, 255, 0.76);
    box-shadow:
      0 12px 32px -6px rgba(15, 23, 42, 0.18),
      0 2px 8px rgba(15, 23, 42, 0.06),
      inset 0 1.5px 0 rgba(255, 255, 255, 0.95),
      inset 0 -1px 0 rgba(15, 23, 42, 0.06);
    transition: transform 220ms cubic-bezier(0.32, 1.26, 0.48, 1);

    /* Curved specular lens reflection along the upper rim */
    &::before {
      content: '';
      position: absolute;
      inset: 1px 6px auto 6px;
      height: 46%;
      border-radius: 999px 999px 50% 50%;
      background: linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.55) 0%,
        rgba(255, 255, 255, 0.06) 65%,
        rgba(255, 255, 255, 0) 100%
      );
      pointer-events: none;
      z-index: 0;
    }

    &.is-pressing {
      transform: scale(0.985);
    }
  }

  /* Sliding fluid liquid-glass lens behind active tab */
  .liquid-active-pill {
    position: absolute;
    top: 5px;
    bottom: 5px;
    left: 0;
    border-radius: 999px;
    z-index: 1;
    pointer-events: none;
    background: linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.94) 0%,
      rgba(232, 241, 255, 0.78) 100%
    );
    box-shadow:
      0 3px 12px rgba(var(--accent-rgb), 0.16),
      inset 0 1px 0 rgba(255, 255, 255, 1),
      inset 0 -0.5px 0 rgba(var(--accent-rgb), 0.14);
    transition:
      transform 380ms cubic-bezier(0.32, 1.28, 0.48, 1),
      width 320ms cubic-bezier(0.32, 1.28, 0.48, 1),
      opacity 180ms ease;
  }

  .tab-item {
    position: relative;
    z-index: 2;
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    padding: 4px 2px;
    border-radius: 999px;
    color: rgba(15, 23, 42, 0.64);
    cursor: pointer;
    transition: color 200ms ease, transform 140ms ease;

    &:active {
      transform: scale(0.92);
    }

    &.active {
      color: var(--el-color-primary);

      .tab-label {
        font-weight: 600;
      }
    }
  }

  .tab-icon-wrap {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 26px;
    height: 22px;
  }

  .tab-badge {
    position: absolute;
    top: -4px;
    right: -10px;
    min-width: 16px;
    height: 16px;
    padding: 0 4px;
    border-radius: 999px;
    background: var(--dovailo-badge-grad);
    color: #fff;
    font-size: 10px;
    font-weight: 700;
    line-height: 16px;
    text-align: center;
    box-shadow: 0 2px 8px rgba(var(--accent-rgb), 0.45);
  }

  .tab-label {
    font-size: 10.5px;
    line-height: 1.15;
    max-width: 92%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    letter-spacing: -0.01em;
  }

  /* Dark-mode Liquid Glass optics */
  .mobile-tabbar-layer.is-dark .mobile-tabbar {
    background: linear-gradient(
      180deg,
      rgba(40, 42, 48, 0.62) 0%,
      rgba(20, 21, 25, 0.56) 100%
    );
    backdrop-filter: blur(28px) saturate(190%) brightness(1.04);
    -webkit-backdrop-filter: blur(28px) saturate(190%) brightness(1.04);
    border: 1px solid rgba(255, 255, 255, 0.10);
    box-shadow:
      0 14px 36px -4px rgba(0, 0, 0, 0.65),
      0 2px 10px rgba(0, 0, 0, 0.36),
      inset 0 1px 0 rgba(255, 255, 255, 0.13),
      inset 0 -1px 0 rgba(255, 255, 255, 0.04);

    &::before {
      background: linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.07) 0%,
        rgba(255, 255, 255, 0.01) 60%,
        rgba(255, 255, 255, 0) 100%
      );
    }
  }

  .mobile-tabbar-layer.is-dark .liquid-active-pill {
    background: linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.13) 0%,
      rgba(255, 255, 255, 0.06) 100%
    );
    box-shadow:
      0 3px 10px rgba(0, 0, 0, 0.28),
      inset 0 1px 0 rgba(255, 255, 255, 0.18),
      inset 0 -0.5px 0 rgba(255, 255, 255, 0.05);
  }

  .mobile-tabbar-layer.is-dark .tab-item {
    color: rgba(235, 238, 245, 0.68);

    &.active {
      color: var(--accent-active-text);
    }
  }
}
</style>
