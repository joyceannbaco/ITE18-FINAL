<template>
  <form id="staffInviteForm" class="auth-card" @submit.prevent="submit">
    <p class="auth-kicker">APPROVED STAFF INVITATION</p><h2>Finish creating your account</h2>
    <p id="staffInviteDescription" class="auth-description">Your account request was approved. Complete your details below.</p>
    <div class="field"><label for="inviteEmail">Approved email</label><input id="inviteEmail" class="control" :value="invite.email" readonly></div>
    <div class="field"><label for="inviteRole">Portal</label><input id="inviteRole" class="control" :value="invite.portalLabel" readonly></div>
    <AuthFormField id="inviteFirstName" v-model="form.first_name" label="First name" name="first_name" maxlength="50" required />
    <AuthFormField id="inviteLastName" v-model="form.last_name" label="Last name" name="last_name" maxlength="50" required />
    <AuthFormField id="invitePhone" v-model="form.phone_number" label="Phone number" name="phone_number" maxlength="20" required />
    <AuthFormField id="invitePassword" v-model="form.password" label="Password (at least 8 characters)" name="password" type="password" minlength="8" autocomplete="new-password" required />
    <AuthFormField id="inviteConfirmPassword" v-model="form.confirmPassword" label="Confirm password" name="confirmPassword" type="password" minlength="8" autocomplete="new-password" required />
    <UiAlertMessage id="staffInviteError" :message="error" />
    <button id="staffInviteSubmit" class="primary-button" type="submit" :disabled="busy || !portal">Create staff account</button>
  </form>
</template>

<script setup>
const props = defineProps({ token: { type: String, required: true } })

const auth = useAuthStore()
const { openPortal } = usePortalNavigation()

const form = reactive({ first_name: '', last_name: '', phone_number: '', password: '', confirmPassword: '' })
const invite = reactive({ email: '', portalLabel: '' })
const portal = ref('')
const error = ref('')
const busy = ref(false)

// Look the invitation up as soon as the card appears.
onMounted(async () => {
  try {
    const found = await auth.getStaffInvite(props.token)
    portal.value = portalForRole(found.role)
    if (!portal.value) throw new Error('This invite is not for a supported staff role.')
    invite.email = found.email
    invite.portalLabel = found.role === 'Veterinarian' ? 'Doctor' : found.role === 'Receptionist' ? 'Front Desk' : 'Pharmacy'
  } catch (e) {
    error.value = e.message || 'This account invitation is invalid or expired.'
  }
})

async function submit() {
  error.value = ''
  if (form.password !== form.confirmPassword) { error.value = 'The passwords do not match.'; return }
  busy.value = true
  try {
    await auth.completeStaffInvite({ token: props.token, first_name: form.first_name.trim(), last_name: form.last_name.trim(), phone_number: form.phone_number.trim(), password: form.password })
    await openPortal(portal.value)
  } catch (e) {
    error.value = e.message || 'Unable to finish creating this account.'
  } finally {
    busy.value = false
  }
}
</script>
