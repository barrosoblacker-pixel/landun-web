<template>
  <DrawerDialog v-model="drawerVisible" header-class="personnelheader" :show-close="false">
    <template #header>
      <div class="title cursor-pointer flex items-center w-[100px]">
        <el-icon size="20" color="#3F97F8" class="" @click="handleClose">
          <workInfoBack />
        </el-icon>
        <span style="margin-left: 15px; color: #3f97f8" @click="handleClose">{{ '返回' }}</span>
        <el-tabs class="customTabs" style="margin: 0 auto" v-model="activeTab" type="card" @tab-click="handleClick">
          <el-tab-pane v-for="pane in tabList" :key="pane.value" :label="pane.label" :name="pane.value"> </el-tab-pane>
        </el-tabs>
      </div>
    </template>
    <div class="h-[100%] w-full">
      <component ref="componentRef" :is="componentName" :inspectRecordId="dialogTypeId"></component>
    </div>
  </DrawerDialog>
</template>

<script setup>
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { ref, markRaw } from 'vue';
import signRecordDetailLeft from './signRecordDetailLeft.vue'; //现场签认详情
import signReviewDetailRight from './signReviewDetailRight.vue'; //现场签认审核
const tabList = ref([
  {
    label: '现场签认详情',
    value: 1,
  },
  {
    label: '审核详情',
    value: 2,
  },
]);
let refMap = {
  1: signRecordDetailLeft,
  2: signReviewDetailRight,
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

const drawerVisible = ref(false);
const emit = defineEmits(['parentCallBackFun']);

// 打开弹窗
const dialogTypeId = ref('');
const handleDrawerVisible = async (type, id) => {
  dialogTypeId.value = id;
  activeTab.value = 1;
  componentName.value = markRaw(refMap[activeTab.value]);
  drawerVisible.value = true;
};

// 关闭弹窗
const handleClose = () => {
  drawerVisible.value = false;
  // 刷新列表
  emit('parentCallBackFun');
};

defineExpose({
  handleDrawerVisible,
});
</script>

<style lang="scss" scoped></style>
