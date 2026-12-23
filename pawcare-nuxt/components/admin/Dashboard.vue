<template>
  <AdminPageHeading title="Dashboard" subtitle="Administrator overview of PawCare accounts." />
  <p v-if="admin.usersError" class="admin-notice error">{{ admin.usersError }}</p>
  <div class="grid stats-grid admin-stats">
    <AdminStatCard v-for="card in cards" :key="card.label" v-bind="card" live />
  </div>
  <div class="dashboard-grid admin-dashboard-grid">
    <section class="card admin-card">
      <div class="card-head"><div><h2 class="card-title">Accounts by role</h2><p class="card-subtitle">Current accounts from the API</p></div><button class="link-button" @click="admin.go('users')">Manage users →</button></div>
      <div class="admin-role-chart">
        <div v-for="item in admin.roleCounts" :key="item.role" class="admin-bar-row">
          <span>{{ item.label }}</span>
          <div class="admin-bar-track"><i :style="{ width: barWidth(item.count) + '%' }" /></div>
          <strong>{{ item.count }}</strong>
        </div>
      </div>
    </section>
    <section class="card admin-card">
      <div class="card-head"><div><h2 class="card-title">Quick actions</h2><p class="card-subtitle">Manage clinic accounts</p></div></div>
      <button class="admin-alert-row" @click="admin.go('users')"><span class="admin-alert-icon">♙</span><span><strong>Review users &amp; roles</strong><small>Open account details</small></span><b>→</b></button>
      <button class="admin-alert-row" @click="admin.openCreate()"><span class="admin-alert-icon blue">＋</span><span><strong>Create staff account</strong><small>Add a Doctor, Front Desk, or Pharmacy account</small></span><b>→</b></button>
    </section>
    <section class="card admin-card admin-recent">
      <div class="card-head"><div><h2 class="card-title">Recently created accounts</h2><p class="card-subtitle">Latest user records returned by the API</p></div><button class="link-button" @click="admin.go('users')">View all →</button></div>
      <div v-if="admin.recentUsers.length" class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Account</th><th>Role</th><th>Created</th></tr></thead>
          <tbody><tr v-for="user in admin.recentUsers" :key="user.user_id"><td>{{ user.email }}</td><td>{{ accountRole(user) }}</td><td>{{ dateText(user.created_at) }}</td></tr></tbody>
        </table>
      </div>
      <div v-else class="empty">No user records were returned.</div>
    </section>
  </div>
</template>

<script setup>
const admin = useAdminStore()

const staffRoles = ['Veterinarian', 'Receptionist', 'Pharmacist']
const cards = computed(() => [
  { label: 'Total accounts', value: admin.users.length, foot: 'All roles' },
  { label: 'Clinic staff', value: admin.users.filter((u) => staffRoles.includes(u.role)).length, foot: 'Doctor, Front Desk, Pharmacy' },
  { label: 'Client accounts', value: admin.users.filter((u) => u.role === 'Owner').length, foot: 'Registered clients' },
  { label: 'Active accounts', value: admin.users.filter((u) => u.is_active !== false).length, foot: 'Available accounts' },
])

const max = computed(() => Math.max(1, ...admin.roleCounts.map((item) => item.count)))
const barWidth = (count) => Math.max(count ? 8 : 0, Math.round(count / max.value * 100))
</script>
