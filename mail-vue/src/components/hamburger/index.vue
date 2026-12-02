<template>
  <div class="hamburger-wrap" @click="toggleClick">
    <template v-if="uiStore.uiTheme === 'wise'">
      <svg class="wise-hamburger-mobile" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M4 7h16M4 12h16M4 17h11" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>
      </svg>
      <WiseIcon name="sidebar" :size="20" class="wise-hamburger-desktop" />
    </template>
    <svg
      v-else
      :class="{'is-active':isActive}"
      class="hamburger"
      viewBox="0 0 1024 1024"
      xmlns="http://www.w3.org/2000/svg"
      width="64"
      height="64"
      fill="currentColor"
    >
      <path d="M408 442h480c4.4 0 8-3.6 8-8v-56c0-4.4-3.6-8-8-8H408c-4.4 0-8 3.6-8 8v56c0 4.4 3.6 8 8 8zm-8 204c0 4.4 3.6 8 8 8h480c4.4 0 8-3.6 8-8v-56c0-4.4-3.6-8-8-8H408c-4.4 0-8 3.6-8 8v56zm504-486H120c-4.4 0-8 3.6-8 8v56c0 4.4 3.6 8 8 8h784c4.4 0 8-3.6 8-8v-56c0-4.4-3.6-8-8-8zm0 632H120c-4.4 0-8 3.6-8 8v56c0 4.4 3.6 8 8 8h784c4.4 0 8-3.6 8-8v-56c0-4.4-3.6-8-8-8zM142.4 642.1L298.7 519a8.84 8.84 0 0 0 0-13.9L142.4 381.9c-5.8-4.6-14.4-.5-14.4 6.9v246.3a8.9 8.9 0 0 0 14.4 7z" />
    </svg>
  </div>
</template>

<script setup>
import WiseIcon from '@/components/wise-icon/index.vue'
import {useUiStore} from '@/store/ui.js'

const uiStore = useUiStore()
defineProps({
  isActive: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['toggleClick'])
const toggleClick = () => {
  emit('toggleClick');
}
</script>

<style scoped>
.hamburger-wrap {
  padding: 0 15px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.hamburger {
  display: inline-block;
  vertical-align: middle;
  width: 20px;
  height: 20px;
}

.hamburger.is-active {
  transform: rotate(180deg);
}

.wise-hamburger-mobile {
  display: none;
}

.wise-hamburger-desktop {
  display: inline-block;
}

@media (max-width: 1024px) {
  .wise-hamburger-mobile {
    display: inline-block;
  }

  .wise-hamburger-desktop {
    display: none;
  }
}
</style>
