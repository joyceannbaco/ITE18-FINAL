<template>
  <div class="page-heading">
    <div><h1>{{ title }}</h1><p>{{ subtitle }}</p></div>
    <div v-if="$slots.default" class="heading-actions"><slot /></div>
  </div>
</template>

<script setup>
defineProps({ title: String, subtitle: String })
</script>
