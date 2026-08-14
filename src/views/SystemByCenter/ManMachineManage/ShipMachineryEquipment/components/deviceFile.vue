<template>
  <div class="w-full h-full overflow-hidden flex flex-col">
    <el-tabs v-model="activeName" @tab-change="tabChange" style="flex: 1">
      <div style="margin-right: 10px; box-sizing: border-box">
        <el-tab-pane label="设备资料" name="file">
          <el-table style="flex: 1" :data="fileData" height="425">
            <el-table-column label="序号" align="center" width="55" prop="id">
              <template #default="scope">
                {{ scope.$index + 1 }}
              </template>
            </el-table-column>
            <el-table-column label="项目名称" align="center" prop="projectName" width="200" show-overflow-tooltip>
              <template #default="{ row }">
                {{ row.projectName || '-' }}
              </template>
            </el-table-column>
            <el-table-column label="标段号" align="center" prop="checkTime" width="120" show-overflow-tooltip>
              <template #default="{ row }">
                {{ row.orgCode || '-' }}
              </template>
            </el-table-column>
            <el-table-column label="资料名称" align="center" prop="checkTime" width="200" show-overflow-tooltip>
              <template #default="{ row }">
                {{ deviceFileType[row.type] || '-' }}
              </template>
            </el-table-column>
            <el-table-column label="上传文件名称" align="center" prop="maintainType" width="200" show-overflow-tooltip>
              <template #default="{ row }">
                <span @click="handlePreview(row?.sysFile?.filePath || '')" class="c-[#189eff]"> {{ row?.sysFile?.fileName }}</span>
              </template>
            </el-table-column>
            <el-table-column label="提交人" align="center" prop="checkUserName">
              <template #default="{ row }">
                <div>{{ row?.createBy?.name || '-' }}</div>
              </template>
            </el-table-column>
            <el-table-column label="提交时间" align="center" prop="checkUserName" width="200" show-overflow-tooltip>
              <template #default="{ row }">
                {{ row.createTime || '-' }}
              </template>
            </el-table-column>
            <el-table-column label="操作" align="center" width="150" class-name="small-padding fixed-width">
              <template #default="scope">
                <el-button link type="primary" @click="downloadFn(scope.row?.sysFile || {})">下载</el-button>
                <el-button v-permission="'system:deviceFile:del'" link type="danger" @click="delRow(scope.row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="设备验收" name="accept">
          <acceptanceInfo ref="acceptanceInfoRef" :deviceCode="deviceCode" :dialogType="'archives'" :curDeviceId="deviceId" />
        </el-tab-pane>
        <el-tab-pane label="设备维保" name="maintenance">
          <maintenanceInfo ref="maintenanceInfoRef" :deviceCode="deviceCode" :dialogType="'archives'" :curDeviceId="deviceId" />
        </el-tab-pane>
      </div>
    </el-tabs>
  </div>
</template>
<script setup>
import { ref, nextTick } from 'vue';
import { downloadFileByName } from '@/utils/utils';
import maintenanceInfo from './maintenanceInfo.vue';
import acceptanceInfo from './acceptanceInfo.vue';
import { handlePreview } from '@/utils/file';
import { deviceFileType } from '../constants';
import { ElMessageBox, ElMessage } from 'element-plus';
import { getDeviceDocumentService, delDeviceDocumentService } from '@/data/ManMachineManage/deviceManage';
defineProps({
  deviceId: {
    type: String,
    default: null,
  },
});
const acceptanceInfoRef = ref(null);
const maintenanceInfoRef = ref(null);
// 下载文件
function downloadFn(file) {
  let { filePath, fileName } = file;
  if (filePath && fileName) {
    downloadFileByName(filePath, fileName);
  }
}
const fileData = ref([]);
const activeName = ref('file');
function getDeviceFile() {
  getDeviceDocumentService({ code: deviceCode.value }).then((res) => {
    fileData.value = res?.data || [];
  });
}
// 删除
function delRow(row) {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await delDeviceDocumentService({ recordNo: row.recordNo, fileId: row.sysFile.id }).then((res) => {
      ElMessage.success(res.msg);
      getDeviceFile();
    });
  });
}
let deviceCode = ref(null);
// 初始化组件数据
function initComponentData(code) {
  deviceCode.value = code;
  getDeviceFile();
}
let tabMap = {
  file: () => {
    getDeviceFile();
  },
  accept: () => {
    acceptanceInfoRef.value.getTableData();
  },
  maintenance: () => {
    maintenanceInfoRef.value.getTableData();
  },
};
function tabChange(tab) {
  nextTick(() => {
    tabMap[tab]();
  });
}
defineExpose({
  initComponentData,
});
</script>
<style scoped lang="scss"></style>
