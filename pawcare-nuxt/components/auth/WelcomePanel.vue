<template>
  <section class="auth-welcome">
    <a class="auth-brand" :href="path('/')"><span>✦</span> PawCare</a>
    <div class="welcome-copy"><span class="welcome-paw">🐾</span><h1>Thoughtful care for<br><strong>every companion.</strong></h1><p>Sign in to continue to your PawCare portal.</p></div>
    <small>Veterinary care, connected.</small>
  </section>
</template>

<script setup>
const { path } = usePawcare()
</script>
