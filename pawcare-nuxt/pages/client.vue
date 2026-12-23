<template>
<section class="login-screen" id="loginScreen" hidden>
    <div class="login-decoration"><div class="login-brand"><span class="brand-mark">✦</span><span>PawCare</span></div><div class="login-message"><span class="login-paw">🐾</span><p>Thoughtful care for<br><strong>every companion.</strong></p><span class="login-caption">Your pet’s care, all in one place.</span></div><div class="login-footer">A calmer day for you and your pet starts here.</div></div>
    <div class="login-main"><form class="login-card" id="loginForm"><a class="client-login-back-link" :href="path('/')">← Back</a><div class="login-mobile-brand"><span class="brand-mark">✦</span><strong>PawCare</strong></div><div class="login-kicker">CLIENT PORTAL</div><h1>Welcome back</h1><p class="login-subtitle">Log in with your client account email and password.</p><div class="field"><label for="loginEmail">Email address</label><input class="input" id="loginEmail" name="email" type="email" autocomplete="username" required></div><div class="field"><label for="loginPassword">Password</label><input class="input" id="loginPassword" name="password" type="password" autocomplete="current-password" placeholder="Enter your password" required></div><div class="login-options"><label class="remember-label"><input type="checkbox" name="remember" checked> Remember me</label><span>Secure access</span></div><p class="login-error" id="loginError" hidden></p><button class="btn primary login-submit" type="submit">Log in <span>→</span></button><button class="client-create-account-link" type="button" id="showClientRegister">Create an account</button></form>
      <form class="login-card client-register-form" id="clientRegisterForm" hidden><button class="client-login-back-link" type="button" id="backToClientLogin">← Back to log in</button><div class="login-kicker">NEW CLIENT</div><h1>Create account</h1><p class="login-subtitle">Create your owner account to access the client portal.</p><div class="field"><label for="registerFirstName">First name</label><input class="input" id="registerFirstName" name="first_name" maxlength="50" autocomplete="given-name" required></div><div class="field"><label for="registerLastName">Last name</label><input class="input" id="registerLastName" name="last_name" maxlength="50" autocomplete="family-name" required></div><div class="field"><label for="registerEmail">Email address</label><input class="input" id="registerEmail" name="email" type="email" maxlength="100" autocomplete="email" required></div><div class="field"><label for="registerPhone">Phone number</label><input class="input" id="registerPhone" name="phone_number" maxlength="20" autocomplete="tel" required></div><div class="field"><label for="registerAddress">Home address (optional)</label><input class="input" id="registerAddress" name="address" autocomplete="street-address"></div><div class="field"><label for="registerPassword">Password (at least 8 characters)</label><input class="input" id="registerPassword" name="password" type="password" minlength="8" autocomplete="new-password" required></div><div class="field"><label for="registerConfirmPassword">Confirm password</label><input class="input" id="registerConfirmPassword" name="confirmPassword" type="password" minlength="8" autocomplete="new-password" required></div><p class="login-error" id="clientRegisterError" role="alert" hidden></p><button class="btn primary login-submit" type="submit">Create account</button></form><div class="login-copyright">© PawCare · Client portal</div></div>
  </section>
  <div class="app-shell" id="appShell" hidden>
    <aside class="sidebar" id="clientSidebar">
      <div class="client-account-wrap"><button class="client-sidebar-account" type="button" id="clientAccountTrigger" aria-expanded="false"><span class="user-avatar" id="clientAccountInitials">CL</span><span class="sidebar-user"><strong id="clientAccountName">Client</strong><small id="sidebarClientEmail">Signed in</small></span><span class="client-account-chevron">⌄</span></button><div class="client-account-menu" id="clientAccountMenu" hidden><button type="button" data-tab="Profile"><span>♙</span>My profile</button><button type="button" data-tab="Settings"><span>⚙</span>Settings</button><button type="button" id="logOutBtn"><span>↗</span>Log out</button></div></div>
      <div class="nav-label">CLIENT PORTAL</div>
      <nav class="nav-list" aria-label="Client navigation">
        <button class="nav-item" data-tab="Dashboard"><span class="nav-icon">⌂</span>Dashboard</button>
        <button class="nav-item" data-tab="Pets"><span class="nav-icon">🐾</span>My pets</button>
        <button class="nav-item" data-tab="Archive"><span class="nav-icon">▤</span>Archive</button>
        <button class="nav-item" data-tab="Appointments"><span class="nav-icon">▦</span>Appointments</button>
        <button class="nav-item" data-tab="Payment Records"><span class="nav-icon">▣</span>Payment records</button>
      </nav>
      <a class="brand client-sidebar-brand" href="#dashboard"><span class="brand-mark">✦</span><span>PawCare</span></a>
    </aside>
    <main class="main-area">
      <header class="topbar"><button class="icon-button menu-toggle" id="clientMenuToggle" aria-label="Toggle navigation">☰</button><div class="breadcrumbs" id="clientCrumb">Dashboard</div><div class="top-actions"><div class="client-notification-wrap"><button type="button" class="client-notification-bell" id="clientNotificationBell" aria-label="Notifications" aria-expanded="false">♧<span class="client-notification-count" id="clientNotificationCount" hidden></span></button><div class="client-notification-menu" id="clientNotificationMenu" hidden></div></div><span class="client-top-email" id="loggedUser"></span><div class="user-avatar small" id="clientTopInitials">CL</div></div></header>
      <div class="page-wrap" id="portalContent"></div>
    </main>
  </div>
</template>

<script setup>
import '~/assets/css/client/styles.css'
import '~/assets/css/client/auth.css'
import '~/assets/css/client/client.css'
import '~/assets/css/appearance.css'

const { path } = usePawcare()

definePageMeta({ middleware: 'portal-auth', portal: 'client' })

useHead({ title: 'PawCare · Client Portal' })

useLegacyPortal({
  bodyClass: 'role-portal',
  bodyAttrs: { 'data-role': 'Client', 'data-portal': 'client' },
  scripts: ['api-config.js', 'api-client.js', 'appearance.js', 'client.js'],
})
</script>
