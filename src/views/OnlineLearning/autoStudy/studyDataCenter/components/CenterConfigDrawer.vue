<template>
  <div class="studyPersonal">
    <DrawerDialog
      :show-close="false"
      :model-value="drawerVisible"
      direction="rtl"
      size="85%"
      close-on-click-modal
      append-to-body
      destroy-on-close
      @close="dialogClosed">
      <template #header>
        <div style="display: flex; justify-content: space-between">
          <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="drawerVisible = false">
            <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
            <div style="color: #027efa">{{ '返回' }}</div>
          </div>
          <div style="">
            <el-tabs class="customTabs tabs_tab" style="margin: 0 auto" v-model="activeTab" type="card" @tab-click="tabClick">
              <el-tab-pane v-for="pane in tabList" :key="pane.value" :label="pane.label" :name="pane.value"> </el-tab-pane>
            </el-tabs>
          </div>
          <div></div>
        </div>
      </template>
      <!-- overflow-hidden -->
      <div class="w-full h-full flex flex-col" style="padding: 0 10px">
        <!-- 传入参数  -->
        <component ref="componentRef" :is="componentName" :dataDetailitem="dataDetailitem" @update:dataDetailitem="updateDataDetailitem"></component>
      </div>
    </DrawerDialog>
  </div>
</template>
<script setup>
import { ref, markRaw } from 'vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import examContent from './examContent.vue';
import detailsContent from './detailsContent.vue';
const emit = defineEmits(['refreshData']);
const componentName = ref(null);
const tabList = ref([
  {
    label: '资料详情',
    value: 0,
  },
  {
    label: '资料题库',
    value: 1,
  },
]);
let refMap = {
  0: markRaw(detailsContent),
  1: markRaw(examContent),
};
const activeTab = ref(0);
const submitLoading = ref(false);

const active = ref(0);
const dataDetailitem = ref({});
//drawer-开关
const drawerVisible = ref(false);
const tabClick = (tab) => {
  // const cur = tabList.value.filter((item) => item.value == tab.paneName);
  // componentName.value = cur.value;
  componentName.value = refMap[tab.paneName];
};
function showDrawer(row) {
  drawerVisible.value = true;
  dataDetailitem.value = row;
  activeTab.value = 0;
  componentName.value = refMap[activeTab.value];
}

// drawer-关闭
function dialogClosed() {
  submitLoading.value = false;
  active.value = 0;
  emit('refreshData');
  drawerVisible.value = false;
}
// 更新详情数据
const updateDataDetailitem = (item) => {
  dataDetailitem.value = item;
};
defineExpose({
  showDrawer,
});
</script>
<style>
.el-drawer__header {
  margin-bottom: 0 !important;
}
</style>

<style scoped lang="scss">
:deep(.el-tabs__nav-wrap::after) {
  position: static !important;
}
.el-table {
  flex: 1;
}

:deep(.customTabs) {
  .el-tabs__nav-wrap {
    .el-tabs__item:nth-child(2) {
      padding-left: 10px;
    }
    .el-tabs__item:last-child {
      padding-right: 10px;
    }
  }
}
</style>
