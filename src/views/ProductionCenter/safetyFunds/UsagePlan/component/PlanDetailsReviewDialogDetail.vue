<template>
  <DrawerDialog :size="'100%'" v-model="drawerVisible" header-class="personnelheader" :show-close="false">
    <template #header>
      <div class="title flex items-center">
        <div class="flex cursor-pointer" @click="handleClose">
          <el-icon size="20" color="#3F97F8">
            <workInfoBack />
          </el-icon>
          <span style="margin-left: 15px; color: #3f97f8">{{ '返回' }}</span>
        </div>

        <el-tabs class="customTabs" style="margin: 0 auto" v-model="activeTab" type="card" @tab-click="handleClick">
          <el-tab-pane v-for="pane in tabList" :key="pane.value" :label="pane.label" :name="pane.value"> </el-tab-pane>
        </el-tabs>
      </div>
    </template>
    <div class="w-100% h-[100%]">
      <component ref="componentRef" :is="componentName" :inspectRecordId="dialogTypeId"></component>
    </div>
  </DrawerDialog>
</template>

<script setup>
import { ref, markRaw } from 'vue';
import PlantainLeft from './PlantainLeft.vue'; //使用计划详情
import PlanReviewRight from './PlanReviewRight.vue'; //审核详情

import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';

const tabList = ref([
  {
    label: '使用计划详情',
    value: 1,
  },
  {
    label: '审核详情',
    value: 2,
  },
]);
let refMap = {
  1: PlantainLeft,
  2: PlanReviewRight,
};
const activeTab = ref(1);
const componentName = ref(null);
const curTab = ref({});
const handleClick = (tab) => {
  const cur = tabList.value.filter((item) => item.value == tab.paneName);
  curTab.value = cur[0] || {};
  activeTab.value = curTab.value?.value;
  componentName.value = markRaw(refMap[activeTab.value]);
};

const emit = defineEmits(['obtainList']);

// 关闭弹窗
const handleClose = () => {
  drawerVisible.value = false;
  // 刷新列表
  emit('obtainList');
};
const drawerVisible = ref(false);
const dialogType = ref(''); // detail or
const dialogTypeId = ref(''); // 编辑时的id
// 打开弹窗
const handleDrawerVisible = async (typeDialog, id) => {
  // handleClick(tabList.value[0]);
  activeTab.value = 1;
  componentName.value = markRaw(refMap[activeTab.value]);
  dialogType.value = typeDialog;
  dialogTypeId.value = id;
  drawerVisible.value = true;
};

defineExpose({
  handleDrawerVisible,
});
</script>

<style lang="scss" scoped>
:global(.personnelheader.el-drawer__header) {
  margin-bottom: 0 !important;
}
/* 正确写法 */
:deep(input[type='number']::-webkit-inner-spin-button),
:deep(input[type='number']::-webkit-outer-spin-button) {
  -webkit-appearance: none !important;
  margin: 0 !important;
}
</style>
