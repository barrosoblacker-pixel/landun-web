<template>
  <DrawerDialog @closed="handleClose" v-model="drawerVisible" header-class="personnelheader" :show-close="false">
    <template #header>
      <div class="title cursor-pointer flex items-center" @click="drawerVisible = false">
        <el-icon size="20" color="#3F97F8" class="">
          <workInfoBack />
        </el-icon>
        <span style="margin-left: 15px; color: #3f97f8">{{ '返回' }}</span>
      </div>
    </template>
    <el-row class="h-full flex">
      <el-col :span="3" class="h-full overflow-hidden">
        <div class="w-full h-full flex flex-col">
          <el-menu :default-active="selectValue" @select="handleSelect">
            <el-menu-item :index="item.value" v-for="(item, index) in TAB_OPTS" :key="item.value" :disabled="index != 0 && !deviceId">
              {{ item.label }}
            </el-menu-item>
          </el-menu>
        </div>
      </el-col>
      <el-col :span="21" class="pl-[20px]">
        <el-scrollbar>
          <!-- 设备信息 -->
          <equipmentBasicInfo
            @updateDeviceId="updateDeviceId"
            @updateTypeId="updateTypeId"
            :dialogType="dialogType"
            v-if="selectValue === '0'"
            :curDeviceId="deviceId"></equipmentBasicInfo>
          <!-- 维保信息 -->
          <maintenanceInfo @updateDeviceId="updateDeviceId" :dialogType="dialogType" v-if="selectValue === '2'" :curDeviceId="deviceId" />
          <!-- 验收信息 -->
          <acceptanceInfo @updateDeviceId="updateDeviceId" :dialogType="dialogType" v-if="selectValue === '1'" :curDeviceId="deviceId" />
          <!-- 操作规程 -->
          <div v-if="selectValue === '3'" v-loading="loading">
            <div class="content" v-if="operatingContent">
              <div class="px-5 py-3 auto-wrap-text" v-html="operatingContent.join(', ')"></div>
            </div>
            <el-empty description="暂无数据" v-else />
          </div>
          <!-- 进/退场记录 -->
          <deviceEntryOrExitLog @updateDeviceId="updateDeviceId" :dialogType="dialogType" v-if="selectValue === '4'" :curDeviceId="deviceId" />
        </el-scrollbar>
      </el-col>
    </el-row>
  </DrawerDialog>
</template>

<script setup>
import { ref } from 'vue';
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';
import equipmentBasicInfo from './deviceBasicInfo.vue';
import deviceEntryOrExitLog from './deviceEntryOrExitLog.vue';
import maintenanceInfo from './maintenanceInfo.vue';
import acceptanceInfo from './acceptanceInfo.vue';
import { TAB_OPTS } from '../constants';
import { getOccupationOperationProcedure } from '@/data/ManMachineManage/PersonnelManagementPage';
// import { Back } from '@element-plus/icons-vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
const emit = defineEmits(['refreshData']);
let dialogType = ref(''); //弹窗类型
const deviceId = ref(''); //设备ID
const typeId = ref('');
const drawerVisible = ref(false);
const handleDrawerVisible = (id, type) => {
  dialogType.value = type;
  deviceId.value = null;
  selectValue.value = '0';
  if (type != 'add') {
    deviceId.value = id ? id : null;
  }
  drawerVisible.value = true;
};
const operatingContent = ref(null);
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

const updateTypeId = (id) => {
  typeId.value = id;
};
// 选中的菜单
const selectValue = ref('0');
const handleSelect = (item) => {
  selectValue.value = item;
  if (item === '3') {
    if (typeId.value) {
      wrapLoading(async () => {
        const { data } = await getOccupationOperationProcedure({ orgId: orgId, projectId: projectId, deviceTypeList: [typeId.value] });
        if (data && data?.length > 0) {
          operatingContent.value = data;
        }
      });
    }
  } else {
    operatingContent.value = null;
  }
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
.content {
  width: 100%;
  min-height: 320px;
  background-color: rgba(244, 244, 244, 0);
  border-width: 1px;
  border-style: solid;
  border-color: rgba(220, 223, 226, 1);
  text-align: left;
  line-height: 22px;
  border-radius: 4px;
}
</style>
