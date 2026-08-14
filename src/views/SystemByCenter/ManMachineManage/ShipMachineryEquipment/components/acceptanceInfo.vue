<template>
  <div
    class="w-full overflow-hidden flex flex-col"
    :style="{ height: dialogType == 'archives' ? '46vh' : sourceType == 'auditContent' ? '80vh' : '90vh' }">
    <div class="mb-3" v-if="dialogType != 'detail'">
      <el-button v-if="dialogType != 'archives'" type="primary" plain @click="showAcceptance(null, 'add')">新增验收</el-button>
      <!-- <el-button v-if="dialogType == 'archives'" type="primary" :disabled="!selectionList.length" plain @click="exportData()">导出</el-button> -->
      <!-- 自定义导出-暂时不做 -->
      <el-button
        v-show="dialogType == 'archives' && false"
        v-permission="'system:deviceArchivesAccept:export'"
        :disabled="selectionList.length != 1"
        type="primary"
        plain
        @click="customExport()"
        >自定义导出</el-button
      >
      <el-button
        v-show="dialogType == 'detail' && false"
        v-permission="'system:deviceAccept:export'"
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
      <el-table-column sortable="custom" label="验收日期" align="center" prop="checkTime">
        <template #default="{ row }">
          {{ row.checkTime ? dayjs(row.checkTime).format('YYYY-MM-DD ') : '-' }}
        </template>
      </el-table-column>
      <el-table-column label="验收人" align="center" prop="checkUserName">
        <template #default="scope">
          <div>{{ scope.row.checkUserName || '-' }}</div>
        </template>
      </el-table-column>
      <el-table-column label="验收结论" align="center" prop="createBy">
        <template #default="scope">
          <span>{{ scope.row.results ? '同意进场' : '不同意进场' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="240" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" :disabled="dialogType == 'detail'" v-if="dialogType != 'archives'" @click="showAcceptance(scope.row, 'edit')"
            >编辑</el-button
          >
          <el-button link type="primary" @click="showAcceptance(scope.row, 'detail')">详情</el-button>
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
    <acceptanceDialog ref="acceptanceDialogRef" @refresh-data="getTableData" :deviceId="curDeviceId" />
    <!-- 自定义导出 -->
    <customExportDialog ref="customExportDialogRef" :configCode="'EQ_CHECK'" />
  </div>
</template>
<script setup>
import { ref, onMounted } from 'vue';
import { SORT_MAP } from '../constants';
import customExportDialog from '@/components/biz/OnlyOfficeEditor/customExportDialog.vue';
import dayjs from 'dayjs';
// import { download } from '@/utils/utils';
import { ElMessage } from 'element-plus';
import { getAcceptanceService, delAcceptanceService, getArchivesAcceptanceService } from '@/data/ManMachineManage/deviceManage';
import acceptanceDialog from './acceptanceDialog.vue';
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
  sourceType: {
    type: String,
    default: '',
  },
});
const tableData = ref([]);
let dataParams = ref({});
let loading = ref(false);
// 查询验收列表
function getTableData() {
  dataParams.value.deviceId = props.curDeviceId;
  loading.value = true;
  if (props.dialogType == 'archives' && props.deviceCode) {
    // 设备档案
    getArchivesAcceptanceService({ code: props.deviceCode })
      .then((res) => {
        selectionList.value = [];
        tableData.value = res?.data || [];
      })
      .finally(() => {
        loading.value = false;
      });
  } else if (props.dialogType != 'archives' && dataParams.value.deviceId) {
    getAcceptanceService(dataParams.value)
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
const acceptanceDialogRef = ref(null);
function showAcceptance(row, type) {
  acceptanceDialogRef.value.showDialog(row, type);
}
function delItem(row) {
  //删除内容项
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await delAcceptanceService(row.id).then((res) => {
      ElMessage.success(res.msg);
      getTableData();
    });
  });
}
let selectionList = ref([]);
const handleSelectionChange = (selection) => {
  selectionList.value = selection;
};
// async function exportData() {
//   let ids = selectionList.value.map((item) => item.id);
//   await download('/device/archive/exportDeviceAcceptance', { code: props.deviceCode, ids });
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
