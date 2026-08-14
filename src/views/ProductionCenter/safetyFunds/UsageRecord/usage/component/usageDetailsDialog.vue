<template>
  <DrawerDialog :size="'100%'" v-model="drawerVisible" header-class="personnelheader" :show-close="false">
    <template #header>
      <div class="title cursor-pointer flex items-center">
        <el-icon size="20" color="#3F97F8" @click="handleClose">
          <workInfoBack />
        </el-icon>
        <span style="margin-left: 15px; color: #3f97f8" @click="handleClose">{{ '返回' }}</span>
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
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';
import usageDetailsLeft from './usageDetailsLeft.vue'; //使用记录详情
import usageDetailsReviewRight from './usageDetailsReviewRight.vue'; //使用计划审核
const tabList = ref([
  {
    label: '使用记录详情',
    value: 1,
  },
  {
    label: '审核详情',
    value: 2,
  },
]);
let refMap = {
  1: usageDetailsLeft,
  2: usageDetailsReviewRight,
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

// 打开弹窗
const dialogTypeId = ref('');
const handleDrawerVisible = async (id) => {
  dialogTypeId.value = id;
  activeTab.value = 1;
  componentName.value = markRaw(refMap[activeTab.value]);
  drawerVisible.value = true;
};

defineExpose({
  handleDrawerVisible,
});
</script>

<style lang="scss" scoped>
:deep(.amountClass) {
  color: #3eb389 !important;
}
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
