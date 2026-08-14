<script setup lang="ts">
import { type Component, markRaw, onMounted, ref } from 'vue';
import ManagementSystemPage from './ManagementSystemPage.vue';
import OperatingProcedures from './OperatingProcedures.vue';
import { getCurTabs } from './constants.js';
import { usePermissionStore } from '@/store/permissionStore.js';
import { storeToRefs } from 'pinia';
import { TabPaneName } from 'element-plus';
const { permissions } = storeToRefs(usePermissionStore());
import { useTabStore } from '@/store/useTabStore.js';
const managementSystem = useTabStore();
interface Tab {
  label?: string;
  name?: string | null;
  permission?: string;
}
const curTab = ref<Tab>({});
const componentName = ref<Component | null>(null);
const tabList = ref<Tab[]>([]);
const activeName = ref<string>('managementSystem');
function getTabList() {
  tabList.value = getCurTabs(permissions.value);
  curTab.value = tabList.value?.[0] || {};
  activeName.value = curTab.value?.name ?? '';
  componentName.value = activeName.value ? (markRaw(refMap[activeName.value]) ?? null) : null;
  managementSystem.setItem(curTab.value?.permission || '');
}

let refMap: Record<string, Component> = {
  managementSystem: ManagementSystemPage,
  OperatingProcedures: OperatingProcedures,
};

const tabChange = (tab: TabPaneName) => {
  const cur = tabList.value.filter((item) => item.name == tab);
  curTab.value = cur[0] || {};
  activeName.value = curTab.value?.name ?? '';
  componentName.value = markRaw(refMap[activeName.value]);
  managementSystem.setItem(curTab.value?.permission || '');
};

onMounted(() => {
  getTabList();
});
</script>
<template>
  <div class="production-layout-tabs-page w-full h-full flex flex-col">
    <div class="production-layout-tabs-header">
      <el-tabs class="customTabs production-layout-tabs-nav" v-model="activeName" type="card" @tab-change="tabChange">
        <el-tab-pane v-for="item in tabList" :key="item.name ?? ''" :label="item.label" :name="item.name ?? ''" />
      </el-tabs>
    </div>
    <div class="production-layout-tabs-content">
      <component ref="componentRef" :is="componentName"></component>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use '@/assets/styles/production-layout-tabs.scss' as *;

@include production-layout-tabs;
</style>
