<template>
  <div v-if="tabPanes?.length" class="production-layout-tabs-page w-full h-full flex flex-col">
    <div class="production-layout-tabs-header">
      <!-- <div class="text-[18px] mt-[-7px]">{{ curTab?.label }}</div> -->
      <el-tabs class="customTabs production-layout-tabs-nav" v-model="activeName" type="card" @tab-click="handleClick">
        <el-tab-pane v-for="pane in tabPanes" :key="pane.name" :label="pane.label" :name="pane.name"> </el-tab-pane>
      </el-tabs>
    </div>
    <!-- <el-divider class="divider-full-width" /> -->
    <div class="production-layout-tabs-content">
      <div class="flex-1 overflow-hidden flex flex-col pt-4 w-full">
        <component ref="componentRef" :is="componentName" :activeName="activeName"></component>
      </div>
    </div>
  </div>
</template>

<script setup>
import comprehensivePlan from './components/comprehensivePlan.vue'; // 综合应急预案
import specialPlan from './components/specialPlan.vue'; // 专项应急预案
import disposalPlan from './components/disposalPlan.vue'; //现场处置方案
import responseCardPlan from './components/responseCardPlan.vue'; //应急处置卡
import resourceReport from './components/resourceReport.vue'; //应急资源调查报告
import { markRaw, ref, onMounted, provide, computed } from 'vue';
import { getCurTabs } from '@/utils/permissionsCurTabs.js';
import { useTabStore } from '@/store/useTabStore.js';
const managementSystem = useTabStore();
const activeName = ref('comprehensivePlan');
const TABS = [
  { name: 'comprehensivePlan', label: '综合应急预案', permission: 'TabEmergencyPlan:compre' },
  { name: 'specialPlan', label: '专项应急预案', permission: 'TabEmergencyPlan:special' },
  { name: 'disposalPlan', label: '现场处置方案', permission: 'TabEmergencyPlan:disposal' },
  { name: 'responseCardPlan', label: '应急处置卡', permission: 'TabEmergencyPlan:responseCard' },
  { name: 'resourceReport', label: '应急资源调查报告', permission: 'TabEmergencyPlan:resourceReport' },
];
let refMap = {
  comprehensivePlan,
  specialPlan,
  disposalPlan,
  responseCardPlan,
  resourceReport,
};
const curTab = ref({});
let tabPanes = ref([]);

function getTabList() {
  tabPanes.value = getCurTabs(TABS);
  if (tabPanes.value.length > 0) {
    curTab.value = tabPanes.value[0] || {};
    activeName.value = curTab.value?.name;
    componentName.value = markRaw(refMap[activeName.value]);
    managementSystem.setItem(curTab.value?.permission || '');
  }
}
const handleClick = (tab) => {
  const cur = tabPanes.value.filter((item) => item.name == tab.paneName);
  curTab.value = cur[0] || {};
  activeName.value = curTab.value?.name;
  componentName.value = markRaw(refMap[activeName.value]);
  managementSystem.setItem(curTab.value?.permission || '');
};
const componentName = ref(markRaw(comprehensivePlan));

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

// .divider-full-width {
//   margin: 0 -10px; // 抵消父元素的左右内边距
//   position: relative;
//   left: -10px;
//   width: calc(100% + 40px); // 左右各扩展10px
//   margin-bottom: 12px;
// }
</style>
