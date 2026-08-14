<template>
  <div class="flex items-center">
    <div class="font-bold">{{ title }}</div>
    <div class="ml-8px">
      <span>(合计</span><span class="text-[red]">{{ num }}</span
      ><span>条)</span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';

const props = defineProps({
  title: {
    type: String,
    default: '事项统计',
  },
  num: {
    type: Number,
    default: 0,
  },
});
const title = ref(props.title);
const num = computed(() => props.num);
</script>

<style lang="scss" scoped></style>
