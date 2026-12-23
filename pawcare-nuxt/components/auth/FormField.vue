<template>
  <div class="field">
    <label :for="id">{{ label }}</label>
    <input :id="id" class="control" v-bind="$attrs" :value="modelValue" @input="$emit('update:modelValue', $event.target.value)">
  </div>
</template>

<script setup>
// Reusable label + input. Extra attributes (type, name, required, maxlength...) go straight to the <input>.
defineOptions({ inheritAttrs: false })
defineProps({ id: { type: String, required: true }, label: String, modelValue: { type: String, default: '' } })
defineEmits(['update:modelValue'])
</script>
