<template>
<section class="login-screen doctor-login" id="doctorLoginScreen" hidden>
    <div class="login-decoration"><div class="login-brand"><span class="brand-mark">✦</span><span>PawCare</span></div><div class="login-message"><span class="login-paw">🐾</span><p>Thoughtful care for<br><strong>every companion.</strong></p><span class="login-caption">Your clinic workspace, all in one place.</span></div><div class="login-footer">A calmer day at the clinic starts here.</div></div>
    <div class="login-main"><form class="login-card" id="doctorLoginForm"><a class="staff-login-back" :href="path('/')">← Back</a><div class="login-mobile-brand"><span class="brand-mark">✦</span><strong>PawCare</strong></div><div class="login-kicker">DOCTOR WORKSPACE</div><h1>Welcome back</h1><p class="login-subtitle">Log in to review your appointments and patient records.</p><div class="field"><label for="doctorLoginEmail">Doctor email</label><input class="input" id="doctorLoginEmail" name="email" type="email" autocomplete="username" required></div><div class="field"><label for="doctorLoginPassword">Password</label><input class="input" id="doctorLoginPassword" name="password" type="password" autocomplete="current-password" placeholder="Enter your password" required></div><div class="login-options"><label class="remember-label"><input type="checkbox" name="remember" checked> Remember me</label><span>Secure clinic access</span></div><p class="login-error" id="doctorLoginError" hidden></p><button class="btn primary login-submit" type="submit">Log in <span>→</span></button><p class="login-note">Use the work account created for you by an administrator.</p></form><div class="login-copyright">© PawCare · Doctor workspace</div></div>
  </section>
  <div class="doctor-shell" id="doctorShell" hidden>
    <aside class="doctor-sidebar" id="doctorSidebar">
      <div class="doctor-account-wrap"><button class="doctor-account-trigger" id="doctorAccountTrigger" type="button" aria-expanded="false"><span class="user-avatar" id="doctorAccountAvatar">SW</span><span class="doctor-account-copy"><strong id="doctorAccountName">Dr. Sarah Wilson</strong><small id="doctorAccountEmail">dr.sarah.wilson@pawcare.com</small></span><span class="doctor-account-chevron">⌄</span></button><div class="doctor-account-menu" id="doctorAccountMenu" hidden><button type="button" data-page="profile"><span>♙</span>My profile</button><button type="button" data-page="settings"><span>⚙</span>Settings</button><button type="button" id="doctorLogout"><span>↗</span>Log out</button></div></div>
      <div class="nav-label">DOCTOR PORTAL</div>
      <nav class="nav-list" aria-label="Doctor navigation">
        <button class="nav-item active" data-page="dashboard"><span class="nav-icon">▦</span>Dashboard</button>
        <button class="nav-item" data-page="appointments"><span class="nav-icon">▣</span>Appointments</button>
        <button class="nav-item" data-page="records"><span class="nav-icon">🐾</span>Pets</button>
      </nav>
      <a class="brand doctor-sidebar-brand" href="#dashboard"><span class="brand-mark">✦</span><span>PawCare</span></a>
    </aside>
    <main class="doctor-main">
      <header class="topbar"><button class="icon-button doctor-menu-toggle" id="doctorMenuToggle" aria-label="Toggle navigation">☰</button><div class="breadcrumbs" id="doctorCrumb">Dashboard</div><div class="top-actions"><span class="doctor-date" id="doctorToday"></span></div></header>
      <div class="page-wrap" id="doctorPage"></div>
    </main>
  </div>
  <div id="doctorToast" class="doctor-toast" aria-live="polite" hidden></div>
</template>

<script setup>
import '~/assets/css/doctor/styles.css'
import '~/assets/css/doctor/doctor.css'
import '~/assets/css/doctor/doctor-auth.css'
import '~/assets/css/appearance.css'

const { path } = usePawcare()

definePageMeta({ middleware: 'portal-auth', portal: 'doctor' })

useHead({ title: 'PawCare · Doctor Workspace' })

useLegacyPortal({
  bodyClass: 'doctor-app',
  bodyAttrs: { 'data-portal': 'doctor' },
  scripts: ['api-config.js', 'api-client.js', 'clinical-data.js', 'appearance.js', 'doctor.js'],
})
</script>
