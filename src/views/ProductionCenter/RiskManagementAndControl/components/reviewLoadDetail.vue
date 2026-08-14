<template>
  <DrawerDialog v-model="permissionDrawerVisible" @close="handleClose">
    <template #header>
      <div class="title cursor-pointer flex items-center" @click="handleClose">
        <el-icon>
          <Back />
        </el-icon>
        <span style="margin-left: 15px">{{ title }}</span>
      </div>
    </template>
    <!-- 内容插槽 -->
    <div class="h-[100%] pl-50 pr-50" v-loading="reviewLoading">
      <div class="h-[100%] rounded-10 bg-[#F8F8F8]" style="position: relative">
        <div class="exportBtn">
          <!-- 总体风险评估 -->
          <el-button
            v-show="curExportCode == 'OVERALL_RISK_IDEA'"
            v-permission="'system:total:opinion:export'"
            type="primary"
            @click="customExport"
            link
            >自定义导出</el-button
          >
          <!-- 专项风险评估 -->
          <el-button
            v-show="curExportCode == 'SPECIALTY_RISK_IDEA'"
            v-permission="'system:specially:opinion'"
            type="primary"
            @click="customExport"
            link
            >自定义导出</el-button
          >
        </div>
        <div class="h-full p-8">
          <el-row :gutter="20">
            <el-col :span="12" class="mb-6"> 参加单位类型：{{ reviewDetail.orgType || '-' }} </el-col>
            <el-col :span="12" class="mb-6"> 专家组长：{{ reviewDetail.leader || '-' }} </el-col>
            <el-col :span="12" class="mb-6"> 专家组员：{{ reviewDetail.members || '-' }} </el-col>
            <el-col :span="12" class="mb-6"> 评审结果：{{ resultContents[reviewDetail.result] || '-' }} </el-col>
            <el-col :span="12" class="mb-6"> 创建人：{{ reviewDetail.createBy?.name || '-' }} </el-col>
            <el-col :span="12" class="mb-6"> 创建时间：{{ reviewDetail.createTime || '-' }} </el-col>
            <el-col :span="24" class="mb-6"> 专家意见：{{ reviewDetail.opinion || '-' }} </el-col>
            <el-col :span="24" class="mb-6"> 附件： </el-col>
          </el-row>
          <el-table :data="fileTable">
            <el-table-column label="文件名称" align="center" prop="typeName" width="260" show-overflow-tooltip>
              <template #default="scope">
                <el-text>{{ scope.row.typeName }}</el-text>
              </template>
            </el-table-column>
            <el-table-column label="上传文件名称" align="center" prop="fileIds" width="240" show-overflow-tooltip>
              <template #default="scope">
                <AppViewer :viewerType="'custom'" :file-url="scope.row.fileUrl">
                  <template #custom>
                    <el-text class="text-[#3F97F8]"> {{ scope.row.fileName }} </el-text>
                  </template>
                </AppViewer>
              </template>
            </el-table-column>
            <el-table-column label="提交人" align="center" prop="createBy" />
            <el-table-column label="提交时间" align="center" prop="createTime" />
            <el-table-column label="操作" fixed="right" align="center" width="200" class-name="small-padding fixed-width">
              <template #default="scope">
                <el-button link type="primary" @click="downloadFn(scope.row)">下载</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>

    <!-- 自定义底部插槽 -->
    <template #footer>
      <div class="flex justify-center items-center">
        <!-- <el-button type="primary" @click="permissionDrawerVisible = false">保存</el-button>
        <el-button @click="permissionDrawerVisible = false">关闭</el-button> -->
      </div>
    </template>
  </DrawerDialog>
  <!-- 自定义导出 -->
  <customExportDialog ref="customExportDialogRef" :configCode="curExportCode" />
</template>
<script setup>
import { Back } from '@element-plus/icons-vue';
import customExportDialog from '@/components/biz/OnlyOfficeEditor/customExportDialog.vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import AppViewer from '@/components/biz/AppViewer.vue';
import { downloadFileByName } from '@/utils/utils';
import { riskReviewDetail } from '@/data/productionCenter/riskManagementAndControl';
import { resultContents } from '@/enums/riskManagementAndContents';

import { ref } from 'vue';
const reviewLoading = ref(false);
const permissionDrawerVisible = ref(false);
const title = ref('--');
const fileTable = ref([
  {
    type: 'SIGN',
    typeName: '专家评审会签到表',
    fileName: '',
    fileIds: null,
    createBy: '',
    createTime: '',
    fileUrl: '',
  },
  {
    type: 'MEETING_PHOTO',
    typeName: '专家评审会议照片',
    fileName: '',
    fileIds: null,
    createBy: '',
    createTime: '',
    fileUrl: '',
  },
  {
    type: 'OPINION',
    typeName: '专家评审意见',
    fileName: '',
    fileIds: null,
    createBy: '',
    createTime: '',
    fileUrl: '',
  },
  {
    type: 'REPLY',
    typeName: '专家评审修改意见回复',
    fileName: '',
    fileIds: null,
    createBy: '',
    createTime: '',
    fileUrl: '',
  },
]);
const reviewDetail = ref({});
let curExportCode = ref(null);
const dialogClosed = (row, value, code) => {
  curExportCode.value = code;
  reviewDetail.value = {};
  reviewLoading.value = true;
  riskReviewDetail(row.reviewId).then((res) => {
    reviewLoading.value = false;
    reviewDetail.value = res.data;
    fileTable.value = res.data.attachments.map((item) => {
      // 新增逻辑：处理 type 为 OTHER 的情况
      const typeName =
        item.type === 'OTHER'
          ? item.files[0].fileName // 默认名称，可自定义
          : fileTable.value.find((file) => file.type === item.type)?.typeName || '未知类型'; // 保留原有逻辑，添加 null 保护

      return {
        type: item.type,
        typeName: typeName,
        fileName: item.files[0].fileName,
        fileIds: item.files[0].id, // 确保是单个文件ID
        createBy: item.createBy.name,
        createTime: item.files[0].createTime,
        fileUrl: item.files[0].filePath,
      };
    });
  });
  title.value = value;
  permissionDrawerVisible.value = true;
};
const handleClose = () => {
  permissionDrawerVisible.value = false;
};
// 自定义导出
const customExportDialogRef = ref(null);
const customExport = () => {
  customExportDialogRef.value.showDialog([reviewDetail.value]);
};
// 下载文件
function downloadFn(row) {
  let { fileUrl, fileName } = row;
  if (fileUrl && fileName) {
    downloadFileByName(fileUrl, fileName);
  }
}
defineExpose({
  dialogClosed,
});
</script>
<style lang="scss" scoped>
:global(.permission-drawer-header.el-drawer__header) {
  margin-bottom: 0 !important;
  padding: var(--el-drawer-padding-primary) !important;
  padding-bottom: var(--el-drawer-padding-primary) !important;
}
:global(.permission-drawer-body.el-drawer__body) {
  padding-top: 0;
}
.exportBtn {
  position: absolute;
  right: 25px;
  top: 10px;
}
</style>
