<template>
  <AdminPageHeading title="Settings & logs" subtitle="Review API availability and recent admin actions." />
  <section class="card admin-card admin-settings-card">
    <div><h2 class="card-title">API connection</h2><p class="card-subtitle">Check whether the configured PawCare API responds.</p></div>
    <div class="admin-health-row">
      <span class="health-indicator" :class="{ online: admin.health === true, offline: admin.health === false }" />
      <strong>{{ admin.health === true ? 'Connected' : admin.health === false ? 'Unavailable' : 'Not checked' }}</strong>
      <button class="btn outline" @click="admin.checkHealth()">Check API</button>
    </div>
  </section>
  <section class="card admin-card">
    <div class="card-head"><div><h2 class="card-title">Recent admin activity</h2><p class="card-subtitle">Actions recorded on this browser only</p></div></div>
    <div v-if="admin.activity.length" class="admin-log-list">
      <div v-for="item in admin.activity.slice(0, 20)" :key="item.at + item.action" class="admin-log-row">
        <span class="admin-log-dot" /><div><strong>{{ item.action }}</strong><small>{{ item.detail }} · {{ item.by }}</small></div><time>{{ dateText(item.at) }}</time>
      </div>
    </div>
    <div v-else class="empty">No local admin actions recorded yet.</div>
    <p class="admin-footnote">Server-wide audit logs and editable system settings are not exposed by the current backend API.</p>
  </section>
</template>

<script setup>
const admin = useAdminStore()
onMounted(() => admin.loadActivity())
</script>
