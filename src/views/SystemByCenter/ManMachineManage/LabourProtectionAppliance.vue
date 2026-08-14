<template>
  <div v-if="tabList?.length" class="production-layout-tabs-page w-full h-full flex flex-col">
    <div class="production-layout-tabs-header">
      <el-tabs class="customTabs production-layout-tabs-nav" v-model="activeTab" type="card" @tab-change="tabChange">
        <el-tab-pane v-for="pane in tabList" :key="pane.value" :label="pane.label" :name="pane.value" />
      </el-tabs>
    </div>
    <div class="production-layout-tabs-content">
      <component class="w-full h-full" ref="componentRef" :is="componentName" :activeName="activeTab"></component>
    </div>
  </div>
  <div v-else class="w-full px-6 h-full overflow-hidden flex flex-col">
    <el-empty description="暂无数据" />
  </div>
</template>
<script setup>
import LabourProtectionList from './component/LabourProtectionList.vue'; // 劳保用品统计
import AcceptanceRecords from './component/AcceptanceRecords.vue'; // 验收记录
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
    label: '劳保用品统计',
    value: 1,
    permission: 'systemCenter:mmmgmt:page',
  },
  {
    label: '验收记录',
    value: 2,
    permission: 'systemCenter:mmmgmt:recordPage',
  },
];

let refMap = {
  1: LabourProtectionList,
  2: AcceptanceRecords,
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
</script>
<style lang="scss" scoped>
@use '@/assets/styles/production-layout-tabs.scss' as *;

@include production-layout-tabs;
</style>
