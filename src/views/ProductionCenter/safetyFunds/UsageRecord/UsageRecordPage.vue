<template>
  <div v-if="tabList?.length" class="production-layout-tabs-page w-full h-full flex flex-col">
    <div class="production-layout-tabs-header">
      <!-- <div class="text-[18px] mt-[-7px]">
        {{ curTab?.label }}
        <el-icon size="17" color="#9d9d9d" style="vertical-align: -4px">
          <QuestionFilled />
        </el-icon>
      </div> -->

      <el-tabs class="customTabs production-layout-tabs-nav" v-model="activeTab" type="card" @tab-click="handleClick">
        <el-tab-pane v-for="pane in tabList" :key="pane.value" :label="pane.label" :name="pane.value"> </el-tab-pane>
      </el-tabs>
    </div>
    <!-- <el-divider class="divider-full-width" /> -->
    <div class="production-layout-tabs-content">
      <div class="flex-1 overflow-hidden flex flex-col pt-4 w-full">
        <component ref="componentRef" :is="componentName" :activeName="activeTab"></component>
      </div>
    </div>
  </div>
</template>
<script setup>
import onSitePage from './onSite/onSitePage.vue'; //  现场签认
import usagePage from './usage/usagePage.vue'; // 使用记录

import { markRaw, ref, onMounted, provide, computed } from 'vue';
import { getCurTabs } from '@/utils/permissionsCurTabs.js';

let TABS = [
  {
    label: '现场签认',
    value: 1,
    permission: 'system:onSitePage_Show',
  },
  {
    label: '使用记录',
    value: 2,
    permission: 'system:usagePage_Show',
  },
];
let refMap = {
  1: onSitePage,
  2: usagePage,
};
const curTab = ref({});
let tabList = ref([]);
const activeTab = ref(1);
function getTabList() {
  tabList.value = getCurTabs(TABS);
  if (tabList.value.length > 0) {
    curTab.value = tabList.value[0] || {};
    activeTab.value = curTab.value?.value;
    componentName.value = markRaw(refMap[activeTab.value]);
  }
}

const componentName = ref(null);
const handleClick = (tab) => {
  const cur = tabList.value.filter((item) => item.value == tab.paneName);
  curTab.value = cur[0] || {};
  activeTab.value = curTab.value?.value;
  componentName.value = markRaw(refMap[activeTab.value]);
};
provide(
  'layoutTitle',
  computed(() => curTab.value?.label)
);

onMounted(() => {
  getTabList();
});
</script>

<style lang="scss" scoped>
@use '@/assets/styles/production-layout-tabs.scss' as *;

@include production-layout-tabs;

/* .divider-full-width {
  margin: 0 -10px; // 抵消父元素的左右内边距
  position: relative;
  left: -10px;
  width: calc(100% + 40px); // 左右各扩展10px
  margin-bottom: 12px;
} */
</style>
