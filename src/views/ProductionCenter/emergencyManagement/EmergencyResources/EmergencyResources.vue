<template>
  <!-- 应急资源 -->
  <div class="production-layout-tabs-page w-full h-full flex flex-col">
    <div class="production-layout-tabs-header">
      <!-- <div class="text-[18px] mt-[-7px]">{{ curTab?.label }}</div> -->
      <el-tabs class="customTabs production-layout-tabs-nav" v-model="activeTab" type="card" @tab-click="handleClick">
        <el-tab-pane v-for="pane in tabList" :key="pane.name" :label="pane.label" :name="pane.name"> </el-tab-pane>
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
import EmergencyCrew from './components/EmergencyCrew.vue'; // 应急人员
import EmergencyEquipment from './components/EmergencyEquipment.vue'; // 应急装备
import { markRaw, ref, onMounted, provide, computed } from 'vue';
import { useRoute } from 'vue-router';
import { getCurTabs } from '@/utils/permissionsCurTabs.js';
import { useTabStore } from '@/store/useTabStore.js';
const managementSystem = useTabStore();
const route = useRoute();
const componentName = ref(null);
const curTab = ref({});
let tabList = ref([]);
const activeTab = ref('');
// 定义标签页配置及权限
let TABS = [
  {
    label: '应急人员',
    name: 'first',
    permission: 'system:emergencyCrew',
  },
  {
    label: '应急装备',
    name: 'second',
    permission: 'system:emergencyEquipment',
  },
];
// 组件引用映射表
let refMap = {
  first: EmergencyCrew,
  second: EmergencyEquipment,
};
// 处理标签页点击
const handleClick = (tab) => {
  const cur = tabList.value.filter((item) => item.name === tab.paneName);
  curTab.value = cur[0] || {};
  activeTab.value = curTab.value?.name;
  componentName.value = markRaw(refMap[activeTab.value]);
  managementSystem.setItem(curTab.value?.permission || '');
};
// 获取有权限的标签页列表

// 获取有权限的标签页列表
function getTabList() {
  tabList.value = getCurTabs(TABS);
  if (tabList.value.length > 0) {
    const routeType = route.query.type;
    const hasRouteTab = tabList.value.some((item) => item.name === routeType);

    curTab.value = hasRouteTab ? tabList.value.find((item) => item.name === routeType) : tabList.value[0];

    activeTab.value = curTab.value?.name;
    componentName.value = markRaw(refMap[activeTab.value]);
    managementSystem.setItem(curTab.value?.permission || '');
  }
}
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
