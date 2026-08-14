<template>
  <div class="w-full h-46vh overflow-hidden flex flex-col" :style="{ height: dialogType == 'archives' ? '46vh' : '90vh' }">
    <div class="mb-3" v-if="dialogType != 'detail'">
      <el-button v-if="dialogType != 'archives'" type="primary" plain @click="showMaintenance(null, 'add')">新增维保</el-button>
      <!-- <el-button v-if="dialogType == 'archives'" :disabled="!selectionList.length" type="primary" plain @click="exportData()">导出</el-button> -->
      <!-- 自定义导出-暂时隐藏 -->
      <el-button
        v-show="dialogType == 'archives' && false"
        v-permission="'system:deviceArchiveMaintenance:export'"
        :disabled="selectionList.length != 1"
        type="primary"
        plain
        @click="customExport()"
        >自定义导出</el-button
      >
      <el-button
        v-show="dialogType == 'detail' && false"
        v-permission="'system:deviceMaintenance:export'"
        :disabled="selectionList.length != 1"
        type="primary"
        plain
        @click="customExport()"
        >自定义导出</el-button
      >
    </div>
    <el-table
      @sort-change="sortChange"
      @selection-change="handleSelectionChange"
      v-loading="loading"
      style="flex: 1"
      :default-sort="{ prop: 'checkTime', order: 'descending' }"
      :data="tableData">
      <el-table-column v-if="dialogType == 'archives'" type="selection" width="55" />
      <el-table-column label="序号" align="center" width="55" prop="id">
        <template #default="scope">
          {{ scope.$index + 1 }}
        </template>
      </el-table-column>
      <el-table-column v-if="dialogType == 'archives'" label="项目名称" align="center" prop="checkTime" width="200" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.projectName || '-' }}
        </template>
      </el-table-column>
      <el-table-column v-if="dialogType == 'archives'" label="标段号" align="center" prop="checkTime" width="200" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.orgCode || '-' }}
        </template>
      </el-table-column>
      <el-table-column sortable="custom" label="维保日期" align="center" prop="checkTime">
        <template #default="{ row }">
          {{ row.maintainTime ? dayjs(row.maintainTime).format('YYYY-MM-DD ') : '-' }}
        </template>
      </el-table-column>
      <el-table-column label="维保类型" align="center" prop="maintainType">
        <template #default="{ row }">
          {{ maintenanceMap[row?.type] || '-' }}
        </template>
      </el-table-column>
      <el-table-column label="维保人" align="center" prop="checkUserName">
        <template #default="scope">
          <div>{{ scope.row.maintainUserName || '-' }}</div>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="240" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button
            link
            type="primary"
            v-if="dialogType != 'archives'"
            :disabled="dialogType == 'detail'"
            @click="showMaintenance(scope.row, 'edit')"
            >编辑</el-button
          >
          <el-button link type="primary" @click="showMaintenance(scope.row, 'detail')">详情</el-button>
          <el-button
            v-if="dialogType == 'archives'"
            v-permission="'system:deviceFile:del'"
            :disabled="dialogType == 'detail'"
            link
            type="danger"
            @click="delItem(scope.row, scope.$index)"
            >删除</el-button
          >
          <el-button v-else :disabled="dialogType == 'detail'" link type="danger" @click="delItem(scope.row, scope.$index)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 设备验收-dialog -->
    <maintenanceDialog ref="maintenanceDialogRef" @refresh-data="getTableData" :deviceId="curDeviceId" />
    <!-- 自定义导出 -->
    <customExportDialog ref="customExportDialogRef" :configCode="'EQ_MRO'" />
  </div>
</template>
<script setup>
import { ref, onMounted } from 'vue';
import { SORT_MAP, maintenanceMap } from '../constants';
import customExportDialog from '@/components/biz/OnlyOfficeEditor/customExportDialog.vue';
import dayjs from 'dayjs';
import { ElMessage } from 'element-plus';
import { getMaintainService, delMaintainService, getArchivesMaintainService } from '@/data/ManMachineManage/deviceManage';
import maintenanceDialog from './maintenanceDialog.vue';
// import { download } from '@/utils/utils';
const props = defineProps({
  curDeviceId: {
    type: String,
    default: null,
  },
  dialogType: {
    type: String,
    default: '',
  },
  deviceCode: {
    type: String,
    default: null,
  },
});
const tableData = ref([]);
let dataParams = ref({});
let loading = ref(false);
// 查询维保列表
function getTableData() {
  dataParams.value.deviceId = props.curDeviceId;
  loading.value = true;
  if (props.dialogType == 'archives' && props.deviceCode) {
    // 设备档案
    getArchivesMaintainService({ code: props.deviceCode })
      .then((res) => {
        selectionList.value = [];
        tableData.value = res?.data || [];
      })
      .finally(() => {
        loading.value = false;
      });
  } else if (props.dialogType != 'archives' && dataParams.value.deviceId) {
    getMaintainService(dataParams.value)
      .then((res) => {
        tableData.value = res?.data?.rows || [];
      })
      .finally(() => {
        loading.value = false;
      });
  }
}
// 时间排序
function sortChange(data) {
  if (!data.order) {
    return;
  }
  dataParams.value.sortColumn = data.prop;
  dataParams.value.sortType = SORT_MAP[data.order];
  getTableData();
}
const maintenanceDialogRef = ref(null);
function showMaintenance(row, type) {
  maintenanceDialogRef.value.showDialog(row, type);
}
function delItem(row) {
  //删除内容项
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await delMaintainService(row.id).then((res) => {
      ElMessage.success(res.msg);
      getTableData();
    });
  });
}
let selectionList = ref([]);
const handleSelectionChange = (selection) => {
  selectionList.value = selection;
};
// 导出
// async function exportData() {
//   let ids = selectionList.value.map((item) => item.id);
//   await download('/device/archive/exportDeviceMaintain', { code: props.deviceCode, ids });
// }
// 自定义导出
const customExportDialogRef = ref(null);
const customExport = () => {
  customExportDialogRef.value.showDialog(selectionList.value);
};
defineExpose({
  getTableData,
});
onMounted(() => {
  getTableData();
});
</script>
<style lang="scss" scoped></style>
