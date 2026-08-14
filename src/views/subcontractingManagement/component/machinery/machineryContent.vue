<template>
  <div class="px-8 w-full h-full flex flex-col">
    <!-- 主要机械设备表 -->
    <div class="content w-full h-full flex flex-col">
      <div class="header">
        <FileUpload
          :class="parameterType == 'detail' && quasiFileList?.length != 0 ? 'uploadFileUploaderList' : ''"
          :multiple="true"
          class="!w-100%"
          :disabled="parameterType == 'detail'"
          custom-module="SUBCONTRACTING_MANAGEMENT"
          :show-label="true"
          form-label="主要机械设备表附件"
          :showUploadBtn="quasiFileList?.length < 9 ? true : false"
          :limit="9"
          :show-tips="true"
          :showDel="parameterType != 'detail'"
          :file-type="['pdf']"
          @on-success="handleSuccess"
          @on-delete="handleDelete"
          v-model="quasiFileList">
          <template #default>
            <div
              v-if="parameterType == 'detail' && quasiFileList?.length == 0"
              class="w-full flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
              <div class="el-upload__text">
                <el-text type="info">暂无数据</el-text>
              </div>
            </div>
            <div
              v-if="parameterType !== 'detail'"
              class="w-[100%] flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md mt-10px">
              <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
              <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
            </div>
          </template>
        </FileUpload>
      </div>
      <!-- 表格内容 -->
      <div class="body flex flex-col overflow-auto h-full">
        <div class="text-[14px]">主要机械设备</div>
        <div class="flex my-4" v-show="parameterType != 'detail'">
          <el-button type="primary" plain @click="machineryDialogRef.openDialog('add')">新增</el-button>
          <el-button type="primary" plain @click="importDialogVisibleFunc">导入</el-button>
        </div>
        <el-table v-loading="loading" :data="mainPersonnelTable" row-key="id" style="flex: 1" class="w-full">
          <el-table-column align="center" label="序号" width="55" type="index" />
          <el-table-column align="center" label="设备名称" prop="name" show-overflow-tooltip />
          <el-table-column align="center" label="型号" prop="model" show-overflow-tooltip />
          <el-table-column align="center" label="性能" prop="performance" show-overflow-tooltip> </el-table-column>
          <el-table-column align="center" label="数量" prop="num"> </el-table-column>
          <el-table-column align="center" label="进场日期" prop="inDate" />
          <el-table-column align="center" label="承诺违约金（元/日）" prop="liquidatedDamages"> </el-table-column>
          <el-table-column align="center" label="备注" prop="remark" show-overflow-tooltip>
            <template #default="{ row }">
              {{ row.remark?.trim() || '-' }}
            </template>
          </el-table-column>

          <el-table-column align="center" label="操作" prop="id">
            <template #default="{ row }">
              <el-button v-show="parameterType != 'detail'" link type="primary" @click="machineryDialogRef.openDialog('edit', row)">编辑</el-button>
              <el-button link type="primary" @click="machineryDialogRef.openDialog('detail', row)">详情</el-button>
              <el-button v-show="parameterType != 'detail'" link type="danger" @click="proposedinDelete(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <BasePagination
          class="flex justify-end"
          v-model:page="paginationParams.pageNumber"
          v-model:limit="paginationParams.pageSize"
          :total="totals"
          @change="getList" />
      </div>
    </div>

    <Import ref="importDialogRef" title="导入" :templateObj="templateObj" @submit="submitImpot"></Import>
    <!-- 新增 编辑 详情 -->
    <machineryDialog ref="machineryDialogRef" :fatherSubcontractingId="agreementId" @closeDialog="getList" />
  </div>
</template>

