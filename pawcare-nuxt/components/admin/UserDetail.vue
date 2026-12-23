<template>
  <template v-if="user">
    <AdminPageHeading title="Account details" subtitle="Profile and account information.">
      <button class="btn outline" @click="admin.go('users')">← Back to Users & roles</button>
    </AdminPageHeading>
    <section class="card admin-card admin-user-detail-hero">
      <span class="admin-profile-avatar large">{{ initialsOf(name) }}</span>
      <div><h2>{{ name }}</h2><p>{{ accountRole(user) }} · {{ user.email || '' }}</p></div>
    </section>
    <section class="card admin-card admin-user-detail-grid">
      <h2 class="card-title">Account information</h2>
      <div class="admin-user-fields">
        <div v-for="[label, value] in fields" :key="label"><small>{{ label }}</small><strong>{{ value || 'Not provided' }}</strong></div>
      </div>
    </section>
  </template>
  <AdminPageHeading v-else title="Account details" subtitle="This account is no longer in the directory.">
    <button class="btn outline" @click="admin.go('users')">← Back to Users & roles</button>
  </AdminPageHeading>
</template>

<script setup>
const admin = useAdminStore()
const user = computed(() => admin.selectedUser)
const name = computed(() => fullName(user.value, 'Name not provided'))
const fields = computed(() => [
  ['First name', user.value.first_name], ['Last name', user.value.last_name], ['Email', user.value.email],
  ['Phone number', user.value.phone_number], ['Role', accountRole(user.value)],
  ['Status', user.value.is_active === false ? 'Inactive' : 'Active'],
  ['Created', dateText(user.value.created_at)], ['Account ID', user.value.user_id || user.value.id],
])
</script>
