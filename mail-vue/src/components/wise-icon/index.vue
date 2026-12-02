<template>
  <svg
    class="wise-icon"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <!-- Compose (Wise upward-right send / quill arrow) -->
    <template v-if="name === 'compose'">
      <path d="M12 20h9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </template>

    <!-- Inbox -->
    <template v-else-if="name === 'inbox'">
      <path d="M3 13h5.2a1 1 0 0 1 .9.55l.8 1.6a1 1 0 0 0 .9.55h2.4a1 1 0 0 0 .9-.55l.8-1.6a1 1 0 0 1 .9-.55H21" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="3" y="4" width="18" height="16" rx="4" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
    </template>

    <!-- Sent (Wise signature arrow-up-right inside clean stroke) -->
    <template v-else-if="name === 'sent'">
      <path d="M21 3 10 14" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M21 3 14.5 21 10 14 3 9.5 21 3Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </template>

    <!-- Drafts -->
    <template v-else-if="name === 'drafts'">
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M14 3v5h5M9 13h6M9 17h4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </template>

    <!-- Star (outline) -->
    <template v-else-if="name === 'star'">
      <path d="m12 3.2 2.68 5.43 6 .87-4.34 4.23 1.02 5.97L12 16.88l-5.36 2.82 1.02-5.97L3.32 9.5l6-.87L12 3.2Z" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
    </template>

    <!-- Star (filled warm amber) -->
    <template v-else-if="name === 'star-filled'">
      <path d="m12 3.2 2.68 5.43 6 .87-4.34 4.23 1.02 5.97L12 16.88l-5.36 2.82 1.02-5.97L3.32 9.5l6-.87L12 3.2Z" fill="#F59E0B" stroke="#D97706" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </template>

    <!-- Trash -->
    <template v-else-if="name === 'trash'">
      <path d="M4 6h16M9 6V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V6m2.5 0-.8 13.1A2 2 0 0 1 14.7 21H9.3a2 2 0 0 1-2-1.9L6.5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M10 11v5M14 11v5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    </template>

    <!-- Settings -->
    <template v-else-if="name === 'settings'">
      <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2"/>
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    </template>

    <!-- Analytics -->
    <template v-else-if="name === 'analytics'">
      <path d="M4 19h16M7 15v-4M12 15V6M17 15v-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </template>

    <!-- Users -->
    <template v-else-if="name === 'users'">
      <circle cx="9.5" cy="8" r="3.5" stroke="currentColor" stroke-width="2"/>
      <path d="M3 19.5c0-3 2.9-5 6.5-5s6.5 2 6.5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <path d="M16.5 5.5a3 3 0 0 1 0 5.5M18 14.8c2 .6 3.5 2.1 3.5 4.7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    </template>

    <!-- All Mail -->
    <template v-else-if="name === 'all-mail'">
      <rect x="3" y="5" width="18" height="14" rx="3.5" stroke="currentColor" stroke-width="2"/>
      <path d="m4.5 7 7.5 5.5L19.5 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </template>

    <!-- Roles / Shield -->
    <template v-else-if="name === 'roles' || name === 'manage'">
      <path d="M12 3 4.5 6.2v5.3c0 5.1 3.2 8.7 7.5 10 4.3-1.3 7.5-4.9 7.5-10V6.2L12 3Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="m9.2 12.2 2 2 3.8-4.2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </template>

    <!-- Invite Key -->
    <template v-else-if="name === 'invite-key'">
      <circle cx="8.5" cy="14.5" r="4" stroke="currentColor" stroke-width="2"/>
      <path d="m11.5 11.5 8-8M16.5 6.5l2.5 2.5M14 9l2 2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </template>

    <!-- System Settings (Sliders) -->
    <template v-else-if="name === 'sys-settings'">
      <path d="M4 7h10M18 7h2M4 17h4M12 17h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <circle cx="16" cy="7" r="2.2" stroke="currentColor" stroke-width="2"/>
      <circle cx="10" cy="17" r="2.2" stroke="currentColor" stroke-width="2"/>
    </template>

    <!-- Sidebar toggle -->
    <template v-else-if="name === 'sidebar'">
      <rect x="3" y="4" width="18" height="16" rx="3.5" stroke="currentColor" stroke-width="2"/>
      <path d="M9 4v16" stroke="currentColor" stroke-width="2"/>
    </template>

    <!-- Search -->
    <template v-else-if="name === 'search'">
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="2"/>
      <path d="m16 16 4.5 4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    </template>

    <!-- Plus -->
    <template v-else-if="name === 'plus'">
      <path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
    </template>

    <!-- Refresh -->
    <template v-else-if="name === 'refresh'">
      <path d="M20 12a8 8 0 1 1-2.34-5.66L20 8.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M20 4v4.5h-4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </template>

    <!-- Copy -->
    <template v-else-if="name === 'copy'">
      <rect x="9" y="9" width="11" height="11" rx="2.5" stroke="currentColor" stroke-width="2"/>
      <path d="M15 9V6.5A2.5 2.5 0 0 0 12.5 4h-6A2.5 2.5 0 0 0 4 6.5v6A2.5 2.5 0 0 0 6.5 15H9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    </template>

    <!-- More horizontal -->
    <template v-else-if="name === 'more'">
      <circle cx="6" cy="12" r="1.6" fill="currentColor"/>
      <circle cx="12" cy="12" r="1.6" fill="currentColor"/>
      <circle cx="18" cy="12" r="1.6" fill="currentColor"/>
    </template>

    <!-- Mail Single (for single mailbox mode) -->
    <template v-else-if="name === 'mail-single'">
      <rect x="3" y="5" width="18" height="14" rx="3.5" stroke="currentColor" stroke-width="2"/>
      <path d="m4.5 7 7.5 5.2L19.5 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </template>

    <!-- Mail All (layers / all-receive mode) -->
    <template v-else-if="name === 'mail-all'">
      <path d="M12 3 3 7.5 12 12l9-4.5L12 3Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="m3 12 9 4.5 9-4.5M3 16.5 12 21l9-4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </template>

    <!-- Accounts switcher (clean panel-list icon) -->
    <template v-else-if="name === 'accounts'">
      <rect x="3" y="4" width="18" height="16" rx="3.5" stroke="currentColor" stroke-width="2"/>
      <path d="M9.5 4v16M6 8.5h1M6 12h1M6 15.5h1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    </template>

    <!-- Back arrow -->
    <template v-else-if="name === 'back'">
      <path d="M19 12H5M11 6l-6 6 6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </template>

    <!-- Restore / Undo -->
    <template v-else-if="name === 'restore'">
      <path d="M9 14 4 9l5-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </template>

    <!-- Reply -->
    <template v-else-if="name === 'reply'">
      <path d="M9 17 4 12l5-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M20 18v-2a4 4 0 0 0-4-4H4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </template>

    <!-- Forward -->
    <template v-else-if="name === 'forward'">
      <path d="m15 17 5-5-5-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M4 18v-2a4 4 0 0 1 4-4h12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </template>

    <!-- Mark Read -->
    <template v-else-if="name === 'mail-read'">
      <path d="M21 10.5V17a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-6.5a2 2 0 0 1 .95-1.7l7-4.3a2 2 0 0 1 2.1 0l7 4.3A2 2 0 0 1 21 10.5Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="m3.5 9.8 8.5 5.2 8.5-5.2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </template>

    <!-- Code / Raw -->
    <template v-else-if="name === 'code'">
      <path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5.5l-3 13" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </template>

    <!-- Download -->
    <template v-else-if="name === 'download'">
      <path d="M12 4v11m0 0-4-4m4 4 4-4M4 17.5V19a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19v-1.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </template>

    <!-- Close -->
    <template v-else-if="name === 'close'">
      <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
    </template>

    <!-- Chevron Down -->
    <template v-else-if="name === 'chevron-down'">
      <path d="m6 9 6 6 6-6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    </template>
    <!-- Sort Descending -->
    <template v-else-if="name === 'sort-desc'">
      <path d="M4 7h11M4 12h7M4 17h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <path d="M17 6v12m0 0-3-3m3 3 3-3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </template>

    <!-- Sort Ascending -->
    <template v-else-if="name === 'sort-asc'">
      <path d="M4 7h4M4 12h7M4 17h11" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <path d="M17 18V6m0 0-3 3m3-3 3 3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </template>

    <!-- Broom / Clean unused -->
    <template v-else-if="name === 'broom'">
      <path d="M19 4 11 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <path d="M9.5 10.5 13.5 14.5c-1.8 2.8-5.2 4.5-8.5 5 1-3.2 2.2-6.5 4.5-9Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
    </template>

    <!-- Camera -->
    <template v-else-if="name === 'camera'">
      <path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.6l1.2-1.7A1.5 1.5 0 0 1 10.5 3.6h3a1.5 1.5 0 0 1 1.2.7L15.9 6h1.6A2.5 2.5 0 0 1 20 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5v-8Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="12" cy="12.5" r="3.1" stroke="currentColor" stroke-width="2"/>
    </template>

    <!-- Edit Pencil -->
    <template v-else-if="name === 'edit'">
      <path d="M15.5 4.5 19.5 8.5 9 19H5v-4L15.5 4.5Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
    </template>
  </svg>
</template>

<script setup>
defineProps({
  name: {
    type: String,
    required: true
  },
  size: {
    type: [Number, String],
    default: 20
  }
})
</script>

<style scoped>
.wise-icon {
  display: inline-block;
  flex-shrink: 0;
  vertical-align: middle;
}
</style>
