<template>
  <header class="topbar">
    <button id="adminMenuToggle" class="icon-button menu-toggle" aria-label="Toggle navigation" @click="$emit('toggle-menu')">☰</button>
    <div id="adminBreadcrumb" class="breadcrumbs">{{ title }}</div>
    <div class="top-actions"><span id="adminToday">{{ today }}</span><span class="user-avatar small">{{ initials }}</span></div>
  </header>
</template>

<script setup>
defineProps({ title: String })
defineEmits(['toggle-menu'])

const auth = useAuthStore()
const initials = computed(() => initialsOf(auth.displayName))
const today = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
</script>
