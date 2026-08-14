<template>
  <div v-if="tabList?.length" class="production-layout-tabs-page w-full h-full flex flex-col">
    <!-- 安全检查 -->
    <div class="production-layout-tabs-header">
      <!-- <div class="text-[18px] mt-[-7px]">{{ curTab?.label }}</div> -->
      <el-tabs class="customTabs production-layout-tabs-nav" v-model="activeTab" type="card" @tab-click="tabClick">
        <el-tab-pane v-for="item in tabList" :key="item.value" :label="item.label" :name="item.value"> </el-tab-pane>
      </el-tabs>
      <!-- <div></div> -->
    </div>
    <!-- <el-divider class="divider-full-width" /> -->
    <div class="production-layout-tabs-content">
      <div class="flex-1 overflow-hidden flex flex-col pt-4 w-full">
        <component ref="componentRef" :is="componentName" :activeName="activeTab"></component>
      </div>
    </div>
  </div>
  <div v-else class="w-full px-6 h-full overflow-hidden flex flex-col">
    <el-empty description="暂无数据" />
  </div>
</template>
<script setup>
import { getCurTabs } from '@/utils/permissionsCurTabs.js';
import { markRaw, ref, onMounted, provide, computed } from 'vue';
import checkNotice from './checkNotice/checkNoticePage.vue';
import checkRecord from './checkRecord/checkRecordPage.vue';
import checkCircular from './checkCircular/checkCircularPage.vue';
const curTab = ref({});
const activeTab = ref(1);
const componentName = ref(null);
const layoutTitle = computed(() => curTab.value?.label || '');
provide('layoutTitle', layoutTitle);
let TABS = [
  {
    label: '检查通知',
    value: 1,
    permission: 'system:checkNotice:tab',
  },
  {
    label: '检查记录',
    value: 2,
    permission: 'system:checkRecord:tab',
  },
  {
    label: '检查通报',
    value: 3,
    permission: 'system:checkCircular:tab',
  },
];
let tabList = ref([]);
function getTabList() {
  tabList.value = getCurTabs(TABS);
  curTab.value = tabList.value[0] || {};
  activeTab.value = curTab.value?.value || null;
  if (activeTab.value) {
    componentName.value = markRaw(refMap[activeTab.value]);
  }
}
let refMap = {
  1: checkNotice,
  2: checkRecord,
  3: checkCircular,
};
async function tabClick(tab) {
  const cur = tabList.value.filter((item) => item.value == tab.paneName);
  curTab.value = cur[0] || {};
  activeTab.value = curTab.value?.value;
  componentName.value = markRaw(refMap[activeTab.value]);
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
