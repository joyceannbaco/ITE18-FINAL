<template>
<div class="pharmacy-loading" id="pharmacyLoading" role="status" aria-live="polite"><span class="pharmacy-loading-mark">✦</span><strong>Opening Pharmacy</strong><span>Checking your secure account session…</span></div>
  <main class="pharmacy-login-screen" id="pharmacyLoginScreen" hidden>
    <form class="pharmacy-login-card" id="pharmacyLoginForm">
      <a class="pharmacy-login-back" :href="path('/')">← Back</a>
      <span class="pharmacy-login-mark">✦ Pharmacy</span>
      <h1>Pharmacy</h1>
      <p>Sign in with your Pharmacy user account.</p>
      <label for="pharmacyEmail">User email</label><input id="pharmacyEmail" class="input" name="email" type="email" autocomplete="username" required>
      <label for="pharmacyPassword">Password</label><input id="pharmacyPassword" class="input" name="password" type="password" autocomplete="current-password" required>
      <p class="pharmacy-login-error" id="pharmacyLoginError" role="alert" hidden></p>
      <button class="btn primary" type="submit">Log in</button>
    </form>
  </main>
  <div class="pharmacy-shell" id="pharmacyShell" hidden>
    <aside class="pharmacy-sidebar" id="pharmacySidebar">
      <a class="brand" href="#dashboard"><span class="brand-mark">✦</span><span>PawCare</span></a>
      <div class="nav-label">PHARMACY</div>
      <nav class="nav-list" aria-label="Pharmacy navigation">
        <button class="nav-item active" data-page="dashboard"><span class="nav-icon">▦</span>Dashboard</button>
        <button class="nav-item" data-page="inventory"><span class="nav-icon">◈</span>Medicine inventory</button>
        <button class="nav-item" data-page="add"><span class="nav-icon">＋</span>Add medicine</button>
        <button class="nav-item" data-page="expiry"><span class="nav-icon">◷</span>Expiry tracking</button>
        <button class="nav-item" data-page="profile"><span class="nav-icon">♙</span>My profile</button>
        <button class="nav-item" data-page="settings"><span class="nav-icon">⚙</span>Settings</button>
      </nav>
      <div class="pharmacy-sidebar-bottom"><button class="pharmacy-profile-link" type="button" data-page="profile" aria-label="Open my profile"><span class="user-avatar" id="pharmacySidebarAvatar">PH</span><span class="pharmacy-sidebar-user"><strong id="pharmacySidebarName">Pharmacy</strong><small id="pharmacySidebarRole">Pharmacy workspace</small></span></button><button class="btn small pharmacy-logout" id="pharmacyLogout" type="button">↗ <span>Log out</span></button></div>
    </aside>
    <main class="pharmacy-main">
      <header class="topbar"><button class="icon-button pharmacy-menu-toggle" id="pharmacyMenuToggle" aria-label="Toggle navigation">☰</button><div class="breadcrumbs" id="pharmacyCrumb">Dashboard</div><div class="top-actions"><span class="pharmacy-today" id="pharmacyToday"></span><button class="user-avatar small pharmacy-top-avatar" type="button" data-page="profile" aria-label="Open my profile" id="pharmacyTopAvatar">PH</button></div></header>
      <div class="page-wrap" id="pharmacyPage"></div>
    </main>
  </div>
  <div id="pharmacyToast" class="pharmacy-toast" aria-live="polite" hidden></div>
</template>

<script setup>
import '~/assets/css/pharmacy/styles.css'
import '~/assets/css/pharmacy/pharmacy.css'
import '~/assets/css/frontdesk/profile.css'
import '~/assets/css/appearance.css'

const { path } = usePawcare()

definePageMeta({ middleware: 'portal-auth', portal: 'pharmacy' })

useHead({ title: 'PawCare · Pharmacy' })

useLegacyPortal({
  bodyClass: 'pharmacy-app',
  bodyAttrs: { 'data-portal': 'pharmacy' },
  scripts: ['api-config.js', 'api-client.js', 'appearance.js', 'pharmacy.js'],
})
</script>
