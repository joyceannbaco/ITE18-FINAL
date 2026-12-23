<template>
  <section id="adminLoginWrap" class="admin-login-wrap">
    <form id="adminLoginForm" class="auth-card admin-login" @submit.prevent="$emit('submit', { email, password })">
      <a class="back-button" :href="path('/')">← Back</a>
      <p class="auth-kicker">PAWCARE ADMIN</p><h2>Admin sign in</h2>
      <p class="auth-description">Sign in to manage accounts and clinic workspace settings.</p>
      <div class="field"><label for="adminEmail">Admin email</label><input id="adminEmail" v-model="email" class="control" name="email" type="email" autocomplete="username" required></div>
      <div class="field"><label for="adminPassword">Password</label><input id="adminPassword" v-model="password" class="control" name="password" type="password" autocomplete="current-password" required></div>
      <UiAlertMessage id="adminLoginError" :message="error" /><button class="primary-button" type="submit" :disabled="busy">Log in as Admin</button>
    </form>
  </section>
</template>

<script setup>
defineProps({ error: { type: String, default: '' }, busy: Boolean })
defineEmits(['submit'])
const { path } = usePawcare()
const email = ref('')
const password = ref('')
</script>
