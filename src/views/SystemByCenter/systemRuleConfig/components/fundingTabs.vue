<template>
  <div v-if="tabPanes?.length" class="w-full h-full flex flex-col mt-[-7px]">
    <div class="flex items-center">
      <el-tabs class="customTabs" style="margin: 0 auto" v-model="activeName" type="card" @tab-click="handleClick">
        <el-tab-pane v-for="pane in tabPanes" :key="pane.name" :label="pane.label" :name="pane.name"> </el-tab-pane>
      </el-tabs>
    </div>
    <div class="w-full h-full">
      <fundingConfig ref="fundingConfigRef" :activeName="activeName"></fundingConfig>
    </div>
  </div>
</template>

<script setup>
import fundingConfig from './fundingConfig.vue';
import { ref, onMounted } from 'vue';
// import { getCurTabs } from '@/utils/permissionsCurTabs.js';
const activeName = ref('fundingConfig');
const TABS = [
  { name: 'fundingConfig', label: '使用计划' },
  { name: 'siteSignature', label: '现场签认' },
  { name: 'fundingConfigRecord', label: '使用记录' },
];
const curTab = ref({});
let tabPanes = ref([]);

function getTabList() {
  tabPanes.value = TABS;
  // tabPanes.value = getCurTabs(TABS); // 根据权限控制 tab 展示
  if (tabPanes.value.length > 0) {
    curTab.value = tabPanes.value[0] || {};
    activeName.value = curTab.value?.name;
  }
}
const handleClick = (tab) => {
  const cur = tabPanes.value.filter((item) => item.name == tab.paneName);
  curTab.value = cur[0] || {};
  activeName.value = curTab.value?.name;
};
onMounted(() => {
  getTabList();
});
</script>

<style lang="scss" scoped>
.divider-full-width {
  margin: 0 -10px; // 抵消父元素的左右内边距
  position: relative;
  left: -10px;
  width: calc(100% + 40px); // 左右各扩展10px
  margin-bottom: 12px;
}
</style>
