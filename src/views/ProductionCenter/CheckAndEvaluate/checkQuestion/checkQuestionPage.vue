<template>
  <div v-if="tabPanes?.length" class="production-layout-tabs-page w-full h-full flex flex-col">
    <div class="production-layout-tabs-header">
      <!-- <div class="text-[18px] mt-[-7px]">{{ curTab?.label }}</div> -->
      <el-tabs class="customTabs production-layout-tabs-nav" v-model="activeName" type="card" @tab-click="handleClick">
        <el-tab-pane v-for="pane in tabPanes" :key="pane.name" :label="pane.label" :name="pane.name"> </el-tab-pane>
      </el-tabs>
    </div>
    <!-- <el-divider class="divider-full-width" /> -->
    <div class="production-layout-tabs-content">
      <div class="flex-1 overflow-hidden flex flex-col pt-4 w-full">
        <component ref="componentRef" :is="componentName" :activeName="activeName"></component>
      </div>
    </div>
  </div>
</template>

<script setup>
import questionBank from './components/questionBank.vue'; // 问题库
import rectifiedQuestion from './components/rectifiedQuestion.vue'; // 待整改问题
import reviewQuestion from './components/reviewQuestion.vue'; //待复查问题
import completedQuestion from './components/completedQuestion.vue'; //已整改问题
import { markRaw, ref, onMounted, watch, provide, computed } from 'vue';
import { getCurTabs } from '@/utils/permissionsCurTabs.js';
const activeName = ref('questionBank');
import { useRoute } from 'vue-router';
const route = useRoute();
const TABS = [
  { name: 'questionBank', label: '问题库', permission: 'TabCheckQuestion:bank' },
  { name: 'rectifiedQuestion', label: '整改中问题', permission: 'TabCheckQuestion:rectifiedTab' }, // label 原为 - 待整改问题
  { name: 'reviewQuestion', label: '待复查问题', permission: 'TabCheckQuestion:review' },
  { name: 'completedQuestion', label: '已整改问题', permission: 'TabCheckQuestion:completed' },
];
let refMap = {
  questionBank,
  rectifiedQuestion,
  reviewQuestion,
  completedQuestion,
};
const curTab = ref({});
let tabPanes = ref([]);
// function getTabList() {
//   tabPanes.value = getCurTabs(TABS);
//   if (tabPanes.value.length > 0) {
//     curTab.value = tabPanes.value[0] || {};
//     activeName.value = curTab.value?.name;
//     componentName.value = markRaw(refMap[activeName.value]);
//   }
// }

// 参建三方工作台新增跳转参数
function getTabList() {
  tabPanes.value = getCurTabs(TABS);
  if (tabPanes.value.length > 0) {
    const targetTab = route.query.tab || tabPanes.value[0].name;
    const isValidTab = tabPanes.value.some((item) => item.name === targetTab);
    activeName.value = isValidTab ? targetTab : tabPanes.value[0].name;

    curTab.value = tabPanes.value.find((item) => item.name === activeName.value) || {};
    componentName.value = markRaw(refMap[activeName.value]);
  }
}
const componentName = ref(null);
const handleClick = (tab) => {
  const cur = tabPanes.value.filter((item) => item.name == tab.paneName);
  curTab.value = cur[0] || {};
  activeName.value = curTab.value?.name;
  componentName.value = markRaw(refMap[activeName.value]);
};
provide(
  'layoutTitle',
  computed(() => curTab.value?.label)
);

onMounted(() => {
  getTabList();
  watch(
    () => route.query.tab,
    (newVal) => {
      if (newVal && tabPanes.value.length > 0) {
        const isValidTab = tabPanes.value.some((item) => item.name === newVal);
        if (isValidTab) {
          activeName.value = newVal;
          curTab.value = tabPanes.value.find((item) => item.name === newVal) || {};
          componentName.value = markRaw(refMap[activeName.value]);
        }
      }
    }
  );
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
