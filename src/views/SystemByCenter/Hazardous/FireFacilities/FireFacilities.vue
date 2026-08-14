<template>
  <!-- 消防设施 -->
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
import FireProtectionFacilities from './component/FireProtectionFacilities.vue'; //消防设施管理
import CheckRecords from './component/CheckRecords.vue'; // 检查记录
import { ref, markRaw, onMounted, provide, computed } from 'vue';
import { useRoute } from 'vue-router';
import { getCurTabs } from '@/utils/permissionsCurTabs.js';

const route = useRoute();
const componentName = ref(null);
const curTab = ref({});
let tabList = ref([]);
const activeTab = ref('');

// 定义标签页配置及权限
let TABS = [
  {
    label: '消防设施管理',
    name: 'first',
    permission: 'systemCenter:fireFacilities:page', // 假设的权限标识
  },
  {
    label: '检查记录',
    name: 'second',
    permission: 'systemCenter:fireFacilities:checkRecords', // 假设的权限标识
  },
];

// 组件引用映射表
let refMap = {
  first: FireProtectionFacilities,
  second: CheckRecords,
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
    // 优先从路由参数获取激活标签
    const routeType = route.query.type;
    const hasRouteTab = tabList.value.some((item) => item.name === routeType);

    curTab.value = hasRouteTab ? tabList.value.find((item) => item.name === routeType) : tabList.value[0];

    activeTab.value = curTab.value?.name;
    componentName.value = markRaw(refMap[activeTab.value]);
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

<style scoped lang="scss">
@use '@/assets/styles/production-layout-tabs.scss' as *;

@include production-layout-tabs;

/* .divider-full-width {
  margin: 0 -0px; // 抵消父元素的左右内边距
  position: relative;
  left: -24px;
  width: calc(100% + 40px); // 左右各扩展10px
  margin-bottom: 12px;
} */
</style>
