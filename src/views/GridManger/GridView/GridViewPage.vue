<template>
  <!-- 网格查看 -->
  <div class="production-layout-tabs-page w-full h-full flex flex-col">
    <template v-if="hasProjectManagement">
      <div class="production-layout-tabs-header">
        <el-tabs class="customTabs production-layout-tabs-nav" v-model="activeTab" type="card" @tab-click="handleClick">
          <el-tab-pane v-for="pane in tabList" :key="pane.value" :label="pane.label" :name="pane.value"> </el-tab-pane>
        </el-tabs>
      </div>
      <div class="production-layout-tabs-content">
        <component ref="componentRef" :is="componentName" :activeName="activeTab"></component>
      </div>
    </template>
    <template v-else>
      <div class="production-layout-tabs-content" style="padding-top: 16px; border-radius: 12px">
        <component ref="componentRef" :is="componentName" :activeName="activeTab"></component>
      </div>
    </template>
  </div>
</template>
<script setup>
import MyResponsibleGrid from '@/views/GridManger/components/MyResponsibleGrid.vue'; // 本人责任网格
import AllGrid from '@/views/GridManger/components/AllGrid.vue'; // 所有网格
import { ref, markRaw, onMounted, computed } from 'vue';
import { getCurTabs } from '@/utils/permissionsCurTabs.js';
import { goUrbanAreaPermissionfunc } from '@/utils/selectPermission';

import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
const { userIdentity } = storeToRefs(useUserStore());

const componentName = ref(null);
// 参见三方身份
const projectManagement = ['CONSTRUCTION_COMPANY', 'SUPERVISOR_UNIT', 'PROJECT_MANAGER', 'CONSTRUCTION'];
const handleClick = (tab) => {
  const cur = tabList.value.filter((item) => item.value == tab.paneName);
  curTab.value = cur[0] || {};
  activeTab.value = curTab.value?.value;
  componentName.value = markRaw(refMap[activeTab.value]);

  // 所有网格显示头部下拉
  if (activeTab.value === 2) {
    goUrbanAreaPermissionfunc({
      routeName: 'GRIDVIEW',
      urbanAreaPermission: 'system:gridView:all:UrbanArea',
      supervisionPermission: 'system:gridView:all:Supervision',
      projectPermission: 'system:gridView:all:Project',
      sectionPermission: 'system:gridView:all:Section',
    });
  } else {
    // 本人责任网格隐藏头部下拉
    goUrbanAreaPermissionfunc(null);
  }
};

const hasProjectManagement = computed(() => {
  return projectManagement.includes(userIdentity.value.type);
});

let refMap = {
  1: MyResponsibleGrid,
  2: AllGrid,
};

const curTab = ref({});
let tabList = ref([]);
const activeTab = ref(1);
function getTabList() {
  const identityType = ['PROJECT_MANAGER', 'CONSTRUCTION', 'SUPERVISOR_UNIT', 'CONSTRUCTION_COMPANY'];
  const canViewMyGrid = userIdentity.value?.type && identityType.includes(userIdentity.value.type);

  const baseTabs = [];

  if (canViewMyGrid) {
    baseTabs.push({
      label: '本人责任网格',
      value: 1,
      permission: 'system:gridView:myself',
    });
  }

  baseTabs.push({
    label: '所有网格',
    value: 2,
    permission: 'system:gridView:all',
  });

  tabList.value = getCurTabs(baseTabs);

  if (tabList.value.length > 0) {
    curTab.value = tabList.value[0];
    activeTab.value = curTab.value.value;
    componentName.value = markRaw(refMap[activeTab.value]);
  } else {
    curTab.value = {};
    activeTab.value = null;
    componentName.value = null;
  }
}
onMounted(() => {
  getTabList();
  if (activeTab.value === 2) {
    goUrbanAreaPermissionfunc({
      routeName: 'GRIDVIEW',
      urbanAreaPermission: 'system:gridView:all:UrbanArea',
      supervisionPermission: 'system:gridView:all:Supervision',
      projectPermission: 'system:gridView:all:Project',
      sectionPermission: 'system:gridView:all:Section',
    });
  } else {
    goUrbanAreaPermissionfunc(null);
  }
});
</script>
<style lang="scss" scoped>
@use '@/assets/styles/production-layout-tabs.scss' as *;

@include production-layout-tabs;
</style>
