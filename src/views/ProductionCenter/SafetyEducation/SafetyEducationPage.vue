<template>
  <div v-if="tabList?.length" class="production-layout-tabs-page w-full h-full flex flex-col">
    <div class="production-layout-tabs-header">
      <el-tabs class="customTabs production-layout-tabs-nav" v-model="activeTab" type="card" @tab-change="tabChange">
        <el-tab-pane v-for="item in tabList" :key="item.value" :label="item.label" :name="item.value" />
      </el-tabs>
    </div>
    <div class="production-layout-tabs-content w-full">
      <component ref="componentRef" :is="componentName" />
    </div>
  </div>
  <div v-else class="w-full px-6 h-full overflow-hidden flex flex-col">
    <el-empty description="暂无数据" />
  </div>
</template>
<script setup>
import { getCurTabs } from './constants.js';
import { ref, markRaw, nextTick, onMounted } from 'vue';
import { usePermissionStore } from '@/store/permissionStore';
import { storeToRefs } from 'pinia';
import EduPlanPage from './components/EduPlanPage.vue';
import TrainingRecord from './components/TrainingRecord.vue';
import PreClassEdu from './components/PreClassEdu.vue';
import { useTabStore } from '@/store/useTabStore.js';
const managementSystem = useTabStore();
const { permissions } = storeToRefs(usePermissionStore());
const curTab = ref({});
const activeTab = ref(1);
const componentName = ref(null);
const componentRef = ref(null);
let tabList = ref([]);
function getTabList() {
  tabList.value = getCurTabs(permissions.value);
  curTab.value = tabList.value[0] || {};
  activeTab.value = curTab.value?.value || null;
  if (activeTab.value) {
    componentName.value = markRaw(refMap[activeTab.value]);
  }
  managementSystem.setItem(curTab.value?.permission || '');
  initTabData();
}
let refMap = {
  1: EduPlanPage,
  2: TrainingRecord,
  3: PreClassEdu,
};

function initTabData() {
  nextTick(() => {
    componentRef.value?.initTabData?.();
  });
}

function tabChange(val) {
  const cur = tabList.value.filter((item) => item.value == val);
  curTab.value = cur[0] || {};
  activeTab.value = curTab.value?.value;
  componentName.value = markRaw(refMap[activeTab.value]);
  managementSystem.setItem(curTab.value?.permission || '');
  initTabData();
}
onMounted(() => {
  getTabList();
});
</script>
<style lang="scss" scoped>
@use '@/assets/styles/production-layout-tabs.scss' as *;

@include production-layout-tabs;
</style>
