<template>
  <!-- 危大工程 -->
  <div v-if="tabList?.length" class="production-layout-tabs-page w-full h-full flex flex-col">
    <div class="production-layout-tabs-header">
      <el-tabs class="customTabs production-layout-tabs-nav" v-model="activeTab" type="card" @tab-click="handleClick">
        <el-tab-pane v-for="pane in tabList" :key="pane.name" :label="pane.label" :name="pane.name"> </el-tab-pane>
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
import ConstructionOrganization from './ConstructionOrganization/ConstructionOrganization.vue'; //施工组织设计
import PlanPreparationSchedule from './PlanPreparationSchedule/PlanPreparationSchedule.vue'; //方案编制计划
import ConstructionPlan from './ConstructionPlan/ConstructionPlan.vue'; //专项施工方案
import InspectionAcceptanceRecords from './InspectionAcceptanceRecords/InspectionAcceptanceRecords.vue'; //检测/验收记录
import SubdivisionPage from './Subdivision/SubdivisionPage.vue';
import { ref, markRaw, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { getCurTabs } from '@/utils/permissionsCurTabs.js';

const route = useRoute();
const componentName = ref(null);
const curTab = ref({});
let tabList = ref([]);
const activeTab = ref('');

// const shouldOverflowHidden = ref(true);

// function handleOverflowUpdate(needOverflowHidden) {
//   shouldOverflowHidden.value = needOverflowHidden;
// }

// 定义标签页配置及权限
let TABS = [
  {
    label: '施工组织设计',
    name: 'first',
    permission: 'system:constructionDesign:page',
  },
  {
    label: '危大工程清单',
    name: 'second',
    permission: 'system:bscPreparationPlan:page',
  },
  {
    label: '专项施工方案',
    name: 'third',
    permission: 'system:constructionPlan:page',
  },
  {
    label: '检测/验收记录',
    name: 'fourth',
    permission: 'system:acceptanceRecords:page',
  },
  {
    label: '分部分项工程交底',
    name: 'fifth',
    permission: 'system:subdivision:check',
  },
];

// 组件引用映射表
let refMap = {
  first: ConstructionOrganization,
  second: PlanPreparationSchedule,
  third: ConstructionPlan,
  fourth: InspectionAcceptanceRecords,
  fifth: SubdivisionPage,
};

// 处理标签页点击
const handleClick = (tab) => {
  const cur = tabList.value.filter((item) => item.name === tab.paneName);
  curTab.value = cur[0] || {};
  activeTab.value = curTab.value?.name;
  componentName.value = markRaw(refMap[activeTab.value]);
};

// 获取有权限的标签页列表
function getTabList() {
  tabList.value = getCurTabs(TABS);
  if (tabList.value.length > 0) {
    const routeType = route.query.type;
    const hasRouteTab = tabList.value.some((item) => item.name === routeType);

    curTab.value = hasRouteTab ? tabList.value.find((item) => item.name === routeType) : tabList.value[0];

    activeTab.value = curTab.value?.name;
    componentName.value = markRaw(refMap[activeTab.value]);
  }
}

onMounted(() => {
  getTabList();
});
</script>
<style lang="scss" scoped>
@use '@/assets/styles/production-layout-tabs.scss' as *;

@include production-layout-tabs;
</style>
