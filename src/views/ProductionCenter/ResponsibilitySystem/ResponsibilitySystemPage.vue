<template>
  <div v-if="tabList?.length" class="production-layout-tabs-page w-full h-full flex flex-col">
    <div class="production-layout-tabs-header">
      <el-tabs class="customTabs production-layout-tabs-nav" v-model="activeTab" type="card" @tab-change="tabChange">
        <el-tab-pane v-for="item in tabList" :key="item.value" :label="item.label" :name="item.value" />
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
import { getCurTabs } from './constants.js';
import { ref, markRaw, onMounted } from 'vue';
import CertificateManage from './components/CertificateManage.vue';
import DepartmentResponsibility from './components/DepartmentResponsibility.vue';
import ManagerUser from './components/ManagerUser.vue';
import PersonnelChanges from './components/PersonnelChanges.vue';
import PostResponsibility from './components/PostResponsibility.vue';
import workResponsibility from './components/workResponsibility.vue';
import dutyCheck from './components/dutyCheck.vue';
import { usePermissionStore } from '@/store/permissionStore';
import { storeToRefs } from 'pinia';
const { permissions } = storeToRefs(usePermissionStore());
import { useTabStore } from '@/store/useTabStore.js';
const managementSystem = useTabStore();

const curTab = ref({});
const activeTab = ref(1);
const componentName = ref(null);
let tabList = ref([]);

function getTabList() {
  tabList.value = getCurTabs(permissions.value);
  curTab.value = tabList.value[0] || {};
  activeTab.value = curTab.value?.value || null;
  if (activeTab.value) {
    componentName.value = markRaw(refMap[activeTab.value]);
  }
  managementSystem.setItem(curTab.value?.permission || '');
}

let refMap = {
  1: DepartmentResponsibility,
  2: PostResponsibility,
  3: workResponsibility,
  4: ManagerUser,
  5: dutyCheck,
  6: CertificateManage,
  7: PersonnelChanges,
};

function tabChange(val) {
  const cur = tabList.value.filter((item) => item.value == val);
  curTab.value = cur[0] || {};
  activeTab.value = curTab.value?.value;
  componentName.value = markRaw(refMap[activeTab.value]);
  managementSystem.setItem(curTab.value?.permission || '');
}

onMounted(() => {
  getTabList();
});
</script>

<style lang="scss" scoped>
@use '@/assets/styles/production-layout-tabs.scss' as *;

@include production-layout-tabs;
</style>
