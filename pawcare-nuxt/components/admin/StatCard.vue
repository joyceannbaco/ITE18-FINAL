<template>
  <article class="stat-card">
    <div v-if="live" class="stat-top"><span class="stat-icon">▦</span><span class="badge">Live</span></div>
    <div class="stat-label">{{ label }}</div>
    <div class="stat-value">{{ value }}</div>
    <small>{{ foot }}</small>
  </article>
</template>

<script setup>
defineProps({ label: String, value: [Number, String], foot: String, live: Boolean })
</script>
