<template>
  <div class="w-full p-6 h-full overflow-hidden flex flex-col">
    <div class="topStatic" style="height: 35vh">
      <topStatic ref="topStaticRef" />
    </div>
  </div>
</template>
<script setup>
import { ref, onMounted, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import topStatic from './components/topStatic.vue';

const { orgList } = storeToRefs(useSectionStore());
const topStaticRef = ref(null);
// 初始化页面数据
function initPageData() {
  topStaticRef.value.initComponentData();
}
watch(
  () => orgList.value,
  () => {
    initPageData();
  },
  { deep: true }
);
onMounted(() => {
  initPageData();
});
</script>
<style scoped lang="scss"></style>
