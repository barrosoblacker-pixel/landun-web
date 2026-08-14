<template>
  <div v-if="tabList?.length" class="production-layout-tabs-page w-full h-full flex flex-col">
    <!-- 风险源动态辨识 -->
    <div class="production-layout-tabs-header">
      <!-- <div class="text-[18px] mt-[-7px]">{{ curTab?.label }}</div>
      <el-tooltip popper-class="custom-tooltip" effect="dark" placement="right-start">
        <template v-slot:content>
          <div class="text-wrapper">
            {{ curTab?.instructions }}
          </div>
        </template>
        <el-icon size="17" color="#9d9d9d" class="ml-1 mb-2">
          <QuestionFilled />
        </el-icon>
      </el-tooltip> -->

      <el-tabs class="customTabs production-layout-tabs-nav" v-model="activeTab" type="card" @tab-click="tabClick">
        <el-tab-pane v-for="item in tabList" :key="item.value" :label="item.label" :name="item.value"> </el-tab-pane>
      </el-tabs>
      <!-- <div></div> -->
    </div>
    <!-- <el-divider class="divider-full-width" /> -->
    <div class="production-layout-tabs-content">
      <div class="flex-1 overflow-hidden flex flex-col w-full">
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
import { ref, markRaw, onMounted, provide, computed } from 'vue';
import riskLibrary from './riskLibrary/riskLibraryPage.vue';
import dynamicIdentificationPage from './dynamicIdentification/dynamicIdentificationPage.vue';
import greaterRiskPage from './greaterRisk/greaterRiskPage.vue';
const curTab = ref({});
const activeTab = ref(1);
const componentName = ref(null);
let TABS = [
  {
    label: '风险辨识库',
    value: 1,
    permission: 'system:risk:library:tab',
    instructions:
      '1、对照《较大以上安全风险目录》同系统中心-单元划分关联建立所属标段风险辨识库；2、未创建单元划分可在系统中心-单元划分模块下新增单位工程、分部工程、分项工程、施工工序内容；',
  },
  {
    label: '动态辨识',
    value: 2,
    permission: 'system:dynamic:tab',
    instructions: '支持引用风险辨识库内风险条目，按照月度创建当月风险源辨识清单；',
  },
  {
    label: '较大以上风险上报',
    value: 3,
    permission: 'system:greaterRisk:tab',
    instructions: '支持较大以上风险上报及无较大以上风险承诺书上报；',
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
  1: riskLibrary,
  2: dynamicIdentificationPage,
  3: greaterRiskPage,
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

onMounted(async () => {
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
  // margin-bottom: 12px;
} */

.text-wrapper {
  max-width: 300px;
  white-space: normal;
  word-wrap: break-word;
}
</style>
