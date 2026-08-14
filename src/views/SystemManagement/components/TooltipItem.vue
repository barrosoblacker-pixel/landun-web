<template>
  <el-tooltip v-if="value" effect="light" :content="value" placement="top-start">
    <div class="truncate">{{ label }}：{{ value }}</div>
  </el-tooltip>

  <li v-else class="truncate">{{ label }}：-</li>
</template>

<script setup>
defineProps({
  label: {
    type: String,
    required: true,
  },
  value: {
    type: String,
    required: true,
  },
});
</script>
