<template>
  <DrawerDialog @closed="handleClose" v-model="drawerVisible" header-class="personnelheader" :show-close="false" :lock-scroll="false">
    <template #header>
      <div class="title cursor-pointer flex items-center" @click="drawerVisible = false">
        <el-icon size="20" color="#3F97F8" class="">
          <workInfoBack />
        </el-icon>
        <span style="margin-left: 15px; color: #3f97f8">{{ '返回' }}</span>
      </div>
    </template>
    <el-row class="h-full">
      <el-col :span="24" class="pl-[20px]">
        <!-- 设备信息 -->
        <equipmentBasicInfo @updateDeviceId="updateDeviceId" :dialogType="dialogType" :curDeviceId="deviceId"></equipmentBasicInfo>
      </el-col>
    </el-row>
  </DrawerDialog>
</template>

<script setup>
import { ref } from 'vue';
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';
import equipmentBasicInfo from './deviceBasicInfo.vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
const emit = defineEmits(['refreshData']);
let dialogType = ref(''); //弹窗类型
const deviceId = ref(''); //设备ID
const drawerVisible = ref(false);
const handleDrawerVisible = (id, type) => {
  dialogType.value = type;
  deviceId.value = null;
  if (type != 'add') {
    deviceId.value = id ? id : null;
  }
  drawerVisible.value = true;
};
// 更新设备id
function updateDeviceId(val) {
  deviceId.value = val;
}
const handleClose = () => {
  // 刷新列表
  drawerVisible.value = false;
  emit('refreshData');
  deviceId.value = null;
};
defineExpose({
  handleDrawerVisible,
});
</script>

<style lang="scss" scoped>
:deep(.el-menu-item) {
  height: 40px;

  /* 选中状态背景色 */
  /* &.is-active {
        background-color: var(--el-color-primary-light-9);
      } */
}
.el-menu {
  border-radius: 10px;
  height: 100%;
  background-color: #f6f6f6;
  border-right: 0px;
}
:global(.personnelheader.el-drawer__header) {
  margin-bottom: 0 !important;
}
</style>
