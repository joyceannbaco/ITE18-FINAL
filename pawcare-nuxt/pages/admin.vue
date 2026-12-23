<template>
  <AdminLogin v-if="screen === 'login'" :error="loginError" :busy="busy" @submit="signIn" />

  <div v-else id="adminShell" class="app-shell admin-shell">
    <AdminSidebar :open="menuOpen" @logout="logout" />
    <main class="main-area admin-main">
      <AdminTopbar :title="titles[admin.view]" @toggle-menu="menuOpen = !menuOpen" />
      <div id="adminPage" class="page-wrap">
        <p v-if="admin.notice" id="adminNotice" class="admin-notice" :class="admin.notice.type">{{ admin.notice.message }}</p>
        <component :is="views[admin.view]" />
      </div>
    </main>
  </div>
</template>

<script setup>
import '~/assets/css/frontdesk/styles.css'
import '~/assets/css/login.css'
import '~/assets/css/admin/admin.css'
import '~/assets/css/appearance.css'
import AdminDashboard from '~/components/admin/Dashboard.vue'
import AdminUsers from '~/components/admin/Users.vue'
import AdminCreateStaff from '~/components/admin/CreateStaff.vue'
import AdminUserDetail from '~/components/admin/UserDetail.vue'
import AdminData from '~/components/admin/Data.vue'
import AdminSettings from '~/components/admin/Settings.vue'

useHead({ title: 'PawCare · Admin Control Panel', bodyAttrs: { class: 'admin-page', 'data-portal': 'admin' } })

const auth = useAuthStore()
const admin = useAdminStore()
const { goToLogin } = usePortalNavigation()

const views = { dashboard: AdminDashboard, users: AdminUsers, create: AdminCreateStaff, userDetail: AdminUserDetail, data: AdminData, settings: AdminSettings }
const titles = { dashboard: 'Dashboard', users: 'Users & roles', create: 'Create staff account', userDetail: 'Account details', data: 'Content & data', settings: 'Settings & logs' }

const screen = ref('login') // 'login' until an administrator session is confirmed
const loginError = ref('')
const busy = ref(false)
const menuOpen = ref(false)
watch(() => admin.view, () => { menuOpen.value = false })

async function enter() {
  screen.value = 'shell'
  await admin.refreshAll()
}

async function signIn({ email, password }) {
  loginError.value = ''
  busy.value = true
  try {
    const profile = await auth.login(email, password, true)
    if (normalizeRole(profile?.role) !== 'admin') {
      auth.logout()
      throw new Error('This page is available to administrator accounts only.')
    }
    await enter()
  } catch (error) {
    loginError.value = error.message || 'Unable to sign in.'
  } finally {
    busy.value = false
  }
}

function logout() { auth.logout(); goToLogin() }

// Returning visitors: reuse a saved token if it belongs to an administrator.
onMounted(async () => {
  if (!auth.isAuthenticated) return
  try {
    await auth.loadProfile()
    if (auth.isAdmin) await enter()
    else { auth.logout(); loginError.value = 'This account does not have Admin access. Sign in with an administrator account.' }
  } catch (error) {
    auth.logout()
    loginError.value = error.message || 'Your Admin session expired. Please sign in again.'
  }
})
</script>
