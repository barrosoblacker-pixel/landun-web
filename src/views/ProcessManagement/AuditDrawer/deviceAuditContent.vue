<template>
  <!-- 船机审核内容 -->
  <el-row class="h-full">
    <el-col :span="3" class="h-full">
      <div class="w-[100%] h-full">
        <el-menu :default-active="selectValue" @select="handleSelect">
          <el-menu-item :index="item.value" v-for="(item, index) in TAB_OPTS" :key="item.value" :disabled="index != 0 && !deviceId">
            {{ item.label }}
          </el-menu-item>
        </el-menu>
      </div>
    </el-col>
    <el-col :span="21" class="pl-[20px]">
      <!-- 设备信息 -->
      <equipmentBasicInfo :dialogType="'detail'" :sourceType="'auditContent'" v-if="selectValue === '0'" :curDeviceId="deviceId"></equipmentBasicInfo>
      <!-- 验收信息 -->
      <acceptanceInfo :dialogType="'detail'" :sourceType="'auditContent'" v-if="selectValue === '1'" :curDeviceId="deviceId" />

      <!-- 维保信息 -->
      <maintenanceInfo :dialogType="'detail'" v-if="selectValue === '2'" :curDeviceId="deviceId" :sourceType="'auditContent'" />

      <!-- 操作规程 -->
      <div v-if="selectValue === '3'">
        <div class="content" v-if="operatingContent">
          <div class="px-5 py-3 auto-wrap-text" v-html="operatingContent.join(', ')"></div>
        </div>
        <el-empty description="暂无数据" v-else />
      </div>

      <!-- 进/退场记录 -->
      <deviceEntryOrExitLog :dialogType="'detail'" v-if="selectValue === '4'" :curDeviceId="deviceId" :sourceType="'auditContent'" />
    </el-col>
  </el-row>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import equipmentBasicInfo from '@/views/SystemByCenter/ManMachineManage/ShipMachineryEquipment/components/deviceBasicInfo.vue';
import acceptanceInfo from '@/views/SystemByCenter/ManMachineManage/ShipMachineryEquipment/components/acceptanceInfo.vue';
import maintenanceInfo from '@/views/SystemByCenter/ManMachineManage/ShipMachineryEquipment/components/maintenanceInfo.vue';
import deviceEntryOrExitLog from '@/views/SystemByCenter/ManMachineManage/ShipMachineryEquipment/components/deviceEntryOrExitLog.vue';

import { TAB_OPTS } from '@/views/SystemByCenter/ManMachineManage/ShipMachineryEquipment/constants.js';
import { getOccupationOperationProcedure } from '@/data/ManMachineManage/PersonnelManagementPage';

const props = defineProps({
  deviceId: {
    type: String,
    default: '',
  },
  typeId: {
    type: String,
    default: '',
  },
  orgId: {
    type: String,
    default: '',
  },
  projectId: {
    type: String,
    default: '',
  },
});
const operatingContent = ref(null);
// 选中的菜单
const selectValue = ref('0');
const handleSelect = (item) => {
  selectValue.value = item;
  if (item === '3') {
    getOccupationOperationProcedure({ orgId: props.orgId, projectId: props.projectId, deviceTypeList: [props.typeId] }).then(({ data }) => {
      if (data && data?.length > 0) {
        operatingContent.value = data;
      }
    });
  } else {
    operatingContent.value = null;
  }
};

onMounted(() => {
  selectValue.value = '0';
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
