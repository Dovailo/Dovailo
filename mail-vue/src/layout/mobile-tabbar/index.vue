<template>
  <nav v-if="showTabbar" class="mobile-tabbar" aria-label="Primary navigation">
    <button
      type="button"
      class="tab-item"
      :class="{ active: activeName === 'email' }"
      @click="go('email')"
    >
      <span class="tab-icon-wrap">
        <Icon icon="hugeicons:mailbox-01" width="21" height="21" />
        <span v-if="unreadStore.total" class="tab-badge">
          {{ unreadStore.total > 99 ? '99+' : unreadStore.total }}
        </span>
      </span>
      <span class="tab-label">{{ $t('inbox') }}</span>
    </button>

    <button
      v-perm="'email:send'"
      type="button"
      class="tab-item"
      :class="{ active: activeName === 'send' }"
      @click="go('send')"
    >
      <span class="tab-icon-wrap">
        <Icon icon="cil:send" width="20" height="20" />
      </span>
      <span class="tab-label">{{ $t('sent') }}</span>
    </button>

    <button
      type="button"
      class="tab-item"
      :class="{ active: activeName === 'star' }"
      @click="go('star')"
    >
      <span class="tab-icon-wrap">
        <Icon icon="solar:star-line-duotone" width="21" height="21" />
      </span>
      <span class="tab-label">{{ $t('starred') }}</span>
    </button>

    <button
      type="button"
      class="tab-item"
      :class="{ active: activeName === 'trash' }"
      @click="go('trash')"
    >
      <span class="tab-icon-wrap">
        <Icon icon="hugeicons:delete-02" width="20" height="20" />
      </span>
      <span class="tab-label">{{ $t('trash') }}</span>
    </button>

    <button
      type="button"
      class="tab-item"
      :class="{ active: activeName === 'setting' }"
      @click="go('setting')"
    >
      <span class="tab-icon-wrap">
        <Icon icon="fluent:settings-48-regular" width="21" height="21" />
      </span>
      <span class="tab-label">{{ $t('settings') }}</span>
    </button>
  </nav>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Icon } from '@iconify/vue';
import { useUnreadStore } from '@/store/unread.js';
import { useUiStore } from '@/store/ui.js';

const route = useRoute();
const router = useRouter();
const unreadStore = useUnreadStore();
const uiStore = useUiStore();

const activeName = computed(() => route.meta?.name || '');
const showTabbar = computed(() => activeName.value !== 'content');

function go(name) {
  uiStore.accountShow = false;
  uiStore.asideShow = false;
  if (route.name !== name) {
    router.push({ name });
  }
}
</script>

<style scoped lang="scss">
.mobile-tabbar {
  display: none;
}

@media (max-width: 767px) {
  .mobile-tabbar {
    display: flex;
    align-items: stretch;
    justify-content: space-around;
    flex-shrink: 0;
    width: 100%;
    min-height: calc(var(--mobile-tabbar-height) + var(--safe-bottom));
    padding: 4px max(6px, var(--safe-right)) calc(4px + var(--safe-bottom)) max(6px, var(--safe-left));
    background: color-mix(in srgb, var(--el-bg-color) 92%, transparent);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    border-top: 1px solid var(--light-border-color);
    z-index: 60;
    user-select: none;
  }

  .tab-item {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3px;
    padding: 4px 2px;
    border-radius: 10px;
    color: var(--secondary-text-color);
    cursor: pointer;
    transition: color 0.16s ease, transform 0.12s ease, background-color 0.16s ease;

    &:active {
      transform: scale(0.92);
      background: var(--base-fill);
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
    width: 28px;
    height: 24px;
  }

  .tab-badge {
    position: absolute;
    top: -4px;
    right: -10px;
    min-width: 16px;
    height: 16px;
    padding: 0 4px;
    border-radius: 999px;
    background: linear-gradient(135deg, #38bdf8, #2563eb);
    color: #fff;
    font-size: 10px;
    font-weight: 700;
    line-height: 16px;
    text-align: center;
    box-shadow: 0 2px 6px rgba(37, 99, 235, 0.35);
  }

  .tab-label {
    font-size: 11px;
    line-height: 1.15;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
