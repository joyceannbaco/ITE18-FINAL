<template>
  <aside id="adminSidebar" class="sidebar admin-sidebar" :class="{ open }">
    <a class="brand" href="#dashboard" @click.prevent="admin.go('dashboard')"><span class="brand-mark">✦</span><span>PawCare</span></a>
    <div class="nav-label">CONTROL PANEL</div>
    <nav class="nav-list" aria-label="Admin navigation">
      <template v-for="item in items" :key="item.label">
        <div v-if="item.caption" class="admin-nav-caption">{{ item.caption }}</div>
        <button v-else class="nav-item" :class="{ active: admin.view === item.page }" @click="admin.go(item.page)"><span class="nav-icon">{{ item.icon }}</span>{{ item.label }}</button>
      </template>
    </nav>
    <div class="sidebar-bottom">
      <span id="adminAvatar" class="user-avatar">{{ initials }}</span>
      <div><strong id="adminUserName">{{ auth.displayName }}</strong><small id="adminUserEmail">{{ auth.profile?.email || 'Admin workspace' }}</small></div>
      <button id="adminLogout" class="icon-button signout" type="button" aria-label="Log out" @click="$emit('logout')">↗</button>
    </div>
  </aside>
</template>

<script setup>
defineProps({ open: Boolean })
defineEmits(['logout'])

const admin = useAdminStore()
const auth = useAuthStore()
const initials = computed(() => initialsOf(auth.displayName))

// The menu is data; the template just loops over it.
const items = [
  { label: 'Dashboard', page: 'dashboard', icon: '▦' },
  { label: 'MANAGEMENT', caption: 'MANAGEMENT' },
  { label: 'Users & roles', page: 'users', icon: '♙' },
  { label: 'Content & data', page: 'data', icon: '▤' },
  { label: 'SYSTEM', caption: 'SYSTEM' },
  { label: 'Settings & logs', page: 'settings', icon: '⚙' },
]
</script>
