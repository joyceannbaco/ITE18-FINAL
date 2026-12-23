<template>
  <p v-if="message" :id="id" class="message error" role="alert">{{ message }}</p>
</template>

<script setup>
defineProps({ id: String, message: { type: String, default: '' } })
</script>
