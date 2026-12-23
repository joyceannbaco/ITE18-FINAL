<template>
  <form id="loginForm" class="auth-card" @submit.prevent="submit">
    <p class="auth-kicker">PAWCARE PORTAL</p>
    <h2>Welcome back</h2>
    <p class="auth-description">Choose your portal and sign in.</p>
    <div class="field">
      <label for="portalChoice">Portal</label>
      <select id="portalChoice" v-model="portal" class="control" required>
        <option v-for="(item, key) in PORTALS" :key="key" :value="key">{{ item.label }}</option>
      </select>
    </div>
    <AuthFormField id="email" v-model="email" label="Email address" name="email" type="email" autocomplete="username" placeholder="you@example.com" required />
    <AuthFormField id="password" v-model="password" label="Password" name="password" type="password" autocomplete="current-password" placeholder="Enter your password" required />
    <label class="remember"><input id="remember" v-model="remember" type="checkbox"> Remember me</label>
    <UiAlertMessage id="loginError" :message="error" />
    <button id="loginSubmit" class="primary-button" type="submit" :disabled="busy">{{ busy ? 'Connecting…' : 'Log in' }}</button>
    <button id="showRegister" class="text-button" type="button" @click="$emit('register')">Create an account</button>
  </form>
</template>

<script setup>
const props = defineProps({ initialPortal: { type: String, default: 'client' }, initialError: { type: String, default: '' } })
defineEmits(['register'])

const auth = useAuthStore()
const { openPortal } = usePortalNavigation()

const portal = ref(PORTALS[props.initialPortal] ? props.initialPortal : 'client')
const email = ref('')
const password = ref('')
const remember = ref(true)
const error = ref(props.initialError)
const busy = ref(false)

async function submit() {
  error.value = ''
  busy.value = true
  try {
    const profile = await auth.login(email.value, password.value, remember.value)
    const roleValue = profile?.role || profile?.profile?.role || profile?.owner?.role || (profile?.owner?.owner_id || profile?.profile?.owner_id ? 'Owner' : '')

    // The chosen portal must match the account's role.
    if (normalizeRole(roleValue) !== PORTALS[portal.value].role) {
      auth.logout()
      throw new Error(`This account is registered as ${roleValue || 'an unknown role'}, but ${PORTALS[portal.value].label} requires a different role.`)
    }

    // Clients also need a linked owner record.
    if (portal.value === 'client') {
      let owner = profile.owner || (profile.profile?.owner_id ? profile.profile : null)
      if (!owner && auth.token) {
        try { owner = await auth.getOwnerProfile() } catch (e) {
          if (e.status === 404 || e.status === 403) { auth.logout(); throw new Error('This email has no linked client profile.') }
          throw e
        }
      }
      if (!owner?.owner_id) { auth.logout(); throw new Error('This email has no linked client profile.') }
      try { sessionStorage.setItem('pawcare-client-login-handoff', JSON.stringify({ email: profile.email || email.value.trim().toLowerCase(), owner })) } catch { /* ignore */ }
    }
    await openPortal(portal.value)
  } catch (e) {
    error.value = e.message || 'Unable to sign in. Check your email, password, and API connection.'
  } finally {
    busy.value = false
  }
}
</script>
