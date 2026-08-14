<template>
  <div class="autoStudy">
    <div v-if="tabList?.length" class="w-full h-full flex flex-col overflow-hidden">
      <!-- 自主学习 -->
      <el-tabs class="auto-study-tabs w-full overflow-hidden" v-model="activeTab" type="card" @tab-click="tabClick">
        <el-tab-pane v-for="pane in tabList" :key="pane.value" :label="pane.label" :name="pane.value"> </el-tab-pane>
      </el-tabs>
      <div class="auto-study-main w-full flex-1 overflow-hidden p-4">
        <component ref="componentRef" :is="componentName" :activeName="activeTab"></component>
      </div>
    </div>
    <div v-else class="w-full px-6 h-full overflow-hidden flex flex-col autoStudy_content">
      <el-empty description="暂无数据" />
    </div>
  </div>
</template>
<script setup>
import { getCurTabs } from '@/utils/permissionsCurTabs.js';
import { ref, markRaw, onMounted } from 'vue';
import { AUTO_STUDY_TABS } from './constants';
// import { storeToRefs } from 'pinia';
import dataConfigPage from './studyDataConfig/dataConfigPage.vue';
import studyDataPage from './studyData/studyDataPage.vue';
import studyDataCenter from './studyDataCenter/studyDataCenterPage.vue';
import studyStatisticsPage from './studyStatistics/studyStatisticsPage.vue';
// import { useTabStore } from '@/store/useTabStore.js';
// const autoStudy = useTabStore();

const curTab = ref({});
const activeTab = ref(1);
const componentName = ref(null);
let tabList = ref([]);
function getTabList() {
  tabList.value = getCurTabs(AUTO_STUDY_TABS);
  curTab.value = tabList.value[0] || {};
  activeTab.value = curTab.value?.value || null;
  if (activeTab.value) {
    componentName.value = markRaw(refMap[activeTab.value]);
  }
  //   autoStudy.setItem(curTab.value?.permission || '');
}
let refMap = {
  1: studyDataPage,
  2: dataConfigPage,
  3: studyDataCenter,
  4: studyStatisticsPage,
};
async function tabClick(tab) {
  const cur = tabList.value.filter((item) => item.value == tab.paneName);
  curTab.value = cur[0] || {};
  activeTab.value = curTab.value?.value;
  componentName.value = markRaw(refMap[activeTab.value]);
  //   autoStudy.setItem(curTab.value?.permission || '');
}
onMounted(() => {
  getTabList();
});
</script>
<style lang="scss" scoped>
.divider-full-width {
  margin: -3px 0; // 抵消父元素的左右内边距
  position: relative;
  left: -10px;
  width: calc(100% + 22px); // 左右各扩展10px
  margin-bottom: 12px;
}
.autoStudy {
  width: 100%;
  height: 100%;
  background-color: #f5f6fb;
  box-sizing: border-box;

  &_content {
    background-color: #ffffff;
    border-radius: 20px;
    padding: 12px;
  }
}

.auto-study-main {
  margin-top: 8px;
  box-sizing: border-box;
  background: #fff;
  border-radius: 16px;
}

:deep(.auto-study-tabs.el-tabs) {
  --el-tabs-header-height: 52px;
  flex: 0 0 52px;
}

:deep(.auto-study-tabs > .el-tabs__header) {
  height: 52px;
  margin: 0;
  background: #fff;
  border: 0;
  border-radius: 16px;
}

:deep(.auto-study-tabs.el-tabs--card > .el-tabs__header .el-tabs__nav-wrap) {
  height: 52px;
  display: flex;
  justify-content: flex-start;
}

:deep(.auto-study-tabs.el-tabs--card > .el-tabs__header .el-tabs__nav-wrap::after) {
  display: none;
}

:deep(.auto-study-tabs.el-tabs--card > .el-tabs__header .el-tabs__nav-scroll) {
  height: 52px;
}

:deep(.auto-study-tabs.el-tabs--card > .el-tabs__header .el-tabs__nav) {
  height: 52px;
  padding: 0;
  display: flex;
  align-items: center;
  background: transparent;
  border: 0;
}

:deep(.auto-study-tabs.el-tabs--card > .el-tabs__header .el-tabs__item) {
  position: relative;
  height: 52px;
  min-width: 110px;
  padding: 0 20px;
  line-height: 52px;
  color: #1f2933;
  font-size: 14px;
  font-weight: 500;
  text-align: center;
  border: 0;
  background: transparent;
}

:deep(.auto-study-tabs.el-tabs--card > .el-tabs__header .el-tabs__item.is-active) {
  color: #1677ff;
  font-weight: 600;
  background: transparent;
}

:deep(.auto-study-tabs.el-tabs--card > .el-tabs__header .el-tabs__item.is-active::after) {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 0;
  width: 42px;
  height: 3px;
  background: #1677ff;
  border-radius: 3px 3px 0 0;
  transform: translateX(-50%);
}

:deep(.auto-study-tabs > .el-tabs__content) {
  display: none;
}
</style>
