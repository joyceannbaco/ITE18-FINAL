<template>
<section class="login-screen" id="loginScreen" hidden>
    <div class="login-decoration"><div class="login-brand"><span class="brand-mark">✦</span><span>PawCare</span></div><div class="login-message"><span class="login-paw">🐾</span><p>Thoughtful care for<br><strong>every companion.</strong></p><span class="login-caption">Your clinic workspace, all in one place.</span></div><div class="login-footer">A calmer day at the clinic starts here.</div></div>
    <div class="login-main"><form class="login-card" id="loginForm"><a class="staff-login-back" :href="path('/')">← Back</a><div class="login-mobile-brand"><span class="brand-mark">✦</span><strong>PawCare</strong></div><div class="login-kicker">CLINIC WORKSPACE</div><h1>Welcome back</h1><p class="login-subtitle">Log in to continue to your clinic dashboard.</p><div class="field"><label for="loginEmail">Work email</label><input class="input" id="loginEmail" name="email" type="email" autocomplete="username" placeholder="you@clinic.com" required></div><div class="field"><label for="loginPassword">Password</label><input class="input" id="loginPassword" name="password" type="password" autocomplete="current-password" placeholder="Enter your password" required></div><div class="login-options"><label class="remember-label"><input type="checkbox" name="remember" checked> Remember me</label><span>Secure clinic access</span></div><p class="login-error" id="loginError" hidden></p><button class="btn primary login-submit" type="submit">Log in <span>→</span></button><p class="login-note">Use the work account created for you by an administrator.</p></form><div class="login-copyright">© PawCare · Veterinary management</div></div>
  </section>
  <div class="app-shell" id="appShell" hidden>
    <aside class="sidebar" id="sidebar">
      <a class="brand" href="#dashboard" aria-label="PawCare dashboard"><span class="brand-mark">✦</span><span>PawCare</span></a>
      <div class="nav-label">WORKSPACE</div>
      <nav class="nav-list" aria-label="Main navigation">
        <button class="nav-item active" data-page="dashboard"><span class="nav-icon">▦</span>Dashboard</button>
        <button class="nav-item" data-page="owners"><span class="nav-icon">♧</span>Owners &amp; Pets</button>
        <button class="nav-item" data-page="care"><span class="nav-icon">♡</span>Care teams</button>
        <button class="nav-item" data-page="appointments"><span class="nav-icon">▦</span>Appointments</button>
        <button class="nav-item" data-page="medicines"><span class="nav-icon">◈</span>Medicines</button>
        <button class="nav-item" data-page="payments"><span class="nav-icon">▣</span>Payments</button>
        <button class="nav-item" data-page="profile"><span class="nav-icon">♙</span>My profile</button>
      </nav>
      <div class="sidebar-bottom"><button class="frontdesk-account-link" type="button" data-page="profile" aria-label="Open my profile"><span class="user-avatar" id="frontDeskSidebarAvatar">FD</span><span class="sidebar-user"><strong id="frontDeskSidebarName">Front Desk</strong><small id="frontDeskSidebarRole">Front desk</small></span></button><button class="btn small signout" id="signOutBtn" aria-label="Sign out">↗ <span>Sign out</span></button></div>
    </aside>
    <main class="main-area">
      <header class="topbar"><button class="icon-button menu-toggle" id="menuToggle" aria-label="Toggle navigation">☰</button><div class="breadcrumbs"><span id="crumb">Dashboard</span></div><div class="top-actions"><button class="icon-button" aria-label="Notifications">♧<i class="notification-dot"></i></button><button class="user-avatar small frontdesk-top-avatar" id="frontDeskTopAvatar" type="button" data-page="profile" aria-label="Open my profile">FD</button></div></header>
      <div class="page-wrap" id="page"></div>
    </main>
  </div>
  <div class="toast-region" id="toasts" aria-live="polite"></div>
  <div class="modal-backdrop" id="modalBackdrop" hidden><section class="modal" id="modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle"></section></div>
</template>

<script setup>
import '~/assets/css/frontdesk/styles.css'
import '~/assets/css/frontdesk/booking-owner.css'
import '~/assets/css/frontdesk/profile.css'
import '~/assets/css/appearance.css'
import '~/assets/css/frontdesk/auth.css'

const { path } = usePawcare()

definePageMeta({ middleware: 'portal-auth', portal: 'frontdesk' })

useHead({ title: 'PawCare · Front Desk' })

useLegacyPortal({
  bodyClass: '',
  bodyAttrs: { 'data-portal': 'frontdesk' },
  scripts: ['api-config.js', 'api-client.js', 'clinical-data.js', 'frontdesk-app.js', 'frontdesk-enhancements.js', 'appearance.js', 'frontdesk-auth.js'],
})
</script>
