<template>
  <div v-if="tabList?.length" class="production-layout-tabs-page w-full h-full flex flex-col">
    <div class="production-layout-tabs-header">
      <el-tabs class="customTabs production-layout-tabs-nav" v-model="activeTab" type="card" @tab-change="tabChange">
        <el-tab-pane v-for="pane in tabList" :key="pane.value" :label="pane.label" :name="pane.value" />
      </el-tabs>
    </div>
    <div class="production-layout-tabs-content">
      <component ref="componentRef" :is="componentName" :activeName="activeTab"></component>
    </div>
  </div>
  <div v-else class="w-full px-6 h-full overflow-hidden flex flex-col">
    <el-empty description="暂无数据" />
  </div>
</template>

<script setup>
import planningBriefing from './component/jlBlanningBriefing.vue'; // 监理细则交底
import detailedRules from './component/jlDetailedRules.vue'; // 监理细则
import { markRaw, onMounted, ref } from 'vue';
import { getCurTabs } from '@/utils/permissionsCurTabs.js';

const componentName = ref(null);
let TABS = [
  {
    label: '监理细则',
    value: 1,
    permission: 'system:detailedRulesTab_Show',
  },
  {
    label: '监理细则交底',
    value: 2,
    permission: 'system:planningBriefingTab_Show',
  },
];
let refMap = {
  1: detailedRules, //监理细则
  2: planningBriefing, //监理细则交底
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

const tabChange = (val) => {
  const cur = tabList.value.filter((item) => item.value == val);
  curTab.value = cur[0] || {};
  activeTab.value = curTab.value?.value;
  componentName.value = markRaw(refMap[activeTab.value]);
};

onMounted(() => {
  getTabList();
});
</script>

<style lang="scss" scoped>
@use '@/assets/styles/production-layout-tabs.scss' as *;

@include production-layout-tabs;
</style>
