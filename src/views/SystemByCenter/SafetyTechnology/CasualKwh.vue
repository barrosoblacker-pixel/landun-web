<template>
  <!-- 临时用电 -->
  <div v-if="tabList?.length" class="production-layout-tabs-page w-full h-full flex flex-col">
    <div class="production-layout-tabs-header">
      <el-tabs class="customTabs production-layout-tabs-nav" v-model="activeTab" type="card" @tab-change="tabChange">
        <el-tab-pane v-for="pane in tabList" :key="pane.value" :label="pane.label" :name="pane.value" />
      </el-tabs>
    </div>
    <div class="production-layout-tabs-content">
      <component class="w-full" ref="componentRef" :is="componentName" :activeName="activeTab"></component>
    </div>
  </div>
  <div v-else class="w-full px-6 h-full overflow-hidden flex flex-col">
    <el-empty description="暂无数据" />
  </div>
</template>
<script setup>
import TemporaryElectricity from './component/TemporaryElectricity.vue'; //临时用电组织设计
import TestReport from './component/TestReport.vue'; // 防雷检测报告
import TemporaryElectricityAcceptance from './TemporaryElectricityAcceptance/TemporaryElectricityAcceptance.vue'; //临时用电验收
import GroundingResistance from './GroundingResistance/GroundingResistance.vue'; //接地电阻检查
import InsulationResistance from './InsulationResistance/InsulationResistance.vue'; //绝缘电阻检测
import ElectricianPatrols from './ElectricianPatrols/ElectricianPatrols.vue'; //电工巡查
import { ref, markRaw, onMounted } from 'vue';
import { getCurTabs } from '@/utils/permissionsCurTabs.js';

const componentName = ref(null);
const tabChange = (val) => {
  const cur = tabList.value.filter((item) => item.value == val);
  curTab.value = cur[0] || {};
  activeTab.value = curTab.value?.value;
  componentName.value = markRaw(refMap[activeTab.value]);
};
let TABS = [
  {
    label: '临时用电组织设计',
    value: 1,
    permission: 'system:safetyTechnology:page',
  },
  {
    label: '防雷检测报告',
    value: 2,
    permission: 'system:testReport:page',
  },
  {
    label: '临时用电验收',
    value: 3,
    permission: 'system:useElectricityCheck:page',
  },
  {
    label: '接地电阻检测',
    value: 4,
    permission: 'system:resistanceTest:page',
  },
  {
    label: '绝缘电阻检测',
    value: 5,
    permission: 'system:insulationTest:page',
  },
  {
    label: '电工巡查记录',
    value: 6,
    permission: 'system:patrolRecords:page',
  },
];

let refMap = {
  1: TemporaryElectricity,
  2: TestReport,
  3: TemporaryElectricityAcceptance,
  4: GroundingResistance,
  5: InsulationResistance,
  6: ElectricianPatrols,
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

onMounted(() => {
  getTabList();
});
// const currentLabel = computed(() => {
//   const pane = tabPanes.find((pane) => pane.name === activeName.value);
//   return pane ? pane.label : '';
// });
</script>
<style lang="scss" scoped>
@use '@/assets/styles/production-layout-tabs.scss' as *;

@include production-layout-tabs;
</style>
