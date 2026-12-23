<template>
  <AdminPageHeading title="Users & roles" subtitle="Search, filter, and review account access across the clinic.">
    <button class="btn primary" @click="admin.openCreate()">＋ Create staff account</button>
  </AdminPageHeading>
  <p v-if="admin.usersError" class="admin-notice error">{{ admin.usersError }}</p>
  <section class="card admin-card">
    <div class="admin-toolbar">
      <label class="admin-search">⌕ <input id="userSearch" v-model="admin.query" type="search" placeholder="Search by name, email, role, or ID"></label>
      <select id="roleFilter" v-model="admin.role" class="input admin-role-filter">
        <option value="all">All roles</option>
        <option v-for="role in admin.roleOptions" :key="role" :value="role">{{ role }}</option>
      </select>
      <button class="btn outline" @click="admin.exportUsersCsv()">Export CSV</button>
    </div>
    <div class="admin-selection-bar"><span>{{ admin.displayedUsers.length }} account(s) shown</span><span>Roles are fixed by account type.</span></div>
    <div class="table-wrap">
      <table class="data-table admin-users-table">
        <thead>
          <tr>
            <th><button class="sort-button" @click="admin.sortBy('email')">Account ↕</button></th>
            <th><button class="sort-button" @click="admin.sortBy('role')">Role ↕</button></th>
            <th>Status</th>
            <th><button class="sort-button" @click="admin.sortBy('created_at')">Created ↕</button></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in admin.displayedUsers" :key="user.user_id" class="admin-user-row" tabindex="0" role="button"
              :aria-label="`View details for ${user.email}`" @click="admin.openUser(user.user_id || user.id)"
              @keydown.enter.prevent="admin.openUser(user.user_id || user.id)" @keydown.space.prevent="admin.openUser(user.user_id || user.id)">
            <td><strong>{{ fullName(user, user.email) }}</strong><small class="admin-secondary">{{ user.email }}</small></td>
            <td><span class="role-chip">{{ accountRole(user) }}{{ user.user_id === auth.profile?.user_id ? ' · You' : '' }}</span></td>
            <td><span class="account-state" :class="{ inactive: user.is_active === false }">{{ user.is_active === false ? 'Inactive' : 'Active' }}</span></td>
            <td>{{ dateText(user.created_at) }}</td>
          </tr>
          <tr v-if="!admin.displayedUsers.length"><td colspan="4" class="admin-empty-cell">No accounts match these filters.</td></tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<script setup>
const admin = useAdminStore()
const auth = useAuthStore()
</script>