<script setup>
import { agreementFileQueryPage, agreementEditFiles, agreementDelFiles } from '@/data/subcontractingManagement/agreementContent.js';
import { ref, inject, onMounted } from 'vue';
import { agreementAgDeviceList, agreementAgDeviceDel, agreementAgDeviceImport } from '@/data/subcontractingManagement/machineryContent';
import Import from '@/components/biz/ImportDialog.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import { UploadFilled } from '@element-plus/icons-vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import machineryDialog from './machineryDialog.vue';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const { userIdentity } = storeToRefs(useUserStore());
const parameterType = inject('parameterType'); // 提供参数类型给子组件来判断是  add/edit/detail
const props = defineProps({
  fatherSubcontractingId: {
    type: String,
    default: '',
  },
});
const { orgId, projectId } = userIdentity.value;
const agreementId = ref(); //主键id
const quasiFileList = ref([]);
const machineryDialogRef = ref(null);
const loading = ref(false);
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const totals = ref(0);
const mainPersonnelTable = ref([]);
const templateObj = ref({
  title: '主要机械设备导入模板.xlsx',
  url: 'alqKHr/NYvqRXl8OGOX+LI/G9cVvXWJX++DtvLKAGGZJbDMyMioOQu9b5qtZ9DZU8f0ldw1bZ+HsBDr5YCVH81YAbTwcnnWbockt0KFslAChMaDJkdPTsPUyvqM4ahiiXMYxXcqMFPs6lW4Lp1YZFgFTnBkoATwggS+3O0w7T3GTynFU453s2VSuyk7gsoiUl58CRFUBVlu5NlTSA6F2bGWNYvhFM72LWCE6lkqXA0qmleUq6TxuPNyA/vMXQIk8THmyTCT5tArqlL9a6lql6A==',
});
const importDialogRef = ref(null);
const importDialogVisibleFunc = () => {
  importDialogRef.value.showDialog();
};
// 导入的方法
const submitImpot = (formData) => {
  formData.append('agId', props.fatherSubcontractingId);
  agreementAgDeviceImport(formData).then((res) => {
    if (res.data.length > 0) {
      res.data.forEach((item) => {
        ElMessage.error(item);
      });
    } else {
      ElMessage.success(res.msg);
    }
    getList();
  });
};
// 附件上传成功事件
const handleSuccess = (res) => {
  agreementEditFiles({
    projectId: projectId,
    orgId: orgId,
    businessId: agreementId.value,
    type: 'MACHINERY_EQUIPMENT',
    fileIds: [res.id],
  }).then((res) => {
    if (res.code == 200) {
      ElMessage.success(res.msg);
    }
  });
};
// 附件的删除事件
const handleDelete = (file, res) => {
  agreementDelFiles({
    businessId: agreementId.value,
    type: 'MACHINERY_EQUIPMENT',
    fileId: res.id,
  }).then((res) => {
    if (res.code == 200) {
      ElMessage.success(res.msg);
    }
  });
};

// 删除事件
const proposedinDelete = (row) => {
  ElMessageBox.confirm('确定删除吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      agreementAgDeviceDel({
        id: row.id,
      }).then((res) => {
        if (res.code == 200) {
          ElMessage.success(res.msg);
          getList();
        }
      });
    })
    .catch(() => {
      console.log('取消删除');
    });
};
const getList = () => {
  // 获取列表数据
  loading.value = true;
  agreementAgDeviceList({
    agId: agreementId.value,
    ...paginationParams.value,
  }).then((res) => {
    loading.value = false;
    if (res.code == 200) {
      mainPersonnelTable.value = res.data.rows;
      totals.value = res.data.total;
    }
  });
};
// 查询关联分包协议详情
const agreementFileQueryPageFunc = (params) => {
  agreementFileQueryPage(params).then((res) => {
    if (res.code == 200) {
      if (res.data) {
        quasiFileList.value = res.data.files;
      }
    } else {
      ElMessage.error(res.msg);
    }
  });
};
onMounted(() => {
  agreementId.value = props.fatherSubcontractingId;
  getList();
  agreementFileQueryPageFunc({
    id: agreementId.value,
    type: 'MACHINERY_EQUIPMENT',
  });
});
</script>

<style lang="scss" scoped>
.uploadFileUploaderList {
  :deep(.uploadFileUploader) {
    height: 0px;
  }
}
:deep(.uploadFileUploader) {
  .el-upload {
    width: 100% !important;
  }
}
</style>
