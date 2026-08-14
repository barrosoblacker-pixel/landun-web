<template>
  <div v-if="tabList?.length" class="production-layout-tabs-page w-full h-full flex flex-col">
    <div class="production-layout-tabs-header">
      <!-- <div class="text-[18px] mt-[-7px]">
        {{ curTab?.label }}
        <el-popover v-if="curTab?.label !== '演练计划'" class="box-item" effect="dark" raw-content placement="right">
          <template #reference>
            <el-icon @click="handlePreview(attachmentFilePathList[curTab.label]?.path)" size="17" color="#9d9d9d" style="vertical-align: -4px">
              <QuestionFilled />
            </el-icon>
          </template>
          <div>
            <span> {{ attachmentFilePathList[curTab.label]?.name1 }}</span>
            <span class="cursor-pointer" @click="handlePreview(attachmentFilePathList[curTab.label]?.path)">
              {{ attachmentFilePathList[curTab.label]?.name2 }}</span
            >
            <span> {{ attachmentFilePathList[curTab.label]?.name3 }}</span>
          </div>
        </el-popover>
        <el-icon v-else size="17" color="#9d9d9d" style="vertical-align: -4px">
          <QuestionFilled />
        </el-icon>
      </div> -->

      <el-tabs class="customTabs production-layout-tabs-nav" v-model="activeTab" type="card" @tab-click="handleClick">
        <el-tab-pane v-for="pane in tabList" :key="pane.value" :label="pane.label" :name="pane.value"> </el-tab-pane>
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
import DrillPlan from './components/drillPlan.vue'; // 演练计划
import DrillParty from './components/drillParty.vue'; // 演练方案
import DrillRecord from './components/drillRecord.vue'; // 演练记录
import { markRaw, ref, onMounted, provide, computed } from 'vue';
import { getCurTabs } from '@/utils/permissionsCurTabs.js';
import { useTabStore } from '@/store/useTabStore.js';
const managementSystem = useTabStore();

let TABS = [
  {
    label: '演练计划',
    value: 1,
    permission: 'system:drillPlanTab_Show',
  },
  {
    label: '演练方案',
    value: 2,
    permission: 'system:drillPartyTab_Show',
  },
  {
    label: '演练记录',
    value: 3,
    permission: 'system:drillRecordTab_Show',
  },
];
let refMap = {
  1: DrillPlan,
  2: DrillParty,
  3: DrillRecord,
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
    managementSystem.setItem(curTab.value?.permission || '');
  }
}

const componentName = ref(null);
const handleClick = (tab) => {
  const cur = tabList.value.filter((item) => item.value == tab.paneName);
  curTab.value = cur[0] || {};
  activeTab.value = curTab.value?.value;
  componentName.value = markRaw(refMap[activeTab.value]);
  managementSystem.setItem(curTab.value?.permission || '');
};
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
