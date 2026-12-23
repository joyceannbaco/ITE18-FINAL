<template>
  <main class="auth-layout">
    <AuthWelcomePanel />
    <section class="auth-content">
      <AuthLoginForm v-show="card === 'login'" :initial-portal="route.query.portal" :initial-error="route.query.reason || ''" @register="card = 'register'" />
      <AuthRegisterForm v-show="card === 'register'" @back="card = 'login'" />
      <AuthStaffInviteForm v-if="inviteToken" :token="inviteToken" />
      <footer>© PawCare · Veterinary care portal · <a :href="path('/admin')">Administrator approvals</a></footer>
    </section>
  </main>
</template>

<script setup>
import '~/assets/css/login.css'

const route = useRoute()
const { path } = usePawcare()

useHead({ title: 'PawCare · Sign in' })

const inviteToken = String(route.query.staffInvite || '')
// A staff invitation link opens straight on the invitation card.
const card = ref(inviteToken ? 'invite' : 'login')

// A first request wakes up sleeping hosts so the sign-in is faster.
onMounted(() => { if (!inviteToken) useApi().checkHealth().catch(() => {}) })
</script>
