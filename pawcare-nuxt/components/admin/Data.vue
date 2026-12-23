<template>
  <AdminPageHeading title="Content & data" subtitle="Review clinic records and account totals returned by the API." />
  <p v-if="admin.usersError" class="admin-notice error">{{ admin.usersError }}</p>
  <div class="grid stats-grid admin-stats">
    <AdminStatCard v-for="item in admin.roleCounts" :key="item.role" :label="item.label" :value="item.count" foot="Accounts" />
  </div>
  <section class="card admin-card">
    <div class="card-head"><div><h2 class="card-title">Clinic data inventory</h2><p class="card-subtitle">Record counts from the current API</p></div><button class="btn outline" @click="admin.refreshAll()">↻ Refresh data</button></div>
    <div class="admin-inventory-grid">
      <article v-for="(count, label) in admin.contentCounts" :key="label" class="admin-inventory-item"><span>{{ label }}</span><strong>{{ count ?? 'Unavailable' }}</strong></article>
    </div>
    <p class="admin-footnote">The current backend exposes these record lists for review. Content editing, bulk record changes, and server-wide audit history need dedicated admin-protected endpoints.</p>
  </section>
  <section class="card admin-card">
    <h2 class="card-title">Account directory export</h2>
    <p class="card-subtitle">Export the filtered user table as a CSV for reporting.</p>
    <button class="btn primary" @click="admin.exportUsersCsv()">Download users CSV</button>
  </section>
</template>

<script setup>
const admin = useAdminStore()
</script>
