<template>
  <form id="registerForm" class="auth-card" @submit.prevent="submit">
    <button id="backToLogin" class="back-button" type="button" @click="$emit('back')">← Back to log in</button>
    <p class="auth-kicker">CLIENT PORTAL</p>
    <h2>Create an account</h2>
    <p class="auth-description">Create your client account to access your pets’ care.</p>
    <AuthFormField id="firstName" v-model="form.first_name" label="First name" name="first_name" maxlength="50" autocomplete="given-name" required />
    <AuthFormField id="lastName" v-model="form.last_name" label="Last name" name="last_name" maxlength="50" autocomplete="family-name" required />
    <AuthFormField id="registerEmail" v-model="form.email" label="Email address" name="email" type="email" maxlength="100" autocomplete="email" required />
    <AuthFormField id="phone" v-model="form.phone_number" label="Phone number" name="phone_number" maxlength="20" autocomplete="tel" required />
    <AuthFormField id="address" v-model="form.address" label="Home address (optional)" name="address" autocomplete="street-address" />
    <AuthFormField id="registerPassword" v-model="form.password" label="Password (at least 8 characters)" name="password" type="password" minlength="8" autocomplete="new-password" required />
    <AuthFormField id="confirmPassword" v-model="form.confirmPassword" label="Confirm password" name="confirmPassword" type="password" minlength="8" autocomplete="new-password" required />
    <UiAlertMessage id="registerError" :message="error" />
    <button id="registerSubmit" class="primary-button" type="submit" :disabled="busy">Create account</button>
  </form>
</template>

<script setup>
defineEmits(['back'])

const auth = useAuthStore()
const { openPortal } = usePortalNavigation()

const form = reactive({ first_name: '', last_name: '', email: '', phone_number: '', address: '', password: '', confirmPassword: '' })
const error = ref('')
const busy = ref(false)

async function submit() {
  error.value = ''
  if (form.password !== form.confirmPassword) { error.value = 'The passwords do not match.'; return }
  busy.value = true
  try {
    const result = await auth.registerOwner({
      email: form.email.trim().toLowerCase(), password: form.password,
      first_name: form.first_name.trim(), last_name: form.last_name.trim(),
      phone_number: form.phone_number.trim(), address: form.address.trim(),
    })
    if (!result.owner) throw new Error('The registration response did not include your client profile.')
    try {
      sessionStorage.setItem('pawcare-client-login-handoff', JSON.stringify({ email: result.user?.email || form.email, owner: result.owner }))
      sessionStorage.setItem('pawcare-client-account-created', '1')
    } catch { /* ignore */ }
    await openPortal('client')
  } catch (e) {
    error.value = e.message || 'Unable to create the client account.'
  } finally {
    busy.value = false
  }
}
</script>
